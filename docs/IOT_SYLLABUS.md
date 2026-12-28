# Prayoglok IoT Domain — Syllabus and Roadmap (Zero to Hero)

Status: NEXT domain after Networking (Part A + Part B live). This document is the
researched plan. Nothing here is built yet except the preview page `iot.html`.

## The idea in one line
Every learner can build any IoT device — a cybersecurity device or their own
invention — from free virtual parts, program it, connect it, then test it in a
simulated environment and get a pass/fail report, with a real feel and no cost.

## Research basis (sources)
- Cisco Networking Academy IoT path: Introduction to IoT and Digital
  Transformation (6 modules: connected, programmable, data, automation,
  security, opportunities), IoT Fundamentals: Connecting Things, IoT Security,
  Big Data & Analytics, Hackathon — hands-on prototyping + Packet Tracer
  simulation. https://www.cisco.com/site/us/en/learn/training-certifications/training/netacad/index.html
- OWASP IoT Top 10 (2018): I1 weak/hardcoded passwords, I2 insecure network
  services, I3 insecure ecosystem interfaces, I4 lack of secure update,
  I5 outdated components, I6 privacy, I7 insecure data transfer/storage,
  I8 lack of device management, I9 insecure defaults, I10 lack of physical
  hardening. https://owasp.org/projects/internet-of-things?tab=seek-and-understand
- ESP32 / Arduino / MicroPython learning paths: hardware fundamentals, GPIO,
  sensors/actuators, MQTT deep dive (QoS, retained, Last Will), cloud & data,
  projects. https://bigxstar.com/learn/iot
- Protocol comparison MQTT / CoAP / LoRaWAN / Zigbee / BLE / Thread / Matter:
  range, data rate, power, topology, security. https://www.techsystemlab.com/en/tools/iot-protocol-comparison
- AWS IoT Core: MQTT/HTTPS, TLS 1.2/1.3, X.509 client-certificate auth,
  Device Shadow, Device Advisor pre-built connectivity/security tests.
  https://docs.aws.amazon.com/iot/latest/developerguide/protocols.html
  https://docs.aws.amazon.com/iot/latest/developerguide/device-advisor.html
- Hardware security: ESP32 Secure Boot V2 + Flash Encryption (eFuse),
  UART/JTAG debug exposure, SPI flash extraction.
  https://docs.espressif.com/projects/esp-idf/en/release-v5.4/esp32/security/security-features-enablement-workflows.html
- Simulators: Wokwi (browser, ESP32 + virtual Wi-Fi, real libraries, logic
  analyser) vs Tinkercad Circuits (Uno/micro:bit, gentle first lessons).
  https://getfaber.dev/blog/best-arduino-simulator/

Design lesson from research: teach like Cisco (connected -> programmable ->
data -> automation -> security), build like Wokwi (real board, real code,
virtual Wi-Fi), test like AWS Device Advisor (pre-built pass/fail checks),
secure against OWASP IoT Top 10.

## Structure (same pattern as Networking)
- Part A: IoT Devices and Building — 10 modules, 7 lessons each = 70 lessons
- Part B: IoT Security — 10 modules, 5 lessons each = 50 lessons
- Every module: 3D room -> lessons -> hands-on labs -> mission (last lab)
- Device Builder + Test Environment open from Part A module 3 onwards
- Pure English, light theme, progress in browser, XP / ranks / career path

## Part A — IoT Devices and Building
### A1 IoT Foundations
Lessons: What IoT is; Things, people, process, data; IoT architecture layers;
Edge, fog, cloud; IoT in home/city/factory/farm/health; Digital
transformation; Careers and safety rules.
Labs: Sort the Things; Mission: Map a Smart Home.
Room: IoT City Diorama.
### A2 Electronics Basics
Lessons: Voltage, current, resistance; Ohm's law; Series/parallel; Resistors,
capacitors, diodes, transistors; Power and batteries; Breadboard and wiring;
Multimeter skills.
Labs: Light the LED Safely; Mission: Fix the Broken Circuit.
Room: Electronics Bench.
### A3 Boards and Microcontrollers
Lessons: Microcontroller vs computer; Arduino Uno/Nano; ESP32/ESP8266;
Raspberry Pi Pico / Pi; GPIO pins; Analog vs digital; Choosing the right board.
Labs: Blink and Button; Mission: Board Chooser Challenge.
Room: Board Museum. Device Builder unlocks here.
### A4 Sensors
Lessons: Sensor types and accuracy; Temperature/humidity (DHT); Motion (PIR),
distance (ultrasonic); Light, gas, soil, water; GPS and IMU; I2C/SPI/UART buses;
Calibration and noisy data.
Labs: Read and Clean Sensor Data; Mission: Weather Station.
Room: Sensor Wall.
### A5 Actuators and Outputs
Lessons: LEDs and displays; Relays and safe switching; DC/servo/stepper motors;
Buzzers, valves, pumps; Drivers and MOSFETs; PWM control; Fail-safe design.
Labs: Control a Pump Safely; Mission: Smart Door Actuator.
Room: Actuator Workshop.
### A6 Programming Devices
Lessons: Arduino C++ setup/loop; MicroPython basics; Variables, loops, functions
for devices; Non-blocking timing (millis); Interrupts; Libraries and JSON;
Debugging with serial monitor.
Labs: Non-Blocking Firmware; Mission: Firmware Bug Hunt.
Room: Firmware Lab.
### A7 Connectivity
Lessons: Wi-Fi station/AP; Bluetooth and BLE; Zigbee/Thread/Matter;
LoRaWAN and NB-IoT/LTE-M; Ethernet and gateways; Range/power/data trade-offs;
Choosing connectivity.
Labs: Pick the Radio; Mission: Connect the Farm Sensor.
Room: Connectivity Tower.
### A8 IoT Protocols and Cloud
Lessons: MQTT publish/subscribe; Topics, QoS, retained, Last Will; HTTP/REST and
CoAP; WebSockets and dashboards; Cloud IoT (AWS/Azure concepts); Device twin /
shadow; Data storage and charts.
Labs: MQTT Command and Telemetry; Mission: Live Dashboard Device.
Room: Cloud Control Room.
### A9 Building Complete Devices
Lessons: Design brief and requirements; Circuit design; PCB basics;
Enclosure and power design; OTA updates; Testing and QA; Documentation and BOM.
Labs: Design Review; Mission: Build a Smart Lock.
Room: Device Builder Studio.
### A10 IoT Projects Capstone
Lessons: Smart home project; Agriculture project; Health project; City project;
Industrial project; Security device project; Demo and portfolio.
Labs: Project Sprint; Final Exam: Ship Your Device.
Room: Innovation Expo.

## Part B — IoT Security
### B1 IoT Threats and OWASP Top 10
Lessons: Why IoT is attacked; OWASP I1-I5; OWASP I6-I10; Botnets and Mirai
lesson; Risk for home and industry.
Labs: Spot the Weak Device; Mission: OWASP Audit.
Room: Threat Theatre.
### B2 Secure Device Design
Lessons: Secure by default; Unique passwords; Least privilege; Attack surface;
Threat modelling.
Labs: Harden the Defaults; Mission: Redesign the Camera.
Room: Secure Design Studio.
### B3 Identity and Certificates
Lessons: Device identity; X.509 certificates; Mutual TLS; Provisioning;
Revocation and rotation.
Labs: Certificate Connect; Mission: Stop the Clone Device.
Room: Identity Vault.
### B4 Secure Communication
Lessons: TLS/DTLS; MQTT over TLS; BLE/Zigbee security; LoRaWAN keys;
API and app security.
Labs: Encrypt the Telemetry; Mission: Man-in-the-Middle Defence.
Room: Encrypted Tunnel.
### B5 Firmware and OTA Security
Lessons: Signed firmware; Secure boot; Flash encryption; Secure OTA;
Anti-rollback.
Labs: Verify the Update; Mission: Reject the Fake Firmware.
Room: Firmware Vault.
### B6 Hardware Security
Lessons: UART/JTAG debug ports; SPI flash extraction; Secure elements/TPM;
Tamper resistance; Physical hardening (I10).
Labs: Find the Debug Port; Mission: Lock the Board.
Room: Hardware Security Bench.
### B7 Network Defence for IoT
Lessons: Segmentation and VLANs; Firewall rules for devices; Monitoring IoT
traffic; Rogue device detection; Incident response.
Labs: Segment the Smart Home; Mission: Quarantine the Botnet Device.
Room: SOC for Things.
### B8 Privacy and Data Protection
Lessons: Personal data in devices; Consent and purpose; Data minimisation;
Location privacy; India DPDP awareness.
Labs: Privacy Audit; Mission: Fix the Leaky Tracker.
Room: Privacy Office.
### B9 Testing IoT Security
Lessons: Security test plan; Port/service scanning own device; Firmware review;
Fuzzing basics; Responsible disclosure.
Labs: Test Your Own Device; Mission: Full Security Report.
Room: Testing Range. (Own/simulated devices only, always.)
### B10 Secure IoT Capstone
Lessons: Secure architecture; Compliance awareness (ETSI EN 303 645 idea);
Fleet management; Lifecycle and decommissioning; Career roadmap.
Labs: Fleet Defence; Final Exam: Defend the Device Fleet.
Room: Fleet Command.

## Device Catalogue (free virtual parts, real feel)
Boards: Arduino Uno, Nano, Mega; ESP32, ESP32-S3/C3, ESP8266; Raspberry Pi
Pico W, Raspberry Pi; STM32 basics.
Sensors: DHT11/22, BMP280, PIR, HC-SR04 ultrasonic, LDR, MQ gas, soil moisture,
water level, rain, flame, vibration, GPS, MPU6050 IMU, MAX30102 heart rate,
RFID RC522, fingerprint, camera module, microphone, current sensor.
Actuators: LED, RGB/NeoPixel, buzzer, relay, servo, DC motor, stepper, pump,
valve/solenoid lock, LCD/OLED, 7-segment.
Power/comms: battery, solar panel, LoRa module, GSM/NB-IoT, BLE, Zigbee,
Ethernet shield, SD card, RTC.
Ready device templates (build, change, test):
- Security: smart lock, CCTV camera, motion alarm, door/window sensor, GPS
  tracker, RFID access control, smoke/gas alarm, panic button.
- Smart home: smart bulb/switch, thermostat, water tank level, smart curtain,
  energy meter, plant watering.
- Agriculture: soil + pump controller, weather station, cattle tracker.
- Health: heart-rate band, fall detector, medicine reminder.
- City/industrial: smart parking, street light, air-quality monitor, machine
  vibration monitor, cold-chain temperature logger.
- Learner's own device: blank builder, any parts, own name and logic.

## Device Builder + Test Environment (core feature)
Flow: Pick template or blank -> drag parts on bench -> wire pins -> write code
(blocks, Arduino C++, or MicroPython) -> Run simulation (LEDs, motors, displays,
serial monitor, sensor sliders) -> Connect (virtual Wi-Fi/MQTT broker/dashboard)
-> Test Environment scenarios -> Pass/Fail report -> Fix and retest -> Save/share.
Test scenarios (pre-built checks, Device-Advisor style):
1. Power: correct voltage, no short, battery estimate.
2. Wiring: every required pin connected, no floating input, resistor present.
3. Function: sensor reading changes output correctly; edge values.
4. Connectivity: joins Wi-Fi, publishes MQTT, receives command, reconnects.
5. Reliability: Wi-Fi drop, sensor failure, power restart, watchdog.
6. Security (Part B): default password changed, TLS on, debug port locked,
   signed OTA only, no open Telnet.
Report: score, each check PASS/FAIL with plain-English reason and fix hint,
XP, certificate entry. A device is "Pro" only when function + security pass.

## Ranks and careers
Part A: Explorer -> Electronics Beginner -> Board Builder -> Sensor Specialist
-> Firmware Developer -> Connectivity Engineer -> Cloud IoT Developer ->
Device Designer -> IoT Product Builder (Foundation).
Part B: IoT Security Trainee -> Threat Spotter -> Identity Associate ->
Firmware Security Associate -> Hardware Security Associate -> IoT SOC Analyst
(Foundation) -> IoT Security Engineer (Foundation).
Careers named honestly as foundation tracks toward embedded/IoT developer,
IoT support, hardware testing, and IoT security roles. No job guarantee.

## Build order (phases)
Phase 1: iot.html preview + this syllabus (done with marketing page).
Phase 2: Part A dashboard + A1-A3 lessons/labs + Device Builder v1 (bench,
wiring, LED/button/sensor simulation, serial monitor).
Phase 3: A4-A8 + MQTT virtual broker + dashboard + Test Environment v1.
Phase 4: A9-A10 templates (smart lock first) + capstone + certificate.
Phase 5: Part B B1-B10 + security test checks in Test Environment.
Phase 6: Share devices, teacher mode, real-hardware export guide (BOM + code
download for learners who later buy a real ESP32).
