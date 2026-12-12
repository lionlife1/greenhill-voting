# Greenhill Gingerbread Vote

Static site on Vercel with a Supabase database.

- `/` voting page
- `/thanks` thank-you page (returns to voting after 3 seconds)
- `/tallies` running totals by advisory

## Renaming advisories

Edit the names in `config.js`. Up to 12 per grade, kept in the same order, since votes are stored by position (for example `9-3` is the third advisory in grade 9).

## Database

The schema is in `supabase/migrations/`. The browser can only call two functions: `cast_vote` (one vote per full name) and `get_tallies`. The tables themselves are not readable from the site.
