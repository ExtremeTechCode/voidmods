# Personal Portfolio & Projects

A minimalist, static personal portfolio built with **React**, **TypeScript**, **Tailwind CSS**, and **Vite**, pre-configured for zero-setup hosting on **GitHub Pages**.

## Deploying to GitHub Pages

1. Push this repository to GitHub (either `<your-username>.github.io` or any project repository name).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Every push to the `main` branch automatically builds the static site and publishes `./dist` via `.github/workflows/deploy.yml`.

## Customizing Your Content

- **Quick preview edits**: Open the **Customize portfolio** link in the site footer to edit your profile details or add/remove projects directly in the browser, then click **Export JSON**.
- **Permanent repo updates**: Edit `src/data/portfolioData.ts` directly and push to `main`.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## GitHub Pages Compatibility

- `vite.config.ts` uses `base: './'` so bundled scripts, styles, and images resolve correctly on both root domains and repository subpaths.
- `public/.nojekyll` disables Jekyll processing on GitHub Pages.
