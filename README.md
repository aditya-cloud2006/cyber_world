# Cyber World — Cybersecurity Ki Duniya

A 3D cybersecurity learning world for kids and beginners, built like a game and taught like TryHackMe.

Walk into a domain's 3D room, go to a computer, sit down, and start learning by doing:
theory in simple Hindi/Hinglish + hands-on labs + missions + flags.

## Vision
- Every cybersecurity field is a place you can walk into, not just a chapter you read.
- Each domain has its own 3D environment (Blender-made models), theory, labs and missions.
- Learn by doing: terminal, tools and safe simulated targets inside the world.
- Made for Bharat: simple language, runs on any phone/laptop browser, no heavy PC needed.

## Domains (world map)
1. **Lobby / Cyber City** — character spawn, domain portals, leaderboard, profile
2. **Networking Nagar** — IP, ports, cables, router/switch lab, ping missions
3. **Linux Gali** — terminal basics, files, permissions, bash missions
4. **Recon / OSINT Chowk** — Google dorks, WHOIS, Sherlock, ExifTool missions
5. **Web Security Bazaar** — how websites work, XSS/SQLi concepts on safe demo targets
6. **Cryptography Mahal** — ciphers, hashing, password cracking concepts (safe labs)
7. **Forensics Lab** — logs, files, metadata, evidence missions
8. **SOC / Blue Team Tower** — detect attacks, alerts, incident response simulation
9. **Red Team Arena** — ethical hacking missions on simulated targets only
10. **Cloud & Mobile Zone** — cloud basics, app permissions, mobile safety
11. **AI Security Quarter** — prompt injection, deepfake detection, AI scams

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
  index.html            # entry point (3D world)
  src/                  # world engine, rooms, terminal, missions
  assets/models/        # Blender GLB models
  assets/textures/
  content/domains/      # theory + lab content per domain (JSON/MD)
  docs/                 # world map, roadmap, design notes
```

## Status
- Step 1: project skeleton + world map. ✅
- Step 2: hero domain-selection page + 3D lobby room — cinematic hero page
  where you choose from all 10 cyber domains (Networking Nagar is the
  recommended first domain), then enter the lobby in front of your chosen
  domain's neon portal (Networking, Linux, OSINT, Web Security, SOC,
  Red Team portals are built; Cryptography, Forensics, Cloud & Mobile and
  AI Security rooms are coming soon), walking character, third-person
  camera, mobile joystick, game HUD + minimap, "Domain Badlo" menu to
  change domain anytime. UI is Hinglish-first (English only for brand
  and cyber terms). ✅
- Next (Step 3): first computer station — walk to it, press E, terminal opens.

## How to run
No build step, no install. Three.js loads from CDN, so internet is needed.

- Easiest: open `index.html` in a browser, or
- Local server (recommended): `npx serve .` in this folder, then open the shown URL, or
- VS Code / Antigravity: use the Live Server extension on `index.html`.

## Controls
- **Hero page:** tap/click a domain card to choose, then the Enter button —
  you spawn in the lobby facing that domain's portal
- **Domain Badlo button** (in-game) — reopen the domain-selection page
- **WASD / Arrow keys** — walk (camera-relative)
- **Shift** — run
- **Mouse drag** — orbit camera, **mouse wheel** — zoom
- **E** — interact (near a portal)
- **Mobile:** left joystick to walk (push fully to run), drag to orbit camera,
  pinch to zoom, tap the portal card to interact
