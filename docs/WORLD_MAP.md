# Cyber World — World Map & Build Steps

## How learning works in every domain
1. Choose a domain (Networking Nagar first).
2. Theory in simple Hindi/Hinglish (short, visual, example-first).
3. Lab mission on safe simulated targets (terminal/tools).
4. Capture the flag / answer, earn XP, unlock the next mission.
5. Later phase: the same domains as walkable 3D rooms (Blender models).

## Build steps (live, one by one)
- Step 1: Repo skeleton, README, world map. ✅ done
- Step 2: 3D lobby experiment — built and tested, UI rejected by Aditya;
  frontend pivoted on 2026-12-19.
- Step 2 (new): Simple professional light-theme marketing page — hero,
  all 10 domains, how it works, roadmap, FAQ. Hinglish-first, no 3D. ⬅ current
- Step 3: First domain lessons: Networking Nagar theory + labs
  (IP, ports, ping missions).
- Step 4: Theory + mission system (JSON content, XP, flags, progress save).
- Step 5: Linux Gali, then OSINT Chowk (Nmap + OSINT missions,
  scanme.nmap.org / demo targets), then remaining domains one by one.
- Step 6: Accounts, classes/coaching mode, launch.
- Later phase: 3D world — Blender GLB rooms, walking character,
  computer stations (the original vision, after lessons prove out).

## Tech choice (v1)
- Web-first: plain HTML/CSS + small vanilla JavaScript, runs in any
  browser/phone, no install, no build step.
- Content as data: theory/missions in JSON so new labs don't need engine changes.
- 3D later: Three.js + Blender → GLB models, room by room.
