# Squirred House website

The website for [squirred.com](https://squirred.com): plain HTML and CSS, with no build step.

| Page | File |
|---|---|
| Home | `index.html` |
| About | `about/index.html` |
| Courses | `services/index.html` |
| FAQ | `faq/index.html` |
| Contact | `contact/index.html` |
| Student feedback (not in the menu) | `form/student-feedback-form/index.html` |

Colours, type and layout are in `assets/site.css`. The header and footer are repeated in each page, so change them in all six files.

## Forms

Set `FORM_ENDPOINT` at the top of `assets/site.js` to the address your form service gives you. While it is empty, forms open the visitor's email app with a message to admin@squirred.com.

## Rules for this public repo

- Never commit WordPress exports, database backups, passwords or student details.
- Keep page addresses unchanged (`/services/` is the Courses page) so existing links keep working.
- Use relative links, so the site works on both the GitHub preview address and squirred.com.
- Write in British English.
