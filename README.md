# impact-cap

A public-facing Canadian microcap investment dashboard built with Next.js, Supabase, and Financial Modeling Prep.

## What this MVP does

- Screens Canadian publicly listed companies with under 100M in annual revenue
- Pulls live market and fundamental data from FMP
- Scores each company out of 100 using a transparent rules engine
- Lets you add the judgment layer manually: impact, catalyst, management, and thesis tags
- Publishes as a sharable URL via Vercel

## Stack

- Next.js App Router
- Supabase Postgres
- Vercel hosting
- Financial Modeling Prep API

## 1. Create the database

1. Create a Supabase project
2. Open SQL Editor
3. Paste everything in `supabase/schema.sql`
4. Run it

## 2. Add environment variables

Copy `.env.example` to `.env.local` and fill in:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `FMP_API_KEY`
- `ADMIN_TOKEN`
- `NEXT_PUBLIC_APP_URL`

## 3. Run locally

```bash
npm install
npm run dev
```

## 4. First data load

Open:

```bash
http://localhost:3000/api/refresh
```

Use a POST request or the dashboard refresh button.

## 5. Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo into Vercel
3. Add the same environment variables in Vercel
4. Deploy
5. Set `NEXT_PUBLIC_APP_URL` to your Vercel production URL and redeploy

## Scoring model

Weights:

- Impact: 20
- Multiples: 15
- Growth expectations: 15
- Management: 10
- Insider buying: 10
- Analyst recommendations: 10
- Pending catalyst: 10
- Reason to buy: 10

## Important notes

- This is a prototype, not investment advice
- FMP display and redistribution may require additional licensing for public apps
- The admin token approach is acceptable for an MVP, but production admin access should use proper auth
