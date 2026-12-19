# Cyber World — Networking Syllabus (Zero to Hero)

Networking is divided into two complete parts:

- **Part A — Computer Networks:** every networking device, what it does, and how to
  use and configure it, plus the full theory of how networks work.
- **Part B — Network Security:** how networks are attacked and how to defend, monitor
  and design them securely.

Pure English. For absolute beginners (school and college students). Every module:
theory in simple English → 3D environment practice → lab mission → quiz → XP/flag.

## Research basis (so nothing is missing)
This syllabus was cross-checked against the standard references of the field:
- CompTIA Network+ (N10-009) domains: Networking Concepts, Network Implementation,
  Network Operations, Network Security, Network Troubleshooting.
- Cisco CCNA (200-301) domains: Network Fundamentals, Network Access, IP Connectivity,
  IP Services, Security Fundamentals, Automation and Programmability.
- University Computer Networks syllabi (Indian universities / AICTE pattern):
  physical layer, data link layer, network layer, transport layer, application layer.
- Network Security course curricula: secure protocols, firewalls, IDS/IPS, cryptography,
  PKI, VPN, identity and Zero Trust, wireless/cloud security, monitoring and incident response.

Coverage rule: every topic in those references appears in Part A or Part B below,
adapted to a beginner-friendly, hands-on, 3D learning world.

## The 3D environment design
One connected 3D campus with two wings. The student character walks in, picks up
cables and devices, plugs them in, sits at a computer, and configures everything.

**Part A wing — "Network City" rooms:**
1. Device Museum: every device on a pedestal (NIC, hub, switch, router, AP, firewall,
   server, modem, ONT, patch panel, rack). Walk to a device → it lifts, rotates,
   shows ports, and a lesson card opens.
2. Cabling Workshop: cable wall (Cat5e/6/6A, fibre, coax), crimping bench, cable tester.
   Pick a cable, plug PC → switch → router, link lights turn green.
3. Home Lab Room: a house with ONT, router, switch, AP, PCs, phones, smart TV.
   Build the home network step by step.
4. Office Floor: racks, patch panels, managed switches, VLAN colour zones on the floor.
5. Routing Arena: two branch offices and a city map; packets travel as glowing orbs
   along chosen routes.
6. Wireless Zone: signal waves visualised in the air; move the AP, watch dead zones change.
7. Server Room: DNS, DHCP, web, mail and file servers as machines you can open.
8. Troubleshooting Bay: broken networks with blinking red lights to diagnose and fix.

**Part B wing — "Security Fortress" rooms:**
1. Attack Theatre: safe simulated attacks (phishing mail, ARP spoofing, DDoS flood)
   shown as animations on a dummy network — never on real targets.
2. Firewall Gate: a giant gate where the student writes rules and watches packets
   get allowed (green) or dropped (red).
3. Crypto Vault: encryption machines, hashing, certificates, PKI chain visualised.
4. VPN Tunnel: walk through an encrypted tunnel between two offices.
5. SOC Control Room: wall of alerts, logs and graphs; triage missions.
6. Wireless Security Lab: evil-twin AP hunt, WPA2/WPA3 configuration station.
7. Cloud Deck: VPC, subnets, security groups as floating islands with bridges.
8. Incident Room: a live simulated incident to contain, step by step.

Blender models needed (made on the founder's PC, exported as GLB): PC, laptop, phone,
NIC, hub, unmanaged/managed switch, router, modem, ONT, access point, firewall appliance,
server rack, patch panel, cables (Ethernet/fibre), crimping tool, cable tester, UPS,
printer, NAS, load balancer, proxy, IDS/IPS appliance, wireless controller.

---

# PART A — COMPUTER NETWORKS
*Devices, theory, configuration and troubleshooting. 10 modules, ~70 lessons.*

## A1. Network Foundations
- What is a network; why computers communicate; data communication components
- Network types: LAN, WAN, MAN, PAN, WLAN, SAN, CAN, VPN; Internet/Intranet/Extranet
- Client–Server vs Peer-to-Peer; topologies: bus, star, ring, mesh, hybrid, point-to-point
- Circuit switching vs packet switching vs message switching
- Performance words: bandwidth, throughput, latency, jitter, ping
- Standards bodies: IEEE, IETF, ISO, TIA/EIA; RFCs
- 3D: Device Museum intro + Home Lab walkthrough. Mission: map your home network.

## A2. Network Devices — Know and Use Every Device
For every device: what it is, OSI layer, ports, how to connect it, how to configure it,
where it is used, common faults.
- End devices: PC, laptop, phone, server, printer, NAS, IP camera, IoT devices
- NIC (wired/wireless), MAC address, link speed and duplex (half/full, auto-negotiation)
- Repeater and hub (why hubs are obsolete: collisions, one collision domain)
- Bridge and switch: unmanaged vs managed, Layer 2 vs Layer 3, PoE, stacking
- Router: home vs enterprise, modem vs router vs gateway, ONT/ONU for fibre (FTTH)
- Wireless: access point, wireless controller, repeater/extender, mesh system
- Security devices (intro, deep in Part B): firewall, UTM/NGFW, IDS, IPS, WAF
- Load balancer, proxy server, CDN edge node
- Infrastructure: patch panel, keystone jack, rack/cabinet, UPS, PDU, cable management
- Tools: crimping tool, punch-down tool, cable tester, tone generator, OTDR (concept)
- 3D: Device Museum — pick up, rotate, plug in each device. Mission: connect
  PC → switch → router → Internet and make all link lights green.

## A3. Cabling and Physical Layer
- Signals: analog vs digital, attenuation, noise, distortion, EMI/RFI
- Copper media: UTP vs STP, Cat5e/Cat6/Cat6A/Cat7/Cat8 speeds and distance limits
- Connectors and wiring: RJ45, T568A vs T568B, straight-through vs crossover, RJ11
- Fibre optic: single-mode vs multi-mode, LC/SC/ST connectors, SFP/SFP+/QSFP transceivers
- Coaxial cable and where it still lives (cable TV/DOCSIS)
- Wireless media: radio, microwave, infrared, satellite basics; Bluetooth (802.15)
- Structured cabling: horizontal/vertical runs, 100 m rule, labelling, cable maps
- Power: PoE standards (802.3af/at/bt), UPS sizing, environmental factors (heat, ESD)
- 3D: Cabling Workshop. Mission: crimp and test a cable; choose the right cable
  for 1 Gbps office, 10 Gbps server room, and a 2 km fibre link.

## A4. Models, Protocols and Data Link Layer
- OSI model (7 layers) and TCP/IP model (4 layers), layer-by-layer with examples
- Encapsulation/decapsulation; PDU names: bits, frames, packets, segments, data
- Ethernet (IEEE 802.3): frame structure, MAC addressing, broadcast/multicast/unicast
- Media access: CSMA/CD (wired), CSMA/CA (wireless), collisions and collision domains
- Error detection: parity, checksum, CRC; flow control basics
- Switching: MAC table learning, flooding, forwarding, broadcast domains
- MTU and jumbo frames; duplex mismatch problems
- 3D: packet journey ride — shrink and travel inside a packet through all layers.
  Mission: label every field of an Ethernet frame.

## A5. IP Addressing and Subnetting
- IPv4 structure, classes A–E, private/public/reserved ranges, loopback, APIPA
- Subnet mask, CIDR, network/broadcast/usable hosts — full subnetting method
- VLSM and route summarisation (supernetting)
- IPv6: address types (global, link-local, unique local, multicast), SLAAC, DHCPv6,
  neighbour discovery, IPv4 vs IPv6, dual stack
- ARP/RARP, ICMP, ping, traceroute; fragmentation and MTU path discovery (concept)
- IP planning and IPAM documentation
- 3D: Addressing Tower — floors are subnets. Mission: subnet a school into
  students/teachers/admin/guest networks with an IP plan document.

## A6. Switching and Network Access
- VLANs: why, access ports, trunk ports, 802.1Q tagging, native VLAN, voice VLAN
- Inter-VLAN routing: router-on-a-stick, Layer 3 switch SVIs
- Spanning Tree: STP/RSTP, root bridge, port states, loop prevention, PortFast, BPDU guard (intro)
- EtherChannel / LACP link aggregation
- Switch management: console, SSH, web GUI; basic CLI (show commands, save config)
- First-hop redundancy: HSRP/VRRP/GLBP concepts, virtual IP
- 3D: Office Floor with VLAN colour zones. Mission: build a 3-VLAN office and
  prove departments cannot see each other.

## A7. Routing and IP Connectivity
- Routing table anatomy; longest-prefix match; administrative distance and metrics
- Static routing, default route, floating static; IPv4 and IPv6 static routes
- Dynamic routing: distance-vector vs link-state vs path-vector
- RIP, EIGRP (concepts), OSPF single-area (neighbours, cost, DR/BDR, states)
- BGP basics: AS numbers, eBGP/iBGP, how the Internet routes
- NAT/PAT: static, dynamic, overload; port forwarding; NAT64 concept
- WAN technologies: leased line, MPLS, SD-WAN, broadband/FTTH, 4G/5G backup
- 3D: Routing Arena. Mission: connect head office and branch with OSPF and
  watch packets choose the best path; break a link and see reconvergence.

## A8. Wireless Networking
- 802.11 standards: a/b/g/n/ac/ax/be (Wi-Fi 4/5/6/6E/7), speeds and features
- Bands and channels: 2.4/5/6 GHz, channel width, overlap, DFS
- SSID/BSSID, AP modes, roaming, band steering, mesh backhaul
- Wireless architectures: autonomous AP, controller-based, cloud-managed
- Site survey basics, RSSI/SNR, dead zones, antenna types and placement
- Guest networks and captive portals
- 3D: Wireless Zone with visible signal waves. Mission: place APs to cover a
  school floor with no dead zone and no channel overlap.

## A9. IP Services and Application Layer
- DNS: record types (A, AAAA, CNAME, MX, TXT, PTR), resolution journey, zones
- DHCP: DORA, scopes, pools, reservations, relay/helper, SLAAC vs DHCPv6
- Web: HTTP/HTTPS, ports; mail: SMTP, POP3, IMAP; file: FTP, TFTP, SFTP, SMB/NFS
- Remote access and management: Telnet vs SSH, RDP, SNMP, Syslog, NTP
- Directory and AAA services (intro): LDAP, RADIUS
- QoS: marking, queuing, prioritising voice/video; VoIP basics (SIP, RTP)
- Cloud and virtual networking: virtualisation, hypervisors, containers, NFV,
  VPC/VNet, subnets, route tables, security groups, NAT/internet gateways, CDN, SDN,
  SD-WAN, VXLAN concept, SASE concept
- Automation intro: controller-based networking, REST APIs, JSON/YAML, Ansible/Puppet/Chef
  concepts, infrastructure as code, AI in network operations
- 3D: Server Room + Cloud Deck preview. Mission: bring a dead website back by
  fixing DNS, DHCP and gateway settings.

## A10. Network Operations and Troubleshooting
- Documentation: physical/logical diagrams, rack diagrams, cable maps, asset inventory,
  IPAM, SOPs, change management, lifecycle (EOL/EOS), patching
- Monitoring: SNMP, NetFlow/sFlow, packet capture, baselines, alerts, SLA
- Backup and disaster recovery: config backup, redundancy, UPS, DR concepts
- Troubleshooting methodology (7 steps): identify, theorise, test, plan, implement,
  verify, document; bottom-up/top-down/divide-and-conquer
- Cabling/interface faults: wrong cable, duplex mismatch, CRC errors, link flapping
- Service faults: DNS, DHCP, gateway, NAT, VLAN/trunk, STP loop, wireless interference
- Performance: congestion, MTU, QoS, bandwidth saturation
- Tools mastery: ping, traceroute, nslookup/dig, ipconfig/ifconfig, netstat/ss, arp,
  route, Wireshark filters, Nmap (own lab only), cable tester, Wi-Fi analyser
- 3D: Troubleshooting Bay. Final Part A mission: the Monday-morning outage —
  five faults, one office, fix them all and write the report.

**Part A outcome:** the student can identify, connect and configure every common
network device; design IP plans; build VLAN, routing and Wi-Fi networks in a
simulator/3D lab; and troubleshoot methodically. Ready for Network+ / CCNA study.

---

# PART B — NETWORK SECURITY
*Attacks, defence, secure design and monitoring. 10 modules, ~65 lessons.
Prerequisite: Part A (or equivalent basics).*

## B1. Security Foundations
- CIA triad; authentication, authorisation, accounting (AAA); non-repudiation
- Threat, vulnerability, risk, exploit; threat actors and motivations
- Defence in depth; least privilege; fail-safe defaults; security zones
- Access control models: DAC, MAC, RBAC, ABAC; physical security controls
- Security policies, acceptable use, compliance and privacy basics, cyber law awareness
- 3D: Security Fortress gate. Mission: classify 20 scenarios by CIA impact.

## B2. Network Attacks — Know the Enemy (simulated only)
- Malware: virus, worm, trojan, ransomware, spyware, rootkit, botnet
- Social engineering: phishing, spear phishing, vishing, smishing, pretexting
- DoS/DDoS: volumetric, protocol, application layer; amplification
- Man-in-the-Middle, ARP spoofing/poisoning, DNS spoofing/cache poisoning, DHCP starvation/rogue DHCP
- Sniffing and packet capture abuse; session hijacking; replay attacks
- Port scanning and reconnaissance; password attacks: brute force, dictionary,
  credential stuffing, rainbow tables
- Wireless attacks: evil twin, rogue AP, deauthentication, WPS attacks
- VLAN hopping, STP attacks, MAC flooding; insider threat; supply-chain attacks
- 3D: Attack Theatre — watch each attack on a dummy network, then switch to
  defender view. Mission: name the attack from its traffic pattern.

## B3. Cryptography for Networks
- Symmetric encryption: AES, DES/3DES (legacy), stream vs block ciphers
- Asymmetric encryption: RSA, ECC, Diffie–Hellman key exchange
- Hashing: MD5/SHA family, HMAC, salting; integrity checking
- Digital signatures and certificates; X.509; PKI: CA, RA, CRL, OCSP, chain of trust
- TLS 1.2/1.3 handshake and HTTPS; certificate warnings and pinning
- Secure protocols: SSH, SFTP, HTTPS, LDAPS, SNMPv3, DNSSEC, DoH/DoT
- Email security: SPF, DKIM, DMARC
- Key management lifecycle; crypto failures (weak algorithms, bad randomness)
- 3D: Crypto Vault. Mission: build a certificate chain and spot the fake certificate.

## B4. Firewalls and Perimeter Defence
- Firewall types: packet-filtering, stateful, application/proxy, NGFW, UTM, WAF
- Rule design: zones, objects, least privilege, rule order, implicit deny, rule audit
- ACLs revisited for security: standard/extended, placement, logging
- DMZ architecture: single/dual firewall, screened subnet, bastion host
- NAT as a security layer; egress filtering; geo/IP reputation filtering
- IDS vs IPS: signature vs anomaly vs behaviour, Snort/Suricata/Zeek concepts,
  false positives and tuning, inline vs passive deployment
- Honeypots and deception basics
- 3D: Firewall Gate. Mission: write rules that let students browse safely,
  block the attacker, and keep the exam server unreachable.

## B5. Secure Remote Access and VPN
- VPN types: site-to-site, remote access; IPsec (IKE, AH/ESP, tunnel/transport mode)
- SSL/TLS VPN, OpenVPN, WireGuard; split vs full tunnelling
- ZTNA (Zero Trust Network Access) vs traditional VPN
- Secure remote administration: SSH keys, jump hosts, bastion, MFA for admins
- 3D: VPN Tunnel walk between two offices. Mission: connect a branch office
  securely and prove traffic inside the tunnel is encrypted.

## B6. Identity, Access Control and Zero Trust
- Authentication factors; passwords done right (hashing, salting, managers, lockout)
- MFA/2FA, biometrics, smart cards, hardware keys (FIDO2/WebAuthn concept)
- SSO, OAuth 2.0, OpenID Connect, SAML concepts; Kerberos basics
- RADIUS/TACACS+; 802.1X port-based access; NAC: posture check, guest onboarding
- Device hardening: disable unused ports/services, change defaults, firmware updates,
  secure management (SSH/HTTPS only), banner, logging
- Layer 2 security: port security, DHCP snooping, dynamic ARP inspection, BPDU guard,
  storm control, private VLANs
- Zero Trust Architecture: identity-centric access, micro-segmentation, continuous
  verification, policy engine, SASE relationship
- 3D: Identity Checkpoint. Mission: stop an unknown laptop from joining the
  office network while letting staff in with MFA.

## B7. Wireless and Endpoint Security
- Wireless security evolution: WEP (broken), WPA, WPA2-PSK/Enterprise, WPA3 (SAE)
- Enterprise Wi-Fi: 802.1X + RADIUS, certificates; guest isolation
- Rogue AP/evil twin detection; wireless IDS; deauth defence (802.11w PMF)
- Endpoint protection: antivirus/EDR, host firewall, disk encryption, patch management
- BYOD and mobile device management (MDM) basics; IoT segmentation
- 3D: Wireless Security Lab. Mission: hunt the evil twin in a school and
  reconfigure Wi-Fi to WPA3-Enterprise.

## B8. Cloud and Modern Network Security
- Shared responsibility model; VPC security: security groups vs NACLs, private subnets
- Cloud firewall, WAF, DDoS protection, CDN security, load balancer TLS termination
- SD-WAN security, SASE, CASB concepts; container/Kubernetes network policy basics
- API security basics; secrets management; infrastructure as code scanning concept
- 3D: Cloud Deck. Mission: rebuild a leaky cloud network with private subnets
  and least-privilege security groups.

## B9. Monitoring, Detection and Incident Response
- Logging: Syslog levels, centralised logging, log retention; time sync (NTP)
- SIEM basics: correlation, alerts, dashboards; NetFlow and traffic baselining
- Packet analysis for security: Wireshark threat hunting, Zeek logs
- Vulnerability scanning and assessment (own lab): Nmap, Nessus/OpenVAS concepts,
  CVSS scoring, patch prioritisation
- Incident response lifecycle: preparation, detection, analysis, containment,
  eradication, recovery, lessons learned; playbooks
- Digital forensics awareness: evidence preservation, chain of custody
- Threat intelligence and MITRE ATT&CK (concept map)
- 3D: SOC Control Room + Incident Room. Mission: triage 10 alerts, contain the
  real incident, and write the incident report.

## B10. Secure Design Capstone — Zero to Hero
- Secure network design method: requirements, threat modelling, zones, segmentation,
  redundancy, documentation
- Project 1: Secure home network (WPA3, guest/IoT separation, DNS filtering, updates)
- Project 2: Secure school/office network (VLANs, NGFW, DMZ, VPN, NAC, monitoring)
- Project 3: Security audit of a simulated network — find and fix 15 weaknesses
- Project 4: Build your home security lab safely (VMs, pfSense, Snort/Suricata, Wireshark)
- Career map: Network Security Engineer, SOC Analyst, Security Engineer;
  certification path (Security+, CCNA Security topics, then specialised paths);
  next Cyber World domains: Linux, SOC/Blue Team, Red Team
- Final mission: present and defend your secure design in front of a simulated board.

**Part B outcome:** the student can explain and recognise major network attacks,
design layered defences (firewall, DMZ, IDS/IPS, VPN, NAC, segmentation, Zero Trust),
configure secure Wi-Fi and remote access, read logs and packet captures, respond to
a basic incident, and audit a small network. Ready for Security+ study and for
Cyber World's SOC and Red Team domains.

---

## Assessment and progression
- Every lesson: short quiz. Every module: lab mission with flag + XP.
- Part A final: build-and-fix practical exam in the 3D office.
- Part B final: defend-the-network practical exam in the Security Fortress.
- Certificate of completion inside Cyber World for Part A, Part B, and full Networking.

## Safety and ethics rule (shown to every student)
Practice only on your own devices, your own home network, Cyber World simulations,
or targets with clear written permission (for example scanme.nmap.org).
Ethical hacking only: learn to protect, never to harm. No real credentials,
no real victim data, ever.
