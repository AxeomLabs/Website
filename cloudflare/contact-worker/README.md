# AxeomLabs contact endpoint prototype

This Worker replaces the browser-exposed Web3Forms access key with a server-side validation boundary. It accepts only the AxeomLabs website origin, enforces an 8 KB request cap and field limits, validates an invisible Turnstile token server-side, applies per-IP and per-location send rate limits, and sends a plain-text notification through Brevo to a fixed company recipient. The visitor cannot choose the recipient or sender.

## Required account setup before deployment

1. Create an Invisible Turnstile widget restricted to `www.axeomlabs.in` with action `contact`.
2. Set Worker secrets `TURNSTILE_SECRET` and `BREVO_API_KEY` using the Cloudflare dashboard or Wrangler secrets. Never commit either value.
3. Confirm `founder@axeomlabs.in` is an approved sender in Brevo and the account stays on the Free plan. Brevo's published Free tier currently includes 300 sends per day. The Free plan adds Brevo branding to delivered mail.
4. Confirm `forms.axeomlabs.in` is available, then create the Worker custom domain. Do not deploy until email authentication and recipient delivery are confirmed.
5. Set the public `VITE_TURNSTILE_SITE_KEY` build variable in Vercel. Set `VITE_CONTACT_PROVIDER=worker` only after the custom domain and delivery have been verified. The frontend uses the site key only; the secret remains in the Worker.
6. Rotate `BREVO_API_KEY` by creating a replacement key in Brevo, updating the Cloudflare Worker secret, confirming test delivery, then revoking the old key. Do not expose either key in browser code or repository files.

The rate limit bindings are approximate and apply separately in each Cloudflare location. The send limit is not a strict worldwide quota and can be exceeded across locations while counts synchronize. These limits reduce local bursts; Turnstile validation, strict field limits, and the mail provider quota remain the other abuse controls. Use a Durable Object if a strict shared quota becomes a requirement. The Worker derives a UUIDv5 idempotency key from the client request ID and normalized enquiry fields. Retrying the same enquiry reuses its key, while reusing an ID with changed content produces a different key. This prototype has not been deployed or sent a real email.

Run local tests with `node --test test/index.test.js` from this directory. The tests mock Siteverify and Brevo. They never send email.
