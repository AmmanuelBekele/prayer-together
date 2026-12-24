# 🙏 Prayer Together

A global Christian prayer community: **request a prayer** (anonymous or named, public or private), **pray for others** with “I prayed for you,” and **share testimonies** of answered prayer.

Built with **Next.js 15 + React 19**, ready for **Supabase** and **Netlify**.

## Branches

| Branch | What it is |
| --- | --- |
| `main` | Current version with the EN / አማርኛ toggle |
| `english-only` | English-only version (no language toggle) — recommended for the first Netlify launch |

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Static production build (what Netlify runs):

```bash
npm run build      # outputs the static site to ./out
```

Without Supabase keys the app runs as a prototype on sample data + your
browser’s localStorage.

## Deploy on Netlify

1. Push this repository to GitHub.
2. In Netlify: **Add new site → Import an existing project → GitHub**, pick the repo.
3. Choose the branch **`english-only`** (or `main` for the bilingual version).
4. Build settings are read from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `out`
5. Deploy. You get an HTTPS link you can share.

`next.config.mjs` uses `output: "export"`, so the site is fully static — fast and
free to host on Netlify.

## Optional: connect Supabase (shared worldwide data)

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in its SQL Editor.
3. Add two environment variables in **Netlify → Site configuration → Environment variables**
   (also copy `.env.example` → `.env.local` for local dev):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

4. Redeploy. Public requests and testimonies now load from and save to the shared database.

## Features

- Prayer Wall with category filters (incl. Other), search, and recent/most-prayed sorting
- “I prayed for you” button, remembered per device/browser and synced across open tabs
- Request form: anonymous or named, public or private, safety confirmation
- Testimonies: celebrate answered prayers, link to the original request, share button
- My Prayers: updates, mark-as-answered, reminders, delete (with inline confirm)
- Privacy & trust: guest submissions, private by choice, no comments, prayer always free

## Decisions built in

1. **Guest submissions** — no account required to request prayer.
2. **Public by default, private always available.**
3. **Explicitly Christian** — Scripture-rooted; prayer is never conditional on donations.

## Structure

```
app/page.js        main page (client component)
app/globals.css    all styles
app/layout.js      metadata
lib/supabase.js    optional Supabase client + fetchers
supabase/schema.sql tables, triggers, row-level security
netlify.toml       build + publish config
```
