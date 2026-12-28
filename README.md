# Squirred House website

The website for [squirred.com](https://squirred.com): plain HTML and CSS. The English pages are edited by hand, and the Chinese and Arabic pages are made from them.

| Page | File |
|---|---|
| Home | `index.html` |
| About | `about/index.html` |
| Courses | `services/index.html` |
| FAQ | `faq/index.html` |
| Contact | `contact/index.html` |
| Privacy policy | `privacy/index.html` |
| Student feedback (not in the menu) | `form/student-feedback-form/index.html` |

Colours, type and layout are in `assets/site.css`. The header and footer are repeated in each page, so change them in all seven files.

After changing `assets/site.css` or `assets/site.js`, run `python3 tools/build-languages.py`. It updates the `?v=` mark on every page, so visitors get the new version straight away.

## Languages

`zh/` (Simplified Chinese) and `ar/` (Arabic, right to left) are generated, so don't edit them by hand. After any change to an English page:

1. Run `python3 tools/build-languages.py`. It lists any sentence that has no translation.
2. Add those to `tools/zh.json` and `tools/ar.json`, then run it again.
3. Commit the English, Chinese and Arabic pages together.

Course titles stay in English with the translation beside them. They are under `courses` in the same two files. Form answers such as the course name are sent in English from every language, and the email subject says which language page was used. The country menu comes from `tools/countries.json`, which holds the English name sent in the form and the name shown in each language. Short messages shown by `assets/site.js` are translated at the top of that file.

The Arabic font is IBM Plex Sans Arabic, free under the licence in `assets/fonts/`.

`assets/motif.svg` and `assets/motif-dark.svg` are the icon patterns behind the light and maroon sections.

The footer shows the registered company name, number and office. UK company websites must show these, so keep them.

## Forms

All forms send to one [Formspree](https://formspree.io) form, set in each form's `action`. Formspree emails the messages to the company inbox. To change it, replace the address on the Courses, Contact and Student feedback pages. If you change provider, update the privacy policy too.

The teacher application form on the Contact page (`contact/#teach`) asks for links to a CV and video, because Formspree only accepts file uploads on its paid plans, up to 25 MB a file.

## Visitor statistics

Google Analytics uses `ANALYTICS_ID` in `assets/site.js` and loads only after a visitor accepts the cookie banner. Empty the ID to remove both. The privacy policy describes this, so change them together.

## Instagram posts

The home page shows the latest posts from @squirredhouse. Every morning, `.github/workflows/instagram.yml` runs `tools/update-instagram.py`, which copies them from a free [Behold](https://behold.so) JSON feed into `assets/instagram/`. Visitors get the pictures from this site, so there are no extra cookies and no Behold view limit to worry about.

- `FEED_ID` in `tools/update-instagram.py` says which feed to use.
- To update straight away, open **Actions → Update Instagram posts → Run workflow**.
- GitHub pauses daily runs after 60 days with no changes to the repo. Turn them back on in the same place.

## Photos

Photos load directly from [Pexels](https://www.pexels.com/license/), which allows free use without credit. The number in each address is the photo's ID: `https://www.pexels.com/photo/ID/` shows the original. To swap one, change the ID in both places in the address and update the `alt` text. Don't place a stock photo beside a testimonial as if it shows the reviewer.

If photos are ever copied into this repo instead, remove Pexels from the privacy policy.

## Privacy policy

Update `privacy/index.html` when a form service, analytics or any other new service is added.

## Rules for this public repo

- Never commit WordPress exports, database backups, passwords or student details.
- Keep page addresses unchanged (`/services/` is the Courses page) so existing links keep working.
- Use relative links, so the site works on both the GitHub preview address and squirred.com.
- Write in British English.
