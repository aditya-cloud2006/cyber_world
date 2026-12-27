(function(r){'use strict';r.PARTA_MODULES=r.PARTA_MODULES||[];r.PARTA_MODULES.push({
 "id": "a1",
 "num": 1,
 "title": "Network Foundations",
 "desc": "What a network is, its types and shapes, how data travels, how speed is measured, and the standards that let every device understand each other.",
 "lessons": [
  {
   "id": "a1-1",
   "title": "What Is a Network? Why Computers Talk",
   "topics": [
    "What is a network",
    "Why computers communicate",
    "Sender and receiver",
    "Message",
    "Transmission medium",
    "Protocol",
    "Sharing files, printers and the Internet"
   ],
   "concept": [
    "A network is two or more devices connected so they can share data and resources. Computers communicate to share files, printers, storage and Internet access, and to work together on the same information. Without networks, every computer would stand alone, and moving data would mean carrying it by hand on a pen drive.",
    "Every communication needs five parts: a sender, a receiver, a message, a transmission medium such as a cable or radio waves, and a protocol, which is an agreed set of rules. For example, when your laptop prints a page, the laptop sends, the printer receives, the cable or Wi-Fi carries, and protocols organise the exchange."
   ],
   "facts": [
    [
     "Network",
     "Two or more connected devices that can share data and resources."
    ],
    [
     "Sender",
     "The device that creates and sends the message."
    ],
    [
     "Receiver",
     "The device that accepts and uses the message."
    ],
    [
     "Transmission medium",
     "The path data travels on, such as copper cable, fibre or radio waves."
    ],
    [
     "Protocol",
     "An agreed set of rules that controls how devices communicate."
    ]
   ],
   "terminal": {
    "task": "Find the name your computer uses on the network.",
    "command": "hostname",
    "expect": "One name is printed. That is how other devices and people identify this computer."
   },
   "quiz": [
    {
     "q": "What is a network?",
     "options": [
      "One computer with many programs",
      "A type of printer cable",
      "Two or more devices connected to share data and resources",
      "A folder on the desktop"
     ],
     "answer": 2,
     "why": "A network connects devices so they can share data and resources."
    },
    {
     "q": "Which part of communication is the path data travels on?",
     "options": [
      "Transmission medium",
      "Protocol",
      "Sender",
      "Receiver"
     ],
     "answer": 0,
     "why": "The medium, such as cable or radio waves, carries the data."
    },
    {
     "q": "What is a protocol?",
     "options": [
      "A broken cable",
      "A computer name",
      "A type of screen",
      "An agreed set of communication rules"
     ],
     "answer": 3,
     "why": "Protocols are the shared rules devices follow to understand each other."
    },
    {
     "q": "A school shares one printer with thirty computers. This is an example of:",
     "options": [
      "Working alone",
      "Resource sharing on a network",
      "Deleting files",
      "Charging batteries"
     ],
     "answer": 1,
     "why": "Sharing one printer is a classic reason to build a network."
    },
    {
     "q": "In a laptop sending a page to a printer, the printer is the:",
     "options": [
      "Receiver",
      "Medium",
      "Protocol",
      "Sender"
     ],
     "answer": 0,
     "why": "The printer receives and uses the message, so it is the receiver."
    }
   ]
  },
  {
   "id": "a1-2",
   "title": "Network Types by Size: PAN to WAN",
   "topics": [
    "PAN (Personal Area Network)",
    "LAN (Local Area Network)",
    "WLAN (Wireless LAN)",
    "CAN (Campus Area Network)",
    "MAN (Metropolitan Area Network)",
    "WAN (Wide Area Network)",
    "SAN (Storage Area Network)"
   ],
   "concept": [
    "Networks are named by the area they cover. A PAN connects personal devices around one person, a LAN covers a room or building, and a WLAN is a LAN using Wi-Fi. A CAN joins buildings on a campus, a MAN covers a city, and a WAN connects places across countries. A SAN is a special fast network only for storage.",
    "For example, your phone linked to Bluetooth earbuds is a PAN, your home Wi-Fi is a WLAN inside a LAN, a university joining its blocks uses a CAN, a city provider network is a MAN, and the Internet is the largest WAN. A data centre uses a SAN so servers reach storage very quickly."
   ],
   "facts": [
    [
     "PAN",
     "Personal Area Network: devices around one person, often Bluetooth."
    ],
    [
     "LAN / WLAN",
     "Local Area Network in a building; a WLAN uses wireless instead of cables."
    ],
    [
     "CAN / MAN",
     "Campus Area Network joins campus buildings; Metropolitan Area Network covers a city."
    ],
    [
     "WAN",
     "Wide Area Network across cities or countries; the Internet is the biggest WAN."
    ],
    [
     "SAN",
     "Storage Area Network: a dedicated high-speed network connecting servers to storage."
    ]
   ],
   "terminal": {
    "task": "See the network settings of this computer, including its IP address.",
    "command": "ipconfig",
    "expect": "Look for the IPv4 address. It shows this computer belongs to a local network (LAN)."
   },
   "quiz": [
    {
     "q": "Bluetooth earbuds connected to your phone form which network?",
     "options": [
      "WAN",
      "MAN",
      "SAN",
      "PAN"
     ],
     "answer": 3,
     "why": "Devices around one person form a Personal Area Network."
    },
    {
     "q": "A network covering one office building is a:",
     "options": [
      "WAN",
      "LAN",
      "PAN",
      "MAN"
     ],
     "answer": 1,
     "why": "A Local Area Network covers a room or building."
    },
    {
     "q": "What makes a WLAN different from a LAN?",
     "options": [
      "It covers a whole country",
      "It is only for storage",
      "It uses wireless connections",
      "It has no devices"
     ],
     "answer": 2,
     "why": "The W means wireless, usually Wi-Fi."
    },
    {
     "q": "Which network connects cities and countries?",
     "options": [
      "CAN",
      "WAN",
      "PAN",
      "LAN"
     ],
     "answer": 1,
     "why": "A Wide Area Network spans large distances."
    },
    {
     "q": "A SAN is built mainly to connect servers to:",
     "options": [
      "Printers",
      "Earbuds",
      "Projectors",
      "Storage"
     ],
     "answer": 3,
     "why": "A Storage Area Network gives servers fast access to storage."
    }
   ]
  },
  {
   "id": "a1-3",
   "title": "Internet, Intranet, Extranet and VPN",
   "topics": [
    "Internet",
    "Intranet",
    "Extranet",
    "VPN (Virtual Private Network)",
    "Public versus private access",
    "Secure remote access"
   ],
   "concept": [
    "The Internet is the public worldwide network that anyone can join through a provider. An intranet is a private network inside one organisation, using Internet-style technology for internal pages and files. An extranet safely opens part of that private network to trusted outsiders, such as partners or suppliers, while keeping the rest closed.",
    "A VPN creates an encrypted tunnel across a public network, so a remote user works as if safely inside the office. For example, a student uses the Internet for videos, opens the college intranet for notices, a supplier checks orders on an extranet, and a teacher at home joins school systems through a VPN."
   ],
   "facts": [
    [
     "Internet",
     "The public global network connecting networks all over the world."
    ],
    [
     "Intranet",
     "A private internal network for people inside one organisation."
    ],
    [
     "Extranet",
     "A controlled part of a private network opened to trusted outsiders."
    ],
    [
     "VPN",
     "Virtual Private Network: an encrypted tunnel over a public network."
    ],
    [
     "Encryption",
     "Scrambling data so only the intended receiver can read it."
    ]
   ],
   "terminal": {
    "task": "Ask the network to find the address of a Cyber World server by name.",
    "command": "nslookup cyberworld.local",
    "expect": "A name and an IP address appear together, showing how names are translated for the network."
   },
   "quiz": [
    {
     "q": "Which network is public and worldwide?",
     "options": [
      "Internet",
      "Intranet",
      "Extranet",
      "PAN"
     ],
     "answer": 0,
     "why": "The Internet is the public network of networks."
    },
    {
     "q": "A company notice board only staff can open is part of an:",
     "options": [
      "Internet cafe",
      "Extranet for suppliers",
      "Intranet",
      "WAN cable"
     ],
     "answer": 2,
     "why": "Internal-only services live on the intranet."
    },
    {
     "q": "An extranet is best described as:",
     "options": [
      "No network at all",
      "A faster cable",
      "A public gaming server",
      "A private network section opened to trusted outsiders"
     ],
     "answer": 3,
     "why": "Extranets give partners controlled access to selected resources."
    },
    {
     "q": "What does a VPN mainly provide?",
     "options": [
      "A bigger screen",
      "An encrypted tunnel over a public network",
      "Free electricity",
      "A new printer"
     ],
     "answer": 1,
     "why": "A VPN protects traffic inside an encrypted tunnel."
    },
    {
     "q": "A teacher at home securely opens school files as if at school. She is most likely using:",
     "options": [
      "A bus topology",
      "A hub",
      "A VPN",
      "Bluetooth only"
     ],
     "answer": 2,
     "why": "VPNs give secure remote access to a private network."
    }
   ]
  },
  {
   "id": "a1-4",
   "title": "Topologies: The Shape of a Network",
   "topics": [
    "Bus topology",
    "Star topology",
    "Ring topology",
    "Mesh topology (full and partial)",
    "Hybrid topology",
    "Point-to-point topology",
    "Single point of failure"
   ],
   "concept": [
    "Topology is the shape in which devices are connected. In a bus, all devices share one main cable. In a star, every device connects to a central switch. In a ring, devices form a loop. In a mesh, devices have many paths between them. A hybrid mixes shapes, and point-to-point links exactly two devices.",
    "For example, most homes and offices use a star: if one cable breaks, only that device stops, but if the central switch fails, everyone stops. The Internet backbone uses mesh links, so traffic can take another path when one link fails. Old bus and ring networks are now mostly history lessons."
   ],
   "facts": [
    [
     "Bus topology",
     "All devices share one main cable; a break can stop the network."
    ],
    [
     "Star topology",
     "Every device connects to a central device, usually a switch."
    ],
    [
     "Ring topology",
     "Devices connect in a closed loop, passing data around."
    ],
    [
     "Mesh topology",
     "Devices have multiple paths, so one failed link can be bypassed."
    ],
    [
     "Hybrid / point-to-point",
     "Hybrid mixes topologies; point-to-point directly links two devices."
    ]
   ],
   "terminal": {
    "task": "Test whether the central home router answers, as in a star network.",
    "command": "ping 192.168.1.1",
    "expect": "Replies with times in milliseconds show the centre of your star is reachable."
   },
   "quiz": [
    {
     "q": "In a star topology, devices connect to:",
     "options": [
      "A central device such as a switch",
      "One shared cable only",
      "Nothing",
      "Only the printer"
     ],
     "answer": 0,
     "why": "The centre of the star connects every device."
    },
    {
     "q": "Which topology gives many alternative paths?",
     "options": [
      "Mesh",
      "Bus",
      "Ring",
      "Point-to-point"
     ],
     "answer": 0,
     "why": "Mesh links let traffic reroute around failures."
    },
    {
     "q": "A direct cable between exactly two computers is:",
     "options": [
      "Hybrid",
      "Bus",
      "Point-to-point",
      "Ring"
     ],
     "answer": 2,
     "why": "Point-to-point means one link joining two devices."
    },
    {
     "q": "In a star network, if the central switch fails:",
     "options": [
      "Nothing changes",
      "All connected devices lose network access",
      "Only one cable fails",
      "Speed doubles"
     ],
     "answer": 1,
     "why": "The centre is a single point of failure for the star."
    },
    {
     "q": "A network mixing star and mesh sections is a:",
     "options": [
      "Ring",
      "PAN",
      "Protocol",
      "Hybrid topology"
     ],
     "answer": 3,
     "why": "Hybrid means two or more topologies combined."
    }
   ]
  },
  {
   "id": "a1-5",
   "title": "Client-Server, Peer-to-Peer and Switching",
   "topics": [
    "Client-server model",
    "Peer-to-peer model",
    "Circuit switching",
    "Packet switching",
    "Message switching",
    "Store-and-forward"
   ],
   "concept": [
    "In client-server networking, powerful servers provide services and clients request them, which is easy to manage and secure. In peer-to-peer networking, equal computers share directly with each other, which is simple and cheap for small groups but harder to control. The Internet mostly uses client-server, while some file-sharing uses peer-to-peer.",
    "Switching describes how data crosses a network. Circuit switching reserves a dedicated path, like an old phone call. Packet switching splits data into small packets that travel independently and are rebuilt at the end; the Internet works this way. Message switching stores a whole message at each stop before forwarding it, causing delay."
   ],
   "facts": [
    [
     "Client",
     "A device or program that requests a service, such as a web browser."
    ],
    [
     "Server",
     "A device or program that provides services to many clients."
    ],
    [
     "Peer-to-peer",
     "Equal devices share resources directly without a central server."
    ],
    [
     "Circuit switching",
     "A dedicated path is reserved for the whole conversation."
    ],
    [
     "Packet / message switching",
     "Packet switching sends small independent packets; message switching stores and forwards whole messages."
    ]
   ],
   "terminal": {
    "task": "See the live connections this computer has open with servers.",
    "command": "netstat -an",
    "expect": "Lines marked ESTABLISHED show active client connections to servers."
   },
   "quiz": [
    {
     "q": "A browser requesting a web page is acting as a:",
     "options": [
      "Server",
      "Cable",
      "Client",
      "Switch"
     ],
     "answer": 2,
     "why": "The browser requests a service, so it is the client."
    },
    {
     "q": "In peer-to-peer networking, computers are:",
     "options": [
      "Equal and share directly",
      "All controlled by one server",
      "Never connected",
      "Only printers"
     ],
     "answer": 0,
     "why": "Peers share with each other without a central server."
    },
    {
     "q": "The Internet mainly moves data using:",
     "options": [
      "Circuit switching",
      "Message switching",
      "No switching",
      "Packet switching"
     ],
     "answer": 3,
     "why": "Data is split into packets that travel and are reassembled."
    },
    {
     "q": "An old telephone call reserving one path is an example of:",
     "options": [
      "Packet switching",
      "Circuit switching",
      "Peer-to-peer",
      "Broadcasting"
     ],
     "answer": 1,
     "why": "Circuit switching reserves a dedicated path for the call."
    },
    {
     "q": "Message switching is slow mainly because each stop:",
     "options": [
      "Stores the whole message before forwarding it",
      "Deletes the message",
      "Uses Wi-Fi",
      "Needs a printer"
     ],
     "answer": 0,
     "why": "Store-and-forward of whole messages adds delay at every hop."
    }
   ]
  },
  {
   "id": "a1-6",
   "title": "Performance Words: Bandwidth to Ping",
   "topics": [
    "Bandwidth",
    "Throughput",
    "Latency",
    "Jitter",
    "Ping",
    "Units: Mbps, Gbps and milliseconds",
    "Why real speed is lower than advertised speed"
   ],
   "concept": [
    "Bandwidth is the maximum capacity of a link, measured in megabits or gigabits per second. Throughput is the real speed you actually get. Latency is delay, measured in milliseconds. Jitter is how much that delay keeps changing. Ping tests reachability and reports the round-trip time to another device and back again.",
    "For example, a 100 Mbps connection may give only 70 Mbps throughput when many people stream at once. A ping of 5 milliseconds to your router feels instant, while 200 milliseconds to a far server makes games feel laggy. High jitter makes voice calls break up even when bandwidth looks high."
   ],
   "facts": [
    [
     "Bandwidth",
     "Maximum data capacity of a link, for example 1 Gbps."
    ],
    [
     "Throughput",
     "Actual data transferred per second in real use."
    ],
    [
     "Latency",
     "Time delay for data to travel, measured in milliseconds."
    ],
    [
     "Jitter",
     "Variation in latency; high jitter harms voice and video calls."
    ],
    [
     "Ping",
     "A test that checks reachability and measures round-trip time."
    ]
   ],
   "terminal": {
    "task": "Measure the round-trip time to your router.",
    "command": "ping 192.168.1.1",
    "expect": "Look at time values in ms. Small, steady numbers mean low latency and low jitter."
   },
   "quiz": [
    {
     "q": "Bandwidth means:",
     "options": [
      "Real speed achieved",
      "Delay in milliseconds",
      "Number of devices",
      "Maximum capacity of a link"
     ],
     "answer": 3,
     "why": "Bandwidth is the link capacity, not the real achieved speed."
    },
    {
     "q": "Throughput is:",
     "options": [
      "The cable colour",
      "The actual data rate achieved",
      "The maximum possible rate",
      "A type of topology"
     ],
     "answer": 1,
     "why": "Throughput measures what really gets through."
    },
    {
     "q": "Latency is measured in:",
     "options": [
      "Gigabytes",
      "Metres",
      "Milliseconds",
      "Volts"
     ],
     "answer": 2,
     "why": "Latency is a time delay, usually in milliseconds."
    },
    {
     "q": "Voice calls breaking up because delay keeps changing points to high:",
     "options": [
      "Bandwidth",
      "Jitter",
      "Storage",
      "Voltage"
     ],
     "answer": 1,
     "why": "Jitter is variation in delay, which harms real-time calls."
    },
    {
     "q": "Ping tells you mainly:",
     "options": [
      "Printer ink level",
      "Your password",
      "Cable length",
      "Whether a device replies and how long it takes"
     ],
     "answer": 3,
     "why": "Ping checks reachability and round-trip time."
    }
   ]
  },
  {
   "id": "a1-7",
   "title": "Standards, RFCs and Map Your Home Network",
   "topics": [
    "IEEE",
    "IETF",
    "ISO",
    "TIA/EIA",
    "RFCs",
    "Interoperability",
    "Mission: map your home network"
   ],
   "concept": [
    "Standards let devices from different companies work together. IEEE defines technologies such as Ethernet and Wi-Fi. IETF develops Internet protocols. ISO publishes international standards, including the OSI model. TIA/EIA defines cabling standards. Internet standards are published as RFCs, numbered documents that anyone can read and follow when building products.",
    "For example, your phone, laptop and router from three brands join the same Wi-Fi because all follow IEEE 802.11, and they exchange Internet data using IETF protocols described in RFCs. Mission: draw your home network map, label the router, switch, access point and every device, and note how each one connects."
   ],
   "facts": [
    [
     "IEEE",
     "Defines Ethernet (802.3) and Wi-Fi (802.11) standards."
    ],
    [
     "IETF",
     "Internet Engineering Task Force: develops Internet protocols."
    ],
    [
     "ISO",
     "International Organization for Standardization; publishes the OSI model."
    ],
    [
     "TIA/EIA",
     "Defines structured cabling standards for buildings."
    ],
    [
     "RFC",
     "Request for Comments: a numbered document describing an Internet standard."
    ]
   ],
   "terminal": {
    "task": "Trace the path packets take toward the router, step by step.",
    "command": "tracert 192.168.1.1",
    "expect": "Each numbered line is a hop. This helps you map how devices connect."
   },
   "quiz": [
    {
     "q": "Wi-Fi and Ethernet standards come mainly from:",
     "options": [
      "IEEE",
      "ISO",
      "TIA/EIA",
      "A printer company"
     ],
     "answer": 0,
     "why": "IEEE 802.11 is Wi-Fi and IEEE 802.3 is Ethernet."
    },
    {
     "q": "Internet protocols are developed by the:",
     "options": [
      "IEEE only",
      "TIA",
      "IETF",
      "Local school"
     ],
     "answer": 2,
     "why": "The IETF develops and publishes Internet protocols."
    },
    {
     "q": "An RFC is:",
     "options": [
      "A type of cable",
      "A router brand",
      "A Wi-Fi password",
      "A numbered document describing an Internet standard"
     ],
     "answer": 3,
     "why": "RFCs document how Internet protocols must work."
    },
    {
     "q": "Cabling standards for buildings are defined by:",
     "options": [
      "ISO only",
      "TIA/EIA",
      "IETF",
      "Bluetooth group"
     ],
     "answer": 1,
     "why": "TIA/EIA publishes structured cabling standards."
    },
    {
     "q": "Standards matter most because they provide:",
     "options": [
      "Higher prices",
      "Heavier devices",
      "Interoperability between brands",
      "Secret passwords"
     ],
     "answer": 2,
     "why": "Shared standards let different brands work together."
    }
   ]
  }
 ]
},{
 "id": "a2",
 "num": 2,
 "title": "Network Devices — Know and Use Every Device",
 "desc": "Every common network device: what it is, its OSI layer and ports, how to connect and configure it, where it is used, and its common faults.",
 "lessons": [
  {
   "id": "a2-1",
   "title": "End Devices: The Users of the Network",
   "topics": [
    "PC and laptop",
    "Phone",
    "Server",
    "Printer",
    "NAS (Network Attached Storage)",
    "IP camera",
    "IoT devices",
    "For each device: OSI layer, ports, connecting, configuring, common faults"
   ],
   "concept": [
    "End devices are where data starts or finishes, working mainly at the top OSI layers through applications. PCs, laptops and phones are everyday clients. Servers provide services. Printers, NAS storage boxes, IP cameras and IoT devices such as smart bulbs also join the network, usually by Ethernet port or Wi-Fi, and need an IP address.",
    "For example, a home may have laptops on Wi-Fi, a printer and NAS on cables, and cameras watching the door. Common faults are wrong Wi-Fi password, no IP address, or a device left on the wrong network. Configuration is usually done in the device settings or its web page."
   ],
   "facts": [
    [
     "End device",
     "A device where data originates or is finally used."
    ],
    [
     "Server",
     "A powerful end device providing services to many clients."
    ],
    [
     "NAS",
     "Network Attached Storage: shared file storage on the network."
    ],
    [
     "IP camera",
     "A camera that sends video over the network using an IP address."
    ],
    [
     "IoT device",
     "An everyday object with network connectivity, such as a smart bulb."
    ]
   ],
   "terminal": {
    "task": "Check which network adapters this end device has.",
    "command": "Get-NetAdapter",
    "expect": "Adapter names with Status Up are connected and ready to send data."
   },
   "quiz": [
    {
     "q": "Which is an end device?",
     "options": [
      "Laptop",
      "Patch panel",
      "Crimping tool",
      "Cable tester"
     ],
     "answer": 0,
     "why": "A laptop is where data starts and is used."
    },
    {
     "q": "A NAS is used mainly for:",
     "options": [
      "Shared file storage on the network",
      "Printing",
      "Routing between cities",
      "Crimping cables"
     ],
     "answer": 0,
     "why": "NAS means Network Attached Storage."
    },
    {
     "q": "An IP camera sends its video using:",
     "options": [
      "Paper",
      "Bluetooth only",
      "An IP address over the network",
      "A printer"
     ],
     "answer": 2,
     "why": "IP cameras are network devices with IP addresses."
    },
    {
     "q": "A smart bulb controlled by an app is an example of:",
     "options": [
      "A server",
      "An IoT device",
      "A hub",
      "A patch panel"
     ],
     "answer": 1,
     "why": "Connected everyday objects are Internet of Things devices."
    },
    {
     "q": "A new printer cannot be found. A common first check is:",
     "options": [
      "The colour of the wall",
      "The keyboard layout",
      "Screen brightness",
      "Its IP address and network connection"
     ],
     "answer": 3,
     "why": "Most faults are connection or IP address problems."
    }
   ]
  },
  {
   "id": "a2-2",
   "title": "NIC, MAC Address, Speed and Duplex",
   "topics": [
    "NIC: wired and wireless",
    "MAC address",
    "Link speed",
    "Half duplex and full duplex",
    "Auto-negotiation",
    "Common faults: driver, cable, duplex mismatch"
   ],
   "concept": [
    "A Network Interface Card, or NIC, connects a device to the network. Wired NICs use an RJ45 Ethernet port; wireless NICs use Wi-Fi antennas. Every NIC has a unique MAC address burned in at the factory, used to deliver frames on the local network. The NIC works at OSI Layers 1 and 2.",
    "Two NICs agree link speed and duplex by auto-negotiation. Full duplex sends and receives at the same time; half duplex takes turns. For example, a gigabit laptop plugged into a gigabit switch negotiates 1 Gbps full duplex. If settings are forced wrongly, a duplex mismatch causes errors and very slow transfers."
   ],
   "facts": [
    [
     "NIC",
     "Network Interface Card: hardware connecting a device to the network."
    ],
    [
     "MAC address",
     "A unique 48-bit hardware address, for example 00:1A:2B:3C:4D:5E."
    ],
    [
     "Link speed",
     "How fast the connection runs, such as 100 Mbps or 1 Gbps."
    ],
    [
     "Full duplex",
     "Sending and receiving at the same time."
    ],
    [
     "Auto-negotiation",
     "Devices automatically agree the best speed and duplex."
    ]
   ],
   "terminal": {
    "task": "See the MAC address to IP address mappings your NIC has learned.",
    "command": "arp -a",
    "expect": "Each line pairs an IP address with a physical (MAC) address."
   },
   "quiz": [
    {
     "q": "What does a NIC do?",
     "options": [
      "Prints documents",
      "Stores backups",
      "Connects a device to the network",
      "Cools the room"
     ],
     "answer": 2,
     "why": "The NIC is the network connection hardware."
    },
    {
     "q": "A MAC address is:",
     "options": [
      "A unique hardware address of a NIC",
      "Chosen by the user daily",
      "The Wi-Fi name",
      "A website address"
     ],
     "answer": 0,
     "why": "MAC addresses are burned into the NIC at the factory."
    },
    {
     "q": "Full duplex means:",
     "options": [
      "Taking turns to talk",
      "Two cables are broken",
      "Half speed always",
      "Sending and receiving at the same time"
     ],
     "answer": 3,
     "why": "Full duplex allows simultaneous two-way traffic."
    },
    {
     "q": "Auto-negotiation lets devices agree on:",
     "options": [
      "Password",
      "Speed and duplex",
      "Room temperature",
      "File names"
     ],
     "answer": 1,
     "why": "Both ends negotiate the best speed and duplex settings."
    },
    {
     "q": "A duplex mismatch typically causes:",
     "options": [
      "Errors and slow transfers",
      "Faster downloads",
      "Better Wi-Fi",
      "More storage"
     ],
     "answer": 0,
     "why": "Mismatched duplex settings create collisions and errors."
    }
   ]
  },
  {
   "id": "a2-3",
   "title": "Repeater, Hub, Bridge and Switch",
   "topics": [
    "Repeater",
    "Hub: collisions and one collision domain",
    "Why hubs are obsolete",
    "Bridge",
    "Switch: unmanaged versus managed",
    "Layer 2 versus Layer 3 switch",
    "PoE (Power over Ethernet)",
    "Stacking",
    "Ports, connecting, configuring, common faults"
   ],
   "concept": [
    "A repeater strengthens a weakening signal. A hub repeats everything to all ports at Layer 1, so devices collide and share one collision domain; that is why hubs are obsolete. A bridge separated segments, and a modern switch at Layer 2 learns MAC addresses and sends each frame only to the correct port.",
    "Unmanaged switches work instantly with no settings; managed switches can be configured with VLANs and monitoring. Layer 3 switches also route between networks. PoE ports power cameras and access points through the cable, and stacking joins switches into one unit. Example: an office switch connects forty PCs without hub collisions."
   ],
   "facts": [
    [
     "Repeater",
     "Regenerates a signal so it can travel farther."
    ],
    [
     "Hub",
     "Layer 1 device sending everything to all ports; causes collisions."
    ],
    [
     "Collision domain",
     "A network area where simultaneous sends can collide."
    ],
    [
     "Switch",
     "Layer 2 device forwarding frames by MAC address to the right port."
    ],
    [
     "PoE / stacking",
     "PoE sends power over Ethernet; stacking manages several switches as one."
    ]
   ],
   "terminal": {
    "task": "Ping the router through the switch to prove frames are forwarded correctly.",
    "command": "ping 192.168.1.1",
    "expect": "Successful replies with no loss show the switch path is working."
   },
   "quiz": [
    {
     "q": "Why are hubs obsolete?",
     "options": [
      "They are too fast",
      "They use fibre",
      "They need no power",
      "Everything goes to all ports, causing collisions"
     ],
     "answer": 3,
     "why": "Hubs create one big collision domain and waste bandwidth."
    },
    {
     "q": "A switch forwards frames using:",
     "options": [
      "IP addresses only",
      "MAC addresses",
      "Passwords",
      "Room numbers"
     ],
     "answer": 1,
     "why": "Layer 2 switches learn and use MAC addresses."
    },
    {
     "q": "An unmanaged switch:",
     "options": [
      "Needs daily programming",
      "Routes to the Internet",
      "Works with no configuration",
      "Powers the building"
     ],
     "answer": 2,
     "why": "Unmanaged switches are plug-and-play with no settings."
    },
    {
     "q": "PoE allows a switch to:",
     "options": [
      "Print faster",
      "Send power and data over one Ethernet cable",
      "Replace Wi-Fi",
      "Store files"
     ],
     "answer": 1,
     "why": "Power over Ethernet powers devices like cameras and access points."
    },
    {
     "q": "A Layer 3 switch can also:",
     "options": [
      "Crimp cables",
      "Act as a monitor",
      "Replace a UPS",
      "Route between networks"
     ],
     "answer": 3,
     "why": "Layer 3 switches combine switching with routing."
    }
   ]
  },
  {
   "id": "a2-4",
   "title": "Router, Modem, Gateway and ONT",
   "topics": [
    "Router: home versus enterprise",
    "Modem versus router versus gateway",
    "ONT/ONU for fibre (FTTH)",
    "WAN and LAN ports",
    "Connecting and configuring",
    "Common faults: wrong port, no Internet light"
   ],
   "concept": [
    "A router at Layer 3 connects different networks and chooses paths for packets, usually between your LAN and the Internet. A modem converts the provider signal, for example over cable or phone line, into Ethernet. A gateway is the device your computer sends outside traffic to, and home boxes often combine modem, router, switch and Wi-Fi.",
    "On fibre connections, an ONT or ONU converts light signals from the FTTH fibre into Ethernet for your router. For example, fibre enters the ONT, a cable joins ONT to the router WAN port, and PCs use LAN ports or Wi-Fi. Enterprise routers add more ports, speed and advanced configuration. A common fault is plugging into a LAN port instead of WAN."
   ],
   "facts": [
    [
     "Router",
     "Layer 3 device connecting networks and forwarding packets by IP address."
    ],
    [
     "Modem",
     "Converts the provider line signal into a form the router can use."
    ],
    [
     "Gateway",
     "The exit device a computer uses to reach other networks."
    ],
    [
     "ONT / ONU",
     "Optical Network Terminal: converts FTTH fibre light to Ethernet."
    ],
    [
     "WAN / LAN ports",
     "WAN faces the provider; LAN ports face local devices."
    ]
   ],
   "terminal": {
    "task": "Find your default gateway address in the network settings.",
    "command": "ipconfig",
    "expect": "The Default Gateway line shows the router address, often 192.168.1.1."
   },
   "quiz": [
    {
     "q": "A router mainly connects:",
     "options": [
      "Different networks, such as LAN and Internet",
      "Two printers",
      "A keyboard and mouse",
      "Cables to a wall"
     ],
     "answer": 0,
     "why": "Routers forward packets between networks."
    },
    {
     "q": "An ONT is needed when your connection arrives by:",
     "options": [
      "Bluetooth",
      "Paper mail",
      "Fibre (FTTH)",
      "Satellite dish only"
     ],
     "answer": 2,
     "why": "The ONT converts fibre light signals to Ethernet."
    },
    {
     "q": "Your computer sends Internet traffic first to its:",
     "options": [
      "Printer",
      "NAS",
      "Monitor",
      "Default gateway"
     ],
     "answer": 3,
     "why": "The gateway, usually the router, is the exit point."
    },
    {
     "q": "The provider cable should plug into the router port labelled:",
     "options": [
      "LAN",
      "WAN",
      "USB only",
      "Power"
     ],
     "answer": 1,
     "why": "WAN faces the provider; LAN faces local devices."
    },
    {
     "q": "A home gateway box often combines:",
     "options": [
      "Only a printer",
      "A camera and bulb",
      "Modem, router, switch and Wi-Fi",
      "Nothing"
     ],
     "answer": 2,
     "why": "Home boxes combine several devices in one unit."
    }
   ]
  },
  {
   "id": "a2-5",
   "title": "Wireless Devices: AP, Controller and Mesh",
   "topics": [
    "Access point (AP)",
    "Wireless controller",
    "Repeater / extender",
    "Mesh system",
    "SSID and placement",
    "Connecting, configuring, common faults: dead zones, interference"
   ],
   "concept": [
    "An access point connects Wi-Fi devices to the wired network; it is not a router by itself. A wireless controller manages many access points together in schools and offices. A repeater or extender rebroadcasts Wi-Fi to cover farther rooms but can halve speed. A mesh system uses several cooperating nodes for smooth whole-home coverage.",
    "For example, a school installs ceiling access points on PoE cables, all managed by one controller with the same SSID, so students roam without reconnecting. At home, two mesh nodes cover both floors. Common faults are dead zones from thick walls, interference from neighbours, and placing the AP inside a closed cabinet."
   ],
   "facts": [
    [
     "Access point",
     "Bridges wireless devices onto the wired network."
    ],
    [
     "Wireless controller",
     "Centrally manages many access points and their settings."
    ],
    [
     "Extender / repeater",
     "Rebroadcasts Wi-Fi farther, often with reduced speed."
    ],
    [
     "Mesh system",
     "Multiple cooperating nodes giving one seamless Wi-Fi network."
    ],
    [
     "SSID",
     "The Wi-Fi network name users see and join."
    ]
   ],
   "terminal": {
    "task": "Check that your wireless adapter is up and connected.",
    "command": "Get-NetAdapter",
    "expect": "The Wi-Fi adapter should show Status Up when joined to an access point."
   },
   "quiz": [
    {
     "q": "An access point mainly:",
     "options": [
      "Connects Wi-Fi devices to the wired network",
      "Routes between countries",
      "Prints pages",
      "Stores backups"
     ],
     "answer": 0,
     "why": "An AP bridges wireless clients onto the LAN."
    },
    {
     "q": "A wireless controller is used to:",
     "options": [
      "Manage many access points centrally",
      "Crimp cables",
      "Power cameras",
      "Replace the router always"
     ],
     "answer": 0,
     "why": "Controllers configure and monitor fleets of APs."
    },
    {
     "q": "A Wi-Fi extender often has the drawback of:",
     "options": [
      "Doubling speed",
      "No signal",
      "Reduced speed",
      "Needing fibre"
     ],
     "answer": 2,
     "why": "Rebroadcasting on the same channel cuts throughput."
    },
    {
     "q": "Mesh systems are popular at home because they:",
     "options": [
      "Use one weak node",
      "Give seamless coverage with several nodes",
      "Need no power",
      "Block all phones"
     ],
     "answer": 1,
     "why": "Mesh nodes cooperate as one network across the home."
    },
    {
     "q": "The name you tap to join Wi-Fi is the:",
     "options": [
      "MAC address",
      "Gateway",
      "ONT",
      "SSID"
     ],
     "answer": 3,
     "why": "SSID is the broadcast network name."
    }
   ]
  },
  {
   "id": "a2-6",
   "title": "Security and Delivery Devices",
   "topics": [
    "Firewall",
    "UTM / NGFW",
    "IDS versus IPS",
    "WAF (Web Application Firewall)",
    "Load balancer",
    "Proxy server",
    "CDN edge node",
    "Where each is used and common faults"
   ],
   "concept": [
    "Security devices guard the network. A firewall allows or blocks traffic by rules. A UTM or next-generation firewall adds antivirus, filtering and application control. An IDS detects and alerts on attacks, while an IPS also blocks them inline. A WAF protects web applications from attacks aimed at websites and their data.",
    "Delivery devices make services fast and reliable. A load balancer shares requests across several servers so none is overloaded. A proxy makes requests on behalf of clients, adding caching and control. A CDN edge node stores content near users worldwide. Example: a busy exam portal uses a WAF, load balancer and CDN together."
   ],
   "facts": [
    [
     "Firewall",
     "Filters traffic by rules, allowing good traffic and blocking bad."
    ],
    [
     "UTM / NGFW",
     "Unified or next-generation firewall with many security features in one box."
    ],
    [
     "IDS / IPS",
     "IDS detects and alerts; IPS also blocks attacks inline."
    ],
    [
     "Load balancer",
     "Distributes requests across servers for speed and reliability."
    ],
    [
     "Proxy / CDN edge",
     "A proxy requests for clients; a CDN edge node serves content near users."
    ]
   ],
   "terminal": {
    "task": "List open connections to see which services your computer is talking to.",
    "command": "netstat -an",
    "expect": "ESTABLISHED lines show live sessions that a firewall would inspect."
   },
   "quiz": [
    {
     "q": "A firewall mainly:",
     "options": [
      "Speeds up printing",
      "Stores photos",
      "Allows or blocks traffic by rules",
      "Connects earbuds"
     ],
     "answer": 2,
     "why": "Firewalls enforce allow and block rules on traffic."
    },
    {
     "q": "The difference between IDS and IPS is that IPS:",
     "options": [
      "Also blocks attacks inline",
      "Only alerts",
      "Needs no network",
      "Is a cable"
     ],
     "answer": 0,
     "why": "IPS sits inline and can stop attacks, IDS only detects."
    },
    {
     "q": "A WAF protects mainly:",
     "options": [
      "Power supply",
      "Office chairs",
      "Bluetooth devices",
      "Web applications and websites"
     ],
     "answer": 3,
     "why": "Web Application Firewalls guard websites from web attacks."
    },
    {
     "q": "A load balancer helps by:",
     "options": [
      "Blocking all users",
      "Sharing requests across several servers",
      "Crimping cables",
      "Naming devices"
     ],
     "answer": 1,
     "why": "Balancing load prevents one server being overloaded."
    },
    {
     "q": "A CDN edge node improves speed by:",
     "options": [
      "Serving content from near the user",
      "Deleting content",
      "Slowing the server",
      "Using paper copies"
     ],
     "answer": 0,
     "why": "Nearby copies mean shorter travel time for data."
    }
   ]
  },
  {
   "id": "a2-7",
   "title": "Infrastructure, Tools and the Green-Lights Mission",
   "topics": [
    "Patch panel and keystone jack",
    "Rack / cabinet",
    "UPS and PDU",
    "Cable management",
    "Crimping tool and punch-down tool",
    "Cable tester and tone generator",
    "OTDR (concept)",
    "Mission: PC to switch to router to Internet, all link lights green"
   ],
   "concept": [
    "Infrastructure keeps networks neat and powered. Cables from wall keystone jacks end at a patch panel, then short patch cords connect to switches inside a rack or cabinet. A UPS gives battery backup during power cuts, and a PDU distributes power to rack devices. Good cable management prevents damage and makes faults easy to find.",
    "Tools build and test the network: a crimping tool fits RJ45 plugs, a punch-down tool seats wires into jacks and patch panels, a cable tester checks wiring, a tone generator traces one cable in a bundle, and an OTDR locates faults in fibre. Mission: connect PC to switch to router to Internet until every link light is green."
   ],
   "facts": [
    [
     "Patch panel",
     "A panel where building cables terminate for neat patching to switches."
    ],
    [
     "Keystone jack",
     "The socket module fitted in a wall plate for an Ethernet outlet."
    ],
    [
     "UPS / PDU",
     "UPS gives battery backup; a PDU distributes power in the rack."
    ],
    [
     "Crimping / punch-down tool",
     "Crimping fits plugs; punch-down seats wires into jacks and panels."
    ],
    [
     "Cable tester / OTDR",
     "A tester checks copper wiring; an OTDR finds faults in fibre."
    ]
   ],
   "terminal": {
    "task": "After connecting PC, switch and router, prove the full path works.",
    "command": "tracert 192.168.1.1",
    "expect": "The router appears as a hop with reply times, confirming green-light connectivity end to end."
   },
   "quiz": [
    {
     "q": "Building cables usually terminate neatly at a:",
     "options": [
      "Printer",
      "Phone",
      "UPS",
      "Patch panel"
     ],
     "answer": 3,
     "why": "Patch panels organise building cabling for connection to switches."
    },
    {
     "q": "A UPS protects network devices from:",
     "options": [
      "Wrong passwords",
      "Power cuts",
      "Slow Wi-Fi names",
      "Dust only"
     ],
     "answer": 1,
     "why": "Battery backup keeps devices running through outages."
    },
    {
     "q": "Which tool fits an RJ45 plug onto a cable?",
     "options": [
      "Tone generator",
      "OTDR",
      "Crimping tool",
      "Punch-down tool"
     ],
     "answer": 2,
     "why": "Crimping presses the plug contacts onto the wires."
    },
    {
     "q": "A tone generator is used to:",
     "options": [
      "Play music",
      "Trace and identify one cable in a bundle",
      "Test fibre faults",
      "Power a camera"
     ],
     "answer": 1,
     "why": "It sends a tone you follow with a probe to find the cable."
    },
    {
     "q": "An OTDR is used to find faults in:",
     "options": [
      "Copper plugs",
      "Wi-Fi passwords",
      "Batteries",
      "Fibre optic cable"
     ],
     "answer": 3,
     "why": "OTDRs send light pulses to locate fibre breaks and loss."
    }
   ]
  }
 ]
});if(typeof module!=='undefined'&&module.exports)module.exports=r.PARTA_MODULES;})(typeof window!=='undefined'?window:globalThis);
