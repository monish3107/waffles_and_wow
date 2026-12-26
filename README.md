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

## Cannot get into the admin page?
The login screen lists what is missing. Changes to Vercel settings only apply after a **redeploy**.

## Live Google reviews (optional)
1. In Google Cloud: create a project, turn on billing, enable **Places API (New)**, create an API key and restrict it to that API.
2. Set a daily quota limit on the API, so the bill cannot run away.
3. Find your shop with Google's **Place ID Finder**.
4. In Vercel add `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID`, redeploy.
5. Admin > Reviews: press "Test Google connection", tick "Show live reviews from Google", Save.

Google sends at most five reviews, chosen by Google, with names and profile pictures but no review photos.
Reviews are fetched each time a visitor scrolls to the section and are not stored.

## Good to know
- Saving publishes straight away; visitors see it within about a minute.
- "Download backup" before big changes.
- Page title and link-preview text are in `index.html`, not the admin page.
- Original content: `src/content/defaults.json`

## Confirm before going live
- All prices and the About Us text
- Product in each photo
- Full https:// URL for `og:image` in `index.html`
