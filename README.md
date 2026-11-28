# UGV-DTU Website

Official website of the **Unmanned Ground Vehicle Tech Team at Delhi Technological University** — designing, building, and deploying autonomous ground vehicles for real-world applications and international competitions.

🌐 **Live at:** [https://ugvdtu.in//](https://ugvdtu.in/)

---

## Tech Stack

- React 18 (Create React App)
- React Router v6
- Framer Motion, GSAP, Lenis (smooth scrolling)
- Three.js (3D model viewer)
- React Markdown (blog rendering)

---

## Getting Started

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deployment

The site is deployed to GitHub Pages via the `gh-pages` branch.

```bash
npm run deploy
```

This automatically runs `npm run build` first (via `predeploy`), then pushes the build to the `gh-pages` branch.

> **Note:** Requires write access to the repository.

---

## Project Structure

```
website/
├── public/
│   ├── index.html
│   ├── 404.html          # Client-side routing fallback for GitHub Pages
│   ├── blogs/            # Markdown blog files
│   └── ...
└── src/
    ├── components/       # Reusable UI components
    ├── pages/            # Route-level page components
    └── utils/            # Blog index, scroll utils, team data
```

## Protected 3D models

The detailed GLB models are served from a **private Cloudflare R2 bucket** through the Cloudflare Worker in `workers/model-gate.js`. The browser only requests them after a visitor enters the team-issued access code. Do not put model files or access codes in `public/`, source control, or frontend environment variables.

### One-time Cloudflare setup

1. Make sure `ugvdtu.in` is an active Cloudflare zone with its DNS records proxied through Cloudflare. The Worker routes in `wrangler.toml` require this zone. Authenticate Wrangler with `npm exec wrangler -- login`.
2. Create the private R2 bucket:

   ```bash
   npm exec wrangler -- r2 bucket create ugvdtu-private-models
   ```

3. Keep the seven source files in the ignored local `private-models/` folder and upload each one:

   ```bash
   npm exec wrangler -- r2 object put ugvdtu-private-models/ashwini.glb --file=private-models/ashwini.glb
   npm exec wrangler -- r2 object put ugvdtu-private-models/avni.glb --file=private-models/avni.glb
   npm exec wrangler -- r2 object put ugvdtu-private-models/avni_drive_system.glb --file=private-models/avni_drive_system.glb
   npm exec wrangler -- r2 object put ugvdtu-private-models/avni_pcb.glb --file=private-models/avni_pcb.glb
   npm exec wrangler -- r2 object put ugvdtu-private-models/avni_wheel.glb --file=private-models/avni_wheel.glb
   npm exec wrangler -- r2 object put ugvdtu-private-models/centaur.glb --file=private-models/centaur.glb
   npm exec wrangler -- r2 object put ugvdtu-private-models/valkyrie.glb --file=private-models/valkyrie.glb
   ```

4. Configure two Worker secrets. `MODEL_ACCESS_CODE` must be a long, unique code (at least 16 characters); share it only with intended viewers. Generate a separate session-signing secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and set it as `MODEL_SESSION_SECRET`:

   ```bash
   npm exec wrangler -- secret put MODEL_ACCESS_CODE
   npm exec wrangler -- secret put MODEL_SESSION_SECRET
   ```

5. Deploy the Worker:

   ```bash
   npm run model-gate:deploy
   ```

6. Publish the rebuilt frontend to its static host so the old public GLB files are removed from the active deployment. Check that the old root model URLs return 404 and `/api/models/ashwini.glb` returns 401 without an access cookie.
7. Configure a Cloudflare rate-limiting rule for `POST /api/model-access` to reduce access-code guessing. The Worker does not expose the R2 bucket publicly, and its access cookie expires after 15 minutes.

For local development, create `.dev.vars` (already ignored) with `MODEL_ACCESS_CODE`, `MODEL_SESSION_SECRET`, and `MODEL_ALLOWED_ORIGIN=http://localhost:3000`. Run `npm run model-gate:dev` and `npm start` in separate terminals. The local R2 namespace is separate from the production bucket; upload the models there if you need to test 3D loading locally.

**Important:** this blocks unauthenticated direct requests; it cannot prevent someone who has the shared code from saving or inspecting a model after the browser receives it. Previously committed copies are still available in Git history because history was intentionally left unchanged. Already-downloaded copies cannot be recalled.

---

## Adding a Blog Post

1. Add a `.md` file to `public/blogs/`
2. Register it in `src/utils/blogIndex.js` with a `slug`, `title`, `excerpt`, `category`, `author`, `date`, and `file` path
3. It will automatically appear on the `/blogs` page