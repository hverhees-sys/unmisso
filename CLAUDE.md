# Unmisso

Reply to Haske in Dutch. `README.md` explains how the site works.

## Design principles

Check every proposal and every change against these. If something conflicts, say so before you continue.

1. **Automate:** anything that happens more than twice runs by itself.
2. **Nothing local:** everything can be managed from any device.
3. **Simple wins:** short texts, few steps, few tools.
4. **Secure by default:** keys and customer data are never in the code.
5. **English behind the scenes:** code, names, database, documentation, commits and pull requests are in English. Everything customers see or hear, and conversations with Haske, stay Dutch.

Never spend money without Haske's approval.

## Way of working

- This repository is public. Customers, figures, plans and operations info belong in the private repository `unmisso-beheer`.
- Business rules, such as prices, limits and periods, are listed in `RULES.md` in `unmisso-beheer`. When a rule changes here, update that list too.
- Run `node scripts/check.mjs` before every commit. Fix what it reports; do not loosen the check to make a report go away.
- Rename older Dutch code and files to English when you work on them. Keep public links and names that other systems use, such as Cloudflare and CM.com, unless you change both sides.
