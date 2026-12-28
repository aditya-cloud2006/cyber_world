# Prayoglok IoT — Syllabus v2 (draft for discussion)

Goal: a learner starts from zero and can design, build, test and secure a real IoT device.
Rule: every module ends with something that works. Simulation first, then an optional real-kit task.

## What changed from v1
- Programming starts together with the first board (v1 asked for Blink before teaching code).
- Real-world skills added: datasheets, soldering, debugging, power budget, PCB, enclosure, cost and approvals.
- Security habits start in Part A; Part B goes deeper.
- A safety rule in every hardware module.

## Safety rules (shown before any hardware task)
- Low voltage only (USB or small batteries). No mains AC wiring by learners.
- Lithium cells: protected cells and proper charger only; never short, puncture or charge unattended.
- Soldering with ventilation, eye protection and adult supervision for children.
- Test only your own or simulated devices.

## Part A — Build (12 modules)
| # | Module | Covers | Module project |
|---|--------|--------|----------------|
| A0 | Start Here | what IoT is, sense-decide-act, binary basics, units, lab safety | Map a smart home |
| A1 | Circuits | voltage, current, resistance, power, series/parallel, breadboard, multimeter, datasheets | Safe LED |
| A2 | First Code | board, pins, variables, if, loops, functions, serial monitor (MicroPython first) | Button lamp |
| A3 | Inputs | digital, analog/ADC, DHT, PIR, ultrasonic, pull-ups, noise, calibration | Weather station |
| A4 | Outputs | transistor, MOSFET, relay (low voltage), PWM, motors, servo, displays, flyback diode | Auto plant watering |
| A5 | Firmware that lasts | C/C++ (Arduino), non-blocking timing, interrupts, state machines, I2C/SPI/UART, storage, watchdog, Git | Fix buggy firmware |
| A6 | Networks and radios | IP basics (links to Networking), Wi-Fi, BLE, LoRa/LoRaWAN, Zigbee/Thread/Matter, cellular, Modbus/RS485 | Choose the right link |
| A7 | Messaging and cloud | HTTP, JSON, MQTT (topics, QoS, retained, last will), dashboard, database, alerts, device twin | Live dashboard |
| A8 | Power | battery capacity, sleep modes, power budget, solar, regulators | 6-month battery sensor |
| A9 | Gateways and edge | Raspberry Pi, Linux basics, Node-RED, local broker, rules, simple on-device ML | Smart gateway |
| A10 | Make it a product | requirements, schematic, PCB basics, soldering, enclosure (3D), BOM and cost, testing, OTA, approvals | Smart lock prototype |
| A11 | Capstone | own problem, own design, build, test report, demo | Ship your device |

## Part B — Secure (10 modules)
Keep v1's B1-B10. Add:
- B1: map each OWASP IoT Top 10 (2018) item to a lab the learner can fail and then fix.
- B8: DPDP Act 2023 and Rules 2025 (phased; verify current dates).
- B10: ETSI EN 303 645, India TEC consumer-IoT code (voluntary), CCTV essential requirements,
  CERT-In reporting, EU Cyber Resilience Act. Verify each against the official text before writing lessons.

## Lesson pattern
1. One idea, short. 2. Try it in the builder. 3. Break it on purpose and debug. 4. Five-question quiz.
Module = 3D room, 4-6 lessons, 2 labs, 1 project. Depth over lesson count.

## Levels (by what the learner can do, not by XP alone)
- Explorer: explains sense-decide-act.
- Circuit Builder: wires safely and measures.
- Device Programmer: writes firmware for sensors and actuators.
- Connected Maker: sends data and receives commands.
- Product Builder: designs a documented, tested prototype.
- Secure IoT Builder: passes function and security tests.

## Real-kit track (optional)
A small kit (ESP32 or Pico W board, breadboard, LEDs, resistors, button, DHT, PIR, ultrasonic,
servo, small display, multimeter). Each module has one "do it for real" task. Simulation alone
does not teach loose wires, noise or power problems.

## Builder: what is realistic
- v1: our own behaviour-level simulator (parts, wires, simple blocks/script). Works on a static site.
- v2: real code. RP2040/MicroPython and AVR can run in the browser with MIT libraries
  (rp2040js, avr8js). Arduino C++ needs a compile server. Wireless on emulated boards must be checked.
- v3: ESP32 emulation. Today this generally needs a backend (QEMU based); decide later.
- Security tests in a simulator check configuration and behaviour, not real hardware. Say so in reports.

## Learner-made devices
A device = parts + wires + code + settings, saved as one JSON file, run through the same tests.
Custom 3D enclosure (GLB upload) is visual only in the first version.

## 3D models
Every part needs named pin points so wires can snap: empties named `pin_<NAME>`
(pin_VCC, pin_GND, pin_GP15). One scale, origin at bottom centre, low polygon count.

First batch: ESP32 dev board, Pico W, Arduino Uno, breadboard, jumper wires, LED, resistor,
push button, potentiometer, DHT22, PIR, HC-SR04, LDR, soil sensor, buzzer, servo, DC motor,
relay module, MOSFET module, OLED, battery holder, USB cable, multimeter, soldering iron.
The existing library already has: cctv_camera, motion_detector, smoke_detector, siren_alarm, home_gateway.

## Build order
1. One complete slice first: A2 + builder v1 (ESP32-like board, button, LED, serial) + 8 models + pass/fail test.
2. Test with 3-5 real beginners; fix what confuses them.
3. Then A0, A1, A3, A4; then A5-A7 with virtual MQTT; then the rest; Part B last.
