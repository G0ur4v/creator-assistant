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

The app needs no runtime server. Its base path defaults to `/creator-assistant/` for GitHub Pages. To deploy to Cloudflare Workers from a connected Git repository, configure the production branch as `master`, build command as `npm run build`, and deploy command as `npx wrangler deploy`; set the build variables `DEPLOY_BASE` to `/` and `NODE_VERSION` to `24`. `wrangler.jsonc` configures `dist` as static assets and serves the generated `404.html` for unknown paths. Cloudflare Workers builds independently from the GitHub Pages workflow, which can remain enabled.

The build prerenders route directories (for example, `/invoice-generator/` serves `dist/invoice-generator/index.html`) and generates `dist/404.html`. For another HTTPS static host, set `DEPLOY_BASE` to the path where the app will be served; use `/` for the domain root.

Set `VITE_CONTACT_EMAIL` to a monitored support address at build time to enable the Contact page's mail link. The app does not send email; the link opens the user's mail client. Advertisement slots are placeholders only. Adding real ads or analytics would change the privacy model and is not part of this app.

## Data and exports

- The invoice profile (including the optional PAN number), logo, and sequence are saved in local storage on the current browser and origin. The optional PAN PDF is held in browser memory and appended to the downloaded invoice; it is not saved. **New invoice** advances the sequence and discards the current draft. Other tool inputs are not persisted; download before navigating away.
- **Clear All Local Data** removes Creator Desk's stored values and resets the current session, not files that have already been downloaded.
- Generated PDF pages are A4 and use a high-resolution snapshot of the preview. Rate cards and media kits fit one page and also export as 2,100-pixel-wide PNGs. For selectable text, use the browser's Print → Save as PDF.
- The Media Kit can append an optional Edits insights PDF (up to 20 MB) after the kit page when you select **Download PDF**. Download the report in Edits, then select it in Creator Desk. The file stays in browser memory and is not included in PNG or browser Print.
- Rate cards can use calculated estimates with editable add-on percentages, or custom deliverables and prices with per-deliverable Low/Market/High visibility checkboxes and the same negotiable add-on options. Selected custom prices appear together in one Range column. Custom rates are entered directly; add-on percentages are shown as terms and are not automatically applied to custom prices.
- Payment QR codes encode a UPI request or the supplied HTTPS payment link; Creator Desk does not move money or verify payment. A drawn signature is an image, not a verified electronic-signature workflow.
- **PDF Signer** opens unlocked PDFs up to 50 MB. Draw, upload, or type a signature, place it on one or more pages, and drag or resize each mark before downloading a signed copy. The PDF and signatures stay in browser memory until you leave the tool. A visible signature is not a certificate-based digital signature.
