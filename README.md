# heena

A multi-page art studio website with original artworks, fabric painting, art classes, gallery, and a simple admin dashboard.

## Stack

- React 19 + TypeScript
- TanStack Start (file-based routing, SSR)
- Tailwind CSS v4
- Lovable Cloud (managed Supabase) — database, auth, storage

## Run locally

```bash
npm install
npm run dev
```

## Pages

- `/` — Home (hero, services, fabric features, gallery, testimonials, CTA)
- `/fabric-painting` — Jeans, Shirts, Curtains, Bedsheets, Cushions, Handkerchiefs
- `/paintings` — Charcoal, Oil, Acrylic, Watercolor, Graphite, Mandala, Resin
- `/classes` — Class catalog
- `/gallery` — Full filterable gallery with lightbox
- `/about` — Studio story
- `/contact` — Contact form (saves to DB + optional Resend email)
- `/admin/login` — Admin sign in
- `/admin` — Upload, edit, and delete artworks

## Admin setup

1. Visit `/admin/login` and create an account (email + password).
2. In Lovable Cloud → Database → `user_roles` table, insert a row with your `user_id` and `role = admin`.
3. Reload `/admin` to access the dashboard.

## Optional environment variables

Add these in Lovable Cloud → Secrets to enable email notifications and customize contact info:

| Key                    | Purpose                                                  |
| ---------------------- | -------------------------------------------------------- |
| `RESEND_API_KEY`       | Send contact form notifications via Resend (server-only) |
| `ARTIST_EMAIL`         | Destination email for contact form notifications         |
| `VITE_WHATSAPP_NUMBER` | WhatsApp button number (digits only, no `+`)             |
| `VITE_ARTIST_EMAIL`    | Displayed contact email                                  |
| `VITE_INSTAGRAM_URL`   | Instagram profile link                                   |

## Folder map

```
src/
  components/       layout, gallery, ui (shadcn)
  data/             site config + sample fallback data
  lib/api/          server functions (contact form)
  routes/           one file per page (see Pages)
  assets/           generated brand images
```

## Deploying

Publish from the Lovable interface. The site runs on Lovable's edge runtime; no Vercel setup is required.
