# Kapali Tamsuk — Next.js / Vercel

Nepali Kapali Tamsuk form builder with editable fields, live preview, A4 printing, browser-local draft saving, and print layout controls.

## Run locally
1. Install Node.js 18+
2. `npm install`
3. `npm run dev`
4. Open http://localhost:3000

## Deploy to Vercel
1. Push this folder to GitHub.
2. Import the repository at https://vercel.com/new.
3. Keep the default Next.js settings and deploy.

## Features
- Nepali Kapali Tamsuk fields from creditor and debtor through witnesses and deed writer.
- Automatic Nepali amount-in-words suggestion for whole rupee amounts, with manual editing.
- Bikram Sambat month and weekday selectors; year and day are entered manually.
- Save and restore a draft in the same browser using localStorage.
- Adjustable print font size and page margins; A4 print / Save as PDF.
- No application backend; entered details are not sent to a server.

## Important limitations
- Nepali amount wording is a convenience helper for whole numbers only; review and correct it before signing.
- BS date conversion is not automatic. Select the month and enter the BS year/day manually.
- Only the supplied Kapali Tamsuk wording is implemented. Additional legal document templates should be added only with their independently reviewed text.
- A document reference is generated for identification on the preview. It is not a QR-based authenticity check. A genuine public verification service requires a backend and a verification registry.
- This is a formatting utility, not legal advice or a verification of enforceability. Have final wording and execution formalities reviewed by a Nepal-qualified legal professional.
