(function(r){'use strict';r.PARTA_MODULES=r.PARTA_MODULES||[];r.PARTA_MODULES.push(
{
 "id": "a7",
 "num": 7,
 "title": "Routing and IP Connectivity",
 "desc": "How routers choose paths: routing tables, static routes, OSPF, BGP, NAT and WAN links between offices and the Internet.",
 "lessons": [
  {
   "id": "a7-1",
   "title": "Inside the Routing Table",
   "topics": [
    "Routing table anatomy",
    "Longest-prefix match",
    "Administrative distance",
    "Metrics",
    "Connected, static and dynamic routes"
   ],
   "concept": [
    "A router forwards each packet by looking up the destination IP address in its routing table. Each line, called a route, says: for this destination network, send the packet to this next-hop router, or out of this interface. A typical line also shows how the route was learned, for example C for directly connected, S for static, O for OSPF and B for BGP, plus the age of the route and the outgoing interface. If no route matches and there is no default route, the router drops the packet and may send an ICMP destination unreachable message back to the sender.",
    "When several routes match one destination, the router first chooses the longest-prefix match, meaning the route with the most specific mask. A /24 route beats a /16 route, which beats the default route 0.0.0.0/0, no matter which protocol supplied them. Only when two routes have exactly the same prefix does the router compare administrative distance (AD), a trust score for the source of the route where lower is better. If the same protocol offers two paths to the same prefix, the protocol metric decides, such as OSPF cost or RIP hop count."
   ],
   "facts": [
    [
     "Longest-prefix match",
     "The most specific matching route wins first: /24 beats /16 beats /0."
    ],
    [
     "Administrative distance",
     "Trust ranking of a route source; lower wins. Connected is 0 and static is 1 on Cisco routers."
    ],
    [
     "Metric",
     "A protocol cost for a path, such as OSPF cost or RIP hops; lower is better within that protocol."
    ],
    [
     "Next hop",
     "The next router address a packet is sent to on its way to the destination network."
    ],
    [
     "Default route",
     "0.0.0.0/0 in IPv4 or ::/0 in IPv6; used only when no more specific route matches."
    ]
   ],
   "terminal": {
    "task": "On a router, display the routing table and find one connected, one static or dynamic, and the default route.",
    "command": "show ip route",
    "expect": "Lines begin with codes such as C, S, O or B, followed by the destination network, AD and metric in brackets, the next hop and the outgoing interface. A line marked as gateway of last resort shows the default route."
   },
   "quiz": [
    {
     "q": "A router has routes 10.0.0.0/8, 10.1.0.0/16 and 10.1.2.0/24. A packet goes to 10.1.2.50. Which route is used?",
     "options": [
      "10.0.0.0/8",
      "10.1.0.0/16",
      "10.1.2.0/24",
      "The one with the lowest metric, always"
     ],
     "answer": 2,
     "why": "Longest-prefix match is checked first, so the most specific /24 route wins."
    },
    {
     "q": "Two routes reach exactly the same prefix, one static and one from OSPF. On a Cisco router, which is normally installed?",
     "options": [
      "Static, because its AD of 1 is lower than OSPF at 110",
      "OSPF, because dynamic is always better",
      "Both, and traffic is split equally",
      "Neither, until an administrator chooses"
     ],
     "answer": 0,
     "why": "For the same prefix, lower administrative distance wins; static is 1 and OSPF is 110."
    },
    {
     "q": "What does the letter C at the start of a routing table line mean?",
     "options": [
      "The route is congested",
      "The route came from the cloud",
      "The route is a copy of another route",
      "The network is directly connected to this router"
     ],
     "answer": 3,
     "why": "C marks a network attached to one of the router interfaces, with AD 0."
    },
    {
     "q": "When is a protocol metric compared?",
     "options": [
      "Before longest-prefix match",
      "Between paths to the same prefix learned by the same protocol",
      "Between routes from different protocols",
      "Only for the default route"
     ],
     "answer": 1,
     "why": "Metric values from different protocols are not comparable; AD chooses the protocol first."
    },
    {
     "q": "A packet matches no route and there is no default route. What does the router do?",
     "options": [
      "Drops it and may report destination unreachable",
      "Broadcasts it to every interface",
      "Sends it to the nearest switch",
      "Stores it until a route appears"
     ],
     "answer": 0,
     "why": "Without any matching route the router cannot forward the packet, so it drops it."
    }
   ]
  },
  {
   "id": "a7-2",
   "title": "Static Routes and the Default Route",
   "topics": [
    "Static routing",
    "Default route",
    "Floating static routes",
    "IPv4 static routes",
    "IPv6 static routes"
   ],
   "concept": [
    "A static route is typed in by an administrator, for example: ip route 192.168.2.0 255.255.255.0 10.0.0.2. It tells the router that network 192.168.2.0/24 is reached through the next-hop router 10.0.0.2. Static routes are simple, predictable and use almost no CPU or bandwidth, so they suit small networks, stub branches with only one way out, and links where you want exactly one fixed path. Their weakness is that they do not react to change: if a link fails or a new network is added, someone must edit every affected router by hand, and a typing mistake can black-hole traffic.",
    "The most common static route is the default route, 0.0.0.0/0, pointing to the Internet gateway; it matches every destination that nothing else matches. A floating static route is a backup static route given a higher administrative distance, such as 10, so it stays out of the table while the main route works and appears only when the main route disappears. IPv6 works the same way with commands such as ipv6 route 2001:db8:2::/64 2001:db8:1::2 and the IPv6 default route ::/0."
   ],
   "facts": [
    [
     "Static route",
     "A manually configured route to a network through a chosen next hop or exit interface."
    ],
    [
     "Default route command",
     "ip route 0.0.0.0 0.0.0.0 followed by the gateway address."
    ],
    [
     "Floating static",
     "A backup static route with a raised AD that is used only when the primary route fails."
    ],
    [
     "Stub network",
     "A network with only one path in and out; a default route is usually enough for it."
    ],
    [
     "IPv6 default route",
     "Written as ::/0 and configured with the ipv6 route command."
    ]
   ],
   "terminal": {
    "task": "Add a static route to the branch network 192.168.2.0/24 through next hop 10.0.0.2, then check the table.",
    "command": "ip route 192.168.2.0 255.255.255.0 10.0.0.2",
    "expect": "After running show ip route, a line beginning with S shows 192.168.2.0/24 with AD and metric [1/0] via 10.0.0.2."
   },
   "quiz": [
    {
     "q": "Which command creates a default route through gateway 203.0.113.1?",
     "options": [
      "ip default 203.0.113.1 255.255.255.255",
      "route add internet 203.0.113.1",
      "ip route 255.255.255.255 0.0.0.0 203.0.113.1",
      "ip route 0.0.0.0 0.0.0.0 203.0.113.1"
     ],
     "answer": 3,
     "why": "0.0.0.0 with mask 0.0.0.0 matches every IPv4 destination not matched by a longer prefix."
    },
    {
     "q": "What makes a static route a floating static route?",
     "options": [
      "It points to a wireless link",
      "It has a higher AD so it only appears when the primary route is gone",
      "It changes its next hop every minute",
      "It is configured on a switch instead of a router"
     ],
     "answer": 1,
     "why": "Raising the AD keeps the backup out of the table until the better route disappears."
    },
    {
     "q": "What is the biggest weakness of static routing in a large network?",
     "options": [
      "It uses too much bandwidth",
      "It encrypts nothing",
      "It must be updated by hand on every router when the topology changes",
      "It cannot reach the Internet"
     ],
     "answer": 2,
     "why": "Static routes do not learn or adapt; every change means manual edits and risk of mistakes."
    },
    {
     "q": "What is the IPv6 default route written as?",
     "options": [
      "0.0.0.0/0",
      "ffff::/16",
      "::/0",
      "fe80::/10"
     ],
     "answer": 2,
     "why": "::/0 is the all-zero IPv6 prefix that matches every IPv6 destination."
    },
    {
     "q": "A branch office has one router and one link to head office. What is the simplest correct routing setup at the branch?",
     "options": [
      "A default route pointing to head office",
      "Full BGP with the Internet",
      "OSPF in many areas",
      "No routes at all"
     ],
     "answer": 0,
     "why": "A stub branch has only one way out, so one default route covers everything beyond it."
    }
   ]
  },
  {
   "id": "a7-3",
   "title": "Dynamic Routing Families: RIP and EIGRP",
   "topics": [
    "Distance-vector routing",
    "Link-state routing",
    "Path-vector routing",
    "RIP concepts",
    "EIGRP concepts"
   ],
   "concept": [
    "Dynamic routing protocols let routers learn routes from each other and react automatically when links fail. They fall into three families. Distance-vector protocols share a list of destinations and distances with neighbours, like passing a rumour: I can reach that network in 3 hops. Link-state protocols share facts about their own links, so every router builds the same map of the network and calculates best paths itself. Path-vector protocols share the whole path a route has travelled, which helps prevent loops across the Internet. OSPF is link-state, RIP and EIGRP are distance-vector family, and BGP is path-vector.",
    "RIP is the oldest and simplest: it counts hops, allows a maximum of 15, treats 16 as unreachable, and sends its whole table to neighbours every 30 seconds; RIPv2 uses multicast 224.0.0.9 and supports subnet masks. EIGRP is a smarter distance-vector protocol from Cisco: it uses bandwidth and delay in its metric, keeps backup paths ready with its DUAL algorithm, sends only changes instead of full tables, and uses multicast 224.0.0.10. RIP survives mainly in labs and tiny networks, while EIGRP appears in Cisco-based enterprises."
   ],
   "facts": [
    [
     "Distance-vector",
     "Routers tell neighbours which networks they can reach and at what distance, such as hop count."
    ],
    [
     "Link-state",
     "Routers flood link facts so each one builds a full map and runs a shortest-path calculation."
    ],
    [
     "Path-vector",
     "Routes carry the list of autonomous systems they crossed, as BGP does, to stop loops."
    ],
    [
     "RIP limits",
     "Maximum 15 hops; 16 means unreachable. Updates every 30 seconds in classic RIP."
    ],
    [
     "EIGRP metric",
     "Based mainly on the slowest link bandwidth and total delay along the path, not just hops."
    ]
   ],
   "terminal": {
    "task": "Check which routing protocols are running on the router and how often they send updates.",
    "command": "show ip protocols",
    "expect": "The output names each protocol, its update timers, the networks it advertises, and its administrative distance, for example rip with distance 120."
   },
   "quiz": [
    {
     "q": "A protocol where every router builds a full map of links and runs a shortest-path calculation is called what?",
     "options": [
      "Distance-vector",
      "Path-vector",
      "Static",
      "Link-state"
     ],
     "answer": 3,
     "why": "Link-state protocols such as OSPF share link facts and each router computes paths from the map."
    },
    {
     "q": "In RIP, what does a hop count of 16 mean?",
     "options": [
      "A very fast path",
      "The destination is unreachable",
      "The route is a default route",
      "Sixteen routers must approve it"
     ],
     "answer": 1,
     "why": "RIP allows at most 15 hops; 16 is defined as infinity, meaning unreachable."
    },
    {
     "q": "Why can RIP choose a bad path on a modern network?",
     "options": [
      "It only counts hops and ignores link speed",
      "It encrypts routes",
      "It needs a controller",
      "It only works over Wi-Fi"
     ],
     "answer": 0,
     "why": "One slow hop looks better to RIP than two fast hops, because bandwidth is not in its metric."
    },
    {
     "q": "Which pair correctly matches protocol and family?",
     "options": [
      "OSPF path-vector, BGP link-state",
      "RIP link-state, EIGRP path-vector",
      "BGP distance-vector, RIP link-state",
      "OSPF link-state, BGP path-vector"
     ],
     "answer": 3,
     "why": "OSPF is link-state and BGP is the path-vector protocol of the Internet."
    },
    {
     "q": "What advantage does EIGRP have over RIP when a link fails?",
     "options": [
      "It needs no configuration",
      "It can keep a ready backup path and converge quickly",
      "It works without IP addresses",
      "It doubles link bandwidth"
     ],
     "answer": 1,
     "why": "EIGRP DUAL algorithm keeps feasible successor backup routes, so failover is fast."
    }
   ]
  },
  {
   "id": "a7-4",
   "title": "OSPF in a Single Area",
   "topics": [
    "OSPF neighbours and states",
    "OSPF cost",
    "DR and BDR",
    "LSAs and the SPF calculation",
    "Reconvergence after a link failure"
   ],
   "concept": [
    "OSPF is the most common link-state protocol inside companies. Routers on the same link send Hello packets, by default every 10 seconds on Ethernet, to discover neighbours; if Hellos stop for the dead interval, usually 40 seconds, the neighbour is declared down. Neighbours pass through states: Down, Init, 2-Way, ExStart, Exchange, Loading and finally Full, when their link-state databases match. Each router describes its links in Link-State Advertisements (LSAs), floods them to all routers in the area, and runs the Dijkstra shortest-path-first calculation. In a single-area design every router sits in area 0, the backbone area.",
    "OSPF cost is based on interface bandwidth: cost equals a reference bandwidth divided by the interface speed, so faster links get lower cost and are preferred; the total path cost is the sum of outgoing interface costs. On a shared Ethernet segment with many routers, OSPF elects a Designated Router (DR) and a Backup DR (BDR) so routers exchange updates with the DR instead of forming a full mesh; Hellos go to multicast 224.0.0.5 and updates to the DR use 224.0.0.6. When a link breaks, new LSAs flood, every router recalculates, and traffic moves to the next best path. This is reconvergence, and it is what the Routing Arena mission lets you watch."
   ],
   "facts": [
    [
     "Hello and dead timers",
     "Default 10 second Hellos and 40 second dead interval on broadcast Ethernet links."
    ],
    [
     "Full state",
     "Neighbour state where both routers have identical link-state databases and can exchange routes."
    ],
    [
     "OSPF cost",
     "Reference bandwidth divided by interface bandwidth; lower total cost is the better path."
    ],
    [
     "DR and BDR",
     "Elected on multi-access segments to reduce update traffic; chosen by priority, then router ID."
    ],
    [
     "Area 0",
     "The OSPF backbone area; a single-area network puts every router in area 0."
    ]
   ],
   "terminal": {
    "task": "List OSPF neighbours and confirm the head office to branch adjacency is healthy.",
    "command": "show ip ospf neighbor",
    "expect": "Each neighbour shows its router ID, priority, state such as FULL/DR or FULL/BDR, the dead timer counting down, and the interface used."
   },
   "quiz": [
    {
     "q": "What must match between two OSPF routers before they become neighbours?",
     "options": [
      "Their hostnames",
      "Their serial numbers",
      "Area ID, Hello and dead timers, and subnet on the shared link",
      "The number of PCs behind them"
     ],
     "answer": 2,
     "why": "Mismatched area, timers or subnet settings stop the adjacency from forming."
    },
    {
     "q": "A path has interface costs 10, 10 and 5. What is the OSPF path cost?",
     "options": [
      "5",
      "10",
      "25",
      "500"
     ],
     "answer": 2,
     "why": "OSPF adds the outgoing interface costs along the path: 10 plus 10 plus 5 equals 25."
    },
    {
     "q": "Why does OSPF elect a DR and BDR on an Ethernet segment?",
     "options": [
      "So routers exchange LSAs through the DR instead of every pair flooding each other",
      "To encrypt updates",
      "To assign IP addresses",
      "To replace the switch"
     ],
     "answer": 0,
     "why": "The DR and BDR reduce the number of adjacencies and update traffic on multi-access links."
    },
    {
     "q": "A neighbour stuck below Full state most likely means what?",
     "options": [
      "The router is switched off forever",
      "OSPF is working perfectly",
      "The link is a fibre link",
      "The adjacency has not finished synchronising databases"
     ],
     "answer": 3,
     "why": "Full means databases are synchronised; earlier states show the adjacency is incomplete."
    },
    {
     "q": "A link in the OSPF network breaks. What happens next?",
     "options": [
      "Nothing until an administrator edits routes",
      "New LSAs flood, routers rerun SPF, and traffic uses the next best path",
      "All routers reboot",
      "Packets are stored for one hour"
     ],
     "answer": 1,
     "why": "That automatic recalculation and path change is called reconvergence."
    }
   ]
  },
  {
   "id": "a7-5",
   "title": "BGP and How the Internet Routes",
   "topics": [
    "Autonomous systems and AS numbers",
    "eBGP and iBGP",
    "AS_PATH and loop prevention",
    "BGP attributes and policy",
    "How the Internet routes"
   ],
   "concept": [
    "The Internet is not one network; it is tens of thousands of autonomous systems (ASes), each run by one organisation such as an ISP, a university or a large company, and each identified by an AS number. BGP, the Border Gateway Protocol, is how these systems tell each other which IP prefixes they can reach. BGP runs over TCP port 179 and is a path-vector protocol: every route carries the list of AS numbers it has crossed, called the AS_PATH. If a router sees its own AS number already in the path, it rejects the route, which prevents routing loops between organisations.",
    "BGP between different ASes is called eBGP, and BGP inside one AS is iBGP. On Cisco routers eBGP routes have AD 20 and iBGP routes AD 200, and iBGP routers need a full mesh of sessions or a route reflector so routes spread correctly. Unlike OSPF, BGP is built for policy, not just speed: attributes such as local preference and AS_PATH length let an ISP prefer a cheaper provider or a shorter path. Your home connection does not run BGP; your ISP does, and that web of BGP sessions is what makes any address on Earth reachable."
   ],
   "facts": [
    [
     "Autonomous system",
     "A network under one administration with one routing policy, identified by an AS number."
    ],
    [
     "eBGP and iBGP",
     "eBGP runs between different ASes; iBGP runs between routers inside the same AS."
    ],
    [
     "AS_PATH",
     "The list of AS numbers a route crossed; seeing your own AS in it means a loop, so reject it."
    ],
    [
     "BGP transport",
     "TCP port 179, with keepalive messages holding the session open."
    ],
    [
     "Private AS numbers",
     "64512 to 65534 in the original 16-bit range, for use inside one organisation."
    ]
   ],
   "terminal": {
    "task": "Check the BGP sessions on an edge router and see how many prefixes each neighbour sent.",
    "command": "show ip bgp summary",
    "expect": "Each neighbour line shows its AS number, session uptime, and a number in the State/PfxRcd column; a number means the session is Established and prefixes were received."
   },
   "quiz": [
    {
     "q": "What is an autonomous system?",
     "options": [
      "A network under one administration with its own AS number and routing policy",
      "A single home router",
      "A type of cable",
      "An automatic switch"
     ],
     "answer": 0,
     "why": "ISPs and large organisations each run an AS, and BGP connects these systems together."
    },
    {
     "q": "How does BGP prevent loops between autonomous systems?",
     "options": [
      "It counts hops up to 15",
      "It uses spanning tree",
      "It deletes old packets",
      "A router rejects a route whose AS_PATH already contains its own AS number"
     ],
     "answer": 3,
     "why": "The AS_PATH list makes loops visible, so such routes are refused."
    },
    {
     "q": "What is the difference between eBGP and iBGP?",
     "options": [
      "eBGP is encrypted, iBGP is not",
      "eBGP is between different ASes, iBGP is inside one AS",
      "eBGP is wireless only",
      "There is no difference"
     ],
     "answer": 1,
     "why": "External BGP crosses AS borders; internal BGP spreads routes within one AS."
    },
    {
     "q": "Which transport does BGP use?",
     "options": [
      "UDP port 53",
      "ICMP",
      "TCP port 179",
      "Ethernet broadcasts"
     ],
     "answer": 2,
     "why": "BGP sessions run over reliable TCP connections on port 179."
    },
    {
     "q": "Why might an ISP choose a longer AS_PATH for some traffic?",
     "options": [
      "BGP always prefers longer paths",
      "Longer paths are always faster",
      "Policy, such as preferring a cheaper provider link",
      "It is a configuration error in every case"
     ],
     "answer": 2,
     "why": "BGP is policy-driven; cost and business agreements can outweigh path length."
    }
   ]
  },
  {
   "id": "a7-6",
   "title": "NAT and PAT: Sharing One Public Address",
   "topics": [
    "Static NAT",
    "Dynamic NAT",
    "PAT overload",
    "Port forwarding",
    "NAT64 concept"
   ],
   "concept": [
    "Private addresses such as 192.168.1.10 cannot be routed on the Internet, so the edge router translates them to a public address using Network Address Translation. In static NAT, one private address always maps to one public address, which suits a server that must be reachable. In dynamic NAT, private addresses borrow from a pool of public addresses for as long as they are active. The form used in almost every home and office is PAT, also called NAT overload: many private devices share one public address, and the router tells their sessions apart by rewriting the source port number and remembering each mapping in a NAT table.",
    "Port forwarding is the reverse trick for incoming traffic: the router is told that connections arriving on, say, public port 443 go to the private web server 192.168.1.20 port 443, so outsiders can reach one chosen internal service. NAT also gives a side benefit of hiding internal addresses, but it is not a firewall by itself. As IPv6 grows, NAT64 helps IPv6-only devices reach IPv4 servers by translating between the two families, usually together with DNS64, which invents an IPv6 answer for an IPv4-only name."
   ],
   "facts": [
    [
     "Static NAT",
     "A fixed one-to-one mapping between a private address and a public address."
    ],
    [
     "Dynamic NAT",
     "Private addresses temporarily borrow public addresses from a configured pool."
    ],
    [
     "PAT overload",
     "Many private hosts share one public IP, separated by translated port numbers."
    ],
    [
     "Port forwarding",
     "Incoming connections on a chosen public port are sent to one private host and port."
    ],
    [
     "NAT64",
     "Translation that lets IPv6-only clients reach IPv4 servers, often paired with DNS64."
    ]
   ],
   "terminal": {
    "task": "Watch live NAT translations while a PC behind the router browses the web.",
    "command": "show ip nat translations",
    "expect": "Lines show protocol, inside global address with port, inside local private address with port, and the outside destination, proving PAT is rewriting addresses and ports."
   },
   "quiz": [
    {
     "q": "Fifty office PCs share one public IP address for web browsing. Which NAT type is this?",
     "options": [
      "PAT, also called NAT overload",
      "Static NAT",
      "NAT64",
      "No NAT is involved"
     ],
     "answer": 0,
     "why": "PAT separates many private hosts sharing one public address by using port numbers."
    },
    {
     "q": "A public web server inside the office must always be reachable at the same public address. Best choice?",
     "options": [
      "Dynamic NAT pool",
      "PAT with no rules",
      "A default route",
      "Static NAT or port forwarding to that server"
     ],
     "answer": 3,
     "why": "A fixed mapping, or forwarding port 443 to the server, keeps it reachable from outside."
    },
    {
     "q": "How does the router know which internal PC a returning web reply belongs to under PAT?",
     "options": [
      "It broadcasts the reply to all PCs",
      "It matches the destination port against its NAT translation table",
      "The switch decides",
      "It guesses by packet size"
     ],
     "answer": 1,
     "why": "Each session has a unique translated port recorded in the NAT table."
    },
    {
     "q": "What does port forwarding do?",
     "options": [
      "Sends incoming connections on a chosen public port to one private host",
      "Speeds up all ports",
      "Forwards email",
      "Changes private addresses into MAC addresses"
     ],
     "answer": 0,
     "why": "It publishes one internal service, such as a camera or server, through the public address."
    },
    {
     "q": "What problem does NAT64 solve?",
     "options": [
      "Slow Wi-Fi",
      "Cable length limits",
      "Password recovery",
      "IPv6-only clients reaching IPv4-only servers"
     ],
     "answer": 3,
     "why": "NAT64 translates between IPv6 and IPv4, usually with DNS64 helping name resolution."
    }
   ]
  },
  {
   "id": "a7-7",
   "title": "WAN Links Between Offices and the Internet",
   "topics": [
    "Leased lines",
    "MPLS",
    "SD-WAN",
    "Broadband and FTTH",
    "4G and 5G backup"
   ],
   "concept": [
    "A WAN connects sites across a city or country using a provider network. The classic option is a leased line: a dedicated, symmetric circuit with guaranteed bandwidth, reliable but expensive and slow to install. MPLS is a provider service where packets are forwarded using short labels; businesses buy MPLS VPNs so their branch offices behave like one private network, with the provider handling routing between sites and offering quality guarantees for voice and video. Both suit organisations that need predictable performance between fixed offices.",
    "Modern designs mix cheaper links. Broadband and FTTH fibre give fast Internet access, often with higher download than upload speed, and an ONT converts the fibre signal at the premises. SD-WAN puts an intelligent overlay on top of several links, such as fibre plus broadband, measures loss, delay and jitter on each, and steers each application onto the best path by policy, usually with encrypted tunnels. A 4G or 5G router is a popular backup: when the main line fails, traffic fails over to mobile data, accepting higher delay and data limits until the fibre returns."
   ],
   "facts": [
    [
     "Leased line",
     "A dedicated provider circuit with guaranteed symmetric bandwidth; reliable and costly."
    ],
    [
     "MPLS",
     "Provider forwarding by labels; sold as a private multi-site VPN with quality guarantees."
    ],
    [
     "SD-WAN",
     "Software overlay that chooses among several links per application using measured quality and policy."
    ],
    [
     "FTTH and ONT",
     "Fibre to the home; the ONT converts the optical signal to Ethernet for the router."
    ],
    [
     "4G/5G backup",
     "Mobile data failover when the main link drops; watch delay, data caps and signal strength."
    ]
   ],
   "terminal": {
    "task": "Trace the path from a branch PC towards the Internet to see the first provider hops.",
    "command": "tracert 8.8.8.8",
    "expect": "Hop 1 is the local gateway, then provider routers appear with rising round-trip times, showing traffic leaving the site over the WAN link."
   },
   "quiz": [
    {
     "q": "A bank wants guaranteed symmetric bandwidth between two fixed offices and accepts high cost. Best fit?",
     "options": [
      "Home broadband",
      "A leased line or MPLS VPN",
      "Guest Wi-Fi",
      "Bluetooth"
     ],
     "answer": 1,
     "why": "Leased lines and MPLS give dedicated, predictable performance between fixed sites."
    },
    {
     "q": "What does SD-WAN add on top of ordinary Internet links?",
     "options": [
      "It removes the need for routers",
      "It makes copper cable longer",
      "It measures link quality and steers each application onto the best path by policy",
      "It assigns MAC addresses"
     ],
     "answer": 2,
     "why": "SD-WAN is an intelligent overlay across several transports, often with encrypted tunnels."
    },
    {
     "q": "What does an ONT do in an FTTH connection?",
     "options": [
      "Boosts Wi-Fi range",
      "Stores passwords",
      "Converts the fibre optical signal to Ethernet for the home router",
      "Replaces the switch"
     ],
     "answer": 2,
     "why": "The optical network terminal is the boundary between provider fibre and home Ethernet."
    },
    {
     "q": "Why is 4G or 5G usually a backup rather than the main office link?",
     "options": [
      "Delay, data limits and variable signal make it less predictable than fibre",
      "It cannot carry IP traffic",
      "It only works at night",
      "It needs a leased line first"
     ],
     "answer": 0,
     "why": "Mobile data is quick to deploy for failover but costly and variable as a primary link."
    },
    {
     "q": "In an MPLS VPN, how does the provider forward customer packets?",
     "options": [
      "By reading email subjects",
      "By Wi-Fi channels",
      "By MAC address of the destination PC",
      "By short labels attached to packets"
     ],
     "answer": 3,
     "why": "Label switching is the core idea of MPLS forwarding inside the provider network."
    }
   ]
  }
 ]
},
{
 "id": "a8",
 "num": 8,
 "title": "Wireless Networking",
 "desc": "Wi-Fi standards, bands and channels, SSIDs, roaming, mesh, site surveys and guest networks, so every corner gets a strong signal.",
 "lessons": [
  {
   "id": "a8-1",
   "title": "Wi-Fi Standards: From 802.11a to Wi-Fi 7",
   "topics": [
    "802.11 a/b/g/n",
    "802.11ac Wi-Fi 5",
    "802.11ax Wi-Fi 6 and 6E",
    "802.11be Wi-Fi 7",
    "Theoretical vs real speed"
   ],
   "concept": [
    "Wi-Fi is defined by the IEEE 802.11 family. The early standards were 802.11b at 11 Mbps and 802.11g at 54 Mbps on the 2.4 GHz band, and 802.11a at 54 Mbps on 5 GHz. 802.11n, renamed Wi-Fi 4, added MIMO multiple antennas and both bands, reaching up to 600 Mbps in theory. 802.11ac, Wi-Fi 5, works only on 5 GHz with wider channels and reached about 6.9 Gbps theoretical. 802.11ax, Wi-Fi 6, improved efficiency in crowded places with OFDMA, which lets one transmission serve several devices at once, and reached about 9.6 Gbps theoretical; Wi-Fi 6E is the same technology extended into the 6 GHz band.",
    "The newest standard, 802.11be or Wi-Fi 7, uses all three bands, channels up to 320 MHz wide, denser 4096-QAM modulation and Multi-Link Operation, where a device uses two bands at the same time, for a theoretical maximum near 46 Gbps. Those headline numbers assume many antennas, the widest channel and a perfect signal; a real phone with two antennas in the next room gets a small fraction of them. Newer access points still talk to older devices, but one slow old device can consume more airtime, so matching client and AP generations matters."
   ],
   "facts": [
    [
     "802.11b and g",
     "2.4 GHz only; 11 Mbps for b and 54 Mbps for g, both now legacy."
    ],
    [
     "Wi-Fi 4 (802.11n)",
     "2.4 and 5 GHz, MIMO antennas, up to 600 Mbps theoretical."
    ],
    [
     "Wi-Fi 5 (802.11ac)",
     "5 GHz only, wider channels, up to about 6.9 Gbps theoretical."
    ],
    [
     "Wi-Fi 6 and 6E (802.11ax)",
     "OFDMA for crowded areas; 6E adds the cleaner 6 GHz band."
    ],
    [
     "Wi-Fi 7 (802.11be)",
     "320 MHz channels, Multi-Link Operation across bands, about 46 Gbps theoretical."
    ]
   ],
   "terminal": {
    "task": "On a Windows laptop connected to Wi-Fi, check which 802.11 standard the connection is using.",
    "command": "netsh wlan show interfaces",
    "expect": "The output lists the SSID, radio type such as 802.11ax, channel, and receive and transmit rates for the current connection."
   },
   "quiz": [
    {
     "q": "Which Wi-Fi generation first added the 6 GHz band?",
     "options": [
      "Wi-Fi 4",
      "Wi-Fi 6E",
      "Wi-Fi 5",
      "Wi-Fi 3"
     ],
     "answer": 1,
     "why": "Wi-Fi 6E is 802.11ax extended into 6 GHz; Wi-Fi 7 also uses it."
    },
    {
     "q": "A phone shows a link rate far below the box speed of the router. The most likely reason is what?",
     "options": [
      "Headline speeds assume many antennas, widest channels and perfect signal",
      "The router is broken",
      "Wi-Fi slows down on weekdays",
      "The SSID is too long"
     ],
     "answer": 0,
     "why": "Theoretical maxima need ideal conditions that real rooms and phones do not provide."
    },
    {
     "q": "What does OFDMA in Wi-Fi 6 improve?",
     "options": [
      "Cable length",
      "Password strength",
      "Battery charging",
      "Efficiency when many devices share the air at once"
     ],
     "answer": 3,
     "why": "OFDMA splits a channel so one transmission can serve several devices together."
    },
    {
     "q": "Which standard is also called Wi-Fi 5?",
     "options": [
      "802.11n",
      "802.11ac",
      "802.11ax",
      "802.11be"
     ],
     "answer": 1,
     "why": "802.11ac is Wi-Fi 5 and works only on the 5 GHz band."
    },
    {
     "q": "What is Multi-Link Operation in Wi-Fi 7?",
     "options": [
      "Connecting two routers with a cable",
      "Two passwords for one SSID",
      "Using two bands at the same time for one connection",
      "A longer Ethernet cable"
     ],
     "answer": 2,
     "why": "MLO lets a Wi-Fi 7 device send and receive over multiple links together."
    }
   ]
  },
  {
   "id": "a8-2",
   "title": "Bands, Channels and Channel Width",
   "topics": [
    "2.4, 5 and 6 GHz bands",
    "Non-overlapping channels",
    "Channel width",
    "DFS channels",
    "Interference"
   ],
   "concept": [
    "Wi-Fi uses three unlicensed bands. The 2.4 GHz band travels farthest and passes walls best, but it is crowded with neighbours, Bluetooth and microwave ovens, and offers only three non-overlapping 20 MHz channels in most plans: 1, 6 and 11. The 5 GHz band is faster with many more channels but has shorter range. The 6 GHz band, used by Wi-Fi 6E and 7, is the cleanest and widest, with the shortest range and only newer devices supported. Choosing a band is a trade between range, speed and crowding.",
    "Each channel is a slice of spectrum, and channel width decides how big the slice is: 20, 40, 80, 160 or, in Wi-Fi 7, 320 MHz. Wider channels carry more data but use up spectrum, overlap neighbours more easily and collect more interference, so offices often use 20 or 40 MHz on 5 GHz to fit many access points. Some 5 GHz channels are DFS channels shared with weather and military radar; an AP using one must listen first and move away if radar appears. Good channel planning means neighbouring APs use different non-overlapping channels, like a checkerboard."
   ],
   "facts": [
    [
     "2.4 GHz channels",
     "Use 1, 6 and 11 at 20 MHz; these three do not overlap each other."
    ],
    [
     "5 GHz band",
     "Many more channels and higher speeds, but shorter range than 2.4 GHz."
    ],
    [
     "6 GHz band",
     "Cleanest spectrum for Wi-Fi 6E and 7; shortest range, newer devices only."
    ],
    [
     "Channel width",
     "Wider means faster for one link but fewer separate channels and more interference."
    ],
    [
     "DFS",
     "Radar-shared 5 GHz channels; the AP must vacate the channel if radar is detected."
    ]
   ],
   "terminal": {
    "task": "List nearby Wi-Fi networks with their channels to see which channels are already crowded.",
    "command": "netsh wlan show networks mode=bssid",
    "expect": "Each network shows its SSID, BSSID, signal percentage, radio type and channel, so overlapping neighbours on the same channel are easy to spot."
   },
   "quiz": [
    {
     "q": "Which three 2.4 GHz channels do not overlap each other?",
     "options": [
      "1, 2 and 3",
      "2, 7 and 12 in every country plan",
      "1, 6 and 11",
      "4, 8 and 12"
     ],
     "answer": 2,
     "why": "Channels 1, 6 and 11 are the standard non-overlapping set at 20 MHz width."
    },
    {
     "q": "A user far from the AP through several walls will usually hold a connection best on which band?",
     "options": [
      "2.4 GHz",
      "6 GHz",
      "5 GHz",
      "All bands behave identically"
     ],
     "answer": 0,
     "why": "Lower frequency signals travel farther and pass obstacles better, at lower speed."
    },
    {
     "q": "Why do offices often avoid 80 or 160 MHz channels on every AP?",
     "options": [
      "Wide channels are illegal indoors",
      "Wide channels need fibre",
      "Phones cannot see wide channels at all",
      "Wide channels leave fewer separate channels, so APs interfere with each other"
     ],
     "answer": 3,
     "why": "Capacity comes from many clean channels; very wide channels waste spectrum in dense areas."
    },
    {
     "q": "What must an AP do on a DFS channel when radar is detected?",
     "options": [
      "Increase power",
      "Stop using that channel and move",
      "Restart all clients",
      "Switch to 2.4 GHz permanently"
     ],
     "answer": 1,
     "why": "DFS rules require Wi-Fi to vacate radar channels promptly."
    },
    {
     "q": "Two neighbouring APs on the same channel cause what problem?",
     "options": [
      "They share airtime and slow each other, a co-channel interference problem",
      "They merge into one AP",
      "Nothing, same channel is always best",
      "Clients get two IP addresses"
     ],
     "answer": 0,
     "why": "Same-channel APs must take turns, cutting capacity; plan channels like a checkerboard."
    }
   ]
  },
  {
   "id": "a8-3",
   "title": "SSID, BSSID, AP Modes, Roaming and Mesh",
   "topics": [
    "SSID and BSSID",
    "AP modes",
    "Roaming",
    "Band steering",
    "Mesh backhaul"
   ],
   "concept": [
    "The SSID is the network name people see, such as SchoolWiFi. The BSSID identifies one specific radio of one access point and is usually that radio MAC address; a building can have one SSID broadcast by fifty APs, each with its own BSSID, forming one extended network. Access points can work in different modes: normal AP mode serving clients, bridge mode linking two wired networks wirelessly, repeater or extender mode rebroadcasting a signal, and client mode connecting a wired device to Wi-Fi. Hiding the SSID does not secure a network, because the name still appears in client traffic.",
    "When you walk through a building, your phone decides when to roam from one AP to another; helpers such as 802.11k, 802.11v and 802.11r give the phone neighbour information and fast secure handover so calls do not drop. Band steering nudges dual-band devices from crowded 2.4 GHz onto 5 or 6 GHz. In a mesh system, several nodes cover a home or office and pass traffic between themselves over a backhaul link; a wired Ethernet backhaul is fastest and most reliable, while a wireless backhaul should ideally use a dedicated radio so it does not steal airtime from clients."
   ],
   "facts": [
    [
     "SSID",
     "The human-readable network name; one SSID can be broadcast by many APs."
    ],
    [
     "BSSID",
     "The MAC address identifying one AP radio broadcasting that SSID."
    ],
    [
     "Roaming decision",
     "The client device chooses when to move to a better AP; the network can only assist."
    ],
    [
     "Band steering",
     "Encouraging dual-band clients onto 5 or 6 GHz to relieve crowded 2.4 GHz."
    ],
    [
     "Mesh backhaul",
     "The link between mesh nodes; wired backhaul beats shared wireless backhaul."
    ]
   ],
   "terminal": {
    "task": "Show the exact AP radio your laptop is connected to, not just the network name.",
    "command": "netsh wlan show interfaces",
    "expect": "The output shows both the SSID name and the BSSID MAC address of the AP radio, plus signal strength and channel."
   },
   "quiz": [
    {
     "q": "One SSID is broadcast by 20 APs in a school. How many BSSIDs are there, at minimum?",
     "options": [
      "One",
      "Zero",
      "Two",
      "Twenty, one per AP radio"
     ],
     "answer": 3,
     "why": "Each AP radio has its own BSSID even though they share one SSID name."
    },
    {
     "q": "Who decides when a phone roams to a different AP?",
     "options": [
      "The switch",
      "The phone itself, with help from network features",
      "The Internet provider",
      "The DHCP server"
     ],
     "answer": 1,
     "why": "Roaming is a client decision; 802.11k/v/r only assist and speed it up."
    },
    {
     "q": "What does band steering do?",
     "options": [
      "Steers cables around corners",
      "Blocks old devices",
      "Nudges dual-band devices to 5 or 6 GHz instead of crowded 2.4 GHz",
      "Changes the SSID daily"
     ],
     "answer": 2,
     "why": "Moving capable clients to cleaner bands improves speed for everyone."
    },
    {
     "q": "For a mesh system, which backhaul is best?",
     "options": [
      "Shared wireless on the same radio as clients",
      "Bluetooth",
      "Wired Ethernet backhaul",
      "No backhaul is needed"
     ],
     "answer": 2,
     "why": "Wired backhaul does not consume wireless airtime and is the most reliable."
    },
    {
     "q": "Does hiding the SSID make a network secure?",
     "options": [
      "No, the name still leaks in client traffic and real security comes from WPA2 or WPA3",
      "Yes, completely",
      "Yes, if the name is long",
      "Only on 5 GHz"
     ],
     "answer": 0,
     "why": "Hidden SSIDs are not a security control; encryption and strong passphrases are."
    }
   ]
  },
  {
   "id": "a8-4",
   "title": "Wireless Architectures: Autonomous, Controller and Cloud",
   "topics": [
    "Autonomous APs",
    "Controller-based WLAN",
    "CAPWAP concept",
    "Cloud-managed Wi-Fi",
    "Choosing an architecture"
   ],
   "concept": [
    "In a small network, each access point is autonomous: you log in to every AP and configure its SSID, channel and security by hand. That is fine for two or three APs, but painful and error-prone for fifty. A controller-based design moves the brain to a wireless LAN controller. The APs become lightweight, build a tunnel to the controller using a protocol such as CAPWAP, and receive their configuration, channel plan and roaming help centrally. Change the SSID once on the controller and every AP updates together.",
    "Cloud-managed Wi-Fi puts that controller brain in the vendor cloud: APs check in over the Internet, you configure everything from a web dashboard, and firmware updates and reports are handled for you, while user traffic usually still flows locally. The trade-offs are subscription cost and dependence on the vendor service. A home needs one router or a small mesh; a school or office with many APs wants controller or cloud management so channels, power levels and roaming are coordinated instead of guessed AP by AP."
   ],
   "facts": [
    [
     "Autonomous AP",
     "Configured individually; simple for a few APs, unmanageable at large scale."
    ],
    [
     "Wireless controller",
     "Central brain that configures and coordinates many lightweight APs."
    ],
    [
     "CAPWAP",
     "Protocol APs use to tunnel control, and sometimes data, to the controller."
    ],
    [
     "Cloud-managed",
     "Configuration and monitoring from a vendor cloud dashboard; traffic usually stays local."
    ],
    [
     "Coordination benefit",
     "Central control sets channels and transmit power so APs help instead of fighting."
    ]
   ],
   "terminal": {
    "task": "On a wireless controller, list every access point it manages and check they are all joined.",
    "command": "show ap summary",
    "expect": "Each AP appears with its name, model, IP address, state such as Registered, and the radios it is offering to clients."
   },
   "quiz": [
    {
     "q": "A school has 60 APs and must change the Wi-Fi password. Which design makes this easiest?",
     "options": [
      "Autonomous APs configured one by one",
      "No passwords at all",
      "Turning off Wi-Fi",
      "Controller-based or cloud-managed Wi-Fi with central configuration"
     ],
     "answer": 3,
     "why": "Central management pushes one change to every AP at once."
    },
    {
     "q": "What is CAPWAP used for?",
     "options": [
      "Charging AP batteries",
      "Communication and tunnelling between lightweight APs and their controller",
      "Encrypting email",
      "Assigning IP addresses to phones"
     ],
     "answer": 1,
     "why": "CAPWAP is the control protocol between APs and a wireless LAN controller."
    },
    {
     "q": "In cloud-managed Wi-Fi, where does user traffic usually flow?",
     "options": [
      "Locally at the site, while configuration and monitoring come from the cloud",
      "Through the vendor cloud for every packet",
      "Through a satellite",
      "It does not flow"
     ],
     "answer": 0,
     "why": "The cloud is mainly the management plane; data normally breaks out locally."
    },
    {
     "q": "Why does central coordination of channel and power matter?",
     "options": [
      "It makes APs louder",
      "It changes the SSID colour",
      "It removes the need for cables",
      "It stops neighbouring APs interfering and helps roaming work smoothly"
     ],
     "answer": 3,
     "why": "A planned channel and power layout gives clean cells and predictable roaming."
    },
    {
     "q": "For a single home with one router, which architecture is appropriate?",
     "options": [
      "A large enterprise controller cluster",
      "The router built-in autonomous AP or a small mesh system",
      "MPLS",
      "BGP"
     ],
     "answer": 1,
     "why": "Small networks do not need controller infrastructure; simplicity wins."
    }
   ]
  },
  {
   "id": "a8-5",
   "title": "Site Surveys, Signal Strength and Antennas",
   "topics": [
    "Site survey basics",
    "RSSI and SNR",
    "Dead zones",
    "Antenna types",
    "AP placement"
   ],
   "concept": [
    "A site survey measures real signal instead of guessing. In a predictive survey you model the floor plan in software; in a passive survey you walk with a tool listening to existing APs; in an active survey you also connect and test throughput. The key readings are RSSI, the received signal strength in dBm where numbers closer to zero are stronger, and SNR, the signal-to-noise ratio in decibels. As a guide, about -50 dBm is excellent, -67 dBm is a good target for voice and video, and -80 dBm is weak and unreliable. A strong signal with high noise can still perform badly, which is why SNR matters; around 25 dB or more is healthy.",
    "Dead zones appear behind concrete, metal doors, lift shafts and water tanks, and interference comes from neighbours, microwaves and Bluetooth. Antenna choice shapes coverage: omnidirectional antennas spread signal in all directions for normal rooms, while directional and patch antennas aim signal down corridors or across halls, and higher gain focuses energy rather than creating it. Mount APs on ceilings near the centre of the area they serve, away from metal and corners, and remember capacity: a hall with 200 students needs several APs sharing the load, not one loud AP."
   ],
   "facts": [
    [
     "RSSI",
     "Received signal strength in dBm; -50 is excellent, -67 suits voice, -80 is weak."
    ],
    [
     "SNR",
     "Signal minus noise in dB; about 25 dB or more gives clean, fast connections."
    ],
    [
     "Dead zone",
     "An area with signal too weak to use, often behind concrete, metal or lift shafts."
    ],
    [
     "Omnidirectional antenna",
     "Radiates in all directions; the normal choice for rooms and offices."
    ],
    [
     "Directional antenna",
     "Focuses signal one way, for corridors, halls and outdoor links."
    ]
   ],
   "terminal": {
    "task": "On Linux, check the signal strength of the current Wi-Fi connection in dBm.",
    "command": "iw dev wlan0 link",
    "expect": "The output shows the connected SSID, frequency, and a signal line such as signal: -52 dBm, plus the transmit bitrate."
   },
   "quiz": [
    {
     "q": "Which RSSI reading is the strongest signal?",
     "options": [
      "-80 dBm",
      "-67 dBm",
      "-50 dBm",
      "-95 dBm"
     ],
     "answer": 2,
     "why": "dBm values closer to zero mean a stronger received signal."
    },
    {
     "q": "A classroom shows -55 dBm signal but very slow Wi-Fi, and the noise floor is -60 dBm. What is the likely problem?",
     "options": [
      "The SSID is too short",
      "The AP needs a longer cable",
      "The SNR is only about 5 dB, so interference is drowning the signal",
      "dBm cannot be measured indoors"
     ],
     "answer": 2,
     "why": "Signal minus noise is tiny, so retries destroy throughput despite strong RSSI."
    },
    {
     "q": "Where is the best place to mount an AP for an open classroom?",
     "options": [
      "On the ceiling near the centre of the room",
      "On the floor in a corner behind a metal cabinet",
      "Inside a closed metal rack",
      "Outside the window"
     ],
     "answer": 0,
     "why": "Central ceiling placement gives even coverage with fewer obstacles."
    },
    {
     "q": "A long corridor needs coverage in one direction. Which antenna type fits?",
     "options": [
      "Omnidirectional",
      "No antenna",
      "A longer power cable",
      "Directional or patch antenna"
     ],
     "answer": 3,
     "why": "Directional antennas focus energy where it is needed instead of everywhere."
    },
    {
     "q": "A hall holds 200 students with laptops. Why is one very powerful AP a bad design?",
     "options": [
      "Wi-Fi has a user limit of 10",
      "All 200 share one radio airtime; several APs on different channels share the load",
      "Powerful APs cannot use 5 GHz",
      "Students cannot see loud signals"
     ],
     "answer": 1,
     "why": "Wireless capacity is shared airtime, so density needs more cells, not more power."
    }
   ]
  },
  {
   "id": "a8-6",
   "title": "Guest Networks and Captive Portals",
   "topics": [
    "Guest SSID isolation",
    "Separate subnet and VLAN",
    "Captive portals",
    "Client isolation",
    "Guest network limits"
   ],
   "concept": [
    "A guest network is a separate SSID for visitors that reaches the Internet but not your private devices. Properly built, the guest SSID maps to its own VLAN and subnet, firewall rules allow it to the Internet only, and client isolation stops guest devices from seeing each other. This protects office PCs, printers and servers even if a visitor device is infected, and it keeps the main Wi-Fi password private. Bandwidth limits on the guest network also stop visitors from starving staff traffic.",
    "Many guest networks open a captive portal: after joining, the browser is redirected to a welcome page where the user accepts terms, enters a voucher code, or signs in before full Internet access opens. Hotels, airports and schools use portals for control and legal notice. Portals have limits: devices detect them with test requests, HTTPS sites cannot simply be redirected, and MAC address randomisation on modern phones makes MAC-based remembering unreliable. A portal is an access gate, not encryption; the guest SSID should still use WPA2 or WPA3 where possible."
   ],
   "facts": [
    [
     "Guest isolation",
     "Guests reach the Internet only, never private LAN devices or each other."
    ],
    [
     "Guest VLAN",
     "Guest SSID traffic is placed on its own VLAN and subnet for clean firewall rules."
    ],
    [
     "Captive portal",
     "A web page shown after joining, requiring acceptance, a code or sign-in before access."
    ],
    [
     "Client isolation",
     "Blocks wireless clients on the same SSID from talking directly to each other."
    ],
    [
     "Portal limit",
     "A portal controls access but does not encrypt traffic; still use WPA2 or WPA3."
    ]
   ],
   "terminal": {
    "task": "From a device on the guest SSID, confirm the gateway answers but a private office PC does not.",
    "command": "ping 192.168.50.1",
    "expect": "The guest gateway replies, while pinging a private address such as 192.168.1.20 times out, proving guest isolation is working."
   },
   "quiz": [
    {
     "q": "What is the main purpose of a guest SSID?",
     "options": [
      "Internet access for visitors without access to private devices",
      "Faster Wi-Fi for staff",
      "Hiding the main SSID",
      "Replacing the firewall"
     ],
     "answer": 0,
     "why": "Guests get connectivity while office systems stay unreachable."
    },
    {
     "q": "How is guest traffic usually separated from staff traffic?",
     "options": [
      "By cable colour",
      "By using a longer password",
      "By turning off DHCP",
      "Its own VLAN and subnet with firewall rules allowing Internet only"
     ],
     "answer": 3,
     "why": "Separate VLAN and subnet make clean, enforceable separation."
    },
    {
     "q": "What does a captive portal do?",
     "options": [
      "Encrypts all traffic",
      "Shows a page for terms, voucher or sign-in before Internet access opens",
      "Boosts signal strength",
      "Assigns static IP addresses"
     ],
     "answer": 1,
     "why": "The portal is the gate users pass after joining the guest network."
    },
    {
     "q": "What does client isolation prevent?",
     "options": [
      "Guests joining at all",
      "The AP from rebooting",
      "Guest devices talking directly to each other on the same SSID",
      "Staff using email"
     ],
     "answer": 2,
     "why": "Isolated clients can reach the gateway but not each other."
    },
    {
     "q": "Why can MAC-based portal remembering fail on modern phones?",
     "options": [
      "Phones have no MAC address",
      "Portals block all phones",
      "Phones randomise their MAC address for privacy on Wi-Fi networks",
      "MAC addresses change the SSID"
     ],
     "answer": 2,
     "why": "MAC randomisation means the same phone may appear as a new device."
    }
   ]
  },
  {
   "id": "a8-7",
   "title": "Design Mission: Cover a School Floor",
   "topics": [
    "Coverage and capacity planning",
    "Channel plan",
    "AP count and placement",
    "Roaming overlap",
    "Validating the design"
   ],
   "concept": [
    "Now combine everything to cover a school floor with no dead zone and no channel overlap. Start from the floor plan: mark classrooms, walls, lift shafts and where students gather, then decide how many devices each room holds, because coverage and capacity are different problems. Place APs on ceilings so each cell gives about -67 dBm or better at its edge, with roughly 15 to 20 percent overlap between neighbouring cells so phones can roam before the old signal dies. Too much overlap on the same channel causes interference, so overlap must be paired with a channel plan.",
    "Assign 2.4 GHz channels 1, 6 and 11 in a repeating pattern so neighbours never share, use the many 5 GHz channels at 20 or 40 MHz width, and keep transmit power moderate so cells stay the size you planned. Put staff, students and guests on separate SSIDs mapped to separate VLANs, with the guest SSID isolated and portal-controlled. Finally validate: walk the floor with a survey tool, check RSSI, SNR and roaming in every classroom corner, fix dead zones by moving or adding APs, and record the final channel and power plan in your documentation."
   ],
   "facts": [
    [
     "Cell edge target",
     "About -67 dBm or better at the edge of each cell for reliable voice and video."
    ],
    [
     "Roaming overlap",
     "Roughly 15 to 20 percent overlap between cells so clients can roam in time."
    ],
    [
     "Channel reuse",
     "Neighbouring APs use different non-overlapping channels, repeating 1, 6, 11 on 2.4 GHz."
    ],
    [
     "Capacity planning",
     "Count devices per room; dense rooms need more APs, not louder APs."
    ],
    [
     "Validation survey",
     "Walk and measure RSSI, SNR and roaming after installation; adjust and document."
    ]
   ],
   "terminal": {
    "task": "After installing the school APs, scan from a classroom corner and check channels and signal of your SSIDs.",
    "command": "netsh wlan show networks mode=bssid",
    "expect": "Your SSIDs appear from several BSSIDs on different planned channels with strong signal, and no two strong neighbours share the same channel."
   },
   "quiz": [
    {
     "q": "Why do neighbouring cells need some overlap?",
     "options": [
      "So a moving phone finds the next AP before the current signal dies",
      "To waste spectrum",
      "Overlap is always a mistake",
      "To increase the SSID length"
     ],
     "answer": 0,
     "why": "Roaming needs the next cell audible while the current one still works."
    },
    {
     "q": "Three APs in a row on 2.4 GHz should use which channels?",
     "options": [
      "1, 1 and 1",
      "2, 3 and 4",
      "6, 6 and 11",
      "1, 6 and 11"
     ],
     "answer": 3,
     "why": "1, 6 and 11 are the non-overlapping set, so neighbours do not share airtime."
    },
    {
     "q": "A classroom corner measures -82 dBm. What is the correct response?",
     "options": [
      "Accept it, that is excellent",
      "Move or add an AP, or adjust placement, then re-survey",
      "Rename the SSID",
      "Turn off 5 GHz everywhere"
     ],
     "answer": 1,
     "why": "-82 dBm is too weak for reliable use; the design must change and be re-measured."
    },
    {
     "q": "Why keep AP transmit power moderate instead of maximum?",
     "options": [
      "Oversized cells cause interference and sticky clients that refuse to roam",
      "Maximum power is illegal everywhere",
      "Low power makes passwords stronger",
      "Power does not affect Wi-Fi"
     ],
     "answer": 0,
     "why": "Planned cell size gives clean channels and timely roaming."
    },
    {
     "q": "Staff, students and guests in the school design should be separated how?",
     "options": [
      "One SSID and one subnet for everyone",
      "By hiding all SSIDs",
      "By giving guests the staff password",
      "Separate SSIDs mapped to separate VLANs, with guest isolation"
     ],
     "answer": 3,
     "why": "Separate SSIDs and VLANs let firewall rules treat each group correctly."
    }
   ]
  }
 ]
}
);
if(typeof module!=='undefined'&&module.exports)module.exports=r.PARTA_MODULES;})(typeof window!=='undefined'?window:globalThis);
