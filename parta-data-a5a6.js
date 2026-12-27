(function(r){'use strict';r.PARTA_MODULES=r.PARTA_MODULES||[];r.PARTA_MODULES.push(
{
 "id": "a5",
 "num": 5,
 "title": "IP Addressing and Subnetting",
 "desc": "IPv4 and IPv6 addresses, CIDR, subnetting, VLSM, ARP, ICMP and IP planning.",
 "lessons": [
  {
   "id": "a5-1",
   "title": "IPv4 Addresses and Classes A to E",
   "topics": [
    "IPv4 structure: 32 bits and four octets",
    "Binary and dotted decimal",
    "Classes A, B and C",
    "Class D multicast and Class E experimental",
    "Network part and host part"
   ],
   "concept": [
    "An IPv4 address is a 32-bit number written as four octets in dotted decimal, for example 192.168.1.10. Each octet holds 8 bits, so each number runs from 0 to 255. Routers read the address in binary, but humans use decimal because it is far easier to read, type and remember correctly.",
    "Old classful addressing split addresses by the first octet. Class A is 1 to 126 with a default /8 mask, Class B is 128 to 191 with /16, and Class C is 192 to 223 with /24. Class D, 224 to 239, is multicast, and Class E, 240 to 255, is experimental."
   ],
   "facts": [
    [
     "IPv4 address",
     "A 32-bit logical address written as four decimal octets, such as 10.0.0.5."
    ],
    [
     "Octet",
     "One group of 8 bits in an IPv4 address, with a value from 0 to 255."
    ],
    [
     "Class A",
     "First octet 1-126, default mask /8, used for very large networks."
    ],
    [
     "Class D",
     "First octet 224-239, reserved for multicast group traffic."
    ],
    [
     "Class E",
     "First octet 240-255, reserved for experimental use, not normal hosts."
    ]
   ],
   "terminal": {
    "task": "Show the IPv4 address, mask and gateway of this computer.",
    "command": "ipconfig",
    "expect": "An IPv4 Address line, a Subnet Mask line and a Default Gateway line are shown for the active adapter."
   },
   "quiz": [
    {
     "q": "How many bits are in an IPv4 address?",
     "options": [
      "32 bits",
      "16 bits",
      "64 bits",
      "128 bits"
     ],
     "answer": 0,
     "why": "IPv4 uses 32 bits, split into four 8-bit octets."
    },
    {
     "q": "What is the largest value one octet can hold?",
     "options": [
      "100",
      "254",
      "255",
      "256"
     ],
     "answer": 2,
     "why": "Eight bits give values from 0 to 255."
    },
    {
     "q": "An address starting with 172 belongs to which class?",
     "options": [
      "Class A",
      "Class B",
      "Class C",
      "Class D"
     ],
     "answer": 1,
     "why": "Class B covers first octets 128 to 191, so 172 is Class B."
    },
    {
     "q": "Which class is used for multicast?",
     "options": [
      "Class B",
      "Class C",
      "Class E",
      "Class D"
     ],
     "answer": 3,
     "why": "Class D, 224 to 239, identifies multicast groups."
    },
    {
     "q": "What is the default mask of a Class C network?",
     "options": [
      "/8",
      "/16",
      "/24",
      "/30"
     ],
     "answer": 2,
     "why": "Class C uses the first three octets for the network, so the default mask is /24."
    }
   ]
  },
  {
   "id": "a5-2",
   "title": "Private, Public and Special IPv4 Ranges",
   "topics": [
    "Private ranges 10/8, 172.16/12 and 192.168/16",
    "Public addresses and NAT",
    "Loopback 127.0.0.0/8",
    "APIPA link-local 169.254.0.0/16",
    "Reserved and special addresses"
   ],
   "concept": [
    "Private addresses work inside a home, school or office and are not routed on the public Internet. The private ranges are 10.0.0.0/8, 172.16.0.0/12 meaning 172.16 to 172.31, and 192.168.0.0/16. A router uses NAT to translate many private addresses into one public address for Internet access.",
    "Some addresses have special jobs. The 127.0.0.0/8 range is loopback, so 127.0.0.1 always means this computer itself. If DHCP fails, Windows may self-assign an APIPA address from 169.254.0.0/16, which reaches only the local link. Seeing APIPA usually means the DHCP server or cable path has a problem."
   ],
   "facts": [
    [
     "Private address",
     "An address for internal networks only, from 10/8, 172.16/12 or 192.168/16."
    ],
    [
     "Public address",
     "A globally routable address assigned for use on the Internet."
    ],
    [
     "Loopback",
     "127.0.0.1, an address a computer uses to talk to itself for testing."
    ],
    [
     "APIPA",
     "Automatic Private IP Addressing from 169.254.0.0/16 when DHCP fails."
    ],
    [
     "NAT",
     "Network Address Translation, which maps private addresses to a public address."
    ]
   ],
   "terminal": {
    "task": "Test the TCP/IP stack on this computer using loopback.",
    "command": "ping 127.0.0.1",
    "expect": "Four replies from 127.0.0.1 with very low time, usually under 1 ms."
   },
   "quiz": [
    {
     "q": "Which address is private?",
     "options": [
      "172.20.5.4",
      "8.8.8.8",
      "203.0.113.9",
      "198.51.100.2"
     ],
     "answer": 0,
     "why": "172.16.0.0/12 covers 172.16 to 172.31, so 172.20.5.4 is private."
    },
    {
     "q": "A PC shows 169.254.10.5. What most likely happened?",
     "options": [
      "It got a public address",
      "The mask is /30",
      "It joined a multicast group",
      "DHCP failed and APIPA was used"
     ],
     "answer": 3,
     "why": "169.254.0.0/16 is APIPA, used when no DHCP address is received."
    },
    {
     "q": "What does pinging 127.0.0.1 test?",
     "options": [
      "The Internet",
      "The local TCP/IP stack",
      "The DNS server",
      "The default gateway"
     ],
     "answer": 1,
     "why": "Loopback traffic never leaves the computer, so it tests the local stack."
    },
    {
     "q": "Why can many homes all use 192.168.1.10 at the same time?",
     "options": [
      "It is private and NAT separates each home",
      "It is multicast",
      "It is loopback",
      "It is Class E"
     ],
     "answer": 0,
     "why": "Private ranges are reused inside separate networks and translated by NAT."
    },
    {
     "q": "Which range is NOT private?",
     "options": [
      "10.0.0.0/8",
      "172.16.0.0/12",
      "172.32.0.0/16",
      "192.168.0.0/16"
     ],
     "answer": 2,
     "why": "The private 172 range ends at 172.31, so 172.32 is outside it."
    }
   ]
  },
  {
   "id": "a5-3",
   "title": "Subnet Masks, CIDR and Usable Hosts",
   "topics": [
    "Subnet mask and prefix length",
    "CIDR notation",
    "Network address and broadcast address",
    "Usable host range",
    "Worked example: 192.168.1.130/26"
   ],
   "concept": [
    "A subnet mask separates the network part of an address from the host part. CIDR writes the mask as a prefix length, so /26 means the first 26 bits are network bits and 6 bits remain for hosts. The mask for /26 is 255.255.255.192, and the block size in the last octet is 256 minus 192, which is 64.",
    "Worked example: 192.168.1.130/26 falls in the block starting at 128, so the network address is 192.168.1.128 and the broadcast is 192.168.1.191. Usable hosts run from .129 to .190. Host bits are 6, so usable hosts equal 2 to the power 6 minus 2, which is 62."
   ],
   "facts": [
    [
     "CIDR",
     "Classless Inter-Domain Routing, writing a mask as a prefix such as /26."
    ],
    [
     "Network address",
     "The first address of a subnet, with all host bits zero; it names the subnet."
    ],
    [
     "Broadcast address",
     "The last address of a subnet, with all host bits one; it reaches all hosts."
    ],
    [
     "Usable hosts",
     "2 raised to the host bits, minus 2 for network and broadcast addresses."
    ],
    [
     "Block size",
     "256 minus the interesting mask octet; subnets start at multiples of it."
    ]
   ],
   "terminal": {
    "task": "Check the prefix length of this computer in PowerShell.",
    "command": "Get-NetIPAddress -AddressFamily IPv4",
    "expect": "The IPAddress and PrefixLength columns are shown, for example 192.168.1.10 with PrefixLength 24."
   },
   "quiz": [
    {
     "q": "What mask does /26 mean?",
     "options": [
      "255.255.255.0",
      "255.255.255.192",
      "255.255.255.128",
      "255.255.255.224"
     ],
     "answer": 1,
     "why": "/26 adds two bits to the last octet: 128 plus 64 equals 192."
    },
    {
     "q": "How many usable hosts does a /26 subnet have?",
     "options": [
      "30",
      "126",
      "64",
      "62"
     ],
     "answer": 3,
     "why": "Six host bits give 64 addresses minus network and broadcast, so 62."
    },
    {
     "q": "What is the network address of 192.168.1.130/26?",
     "options": [
      "192.168.1.0",
      "192.168.1.64",
      "192.168.1.128",
      "192.168.1.130"
     ],
     "answer": 2,
     "why": "Block size is 64, and 130 falls in the block starting at 128."
    },
    {
     "q": "What is the broadcast address of 192.168.1.128/26?",
     "options": [
      "192.168.1.191",
      "192.168.1.159",
      "192.168.1.255",
      "192.168.1.190"
     ],
     "answer": 0,
     "why": "The block runs 128 to 191, so 191 is the broadcast address."
    },
    {
     "q": "Which address cannot be given to a normal host in 10.0.0.0/24?",
     "options": [
      "10.0.0.1",
      "10.0.0.100",
      "10.0.0.254",
      "10.0.0.255"
     ],
     "answer": 3,
     "why": "10.0.0.255 is the broadcast address of that /24 subnet."
    }
   ]
  },
  {
   "id": "a5-4",
   "title": "The Full Subnetting Method, Step by Step",
   "topics": [
    "Choosing a prefix for a host count",
    "Borrowing bits to make subnets",
    "Worked example: /24 into /27 subnets",
    "Subnet count and host count formulas",
    "Checking gateway and host ranges"
   ],
   "concept": [
    "To size a subnet, first find host bits that fit the need. Fifty hosts need 6 host bits because 2 to the power 6 minus 2 is 62, so the prefix is 32 minus 6, which is /26. Always round up: 63 hosts would need 7 host bits and a /25, because /26 only fits 62.",
    "Worked example: split 192.168.10.0/24 into /27 subnets. Borrowing 3 bits makes 2 to the power 3, which is 8 subnets, each with 30 usable hosts. They start at .0, .32, .64, .96, .128, .160, .192 and .224. In the .32 subnet, hosts are .33 to .62 and broadcast is .63."
   ],
   "facts": [
    [
     "Borrowed bits",
     "Bits taken from the host part to create more subnets."
    ],
    [
     "Subnet count",
     "2 raised to the borrowed bits gives the number of subnets created."
    ],
    [
     "Host bits",
     "32 minus the prefix length; they decide how many hosts fit."
    ],
    [
     "/27",
     "Mask 255.255.255.224, block size 32, with 30 usable hosts."
    ],
    [
     "/30",
     "Mask 255.255.255.252, only 2 usable hosts, ideal for router links."
    ]
   ],
   "terminal": {
    "task": "Ping the default gateway to prove the local subnet works.",
    "command": "ping 192.168.1.1",
    "expect": "Replies from 192.168.1.1 with low time and 0 percent loss on a healthy LAN."
   },
   "quiz": [
    {
     "q": "A subnet must hold 100 hosts. Which prefix is the smallest fit?",
     "options": [
      "/24",
      "/25",
      "/26",
      "/27"
     ],
     "answer": 1,
     "why": "/25 has 7 host bits and 126 usable hosts; /26 only fits 62."
    },
    {
     "q": "Splitting a /24 into /27 subnets creates how many subnets?",
     "options": [
      "8",
      "6",
      "4",
      "16"
     ],
     "answer": 0,
     "why": "Three borrowed bits give 2 to the power 3, which is 8 subnets."
    },
    {
     "q": "What is the block size of a /27 mask?",
     "options": [
      "16",
      "64",
      "32",
      "128"
     ],
     "answer": 2,
     "why": "The mask octet is 224, and 256 minus 224 equals 32."
    },
    {
     "q": "In subnet 192.168.10.64/27, what is the broadcast address?",
     "options": [
      "192.168.10.96",
      "192.168.10.95",
      "192.168.10.127",
      "192.168.10.94"
     ],
     "answer": 1,
     "why": "The block runs 64 to 95, so 95 is broadcast and 94 is the last host."
    },
    {
     "q": "Which prefix suits a point-to-point link between two routers?",
     "options": [
      "/24",
      "/26",
      "/28",
      "/30"
     ],
     "answer": 3,
     "why": "/30 gives exactly 2 usable addresses, one for each router."
    }
   ]
  },
  {
   "id": "a5-5",
   "title": "VLSM, Route Summarisation and IP Planning",
   "topics": [
    "VLSM: different sizes from one block",
    "Worked VLSM plan for 100, 50, 20 and 2 hosts",
    "Route summarisation and supernetting",
    "Worked summary: four /24s into one /22",
    "IP planning and IPAM documentation"
   ],
   "concept": [
    "VLSM, Variable Length Subnet Masking, cuts one block into different sizes so addresses are not wasted. Worked example from 192.168.1.0/24, largest first: 100 hosts get 192.168.1.0/25, 50 hosts get 192.168.1.128/26, 20 hosts get 192.168.1.192/27, and a 2-host router link gets 192.168.1.224/30, leaving .228 onwards free.",
    "Summarisation, also called supernetting, advertises many networks as one shorter prefix. The networks 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24 and 192.168.3.0/24 share the first 22 bits, so one route, 192.168.0.0/22, covers all four. Good IP planning records every block, gateway and purpose in an IPAM document."
   ],
   "facts": [
    [
     "VLSM",
     "Variable Length Subnet Masking: subnets of different sizes from one block."
    ],
    [
     "Summarisation",
     "Advertising several networks as one shorter prefix to shrink routing tables."
    ],
    [
     "Supernetting",
     "Combining smaller networks into a larger block, the reverse of subnetting."
    ],
    [
     "IPAM",
     "IP Address Management: the documented record of blocks, hosts and owners."
    ],
    [
     "Largest first",
     "The VLSM rule: allocate the biggest subnet first to avoid overlap."
    ]
   ],
   "terminal": {
    "task": "Show the routing table and look for summarised routes.",
    "command": "route print",
    "expect": "Network Destination, Netmask, Gateway and Interface columns list each known route."
   },
   "quiz": [
    {
     "q": "In VLSM, which subnet should be allocated first?",
     "options": [
      "The smallest",
      "The router link",
      "The largest",
      "Any order works"
     ],
     "answer": 2,
     "why": "Largest first keeps blocks aligned and prevents overlap and waste."
    },
    {
     "q": "In the worked plan, which block serves 50 hosts?",
     "options": [
      "192.168.1.128/26",
      "192.168.1.0/25",
      "192.168.1.192/27",
      "192.168.1.224/30"
     ],
     "answer": 0,
     "why": "After the /25 uses .0 to .127, the /26 at .128 fits 62 hosts."
    },
    {
     "q": "Four /24 networks from 192.168.0.0 to 192.168.3.0 summarise to what?",
     "options": [
      "192.168.0.0/24",
      "192.168.0.0/23",
      "192.168.0.0/21",
      "192.168.0.0/22"
     ],
     "answer": 3,
     "why": "Four aligned /24s share 22 bits, so the summary is /22."
    },
    {
     "q": "What is the main benefit of route summarisation?",
     "options": [
      "More hosts",
      "Smaller routing tables",
      "Faster cables",
      "No gateways needed"
     ],
     "answer": 1,
     "why": "One summary route replaces many specific routes in the table."
    },
    {
     "q": "What should an IPAM document record?",
     "options": [
      "Blocks, gateways, purpose and assignments",
      "Only passwords",
      "Only MAC addresses",
      "Cable colours only"
     ],
     "answer": 0,
     "why": "IPAM tracks which blocks exist, their gateways and what each is used for."
    }
   ]
  },
  {
   "id": "a5-6",
   "title": "IPv6 Addresses, SLAAC and Neighbour Discovery",
   "topics": [
    "IPv6 structure: 128 bits and hex groups",
    "Global, link-local, unique local and multicast",
    "SLAAC and DHCPv6",
    "Neighbour Discovery replacing ARP",
    "IPv4 vs IPv6 and dual stack"
   ],
   "concept": [
    "IPv6 uses 128-bit addresses written as eight hex groups, such as 2001:db8:1::10, where a double colon replaces one run of zeros. Global unicast addresses are public, fe80::/10 is link-local for the local link only, fc00::/7 is unique local like private IPv4, and ff00::/8 is multicast. There is no broadcast in IPv6.",
    "A host can build its own address with SLAAC: the router advertises a /64 prefix and the host adds its interface ID. DHCPv6 can instead assign addresses, or only supply options like DNS. Neighbour Discovery uses ICMPv6 messages to find neighbours and routers, replacing ARP, and dual stack runs IPv4 and IPv6 together."
   ],
   "facts": [
    [
     "IPv6 address",
     "A 128-bit address in hex groups, for example 2001:db8::1."
    ],
    [
     "Link-local",
     "fe80::/10, valid only on the local link, created automatically."
    ],
    [
     "Unique local",
     "fc00::/7, the IPv6 equivalent of private IPv4 space."
    ],
    [
     "SLAAC",
     "Stateless Address Autoconfiguration: hosts build addresses from router adverts."
    ],
    [
     "Dual stack",
     "Running IPv4 and IPv6 at the same time on the same device."
    ]
   ],
   "terminal": {
    "task": "Show IPv6 addresses on this computer.",
    "command": "ipconfig",
    "expect": "A Link-local IPv6 Address starting with fe80 is shown, plus a global address if IPv6 is provided."
   },
   "quiz": [
    {
     "q": "How many bits are in an IPv6 address?",
     "options": [
      "32",
      "64",
      "128",
      "256"
     ],
     "answer": 2,
     "why": "IPv6 addresses are 128 bits long."
    },
    {
     "q": "Which prefix is link-local?",
     "options": [
      "2001:db8::/32",
      "fe80::/10",
      "fc00::/7",
      "ff02::/8"
     ],
     "answer": 1,
     "why": "fe80::/10 addresses work only on the local link."
    },
    {
     "q": "What does SLAAC let a host do?",
     "options": [
      "Encrypt traffic",
      "Translate IPv4 to IPv6",
      "Replace DNS",
      "Build its own address from a router advertisement"
     ],
     "answer": 3,
     "why": "The router advertises the prefix and the host adds its interface ID."
    },
    {
     "q": "What replaces ARP in IPv6?",
     "options": [
      "DHCP",
      "NAT",
      "Neighbour Discovery with ICMPv6",
      "RARP"
     ],
     "answer": 2,
     "why": "Neighbour Solicitation and Advertisement messages find link-layer addresses."
    },
    {
     "q": "What is dual stack?",
     "options": [
      "IPv4 and IPv6 running together",
      "Two cables",
      "Two routers",
      "A backup battery"
     ],
     "answer": 0,
     "why": "Dual-stack devices speak both protocols at the same time."
    }
   ]
  },
  {
   "id": "a5-7",
   "title": "ARP, ICMP, Ping, Traceroute and MTU",
   "topics": [
    "ARP request and reply, ARP cache",
    "RARP and why DHCP replaced it",
    "ICMP echo, unreachable and time exceeded",
    "Ping and traceroute with TTL",
    "Fragmentation and path MTU discovery"
   ],
   "concept": [
    "Before sending on a LAN, a host needs the MAC address for a local IP address. ARP broadcasts a request asking who has that IP, the owner replies with its MAC, and the result is cached. RARP did the reverse for diskless machines and is obsolete; DHCP replaced it. ARP only works inside the local subnet.",
    "ICMP carries control and error messages: echo request and reply power ping, destination unreachable reports a failed delivery, and time exceeded powers traceroute, which raises TTL step by step to reveal each router. Large packets may be fragmented to fit the MTU, and path MTU discovery finds the smallest MTU along the path."
   ],
   "facts": [
    [
     "ARP",
     "Address Resolution Protocol: finds the MAC address for a local IPv4 address."
    ],
    [
     "ARP cache",
     "The table of recently learned IP-to-MAC mappings on a host."
    ],
    [
     "ICMP",
     "Internet Control Message Protocol for errors and diagnostics like ping."
    ],
    [
     "Traceroute",
     "Raises TTL one by one so each router reveals itself with time exceeded."
    ],
    [
     "MTU",
     "Maximum Transmission Unit, the largest packet a link can carry, often 1500 bytes."
    ]
   ],
   "terminal": {
    "task": "Trace the path to a public DNS server.",
    "command": "tracert 8.8.8.8",
    "expect": "A numbered list of router hops with times, ending at 8.8.8.8 or showing where replies stop."
   },
   "quiz": [
    {
     "q": "What does ARP find?",
     "options": [
      "A DNS name",
      "The subnet mask",
      "A public IP",
      "The MAC address for a local IP"
     ],
     "answer": 3,
     "why": "ARP maps a local IPv4 address to its link-layer MAC address."
    },
    {
     "q": "How is an ARP request sent?",
     "options": [
      "Unicast to the gateway",
      "Broadcast to the local subnet",
      "Multicast to routers",
      "Only to DNS"
     ],
     "answer": 1,
     "why": "The sender does not know the MAC yet, so it broadcasts the request."
    },
    {
     "q": "Which ICMP message does ping use?",
     "options": [
      "Echo request and reply",
      "Redirect",
      "Timestamp only",
      "Router advertisement"
     ],
     "answer": 0,
     "why": "Ping sends ICMP echo requests and waits for echo replies."
    },
    {
     "q": "How does traceroute reveal each hop?",
     "options": [
      "By ARP broadcasts",
      "By DHCP",
      "By increasing TTL and reading time exceeded replies",
      "By changing the mask"
     ],
     "answer": 2,
     "why": "Each TTL expiry makes a router reply, revealing one hop at a time."
    },
    {
     "q": "What is path MTU discovery for?",
     "options": [
      "Finding DNS servers",
      "Finding the smallest MTU on the path to avoid fragmentation",
      "Assigning addresses",
      "Encrypting packets"
     ],
     "answer": 1,
     "why": "It learns the path limit so packets are sized to fit without fragmenting."
    }
   ]
  }
 ]
},
{
 "id": "a6",
 "num": 6,
 "title": "Switching and Network Access",
 "desc": "VLANs, trunks, inter-VLAN routing, spanning tree, EtherChannel, switch management and first-hop redundancy.",
 "lessons": [
  {
   "id": "a6-1",
   "title": "VLANs: Splitting One Switch into Many Networks",
   "topics": [
    "Why VLANs exist: security and broadcast control",
    "Access ports and one VLAN per port",
    "Broadcast domains per VLAN",
    "VLAN IDs 1 to 4094 and default VLAN 1",
    "Creating and assigning VLANs"
   ],
   "concept": [
    "A VLAN, Virtual LAN, splits one physical switch into separate logical networks. Students, teachers and guests can share the same switch yet stay apart, because each VLAN is its own broadcast domain. Broadcasts, unknown traffic and snooping stay inside the VLAN, which improves both security and performance on busy school and office networks.",
    "An access port belongs to exactly one VLAN and connects an end device such as a PC or printer, sending untagged frames. VLAN IDs run from 1 to 4094, and every port starts in default VLAN 1. Good practice moves user ports into named VLANs, for example VLAN 10 for students and VLAN 20 for teachers."
   ],
   "facts": [
    [
     "VLAN",
     "A logical network inside a switch, separate from other VLANs."
    ],
    [
     "Access port",
     "A switch port in one VLAN, used for end devices, untagged."
    ],
    [
     "Broadcast domain",
     "The set of devices that receive a broadcast; one per VLAN."
    ],
    [
     "VLAN 1",
     "The default VLAN every port starts in; avoid using it for users."
    ],
    [
     "Segmentation",
     "Dividing a network into smaller zones to limit traffic and risk."
    ]
   ],
   "terminal": {
    "task": "On the switch, list all VLANs and their ports.",
    "command": "show vlan brief",
    "expect": "VLAN ID, name, status and assigned ports are listed, such as VLAN 10 STUDENTS with Fa0/1."
   },
   "quiz": [
    {
     "q": "What is the main job of a VLAN?",
     "options": [
      "Speed up cables",
      "Assign IP addresses",
      "Replace routers",
      "Split one switch into separate logical networks"
     ],
     "answer": 3,
     "why": "VLANs create separate broadcast domains on shared hardware."
    },
    {
     "q": "How many VLANs can one access port belong to?",
     "options": [
      "Four",
      "Two",
      "One",
      "Unlimited"
     ],
     "answer": 2,
     "why": "An access port carries a single VLAN for an end device."
    },
    {
     "q": "A broadcast in VLAN 10 reaches which devices?",
     "options": [
      "Only VLAN 10 devices",
      "All switch ports",
      "Only the router",
      "Only VLAN 1"
     ],
     "answer": 0,
     "why": "Each VLAN is its own broadcast domain."
    },
    {
     "q": "Which VLAN ID range is usable?",
     "options": [
      "0 to 255",
      "1000 to 2000",
      "1 to 100",
      "1 to 4094"
     ],
     "answer": 3,
     "why": "The 12-bit VLAN ID allows 1 to 4094 usable VLANs."
    },
    {
     "q": "Why move users out of VLAN 1?",
     "options": [
      "It is slower",
      "It is the default and a security risk to leave users there",
      "It has no ports",
      "It blocks DHCP always"
     ],
     "answer": 1,
     "why": "Default VLAN 1 is well known and should not carry user traffic."
    }
   ]
  },
  {
   "id": "a6-2",
   "title": "Trunk Ports, 802.1Q Tagging and Voice VLAN",
   "topics": [
    "Trunk ports carrying many VLANs",
    "IEEE 802.1Q tag structure",
    "Native VLAN and mismatch risk",
    "Voice VLAN for IP phones",
    "Allowed VLANs on a trunk"
   ],
   "concept": [
    "When two switches must carry several VLANs over one cable, that link becomes a trunk. IEEE 802.1Q inserts a 4-byte tag into each frame; the tag holds a 12-bit VLAN ID so the receiving switch knows which VLAN the frame belongs to. Trunks connect switches to switches, and switches to routers or access points.",
    "One VLAN on a trunk, the native VLAN, is sent untagged, and both ends must agree on it or traffic can leak between VLANs. A voice VLAN lets an IP phone tag its voice traffic while a PC plugged into the phone stays untagged in the data VLAN, keeping calls separate and prioritised."
   ],
   "facts": [
    [
     "Trunk port",
     "A port carrying many VLANs, usually between switches."
    ],
    [
     "802.1Q tag",
     "A 4-byte tag inserted in the frame carrying the VLAN ID."
    ],
    [
     "Native VLAN",
     "The one VLAN sent untagged on a trunk; both ends must match."
    ],
    [
     "Voice VLAN",
     "A tagged VLAN for IP phone traffic on an access port."
    ],
    [
     "Allowed VLANs",
     "The list of VLANs a trunk is permitted to carry."
    ]
   ],
   "terminal": {
    "task": "Verify trunk links, native VLAN and allowed VLANs.",
    "command": "show interfaces trunk",
    "expect": "Trunk ports list their mode, encapsulation 802.1q, native VLAN and allowed VLANs."
   },
   "quiz": [
    {
     "q": "What does a trunk port carry?",
     "options": [
      "Many VLANs over one link",
      "One VLAN",
      "Only voice",
      "Only broadcasts"
     ],
     "answer": 0,
     "why": "Trunks carry multiple VLANs between switches using tags."
    },
    {
     "q": "How does the receiving switch know a frame VLAN on a trunk?",
     "options": [
      "By cable colour",
      "By IP address",
      "By the 802.1Q tag",
      "By port speed"
     ],
     "answer": 2,
     "why": "The 802.1Q tag contains the VLAN ID."
    },
    {
     "q": "What is special about the native VLAN?",
     "options": [
      "It is encrypted",
      "It is sent untagged on the trunk",
      "It is always VLAN 10",
      "It cannot have hosts"
     ],
     "answer": 1,
     "why": "Native VLAN frames cross the trunk without a tag."
    },
    {
     "q": "A native VLAN mismatch can cause what?",
     "options": [
      "Faster links",
      "PoE failure",
      "More IP addresses",
      "Traffic leaking between VLANs"
     ],
     "answer": 3,
     "why": "Untagged frames are placed in different VLANs at each end."
    },
    {
     "q": "What does a voice VLAN do?",
     "options": [
      "Records calls",
      "Replaces DHCP",
      "Separates tagged phone traffic from PC data on one port",
      "Adds a second cable"
     ],
     "answer": 2,
     "why": "The phone tags voice while the PC behind it uses the data VLAN."
    }
   ]
  },
  {
   "id": "a6-3",
   "title": "Inter-VLAN Routing: Router-on-a-Stick and SVIs",
   "topics": [
    "Why VLANs need a Layer 3 device to talk",
    "Router-on-a-stick with subinterfaces",
    "Encapsulation dot1Q and gateway per VLAN",
    "Layer 3 switch SVIs",
    "Enabling ip routing"
   ],
   "concept": [
    "Devices in different VLANs cannot talk directly, because each VLAN is a separate subnet and broadcast domain. A Layer 3 device must route between them. In router-on-a-stick, one trunk connects the switch to a router, and the router uses a subinterface per VLAN, each with the gateway address for that subnet.",
    "Worked example: subinterface Gi0/0.10 uses encapsulation dot1Q 10 and address 192.168.10.1/24 for students, while Gi0/0.20 serves teachers at 192.168.20.1/24. A Layer 3 switch instead uses SVIs, virtual interfaces named interface vlan 10, and routes internally once ip routing is enabled, which is faster."
   ],
   "facts": [
    [
     "Router-on-a-stick",
     "One router trunk link with a subinterface for each VLAN."
    ],
    [
     "Subinterface",
     "A logical interface on one physical port, one per VLAN."
    ],
    [
     "SVI",
     "Switched Virtual Interface: the Layer 3 interface for a VLAN."
    ],
    [
     "Default gateway",
     "The router or SVI address hosts use to leave their subnet."
    ],
    [
     "ip routing",
     "The Layer 3 switch command that enables routing between SVIs."
    ]
   ],
   "terminal": {
    "task": "Check which VLAN interfaces are up with their IP addresses.",
    "command": "show ip interface brief",
    "expect": "Each Vlan interface shows its IP address and up/up status when routing is ready."
   },
   "quiz": [
    {
     "q": "Why can VLAN 10 not reach VLAN 20 without routing?",
     "options": [
      "Different subnets need a Layer 3 device",
      "Cables are too short",
      "Tags are missing",
      "Switches block all traffic"
     ],
     "answer": 0,
     "why": "Separate VLANs are separate subnets, so traffic must be routed."
    },
    {
     "q": "In router-on-a-stick, what connects switch and router?",
     "options": [
      "An access port",
      "A crossover only",
      "A console cable",
      "A trunk carrying all VLANs"
     ],
     "answer": 3,
     "why": "One trunk carries every VLAN to the router subinterfaces."
    },
    {
     "q": "What does encapsulation dot1Q 10 do on a subinterface?",
     "options": [
      "Sets speed",
      "Binds the subinterface to VLAN 10",
      "Enables PoE",
      "Creates a VLAN"
     ],
     "answer": 1,
     "why": "It tells the router that this subinterface handles VLAN 10 tags."
    },
    {
     "q": "What is an SVI?",
     "options": [
      "The Layer 3 virtual interface of a VLAN",
      "A cable type",
      "A routing protocol",
      "A phone feature"
     ],
     "answer": 0,
     "why": "An SVI gives a VLAN an IP address for routing and management."
    },
    {
     "q": "Which command enables routing on a Layer 3 switch?",
     "options": [
      "vlan routing on",
      "no shutdown only",
      "ip routing",
      "router enable"
     ],
     "answer": 2,
     "why": "ip routing turns on Layer 3 forwarding between SVIs."
    }
   ]
  },
  {
   "id": "a6-4",
   "title": "Spanning Tree: STP, RSTP and Loop Prevention",
   "topics": [
    "Why loops cause broadcast storms",
    "Root bridge election by bridge ID",
    "Root, designated and blocked ports",
    "STP and RSTP port states",
    "PortFast and BPDU guard"
   ],
   "concept": [
    "Redundant switch links are good for backup but dangerous alone: a broadcast loops forever, copies multiply, and a broadcast storm melts the network. Spanning Tree Protocol prevents this by electing one root bridge, the switch with the lowest bridge ID made of priority plus MAC address, and blocking the extra paths.",
    "Each switch picks a root port toward the root, each segment gets a designated port, and remaining ports block. Classic STP moves through blocking, listening, learning and forwarding states slowly; RSTP, 802.1w, converges in seconds with discarding, learning and forwarding. PortFast skips delays on end-device ports, while BPDU guard shuts such a port if a switch appears."
   ],
   "facts": [
    [
     "Root bridge",
     "The elected reference switch; all paths are calculated toward it."
    ],
    [
     "Bridge ID",
     "Priority plus MAC address; the lowest value wins root election."
    ],
    [
     "BPDU",
     "Bridge Protocol Data Unit, the message switches exchange for STP."
    ],
    [
     "RSTP",
     "Rapid STP, 802.1w, converging in seconds instead of about 50."
    ],
    [
     "BPDU guard",
     "Disables a PortFast port if it receives a BPDU from a switch."
    ]
   ],
   "terminal": {
    "task": "See the root bridge, your bridge ID and port roles.",
    "command": "show spanning-tree",
    "expect": "Root ID, bridge ID and each port role and state, such as Root FWD or Altn BLK, are shown."
   },
   "quiz": [
    {
     "q": "What disaster does STP prevent?",
     "options": [
      "IP conflicts",
      "Broadcast storms from loops",
      "Weak Wi-Fi",
      "DHCP failure"
     ],
     "answer": 1,
     "why": "Looped broadcasts multiply until the network is unusable."
    },
    {
     "q": "How is the root bridge chosen?",
     "options": [
      "Fastest CPU",
      "Highest IP",
      "Most ports",
      "Lowest bridge ID"
     ],
     "answer": 3,
     "why": "The lowest priority, then lowest MAC, wins the election."
    },
    {
     "q": "What does a blocked port still do?",
     "options": [
      "Forward data",
      "Assign addresses",
      "Listen to BPDUs",
      "Provide PoE only"
     ],
     "answer": 2,
     "why": "Blocked ports pass no data but monitor BPDUs for topology changes."
    },
    {
     "q": "How is RSTP better than classic STP?",
     "options": [
      "Much faster convergence",
      "More VLANs",
      "No root bridge",
      "Wireless support"
     ],
     "answer": 0,
     "why": "RSTP reacts in seconds using proposal and agreement."
    },
    {
     "q": "Where should PortFast be used?",
     "options": [
      "Between switches",
      "On router links",
      "On trunks",
      "On end-device ports only"
     ],
     "answer": 3,
     "why": "PortFast assumes no switch is attached, so it suits PCs and phones."
    }
   ]
  },
  {
   "id": "a6-5",
   "title": "EtherChannel and LACP Link Aggregation",
   "topics": [
    "Bundling links into one logical channel",
    "Bandwidth and redundancy benefits",
    "LACP active and passive modes",
    "Matching settings on member ports",
    "Load balancing by flow hashing"
   ],
   "concept": [
    "EtherChannel bundles several physical links between two switches into one logical link. Four 1 Gbps links act as one 4 Gbps channel for capacity, and if one cable fails the channel stays up on the remaining links. Spanning tree sees a single link, so no port is blocked and all members carry traffic.",
    "LACP, the open standard 802.3ad, negotiates the bundle: active mode starts negotiation and passive mode waits, so at least one side must be active. Member ports must match in speed, duplex, VLAN and trunk settings. Traffic is load balanced by hashing each flow, so one flow stays on one member link."
   ],
   "facts": [
    [
     "EtherChannel",
     "Several physical links bundled into one logical link."
    ],
    [
     "LACP",
     "Link Aggregation Control Protocol, the open 802.3ad standard."
    ],
    [
     "Active mode",
     "LACP state that starts negotiation with the neighbour."
    ],
    [
     "Passive mode",
     "LACP state that only responds; it never starts negotiation."
    ],
    [
     "Flow hashing",
     "Choosing a member link by hashing addresses, keeping flows in order."
    ]
   ],
   "terminal": {
    "task": "Verify the bundle, member ports and protocol in use.",
    "command": "show etherchannel summary",
    "expect": "The port-channel shows SU flags for in use, with member ports marked P for bundled."
   },
   "quiz": [
    {
     "q": "What does EtherChannel create?",
     "options": [
      "A new VLAN",
      "One logical link from several physical links",
      "A wireless bridge",
      "A routing table"
     ],
     "answer": 1,
     "why": "Member links are bundled and treated as a single channel."
    },
    {
     "q": "If one member cable fails, what happens?",
     "options": [
      "Traffic continues on remaining links",
      "The channel goes down",
      "STP blocks all ports",
      "VLANs merge"
     ],
     "answer": 0,
     "why": "The bundle survives on its remaining members with less bandwidth."
    },
    {
     "q": "Which LACP pairing forms a channel?",
     "options": [
      "Passive and passive",
      "Off and off",
      "Active and passive",
      "Passive and off"
     ],
     "answer": 2,
     "why": "At least one side must actively negotiate."
    },
    {
     "q": "Member ports must match in what?",
     "options": [
      "Cable colour",
      "Speed, duplex and VLAN settings",
      "IP address",
      "Hostname"
     ],
     "answer": 1,
     "why": "Mismatched settings stop ports joining the bundle."
    },
    {
     "q": "How is traffic spread across members?",
     "options": [
      "Random per packet",
      "By VLAN name",
      "Only the first link is used",
      "By hashing each flow to one member"
     ],
     "answer": 3,
     "why": "Flow hashing keeps one conversation on one link, avoiding reordering."
    }
   ]
  },
  {
   "id": "a6-6",
   "title": "Switch Management: Console, SSH and the CLI",
   "topics": [
    "Console access for first setup",
    "SSH versus Telnet and web GUI",
    "User, privileged and configuration modes",
    "Show commands for verification",
    "Saving config: running versus startup"
   ],
   "concept": [
    "A new switch is managed first through its console port with a terminal program, because it has no IP address yet. After basic setup, administrators use SSH for encrypted remote access, or a web GUI for simple tasks. Telnet sends passwords in plain text, so it should never be used on a real network.",
    "The Cisco CLI has modes: user mode shows a greater-than prompt, enable enters privileged mode, and configure terminal enters global configuration. Show commands verify the result, such as show vlan brief or show running-config. Changes live in running-config until copy running-config startup-config saves them so they survive a reboot."
   ],
   "facts": [
    [
     "Console port",
     "Direct local management port used for first-time setup."
    ],
    [
     "SSH",
     "Encrypted remote CLI access, replacing insecure Telnet."
    ],
    [
     "Privileged mode",
     "Enabled mode where show and copy commands are available."
    ],
    [
     "Running-config",
     "The active configuration in memory; lost on reboot if unsaved."
    ],
    [
     "Startup-config",
     "The saved configuration loaded when the switch boots."
    ]
   ],
   "terminal": {
    "task": "Save the current configuration so it survives a reboot.",
    "command": "copy running-config startup-config",
    "expect": "The switch asks for the destination filename, then shows Building configuration and OK."
   },
   "quiz": [
    {
     "q": "How do you first configure a switch with no IP address?",
     "options": [
      "SSH",
      "Web GUI",
      "Console port",
      "Telnet"
     ],
     "answer": 2,
     "why": "Console access works locally before any IP setup exists."
    },
    {
     "q": "Why avoid Telnet for management?",
     "options": [
      "It sends passwords in plain text",
      "It is slow",
      "It needs a trunk",
      "It blocks VLANs"
     ],
     "answer": 0,
     "why": "Anyone capturing traffic can read Telnet credentials."
    },
    {
     "q": "Which command enters privileged mode?",
     "options": [
      "configure terminal",
      "setup",
      "login",
      "enable"
     ],
     "answer": 3,
     "why": "enable moves from user mode to privileged EXEC mode."
    },
    {
     "q": "Where do unsaved changes live?",
     "options": [
      "Startup-config",
      "Running-config",
      "Flash only",
      "The VLAN database only"
     ],
     "answer": 1,
     "why": "Running-config is active in memory until saved to startup-config."
    },
    {
     "q": "Which command verifies VLAN assignments?",
     "options": [
      "show vlan brief",
      "ping vlan",
      "show arp only",
      "debug vlan"
     ],
     "answer": 0,
     "why": "show vlan brief lists VLANs, names and their ports."
    }
   ]
  },
  {
   "id": "a6-7",
   "title": "First-Hop Redundancy: HSRP, VRRP and GLBP",
   "topics": [
    "The single gateway problem",
    "Virtual IP and virtual MAC",
    "HSRP active and standby, Cisco",
    "VRRP master and backup, open standard",
    "GLBP load balancing across gateways"
   ],
   "concept": [
    "Hosts point to one default gateway, so if that router dies, the whole subnet loses its exit even when a second router exists. First-hop redundancy fixes this: two routers share one virtual IP address and virtual MAC, and hosts always use that virtual gateway. If the active router fails, the standby takes over within seconds.",
    "HSRP is Cisco proprietary, with one active and one standby router chosen by priority, and preempt lets a recovered router take back control. VRRP is the open standard with master and backup roles. GLBP, also Cisco, goes further: its active virtual gateway hands out different virtual MACs so several routers share the forwarding load."
   ],
   "facts": [
    [
     "Virtual IP",
     "The shared gateway address hosts are configured to use."
    ],
    [
     "HSRP",
     "Cisco first-hop redundancy with active and standby routers."
    ],
    [
     "VRRP",
     "Open-standard first-hop redundancy with master and backup."
    ],
    [
     "GLBP",
     "Cisco protocol that also load balances across gateways."
    ],
    [
     "Preempt",
     "Lets a higher-priority router reclaim the active role when it returns."
    ]
   ],
   "terminal": {
    "task": "Check the HSRP group state, virtual IP and active router.",
    "command": "show standby brief",
    "expect": "The group shows Active or Standby state, the virtual IP and the active router address."
   },
   "quiz": [
    {
     "q": "What problem does first-hop redundancy solve?",
     "options": [
      "Slow DNS",
      "Cable length",
      "The single default gateway failing",
      "Wi-Fi roaming"
     ],
     "answer": 2,
     "why": "A standby router takes over the virtual gateway if the active one dies."
    },
    {
     "q": "What address do hosts use as gateway with HSRP?",
     "options": [
      "Each router real IP",
      "The shared virtual IP",
      "The broadcast address",
      "127.0.0.1"
     ],
     "answer": 1,
     "why": "Hosts never change settings because the virtual IP stays the same."
    },
    {
     "q": "Which protocol is the open standard?",
     "options": [
      "HSRP",
      "GLBP",
      "PAgP",
      "VRRP"
     ],
     "answer": 3,
     "why": "VRRP is the IETF standard; HSRP and GLBP are Cisco proprietary."
    },
    {
     "q": "What extra does GLBP provide?",
     "options": [
      "Encryption",
      "More VLANs",
      "Load balancing across multiple gateways",
      "Faster STP"
     ],
     "answer": 2,
     "why": "GLBP distributes virtual MACs so several routers forward traffic."
    },
    {
     "q": "What does preempt do in HSRP?",
     "options": [
      "Lets the higher-priority router become active again",
      "Blocks BPDUs",
      "Saves the config",
      "Creates a trunk"
     ],
     "answer": 0,
     "why": "With preempt, a recovered preferred router retakes the active role."
    }
   ]
  }
 ]
}
);if(typeof module!=='undefined'&&module.exports)module.exports=r.PARTA_MODULES;})(typeof window!=='undefined'?window:globalThis);
