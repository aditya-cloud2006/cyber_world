# Cyber World — Everything Packet Tracer Does, Inside Our 3D Environment

Goal (founder direction, 2026-12-19): whatever students can do in Cisco Packet Tracer,
they should be able to do inside Cyber World's 3D environment — walking around,
picking up devices and cables, plugging them in, sitting at a computer, and
configuring everything. Our own original design and code; same learning capabilities,
better experience (3D, game missions, pure English, runs in a browser on any phone).

## What Packet Tracer can do → How Cyber World 3D will do it

### 1. Build topologies (drag-and-drop devices and cables)
- Packet Tracer: drag routers, switches, PCs, servers, APs, firewalls, IoT devices
  onto a 2D canvas; connect with copper, fibre, serial, console and wireless links.
- Cyber World 3D: walk to the Device Shelf, pick up a device, place it on a desk/rack;
  pick up a cable, walk to a port, plug it in. Link lights, cable colour and type
  (straight/crossover/fibre/console) matter. Wrong cable/port = no link, with a hint.
- Device library to build: PC, laptop, phone, server, printer, IP phone, hub, bridge,
  Layer 2 switch, Layer 3 switch, router, wireless router, access point, wireless
  controller, firewall (ASA-style), modem, ONT, cloud, IoT sensor/actuator, camera.

### 2. Configure devices (GUI + Cisco IOS-style CLI)
- Packet Tracer: Config tab (GUI) and simulated IOS CLI per device.
- Cyber World 3D: click a device / sit at its console → glass panel with two tabs:
  "Easy Config" (GUI forms for beginners) and "CLI" (terminal with IOS-style commands:
  enable, configure terminal, hostname, interface, ip address, no shutdown,
  show running-config, show ip route, show vlan brief, copy running-config startup-config…).
  Same commands students will meet in CCNA, taught step by step with hints.

### 3. Realtime mode and Simulation mode (packet visualisation)
- Packet Tracer: realtime packet flow, or simulation mode to pause/step packets and
  inspect headers and protocol exchanges (ARP, ICMP, DHCP, OSPF…).
- Cyber World 3D: "Live Mode" (packets as glowing orbs travelling cables) and
  "Slow-Motion Mode" (pause, step, follow one packet; click it to open its headers:
  Ethernet → IP → TCP/UDP → application; OSI layer labels). Event list panel shows
  every protocol event in order.

### 4. Logical workspace and Physical workspace
- Packet Tracer: logical topology view and physical view (cities, buildings, racks).
- Cyber World 3D: the world IS the physical view (rooms, racks, floors, buildings,
  a city map for WAN links). A "Map View" overlay gives the logical topology diagram
  of whatever the student built, auto-drawn, exportable as an image.

### 5. Protocols and technologies (the full lab list)
Switching: VLAN, 802.1Q trunking, VTP/DTP concepts, STP/RSTP, EtherChannel (LACP/PAgP),
multilayer switching, port security, DHCP snooping, dynamic ARP inspection.
Routing: static/default, RIPv1/v2, EIGRP, single/multi-area OSPF, BGP basics,
inter-VLAN routing, redistribution, HSRP/VRRP first-hop redundancy.
IP services: DHCP/DHCPv6, DNS, NAT (static/dynamic/PAT), NTP, SNMP, Syslog, QoS basics,
SSH/Telnet, FTP/TFTP, HTTP/HTTPS, SMTP/POP3, VoIP basics.
Addressing: IPv4/IPv6, subnetting/VLSM, ARP/ND, ICMP/ICMPv6, CDP/LLDP.
Wireless: 802.11 a/b/g/n/ac/ax, SSID, WPA2/WPA3, controller-based WLAN.
WAN: PPP, HDLC, Frame Relay concepts, PPPoE, GRE tunnels, SD-WAN concept.
Security: ACLs (standard/extended/named), AAA/RADIUS/TACACS+, IPsec VPN, zone-based
firewall, IPS concepts, NetFlow.
- Cyber World 3D: each protocol is a mission in the matching room (see syllabus):
  configure it on real-feeling devices, then watch it work in Slow-Motion Mode.

### 6. End-device apps (PC desktop simulation)
- Packet Tracer: PC desktop with IP configuration, command prompt (ping, tracert,
  ipconfig, nslookup), web browser, email client, FTP client, terminal, VPN client.
- Cyber World 3D: sit at any PC → full desktop: Settings (IP/DHCP), Terminal
  (ping, traceroute, ipconfig, nslookup, arp, netstat), Browser (open the lab
  website you built), Mail, FTP, and a "Packet Capture" app (Wireshark-style list).

### 7. Servers and services
- Packet Tracer: server with HTTP, DNS, DHCP, FTP, email, AAA/RADIUS, NTP, Syslog,
  TFTP services to configure.
- Cyber World 3D: Server Room machines, each service a panel: create DNS records,
  DHCP pools, web pages, mail accounts, RADIUS users — then test from a student PC.

### 8. IoT and programming
- Packet Tracer: IoT sensors/actuators, smart home/city, Python/JavaScript scripting,
  SDN controller basics.
- Cyber World 3D: Smart Home room (lights, fan, door, temperature sensor, camera)
  controlled from a phone/PC panel; simple block/Python scripting missions;
  automation room for REST API / JSON / Ansible concepts (CCNA automation domain).

### 9. Multiuser, activities and assessment
- Packet Tracer: multiuser collaboration/competition, Activity Wizard with auto-grading.
- Cyber World 3D: multiplayer classrooms (students in the same 3D lab, teacher view),
  team missions, races (fastest correct configuration), auto-checked missions with
  flags, XP, leaderboard, teacher dashboard with per-student progress.

### 10. Troubleshooting practice
- Packet Tracer: broken topologies to diagnose with show commands and ping.
- Cyber World 3D: Troubleshooting Bay — blinking red devices, cable faults, wrong
  VLAN/IP/gateway/DNS, STP loops; a structured method checklist; timed challenges.

## Build order (so we ship, not just plan)
- Phase 1 (MVP lab): one 3D lab room; shelf with PC, switch, router, server, AP;
  pick/place/plug cables; Easy Config + CLI basics; ping/traceroute; Live Mode packets;
  first missions from Part A modules A1–A5.
- Phase 2: VLAN/STP/EtherChannel, static + OSPF routing, DHCP/DNS/NAT services,
  Slow-Motion Mode with packet inspector, Map View.
- Phase 3: wireless, ACL/firewall/VPN/AAA security labs (Part B), server room services,
  IoT smart home, troubleshooting bay.
- Phase 4: multiplayer classroom, teacher dashboard, auto-graded activities,
  automation room, cloud deck.

## Honest limits
Packet Tracer is a mature simulator with hundreds of device models and deep protocol
modelling. We will match its learning capabilities step by step in our own original
3D world, starting with the CCNA-core labs students actually use, and grow the device
and protocol library module by module with the syllabus. We will not copy Cisco's
software, icons, device images or text.
