# Creator Desk

Creator Desk is a free, client-side toolkit for content creators: invoices with payment QR codes, brand-deal rate estimates, one-page media kits, and sponsorship agreements with drawn signatures.

## Develop and verify

Requires Node.js 24 LTS and npm.

```text
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

In development, filter the browser console for `[Creator Desk]` (enable verbose logs to see debug events). Warnings and errors remain visible in production. Logs contain event labels only, not form values, images, payment links, or signatures.

## Deploy

Publish `dist` to an HTTPS static host. There is no runtime server. The build prerenders all eight routes with page metadata and writes `404.html`. Configure the host to serve directory indexes (for example, `/invoice-generator` should resolve to `/invoice-generator/index.html`) and to use `404.html` for unknown paths. Use the site root as the base path.

Set `VITE_CONTACT_EMAIL` to a monitored support address at build time to enable the Contact page's mail link. The app does not send email; the link opens the user's mail client. Advertisement slots are placeholders only. Adding real ads or analytics would change the privacy model and is not part of this app.

## Data and exports

- The invoice profile, logo, and sequence are saved in local storage on the current browser and origin. **New invoice** advances the sequence and discards the current draft. Other tool inputs are not persisted; download before navigating away.
- **Clear All Local Data** removes Creator Desk's stored values and resets the current session, not files that have already been downloaded.
- PDF files are A4 and use a high-resolution snapshot of the preview. Rate cards and media kits fit one page and also export as 2,100-pixel-wide PNGs. For selectable text, use the browser's Print → Save as PDF.
- Payment QR codes encode a UPI request or the supplied HTTPS payment link; Creator Desk does not move money or verify payment. A drawn signature is an image, not a verified electronic-signature workflow.
