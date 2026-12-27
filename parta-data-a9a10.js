(function(r){'use strict';r.PARTA_MODULES=r.PARTA_MODULES||[];r.PARTA_MODULES.push({
 "id": "a9",
 "num": 9,
 "title": "IP Services and Application Layer",
 "desc": "DNS, DHCP, web, mail and file services, remote management, QoS and VoIP, cloud networking and automation.",
 "lessons": [
  {
   "id": "a9-1",
   "title": "DNS: Names, Records and the Resolution Journey",
   "topics": [
    "DNS record types A, AAAA, CNAME, MX, TXT and PTR",
    "Forward and reverse lookup",
    "DNS zones and authoritative servers",
    "Recursive resolver, root, TLD and authoritative journey",
    "Caching and TTL"
   ],
   "concept": [
    "DNS is the phone book of the network. People remember names like www.example.com, but computers need IP addresses to send packets. An A record maps a name to an IPv4 address and an AAAA record maps it to an IPv6 address. A CNAME makes one name an alias of another, MX names the mail servers for a domain, TXT stores text often used to prove ownership or publish mail policy, and PTR does the reverse job of mapping an IP address back to a name.",
    "When you type a name, your computer usually asks a recursive resolver. If the answer is not in its cache, the resolver asks a root server, then a top-level domain server such as .com, then the authoritative server for that zone, which holds the real records. The answer is cached for the time set by its TTL, so the next lookup is fast. A zone is the part of the DNS name space that one organisation manages, for example example.com and its subdomains."
   ],
   "facts": [
    [
     "A / AAAA record",
     "Maps a name to an IPv4 (A) or IPv6 (AAAA) address."
    ],
    [
     "CNAME record",
     "Makes one name an alias that points to another name."
    ],
    [
     "MX record",
     "Lists the mail servers that receive email for a domain, with priorities."
    ],
    [
     "PTR record",
     "Maps an IP address back to a name in a reverse lookup."
    ],
    [
     "TTL",
     "Time to live: how long a DNS answer may be kept in cache."
    ]
   ],
   "terminal": {
    "task": "In your own lab, look up the address records for a name and then check which mail servers receive its email.",
    "command": "nslookup www.example.com",
    "expect": "You see the resolver used and one or more IP addresses for the name. Running nslookup -type=mx example.com shows its MX mail servers."
   },
   "quiz": [
    {
     "q": "Which record maps a name to an IPv6 address?",
     "options": [
      "AAAA",
      "MX",
      "PTR",
      "A"
     ],
     "answer": 0,
     "why": "AAAA records hold IPv6 addresses; A records hold IPv4."
    },
    {
     "q": "A company moves its website but keeps the same name. Which record must change?",
     "options": [
      "The TTL of the root zone",
      "The A or AAAA record",
      "The PTR record only",
      "The MX priority only"
     ],
     "answer": 1,
     "why": "Browsers follow the A/AAAA address, so it must point to the new server."
    },
    {
     "q": "What does a recursive resolver do when the answer is not cached?",
     "options": [
      "It asks the DHCP server",
      "It guesses the address",
      "It asks root, TLD, then authoritative servers",
      "It broadcasts to every PC"
     ],
     "answer": 2,
     "why": "That chain is the normal DNS resolution journey."
    },
    {
     "q": "Which record is used for a reverse lookup from IP to name?",
     "options": [
      "MX",
      "CNAME",
      "TXT",
      "PTR"
     ],
     "answer": 3,
     "why": "PTR records live in reverse zones and return a name."
    },
    {
     "q": "Why can a DNS change take time to appear everywhere?",
     "options": [
      "Old answers stay in caches until their TTL expires",
      "Routers block new records",
      "Names must be retyped",
      "Cables are slow"
     ],
     "answer": 0,
     "why": "Resolvers keep cached answers for the TTL period."
    }
   ]
  },
  {
   "id": "a9-2",
   "title": "DHCP: DORA, Scopes, Reservations and IPv6 Choices",
   "topics": [
    "DHCP DORA: Discover, Offer, Request, Acknowledge",
    "Scopes, pools, leases and exclusions",
    "Reservations for printers and servers",
    "DHCP relay / helper address across routers",
    "SLAAC versus DHCPv6"
   ],
   "concept": [
    "DHCP gives a device its IP settings automatically so nobody has to type them by hand. The client broadcasts a Discover message, a server replies with an Offer, the client sends a Request for that offer, and the server confirms with an Acknowledge. Remember it as DORA. Along with the address, the client usually receives the subnet mask, default gateway and DNS servers, and it keeps them for a lease time before renewing.",
    "The administrator defines a scope for each subnet and a pool of addresses inside it that may be handed out. Some addresses are excluded for static devices, and a reservation always gives the same address to one MAC address, which is ideal for a printer. Because broadcasts do not cross routers, a DHCP relay, also called a helper address, forwards requests to a server on another subnet. In IPv6, SLAAC lets a host build its own address from the router advertisement, while DHCPv6 gives central control and extra options; the two can also work together."
   ],
   "facts": [
    [
     "DORA",
     "Discover, Offer, Request, Acknowledge: the four DHCP steps."
    ],
    [
     "Scope and pool",
     "The subnet settings and the range of addresses a server may lease."
    ],
    [
     "Reservation",
     "A fixed lease that always gives one MAC address the same IP."
    ],
    [
     "DHCP relay / helper",
     "Forwards DHCP broadcasts across a router to a distant server."
    ],
    [
     "SLAAC",
     "IPv6 autoconfiguration where the host builds its own address."
    ]
   ],
   "terminal": {
    "task": "On your own lab PC, view your current IP settings, then release and renew the DHCP lease.",
    "command": "ipconfig /all",
    "expect": "You see your IPv4 address, gateway, DHCP server and lease times. After ipconfig /release and ipconfig /renew, the PC asks DHCP again and shows a valid lease."
   },
   "quiz": [
    {
     "q": "What is the correct DHCP order?",
     "options": [
      "Offer, Discover, Acknowledge, Request",
      "Discover, Offer, Request, Acknowledge",
      "Request, Discover, Offer, Acknowledge",
      "Discover, Request, Offer, Acknowledge"
     ],
     "answer": 1,
     "why": "DORA is Discover, Offer, Request, Acknowledge."
    },
    {
     "q": "A printer must always keep the same address but still use DHCP. Use a:",
     "options": [
      "Shorter cable",
      "Bigger pool",
      "Reservation by MAC address",
      "Second gateway"
     ],
     "answer": 2,
     "why": "A reservation binds one MAC address to one fixed IP."
    },
    {
     "q": "Why is a DHCP relay needed on some networks?",
     "options": [
      "DHCP needs Wi-Fi",
      "Clients cannot send UDP",
      "Scopes are too small",
      "Broadcasts do not cross routers"
     ],
     "answer": 3,
     "why": "The relay forwards the broadcast request to a server on another subnet."
    },
    {
     "q": "Which statement about SLAAC is true?",
     "options": [
      "The host builds its IPv6 address from router information",
      "It only works for printers",
      "It assigns the gateway by broadcast",
      "It needs a DHCPv4 server"
     ],
     "answer": 0,
     "why": "SLAAC is stateless autoconfiguration guided by router advertisements."
    },
    {
     "q": "Two devices have the same IP address. A likely cause is:",
     "options": [
      "Using HTTPS",
      "A static address inside the DHCP pool with no exclusion",
      "A long TTL",
      "A CNAME record"
     ],
     "answer": 1,
     "why": "Static addresses must be excluded or reserved so DHCP does not lease them twice."
    }
   ]
  },
  {
   "id": "a9-3",
   "title": "Web, Mail and File Services and Their Ports",
   "topics": [
    "HTTP port 80 and HTTPS port 443",
    "SMTP, POP3 and IMAP for email",
    "FTP, TFTP, SFTP for file transfer",
    "SMB and NFS for shared folders",
    "Choosing the secure version of each service"
   ],
   "concept": [
    "Application protocols are the languages programs speak once the network delivers packets. Browsers use HTTP on port 80 and its encrypted form HTTPS on port 443, which protects logins and payment data with TLS. Email uses SMTP, usually port 25 between servers and 587 for client submission, to send mail. POP3 on port 110 or secure 995 downloads mail to one device, while IMAP on port 143 or secure 993 keeps mail on the server so every device sees the same folders.",
    "For files, old FTP uses port 21 for commands and is not encrypted, TFTP on UDP port 69 is a tiny protocol often used to load device firmware or boot files, and SFTP runs safely inside SSH on port 22. Shared folders on Windows-style networks use SMB on port 445, while NFS on port 2049 is common in Linux and storage systems. The rule is simple: when a secure version exists, use it, and open only the ports a service truly needs."
   ],
   "facts": [
    [
     "HTTP / HTTPS",
     "Web traffic on ports 80 and 443; HTTPS adds TLS encryption."
    ],
    [
     "SMTP",
     "Sends email; port 25 server to server, 587 for submission."
    ],
    [
     "POP3 / IMAP",
     "Read email: POP3 downloads, IMAP syncs folders on the server."
    ],
    [
     "FTP / TFTP / SFTP",
     "File transfer on 21, UDP 69, and secure SSH port 22."
    ],
    [
     "SMB / NFS",
     "Shared folders: SMB port 445, NFS port 2049."
    ]
   ],
   "terminal": {
    "task": "In your own lab, check which well-known ports your computer is listening on.",
    "command": "netstat -an",
    "expect": "You see listening TCP and UDP ports. Port 443 means a secure web service, 22 means SSH or SFTP, and 445 means SMB file sharing."
   },
   "quiz": [
    {
     "q": "A user must read the same mailbox folders on phone and laptop. Choose:",
     "options": [
      "SMTP only",
      "POP3",
      "IMAP",
      "TFTP"
     ],
     "answer": 2,
     "why": "IMAP keeps mail on the server and syncs all devices."
    },
    {
     "q": "Which pair is correct?",
     "options": [
      "HTTP 25",
      "SMTP 110",
      "IMAP 21",
      "HTTPS 443"
     ],
     "answer": 3,
     "why": "HTTPS uses TCP port 443."
    },
    {
     "q": "Which file transfer method is encrypted?",
     "options": [
      "SFTP",
      "Anonymous FTP",
      "FTP",
      "TFTP"
     ],
     "answer": 0,
     "why": "SFTP runs inside SSH on port 22."
    },
    {
     "q": "A network device loads a boot image with a very simple UDP protocol. It is likely:",
     "options": [
      "NFS",
      "TFTP on port 69",
      "IMAP",
      "RDP"
     ],
     "answer": 1,
     "why": "TFTP is small and simple, ideal for boot and firmware files."
    },
    {
     "q": "Why prefer HTTPS over HTTP for a login page?",
     "options": [
      "It removes the need for DNS",
      "It is always faster",
      "TLS encrypts the password in transit",
      "It uses no ports"
     ],
     "answer": 2,
     "why": "Encryption stops others on the path reading the credentials."
    }
   ]
  },
  {
   "id": "a9-4",
   "title": "Remote Access, Management, Directory and AAA Services",
   "topics": [
    "Telnet versus SSH",
    "RDP for remote desktops",
    "SNMP and Syslog for management and logs",
    "NTP for correct time",
    "LDAP directory and RADIUS AAA, an introduction"
   ],
   "concept": [
    "Administrators rarely stand next to every device, so they manage them over the network. Telnet on port 23 sends everything, including passwords, in plain text and should not be used. SSH on port 22 encrypts the session and is the safe way to get a command line. RDP on port 3389 shows a full Windows desktop remotely. SNMP, usually UDP 161 for queries and 162 for traps, lets a manager read counters and receive alerts, Syslog on port 514 collects log messages in one place, and NTP on UDP 123 keeps every clock correct so logs and certificates make sense.",
    "Two services decide who may log in. LDAP, port 389 or secure 636, is a directory: a structured list of users, groups and computers that applications can search. RADIUS, ports 1812 and 1813, provides AAA for network access: authentication proves who you are, authorisation decides what you may do, and accounting records what you did. A Wi-Fi controller or VPN gateway often asks a RADIUS server before letting a user in. This is only an introduction; Part B studies AAA security in depth."
   ],
   "facts": [
    [
     "SSH vs Telnet",
     "SSH port 22 is encrypted; Telnet port 23 is plain text."
    ],
    [
     "RDP",
     "Remote Desktop Protocol, port 3389, shows a full desktop."
    ],
    [
     "SNMP / Syslog",
     "SNMP polls and traps device data; Syslog collects logs."
    ],
    [
     "NTP",
     "Network Time Protocol, UDP 123, synchronises clocks."
    ],
    [
     "LDAP / RADIUS",
     "LDAP is a user directory; RADIUS provides AAA for access."
    ]
   ],
   "terminal": {
    "task": "In your own lab, open a secure command-line session to a lab device and check its clock.",
    "command": "ssh admin@192.168.1.1",
    "expect": "You are asked to trust the device key once, then for the admin password. After login, a time command shows the device clock, which NTP should keep accurate."
   },
   "quiz": [
    {
     "q": "Why must Telnet be replaced?",
     "options": [
      "It needs IPv6",
      "It uses port 443",
      "It is too fast",
      "It sends passwords in plain text"
     ],
     "answer": 3,
     "why": "Anyone watching the traffic can read Telnet credentials; SSH encrypts them."
    },
    {
     "q": "Which service keeps all device clocks in agreement?",
     "options": [
      "NTP",
      "LDAP",
      "RDP",
      "SNMP"
     ],
     "answer": 0,
     "why": "NTP synchronises time, which logs and certificates depend on."
    },
    {
     "q": "A Wi-Fi login is checked by a central server that also records usage. This is:",
     "options": [
      "SLAAC",
      "RADIUS AAA",
      "TFTP",
      "A CNAME"
     ],
     "answer": 1,
     "why": "RADIUS provides authentication, authorisation and accounting."
    },
    {
     "q": "Where would an application search for user and group information?",
     "options": [
      "A Syslog trap",
      "An MX record",
      "An LDAP directory",
      "A DHCP pool"
     ],
     "answer": 2,
     "why": "LDAP directories store users, groups and computers for lookup."
    },
    {
     "q": "An SNMP trap is:",
     "options": [
      "A type of VLAN",
      "A backup file",
      "A cable fault",
      "An alert the device sends to the manager"
     ],
     "answer": 3,
     "why": "Traps are unsolicited alerts, sent to UDP port 162."
    }
   ]
  },
  {
   "id": "a9-5",
   "title": "QoS and VoIP: Protecting Voice and Video",
   "topics": [
    "Why voice and video hate delay and jitter",
    "QoS marking with DSCP",
    "Queuing and prioritisation",
    "VoIP basics: SIP signalling",
    "RTP media and codecs"
   ],
   "concept": [
    "Not all traffic is equal. A file download can wait a second, but a voice call breaks up if packets arrive late or unevenly. That uneven arrival is jitter, and the total waiting time is latency. Quality of Service, or QoS, protects sensitive traffic when a link is busy. Devices mark packets, commonly with a DSCP value in the IP header, so every switch and router on the path knows which packets matter most.",
    "Marked packets enter different queues. Voice goes into a strict priority queue and leaves first, video gets a large guaranteed share, and bulk downloads use what is left. In VoIP, SIP on port 5060 or secure 5061 sets up, changes and ends the call, while RTP carries the actual sound, usually over dynamic UDP ports. A codec turns voice into data; a lighter codec saves bandwidth but may sound worse. QoS cannot create bandwidth, so a link that is always full still needs an upgrade."
   ],
   "facts": [
    [
     "Latency and jitter",
     "Delay, and variation in delay; both hurt voice quality."
    ],
    [
     "DSCP marking",
     "A value in the IP header that labels packet priority."
    ],
    [
     "Queuing",
     "Sorting packets into lines so important ones leave first."
    ],
    [
     "SIP",
     "Sets up and ends VoIP calls, ports 5060/5061."
    ],
    [
     "RTP",
     "Carries the actual voice or video media over UDP."
    ]
   ],
   "terminal": {
    "task": "In your own lab, measure round-trip time and jitter to your gateway with a series of pings.",
    "command": "ping -n 20 192.168.1.1",
    "expect": "You see twenty replies with times. Small, steady times mean a healthy path for voice; large jumps show jitter that QoS or a fix must address."
   },
   "quiz": [
    {
     "q": "In VoIP, which protocol carries the actual voice?",
     "options": [
      "RTP",
      "DHCP",
      "SNMP",
      "SIP"
     ],
     "answer": 0,
     "why": "SIP handles signalling; RTP carries the media."
    },
    {
     "q": "What is jitter?",
     "options": [
      "Total bandwidth",
      "Variation in packet arrival time",
      "A type of cable",
      "Packet marking"
     ],
     "answer": 1,
     "why": "Uneven arrival makes voice sound broken."
    },
    {
     "q": "What does DSCP marking do?",
     "options": [
      "Compresses voice",
      "Encrypts packets",
      "Labels priority so devices can queue packets correctly",
      "Assigns IP addresses"
     ],
     "answer": 2,
     "why": "Marking lets every device on the path treat traffic consistently."
    },
    {
     "q": "Calls break up only when big downloads run. The best first fix is:",
     "options": [
      "Longer cables",
      "Disable NTP",
      "Remove DNS",
      "QoS that prioritises voice over bulk traffic"
     ],
     "answer": 3,
     "why": "QoS protects voice queues during congestion."
    },
    {
     "q": "Which statement about QoS is true?",
     "options": [
      "It decides who waits when bandwidth is scarce",
      "It replaces routing",
      "It only works on Wi-Fi",
      "It creates new bandwidth"
     ],
     "answer": 0,
     "why": "QoS manages scarcity; it cannot remove it."
    }
   ]
  },
  {
   "id": "a9-6",
   "title": "Cloud and Virtual Networking",
   "topics": [
    "Virtualisation, hypervisors and containers",
    "NFV: network functions as software",
    "VPC/VNet, subnets, route tables and security groups",
    "NAT and internet gateways, CDN",
    "SDN, SD-WAN, VXLAN and SASE concepts"
   ],
   "concept": [
    "Modern networks are often software. Virtualisation lets one physical server run many virtual machines, each with its own virtual network card, managed by a hypervisor. Containers are lighter: they share the host operating system and start in seconds. NFV, network functions virtualisation, turns firewalls, routers and load balancers into software too. In the cloud, a VPC or VNet is your private network space. Inside it you build subnets, route tables decide where packets go, and security groups act as stateful firewalls for each resource.",
    "A public subnet reaches the internet through an internet gateway, while private subnets usually reach out only through a NAT gateway and cannot be reached directly from outside. A CDN stores copies of content near users so pages load faster. SDN separates the control plane that decides paths from the data plane that forwards packets, SD-WAN applies smart, policy-based routing across sites, VXLAN stretches Layer 2 networks over Layer 3 using tunnels with millions of segment IDs, and SASE combines networking and security services delivered from the cloud. The ideas are the same as on-premises; only the tools change."
   ],
   "facts": [
    [
     "Hypervisor",
     "Software that creates and runs virtual machines on one host."
    ],
    [
     "Container",
     "A lightweight isolated app sharing the host operating system."
    ],
    [
     "VPC / VNet",
     "Your private cloud network with subnets and route tables."
    ],
    [
     "Security group",
     "A stateful virtual firewall attached to cloud resources."
    ],
    [
     "SDN / SD-WAN / VXLAN / SASE",
     "Software-controlled networking, smart WAN, overlay tunnels, and cloud-delivered network security."
    ]
   ],
   "terminal": {
    "task": "In your own lab or cloud trial account, list the route table of a subnet and find its default route.",
    "command": "aws ec2 describe-route-tables",
    "expect": "You see routes for the VPC. A default route to an internet gateway means a public subnet; a route to a NAT gateway means a private subnet with outbound-only access. Use only your own account."
   },
   "quiz": [
    {
     "q": "A private cloud subnet must download updates but accept no inbound connections. It needs:",
     "options": [
      "An internet gateway route only",
      "A NAT gateway",
      "A public IP on every host",
      "No route table"
     ],
     "answer": 1,
     "why": "NAT allows outbound sessions and their replies, not unsolicited inbound traffic."
    },
    {
     "q": "What does a hypervisor do?",
     "options": [
      "Assigns DHCP leases",
      "Marks QoS packets",
      "Runs virtual machines on a physical host",
      "Caches web pages"
     ],
     "answer": 2,
     "why": "The hypervisor shares one host among many virtual machines."
    },
    {
     "q": "Security groups are best described as:",
     "options": [
      "DNS zones",
      "Backup jobs",
      "Cable labels",
      "Stateful firewalls for cloud resources"
     ],
     "answer": 3,
     "why": "They filter traffic and automatically allow reply traffic."
    },
    {
     "q": "VXLAN is mainly used to:",
     "options": [
      "Stretch Layer 2 segments over a Layer 3 network",
      "Replace NTP",
      "Speed up printers",
      "Encrypt email"
     ],
     "answer": 0,
     "why": "VXLAN overlays many virtual segments on routed networks."
    },
    {
     "q": "A CDN helps users mainly by:",
     "options": [
      "Giving every user a static IP",
      "Serving cached content from a nearby location",
      "Removing route tables",
      "Blocking voice traffic"
     ],
     "answer": 1,
     "why": "Nearby copies cut latency and origin load."
    }
   ]
  },
  {
   "id": "a9-7",
   "title": "Network Automation: APIs, Code and AI Operations",
   "topics": [
    "Controller-based networking",
    "REST APIs and HTTP methods",
    "JSON and YAML data formats",
    "Ansible, Puppet and Chef concepts",
    "Infrastructure as code and AI in network operations"
   ],
   "concept": [
    "Typing commands on fifty devices by hand is slow and error-prone. Controller-based networking gives one central brain a view of the whole network and pushes consistent policy to every device. Modern devices and controllers expose REST APIs: simple web-style interfaces where GET reads state, POST creates, PUT or PATCH changes, and DELETE removes. Data travels in JSON, with braces and quoted keys, or YAML, which uses indentation and is easy for humans to read. Always test API changes in your own lab first and keep credentials secret.",
    "Automation tools apply desired state again and again until reality matches. Ansible is agentless and uses YAML playbooks over SSH, while Puppet and Chef traditionally use agents and their own languages to enforce configuration. Infrastructure as code means network designs live in version-controlled files, so changes are reviewed, tested and rolled back like software. AI in network operations can spot unusual patterns, predict failures and suggest fixes, but a human must still verify before acting, because a confident wrong suggestion can break a network quickly. This completes A9: DNS, DHCP, gateway and services are what you fix to bring a dead website back."
   ],
   "facts": [
    [
     "Controller-based networking",
     "One central controller manages policy for many devices."
    ],
    [
     "REST API",
     "Web-style interface using GET, POST, PUT/PATCH and DELETE."
    ],
    [
     "JSON / YAML",
     "Structured data formats for APIs and configuration files."
    ],
    [
     "Ansible / Puppet / Chef",
     "Tools that enforce desired configuration automatically."
    ],
    [
     "Infrastructure as code",
     "Networks defined in version-controlled, reviewable files."
    ]
   ],
   "terminal": {
    "task": "In your own lab, read device information from a controller or lab API with a simple GET request.",
    "command": "curl https://lab-controller.example/api/devices",
    "expect": "You receive JSON listing lab devices. A GET only reads data; never send changes to a network you do not own or manage."
   },
   "quiz": [
    {
     "q": "Which REST method only reads data?",
     "options": [
      "POST",
      "DELETE",
      "GET",
      "PATCH"
     ],
     "answer": 2,
     "why": "GET retrieves state without changing it."
    },
    {
     "q": "Ansible is best known as:",
     "options": [
      "A cable tester",
      "A DNS record type",
      "A wireless standard",
      "Agentless, using YAML playbooks over SSH"
     ],
     "answer": 3,
     "why": "Ansible needs no agent on most managed devices."
    },
    {
     "q": "Infrastructure as code mainly gives you:",
     "options": [
      "Reviewed, versioned, repeatable changes with rollback",
      "No need for testing",
      "Free bandwidth",
      "Faster cables"
     ],
     "answer": 0,
     "why": "Code practices make network changes safer and repeatable."
    },
    {
     "q": "YAML is recognised by:",
     "options": [
      "Braces everywhere",
      "Indentation-based structure",
      "Binary encoding",
      "Port numbers"
     ],
     "answer": 1,
     "why": "YAML uses indentation instead of braces."
    },
    {
     "q": "AI suggests a fix during an outage. You should:",
     "options": [
      "Disable monitoring",
      "Apply it blindly at once",
      "Verify it against evidence and test safely first",
      "Delete the logs"
     ],
     "answer": 2,
     "why": "AI assists operations; humans remain responsible for changes."
    }
   ]
  }
 ]
},
{
 "id": "a10",
 "num": 10,
 "title": "Network Operations and Troubleshooting",
 "desc": "Documentation, monitoring, backup and recovery, the 7-step method, common faults, performance and tools mastery.",
 "lessons": [
  {
   "id": "a10-1",
   "title": "Documentation: Diagrams, Inventory and Change Control",
   "topics": [
    "Physical and logical diagrams",
    "Rack diagrams and cable maps",
    "Asset inventory and IPAM",
    "SOPs and change management",
    "Lifecycle EOL/EOS and patching"
   ],
   "concept": [
    "Good documentation turns panic into a procedure. A physical diagram shows where devices and cables really are, while a logical diagram shows subnets, VLANs and traffic flow. Rack diagrams record which unit each device occupies, and cable maps label both ends of every run so a faulty cable can be found in minutes. The asset inventory lists serial numbers, owners, locations and warranty dates, and IPAM, IP address management, tracks which addresses and subnets are used so two teams never assign the same block.",
    "Standard operating procedures, or SOPs, write down repeatable tasks step by step. Change management requires a request, a risk check, an approved window, a rollback plan and a record of the result, so one surprise change does not break the whole office. Lifecycle planning tracks end of life and end of support dates, EOL and EOS, so unsupported devices are replaced before they become a security risk. Patching keeps firmware and software current, tested first where possible and scheduled so users are warned."
   ],
   "facts": [
    [
     "Physical vs logical diagram",
     "Real locations and cables versus subnets, VLANs and flows."
    ],
    [
     "Cable map",
     "A record of both ends of every cable run and its label."
    ],
    [
     "IPAM",
     "IP address management: tracking subnets and address use."
    ],
    [
     "Change management",
     "Approved, scheduled, reversible changes with records."
    ],
    [
     "EOL / EOS",
     "End of life and end of support dates for planning replacement."
    ]
   ],
   "terminal": {
    "task": "In your own lab, record your PC network settings and save them as the start of an inventory entry.",
    "command": "ipconfig /all",
    "expect": "You see hostname, MAC address, IP address, gateway and DNS servers: exactly the fields an asset inventory and IPAM record need."
   },
   "quiz": [
    {
     "q": "A technician must find both ends of a cable quickly. Which document helps most?",
     "options": [
      "SOP for backups",
      "MX record",
      "SLA report",
      "Cable map"
     ],
     "answer": 3,
     "why": "Cable maps label and locate both ends of each run."
    },
    {
     "q": "IPAM prevents which common problem?",
     "options": [
      "Two teams assigning the same IP block",
      "Wi-Fi interference",
      "CRC errors",
      "Duplex mismatch"
     ],
     "answer": 0,
     "why": "Central address tracking stops overlaps and conflicts."
    },
    {
     "q": "A safe change process must always include:",
     "options": [
      "A surprise reboot",
      "A rollback plan",
      "Removing documentation",
      "Disabling backups"
     ],
     "answer": 1,
     "why": "If the change fails, the rollback restores service."
    },
    {
     "q": "A switch reaches end of support. The correct action is to:",
     "options": [
      "Turn off monitoring",
      "Ignore it forever",
      "Plan replacement before it becomes unsupported",
      "Remove its cables"
     ],
     "answer": 2,
     "why": "EOS planning avoids running insecure, unfixable devices."
    },
    {
     "q": "A logical diagram mainly shows:",
     "options": [
      "Cable colours",
      "Serial numbers",
      "Rack unit numbers",
      "Subnets, VLANs and traffic flow"
     ],
     "answer": 3,
     "why": "Logical views show how traffic is organised, not physical placement."
    }
   ]
  },
  {
   "id": "a10-2",
   "title": "Monitoring: SNMP, Flows, Capture, Baselines and SLAs",
   "topics": [
    "SNMP polling, traps and MIB counters",
    "NetFlow and sFlow traffic records",
    "Packet capture with Wireshark",
    "Baselines and smart alerts",
    "SLA targets and reports"
   ],
   "concept": [
    "Monitoring tells you the network is sick before users do. SNMP lets a manager poll counters such as interface traffic and errors, and devices send traps when something important happens. NetFlow and sFlow summarise conversations: who talked to whom, on which ports, and how much data moved. That is perfect for finding a bandwidth hog. When summaries are not enough, packet capture with a tool such as Wireshark shows the actual packets, but only capture traffic on networks you own or are authorised to test.",
    "A baseline is the normal pattern: typical traffic at 10 a.m., usual latency, normal error counts. Alerts should compare live data with the baseline and fire on real problems, not every small blip, or the team will ignore them. An SLA, service level agreement, promises measurable targets such as 99.9 percent uptime or a maximum repair time, and monitoring reports prove whether the promise was kept. Good monitoring combines all three views: device health, traffic flows and, when needed, packets."
   ],
   "facts": [
    [
     "SNMP polling and traps",
     "Manager asks for counters; device sends alert traps."
    ],
    [
     "NetFlow / sFlow",
     "Summaries of traffic conversations and volumes."
    ],
    [
     "Packet capture",
     "Recording real packets for deep analysis, own lab only."
    ],
    [
     "Baseline",
     "The measured normal pattern used to spot abnormal behaviour."
    ],
    [
     "SLA",
     "A measurable promise for uptime, latency or repair time."
    ]
   ],
   "terminal": {
    "task": "In your own lab, watch live connections and listening ports on your PC.",
    "command": "netstat -an",
    "expect": "You see active connections with local and remote addresses and ports. Compare the list with your baseline to spot anything unexpected."
   },
   "quiz": [
    {
     "q": "Which tool best shows who is using the most bandwidth?",
     "options": [
      "NetFlow or sFlow",
      "A cable tester",
      "NTP",
      "A rack diagram"
     ],
     "answer": 0,
     "why": "Flow records summarise conversations and volumes."
    },
    {
     "q": "Why build a baseline?",
     "options": [
      "To guess passwords",
      "To know normal so abnormal stands out",
      "To replace backups",
      "To assign IP addresses"
     ],
     "answer": 1,
     "why": "Alerts need a picture of normal behaviour."
    },
    {
     "q": "An SLA target might be:",
     "options": [
      "No documentation",
      "Unlimited changes",
      "99.9 percent monthly uptime",
      "Blue cables only"
     ],
     "answer": 2,
     "why": "SLAs promise measurable service levels."
    },
    {
     "q": "Packet capture should be done:",
     "options": [
      "Without telling anyone",
      "On public Wi-Fi for practice",
      "On any network you can reach",
      "Only on networks you own or are authorised to test"
     ],
     "answer": 3,
     "why": "Captured traffic is private; authorisation is required."
    },
    {
     "q": "Too many false alerts cause:",
     "options": [
      "Alert fatigue, so real alerts get ignored",
      "Faster routing",
      "Lower latency",
      "Better security"
     ],
     "answer": 0,
     "why": "Tune thresholds against the baseline."
    }
   ]
  },
  {
   "id": "a10-3",
   "title": "Backup, Redundancy, UPS and Disaster Recovery",
   "topics": [
    "Configuration backup and versioning",
    "Redundant links, devices and paths",
    "UPS and power protection",
    "Disaster recovery concepts: RTO and RPO",
    "Testing restores before you need them"
   ],
   "concept": [
    "A network that cannot be restored is one mistake away from a long outage. Back up device configurations automatically, keep several dated versions, and store a copy away from the device itself. Before a change, take a fresh backup so rollback is easy. Redundancy removes single points of failure: two uplinks, stacked or paired switches, dual power supplies and protocols that fail over to a standby path. Redundancy must be tested, because an untested backup path often fails on the day it is needed.",
    "Power is part of networking. A UPS, uninterruptible power supply, keeps devices running through short cuts and gives time for a clean shutdown or generator start. Disaster recovery planning asks two questions: RTO, how quickly service must return, and RPO, how much data loss in time is acceptable. A plan that restores in four hours with one hour of data loss is very different from one that restores in minutes. Finally, test restores on spare or lab equipment; a backup you have never restored is only a hope."
   ],
   "facts": [
    [
     "Config backup",
     "Dated copies of device settings, stored off the device."
    ],
    [
     "Redundancy",
     "Duplicate links or devices so one failure is survivable."
    ],
    [
     "UPS",
     "Battery power that rides through short outages."
    ],
    [
     "RTO / RPO",
     "Recovery time objective and recovery point objective."
    ],
    [
     "Restore test",
     "Proving a backup actually rebuilds a working device."
    ]
   ],
   "terminal": {
    "task": "In your own lab, save a copy of your PC network configuration to a text file.",
    "command": "ipconfig /all > lab-network-backup.txt",
    "expect": "The file holds your addressing details. On real devices you would back up the full running configuration the same careful way, with dates and versions."
   },
   "quiz": [
    {
     "q": "RPO answers which question?",
     "options": [
      "How fast must service return?",
      "How much data loss in time is acceptable?",
      "Which cable to use?",
      "Who owns the asset?"
     ],
     "answer": 1,
     "why": "Recovery point objective is about acceptable data loss."
    },
    {
     "q": "Why store config backups off the device?",
     "options": [
      "SNMP requires it",
      "They load faster",
      "If the device dies, its only copy dies with it",
      "Cables stay tidy"
     ],
     "answer": 2,
     "why": "Off-device copies survive hardware failure."
    },
    {
     "q": "A UPS mainly protects against:",
     "options": [
      "Duplex mismatch",
      "Wrong VLANs",
      "DNS errors",
      "Short power cuts and dirty power"
     ],
     "answer": 3,
     "why": "Battery power bridges outages and allows clean shutdown."
    },
    {
     "q": "An untested redundant link is risky because:",
     "options": [
      "It may fail when finally needed",
      "It uses two cables",
      "It needs a label",
      "It is always slower"
     ],
     "answer": 0,
     "why": "Failover must be proven before the real failure."
    },
    {
     "q": "Before a risky change you should:",
     "options": [
      "Delete old backups",
      "Take a fresh backup and prepare rollback",
      "Disable monitoring",
      "Remove labels"
     ],
     "answer": 1,
     "why": "A fresh backup makes recovery fast and safe."
    }
   ]
  },
  {
   "id": "a10-4",
   "title": "The 7-Step Troubleshooting Method",
   "topics": [
    "Step 1 identify, step 2 theorise, step 3 test",
    "Step 4 plan, step 5 implement",
    "Step 6 verify, step 7 document",
    "Bottom-up, top-down and divide-and-conquer",
    "One change at a time"
   ],
   "concept": [
    "Experts do not guess randomly; they follow a method. Step 1, identify the problem: what exactly fails, who is affected, and what changed recently? Step 2, establish a theory of probable cause. Step 3, test the theory with the smallest check that can prove or disprove it. If the theory fails, form a new one instead of forcing the first idea. Step 4, plan the fix, including risk and rollback. Step 5, implement the solution, changing one thing at a time so you know what worked.",
    "Step 6, verify full functionality: not only that the original fault is gone, but that nothing else broke, and ask the user to confirm. Step 7, document the cause, the fix and the evidence so the next person is faster. Choose a direction to search: bottom-up starts at cables and link lights, top-down starts at the application, and divide-and-conquer starts in the middle, often with a ping test, then moves toward the fault. The Monday-morning outage mission uses exactly this method on five faults in one office."
   ],
   "facts": [
    [
     "Identify and theorise",
     "Define scope and likely cause before touching anything."
    ],
    [
     "Test the theory",
     "Use the smallest check that proves or disproves the idea."
    ],
    [
     "Plan and implement",
     "Agree risk and rollback, then change one thing at a time."
    ],
    [
     "Verify and document",
     "Confirm full service with the user and record the fix."
    ],
    [
     "Divide-and-conquer",
     "Start mid-stack, often with ping, then narrow the search."
    ]
   ],
   "terminal": {
    "task": "In your own lab, test basic IP reachability to your gateway as a divide-and-conquer check.",
    "command": "ping 192.168.1.1",
    "expect": "Replies prove your cable, IP settings and local path work, so the fault is further away. No replies point you bottom-up to link, address or gateway settings."
   },
   "quiz": [
    {
     "q": "What is step 1 of the method?",
     "options": [
      "Replace the switch",
      "Implement the fix",
      "Identify the problem and its scope",
      "Document everything"
     ],
     "answer": 2,
     "why": "You cannot fix what you have not defined."
    },
    {
     "q": "Your theory fails its test. You should:",
     "options": [
      "Change five things",
      "Close the ticket",
      "Force the fix anyway",
      "Form a new theory"
     ],
     "answer": 3,
     "why": "A failed test is information; theorise again."
    },
    {
     "q": "Why change one thing at a time?",
     "options": [
      "So you know which change fixed or broke it",
      "Cables are short",
      "Users prefer waiting",
      "It looks neat"
     ],
     "answer": 0,
     "why": "Single changes keep cause and effect clear."
    },
    {
     "q": "Bottom-up troubleshooting starts with:",
     "options": [
      "The application",
      "Cables, link lights and physical layer",
      "DNS records",
      "The SLA report"
     ],
     "answer": 1,
     "why": "Bottom-up begins at Layer 1."
    },
    {
     "q": "Verification is complete when:",
     "options": [
      "Logs are deleted",
      "The device powers on",
      "Full service works and the user confirms",
      "The ticket is old"
     ],
     "answer": 2,
     "why": "Check the whole service, not only the first symptom."
    }
   ]
  },
  {
   "id": "a10-5",
   "title": "Cabling, Interface and Service Faults",
   "topics": [
    "Wrong cable, duplex mismatch, CRC errors, link flapping",
    "DNS and DHCP service faults",
    "Gateway and NAT faults",
    "VLAN, trunk and STP loop faults",
    "Wireless interference"
   ],
   "concept": [
    "Many faults live at the cable and interface. A wrong or damaged cable, a bent pin or a port set to the wrong speed can drop the link. Duplex mismatch, where one end is full duplex and the other half, causes collisions, late errors and terrible performance while the link looks up. Rising CRC errors mean frames arrive corrupted, often from bad cabling or interference. Link flapping, the link going up and down again and again, points to a loose connector, failing port or negotiation problem.",
    "Service faults have classic signatures. If pinging an IP works but names fail, suspect DNS. An address starting 169.254 means DHCP failed and the device gave itself a link-local address. Local traffic working but no internet suggests gateway or NAT trouble. A device in the wrong VLAN, a trunk missing that VLAN, or an STP loop from redundant links without loop protection can isolate or flood a network. Wireless interference from neighbouring networks, microwaves or thick walls shows as strong signal but poor throughput, so check channel choice and placement."
   ],
   "facts": [
    [
     "Duplex mismatch",
     "One end full, one half: errors and slow performance."
    ],
    [
     "CRC errors",
     "Corrupted frames, often bad cable or interference."
    ],
    [
     "Link flapping",
     "Link repeatedly drops and returns."
    ],
    [
     "169.254 address",
     "Self-assigned address meaning DHCP failed."
    ],
    [
     "STP loop",
     "A switching loop flooding the network with broadcasts."
    ]
   ],
   "terminal": {
    "task": "In your own lab, display your adapter address and check whether it came from DHCP or is self-assigned.",
    "command": "ipconfig",
    "expect": "A normal private address with a gateway is healthy. An address starting 169.254 tells you DHCP did not answer and is your first theory to test."
   },
   "quiz": [
    {
     "q": "Ping by IP works, but website names fail. Suspect:",
     "options": [
      "Duplex mismatch",
      "UPS failure",
      "STP",
      "DNS"
     ],
     "answer": 3,
     "why": "Name resolution is broken while IP connectivity works."
    },
    {
     "q": "Rising CRC errors most often indicate:",
     "options": [
      "Corrupted frames from cable or interference problems",
      "A full DHCP pool",
      "Correct QoS",
      "Perfect cabling"
     ],
     "answer": 0,
     "why": "CRC checks fail when frames arrive damaged."
    },
    {
     "q": "A PC shows 169.254.10.5. This means:",
     "options": [
      "It has a public address",
      "DHCP failed and it self-assigned an address",
      "DNS is healthy",
      "It is in a trunk"
     ],
     "answer": 1,
     "why": "Link-local self-assignment follows DHCP failure."
    },
    {
     "q": "Local servers work but the internet does not. Check first:",
     "options": [
      "MX records",
      "Rack labels",
      "Default gateway and NAT",
      "Monitor brightness"
     ],
     "answer": 2,
     "why": "Off-subnet traffic needs a working gateway and NAT."
    },
    {
     "q": "Strong Wi-Fi signal but very slow speeds in a crowded building suggests:",
     "options": [
      "A missing PTR record",
      "EOL hardware",
      "A long TTL",
      "Wireless interference or channel overlap"
     ],
     "answer": 3,
     "why": "Interference hurts throughput even with strong signal."
    }
   ]
  },
  {
   "id": "a10-6",
   "title": "Performance Faults: Congestion, MTU, QoS and Saturation",
   "topics": [
    "Congestion and bandwidth saturation",
    "MTU mismatch and fragmentation problems",
    "QoS misconfiguration",
    "Finding the bottleneck with evidence",
    "Capacity planning from baselines"
   ],
   "concept": [
    "Slow is a symptom, not a diagnosis. Congestion happens when offered traffic exceeds a link, queues fill, delay rises and packets drop. Bandwidth saturation means a link runs near one hundred percent for long periods, often because of backups, updates or one heavy user. Flow data and interface counters show who and what is filling the pipe, and baselines show whether today is abnormal or the network has simply outgrown the link. Guessing wastes money; measure first, then upgrade, reschedule or prioritise.",
    "MTU, maximum transmission unit, is the largest packet a link carries without fragmentation. If one hop has a smaller MTU and fragmentation or path MTU discovery is blocked, large transfers stall while small pings succeed, a classic confusing fault. QoS mistakes also hurt: voice marked as bulk traffic breaks up, or one class starves the rest. Check marking, queues and drops on the bottleneck device. The fix may be a bigger link, traffic shaping, moving backups to the night, or correct QoS, chosen from evidence rather than habit."
   ],
   "facts": [
    [
     "Congestion",
     "Queues fill and delay and drops rise when traffic exceeds capacity."
    ],
    [
     "Bandwidth saturation",
     "A link running near full for long periods."
    ],
    [
     "MTU",
     "Largest packet size a link carries without fragmentation."
    ],
    [
     "Path MTU problem",
     "Large packets stall while small pings still succeed."
    ],
    [
     "Bottleneck",
     "The slowest point that limits the whole path."
    ]
   ],
   "terminal": {
    "task": "In your own lab, send a large ping that must not be fragmented to test path MTU behaviour.",
    "command": "ping -f -l 1472 192.168.1.1",
    "expect": "On a standard 1500-byte Ethernet path, 1472 bytes of data plus headers fits exactly. A message that fragmentation is needed tells you the path MTU is smaller."
   },
   "quiz": [
    {
     "q": "Small pings work but large file transfers stall. A likely cause is:",
     "options": [
      "MTU mismatch with blocked fragmentation",
      "A missing cable map",
      "Correct NTP",
      "A short lease"
     ],
     "answer": 0,
     "why": "Large packets fail where small ones pass in MTU faults."
    },
    {
     "q": "A link at 98 percent all day is:",
     "options": [
      "Healthy headroom",
      "Bandwidth saturation needing capacity or traffic changes",
      "A DNS fault",
      "Normal for voice"
     ],
     "answer": 1,
     "why": "Sustained near-full links cause delay and drops."
    },
    {
     "q": "Voice breaks up during backups. Check:",
     "options": [
      "Rack diagrams",
      "Asset tags",
      "QoS marking and queues for voice",
      "PTR records"
     ],
     "answer": 2,
     "why": "Voice must be marked and prioritised over bulk traffic."
    },
    {
     "q": "The best first step for a slow network is:",
     "options": [
      "Replace all cables",
      "Disable monitoring",
      "Buy the biggest switch",
      "Measure counters and flows to find the bottleneck"
     ],
     "answer": 3,
     "why": "Evidence locates the true bottleneck."
    },
    {
     "q": "Baselines help performance work by:",
     "options": [
      "Showing whether today is abnormal or growth is the cause",
      "Assigning addresses",
      "Encrypting traffic",
      "Replacing QoS"
     ],
     "answer": 0,
     "why": "History separates incidents from capacity growth."
    }
   ]
  },
  {
   "id": "a10-7",
   "title": "Tools Mastery: Ping to Wireshark, Safely in Your Own Lab",
   "topics": [
    "ping, traceroute, nslookup and dig",
    "ipconfig/ifconfig, netstat/ss, arp and route",
    "Wireshark display filters",
    "Nmap in your own lab only",
    "Cable tester and Wi-Fi analyser"
   ],
   "concept": [
    "Each tool answers a different question. Ping tests reachability and delay, traceroute, tracert on Windows, shows each hop toward a destination and where delay or loss begins. Nslookup and dig interrogate DNS, ipconfig on Windows or ifconfig and ip on Linux show interface settings, netstat or ss list connections and listening ports, arp shows the IP-to-MAC table, and route displays the routing table including the default gateway. Learn what healthy output looks like in your own lab so faults stand out.",
    "Wireshark captures packets and display filters such as dns, tcp.port == 443 or ip.addr == 192.168.1.10 narrow the view to the conversation you need. Nmap discovers hosts and open ports, but scanning can alarm or disrupt others, so use it only on your own lab or with written permission. A cable tester proves pairs, continuity and length, and a Wi-Fi analyser shows channels, signal strength and interference for better access point placement. Tools plus the 7-step method, and a clear final report, complete Part A."
   ],
   "facts": [
    [
     "ping / traceroute",
     "Reachability and delay; hop-by-hop path to a destination."
    ],
    [
     "nslookup / dig",
     "Query DNS records directly to test resolution."
    ],
    [
     "netstat / ss, arp, route",
     "Connections, IP-to-MAC table and routing table."
    ],
    [
     "Wireshark filter",
     "Display filter such as dns or tcp.port == 443."
    ],
    [
     "Nmap",
     "Host and port discovery, own lab or permission only."
    ]
   ],
   "terminal": {
    "task": "In your own lab, trace the path to your gateway and then inspect your routing table.",
    "command": "tracert 192.168.1.1",
    "expect": "The gateway should be the first and only hop. Running route print then shows the default route pointing at that gateway. On Linux the equivalents are traceroute and ip route."
   },
   "quiz": [
    {
     "q": "Which tool shows each hop toward a destination?",
     "options": [
      "arp",
      "traceroute",
      "ipconfig",
      "cable tester"
     ],
     "answer": 1,
     "why": "Traceroute reveals the path and where problems begin."
    },
    {
     "q": "To check DNS answers directly, use:",
     "options": [
      "A Wi-Fi analyser",
      "route print",
      "nslookup or dig",
      "netstat"
     ],
     "answer": 2,
     "why": "These tools query DNS servers and record types."
    },
    {
     "q": "A Wireshark filter for secure web traffic is:",
     "options": [
      "arp",
      "icmp only",
      "dns",
      "tcp.port == 443"
     ],
     "answer": 3,
     "why": "Port 443 is HTTPS."
    },
    {
     "q": "Nmap may be used:",
     "options": [
      "Only in your own lab or with written permission",
      "On public Wi-Fi",
      "Without telling the owner",
      "On any network to practise"
     ],
     "answer": 0,
     "why": "Scanning without permission can disrupt and may be unlawful."
    },
    {
     "q": "A cable tester proves:",
     "options": [
      "DNS health",
      "Pair continuity, wiring and length",
      "SLA compliance",
      "QoS marking"
     ],
     "answer": 1,
     "why": "It verifies the physical cable itself."
    }
   ]
  }
 ]
});if(typeof module!=='undefined'&&module.exports)module.exports=r.PARTA_MODULES;})(typeof window!=='undefined'?window:globalThis);
