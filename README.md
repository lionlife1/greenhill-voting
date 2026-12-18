# Greenhill Gingerbread Vote

Static site on Vercel with a Supabase database.

- `/` voting page
- `/thanks` thank-you page (returns to voting after 3 seconds)
- `/tallies` running totals by advisory

## Renaming advisories

Edit the names in `config.js`. Keep 12 per grade in the same order, since votes are stored by position (for example `9-3` is the third advisory in grade 9).

## Database

The schema is in `supabase/migrations/`. The browser can only call two functions: `cast_vote` and `get_tallies`.

Student names are never asked for, sent or stored. `cast_vote` receives only the voter's own advisory (used to check the picks, not stored) and the picks. Because there is no voter identity, the database cannot stop someone from voting more than once. The tables themselves are not readable from the site.
