/* Cyber World — one 3D room per module, built from assets/devices.
   item: [model file, name, what it does] */
(function (root) {
  'use strict';
  root.ACADEMY_ROOMS = {
    a1: { name: 'Home Network Room', items: [
      ['pc_pt', 'Desktop PC', 'An end device: it creates and receives data.'],
      ['laptop_pt', 'Laptop', 'A portable end device that usually joins over Wi-Fi.'],
      ['smartphone_pt', 'Smartphone', 'Joins the LAN over Wi-Fi and forms a PAN with earbuds.'],
      ['printer_pt', 'Network Printer', 'A shared resource that many users print to.'],
      ['home_router', 'Home Router', 'Connects the home LAN to the provider network.'],
      ['cloud', 'Internet Cloud', 'Stands for the WAN: networks you do not manage.']] },
    a2: { name: 'Device Museum', items: [
      ['hub', 'Hub', 'Repeats bits out of every other port. All ports share one collision domain.'],
      ['switch_2960_24tt', 'Switch', 'Forwards frames using MAC addresses, at layer 2.'],
      ['router_2911', 'Router', 'Forwards packets between IP networks, at layer 3.'],
      ['access_point', 'Access Point', 'Bridges Wi-Fi clients to the wired LAN.'],
      ['asa_5506x', 'Firewall', 'Allows or blocks traffic according to security rules.'],
      ['server_pt', 'Server', 'Provides services such as files, web or DNS to clients.'],
      ['dsl_modem', 'DSL Modem', 'Converts signals between the phone line and Ethernet.']] },
    a3: { name: 'Cabling Workshop', items: [
      ['copper_straight', 'Copper Straight-Through', 'Same wiring on both ends: links unlike devices, such as PC to switch.'],
      ['copper_crossover', 'Copper Crossover', 'Transmit and receive pairs swapped: links like devices without Auto-MDIX.'],
      ['fiber_cable', 'Fibre Cable', 'Carries light: long distance and immune to electrical noise.'],
      ['coaxial_cable', 'Coaxial Cable', 'Used by cable TV and DOCSIS broadband.'],
      ['console_cable', 'Console Cable', 'Direct management access to a switch or router.'],
      ['crimping_tool', 'Crimping Tool', 'Presses an RJ45 connector onto the cable.'],
      ['cable_tester', 'Cable Tester', 'Checks each wire for breaks, shorts and wrong order.'],
      ['patch_panel', 'Patch Panel', 'Where permanent cable runs end inside the rack.']] },
    a4: { name: 'Switching Bench', items: [
      ['hub', 'Hub', 'A layer 1 device: it only repeats bits.'],
      ['bridge', 'Bridge', 'A layer 2 device that splits one collision domain into two.'],
      ['switch_l2', 'Layer 2 Switch', 'Learns source MAC addresses and forwards frames by destination MAC.'],
      ['router', 'Router', 'Removes the old frame and reads the IP packet at layer 3.'],
      ['sniffer', 'Sniffer', 'Captures frames so you can read each header.'],
      ['repeater', 'Repeater', 'A layer 1 device that regenerates a weak signal.']] },
    a5: { name: 'Addressing Office', items: [
      ['pc_pt', 'Host PC', 'Needs an IP address, subnet mask and default gateway.'],
      ['laptop_pt', 'Laptop', 'Usually receives its address from DHCP.'],
      ['printer_pt', 'Printer', 'Should keep a fixed or reserved address so users can find it.'],
      ['ip_phone_7960', 'IP Phone', 'Has its own IP address and often a voice VLAN.'],
      ['server_pt', 'Server', 'Uses a static address so names always point to it.'],
      ['router_1941', 'Gateway Router', 'Its LAN address is the default gateway of the subnet.']] },
    a6: { name: 'VLAN Office', items: [
      ['switch_2960_24tt', 'Access Switch', 'Puts end devices into VLANs through access ports.'],
      ['switch_3650_24ps', 'Layer 3 Switch', 'Routes between VLANs using SVIs and can power devices with PoE.'],
      ['router_2911', 'Router on a Stick', 'One trunk link with a sub-interface per VLAN.'],
      ['patch_panel', 'Patch Panel', 'Keeps desk cables organised before they reach switch ports.'],
      ['ip_phone_7960', 'IP Phone', 'Commonly placed in a separate voice VLAN.'],
      ['server_rack', 'Rack', 'Holds switches, routers and patch panels safely.']] },
    a7: { name: 'Routing Arena', items: [
      ['router_2911', 'Branch Router', 'Chooses the next hop using its routing table.'],
      ['router_isr4331', 'Head Office Router', 'Joins LAN, WAN and backup links.'],
      ['router_cgr1240', 'Outdoor Router', 'A rugged router for field and utility sites.'],
      ['cloud_pt', 'Provider WAN', 'The carrier network between two sites.'],
      ['cable_modem', 'Cable Modem', 'A broadband WAN link over coax.'],
      ['cell_tower', 'Cell Tower', '4G or 5G is often used as a backup WAN path.']] },
    a8: { name: 'Wireless Zone', items: [
      ['access_point', 'Access Point', 'Sends an SSID and connects wireless clients to the LAN.'],
      ['lap_pt', 'Lightweight AP', 'An AP managed by a wireless LAN controller.'],
      ['wlc_2504', 'Wireless Controller', 'Configures many access points from one place.'],
      ['wrt300n', 'Home Wi-Fi Router', 'Router, switch and access point in one box.'],
      ['tablet_pt', 'Tablet', 'A wireless client.'],
      ['cell_tower', 'Cell Tower', 'Wide area wireless, different from Wi-Fi.']] },
    a9: { name: 'Server Room', items: [
      ['server_pt', 'Server', 'Runs services such as DNS, DHCP, web and mail.'],
      ['server_rack', 'Server Rack', 'Holds servers with power and cooling in order.'],
      ['cloud_management_server', 'Cloud Management', 'Manages services and devices centrally.'],
      ['registration_server', 'Registration Server', 'Keeps track of devices that sign in to it.'],
      ['ups', 'UPS', 'Keeps servers running through short power cuts.'],
      ['network_controller', 'Network Controller', 'Configures the network through software and APIs.']] },
    a10: { name: 'Troubleshooting Bay', items: [
      ['cable_tester', 'Cable Tester', 'First check for a physical layer fault.'],
      ['sniffer', 'Packet Sniffer', 'Shows exactly what is on the wire.'],
      ['toolbox', 'Toolbox', 'Spare connectors and tools for field fixes.'],
      ['ups', 'UPS', 'Check it when devices restart after power dips.'],
      ['whiteboard', 'Whiteboard', 'Draw the topology and record what you have tested.'],
      ['switch_2960_24tt', 'Switch', 'Read port status and VLANs here.'],
      ['firewall', 'Firewall', 'A rule here can block one service while ping still works.']] }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ACADEMY_ROOMS;
})(typeof window !== 'undefined' ? window : globalThis);
