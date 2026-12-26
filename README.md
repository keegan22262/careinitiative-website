# CARE Initiative Website

Official website for the Community Action, Resilience and Equality Initiative (CARE Initiative) — a youth-led, community-based organisation in Migori County, Kenya.

Live at: https://careinitiative.ngo

## Pages
- `index.html` — Home
- `about.html` — About
- `programs.html` — Programs
- `get-involved.html` — Get Involved
- `contact.html` — Contact

## Structure
```
careinitiative-website/
├── index.html
├── about.html
├── programs.html
├── get-involved.html
├── contact.html
├── api/
│   └── contact.js
├── stories/
│   ├── community-action-migori.html
│   ├── mental-health-matters.html
│   └── planting-trees-planting-hope.html
└── assets/
    ├── images/
    ├── css/
    │   ├── global.css
    │   ├── navbar.css
    │   ├── animations.css
    │   └── pages/
    │       ├── about.css
    │       ├── contact.css
    │       ├── get-involved.css
    │       ├── index.css
    │       ├── programs.css
    │       └── story.css
    └── js/
        └── main.js
```

Raster images are served as WebP files from `assets/images/`; the original JPEG and PNG files are retained there. The social-sharing preview remains PNG for compatibility. Google Fonts, Font Awesome, and Google Maps are still loaded externally.

## Local preview
```bash
cd careinitiative-website
python3 -m http.server 8080
```
Then open http://localhost:8080

This static preview does not run the contact form API. Use `vercel dev` with
the Resend environment variables below to test email submissions locally.

## Deploy
Pushed to GitHub → auto-deployed via Vercel → connected to careinitiative.ngo via Cloudflare DNS.

## Contact form email setup
The contact form sends submissions through the Vercel serverless endpoint at
`api/contact.js` using Resend. Before it can deliver live email:

1. Add and verify `careinitiative.ngo` in Resend. Add the DNS records Resend
   provides to the domain's Cloudflare DNS settings.
2. Create a Resend API key.
3. In the Vercel project settings, add these environment variables for the
   environments where the form should work:
   - `RESEND_API_KEY` — the Resend API key.
   - `CARE_EMAIL_FROM` — a sender address on the verified domain, such as
     `CARE Initiative <website@careinitiative.ngo>`.
   - `CARE_CONTACT_EMAIL` — the destination inbox, currently
     `careinitiative13@gmail.com`.
4. Redeploy the site after setting the variables.

For local testing, copy `.env.example` to `.env`, replace the Resend API key
placeholder, and run `vercel dev` so the `/api/contact` endpoint is available.
The sender domain must be verified in Resend for delivery.Do not commit API keys.