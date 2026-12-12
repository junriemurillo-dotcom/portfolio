# Junrie D. Murillo: A Frontend Developer's Quest

A retro RPG-themed personal portfolio for **IT110 Web Systems and Technologies** at Caraga State University.

🔗 **Live site:** https://junrie-murillo.vercel.app

![Screenshot of the portfolio title screen](images/portfolio.png)

👤 **Author:** Junrie D. Murillo · BSIT 3rd Year

## Concept
The site plays like a classic 16-bit RPG. Visitors start at a title screen, meet the "player" in a character
profile, browse a skill tree and a quest log, and send a party request to get in touch. Exploring the
site earns XP and unlocks achievements.

## Sections
| Section | Game name | What's inside |
|---|---|---|
| Home | Title Screen | Pixel landscape, name, keyboard-controlled title menu, pixel-art hero sprite |
| About | Player Profile | Character card, typewriter dialogue box, inventory with hobby tooltips |
| Skills | Skill Tree | Skill groups with levels and XP bars |
| Projects | Quest Log | Project cards with status badges, party members, "loot" (tech used), and a filter |
| Contact | Join My Party | Links and a validated contact form |

## Features
- **XP and achievements**: 7 achievements (one secret) and level-ups, saved with `localStorage`
- **Title menu** controlled with ↑ / ↓ / Enter, mouse, or touch
- **Dialogue box** with typewriter text and pages
- **8-bit sound effects** generated with the Web Audio API (off by default)
- **Day/night mode**, saved between visits
- **Pixel-art sprite** drawn on a `<canvas>` from a 16×22 pixel map
- **Quest filter**, **contact form validation** (sent through Formspree), and a **mobile menu**
- **Responsive layout** with CSS Grid, Flexbox, and media queries at 576 / 768 / 992 px
- Respects **reduced-motion** settings

## Built with
HTML5 · CSS3 · Vanilla JavaScript · Git & GitHub · Vercel · Fonts: Press Start 2P, Pixelify Sans (Google Fonts)

## Project structure
```
portfolio/
├── index.html      page structure and content
├── css/style.css   themes, pixel UI, layout, and responsive rules
├── js/script.js    XP system, sound, menu, dialogue, filter, form
└── images/         profile photo, project previews, favicon
```

## Run locally
```bash
git clone https://github.com/junriemurillo-dotcom/portfolio.git
```
Open `index.html` in a browser, or use the VS Code **Live Server** extension.

## Deployment
Hosted on Vercel. Every push to `main` redeploys the site automatically.
