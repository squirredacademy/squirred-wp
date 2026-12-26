# Squirred House website

The website for [squirred.com](https://squirred.com): plain HTML and CSS, with no build step.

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

`assets/motif.svg` and `assets/motif-dark.svg` are the icon patterns behind the light and maroon sections.

The footer shows the registered company name, number and office. UK company websites must show these, so keep them.

## Forms

All forms send to one [Formspree](https://formspree.io) form, set in each form's `action`. Formspree emails the messages to the company inbox. To change it, replace the address on the home, Courses, Contact and Student feedback pages. If you change provider, update the privacy policy too.

## Visitor statistics

Google Analytics uses `ANALYTICS_ID` in `assets/site.js` and loads only after a visitor accepts the cookie banner. Empty the ID to remove both. The privacy policy describes this, so change them together.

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
