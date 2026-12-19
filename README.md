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
Step 1: project skeleton + world map. Next: 3D lobby room with walking character.
