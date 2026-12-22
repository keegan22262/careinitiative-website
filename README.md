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

All site photos are stored locally in `assets/images/` as JPEGs. They were originally sourced from Unsplash. Google Fonts, Font Awesome, and Google Maps are still loaded externally.

## Local preview
```bash
cd careinitiative-website
python3 -m http.server 8080
```
Then open http://localhost:8080

## Deploy
Pushed to GitHub → auto-deployed via Vercel → connected to careinitiative.ngo via Cloudflare DNS.