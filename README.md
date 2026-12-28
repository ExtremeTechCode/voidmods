# Voidstash — Portfolio & Projects

A minimalist, static personal portfolio built with **React**, **TypeScript**, **Tailwind CSS**, and **Vite**, pre-configured for free hosting on **GitHub Pages** with optional custom domain support.

## Deploying to GitHub Pages (Free)

1. Push this repository to a **public** GitHub repository named `voidstash` (or `<your-username>.github.io`).
2. Inside your repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Every push to the `main` branch automatically builds the static site and publishes `./dist` via `.github/workflows/deploy.yml`.

## Adding a Custom Domain

No fake domain is hardcoded in `public/CNAME` so your free `https://<your-username>.github.io/voidstash/` site works immediately. Once you own a domain:

1. Open the **GitHub Pages guide → Custom Domain** tab in the site footer to generate and download your `CNAME` file.
2. Save that file as `public/CNAME` and push to `main`.
3. Add these DNS records at your domain registrar:
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www`: `<your-username>.github.io`
4. In GitHub **Settings → Pages → Custom domain**, enter your domain and enable **Enforce HTTPS**.

## Customizing Your Content

- **Quick preview edits**: Open **Customize portfolio** in the site footer to edit your profile, site URL, bio, projects, and experience, then click **Export JSON** (or **Import JSON** later).
- **Permanent repo updates**: Edit `src/data/portfolioData.ts` directly and push to `main`.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## GitHub Pages Compatibility

- `vite.config.ts` uses `base: './'` so bundled scripts, styles, and images resolve correctly on root domains, repository subpaths, and custom domains.
- `public/.nojekyll` disables Jekyll processing on GitHub Pages.
- `public/404.html` gracefully redirects stray paths back to the portfolio root.
