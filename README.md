# character-app

Premium AI character roleplay platform: discovery, search, categories, favourites, custom characters, Hinglish chat with typing/streaming, regenerate/swipe/edit/delete/continue, long-term memory, relationship progression, archive, dark/light theme.

## Run
npm install && npm run dev

## Auth and database
Local account + localStorage database layer in src/db.js with clean service separation. Real cloud auth/DB needs Supabase: create a Supabase project, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, and swap db.js implementation for Supabase Auth/Postgres/Storage.

AI replies use free Pollinations text API with in-character Hinglish fallback. All characters are fictional adults; content is non-explicit.
