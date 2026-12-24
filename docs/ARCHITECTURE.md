# HINC Store — Architecture & Deployment Guide (WhatsApp Checkout)

## Stack (Free-Tier Friendly, No Dedicated Backend Server)
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Motion:** GSAP + ScrollTrigger (hero parallax, sticky horizontal drop scrub, brush-stroke loader), Lenis smooth scroll, Framer Motion (spring cart drawer & transitions)
- **Database & Auth:** Supabase Free Tier (Postgres + Auth + Row-Level Security)
- **Checkout:** WhatsApp-based (`https://wa.me/<OWNER_NUMBER>?text=...`). Orders are saved in Supabase with status `new` (never `localStorage`) and confirmed manually by the owner via WhatsApp (UPI, bank transfer, COD, etc.).
- **Hosting:** Vercel or Netlify free tier

## Security & RLS Model (`docs/schema.sql`)
- **`orders`**: Public visitors can **INSERT only** (via the `place_whatsapp_order` RPC, forced to `status = 'new'`, `stock_deducted = false`, `internal_notes = null`). Only logged-in admins in `admin_users` can `SELECT`, `UPDATE`, or `DELETE` orders.
- **Stock Sync (`admin_set_order_status` RPC)**: Atomically deducts variant stock **only once** when marked `payment_received`, and restores stock if later moved to `cancelled`.
- **`site_settings`**: Stores `whatsapp_number`, `whatsapp_greeting`, and `whatsapp_shipping_note` (public read, admin write). Falls back to `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- **Admin Routes (`/admin/*`)**: Protected by `middleware.ts` (Supabase Auth + `admin_users` verification).

## Setup & Deploy Steps
1. Create a free project at **supabase.com**.
2. Open **SQL Editor** → paste and run **`docs/schema.sql`**.
3. Go to **Authentication → Users** → create your owner email/password account → copy its **User UUID**.
4. Insert your owner row into `admin_users`:
   ```sql
   insert into public.admin_users (id, email, full_name, role, active)
   values ('<USER_UUID>', 'owner@yourdomain.com', 'Owner Name', 'owner', true);
   ```
5. Deploy on **Vercel** or **Netlify** (connect your GitHub repo) and add these environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g. `919876543210` — country code, no `+`)
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://yourdomain.com` — used for Instagram/WhatsApp Open Graph previews)
6. Sign in at `https://yourdomain.com/admin`, open **Settings**, and confirm your WhatsApp number, greeting, and shipping note.
