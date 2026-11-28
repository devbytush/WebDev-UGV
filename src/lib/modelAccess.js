export async function hasModelAccess() {
  const response = await fetch('/api/model-access', {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  if (response.status === 401) return false;
  if (!response.ok) throw new Error(`Model access check failed (${response.status}).`);
  return true;
}

export async function requestModelAccess() {
  if (await hasModelAccess()) return true;
  const code = window.prompt('Enter the team-issued model access code.');
  if (code === null || !code.trim()) return false;

  const response = await fetch('/api/model-access', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (response.status === 401) {
    window.alert('The model access code was not accepted.');
    return false;
  }
  if (!response.ok) throw new Error(`Model access request failed (${response.status}).`);
  return true;
}
