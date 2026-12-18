# Creator Desk

Creator Desk is a free, client-side toolkit for content creators: invoices with payment QR codes, brand-deal rate estimates, one-page media kits, sponsorship agreements, and a PDF signer.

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

Open `/creator-assistant/` on the local dev or preview server.

In development, filter the browser console for `[Creator Desk]` (enable verbose logs to see debug events). Warnings and errors remain visible in production. Logs contain event labels only, not form values, images, payment links, or signatures.

## Deploy

In the GitHub repository, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. The Pages workflow builds and publishes `dist` on pushes to `master`; you can also run it manually from the Actions tab. The project site is [g0ur4v.github.io/creator-assistant/](https://g0ur4v.github.io/creator-assistant/).

The app is built for `/creator-assistant/` and needs no runtime server. For another HTTPS static host, serve `dist` under that same path. Serve route directories through their `index.html` files (for example, `/creator-assistant/invoice-generator/` serves `dist/invoice-generator/index.html`), and use the generated `404.html` for unknown paths.

Set `VITE_CONTACT_EMAIL` to a monitored support address at build time to enable the Contact page's mail link. The app does not send email; the link opens the user's mail client. Advertisement slots are placeholders only. Adding real ads or analytics would change the privacy model and is not part of this app.

## Data and exports

- The invoice profile, logo, and sequence are saved in local storage on the current browser and origin. **New invoice** advances the sequence and discards the current draft. Other tool inputs are not persisted; download before navigating away.
- **Clear All Local Data** removes Creator Desk's stored values and resets the current session, not files that have already been downloaded.
- PDF files are A4 and use a high-resolution snapshot of the preview. Rate cards and media kits fit one page and also export as 2,100-pixel-wide PNGs. For selectable text, use the browser's Print → Save as PDF.
- Payment QR codes encode a UPI request or the supplied HTTPS payment link; Creator Desk does not move money or verify payment. A drawn signature is an image, not a verified electronic-signature workflow.
- **PDF Signer** opens unlocked PDFs up to 50 MB. Draw, upload, or type a signature, place it on one or more pages, and drag or resize each mark before downloading a signed copy. The PDF and signatures stay in browser memory until you leave the tool. A visible signature is not a certificate-based digital signature.
