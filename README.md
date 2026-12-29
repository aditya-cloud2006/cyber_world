# Cyber World — The World of Cybersecurity

A 3D cybersecurity learning world for kids and beginners, built like a game and taught like TryHackMe.

Walk into a domain's 3D room, go to a computer, sit down, and start learning by doing:
theory in simple English + hands-on labs + missions + flags.

## Vision
- Every cybersecurity field is a place you can walk into, not just a chapter you read.
- Each domain has its own 3D environment (Blender-made models), theory, labs and missions.
- Learn by doing: terminal, tools and safe simulated targets inside the world.
- Made for India: simple English, runs on any phone/laptop browser, no heavy PC needed.

## Domains (world map)
1. **Lobby / Cyber City** — character spawn, domain portals, leaderboard, profile
2. **Networking** — IP, ports, cables, router/switch lab, ping missions
3. **Linux** — terminal basics, files, permissions, bash missions
4. **Recon & OSINT** — Google dorks, WHOIS, Sherlock, ExifTool missions
5. **Web Security** — how websites work, XSS/SQLi concepts on safe demo targets
6. **Cryptography** — ciphers, hashing, password cracking concepts (safe labs)
7. **Forensics** — logs, files, metadata, evidence missions
8. **SOC / Blue Team** — detect attacks, alerts, incident response simulation
9. **Red Team** — ethical hacking missions on simulated targets only
10. **Cloud & Mobile** — cloud basics, app permissions, mobile safety
11. **AI Security** — prompt injection, deepfake detection, AI scams

## Rules of the world
- Only simulated/safe targets inside Cyber World, or targets with clear permission (e.g. scanme.nmap.org).
- Ethical hacking only: learn to protect, never to harm.
- No real credentials, no real victim data in the repo.

## Build workflow (Founder + CEO + AI employees)
- Founder: Aditya — final decisions, testing every step live.
- CEO: Mills — planning, coding, pushing small commits step by step.
- Aditya watches live: GitHub Desktop pull → open folder in Antigravity → run and test.
- Blender models are made in Aditya's PC Blender (Tailscale + MCP) and exported as GLB into `assets/models/`.

## Repo structure
```
cyber_world/
  index.html            # entry point (light-theme marketing page)
  src/                  # world engine, rooms, terminal, missions
  assets/models/        # Blender GLB models
  assets/textures/
  content/domains/      # theory + lab content per domain (JSON/MD)
  docs/                 # world map, roadmap, design notes
```

## Status
- **Networking is complete and launch-ready:** Part A Computer Networks
  (10 modules, 70 lessons, 21 labs, 10 rooms, 10 missions) and Part B
  Network Security (10 modules, 50 lessons, 20 labs, 10 rooms).
- Academy dashboard with XP, levels, ranks, skills and career path;
  progress saved in the browser (localStorage).
- 3D Open World hall (Blender) with a 123-asset library, manual cable
  plugging, monitor-frame PC desktop (CyberOS: File Explorer, Settings,
  Security, PowerShell and CMD that read the real cable graph).
- Other domains (Linux, OSINT, Web Security, ...) are Coming Soon.

## How to run
No build step, no install. Serve the folder over HTTP (the 3D hall
cannot load from `file://`):

```bash
python -m http.server 8000
# open http://localhost:8000/index.html
```

## Deploy
Any static host works (GitHub Pages, Cloudflare Pages, Netlify, Vercel):
publish this folder as-is. All paths are relative; `404.html` is included.
An internet connection is needed for Google Fonts and the Three.js CDN
used by the 3D hall.

## Network Academy (Part A)
Each module is one path: **3D room → lessons → hands-on labs → mission**.

| File | What it holds |
|---|---|
| `part-a.html`, `academy-ui.js` | Dashboard: rank, level, XP, skills, career path |
| `academy-core.js` | XP, level, rank and skill rules |
| `academy-world.js` | Puts rooms and labs inside the Open World Blender hall |
| `lab.js`, `labs-data.js` | Hands-on labs (`open-world.html?lab=<id>`) |
| `netsim.js` | Switch / router / PC / server simulator used by CLI labs |
| `room-ui.js`, `rooms-data.js` | Module rooms (`open-world.html?room=a1`), devices from `assets/devices` |

Add a lab by adding an entry to `labs-data.js`; add a room item in `rooms-data.js`.
Progress is saved in the browser (localStorage) only.

## Part B: Network Security
`part-b.html` uses the same academy. Lessons: `partb-data-1.js`, `partb-data-2.js`. Rooms and labs: `partb-world.js`.
The last lab of each module is its mission. `netsim.js` also simulates access lists (stateful) and hardening commands.
All attack content is for recognition and defence only.

## Website
Marketing: `index.html`, `domains.html`, `domain.html?d=`, `pricing.html`. Profile preview: `signup.html`, `login.html`, `checkout.html`, `account.html`.
Legal: `privacy.html`, `terms.html`, `refund.html`, `contact.html`. Prices and domains live in `config.js`; design in `site.css`.
No backend: no real authentication or payments. Both need a server before launch.
