# Cyber World — Open World 3D Networking Lab

Founder direction (2026-12-19): along with guided modules, Cyber World will have an
**Open World** where a student can select any device and perform any task, following
the teacher's instructions. Pure English UI. Original design and code.

## Three ways to learn in the same 3D world

### 1. Guided Modules (Module 0–12, CCNA-level, hands-on)
Every module has three things: concept, what the student does in 3D (walk, cable,
terminal), and terminal commands. This makes labs easy to build and grade.

- **Module 0 — Orientation:** walk the lab, see rack/server room, tutorial tooltips,
  pick up cables and devices from inventory. Commands: `help`, `?`, `clear`.
- **Module 1 — Network Devices:** hub, switch, router, firewall, access point, server,
  PC, modem. Walk to each device, inspect front/back panel, ports, LEDs.
  Lab: identify 8 devices and label them correctly.
- **Module 2 — Cabling & Physical Layer:** straight-through, crossover, console
  (rollover), fibre, patch panel, RJ45 T568A/B, speed and duplex. Pick a cable and
  plug it into two ports; wrong cable = red link LED. Console cable PC → router opens
  the terminal. Commands: `show interfaces`, `show ip interface brief`.
  Lab: PC–Switch, Switch–Switch, PC–Router with the correct cable each time.
- **Module 3 — OSI & TCP/IP Model:** 7 layers, encapsulation/decapsulation, PDU
  (frame, packet, segment). 3D packet animation travelling through layers; the
  student can follow the packet. Lab: send a ping and watch each layer work.
- **Module 4 — Ethernet & Switching:** MAC address, MAC table, broadcast domain,
  unicast/multicast/broadcast. Live MAC table hologram above the switch.
  Commands: `show mac address-table`, `show running-config`.
  Lab: 4 PCs on one switch; ping and watch the MAC table build.
- **Module 5 — VLAN, Trunking, STP:** VLAN, access vs trunk, 802.1Q, Spanning Tree,
  EtherChannel. Connect 2 switches, create a loop, watch the broadcast storm, fix
  with STP. Commands: `vlan 10`, `switchport mode access/trunk`, `show vlan brief`,
  `show spanning-tree`. Lab: Sales, HR, IT VLANs with isolation test.
- **Module 6 — IP Addressing & Subnetting:** IPv4, subnet mask, CIDR, VLSM,
  private/public IP, IPv6 intro. Set IP on a PC; wrong subnet = ping fails.
  Commands: `ipconfig`, `ping`. Lab: split a /24 into 4 subnets and assign devices.
- **Module 7 — Routing:** default gateway, routing table, static route, RIP, OSPF,
  inter-VLAN routing (router-on-a-stick). Connect 2–3 routers; route trace highlighted
  on the 3D map. Commands: `ip route`, `show ip route`, `router ospf 1`, `traceroute`.
  Lab: connect 3 office branches.
- **Module 8 — Network Services:** DHCP, DNS, NAT/PAT, NTP, HTTP/FTP. Configure
  DHCP/DNS servers in the server room; PCs receive IPs automatically.
  Commands: `ip dhcp pool`, `nslookup`, `ip nat inside source`.
  Lab: connect the whole LAN to the simulated Internet with NAT.
- **Module 9 — Wireless:** SSID, WPA2/WPA3, channels, AP placement. Mount APs on
  ceiling/wall; signal heatmap in 3D. Lab: cover an office floor with no dead zone.
- **Module 10 — Network Security:** ACL, port security, SSH vs Telnet, firewall rules,
  basic attacks (ARP spoofing, DoS) and defence, all simulated safely. Rogue device
  triggers a port-security alarm. Commands: `access-list`,
  `switchport port-security`, `ssh`, `show access-lists`.
  Lab: block the guest VLAN from the server VLAN.
- **Module 11 — Troubleshooting:** systematic bottom-up approach, common faults.
  Hidden faults in the lab: loose cable, wrong VLAN, wrong IP, missing gateway.
  Commands: `ping`, `traceroute`, `show` commands, basic `debug`.
  Lab: 5 broken scenarios with timer and score.
- **Module 12 — Capstone Project:** build a complete company network: 3 VLANs,
  2 switches, 2 routers, DHCP, NAT, ACL, Wi-Fi, plus documentation. Automatic
  assessment: a checker validates the configuration.

### 2. Open World Sandbox (free mode)
A big open 3D campus — home, school, office, server room, city streets with branch
offices — with no fixed path. The student can:
- Select **any device** from the full library (PC, laptop, phone, hub, switch L2/L3,
  router, wireless router, AP, controller, firewall, server, modem, ONT, printer,
  NAS, IP camera, IoT sensor/actuator, cloud) and place it anywhere.
- Pick **any cable** (straight, crossover, console, fibre, serial) and connect any ports.
- Open **any device** and perform any task: Easy Config GUI, IOS-style CLI, PC desktop
  (terminal, browser, mail, IP settings), server services (DHCP, DNS, HTTP, FTP, mail).
- Send packets, ping, traceroute, watch Live Mode / Slow-Motion Mode packet animation
  with header inspection, and open the auto-drawn logical Map View.
- Save, reset, clone and share creations; export topology image and configuration files.
- Experiment safely: wrong configs break only the simulation, with hints on request.

### 3. Teacher Mode (instruction-driven tasks)
Built for classrooms and coaching institutes:
- Teacher creates a task in plain English or from templates: objective, starting
  topology (or empty open world), allowed devices, time limit, hints, and the
  auto-grader checklist (for example: "VLAN 10 named SALES exists", "PC1 can ping
  PC3", "guest VLAN cannot reach server", "SSH enabled, Telnet disabled").
- Students join with a class code and appear in the same 3D world (multiplayer) or
  in their own copy of the task world, as the teacher chooses.
- Teacher live view: watch any student's screen/world, see progress checklist tick
  in real time, send hints or announcements, freeze/reset a student's lab.
- Auto-grading with score, time taken and mistakes report; leaderboard for the class;
  export results (CSV) for records.
- Competitive mode: same task, fastest correct configuration wins.
- Homework mode: assign open-world tasks with a deadline; students submit saved worlds.

## Core 3D features required
| Feature | Used in |
|---|---|
| First-person/third-person walk + interact (E key / tap) | Every module, open world |
| Device shelf/inventory, pick up and place devices | Module 0 onwards, open world |
| Cable drag-and-connect with port snapping | Module 2 onwards |
| Link LED / activity blink, wrong-cable feedback | Module 2, 4 |
| Console terminal (CLI emulation) + Easy Config GUI | Module 2 onwards |
| PC desktop (terminal, browser, mail, IP settings) | Module 6 onwards |
| Packet animation (Live + Slow-Motion, header inspector) | Module 3, 7, open world |
| Signal heatmap for wireless | Module 9 |
| Fault injection system | Module 11, teacher tasks |
| Auto-grader / checklist engine | Every lab, teacher mode |
| Save / reset / clone lab state, share codes | Everywhere |
| Multiplayer classroom + teacher dashboard | Teacher mode |

## Technical direction
- **3D engine:** Three.js (WebGL) in the browser — runs on any phone/laptop, no
  install, matching Cyber World's promise. Blender models exported as GLB.
  (Unity/Unreal only if a native app is decided later.)
- **Terminal backend:** Phase 1, our own CLI emulator + network simulation engine in
  JavaScript (fast, cheap, full control of teaching hints). Later option: connect a
  real networking backend (Containerlab / GNS3 / EVE-NG style) for advanced labs.
- **Simulation engine:** device state, link state, MAC tables, routing tables, VLANs,
  DHCP/DNS/NAT services and packet flow modelled in code so every action has a
  correct, visible result.

## Safety
All attacks and scans are simulated inside Cyber World, or done only on the student's
own devices/lab with permission. Ethical hacking only: learn to protect, never to harm.
