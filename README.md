# Greenhill Gingerbread Vote

Static site on Vercel with a Supabase database.

- `/` voting page
- `/thanks` thank-you page (returns to voting after 3 seconds)
- `/tallies` running totals by advisory
- `/qr` QR code for faculty judges (links to `/judge`) and the list of judges
- `/judge` faculty rubric scoring, one advisory at a time (swipe or tap Skip to skip one, or use "Jump to advisory" in the bottom right to go straight to any advisory)
- `/results` People's Choice podium for the whole school, rotating grade winners, and the judges' winners for Gingerbread People (grades 9 and 10) and Gingerbread House (grades 11 and 12)

## Renaming advisories

Edit the names in `config.js`. Keep 11 per grade in the same order (the database only accepts positions 1 to 11), since votes are stored by position (for example `9-3` is the third advisory in grade 9).

## Database

The schema is in `supabase/migrations/`. The browser can only call these functions: `cast_vote`, `get_tallies`, `submit_score` (one score per judge per advisory; submitting again replaces it), `get_judged` and `get_judge_results`.

Student names are never asked for, sent or stored. `cast_vote` receives only the voter's own advisory (used to check the picks, not stored) and the picks. Because there is no voter identity, the database cannot stop someone from voting more than once.

## Judges

The judge list is in `config.js` and also in the `submit_score` database function. Change both if a judge is added or removed. The rubrics are in `config.js`; the number of categories per rubric is also checked in `submit_score`. The tables themselves are not readable from the site.
