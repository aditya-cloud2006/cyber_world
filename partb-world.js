/* Cyber World Part B — security rooms (asset library) and hands-on labs.
   The last lab of each module is its mission. All data here is made up. */
(function (root) {
  'use strict';
  var M24 = '255.255.255.0';
  var R = root.ACADEMY_ROOMS = root.ACADEMY_ROOMS || {};
  var LABS = root.ACADEMY_LABS = root.ACADEMY_LABS || [];

  Object.assign(R, {
    b1: { name: 'Security Fortress Gate', items: [
      ['asa_5506x', 'Gate Firewall', 'A technical control that allows or blocks traffic between zones.'],
      ['cctv_camera', 'CCTV Camera', 'A physical control that records who was present.'],
      ['motion_detector', 'Motion Detector', 'Detects movement in an area that should be empty.'],
      ['siren_alarm', 'Siren', 'Alerts people so that they can respond quickly.'],
      ['server_rack', 'Locked Rack', 'Keeps hardware away from unauthorised hands.'],
      ['ups', 'UPS', 'Protects availability during a power cut.']] },
    b2: { name: 'Attack Theatre (defender view)', items: [
      ['pc_pt', 'Victim PC', 'Where a phishing attachment or trojan would run.'],
      ['sniffer', 'Sniffer', 'Captures traffic: a defender tool that attackers would also like to have.'],
      ['hub', 'Old Hub', 'Copies traffic to every port, which makes eavesdropping easy.'],
      ['switch_2960_24tt', 'Unprotected Switch', 'Without port security its MAC table can be flooded.'],
      ['access_point', 'Look-alike Access Point', 'The kind of device used for an evil twin.'],
      ['server_pt', 'Public Server', 'A typical target of a denial of service flood.']] },
    b3: { name: 'Crypto Vault', items: [
      ['server_pt', 'Web Server', 'Proves its identity with a certificate during TLS.'],
      ['laptop_pt', 'Client Laptop', 'Checks the certificate chain against its trusted roots.'],
      ['registration_server', 'Registration Authority', 'Verifies an applicant before a certificate is issued.'],
      ['central_office_server', 'Certificate Authority', 'Signs certificates with its private key.'],
      ['router_2911', 'VPN Router', 'Encrypts packets before they cross the Internet.'],
      ['smartphone_pt', 'Authenticator Phone', 'Holds a secret used to create one time codes.']] },
    b4: { name: 'Firewall Gate', items: [
      ['asa_5505', 'Small Office Firewall', 'A compact firewall separating inside and outside.'],
      ['asa_5506x', 'Next Generation Firewall', 'Can identify applications, not only ports.'],
      ['cloud_security_appliance', 'Security Appliance', 'Combines several protections and is managed from the cloud.'],
      ['cloud', 'Internet', 'The untrusted zone: allow only what is needed from it.'],
      ['server_pt', 'DMZ Web Server', 'Public service kept apart from the inside network.'],
      ['sniffer', 'IDS Sensor', 'Watches a copy of traffic and raises alerts.'],
      ['router_isr4321', 'Edge Router', 'Can filter traffic with access control lists.']] },
    b5: { name: 'VPN Tunnel', items: [
      ['router_1941', 'Head Office Gateway', 'One end of a site to site tunnel.'],
      ['router_819hg', 'Branch Cellular Gateway', 'The other end of the tunnel, at a remote branch.'],
      ['cloud_pt', 'Public Network', 'The untrusted path that the tunnel crosses.'],
      ['laptop_pt', 'Remote Worker', 'Uses a remote access VPN or ZTNA.'],
      ['server_pt', 'Jump Host', 'The single controlled entry point for administrators.'],
      ['console_cable', 'Console Cable', 'Local management that does not depend on the network.']] },
    b6: { name: 'Identity Checkpoint', items: [
      ['smartphone_pt', 'MFA Phone', 'A second factor: something you have.'],
      ['switch_3650_24ps', 'Access Switch', 'Acts as the 802.1X authenticator.'],
      ['server_pt', 'RADIUS Server', 'Decides whether a login is accepted.'],
      ['pc_pt', 'Staff PC', 'A managed device that runs the supplicant.'],
      ['laptop_pt', 'Unknown Laptop', 'Should not get normal access until it authenticates.'],
      ['ip_phone_7960', 'IP Phone', 'Placed in its own voice VLAN.']] },
    b7: { name: 'Wireless Security Lab', items: [
      ['access_point', 'Authorised AP', 'Uses WPA3 and a known hardware address.'],
      ['wlc_2504', 'Wireless Controller', 'Applies policy and detects rogue access points.'],
      ['wrt300n', 'Unapproved Home Router', 'Plugged in by a staff member: a rogue access point.'],
      ['tablet_pt', 'Student Tablet', 'A mobile device that can be managed with MDM.'],
      ['cctv_camera', 'IoT Camera', 'Belongs in its own restricted VLAN.'],
      ['home_gateway', 'IoT Gateway', 'Connects smart devices and needs updates and a new password.']] },
    b8: { name: 'Cloud Deck', items: [
      ['cloud_management_server', 'Management Console', 'The most powerful account: protect it with MFA.'],
      ['cloud', 'Virtual Network', 'Your private network inside the provider.'],
      ['server_pt', 'Application Server', 'Allows traffic only from the load balancer.'],
      ['central_office_server', 'Database Server', 'Belongs in a private subnet.'],
      ['network_controller', 'SDN Controller', 'Configures the network through software and APIs.'],
      ['cloud_security_appliance', 'Cloud Firewall', 'Filters traffic at the edge of the cloud network.']] },
    b9: { name: 'SOC Control Room', items: [
      ['monitor', 'SOC Dashboard', 'Shows alerts for analysts to triage.'],
      ['server_pt', 'Log and SIEM Server', 'Collects and correlates logs.'],
      ['sniffer', 'Network Sensor', 'Records traffic details for hunting.'],
      ['whiteboard', 'Incident Board', 'Timeline of what happened and who is doing what.'],
      ['siren_alarm', 'High Severity Alarm', 'Calls the responder for urgent incidents.'],
      ['pc_pt', 'Infected Host', 'Isolate it first to contain the incident.']] },
    b10: { name: 'Design Studio', items: [
      ['meeting_table', 'Review Table', 'Where you present and defend your design.'],
      ['whiteboard', 'Design Board', 'Draw zones and allowed flows.'],
      ['asa_5506x', 'Perimeter Firewall', 'Enforces rules between Internet, DMZ and inside.'],
      ['switch_3650_24ps', 'Core Switch', 'Routes between VLANs and applies policy.'],
      ['access_point', 'Wi-Fi', 'Separate secure staff and guest networks.'],
      ['server_rack', 'Server Room', 'Protected servers and backups.']] }
  });

  function pc(ip, gw) { return { type: 'pc', ip: ip, mask: M24, gw: gw }; }
  function port(vlan) { return { mode: 'access', vlan: vlan, shut: false }; }
  function ifc(ip) { return { ip: ip, mask: M24, shut: false }; }
  var n = function (b) { return 10 + b; };

  LABS.push(
    /* B1 */
    { id: 'b1-cia', mod: n(1), xp: 80, type: 'sort', title: 'Which Goal Is Broken?',
      brief: 'Each incident mainly harms one part of the CIA triad.',
      buckets: ['Confidentiality', 'Integrity', 'Availability'],
      items: [['A report card database is leaked online', 'Confidentiality'], ['Someone edits attendance records', 'Integrity'], ['A flood of traffic takes the school site down', 'Availability'], ['A stranger reads private chat messages', 'Confidentiality'], ['A downloaded installer was altered on the way', 'Integrity'], ['A power cut stops the only server', 'Availability'], ['A laptop with unencrypted medical files is stolen', 'Confidentiality'], ['Ransomware locks every file', 'Availability'], ['A bank transfer amount is changed in transit', 'Integrity']] },
    { id: 'b1-controls', mod: n(1), xp: 100, type: 'scenario', title: 'Mission: Protect the Fortress',
      brief: 'You are the new security trainee. Choose the best control each time.',
      rounds: [
        ['Visitors walk into the server room freely.', ['Locked door with access cards and a visitor log', 'A faster switch', 'A new wallpaper', 'A longer IP address'], 0, 'Physical access needs physical control.'],
        ['Every staff member has administrator rights.', ['Apply least privilege with role based access', 'Give students admin too', 'Remove all passwords', 'Disable logging'], 0, 'Only the rights the job needs.'],
        ['One antivirus is the only protection.', ['Add layers: updates, firewall, MFA and backups', 'Buy a second identical antivirus only', 'Turn the antivirus off', 'Hide the computers'], 0, 'Defence in depth.'],
        ['Nobody can tell who deleted the results file.', ['Individual accounts with logging', 'One shared account', 'No accounts', 'A bigger monitor'], 0, 'Accounting needs named users.'],
        ['A new firewall has no rules yet.', ['Default deny, then allow what is needed', 'Allow everything for a year', 'Block only one website', 'Unplug its logs'], 0, 'Fail-safe default.'],
        ['A leaver still has an active account.', ['Disable it the same day', 'Keep it just in case', 'Share it with the team', 'Change its display name'], 0, 'Remove access that is no longer needed.']
      ] },

    /* B2 */
    { id: 'b2-phish', mod: n(2), xp: 100, type: 'pick', title: 'Spot the Phishing Signs',
      brief: 'This email arrived in a training inbox. Select every line that is a warning sign.',
      items: [
        ['From: Scho0l IT Desk <helpdesk@scho0l-support.example>', true, 'The sender domain uses a zero instead of the letter o.'],
        ['Subject: URGENT!! Account deleted in 1 hour', true, 'False urgency pushes you to skip checking.'],
        ['Dear User,', true, 'A generic greeting instead of your name is suspicious, especially with the other signs.'],
        ['We are upgrading the library timetable next month.', false, 'Ordinary information on its own.'],
        ['Reply with your password and the OTP you receive.', true, 'No genuine IT team asks for these.'],
        ['Click http://198.51.100.23/login to verify.', true, 'A bare IP address is not the school website.'],
        ['The IT office is open 9 to 4 on weekdays.', false, 'Ordinary information.'],
        ['Open the attached invoice.pdf.exe', true, 'A double extension hides a program.']] },
    { id: 'b2-name', mod: n(2), xp: 120, type: 'scenario', title: 'Mission: Name the Attack',
      brief: 'Read the evidence and name the attack. This is what a defender sees.',
      rounds: [
        ['Thousands of TCP SYN packets arrive and the handshakes are never finished.', ['SYN flood (denial of service)', 'Phishing', 'Evil twin', 'Credential stuffing'], 0, 'Half-open connections exhaust the server.'],
        ['The gateway IP suddenly maps to a new MAC address that belongs to a student laptop.', ['ARP spoofing', 'DDoS', 'SQL backup', 'WPS attack'], 0, 'Forged ARP replies redirect traffic.'],
        ['One source tries leaked email and password pairs on 4,000 accounts.', ['Credential stuffing', 'VLAN hopping', 'DNS amplification', 'Rootkit'], 0, 'Reused passwords are being tested.'],
        ['PCs receive a gateway address from a second, unknown server.', ['Rogue DHCP server', 'Replay attack', 'Vishing', 'Smishing'], 0, 'An unauthorised DHCP server is answering.'],
        ['One host connects to ports 1, 2, 3 ... 1000 of a server within seconds.', ['Port scanning', 'Ransomware', 'Session hijacking', 'Tailgating'], 0, 'Reconnaissance.'],
        ['A switch port shows thousands of new MAC addresses in a minute.', ['MAC flooding', 'Spear phishing', 'Brute force on SSH', 'Deauthentication'], 0, 'The MAC table is being filled.'],
        ['Files get a strange extension and a payment note appears.', ['Ransomware', 'Spyware', 'Adware', 'Pharming'], 0, 'Data is encrypted for money.'],
        ['Wi-Fi users are dropped repeatedly, then a same-named open network appears.', ['Deauthentication with an evil twin', 'MAC flooding', 'Zero-day in DNS', 'Insider threat'], 0, 'Users are pushed towards the fake AP.']
      ] },

    /* B3 */
    { id: 'b3-tls', mod: n(3), xp: 70, type: 'order', title: 'Build a Secure Connection',
      brief: 'Put the simplified TLS connection steps in order.',
      items: ['Client offers TLS versions and ciphers', 'Server chooses and sends its certificate', 'Client verifies the certificate chain and name', 'Both derive the session keys', 'Application data flows encrypted'] },
    { id: 'b3-certs', mod: n(3), xp: 120, type: 'pick', title: 'Mission: Find the Fake Certificates',
      brief: 'You are checking https://portal.school.example. Today is 1 January 2027. Select every certificate that must NOT be trusted.',
      items: [
        ['Name portal.school.example, issued by a trusted CA, valid to June 2027', false, 'Right name, trusted issuer and in date.'],
        ['Name portal.school.example, valid until March 2026', true, 'It has expired.'],
        ['Name portal.schoo1.example, issued by a trusted CA', true, 'The name does not match: digit one instead of l.'],
        ['Name portal.school.example, self-signed', true, 'No trusted authority vouches for it.'],
        ['Name *.school.example, issued by a trusted CA, in date', false, 'A wildcard covers portal.school.example.'],
        ['Name portal.school.example, OCSP answer: revoked', true, 'Revoked certificates must be rejected.'],
        ['Name portal.school.example, chain ends at an unknown root', true, 'The chain does not reach a trusted root.']] },

    /* B4 */
    { id: 'b4-design', mod: n(4), xp: 80, type: 'scenario', title: 'Design the Perimeter',
      brief: 'Choose the right design for each need.',
      rounds: [
        ['The school website must be visible to the Internet.', ['Put it in a DMZ and allow only 443 and 80', 'Put it on the finance PC', 'Open all ports to the LAN', 'Put it in the exam VLAN'], 0, 'Expose little, keep it separate.'],
        ['You want to be alerted about attacks without any risk of blocking good traffic.', ['A passive IDS', 'An inline IPS in block mode', 'A hub', 'A second DHCP server'], 0, 'Passive detection only alerts.'],
        ['An infected PC must not send spam directly.', ['Egress rule: only the mail server may use port 25', 'Ingress rule for port 80', 'More bandwidth', 'Hide the SSID'], 0, 'Control outbound traffic.'],
        ['Which rule order is right?', ['Deny the attacker host, then permit the LAN web traffic', 'Permit any, then deny the attacker', 'Deny everything first, then permit', 'The order never matters'], 0, 'First match wins.'],
        ['A rule says permit any to any and nobody knows why.', ['Investigate and replace it with specific rules', 'Copy it to other firewalls', 'Move it to the top', 'Ignore it'], 0, 'Rule audits remove over-wide rules.']
      ] },
    { id: 'b4-firewall', mod: n(4), xp: 200, type: 'cli', title: 'Mission: Write the Firewall Rules',
      brief: 'R1 is a stateful lab firewall (replies return by themselves). Students (192.168.10.0/24, on g0/0) may browse the web server 203.0.113.10 on ports 80 and 443, but must never reach the exam server 192.168.20.10. The outside attacker 203.0.113.66 (on g0/1) must be blocked from everything inside, while the outside partner 203.0.113.50 may still ping the students. Use access-list and ip access-group.',
      net: { devices: {
        STUDENT: pc('192.168.10.10', '192.168.10.1'), EXAM: pc('192.168.20.10', '192.168.20.1'),
        WEB: pc('203.0.113.10', '203.0.113.1'), ATTACKER: pc('203.0.113.66', '203.0.113.1'), PARTNER: pc('203.0.113.50', '203.0.113.1'),
        SW1: { type: 'switch' },
        R1: { type: 'router', ifaces: { 'g0/0': ifc('192.168.10.1'), 'g0/1': ifc('203.0.113.1'), 'g0/2': ifc('192.168.20.1') } } },
        links: [['STUDENT', 'eth0', 'R1', 'g0/0'], ['EXAM', 'eth0', 'R1', 'g0/2'], ['R1', 'g0/1', 'SW1', 'g0/1'], ['SW1', 'fa0/1', 'WEB', 'eth0'], ['SW1', 'fa0/2', 'ATTACKER', 'eth0'], ['SW1', 'fa0/3', 'PARTNER', 'eth0']] },
      consoles: ['R1'],
      goals: [
        { text: 'Students can open the web server (HTTPS 443)', allow: ['STUDENT', 'WEB', 'tcp', 443] },
        { text: 'Students can open the web server (HTTP 80)', allow: ['STUDENT', 'WEB', 'tcp', 80] },
        { text: 'Students cannot reach the exam server', deny: ['STUDENT', 'EXAM', 'tcp', 443] },
        { text: 'Students cannot use Telnet to the web server', deny: ['STUDENT', 'WEB', 'tcp', 23] },
        { text: 'The attacker cannot reach the students', deny: ['ATTACKER', 'STUDENT', 'icmp'] },
        { text: 'The attacker cannot reach the exam server', deny: ['ATTACKER', 'EXAM', 'icmp'] },
        { text: 'The partner can still ping the students', allow: ['PARTNER', 'STUDENT', 'icmp'] },
        { text: 'Configuration is saved', saved: 'R1' }],
      hints: ['Make list 100 for traffic from students and list 101 for traffic from outside. Apply each inward.', 'access-list 100 permit tcp 192.168.10.0 0.0.0.255 host 203.0.113.10 eq 443 (and eq 80). Everything else is denied automatically. Replies to allowed connections return on their own.', 'access-list 101 deny ip host 203.0.113.66 any, then access-list 101 permit ip any any. Apply with: interface g0/1, ip access-group 101 in.'] },

    /* B5 */
    { id: 'b5-vpn', mod: n(5), xp: 100, type: 'scenario', title: 'Plan the VPN',
      brief: 'Choose safe settings for a school with a head office and a branch.',
      rounds: [
        ['Join the two office networks permanently.', ['Site-to-site VPN between the gateways', 'A remote access client on every PC', 'Public FTP', 'Telnet'], 0, 'Gateways keep one tunnel for everyone.'],
        ['Which IPsec protocol gives encryption?', ['ESP', 'AH', 'ARP', 'STP'], 0, 'AH only checks integrity.'],
        ['Which settings are sensible?', ['IKEv2 with AES-256 and certificates', 'DES with no authentication', 'A shared key "12345"', 'No encryption for speed'], 0, 'Use current algorithms and strong authentication.'],
        ['A contractor needs one web application only.', ['ZTNA access to that application with MFA', 'Full network VPN with admin rights', 'Open the server to the Internet', 'Give them the Wi-Fi key'], 0, 'Narrow access.'],
        ['All remote traffic must be inspected by the school.', ['Full tunnel', 'Split tunnel', 'No tunnel', 'Guest Wi-Fi'], 0, 'Everything passes through the school.']
      ] },
    { id: 'b5-ssh', mod: n(5), xp: 180, type: 'cli', title: 'Mission: Lock Down Remote Administration',
      brief: 'R1 still has weak management. Set hostname-ready SSH: ip domain-name school.lan, create user netadmin with a secret, generate RSA keys (2048), set enable secret, encrypt stored passwords, add a warning banner, then on line vty 0 4 allow SSH only with local login. Save.',
      net: { devices: { ADMIN: pc('192.168.99.10', '192.168.99.1'), R1: { type: 'router', ifaces: { 'g0/0': ifc('192.168.99.1') } } },
        links: [['ADMIN', 'eth0', 'R1', 'g0/0']] },
      consoles: ['R1'],
      goals: [
        { text: 'Domain name is set', cfg: ['R1', 'ip domain-name school.lan'] }, { text: 'User netadmin exists', cfg: ['R1', 'username netadmin'] },
        { text: 'RSA keys generated', cfg: ['R1', 'crypto key rsa'] }, { text: 'Enable secret set', cfg: ['R1', 'enable secret'] },
        { text: 'Stored passwords are encrypted', cfg: ['R1', 'service password-encryption'] }, { text: 'Warning banner set', cfg: ['R1', 'banner motd'] },
        { text: 'VTY lines accept SSH only', cfg: ['R1', 'vty transport input ssh'] }, { text: 'VTY uses local login', cfg: ['R1', 'vty login local'] },
        { text: 'Configuration is saved', saved: 'R1' }],
      hints: ['configure terminal, then: ip domain-name school.lan, username netadmin secret <something>.', 'crypto key generate rsa modulus 2048, enable secret <something>, service password-encryption, banner motd #Authorised users only#', 'line vty 0 4, then transport input ssh and login local. Finish with end and copy running-config startup-config.'] },

    /* B6 */
    { id: 'b6-identity', mod: n(6), xp: 90, type: 'scenario', title: 'Who Gets In?',
      brief: 'Make the access decision.',
      rounds: [
        ['A known staff laptop, patched, signs in with password and app code.', ['Allow into the staff VLAN', 'Block for ever', 'Give domain admin', 'Put on the Internet without a firewall'], 0, 'Identity and device are good.'],
        ['An unknown laptop plugs into a classroom port.', ['No normal access: authenticate or go to guest/quarantine', 'Server VLAN', 'Staff VLAN', 'Make the port a trunk'], 0, 'NAC controls unknown devices.'],
        ['A staff PC has had no updates for a year.', ['Quarantine until it is updated', 'Full access', 'Admin access', 'Disable its antivirus'], 0, 'Posture check.'],
        ['A login from another country five minutes after one from the office.', ['Require re-verification and investigate', 'Trust it', 'Delete the logs', 'Disable MFA'], 0, 'Impossible travel is a risk signal.'],
        ['A teacher asks for the finance system "just in case".', ['Refuse unless the role needs it', 'Grant it', 'Share a finance password', 'Make everyone finance staff'], 0, 'Least privilege.']
      ] },
    { id: 'b6-l2', mod: n(6), xp: 200, type: 'cli', title: 'Mission: Stop the Unknown Laptop',
      brief: 'Harden SW1. fa0/1 is a staff PC: enable port-security with maximum 1 and BPDU guard. fa0/9 is an unused socket where an unknown laptop appeared: shut it down. Turn on DHCP snooping and trust only g0/1 (towards the DHCP server). Save.',
      net: { devices: { STAFF: pc('192.168.1.10', ''), UNKNOWN: pc('192.168.1.66', ''), SERVER: pc('192.168.1.2', ''),
        SW1: { type: 'switch', ifaces: { 'fa0/1': port(1), 'fa0/9': port(1), 'g0/1': port(1) } } },
        links: [['STAFF', 'eth0', 'SW1', 'fa0/1'], ['UNKNOWN', 'eth0', 'SW1', 'fa0/9'], ['SERVER', 'eth0', 'SW1', 'g0/1']] },
      consoles: ['SW1', 'STAFF'],
      goals: [
        { text: 'Staff PC still reaches the server', ping: ['STAFF', 'SERVER'] }, { text: 'Unknown laptop cannot reach the server', noping: ['UNKNOWN', 'SERVER'] },
        { text: 'fa0/9 is shut down', shut: ['SW1', 'fa0/9'] }, { text: 'Port security on fa0/1', port: ['SW1', 'fa0/1', 'portsec'] },
        { text: 'Maximum one MAC on fa0/1', port: ['SW1', 'fa0/1', 'max1'] }, { text: 'BPDU guard on fa0/1', port: ['SW1', 'fa0/1', 'bpduguard'] },
        { text: 'DHCP snooping is on', cfg: ['SW1', 'ip dhcp snooping'] }, { text: 'g0/1 is the trusted port', port: ['SW1', 'g0/1', 'trust'] },
        { text: 'No user port is trusted', untrusted: ['SW1', ['fa0/1', 'fa0/9']] }, { text: 'Configuration is saved', saved: 'SW1' }],
      hints: ['interface fa0/1: switchport mode access, switchport port-security, switchport port-security maximum 1, spanning-tree bpduguard enable.', 'interface fa0/9: shutdown.', 'In config mode: ip dhcp snooping. On interface g0/1: ip dhcp snooping trust.'] },

    /* B7 */
    { id: 'b7-fix', mod: n(7), xp: 90, type: 'scenario', title: 'Harden the Wireless and Devices',
      brief: 'Choose the fix.',
      rounds: [
        ['The school Wi-Fi uses one password that every past student knows.', ['Move to WPA3 or WPA2 Enterprise with per user logins', 'Write it on the board', 'Hide the SSID only', 'Use WEP'], 0, 'Individual credentials can be revoked.'],
        ['Guests can see the office printers.', ['Separate guest VLAN with client isolation', 'Give guests the staff SSID', 'Turn off encryption', 'Add a hub'], 0, 'Isolate guests.'],
        ['A laptop with student records was left in a bus.', ['Full disk encryption and remote wipe', 'A bigger screen', 'A shared password', 'A printed label'], 0, 'Protect data at rest.'],
        ['Cameras use the default password and sit beside the servers.', ['Change passwords, update and move to an IoT VLAN', 'Expose them to the Internet', 'Disable logs', 'Leave them'], 0, 'Harden and segment.'],
        ['An unknown access point is connected inside the building.', ['Locate it, disconnect it and report', 'Connect to it to check speed', 'Ignore it', 'Copy its name'], 0, 'Remove rogue devices.']
      ] },
    { id: 'b7-twin', mod: n(7), xp: 140, type: 'pick', title: 'Mission: Hunt the Evil Twin',
      brief: 'The school owns three APs for "SchoolNet": BSSIDs ending :10, :11 and :12, all WPA3-Enterprise. Select every suspicious entry in this scan.',
      items: [
        ['SchoolNet • aa:00:00:00:00:10 • WPA3-Enterprise • channel 1', false, 'One of your APs.'],
        ['SchoolNet • aa:00:00:00:00:11 • WPA3-Enterprise • channel 6', false, 'One of your APs.'],
        ['SchoolNet • de:00:00:00:00:99 • Open • channel 6', true, 'Same name, unknown BSSID and no encryption: an evil twin.'],
        ['SchoolNet • aa:00:00:00:00:12 • WPA3-Enterprise • channel 11', false, 'One of your APs.'],
        ['SchoolNet_Free • de:00:00:00:00:9a • Open • channel 11', true, 'A look-alike name that the school does not run.'],
        ['CoffeeShop • 12:34:00:00:00:01 • WPA2 • channel 1', false, 'A neighbour with a different name.'],
        ['SchoolNet • aa:00:00:00:00:13 • WPA2-Personal • channel 1', true, 'Not one of the three owned APs, and the security type differs.']] },

    /* B8 */
    { id: 'b8-duty', mod: n(8), xp: 80, type: 'sort', title: 'Whose Job Is It?',
      brief: 'You rent virtual machines (IaaS). Sort the duties.',
      buckets: ['Cloud provider', 'Customer'],
      items: [['Guarding the data centre building', 'Cloud provider'], ['Patching your virtual machine operating system', 'Customer'], ['Replacing failed physical disks', 'Cloud provider'], ['Choosing who can sign in to your account', 'Customer'], ['Writing your firewall rules', 'Customer'], ['Power and cooling', 'Cloud provider'], ['Protecting your stored data with access settings', 'Customer'], ['Securing the hypervisor', 'Cloud provider']] },
    { id: 'b8-leaky', mod: n(8), xp: 150, type: 'pick', title: 'Mission: Fix the Leaky Cloud',
      brief: 'Architecture: Internet → load balancer → app servers → database, with a bastion for admins. Select every rule or setting that must be removed.',
      items: [
        ['Load balancer: allow TCP 443 from 0.0.0.0/0', false, 'The public entry point needs HTTPS.'],
        ['App servers: allow TCP 8080 from the load balancer only', false, 'Least privilege.'],
        ['App servers: allow TCP 22 from 0.0.0.0/0', true, 'SSH open to the whole Internet.'],
        ['Database: allow TCP 3306 from 0.0.0.0/0', true, 'The database is exposed to everyone.'],
        ['Database: allow TCP 3306 from the app servers only', false, 'Exactly what is needed.'],
        ['Bastion: allow TCP 22 from the office IP only, with MFA', false, 'Controlled administration.'],
        ['Database placed in a public subnet with a public IP', true, 'It belongs in a private subnet.'],
        ['Storage bucket with student files: public read', true, 'Anyone can download the files.'],
        ['Access key pasted inside the application source code', true, 'Secrets belong in a secrets manager.']] },

    /* B9 */
    { id: 'b9-ir', mod: n(9), xp: 70, type: 'order', title: 'Incident Response Order',
      brief: 'Click the stages in order.',
      items: ['Preparation', 'Detection and analysis', 'Containment', 'Eradication', 'Recovery', 'Lessons learned'] },
    { id: 'b9-triage', mod: n(9), xp: 180, type: 'pick', title: 'Mission: Triage Ten Alerts',
      brief: 'Select every alert that belongs to a real incident. Office hours are 9 to 5. Backups run nightly to 10.0.0.20.',
      items: [
        ['02:00 Backup job: 10.0.0.5 → 10.0.0.20, 40 GB, scheduled', false, 'The known nightly backup.'],
        ['02:11 312 failed logins for "admin" from 203.0.113.66', true, 'Password guessing.'],
        ['02:14 Successful "admin" login from 203.0.113.66', true, 'The guessing worked.'],
        ['02:16 New administrator account "svc_tmp" created', true, 'Persistence by the intruder.'],
        ['02:20 Logging service stopped on 10.0.0.5', true, 'Hiding activity.'],
        ['02:31 10.0.0.5 → 198.51.100.77 upload 6 GB', true, 'Data leaving to an unknown host.'],
        ['09:05 One wrong password for teacher meera, then success', false, 'A normal typing mistake.'],
        ['10:00 Antivirus definitions updated on 40 PCs', false, 'Routine maintenance.'],
        ['11:30 Printer on floor 2 is out of paper', false, 'Not a security event.'],
        ['13:00 DHCP lease renewed for 10.0.1.23', false, 'Normal network behaviour.']] },

    /* B10 */
    { id: 'b10-audit', mod: n(10), xp: 180, type: 'pick', title: 'Security Audit: Find the 15 Weaknesses',
      brief: 'You have written permission to audit a training company. Select every finding that is a weakness.',
      items: [
        ['Router admin password is still the factory default', true, 'Change default credentials.'], ['Telnet is enabled for management', true, 'Use SSH.'],
        ['Wi-Fi uses WEP', true, 'WEP is broken.'], ['WPS is enabled', true, 'Disable it.'], ['Guest Wi-Fi shares the staff VLAN', true, 'Isolate guests.'],
        ['Firewall rule: permit any any from outside', true, 'Over-wide rule.'], ['Database server has a public IP', true, 'Move it inside.'],
        ['No MFA on remote access', true, 'Add MFA.'], ['Switch ports in empty rooms are active', true, 'Shut unused ports.'], ['Firmware is four years old', true, 'Patch.'],
        ['One shared admin account for five people', true, 'Use named accounts.'], ['Backups sit on the same server and are never tested', true, 'Separate and test them.'],
        ['Logs are kept only on each device', true, 'Centralise logs.'], ['Server room is unlocked', true, 'Control physical access.'], ['A leaver\'s account is still active', true, 'Disable it.'],
        ['HTTPS is used for the staff portal', false, 'This is good practice.'], ['Disk encryption is on for laptops', false, 'This is good practice.'],
        ['DHCP snooping is enabled', false, 'This is good practice.'], ['Admins connect through a jump host with MFA', false, 'This is good practice.']] },
    { id: 'b10-final', mod: n(10), xp: 350, type: 'cli', title: 'Final Exam: Defend the Network',
      brief: 'Staff 192.168.10.0/24 (R1 g0/0), DMZ web server 172.16.0.10 (g0/1), Internet (g0/2), exam server 192.168.20.10 (g0/3). Required: staff may reach the web server on 443 and browse the Internet site 203.0.113.10 on 443; anyone outside may reach only DMZ port 443; outside must not reach staff or the exam server; a hacked DMZ server must not reach staff or exam; staff must not reach the exam server. Also set enable secret and logging host 192.168.10.50. Save.',
      net: { devices: {
        STAFF: pc('192.168.10.10', '192.168.10.1'), DMZ: pc('172.16.0.10', '172.16.0.1'), EXAM: pc('192.168.20.10', '192.168.20.1'),
        SITE: pc('203.0.113.10', '203.0.113.1'),
        R1: { type: 'router', ifaces: { 'g0/0': ifc('192.168.10.1'), 'g0/1': ifc('172.16.0.1'), 'g0/2': ifc('203.0.113.1'), 'g0/3': ifc('192.168.20.1') } } },
        links: [['STAFF', 'eth0', 'R1', 'g0/0'], ['DMZ', 'eth0', 'R1', 'g0/1'], ['SITE', 'eth0', 'R1', 'g0/2'], ['EXAM', 'eth0', 'R1', 'g0/3']] },
      consoles: ['R1'],
      goals: [
        { text: 'Staff reach the DMZ web server (443)', allow: ['STAFF', 'DMZ', 'tcp', 443] }, { text: 'Staff reach the Internet site (443)', allow: ['STAFF', 'SITE', 'tcp', 443] },
        { text: 'Staff cannot reach the exam server', deny: ['STAFF', 'EXAM', 'tcp', 443] }, { text: 'Outside reaches the DMZ on 443', allow: ['SITE', 'DMZ', 'tcp', 443] },
        { text: 'Outside cannot SSH to the DMZ', deny: ['SITE', 'DMZ', 'tcp', 22] }, { text: 'Outside cannot reach staff', deny: ['SITE', 'STAFF', 'icmp'] },
        { text: 'Outside cannot reach the exam server', deny: ['SITE', 'EXAM', 'icmp'] }, { text: 'DMZ cannot reach staff', deny: ['DMZ', 'STAFF', 'icmp'] },
        { text: 'DMZ cannot reach the exam server', deny: ['DMZ', 'EXAM', 'tcp', 443] },
        { text: 'Enable secret set', cfg: ['R1', 'enable secret'] }, { text: 'Logs go to 192.168.10.50', cfg: ['R1', 'logging host 192.168.10.50'] }, { text: 'Configuration is saved', saved: 'R1' }],
      hints: ['One inbound list per untrusted entrance: g0/0 (staff), g0/1 (DMZ), g0/2 (outside).', 'Staff list: permit tcp 192.168.10.0 0.0.0.255 host 172.16.0.10 eq 443 and permit tcp 192.168.10.0 0.0.0.255 host 203.0.113.10 eq 443.', 'Outside list: permit tcp any host 172.16.0.10 eq 443. DMZ list: deny ip any any (replies to allowed connections still return).'] }
  );

  if (typeof module !== 'undefined' && module.exports) module.exports = { labs: LABS, rooms: R };
})(typeof window !== 'undefined' ? window : globalThis);
