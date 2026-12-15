# Matushri Dental Care

The existing Teal Dental site builds to static HTML, CSS, images and a small browser script. It covers the single clinic in Alambagh and includes ten main pages and nine individual treatment guides.

## Open it

Open `dist/index.html` in a browser. To preview from a local web address, open a terminal in this project folder and run:

```powershell
npm.cmd start
```

Then visit [http://localhost:3000](http://localhost:3000). The local preview serves only published files. Node.js 24 is used to build or preview the site on your computer.

## Add clinic-approved details

Edit the existing local `.env` file and set the values the clinic has approved. Leave unknown values blank. Phone and WhatsApp numbers should be in international format, starting with `+91` for India.

| Setting | Adds |
|---|---|
| `ALAMBAGH_PHONE` | Overrides the clinic’s published contact number |
| `ALAMBAGH_WHATSAPP` | WhatsApp button for an approved number |
| `ALAMBAGH_EMAIL` | Overrides the clinic’s published email address |
| `ALAMBAGH_HOURS` | Replaces the listed schedule with clinic-confirmed hours |

Run `npm.cmd run build` after changing the details. Patients use those links to contact staff directly. The enquiry form prepares a draft in the browser and opens an available email or WhatsApp app for review and sending. Contact details awaiting approval are marked on the page.

## Publish

Set `SITE_URL` in `.env` to the final HTTPS origin, then run `npm.cmd run build`. Upload **only the contents of `dist`**, with the subfolders intact, to your static hosting provider. The build generates a sitemap and robots file for the configured domain. For container hosting, the Dockerfile also serves the generated `dist` folder.

The deployment folder contains no staff dashboard, server-submitted forms, server files, credentials or database. Earlier local data and backend source files are kept outside `dist`. Keep any existing `.env` and `data` folder private.

## Verify before publishing

Confirm the Alambagh clinic’s current hours, consultation fee, treatment availability and map pin. The listed hours on the site ask patients to call ahead because other listings show different schedules.

Run `npm.cmd test` to check internal links and direct-contact configuration.
