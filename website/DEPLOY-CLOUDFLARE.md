# Deploying RedBerry Website to Cloudflare Pages

The `website/` folder is a pure static Astro site (`output: "static"`) pre-configured with Cloudflare Pages `_headers`, `_redirects`, `wrangler.toml`, `robots.txt`, `sitemap.xml`, and `llms.txt`.

## Option 1: Direct Upload (Fastest, No Git Needed)
1. Build locally:
   ```bash
   cd website
   npm install
   npm run build
   ```
2. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets**.
3. Drag & drop the generated **`website/dist`** folder and click **Deploy site**.

## Option 2: Deploy via Wrangler CLI
```bash
cd website
npm run build
npx wrangler pages deploy dist --project-name redberry
```

## Option 3: Connect a Separate Git Repository
In Cloudflare Pages project settings:
- **Framework preset:** `Astro`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variable (optional):** `SITE_URL=https://redberry.bitekenny.com` (and `NODE_VERSION=22` or `24`)

## Custom Domain & Google Search Console
1. Under your Cloudflare Pages project → **Custom domains** → add e.g. `redberry.bitekenny.com`.
2. In **Google Search Console**, verify the domain via DNS TXT record and submit `https://redberry.bitekenny.com/sitemap.xml`.
