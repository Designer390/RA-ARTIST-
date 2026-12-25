# RA Artist — Luxury Salon Website & Private Admin

A complete luxury website for **RA Artist**, a beauty salon in Janakpuri, Ludhiana, Punjab, with a Supabase-backed appointment system, gallery, services, reviews, and a password-protected admin dashboard.

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + Lucide icons
- **Backend**: Supabase (Postgres with Row Level Security, Auth, Storage, SECURITY DEFINER RPCs)
- **Photography**: Genuine RA Artist business photographs from the salon's Google Business profile, optimised as local WebP assets (see [`assets/PHOTO_SOURCES.md`](assets/PHOTO_SOURCES.md))
- **Deployment**: Static build — Vercel, Netlify, Cloudflare Pages, or GitHub Pages

---

## 1. Features

### Public website
- Charcoal/black, off-white/warm grey, champagne/silver palette; serif display headings, modern sans body, subtle animations, responsive layouts
- Navigation: Home, About, Services, Gallery, Reviews, Contact, Book Appointment
- Hero with salon photography, `RA ARTIST` headline, introductory copy and CTAs
- About Us with editable salon story and principles
- Services: 7 editable cards (Hair Styling, Hair Cutting, Hair Treatments, Hair Colouring, Makeup, Beauty Services, Bridal Services) — **no invented prices or descriptions**; the salon owner adds real content in `/admin`
- Gallery: curated selection on homepage, full gallery with category filters, responsive masonry grid, keyboard-accessible lightbox
- Customer Reviews: only admin-approved real reviews are shown; no fake testimonials; visitors can submit a review for moderation
- Appointment request form: full name, phone, optional email, service, preferred date/time, message; saves to Supabase, returns a booking reference (`RA-YYYYMMDD-XXXXX`), and explicitly states that requests are **not** confirmed until reviewed
- Footer: salon name, phone, address, Instagram, Google Maps directions, opening hours, staff login link
- Floating WhatsApp button with admin-editable number
- SEO metadata, Open Graph tags, JSON-LD `BeautySalon` structured data, lazy-loaded images

### Admin dashboard (`/admin`)
- Secure Supabase Auth login; non-admin accounts are denied access, protected routes, sign out, change password
- **Overview**: total/pending/approved/rejected/completed request counts, pending reviews, recent enquiries
- **Appointments**: view full customer details, approve / reject / mark complete / delete spam, search, status and date filters
- **Gallery**: upload images (JPEG/PNG/WebP/AVIF, max 5 MB) to Supabase Storage, edit titles & categories, choose homepage photos, add/delete categories, delete photos (including storage cleanup)
- **Services**: add/edit/delete services, optional prices & descriptions, enable/disable visibility
- **Reviews**: approve/reject/delete submitted reviews
- **Website Settings**: business description, about text, phone, WhatsApp number, address, hours, Instagram URL, Google Maps URL

### Security
- All private tables protected by Postgres Row Level Security; **anon users cannot read or write appointment requests or admin data**
- Public submissions go through `submit_appointment()` and `submit_review()` SECURITY DEFINER RPCs with server-side validation, input sanitisation, length limits, honeypot field, submission delay, and per-phone/global rate limiting
- Only users with `profiles.role = 'admin'` can administer content or storage
- Only the public `anon` key appears in frontend environment variables; never add a `service_role` key to the frontend
- No localStorage-based fake authentication

---

## 2. Supabase setup (required)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor → New query**, paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates all tables, seed content (7 services, 10 genuine RA Artist photos, 6 gallery categories, site settings), RLS policies, triggers, RPCs, and the `gallery` storage bucket. It is safe to re-run.
3. Create the first admin user:
   - Go to **Authentication → Users → Add user → Create new user**, enter your email and a strong password, and enable **Auto Confirm User**.
   - Then run this in **SQL Editor**, replacing the email with yours:
     ```sql
     update public.profiles set role = 'admin'
     where id = (select id from auth.users where email = 'you@example.com');

     select u.email, p.role from auth.users u join public.profiles p on p.id = u.id;
     ```
   - Only after this step will `/admin` allow access.
4. Copy your project URL and public anon key from **Project Settings → API**:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon` `public` key → `VITE_SUPABASE_ANON_KEY`
5. Create `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
   Fill in the two values. **Never commit `.env.local`.**
6. Verify in **Authentication → URL Configuration** that your site URL is listed under **Site URL / Redirect URLs** (needed for password reset and email confirmations).

### Business details to verify with the owner
- **Opening hours**: Google Maps currently lists unusual hours (Monday 10 AM–12 AM; Tue–Sat 12–8 AM and 10 AM–12 AM; Sunday 12–8 AM). The seeded `site_settings.opening_hours` is a conservative placeholder — please confirm the real hours in `/admin` → Website Settings.
- **Instagram URL**: not published on Google Maps; add it in Website Settings if available.
- **Prices & service descriptions**: intentionally left blank; add real ones in `/admin` → Services.
- **Photo titles & categories**: the Google profile does not publish captions, so all 10 photos are seeded neutrally as "RA Artist — Portfolio NN" in the "Portfolio" category. Rename and recategorise them in `/admin` → Gallery.

---

## 3. Local development

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + anon key
npm run dev                   # http://localhost:5173
```

Admin dashboard: `http://localhost:5173/admin`.

```bash
npm run typecheck
npm run build
npm run preview
```

---

## 4. Deployment

### Vercel / Netlify / Cloudflare Pages
1. Import the GitHub repository.
2. Build command: `npm run build`; output directory: `dist`.
3. Add environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_BASE_PATH=/`, `VITE_USE_HASH_ROUTER=false`.
4. Configure SPA rewrite so `/admin` loads `index.html`:
   - **Vercel** (`vercel.json` included): rewrites all routes to `/index.html`.
   - **Netlify** (`netlify.toml` included): `/* → /index.html` with status 200.
   - **Cloudflare Pages**: SPA fallback is automatic for static builds.
5. Add your production domain to Supabase **Authentication → URL Configuration**.

### GitHub Pages
A ready-to-use GitHub Actions workflow is included at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
1. Push the repository to GitHub.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions**.
3. Add repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Set `VITE_BASE_PATH=/<repo-name>/` in the workflow (or `.env.production`) and `VITE_USE_HASH_ROUTER=true` so `/admin` works as `/#/admin` on project sites.
5. Run the workflow; the site publishes to `https://<username>.github.io/<repo-name>/`.

---

## 5. Project structure

```text
├── public/
│   ├── images/business/ra-01.webp … ra-10.webp   # genuine RA Artist photographs
│   └── favicon.svg
├── assets/PHOTO_SOURCES.md                       # exact Google photo URL provenance
├── supabase/schema.sql                           # full database schema + RLS + RPCs
├── .github/workflows/deploy.yml                  # GitHub Pages deployment
├── netlify.toml / vercel.json                    # SPA fallback config
├── .env.example
└── src/
    ├── admin/                                    # /admin dashboard and all managers
    ├── components/{common,layout,public}/
    ├── data/defaults.ts                          # offline preview fallbacks (no fake reviews)
    ├── hooks/                                    # useSiteData, useAdminData, useAuth
    ├── lib/                                      # supabase client, types, validation, formatting
    └── pages/HomePage.tsx
```

---

## 6. Notes on data integrity
- No invented prices, fabricated service descriptions, fake reviews, or fake customer enquiries are seeded.
- The only seeded content is real business details from the Google Maps listing (name, address, phone, coordinates, maps link), the 7 requested service categories with blanks for owner-supplied details, and the 10 genuine photographs.
- Appointment requests always start as `pending` and require explicit admin approval; the confirmation screen tells the guest the request is not yet confirmed.
