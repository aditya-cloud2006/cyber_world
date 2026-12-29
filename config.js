/* Prayoglok site settings. Edit prices, domains and contact here only.
   PAYMENTS AND ACCOUNTS ARE NOT LIVE: prices are proposals and no money is taken. */
window.PG = {
  paymentsLive: false,
  currency: '₹',
  contactEmail: '',   /* add a real address when you have one */
  contactUrl: 'https://github.com/aditya-cloud2006/cyber_world/issues',
  updated: '29 December 2026',
  allAccess: { name: 'All Access', price: 1499, period: 'year' },
  domains: [
    { id: 'networking', name: 'Networking', status: 'live', url: 'networking.html', price: 499,
      line: 'From your first cable to defending a network.',
      about: 'Computer Networks and Network Security, taught with 3D rooms, lessons and hands-on labs.',
      stats: [['120', 'lessons'], ['41', 'labs'], ['20', '3D rooms'], ['2', 'parts']],
      learn: ['IP addressing, subnetting, switching and routing', 'Command-line practice on simulated switches and routers', 'Firewalls, VPN, Wi-Fi security and monitoring', 'XP, ranks and a Part A certificate'] },
    { id: 'iot', name: 'IoT', status: 'next', url: 'iot.html', price: 499,
      line: 'Build a device, wire it, code it and test it.',
      about: 'A zero-to-product IoT path with a virtual device builder. It is being built and is not open yet.',
      stats: [['2', 'planned parts'], ['1', 'device builder']],
      learn: ['Circuits, sensors and actuators', 'Firmware and connectivity', 'Dashboards and product design', 'Securing the devices you build'] },
    { id: 'linux', name: 'Linux', status: 'soon' }, { id: 'web-security', name: 'Web Security', status: 'soon' },
    { id: 'osint', name: 'Recon & OSINT', status: 'soon' }, { id: 'crypto', name: 'Cryptography', status: 'soon' },
    { id: 'forensics', name: 'Forensics', status: 'soon' }, { id: 'soc', name: 'SOC / Blue Team', status: 'soon' },
    { id: 'red-team', name: 'Red Team', status: 'soon' }, { id: 'cloud', name: 'Cloud & Mobile', status: 'soon' },
    { id: 'ai-security', name: 'AI Security', status: 'soon' }
  ]
};
