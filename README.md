# PensaPay

Website of PensaPay in English, Polish, Latvian, German, French, Spanish and Italian. Static HTML, CSS and JavaScript, no build step needed to host it.

- `index.html`, `card.html`, `travel.html`, `live-shopping.html`, `crypto.html`, `about.html`, `security.html`, `pensa-ai.html`, `crowdfunding.html` and others: English pages
- `pl/`, `lv/`, `de/`, `fr/`, `es/`, `it/`: the other languages
- `media/`: logo and pictures for the press
- `img/`, `film/`, `fonts/`: images, the looping opening film and fonts (font licences are in `fonts/`)
- `zrodla/`: source files: texts, page generator, 3D scenes and film scripts. Start with `zrodla/README.md` (in Polish)

## Hosting

The site runs on Cloudflare Workers at https://pensapay.com (`wrangler.jsonc`). Every push to `main` deploys it.

- `worker/`: form handling (`/api/waitlist`, `/api/contact`), data in the D1 database `pensapay-site`, tables in `migrations/`
- The waitlist opens once the secrets `SMTP_USER` and `SMTP_PASS` are set. `CONTACT_TO` (optional) forwards contact messages by email
- `.assetsignore`: files that must not be published

On GitHub Pages the forms run as a preview and send nothing.
