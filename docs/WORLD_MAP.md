# Cyber World — World Map & Build Steps

## How learning works in every domain
1. Walk into the domain's 3D room.
2. Go to a computer / station and interact (E key / tap).
3. Theory opens in simple Hindi/Hinglish (short, visual, example-first).
4. Lab mission starts on the in-world computer (terminal/tools, safe simulated target).
5. Capture the flag / answer, earn XP, unlock next mission and next room.

## Build steps (live, one by one)
- Step 1: Repo skeleton, README, world map. ✅ done
- Step 2: Hero domain-selection page (all 10 cyber domains, Networking Nagar
  recommended first) + 3D lobby room — floor, walls, lights, domain portals,
  walking character (WASD + mobile joystick). ✅ done
  (choose a domain on the hero page, spawn facing its portal; 6 neon portals
  built, remaining 4 domain rooms coming; HUD/minimap in `index.html`)
- Step 3: First computer station — walk to it, press E, terminal opens. ⬅ next
- Step 4: First domain room: Networking Nagar (cables, router, switch, PC models; ping mission).
- Step 5: Theory + mission system (JSON content, XP, flags, progress save).
- Step 6: Recon/OSINT Chowk (Nmap + OSINT missions, scanme.nmap.org / demo targets).
- Step 7: Linux Gali, then remaining domains one by one.
- Step 8: Blender model pass for each room (GLB), sound, polish, leaderboard.
- Step 9: Accounts, classes/coaching mode, launch.

## Tech choice (v1)
- Web-first: HTML + JavaScript + Three.js, runs in any browser/phone, no install.
- Models: Blender → GLB. Code-made placeholder shapes first, Blender models replace them room by room.
- Content as data: theory/missions in JSON so new labs don't need engine changes.
