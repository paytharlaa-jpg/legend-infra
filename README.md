# Legend Infra — website

Next.js 16 · Three.js (React Three Fiber) · GSAP ScrollTrigger · Lenis smooth scroll · Supabase (admin + content)

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Without Supabase keys the site runs on built-in starter content (`src/lib/seed.ts`). The admin panel needs Supabase.

## Connect the admin panel (one-time, ~10 minutes)

1. Create a free project at https://supabase.com.
2. **SQL Editor** → paste and run `supabase/schema.sql` (creates tables, security rules and the `media` image bucket).
3. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up".
   This matters: any signed-in user can edit content, so only the accounts you create should exist.
4. **Authentication → Users → Add user**: create the admin login (email + password).
5. **Project Settings → API**: copy the Project URL and the `anon` public key into `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```
6. Restart `npm run dev`, open `/admin`, sign in, and on each tab click **Import starter content** once.

## Admin (`/admin`)

Manage Gallery/Projects (cover + multiple photos, "show on home page"), Services, Reviews, FAQ, Blog posts, and read/delete contact-form Enquiries. Changes are live immediately.

## Deploy (Vercel)

Push to GitHub → import in Vercel → add the three env vars above → deploy. Point your domain in Vercel → Domains.

## Where things live

| What | File |
| --- | --- |
| 3D construction story (timeline, chapters) | `src/components/story/*` — `store.ts` has chapter ranges, `Scene.tsx` the camera path |
| Scroll animation attributes (`data-split`, `data-reveal`, …) | `src/components/motion/Motion.tsx` |
| Smooth scrolling | `src/components/motion/SmoothScroll.tsx` |
| Contact details / WhatsApp | `src/lib/site.ts` |
| Logo (placeholder) | `src/components/layout/Logo.tsx` |
| Home page stats (placeholder numbers) | `src/app/(site)/page.tsx` |
