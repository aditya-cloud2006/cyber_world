/* Cyber World — hands-on labs for Part A.
   types: sort, match, order, scenario, subnet, switching, lpm, wifi, cli */
(function (root) {
  'use strict';
  var M24 = '255.255.255.0';

  function pc(ip, gw, extra) {
    var d = { type: 'pc', ip: ip, mask: M24, gw: gw };
    for (var k in extra || {}) d[k] = extra[k];
    return d;
  }
  function port(vlan) { return { mode: 'access', vlan: vlan, shut: false }; }

  var LABS = [
    /* A1 */
    { id: 'a1-types', mod: 1, xp: 60, type: 'sort', title: 'Sort the Networks',
      brief: 'Put every real-life situation into the correct network type.',
      buckets: ['PAN', 'LAN', 'MAN', 'WAN'],
      items: [['Smartwatch syncing with your phone', 'PAN'], ['Wireless earbuds playing music', 'PAN'], ['Computer lab inside one school building', 'LAN'], ['Your home Wi-Fi with TV and laptops', 'LAN'], ['A city operator linking offices across one city', 'MAN'], ['City-wide traffic camera network', 'MAN'], ['A bank connecting Delhi and Mumbai branches', 'WAN'], ['The Internet', 'WAN']] },
    { id: 'a1-topology', mod: 1, xp: 60, type: 'match', title: 'Topology Detective',
      brief: 'Match each fault story or property to the topology.',
      pairs: [['One central switch fails and everyone goes offline', 'Star'], ['One break in the shared backbone cable stops everyone', 'Bus'], ['Data travels device to device in a closed loop', 'Ring'], ['Every node has many paths, so one broken link barely matters', 'Mesh'], ['A dedicated link between exactly two devices', 'Point-to-point'], ['A mix of two or more shapes in one network', 'Hybrid']] },

    /* A2 */
    { id: 'a2-jobs', mod: 2, xp: 60, type: 'match', title: 'Who Does What?',
      brief: 'Match each job to the device that does it.',
      pairs: [['Repeats every signal out of all other ports', 'Hub'], ['Sends a frame only to the port of the destination MAC', 'Switch'], ['Moves packets between different IP networks', 'Router'], ['Lets Wi-Fi devices join the wired network', 'Access point'], ['Allows or blocks traffic using security rules', 'Firewall'], ['Turns the fibre signal from the provider into Ethernet', 'ONT'], ['Shares incoming requests across several servers', 'Load balancer'], ['Keeps equipment running during a power cut', 'UPS']] },
    { id: 'a2-buy', mod: 2, xp: 80, type: 'scenario', title: 'The Right Device for the Job',
      brief: 'You are the new IT support person. Choose what to install.',
      rounds: [
        ['A school needs 40 wired PCs in two labs to talk to each other.', ['Managed switches', 'Hubs', 'One access point', 'A modem'], 0, 'Switches give each PC its own collision domain and can be managed.'],
        ['An IP camera is on a ceiling with no power socket nearby.', ['A PoE switch', 'A hub', 'A longer USB cable', 'A repeater'], 0, 'Power over Ethernet sends power and data on the same cable.'],
        ['The office network must reach the Internet and use a different IP network.', ['Router', 'Unmanaged switch', 'Patch panel', 'NIC'], 0, 'Routers connect different IP networks.'],
        ['Wi-Fi is needed in a hall, fed by an Ethernet cable from the switch.', ['Access point', 'Second modem', 'Hub', 'Patch panel'], 0, 'An AP bridges wireless clients to the wired LAN.'],
        ['Twenty wall cables must end neatly in the rack before reaching the switch.', ['Patch panel', 'Load balancer', 'Proxy server', 'ONT'], 0, 'Permanent cable runs terminate on a patch panel.'],
        ['The principal wants traffic from the Internet to be filtered by rules.', ['Firewall', 'Repeater', 'Printer server', 'Hub'], 0, 'A firewall enforces allow and deny rules.']
      ] },

    /* A3 */
    { id: 'a3-t568b', mod: 3, xp: 80, type: 'order', title: 'Crimp It: T568B Wire Order',
      brief: 'Click the wires in T568B order, pin 1 to pin 8 (clip facing down, gold contacts towards you pointing up).',
      items: ['White/Orange', 'Orange', 'White/Green', 'Blue', 'White/Blue', 'Green', 'White/Brown', 'Brown'] },
    { id: 'a3-choose', mod: 3, xp: 80, type: 'scenario', title: 'Choose the Cable',
      brief: 'Pick the cable that meets the speed and distance at sensible cost.',
      rounds: [
        ['1 Gbps to office desks, 60 m from the rack.', ['Cat5e or Cat6 UTP', 'Single-mode fibre', 'Coaxial', 'Phone cable'], 0, 'Copper UTP handles 1 Gbps up to 100 m.'],
        ['Link two buildings 2 km apart.', ['Single-mode fibre', 'Cat8', 'Cat6A', 'Multi-mode patch lead'], 0, 'Single-mode fibre is made for long distances. Copper stops at 100 m.'],
        ['10 Gbps over 90 m of copper.', ['Cat6A', 'Cat5e', 'RJ11', 'Cat5'], 0, 'Cat6A carries 10GBASE-T for the full 100 m.'],
        ['A machine floor full of electrical noise, copper is required.', ['Shielded twisted pair (STP)', 'UTP Cat5e', 'Flat phone cable', 'Console cable'], 0, 'Shielding reduces electromagnetic interference.'],
        ['Cable TV provider brings broadband into a house.', ['Coaxial', 'Serial DCE', 'Cat6', 'USB'], 0, 'DOCSIS cable broadband runs on coax.'],
        ['First-time configuration of a new switch with no IP address.', ['Console cable', 'Fibre', 'Crossover to the Internet', 'Coaxial'], 0, 'The console port gives direct management access.']
      ] },

    /* A4 */
    { id: 'a4-encap', mod: 4, xp: 60, type: 'order', title: 'Build the Packet',
      brief: 'A browser sends a request. Click the steps in the order they happen on the sender.',
      items: ['Application creates the data', 'Transport adds TCP header: segment', 'Network adds IP header: packet', 'Data Link adds MAC header and trailer: frame', 'Physical sends the frame as bits'] },
    { id: 'a4-switch', mod: 4, xp: 100, type: 'switching', title: 'Think Like a Switch',
      brief: 'A frame arrives. Look at the MAC table and decide what the switch does.', count: 8 },

    /* A5 */
    { id: 'a5-subnet', mod: 5, xp: 120, type: 'subnet', title: 'Subnetting Gym',
      brief: 'New numbers every time: network, broadcast, host count, prefix choice.', count: 8 },
    { id: 'a5-fixip', mod: 5, xp: 100, type: 'cli', title: 'Ticket: "My PC Cannot Reach Anything"',
      brief: 'PC-B was configured by hand and someone made mistakes. The LAN is 192.168.20.0/24, the router is .1, PC-B must use .12. PC-A works and reaches the server 10.0.0.10.',
      net: { devices: {
        'PC-A': pc('192.168.20.11', '192.168.20.1'),
        'PC-B': { type: 'pc', ip: '192.168.2.12', mask: M24, gw: '192.168.20.254' },
        SW1: { type: 'switch' },
        R1: { type: 'router', ifaces: { 'g0/0': { ip: '192.168.20.1', mask: M24, shut: false }, 'g0/1': { ip: '10.0.0.1', mask: M24, shut: false } } },
        SERVER: pc('10.0.0.10', '10.0.0.1') },
        links: [['PC-A', 'eth0', 'SW1', 'fa0/1'], ['PC-B', 'eth0', 'SW1', 'fa0/2'], ['SW1', 'g0/1', 'R1', 'g0/0'], ['R1', 'g0/1', 'SERVER', 'eth0']] },
      consoles: ['PC-B', 'PC-A'],
      goals: [{ text: 'PC-B uses 192.168.20.12', ip: ['PC-B', '192.168.20.12'] }, { text: 'PC-B can ping PC-A', ping: ['PC-B', 'PC-A'] }, { text: 'PC-B can ping the server 10.0.0.10', ping: ['PC-B', 'SERVER'] }],
      hints: ['Run ipconfig on both PCs and compare line by line.', 'Use: ip set 192.168.20.12 255.255.255.0 192.168.20.1'] },

    /* A6 */
    { id: 'a6-vlan', mod: 6, xp: 120, type: 'cli', title: 'Separate Staff and Students',
      brief: 'On SW1 create VLAN 10 named STAFF and VLAN 20 named STUDENTS. Ports fa0/1 and fa0/2 are staff, fa0/3 and fa0/4 are students. Save the configuration.',
      net: { devices: {
        'STAFF-1': pc('192.168.1.11', ''), 'STAFF-2': pc('192.168.1.12', ''),
        'STUDENT-1': pc('192.168.1.21', ''), 'STUDENT-2': pc('192.168.1.22', ''),
        SW1: { type: 'switch', ifaces: { 'fa0/1': port(1), 'fa0/2': port(1), 'fa0/3': port(1), 'fa0/4': port(1) } } },
        links: [['STAFF-1', 'eth0', 'SW1', 'fa0/1'], ['STAFF-2', 'eth0', 'SW1', 'fa0/2'], ['STUDENT-1', 'eth0', 'SW1', 'fa0/3'], ['STUDENT-2', 'eth0', 'SW1', 'fa0/4']] },
      consoles: ['SW1', 'STAFF-1', 'STUDENT-1'],
      goals: [{ text: 'VLAN 10 is named STAFF', vlan: ['SW1', 10, 'STAFF'] }, { text: 'VLAN 20 is named STUDENTS', vlan: ['SW1', 20, 'STUDENTS'] }, { text: 'Staff PCs can ping each other', ping: ['STAFF-1', 'STAFF-2'] }, { text: 'Student PCs can ping each other', ping: ['STUDENT-1', 'STUDENT-2'] }, { text: 'A student cannot ping staff', noping: ['STUDENT-1', 'STAFF-1'] }, { text: 'Ports are in the right VLANs', ports: ['SW1', { 'fa0/1': 10, 'fa0/2': 10, 'fa0/3': 20, 'fa0/4': 20 }] }, { text: 'Configuration is saved', saved: 'SW1' }],
      hints: ['enable, then configure terminal, then vlan 10 and name STAFF.', 'For each port: interface fa0/1, then switchport access vlan 10.', 'Type end, then copy running-config startup-config.'] },
    { id: 'a6-roas', mod: 6, xp: 140, type: 'cli', title: 'Router on a Stick',
      brief: 'Two VLANs are ready on SW1, but now they must talk through R1. Make the SW1 uplink g0/1 a trunk. On R1 create g0/0.10 (192.168.10.1/24) and g0/0.20 (192.168.20.1/24).',
      net: { devices: {
        'PC-10': pc('192.168.10.10', '192.168.10.1'), 'PC-20': pc('192.168.20.10', '192.168.20.1'),
        SW1: { type: 'switch', vlans: { 10: 'STAFF', 20: 'STUDENTS' }, ifaces: { 'fa0/1': port(10), 'fa0/2': port(20), 'g0/1': port(1) } },
        R1: { type: 'router', ifaces: { 'g0/0': { shut: true } } } },
        links: [['PC-10', 'eth0', 'SW1', 'fa0/1'], ['PC-20', 'eth0', 'SW1', 'fa0/2'], ['SW1', 'g0/1', 'R1', 'g0/0']] },
      consoles: ['SW1', 'R1', 'PC-10'],
      goals: [{ text: 'PC-10 can ping its gateway 192.168.10.1', ping: ['PC-10', '192.168.10.1'] }, { text: 'PC-20 can ping its gateway 192.168.20.1', ping: ['PC-20', '192.168.20.1'] }, { text: 'PC-10 can ping PC-20', ping: ['PC-10', 'PC-20'] }],
      hints: ['SW1: interface g0/1, switchport mode trunk.', 'R1: interface g0/0, no shutdown.', 'R1: interface g0/0.10, encapsulation dot1q 10, ip address 192.168.10.1 255.255.255.0.'] },

    /* A7 */
    { id: 'a7-lpm', mod: 7, xp: 80, type: 'lpm', title: 'Read the Routing Table',
      brief: 'Which route wins? Remember: the longest matching prefix.', count: 6 },
    { id: 'a7-static', mod: 7, xp: 140, type: 'cli', title: 'Connect Two Branches',
      brief: 'The Jaipur LAN (192.168.1.0/24) and Pune LAN (192.168.2.0/24) are joined by the link 10.0.0.0/30. Interfaces are addressed. Add static routes so both sides can talk, then save both routers.',
      net: { devices: {
        JAIPUR: pc('192.168.1.10', '192.168.1.1'), PUNE: pc('192.168.2.10', '192.168.2.1'),
        R1: { type: 'router', ifaces: { 'g0/0': { ip: '192.168.1.1', mask: M24, shut: false }, 'g0/1': { ip: '10.0.0.1', mask: '255.255.255.252', shut: false } } },
        R2: { type: 'router', ifaces: { 'g0/0': { ip: '192.168.2.1', mask: M24, shut: false }, 'g0/1': { ip: '10.0.0.2', mask: '255.255.255.252', shut: false } } } },
        links: [['JAIPUR', 'eth0', 'R1', 'g0/0'], ['R1', 'g0/1', 'R2', 'g0/1'], ['R2', 'g0/0', 'PUNE', 'eth0']] },
      consoles: ['R1', 'R2', 'JAIPUR', 'PUNE'],
      goals: [{ text: 'JAIPUR can ping PUNE', ping: ['JAIPUR', 'PUNE'] }, { text: 'PUNE can ping JAIPUR', ping: ['PUNE', 'JAIPUR'] }, { text: 'R1 configuration is saved', saved: 'R1' }, { text: 'R2 configuration is saved', saved: 'R2' }],
      hints: ['A ping needs a path there AND back. Both routers need a route.', 'On R1: ip route 192.168.2.0 255.255.255.0 10.0.0.2', 'On R2: ip route 192.168.1.0 255.255.255.0 10.0.0.1'] },

    /* A8 */
    { id: 'a8-channels', mod: 8, xp: 100, type: 'wifi', title: 'Channel Planner',
      brief: 'Six access points on a school floor. Give each a 2.4 GHz channel (1, 6 or 11) so that neighbours never share one. Neighbours are side by side or above and below.' },
    { id: 'a8-faults', mod: 8, xp: 80, type: 'scenario', title: 'Wi-Fi Help Desk',
      brief: 'Users are complaining. Find the most likely fix.',
      rounds: [
        ['Signal is full but Wi-Fi is slow; 8 neighbouring networks use channel 6 on 2.4 GHz.', ['Move to a less busy channel or use 5 GHz', 'Change the SSID name', 'Use a longer password', 'Buy a hub'], 0, 'Co-channel contention is the problem.'],
        ['The room behind two thick concrete walls has very weak signal.', ['Add an access point closer, with a wired backhaul', 'Use a wider channel', 'Rename the network', 'Disable DHCP'], 0, 'Obstacles attenuate signal; place coverage nearer.'],
        ['Kitchen Wi-Fi drops whenever the microwave oven runs.', ['Use the 5 GHz band there', 'Change the DNS server', 'Restart the printer', 'Use channel width 40 MHz on 2.4 GHz'], 0, 'Microwave ovens interfere around 2.4 GHz.'],
        ['Visitors must get Internet but never reach school computers.', ['A separate guest SSID on its own VLAN', 'Share the staff password', 'Hide the SSID only', 'Turn off encryption'], 0, 'Separate networks isolate guests.'],
        ['Laptop says connected but shows a 169.254.x.x address.', ['Check the DHCP service for that SSID or VLAN', 'Replace the antenna', 'Change channel', 'Reinstall the browser'], 0, 'An APIPA address means no DHCP answer.'],
        ['Which security should a new home router use?', ['WPA3, or WPA2-AES if devices are old', 'WEP', 'Open network', 'WPS PIN only'], 0, 'WEP and open networks are unsafe.']
      ] },

    /* A9 */
    { id: 'a9-dora', mod: 9, xp: 50, type: 'order', title: 'DHCP Handshake',
      brief: 'Click the four DHCP messages in order.',
      items: ['Discover', 'Offer', 'Request', 'Acknowledge'] },
    { id: 'a9-ports', mod: 9, xp: 70, type: 'match', title: 'Port Master',
      brief: 'Match each service to its usual port.',
      pairs: [['HTTPS', '443'], ['HTTP', '80'], ['DNS', '53'], ['SSH', '22'], ['SMTP (server to server)', '25'], ['RDP', '3389'], ['NTP', '123'], ['SNMP', '161']] },
    { id: 'a9-outage', mod: 9, xp: 150, type: 'cli', title: 'Bring the School Website Back',
      brief: 'The PC should get its address automatically and open school.lan (web server 192.168.5.80). Nothing works. The server is 192.168.5.2, the gateway 192.168.5.1.',
      net: { devices: {
        PC1: { type: 'pc', ip: '169.254.10.23', mask: '255.255.0.0', gw: '', dns: '', dhcpClient: true },
        SW1: { type: 'switch' },
        SRV: { type: 'server', ip: '192.168.5.2', mask: M24, gw: '192.168.5.1', records: { 'school.lan': '192.168.5.8' }, dhcp: { on: false, start: '192.168.5.100', gateway: '192.168.5.1', dns: '192.168.5.20' } },
        WEB: pc('192.168.5.80', '192.168.5.1') },
        links: [['PC1', 'eth0', 'SW1', 'fa0/1'], ['SRV', 'eth0', 'SW1', 'fa0/2'], ['WEB', 'eth0', 'SW1', 'fa0/3']] },
      consoles: ['PC1', 'SRV'],
      goals: [{ text: 'PC1 receives an address from DHCP', lease: 'PC1' }, { text: 'PC1 uses the correct DNS server', dnsIs: ['PC1', '192.168.5.2'] }, { text: 'school.lan resolves to 192.168.5.80', name: ['PC1', 'school.lan', '192.168.5.80'] }],
      hints: ['On SRV run: show config. Read every line.', 'Start DHCP (dhcp start) and fix its DNS option (dhcp set dns ...).', 'Fix the record with dns add, then run ipconfig /renew on PC1.'] },

    /* A10 */
    { id: 'a10-method', mod: 10, xp: 60, type: 'order', title: 'The 7-Step Method',
      brief: 'Click the troubleshooting steps in order.',
      items: ['Identify the problem', 'Establish a theory of probable cause', 'Test the theory', 'Make a plan of action', 'Implement the fix or escalate', 'Verify full functionality', 'Document findings and outcome'] },
    { id: 'a10-final', mod: 10, xp: 250, type: 'cli', title: 'Final Exam: Monday-Morning Outage',
      brief: 'Nobody in Accounts (VLAN 10) or Sales (VLAN 20) can reach the server 172.16.0.10. There are several faults on SW1, R1 and one PC. Expected: ACC = 192.168.10.10, gateway .1; SALES = 192.168.20.10, gateway .1; ACC on fa0/1, SALES on fa0/2, uplink g0/1. Fix everything and save.',
      net: { devices: {
        ACC: pc('192.168.10.10', '192.168.10.1'), SALES: pc('192.168.20.10', '192.168.20.100'),
        SW1: { type: 'switch', vlans: { 10: 'ACCOUNTS', 20: 'SALES' }, ifaces: { 'fa0/1': port(20), 'fa0/2': port(20), 'g0/1': port(1) } },
        R1: { type: 'router', ifaces: { 'g0/0': { shut: false }, 'g0/0.10': { vlan: 10, ip: '192.168.10.1', mask: M24, shut: false }, 'g0/0.20': { vlan: 30, ip: '192.168.20.1', mask: M24, shut: false }, 'g0/1': { ip: '172.16.0.1', mask: M24, shut: true } } },
        SERVER: pc('172.16.0.10', '172.16.0.1') },
        links: [['ACC', 'eth0', 'SW1', 'fa0/1'], ['SALES', 'eth0', 'SW1', 'fa0/2'], ['SW1', 'g0/1', 'R1', 'g0/0'], ['R1', 'g0/1', 'SERVER', 'eth0']] },
      consoles: ['ACC', 'SALES', 'SW1', 'R1'],
      goals: [{ text: 'ACC can reach the server', ping: ['ACC', 'SERVER'] }, { text: 'SALES can reach the server', ping: ['SALES', 'SERVER'] }, { text: 'ACC and SALES can reach each other', ping: ['ACC', 'SALES'] }, { text: 'Switch configuration saved', saved: 'SW1' }, { text: 'Router configuration saved', saved: 'R1' }],
      hints: ['Start at the PCs: ipconfig, then ping the gateway.', 'On SW1 check show interfaces status. On R1 check show running-config.', 'Look for: a wrong VLAN, a missing trunk, a wrong dot1q number, a shut interface and a wrong gateway.'] }
  ];

  root.ACADEMY_LABS = LABS;
  if (typeof module !== 'undefined' && module.exports) module.exports = LABS;
})(typeof window !== 'undefined' ? window : globalThis);
