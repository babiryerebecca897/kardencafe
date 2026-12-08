# Kidern Café Official Website

**Project:** Design and Development of a Customer-Oriented Website for Kidern Café
**Client:** Kidern Café, Market Street, Masaka, Uganda
**Developer:** Nasolo Babirye Rebecca, Lead Web Developer, TechSphere Systems
**Reg. No:** 2600503389
**Technology:** HTML5, CSS3, vanilla JavaScript. No libraries, frameworks or templates.

**AI assistance disclosure:** this project was written and edited with an AI tool (Claude, by Anthropic). Every file carries a comment saying so.

## Current state
The real menu, prices and photos, the phone/WhatsApp number (0779860256), the location (opposite Equity Bank) and opening hours (07:00 to 23:00) are entered. Items still awaiting client confirmation are the `class="pending"` paragraphs, the email address, the exact map pin and delivery charges.

## Information the client must supply
| Item | Where to enter it |
|---|---|
| Telephone, approved email, approved WhatsApp number | `BUSINESS` in `js/main.js` (the footer and contact page update) |
| Opening hours for each day | `BUSINESS.hours` in `js/main.js` |
| Menu names, categories, prices, descriptions, preference labels | `MENU` in `js/main.js`; then set `IS_DEMO_MENU = false` |
| Which meals are featured | `featured: true` |
| Budget ranges that suit the real prices | budget `<option>`s in `index.html` |
| Photographs and permission to use them | `images/`, then update paths and `alt` text |
| Introduction, background, story, mission, values, experience, advantages | replace the `class="pending"` paragraphs in `index.html` and `about.html` |
| Promotions, delivery and other charges, exact map pin | `index.html`, `menu.html`, `contact.html` |

Example entries (the format only, **not** real hours):

    1: { open: "HH:MM", close: "HH:MM" },   // Monday, 24-hour clock
    0: { closed: true },                    // a day the café is closed

Photographs: use JPG or WebP, about 800 × 560 px for meals and 600 × 720 px for the arched images, ideally under 200 KB. Change "Illustration" captions and `alt` text to describe the real photo.

## Run it locally
Open `index.html` in a browser, or in this folder run `python -m http.server 8000` and visit `http://localhost:8000`. The contact form **cannot deliver messages locally**; it needs Netlify.

## Deploy to Netlify
1. Unzip the project.
2. Sign in at app.netlify.com and add a new site by manual deploy: drag in the `kidern-cafe-website` folder (the one that directly contains `index.html`).
3. Open the site's **Forms** page and select **Enable form detection**.
4. **Deploy again** (drag the folder in again). Detection only applies from the next deploy.
5. Check that a form named `contact` is listed under Forms.
6. Go to **Forms > Submission notifications**, add an **email notification** for the `contact` form, and enter an address the client has approved (use your own while testing).
7. Open the live contact page and send a message with a real email address and a real sentence.
8. Confirm all three: the green success message, the entry under Forms, and the email in the inbox (check spam too). If an entry is missing, look in the spam submissions list.

How it works: `data-netlify="true"` and `name="contact"` register the form; the hidden `form-name` field identifies it; `netlify-honeypot="bot-field"` traps simple bots. JavaScript posts the data and shows success only when the server returns an OK response. Without JavaScript the form posts normally and opens `success.html`. Some other hosts or local servers may also answer "OK" without delivering anything, so only the Netlify entry and email prove delivery.

Netlify's menus and plan limits can change; see https://docs.netlify.com/manage/forms/setup

## Tests already run
Automated, in headless Chromium on a local server, on 5 December 2026:
- No horizontal overflow at 320, 375, 768, 1024 and 1440 px on all five pages.
- Local links and files exist; one `h1` per page; no console errors or failed requests on page load.
- Mobile menu opens and closes with Escape.
- Meal Finder: a matching case and a no-match case.
- Order Builder: empty order, add, increase, decrease, remove, limit of 20, totals, name required, prepared message, category filter.
- Business status: open, closed, overnight, unconfirmed, and conversion to Kampala time.
- Contact form: required fields, bad email, failure message with text kept, success against a **simulated** server reply.

**Not yet tested:** real Netlify delivery and email, real phones, Safari and Firefox, screen readers, the WhatsApp link, copy button, external map link.

## Your test checklist (tick on desktop and on a phone)
| # | Do this | Expected | Desktop | Mobile |
|---|---|---|---|---|
| 1 | Visit every navigation and footer link | Correct page; current page highlighted | | |
| 2 | Press Tab through each page | Visible focus; first stop is "Skip to main content" | | |
| 3 | Open the phone menu, then close it | Opens and closes | | |
| 4 | Finder: Drinks, up to UGX 5,000 | One drink (demo data) | | |
| 5 | Finder: Meals, up to UGX 5,000 | "No meal matches" message | | |
| 6 | Press "View on menu" | Menu opens at that item | | |
| 7 | Prepare an empty order | Error message | | |
| 8 | Add Sample Meal A twice and Sample Drink A once | UGX 28,000 | | |
| 9 | Use −, + and Remove | Totals stay correct | | |
| 10 | Prepare with name, then press Copy | "Not sent yet" shown; text pastes | | |
| 11 | Submit an empty contact form | Errors beside required fields | | |
| 12 | Send a valid message on Netlify | Success, dashboard entry and email | | |
| 13 | After adding hours, compare status with the real time | Correct open/closed | | |
| 14 | After adding WhatsApp and the real menu | WhatsApp opens with the message, unsent | | |
| 15 | Zoom to 200% and rotate the phone | Readable, no sideways scrolling | | |
| 16 | Run Lighthouse in Chrome DevTools and the validator at validator.w3.org | Fix anything reported | | |
