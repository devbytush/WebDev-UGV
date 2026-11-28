const ACCESS_COOKIE = 'ugv_model_access';
const SESSION_SECONDS = 15 * 60;
const MODEL_NAMES = new Set([
  'ashwini.glb',
  'avni.glb',
  'avni_drive_system.glb',
  'avni_pcb.glb',
  'avni_wheel.glb',
  'centaur.glb',
  'valkyrie.glb',
]);
const encoder = new TextEncoder();

function response(message, status) {
  return new Response(message, {
    status,
    headers: {
      'Cache-Control': 'private, no-store, max-age=0',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function configured(env) {
  return typeof env.MODEL_ACCESS_CODE === 'string'
    && env.MODEL_ACCESS_CODE.length >= 16
    && typeof env.MODEL_SESSION_SECRET === 'string'
    && env.MODEL_SESSION_SECRET.length >= 32;
}

function cookieValue(request) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const entry = cookieHeader.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${ACCESS_COOKIE}=`));
  return entry ? entry.slice(ACCESS_COOKIE.length + 1) : '';
}

function encodeBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function signingKey(secret, usages) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    usages,
  );
}

async function makeSessionToken(secret, expiry) {
  const key = await signingKey(secret, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(expiry));
  return `${expiry}.${encodeBase64Url(new Uint8Array(signature))}`;
}

async function hasValidSession(request, secret) {
  const token = cookieValue(request);
  const separator = token.indexOf('.');
  if (separator < 1) return false;

  const expiry = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d+$/.test(expiry) || Number(expiry) <= Math.floor(Date.now() / 1000)) return false;

  try {
    const key = await signingKey(secret, ['verify']);
    return await crypto.subtle.verify(
      'HMAC',
      key,
      decodeBase64Url(signature),
      encoder.encode(expiry),
    );
  } catch {
    return false;
  }
}

async function matchesAccessCode(supplied, expected) {
  const [suppliedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(supplied)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  const left = new Uint8Array(suppliedHash);
  const right = new Uint8Array(expectedHash);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index];
  return difference === 0;
}

async function handleAccess(request, env) {
  if (!configured(env)) return response('Model access is not configured.', 503);

  if (request.method === 'GET') {
    return await hasValidSession(request, env.MODEL_SESSION_SECRET)
      ? new Response(null, { status: 204, headers: { 'Cache-Control': 'private, no-store' } })
      : response('Unauthorized.', 401);
  }
  if (request.method !== 'POST') {
    return new Response('Method not allowed.', {
      status: 405,
      headers: { Allow: 'GET, POST', 'Cache-Control': 'private, no-store' },
    });
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 1024) return response('Request too large.', 413);
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      const allowedOrigin = env.MODEL_ALLOWED_ORIGIN || new URL(request.url).origin;
      if (new URL(origin).origin !== allowedOrigin) return response('Forbidden.', 403);
    } catch {
      return response('Forbidden.', 403);
    }
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return response('Invalid request.', 400);
  }
  if (typeof payload?.code !== 'string' || payload.code.length > 256) {
    return response('Invalid request.', 400);
  }
  if (!await matchesAccessCode(payload.code, env.MODEL_ACCESS_CODE)) {
    return response('Unauthorized.', 401);
  }

  const expiry = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const token = await makeSessionToken(env.MODEL_SESSION_SECRET, expiry);
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return new Response(null, {
    status: 204,
    headers: {
      'Cache-Control': 'private, no-store',
      'Set-Cookie': `${ACCESS_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_SECONDS}${secure}`,
    },
  });
}

async function handleModel(request, env, name) {
  if (request.method !== 'GET') {
    return new Response('Method not allowed.', {
      status: 405,
      headers: { Allow: 'GET', 'Cache-Control': 'private, no-store' },
    });
  }
  if (!MODEL_NAMES.has(name)) return response('Not found.', 404);
  if (!configured(env) || !env.MODEL_BUCKET) return response('Model storage is not configured.', 503);
  if (!await hasValidSession(request, env.MODEL_SESSION_SECRET)) return response('Unauthorized.', 401);

  const object = await env.MODEL_BUCKET.get(name);
  if (!object) return response('Not found.', 404);

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('Content-Type', 'model/gltf-binary');
  headers.set('Cache-Control', 'private, no-store, max-age=0');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  headers.delete('Content-Disposition');
  return new Response(object.body, { headers });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (MODEL_NAMES.has(pathname.slice(1))) return response('Not found.', 404);
    if (pathname === '/api/model-access') return handleAccess(request, env);

    const modelRoute = pathname.match(/^\/api\/models\/([^/]+)$/);
    if (modelRoute) return handleModel(request, env, modelRoute[1]);
    return response('Not found.', 404);
  },
};
