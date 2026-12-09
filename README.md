# CampusCart – Second-Hand Marketplace for Students
> **Your Campus. Your Marketplace.**

CampusCart is a student-focused second-hand marketplace built with **Next.js App Router**, **Tailwind CSS**, and **Supabase PostgreSQL** (`@supabase/supabase-js`).

---

## Setup Instructions

### 1. Create Database Tables in Supabase
1. Open your Supabase project dashboard.
2. Go to **SQL Editor** -> **New query**.
3. Copy and paste the contents of `scripts/schema.sql` and click **Run**.

### 2. Configure Environment Variables (`.env.local`)
In `campuscart/.env.local`, add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
PEXELS_API_KEY=paste_your_api_key_here
```

> Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components. It is used strictly inside `lib/supabase.js` by server-side Next.js API Route Handlers.

### 3. Install & Run
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
