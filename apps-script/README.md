# Harmony Booking API deployment

This Apps Script is the only layer allowed to access the Harmony booking spreadsheet. The Angular client sends only the appointment request.

## Deploy

1. Open the existing Harmony booking spreadsheet.
2. Choose **Extensions → Apps Script**.
3. Replace the editor contents with `Code.gs` from this folder.
4. In **Project Settings**, set the time zone to **Africa/Cairo**.
5. Choose **Deploy → New deployment → Web app**.
6. Set **Execute as** to **Me** and allow access for **Anyone**.
7. Authorize the spreadsheet permission and deploy.
8. Copy the URL ending in `/exec` into `src/environments/environment.ts` as `bookingApiUrl`.

Do not use the `/dev` test URL in the Angular production configuration. A new Apps Script deployment/version is required after backend changes.

## First request

The first valid request automatically creates an `Appointments` worksheet if it does not exist. It creates the required headers, freezes row 1, adds a filter and status validation, formats dates and phone numbers, and sizes the columns.

If an `Appointments` worksheet already exists with different headers, the API refuses to overwrite it. Rename the old sheet or update its headers to match `APPOINTMENT_HEADERS` before retrying.

## Safe production smoke test

After deploying, submit one clearly identifiable test request through the website, then repeat the exact same request. The first response must return `duplicate: false`; the second must return `duplicate: true`, and the sheet must contain only one matching row. Delete test patient data when testing is complete according to the clinic's data-handling policy.

For the simultaneous-request check, set `HARMONY_BOOKING_API_URL` in your terminal to the deployed `/exec` URL and run `npm run test:booking-live`. The script sends two identical requests concurrently, replays the request once, requires a shared reference number, and prints the single QA row marker to remove after checking the sheet.

Keep the service allowlist, closed weekdays and holidays in `Code.gs` synchronized with the central Angular clinic configuration whenever those settings change.
