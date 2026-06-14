# Suomen mestari 1 Study Quiz

This is a Vercel-ready version of the mobile quiz.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. Copy the project URL and service role key.

## Vercel environment variables

Set these in the Vercel project:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

The service role key is only used by Vercel API functions. It is not exposed to the browser.

## Deploy

Deploy the folder to Vercel. The site entry point is `public/index.html`, with API routes in `api/`.

## Progress behavior

The browser gets a random device ID and saves it locally. Progress syncs to Supabase by device ID. The reset button deletes progress for that device ID.
