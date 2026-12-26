# Waffles & Wow website

    npm install
    npm run dev      # site at /, admin at /admin

Local admin password: `admin`, or set ADMIN_PASSWORD in a `.env.local` file.
Local edits are stored in `.data/` and are NOT sent to the live site.

## Put it live on Vercel
1. Import the project into Vercel (Vite preset).
2. Storage tab: create a **Blob** store with **public** access and connect it to the project.
3. Settings > Environment Variables: add `ADMIN_PASSWORD` (10+ characters).
4. Redeploy, then edit at `https://your-site/admin`.

## Good to know
- Saving publishes straight away; visitors see it within about a minute.
- "Download backup" before big changes.
- Page title and link-preview text are in `index.html`, not the admin page.
- Original content: `src/content/defaults.json`

## Confirm before going live
- All prices and the About Us text
- Product in each photo
- Full https:// URL for `og:image` in `index.html`
