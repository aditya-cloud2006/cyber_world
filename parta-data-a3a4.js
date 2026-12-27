(function(r){'use strict';r.PARTA_MODULES=r.PARTA_MODULES||[];r.PARTA_MODULES.push(
{id:'a3',num:3,title:'Cabling and Physical Layer',desc:'Signals, copper and fibre cables, connectors, wireless media, structured cabling, and power over Ethernet.',lessons:[
{id:'a3-1',title:'Signals: Analog, Digital, and What Weakens Them',topics:['Analog vs digital signals','Attenuation','Noise and distortion','EMI and RFI'],concept:[
'An analog signal changes smoothly, like a wave that rises and falls without steps. A digital signal uses clear separate levels, usually read as 0 and 1. Computers send digital data, but cables and air carry changing electrical, light, or radio signals, so devices must convert data into signals and back again.',
'For example, a phone call over an old analog line can fade and crackle with distance. A digital Ethernet link usually stays clear until errors become too many, then packets are dropped. Attenuation weakens a signal, noise adds unwanted energy, and distortion changes its shape, making the original bits harder to read.'],facts:[
['Analog signal','A smoothly changing signal with many possible values, like a sound wave.'],
['Digital signal','A signal with separate levels that represent bits such as 0 and 1.'],
['Attenuation','Loss of signal strength as it travels through a cable or the air.'],
['Noise','Unwanted electrical or radio energy that can corrupt a signal.'],
['EMI / RFI','Electromagnetic or radio-frequency interference from motors, power lines, or radios.']],terminal:{task:'Check that your network adapter link is up before blaming a cable.',command:'Get-NetAdapter',expect:'Your Ethernet or Wi-Fi adapter shows Status Up and a link speed.'},quiz:[
{q:'Which signal uses separate levels for 0 and 1?',options:['Analog','Digital','Acoustic','Magnetic'],answer:1,why:'Digital signals use distinct levels that a receiver reads as bits.'},
{q:'What is attenuation?',options:['Signal weakening with distance','Signal changing frequency only','Signal becoming stronger','Signal being encrypted'],answer:0,why:'Attenuation is loss of signal strength during travel.'},
{q:'A cable run beside a large motor gets random errors. The likely cause is?',options:['EMI','Attenuation only','A wrong IP address','DNS failure'],answer:0,why:'Motors produce electromagnetic interference that can corrupt nearby copper cables.'},
{q:'Distortion means the signal has?',options:['Become wireless','Gained a MAC address','Been copied','Changed shape'],answer:3,why:'Distortion changes the shape of the signal, so bits may be misread.'},
{q:'Why do digital links often work perfectly, then suddenly drop packets?',options:['Receivers can still read levels until errors pass a limit','Cables store packets','Bits change into analog','Routers remove noise'],answer:0,why:'Clear levels tolerate some damage, but too much noise or loss causes errors.'}]},
{id:'a3-2',title:'Copper Cables: UTP, STP, and Cat5e to Cat8',topics:['UTP vs STP twisted pair','Cat5e, Cat6 and Cat6A speed and distance','Cat7 and Cat8','Choosing copper for 1 Gbps and 10 Gbps'],concept:[
'Most office Ethernet uses twisted-pair copper cable with four pairs of wires. Twisting each pair helps cancel interference. UTP has no metal shield and is cheap and flexible. STP adds shielding for noisy places, but it costs more, is stiffer, and the shield must be grounded correctly to help rather than cause problems.',
'Cat5e carries 1 Gbps up to 100 metres. Cat6 carries 1 Gbps to 100 metres and 10 Gbps only to about 55 metres. Cat6A carries 10 Gbps to 100 metres. Cat7 is shielded 10 Gbps cable, while Cat8 carries 25 or 40 Gbps but only to 30 metres, mainly inside data centres.'],facts:[
['UTP','Unshielded twisted pair; the common, low-cost office Ethernet cable.'],
['STP','Shielded twisted pair; extra metal shielding for high-interference areas.'],
['Cat5e','1 Gbps up to 100 m, rated to 100 MHz.'],
['Cat6A','10 Gbps up to 100 m, rated to 500 MHz.'],
['Cat8','25 or 40 Gbps up to 30 m, rated to 2000 MHz, for data centres.']],terminal:{task:'Check the negotiated speed of your wired link.',command:'Get-NetAdapter',expect:'LinkSpeed shows a value such as 1 Gbps for a healthy gigabit link.'},quiz:[
{q:'What speed and distance does Cat5e support?',options:['10 Gbps to 100 m','1 Gbps to 100 m','40 Gbps to 30 m','100 Mbps to 10 m'],answer:1,why:'Cat5e is rated for 1 Gbps over a 100 metre channel.'},
{q:'An office needs 10 Gbps over 90 metres of copper. Best choice?',options:['Cat8','Cat5e','Cat6','Cat6A'],answer:3,why:'Cat6A supports 10 Gbps to 100 metres; Cat6 only reaches about 55 metres at 10 Gbps.'},
{q:'Why are the wires twisted in pairs?',options:['To help cancel interference','To carry power only','To change the colour code','To save copper'],answer:0,why:'Twisting helps the two wires reject outside interference.'},
{q:'Cat8 is mainly used where?',options:['Home phone lines','Short data-centre links up to 30 m','Satellite links','Long city links'],answer:1,why:'Cat8 gives 25 or 40 Gbps but only over 30 metres.'},
{q:'When is STP a good choice over UTP?',options:['For every home cable','When no grounding is possible','For fibre links','Near strong electrical interference'],answer:3,why:'Shielding helps in noisy areas when it is installed and grounded correctly.'}]},
{id:'a3-3',title:'Connectors and Wiring: RJ45, T568A/B, RJ11',topics:['RJ45 connector','T568A vs T568B pin order','Straight-through vs crossover cables','RJ11 connector'],concept:[
'The RJ45 plug ends most Ethernet cables. It has eight pins for four twisted pairs, so it is also called 8P8C. Two colour orders are standard: T568A and T568B. They differ only by swapping the green and orange pairs. One building should use one standard everywhere, and T568B is the most common choice today.',
'If both ends use the same order, the cable is straight-through, used from a PC to a switch. If one end is T568A and the other is T568B, it is a crossover cable, once needed between two PCs. Modern ports use Auto-MDIX and adjust automatically. RJ11 is the smaller plug used for telephones and DSL.'],facts:[
['RJ45 (8P8C)','Eight-pin connector used for Ethernet twisted-pair cable.'],
['T568B order','White-orange, orange, white-green, blue, white-blue, green, white-brown, brown.'],
['T568A order','White-green, green, white-orange, blue, white-blue, orange, white-brown, brown.'],
['Straight-through','Same wiring order on both ends; PC to switch is the classic use.'],
['RJ11','Smaller connector for telephone and DSL lines, usually 6P2C or 6P4C.']],terminal:{task:'Ping your default gateway to test the cable and link end to end.',command:'ping 192.168.1.1',expect:'Four replies with low time values mean the physical link works.'},quiz:[
{q:'How many pins does an RJ45 Ethernet plug have?',options:['4','6','8','12'],answer:2,why:'RJ45 is an 8P8C connector with eight pins for four pairs.'},
{q:'What is the difference between T568A and T568B?',options:['Green and orange pairs swap','Only the plug size','T568A has six wires','Blue and brown pairs swap'],answer:0,why:'The green and orange pairs change places between the two standards.'},
{q:'A cable wired T568B on both ends is called?',options:['Rollover','Crossover','Coaxial','Straight-through'],answer:3,why:'The same order on both ends makes a straight-through cable.'},
{q:'Crossover cables were traditionally used to connect?',options:['Switch to patch panel','Modem to telephone socket','PC directly to PC','PC to switch'],answer:2,why:'Two similar devices needed transmit and receive pairs crossed; Auto-MDIX now handles this.'},
{q:'Which connector is used for a normal telephone line?',options:['RJ45','LC','SC','RJ11'],answer:3,why:'RJ11 is the smaller plug used for telephones and DSL.'}]},
{id:'a3-4',title:'Fibre Optic Cable and Transceivers',topics:['Single-mode vs multi-mode fibre','LC, SC and ST connectors','SFP, SFP+ and QSFP transceivers','Choosing fibre for long links'],concept:[
'Fibre optic cable carries pulses of light through thin glass instead of electricity through copper. It is immune to electromagnetic interference, cannot be tapped easily, and reaches far longer distances. Single-mode fibre has a tiny 9 micrometre core and uses laser light for kilometres. Multi-mode fibre has a wider core for shorter links inside buildings.',
'For a 2 kilometre link between buildings, single-mode fibre is the right choice. Common connectors are small duplex LC, square push-pull SC, and older round bayonet ST. Switches accept pluggable transceivers: SFP for 1 Gbps, SFP+ for 10 Gbps, and QSFP types for 40 Gbps and faster server and backbone links.'],facts:[
['Single-mode (OS2)','9 micrometre core, laser light, reaches many kilometres.'],
['Multi-mode (OM3/OM4)','50 micrometre core, shorter building links; OM4 reaches 400 m at 10 Gbps.'],
['LC connector','Small duplex fibre connector, very common on SFP modules.'],
['SFP / SFP+','Pluggable transceivers for 1 Gbps and 10 Gbps links.'],
['QSFP+ / QSFP28','Pluggable transceivers for 40 Gbps and 100 Gbps links.']],terminal:{task:'Confirm your adapter is connected after a fibre or copper link change.',command:'ipconfig',expect:'The adapter shows an IP address instead of Media disconnected.'},quiz:[
{q:'Which fibre should connect two buildings 2 km apart?',options:['Multi-mode OM1','Single-mode','Cat6A','Coaxial'],answer:1,why:'Single-mode fibre with laser light easily covers kilometres.'},
{q:'What is a major advantage of fibre over copper?',options:['It is always cheaper','It needs no connectors','It carries PoE','It is immune to EMI'],answer:3,why:'Light in glass is not disturbed by electromagnetic interference.'},
{q:'Which transceiver gives a 10 Gbps link?',options:['SFP+','ST','SFP','RJ11'],answer:0,why:'SFP+ is the 10 Gbps pluggable transceiver; SFP is 1 Gbps.'},
{q:'The LC connector is best described as?',options:['Eight-pin copper plug','Telephone plug','Large round bayonet','Small duplex connector'],answer:3,why:'LC is the small duplex connector common on SFP modules.'},
{q:'Multi-mode fibre is normally chosen for?',options:['Satellite uplinks','Power delivery','Undersea cables','Short links inside a building'],answer:3,why:'Its wider core suits shorter, lower-cost building links.'}]},
{id:'a3-5',title:'Coaxial Cable and Wireless Media',topics:['Coaxial cable, cable TV and DOCSIS','Radio and microwave links','Infrared and satellite links','Bluetooth (IEEE 802.15)'],concept:[
'Coaxial cable has a centre copper wire, insulation, a braided metal shield, and an outer jacket. The shield protects the signal well, so coax still lives in cable television and DOCSIS cable-modem Internet using RG6 cable. Older RG58 coax once carried Ethernet in offices, but twisted pair and fibre replaced it for computer networks.',
'Wireless media need no cable at all. Radio carries Wi-Fi through walls over short ranges. Microwave links beam between dishes with clear line of sight over kilometres. Infrared needs direct line of sight over metres, like a TV remote. Satellites cover huge areas with higher delay, and Bluetooth, IEEE 802.15, connects nearby personal devices.'],facts:[
['Coaxial cable','Centre wire plus braided shield; RG6 is used for cable TV and DOCSIS.'],
['DOCSIS','Standard that carries Internet data over cable television coax networks.'],
['Microwave link','Focused radio beam between dishes, needs clear line of sight.'],
['Infrared','Short-range light link that needs line of sight, blocked by walls.'],
['Bluetooth (802.15)','Short-range radio for personal devices such as headsets and keyboards.']],terminal:{task:'Check your wireless adapter status and speed.',command:'netsh wlan show interfaces',expect:'State shows connected, with your SSID, signal strength, and rates.'},quiz:[
{q:'Where does coaxial cable still commonly live today?',options:['Cable TV and DOCSIS Internet','Fibre patch panels','Bluetooth headsets','Inside every laptop'],answer:0,why:'RG6 coax still carries cable television and cable-modem Internet.'},
{q:'Which wireless medium is blocked by a wall and needs line of sight over metres?',options:['Bluetooth','Radio','Infrared','Satellite'],answer:2,why:'Infrared light cannot pass through walls.'},
{q:'A microwave link between two office roofs requires?',options:['A copper path','Clear line of sight','An RJ11 plug','A patch panel'],answer:1,why:'Microwave beams travel in straight lines between dishes.'},
{q:'Bluetooth is defined by which IEEE family?',options:['802.1Q','802.3','802.11','802.15'],answer:3,why:'Bluetooth belongs to IEEE 802.15 wireless personal area networks.'},
{q:'A key drawback of geostationary satellite Internet is?',options:['High delay from the long distance','It needs coax','It only works indoors','No coverage'],answer:0,why:'The signal travels about 36,000 km each way, adding noticeable latency.'}]},
{id:'a3-6',title:'Structured Cabling: Runs, the 100 m Rule, Labels',topics:['Horizontal and vertical (backbone) runs','The 100 metre channel rule','Labelling and cable maps','Patch panels and neat installation'],concept:[
'Structured cabling is a planned wiring system for a whole building, not random cables. Horizontal runs go from wall outlets to the wiring closet on the same floor. Vertical or backbone runs connect floors and buildings, often with fibre. A patch panel in the closet gives every outlet a fixed, labelled home that is easy to change.',
'Ethernet copper channels must not exceed 100 metres in total: up to 90 metres of fixed cable plus 10 metres of patch cords. Every cable is labelled at both ends, and a cable map records where each run starts and ends. Good labels turn a fault hunt from hours of guessing into minutes of checking.'],facts:[
['Horizontal run','Cable from a wall outlet to the wiring closet on the same floor.'],
['Backbone run','Vertical cable connecting floors or buildings, often fibre.'],
['100 m rule','Maximum copper Ethernet channel: 90 m fixed cable plus 10 m patch cords.'],
['Patch panel','Panel where fixed cables terminate so ports can be patched neatly.'],
['Cable map','Document showing where every labelled cable starts and ends.']],terminal:{task:'Ping a distant office PC to prove a long structured run works.',command:'ping 192.168.1.50',expect:'Replies arrive with no loss if the run and patching are correct.'},quiz:[
{q:'What is the maximum total length of a copper Ethernet channel?',options:['90 m','100 m','185 m','55 m'],answer:1,why:'The channel limit is 100 metres including patch cords.'},
{q:'How is the 100 m channel normally split?',options:['30 m fixed plus 70 m patch','50 m fixed plus 50 m patch','90 m fixed plus 10 m patch','100 m fixed plus 10 m patch'],answer:2,why:'Standards allow 90 metres of fixed cabling and 10 metres of patch cords.'},
{q:'A cable connecting two floors is called a?',options:['Patch cord','Backbone (vertical) run','Crossover cable','Horizontal run'],answer:1,why:'Backbone cabling links wiring closets between floors or buildings.'},
{q:'Why label both ends of every cable?',options:['So faults can be traced quickly','To increase speed','To block interference','For decoration'],answer:0,why:'Labels plus a cable map make tracing and repairs fast and safe.'},
{q:'What does a patch panel do?',options:['Boosts Wi-Fi','Terminates fixed cables for neat, flexible patching','Converts fibre to copper','Provides battery power'],answer:1,why:'Fixed runs end at the panel; short patch cords connect them to switches.'}]},
{id:'a3-7',title:'Power: PoE, UPS, Heat, and Static',topics:['PoE standards 802.3af, 802.3at, 802.3bt','UPS sizing basics','Heat and environment','ESD protection'],concept:[
'Power over Ethernet sends DC power on the same cable as data, so one cable runs a ceiling access point or camera. IEEE 802.3af supplies up to 15.4 watts, 802.3at (PoE+) up to 30 watts, and 802.3bt (PoE++) up to 60 or 90 watts for hungrier devices. The switch or an injector provides the power.',
'A UPS keeps network gear alive during power cuts; size it by adding device watts and choosing enough volt-amperes and battery runtime. Heat shortens equipment life, so racks need airflow and cool rooms. Static electricity (ESD) can silently damage boards, so use a grounded wrist strap and touch metal before handling cards or memory.'],facts:[
['802.3af (PoE)','Up to 15.4 W from the switch, about 12.95 W at the device.'],
['802.3at (PoE+)','Up to 30 W from the switch, about 25.5 W at the device.'],
['802.3bt (PoE++)','Up to 60 W (Type 3) or 90 W (Type 4) for demanding devices.'],
['UPS sizing','Add device watts, then choose VA rating and battery runtime above that load.'],
['ESD','Electrostatic discharge; static sparks that can damage electronic boards.']],terminal:{task:'Check that a PoE-powered access point answers on the network.',command:'ping 192.168.1.10',expect:'Replies show the access point has both power and data on its cable.'},quiz:[
{q:'Which PoE standard supplies up to 30 watts?',options:['802.3bt Type 4','802.11ax','802.3af','802.3at'],answer:3,why:'802.3at, called PoE+, supplies up to 30 watts from the switch.'},
{q:'A PTZ camera needs 50 watts over Ethernet. Which standard fits?',options:['None, PoE cannot do this','802.3af','802.3at','802.3bt'],answer:3,why:'802.3bt PoE++ supplies 60 or 90 watts depending on type.'},
{q:'What is the first step in sizing a UPS?',options:['Pick the biggest battery','Add up the watts of the protected devices','Count the cables','Measure cable length'],answer:1,why:'Total load in watts decides the VA rating and runtime you need.'},
{q:'Why wear a grounded wrist strap when fitting a network card?',options:['To prevent ESD damage','To increase speed','To avoid EMI from motors','To look professional'],answer:0,why:'The strap safely drains static charge before it can damage the board.'},
{q:'A rack room keeps overheating. The most likely result is?',options:['No effect','Faster links','Shorter equipment life and shutdowns','Better PoE'],answer:2,why:'Heat stresses electronics, causing failures and protective shutdowns.'}]}
]},
{id:'a4',num:4,title:'Models, Protocols and Data Link Layer',desc:'OSI and TCP/IP models, encapsulation, Ethernet frames, media access, error detection, and switching.',lessons:[
{id:'a4-1',title:'The OSI Model: Seven Layers',topics:['All seven OSI layers in order','What each layer does','Examples at each layer','Why layered models help troubleshooting'],concept:[
'The OSI model splits networking into seven layers so each job can be understood and fixed separately. From bottom to top they are Physical, Data Link, Network, Transport, Session, Presentation, and Application. Lower layers move bits and frames across cables, while upper layers organise conversations, formats, and the services people actually use every day.',
'For example, opening a website uses HTTP at the Application layer, formatting and encryption ideas at Presentation, a managed dialogue at Session, TCP at Transport, IP at Network, Ethernet and MAC addresses at Data Link, and electrical or light signals at Physical. If a cable is unplugged, start checking at layer one.'],facts:[
['Layer 1 Physical','Cables, signals, connectors, and raw bits.'],
['Layer 2 Data Link','Frames, MAC addresses, and local delivery; switches work here.'],
['Layer 3 Network','Packets, IP addresses, and routing between networks.'],
['Layer 4 Transport','Segments, TCP or UDP, ports, and end-to-end delivery.'],
['Layers 5-7','Session manages dialogues, Presentation formats data, Application serves users.']],terminal:{task:'Test layer 3 reachability to another device with ping.',command:'ping 192.168.1.1',expect:'Replies prove physical, data link, and network layers are working.'},quiz:[
{q:'Which OSI layer uses MAC addresses?',options:['Network','Transport','Physical','Data Link'],answer:3,why:'Layer 2, the Data Link layer, delivers frames using MAC addresses.'},
{q:'Routers mainly work at which layer?',options:['Layer 3','Layer 7','Layer 1','Layer 2'],answer:0,why:'Routers forward packets by IP address at the Network layer.'},
{q:'What is the correct order from bottom to top?',options:['Network, Physical, Transport, Data Link','Application, Physical, Network, Session','Data Link, Physical, Session, Network','Physical, Data Link, Network, Transport'],answer:3,why:'The stack rises Physical, Data Link, Network, Transport, Session, Presentation, Application.'},
{q:'TCP and UDP belong to which layer?',options:['Session','Presentation','Transport','Data Link'],answer:2,why:'TCP and UDP are Transport layer protocols using port numbers.'},
{q:'A link light is off. Troubleshooting should start at?',options:['Presentation layer','Application layer','Physical layer','Session layer'],answer:2,why:'No link light points to cable, port, or power problems at layer 1.'}]},
{id:'a4-2',title:'The TCP/IP Model: Four Layers',topics:['Four TCP/IP layers','Mapping TCP/IP to OSI','Protocols at each layer','Why TCP/IP won the Internet'],concept:[
'The TCP/IP model describes the real Internet in four layers: Link, Internet, Transport, and Application. The Link layer covers OSI layers one and two, such as Ethernet and Wi-Fi. The Internet layer is IP, moving packets between networks. Transport uses TCP or UDP, and Application holds HTTP, DNS, and other user services.',
'When you load a page, HTTP sits in the Application layer, TCP in Transport, IP in Internet, and Ethernet or Wi-Fi in Link. OSI is mainly a teaching and troubleshooting model, while TCP/IP is the working model of the Internet. Knowing both lets you map any protocol to its job quickly and clearly.'],facts:[
['Link layer','Ethernet and Wi-Fi; covers OSI Physical and Data Link.'],
['Internet layer','IP addressing and routing; matches OSI Network layer.'],
['Transport layer','TCP for reliable delivery, UDP for fast simple delivery.'],
['Application layer','HTTP, DNS, SMTP and other services; covers OSI layers 5 to 7.'],
['TCP vs UDP','TCP checks and resends; UDP sends without delivery guarantees.']],terminal:{task:'List active TCP and UDP connections and listening ports.',command:'netstat -an',expect:'You see TCP connections and UDP endpoints with local and foreign addresses.'},quiz:[
{q:'How many layers does the TCP/IP model have in this course?',options:['7','3','4','5'],answer:2,why:'Link, Internet, Transport, and Application make four layers.'},
{q:'IP belongs to which TCP/IP layer?',options:['Application','Link','Internet','Transport'],answer:2,why:'IP works in the Internet layer, routing packets between networks.'},
{q:'DNS and HTTP sit in which layer?',options:['Application','Internet','Link','Transport'],answer:0,why:'User services such as DNS and HTTP are Application layer protocols.'},
{q:'The TCP/IP Link layer covers which OSI layers?',options:['Layers 5 to 7','Layers 1 and 2','Layer 4 only','Layers 3 and 4'],answer:1,why:'Link combines the OSI Physical and Data Link layers.'},
{q:'Which protocol resends lost data automatically?',options:['IP','Ethernet','UDP','TCP'],answer:3,why:'TCP tracks delivery and retransmits anything that is lost.'}]},
{id:'a4-3',title:'Encapsulation and PDU Names',topics:['Encapsulation step by step','Decapsulation at the receiver','PDU names: data, segment, packet, frame, bits','Headers and trailers'],concept:[
'Encapsulation wraps data layer by layer as it travels down the stack. Application data gains a TCP or UDP header and becomes a segment. The segment gains an IP header and becomes a packet. The packet gains Ethernet MAC addresses and a trailer and becomes a frame, which is finally sent as bits.',
'Imagine posting a letter inside boxes with labels for each handler. The receiving computer reverses the process, called decapsulation: bits become a frame, the frame opens into a packet, the packet into a segment, and the segment back into data for the application. Each layer reads only its own header or trailer.'],facts:[
['Data','The application information before transport wrapping.'],
['Segment','Data plus a TCP or UDP header with port numbers.'],
['Packet','Segment plus an IP header with source and destination IP addresses.'],
['Frame','Packet plus MAC addresses and an FCS trailer for local delivery.'],
['Bits','The final 0s and 1s sent as electrical, light, or radio signals.']],terminal:{task:'Show your IP configuration to see the addresses added to packets.',command:'ipconfig /all',expect:'IPv4 address, gateway, DNS servers, and physical MAC address are listed.'},quiz:[
{q:'What is the PDU at the Transport layer called?',options:['Segment','Bit','Frame','Packet'],answer:0,why:'Transport data with a TCP or UDP header is a segment.'},
{q:'A packet becomes a frame when which header is added?',options:['HTTP header','IP header','MAC address header','TCP header'],answer:2,why:'The Data Link layer adds source and destination MAC addresses.'},
{q:'Decapsulation happens where?',options:['Only on routers','At the receiving device, unwrapping layers','Inside the cable','Before data is created'],answer:1,why:'The receiver strips headers layer by layer to recover the data.'},
{q:'Which PDU travels on the cable as signals?',options:['Bits','Data','Segment','Packet'],answer:0,why:'Frames are converted into bits carried by physical signals.'},
{q:'Port numbers are added in which header?',options:['IP header','FCS trailer','TCP or UDP header','Ethernet header'],answer:2,why:'Transport headers carry source and destination port numbers.'}]},
{id:'a4-4',title:'Ethernet Frames and MAC Addressing',topics:['IEEE 802.3 Ethernet frame structure','MAC address format and OUI','Unicast, multicast and broadcast','Frame size limits'],concept:[
'Ethernet, IEEE 802.3, delivers frames on a local network using MAC addresses. A MAC address is 48 bits written as six hex pairs, such as 3C:7A:9F:12:44:01. The first half identifies the manufacturer, called the OUI. Every network card is burned with a unique MAC address, although software can sometimes change it.',
'An Ethernet frame carries a destination MAC, a source MAC, a type field, the data payload, and a frame check sequence trailer. Unicast goes to one device, multicast to a subscribed group, and broadcast, FF:FF:FF:FF:FF:FF, goes to everyone locally. Standard frames hold 46 to 1500 bytes of payload data.'],facts:[
['MAC address','48-bit hardware address written as six hexadecimal pairs.'],
['OUI','First 24 bits of a MAC address, identifying the manufacturer.'],
['Broadcast MAC','FF:FF:FF:FF:FF:FF, delivered to every device on the local network.'],
['EtherType','Frame field naming the payload protocol, such as IPv4 or IPv6.'],
['FCS','Frame check sequence trailer used to detect damaged frames.']],terminal:{task:'View the MAC addresses your PC has learned on the local network.',command:'arp -a',expect:'A list maps local IP addresses to their physical MAC addresses.'},quiz:[
{q:'How long is a MAC address?',options:['128 bits','32 bits','48 bits','64 bits'],answer:2,why:'MAC addresses are 48 bits, shown as six hex pairs.'},
{q:'Which address is the Ethernet broadcast address?',options:['FF:FF:FF:FF:FF:FF','01:00:5E:00:00:01','192.168.1.255','00:00:00:00:00:00'],answer:0,why:'All ones, FF:FF:FF:FF:FF:FF, means every local device.'},
{q:'Multicast frames are delivered to?',options:['The router only','One device only','Every device always','A subscribed group of devices'],answer:3,why:'Multicast targets a group that has joined that stream.'},
{q:'What does the OUI part of a MAC address identify?',options:['The user','The manufacturer','The IP network','The cable type'],answer:1,why:'The first 24 bits are the organisationally unique identifier of the maker.'},
{q:'What is the largest standard Ethernet payload?',options:['46 bytes','576 bytes','1500 bytes','9000 bytes'],answer:2,why:'Standard Ethernet payloads run from 46 to 1500 bytes.'}]},
{id:'a4-5',title:'Media Access: CSMA/CD and CSMA/CA',topics:['CSMA/CD on wired Ethernet','CSMA/CA on wireless','Collisions and backoff','Collision domains'],concept:[
'When devices share one medium, they need rules for taking turns. Old half-duplex Ethernet used CSMA/CD: listen first, send if quiet, and if two devices send together, detect the collision, stop, wait a random backoff time, and retry. Hubs forced everyone into one shared collision domain, so collisions were common.',
'Wi-Fi cannot reliably detect collisions while sending, so it uses CSMA/CA to avoid them: listen, wait a random time, send, and expect an acknowledgement. Modern full-duplex switch ports send and receive at once, so each port is its own collision domain and CSMA/CD is no longer needed on switched wired links.'],facts:[
['CSMA/CD','Carrier sense multiple access with collision detection; classic wired Ethernet.'],
['CSMA/CA','Collision avoidance version used by Wi-Fi, with acknowledgements.'],
['Collision','Two signals overlapping on a shared medium, damaging both frames.'],
['Backoff','Random waiting time before retrying after a collision.'],
['Collision domain','Set of devices whose frames can collide with each other.']],terminal:{task:'Ping the gateway repeatedly to see a clean, collision-free switched link.',command:'ping 192.168.1.1 -n 10',expect:'Ten replies with 0 percent loss on a healthy full-duplex link.'},quiz:[
{q:'CSMA/CD is used by which classic technology?',options:['Half-duplex wired Ethernet','Fibre backbone only','Bluetooth','Wi-Fi'],answer:0,why:'Wired Ethernet originally detected collisions on shared media.'},
{q:'Why does Wi-Fi use CSMA/CA instead of CD?',options:['Collisions never happen on Wi-Fi','It is faster','Radios cannot reliably detect collisions while sending','It has no MAC addresses'],answer:2,why:'A sending radio cannot hear a weaker colliding signal, so Wi-Fi avoids collisions.'},
{q:'After a collision, devices wait a random time called?',options:['Timeout','Backoff','Latency','Jitter'],answer:1,why:'Random backoff stops the same devices colliding again together.'},
{q:'A hub creates how many collision domains?',options:['One per cable colour','One per port','One shared domain for all ports','None'],answer:2,why:'A hub repeats everything, so all its ports share one collision domain.'},
{q:'On a full-duplex switch port, collisions are?',options:['Normal','Eliminated, each port is its own domain','Only on Tuesdays','Constant'],answer:1,why:'Separate send and receive paths remove collisions on switched links.'}]},
{id:'a4-6',title:'Error Detection and Flow Control',topics:['Parity bits','Checksums','CRC and the FCS','Flow control basics'],concept:[
'Error detection lets a receiver notice damaged data. A parity bit makes the count of 1 bits even or odd, catching single-bit errors cheaply. A checksum adds up the data words, as IP and TCP do. CRC, cyclic redundancy check, runs a strong polynomial calculation and is stored in the Ethernet frame check sequence.',
'For example, if noise flips one bit in a frame, the receiver CRC result will not match the FCS, so the frame is dropped and TCP later resends the data. Flow control stops a fast sender overwhelming a slow receiver, using methods such as sliding windows in TCP and pause frames in Ethernet.'],facts:[
['Parity','One extra bit making the number of 1 bits even or odd.'],
['Checksum','Sum of data words sent with the data for a quick error check.'],
['CRC','Cyclic redundancy check; strong calculation stored in the Ethernet FCS.'],
['Error handling','Ethernet drops bad frames; TCP retransmits lost data end to end.'],
['Flow control','Sender pacing, such as TCP sliding windows, so receivers are not flooded.']],terminal:{task:'Check interface error statistics for damaged frames.',command:'netstat -e',expect:'Bytes and packets are shown with error and discard counts, ideally near zero.'},quiz:[
{q:'Which error check does Ethernet store in the FCS?',options:['Parity','CRC','Checksum only','Hash of the password'],answer:1,why:'The frame check sequence holds a cyclic redundancy check value.'},
{q:'A parity bit can reliably catch?',options:['Missing cables','Wrong IP addresses','Every error','Single-bit errors'],answer:3,why:'Parity detects an odd number of flipped bits, simplest for one bit.'},
{q:'What happens to an Ethernet frame that fails its CRC?',options:['It is forwarded anyway','It is dropped','It becomes a broadcast','It is repaired'],answer:1,why:'Bad frames are discarded; higher layers such as TCP resend if needed.'},
{q:'Flow control exists to prevent?',options:['Collisions on fibre','A fast sender overwhelming a slow receiver','Wrong MAC addresses','Cable attenuation'],answer:1,why:'Pacing the sender protects receiver buffers from overflow.'},
{q:'TCP sliding window is an example of?',options:['Flow control','Encapsulation','Media access','Error detection'],answer:0,why:'The window limits unacknowledged data, pacing the sender.'}]},
{id:'a4-7',title:'Switching, MTU, and Duplex Problems',topics:['MAC table learning, flooding and forwarding','Broadcast domains','MTU and jumbo frames','Duplex mismatch'],concept:[
'A switch learns by watching source MAC addresses and recording which port each came from in its MAC table. Known unicast frames go out of only the right port. Unknown unicast and broadcast frames are flooded to all ports except the incoming one. All ports of a switch share one broadcast domain unless VLANs divide it.',
'MTU is the largest payload a link carries, normally 1500 bytes for Ethernet. Jumbo frames near 9000 bytes cut overhead in server rooms, but every device on the path must support them. A duplex mismatch, one side full and one half, causes late collisions, CRC errors, and a mysteriously slow link.'],facts:[
['MAC table','Switch memory mapping learned MAC addresses to ports.'],
['Flooding','Sending a frame out all ports except the incoming one.'],
['Broadcast domain','Area a broadcast frame reaches; VLANs and routers divide it.'],
['MTU / jumbo frames','Standard payload limit is 1500 bytes; jumbo frames reach about 9000.'],
['Duplex mismatch','One end full-duplex and the other half, causing errors and slowness.']],terminal:{task:'Inspect your adapter speed and duplex state.',command:'Get-NetAdapter',expect:'Status is Up and LinkSpeed matches the switch port, such as 1 Gbps.'},quiz:[
{q:'How does a switch learn MAC addresses?',options:['From DNS','From source MAC addresses of arriving frames','From IP addresses','From the cable labels'],answer:1,why:'The switch records each source MAC with the port it arrived on.'},
{q:'A frame for an unknown unicast MAC is?',options:['Dropped','Sent to the router','Flooded to all ports except the incoming one','Returned to sender'],answer:2,why:'Flooding guarantees delivery while the switch learns the location.'},
{q:'What divides a broadcast domain?',options:['A patch panel','A hub','A VLAN or a router','A longer cable'],answer:2,why:'Broadcasts stay inside a VLAN; routers do not forward them.'},
{q:'Jumbo frames require what to work well?',options:['Crossover cables','Half-duplex mode','Only one fast PC','Every device on the path set for the larger MTU'],answer:3,why:'One device with a 1500 byte MTU will drop or fragment jumbo frames.'},
{q:'A link is very slow with many CRC errors after manual speed settings. Suspect?',options:['Duplex mismatch','Wrong SSID','DNS failure','Expired certificate'],answer:0,why:'Full versus half duplex mismatch causes late collisions and CRC errors.'}]}
]}
);if(typeof module!=='undefined'&&module.exports)module.exports=r.PARTA_MODULES;})(typeof window!=='undefined'?window:globalThis);
