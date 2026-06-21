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
└── assets/
    ├── images/
    ├── css/
    │   ├── global.css
    │   └── animations.css
    └── js/
        └── main.js
```

## Local preview
```bash
cd careinitiative-website
python3 -m http.server 8080
```
Then open http://localhost:8080

## Deploy
Pushed to GitHub → auto-deployed via Vercel → connected to careinitiative.ngo via Cloudflare DNS.