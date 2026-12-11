// ===== knowhow12.js — more one-line pages (what a fault means, inspection limits, numbers to know, who buys what, more codes), a sixth shelf of parts, and a few more complaints =====
const LIB_SHORT2 = `
Fault meanings|FMI 0: Above normal, most severe|fmi 0; data valid but above normal|The reading is real and far too high: an actual overheat, overpressure or overspeed, not a wiring fault. Look for the mechanical cause first.
Fault meanings|FMI 1: Below normal, most severe|fmi 1; data valid but below normal|The reading is real and far too low: actual low oil pressure, low coolant, low fuel pressure. Stop and check the real level or pressure.
Fault meanings|FMI 2: Erratic or incorrect data|fmi 2; intermittent; erratic|The signal jumps about or does not agree with other sensors. Loose connectors, chafed wiring, or a sensor on its way out.
Fault meanings|FMI 3: Voltage above normal|fmi 3; shorted high; voltage high|The circuit reads higher voltage than it can: usually an open wire or unplugged sensor on a pull-up circuit, or a short to power.
Fault meanings|FMI 4: Voltage below normal|fmi 4; shorted low; voltage low|The circuit reads lower voltage than it can: usually a wire rubbed through to ground or a shorted sensor.
Fault meanings|FMI 5: Current below normal, open circuit|fmi 5; open circuit|No current is flowing through an actuator or heater: a broken wire, unplugged connector or burnt-out coil.
Fault meanings|FMI 6: Current above normal, grounded circuit|fmi 6; grounded; short circuit|Too much current: a shorted coil or wire to ground.
Fault meanings|FMI 7: Mechanical system not responding|fmi 7; not responding; stuck|The ECM commanded something and it did not move: a stuck valve, seized actuator, or sooted-up part. Often a real part sale.
Fault meanings|FMI 8: Abnormal frequency or pulse|fmi 8; abnormal frequency|A speed or pulse signal is wrong: sensor gap, damaged tone ring or wiring.
Fault meanings|FMI 9: Abnormal update rate|fmi 9; lost communication; timeout|A module stopped talking on the data link. Check power and ground to that module and the data link wiring.
Fault meanings|FMI 10: Abnormal rate of change|fmi 10; rate of change|The reading changed faster or slower than is physically likely. Sensors that respond slowly, such as an ageing NOx sensor, set this.
Fault meanings|FMI 11: Root cause not known|fmi 11; failure mode not identifiable|The system knows something is wrong but not what. Needs the maker's troubleshooting tree.
Fault meanings|FMI 12: Bad intelligent device|fmi 12; bad device; bad component|A module or smart sensor reports its own internal failure. Usually the part itself, after power and ground are checked.
Fault meanings|FMI 13: Out of calibration|fmi 13; out of calibration|The part needs a reset or calibration with a scan tool, often after replacement.
Fault meanings|FMI 14: Special instructions|fmi 14; special instructions|Meaning depends on the maker; look up the full code.
Fault meanings|FMI 15: Above normal, least severe|fmi 15; high least severe|The reading is a little high. A warning, not yet a derate.
Fault meanings|FMI 16: Above normal, moderately severe|fmi 16; high moderate|The reading is high enough to act on; derates often start here.
Fault meanings|FMI 17: Below normal, least severe|fmi 17; low least severe|The reading is a little low. A warning.
Fault meanings|FMI 18: Below normal, moderately severe|fmi 18; low moderate|The reading is low enough to act on, for example low DEF level or low fuel pressure.
Fault meanings|FMI 19: Received network data in error|fmi 19; network data error|A module is getting bad data from another module. Find the module that owns the sensor and look for its own code.
Fault meanings|FMI 31: Condition exists|fmi 31; condition exists|The fault described by the SPN is present, with no further detail.
Fault codes|SPN 51: Throttle position|51; spn 51; intake throttle position|The intake throttle valve is not where it was commanded. Soot or a failed actuator. Pages: Intake throttle valve.
Fault codes|SPN 96: Fuel level|96; spn 96; fuel gauge|The fuel level sender circuit is open or shorted. Sender or wiring at the tank.
Fault codes|SPN 107: Air filter restriction|107; spn 107; air cleaner restriction|The air filter is plugged, or its sensor has failed. Change the element first.
Fault codes|SPN 109: Coolant pressure|109; spn 109|Coolant pressure is low or the sensor has failed. Check level, cap and water pump.
Fault codes|SPN 164: Injection control pressure|164; spn 164; ICP|High-pressure oil or fuel control pressure is wrong. Sensor, regulator or leaks, by engine.
Fault codes|SPN 167: Charging voltage|167; spn 167; alternator voltage|The alternator output is too low or too high. Belt, alternator, cables.
Fault codes|SPN 177: Transmission oil temperature|177; spn 177|Transmission oil is hot or its sensor has failed. Check oil level and cooler.
Fault codes|SPN 191: Transmission output speed|191; spn 191; output shaft speed|The output shaft speed sensor signal is missing. Sensor or wiring at the back of the transmission.
Fault codes|SPN 558: Idle validation switch|558; spn 558|The pedal's idle switch disagrees with its position sensor. Usually the pedal assembly.
Fault codes|SPN 597: Brake switch|597; spn 597; service brake switch|The brake switch signal is wrong: cruise will not set or brake lights misbehave.
Fault codes|SPN 598: Clutch switch|598; spn 598|The clutch switch signal is wrong: cruise and engine brake will not work.
Fault codes|SPN 627: Power supply|627; spn 627; injector power; ECM power|The ECM saw its supply drop out. Batteries, cables, fuses and ECM power relay before anything else.
Fault codes|SPN 629: Engine control module|629; spn 629; ECM fault|The ECM reports an internal fault. Check powers and grounds, then software, before condemning it.
Fault codes|SPN 630: Calibration memory|630; spn 630|The ECM's programming is corrupt or mismatched. Needs reprogramming.
Fault codes|SPN 636: Engine position sensor|636; spn 636; cam position|The camshaft or engine position signal is missing or erratic. Sensor, gap or wiring.
Fault codes|SPN 647: Fan clutch output|647; spn 647; fan control|The fan solenoid circuit is open or shorted. Solenoid or wiring.
Fault codes|SPN 677: Starter relay|677; spn 677; starter solenoid relay|The starter relay circuit has a fault. Relay or wiring.
Fault codes|SPN 1072: Engine brake output|1072; spn 1072; 1073; jake solenoid|An engine brake solenoid circuit is open or shorted. Solenoid or the harness under the valve cover.
Fault codes|SPN 1127: Turbo boost|1127; spn 1127|Boost is below what the ECM expects. Leaks in boots and cooler first, then the turbo and its actuator.
Fault codes|SPN 1136: ECM temperature|1136; spn 1136|The ECM is running hot. Check its cooling plate where fitted and airflow.
Fault codes|SPN 1176: Compressor inlet pressure|1176; spn 1176|Turbo inlet pressure reads wrong. A plugged air filter or the sensor.
Fault codes|SPN 1231: J1939 network 2|1231; spn 1231; second data link|The second data link has a fault. Wiring, terminating resistors or a module pulling the link down.
Fault codes|SPN 2791: EGR valve control|2791; spn 2791|The EGR valve actuator circuit or motor has a fault. Connector, then valve.
Fault codes|SPN 3464: Throttle actuator|3464; spn 3464; intake throttle actuator|The intake throttle actuator circuit or motor has a fault.
Fault codes|SPN 3509 and 3510: Sensor supply voltage|3509; 3510; 5 volt supply; sensor supply|A 5-volt supply shared by several sensors is pulled high or low. One shorted sensor or wire takes the whole group down: unplug sensors one at a time.
Fault codes|SPN 3597: Injector power supply|3597; spn 3597|The ECM's injector driver supply is out of range. Injector harness, injectors, then ECM.
Fault codes|SPN 3610: DPF outlet pressure|3610; spn 3610|The DPF outlet pressure sensor reads wrong. Sensor and its hose.
Fault codes|SPN 3703: Regeneration inhibited by switch|3703; spn 3703; regen inhibit|Regeneration is being blocked by the inhibit switch. Check the switch is not left on.
Fault codes|SPN 3750: Regeneration conditions not met|3750; spn 3750|A regeneration could not run: often another active fault is blocking it.
Fault codes|SPN 4340, 4342 and 4344: DEF line heaters|4340; 4342; 4344; def line heater|A heated DEF line circuit is open or shorted. The line itself or its relay.
Fault codes|SPN 4376: DEF return valve|4376; spn 4376; reverting valve|The DEF pump's return valve circuit has a fault. Often the pump module.
Fault codes|SPN 5743: SCR temperature module|5743; spn 5743; aftertreatment temperature module|The module that reads the exhaust temperature probes has a fault. Usually replaced as a set with its probes.
Fault codes|SPN 5745: DEF doser heater|5745; spn 5745|The dosing unit's heater circuit has a fault. Wiring, relay or the unit.
Inspection limits|Brake stroke limits|pushrod stroke limit; out of adjustment; stroke chart|Applied stroke at 90 to 100 psi must be under: type 16, 20 and 24 standard 1.75 in; type 16, 20 and 24 long stroke 2 in; type 30 standard 2 in; type 30 long stroke 2.5 in; type 36 2.25 in. At or over is out of adjustment.
Inspection limits|Lining thickness limit|shoe thickness; minimum lining; pad thickness|Drum brake linings: 1/4 inch at the shoe centre on drive and trailer axles; steer axle 3/16 inch for a continuous strip lining, 1/4 inch for blocks. Disc pads: 1/8 inch. Any lining soaked in oil or grease fails.
Inspection limits|Drum and rotor limits|drum wear limit; max diameter; rotor minimum|A drum's maximum diameter is cast into it, typically 0.120 inch over for a 16.5 inch drum (16.620). Cracks through the wall fail. A rotor's minimum thickness is cast on it.
Inspection limits|Tyre tread limits|tread depth; 4/32; 2/32|Steer tyres need 4/32 inch of tread in every major groove; all others 2/32 inch. Exposed cord, bulges and flat tyres are out of service.
Inspection limits|Wheel and rim defects|cracked wheel; elongated holes; loose lug|Cracks, elongated stud holes, missing or loose nuts, and welded repairs put a wheel out of service. Rust streaks from a nut mean it is loose.
Inspection limits|Air loss limits|leak down rate; air loss test|With the engine off and brakes released, a tractor-trailer should lose no more than 3 psi in a minute; with brakes applied, no more than 4 psi. The low-air warning must come on by 55 psi or half the governor cut-out.
Inspection limits|Steering free play limits|steering lash; free play|Free play at the rim of a 20 inch power steering wheel should be under about 5.25 inches; less for smaller wheels. More means worn joints or gear.
Inspection limits|King pin and fifth wheel play|kingpin wear; fifth wheel slack|A trailer kingpin worn more than 1/8 inch, or fifth wheel jaws with more than 1/2 inch of horizontal movement, fail. Cracked plates and missing bolts fail.
Inspection limits|Suspension defects|broken leaf; deflated air bag; loose u-bolt|A quarter or more of the leaves broken, a broken main leaf, a deflated air spring, cracked or missing hangers, and loose U-bolts are out of service.
Inspection limits|Lighting defects|inoperative lamp; out of service lights|At night any one headlight, tail lamp or stop lamp out is a violation; no working stop lamp at the rear, or no turn signal, is out of service. Reflective tape must be present and clean.
Inspection limits|Glad hand and hose defects|chafed hose; air hose defects|Air hoses worn through to the second ply, bulging under pressure, or audibly leaking fail. Glad hand seals must seal.
Inspection limits|Exhaust and fuel leaks|exhaust leak under cab; fuel leak|An exhaust leak forward of or under the cab or sleeper, and any dripping fuel leak or missing fuel cap, are violations.
Inspection limits|Windshield and wiper rules|cracked windshield; wiper violation|Cracks or chips in the driver's sweep area, inoperative wipers and missing washer function are cited.
Inspection limits|Emergency equipment required|triangles; fire extinguisher; spare fuses|Every power unit must carry three reflective triangles, a charged and mounted fire extinguisher rated 5 B:C or more (10 B:C with hazmat), and spare fuses where fuses are used.
Inspection limits|Annual inspection sticker|annual inspection; periodic inspection; inspection decal|Each truck and trailer needs a documented inspection every 12 months. Fleets buy the stickers and forms, and the parts the inspection finds.
Inspection limits|Mud flap and rear guard rules|splash guard law; underride guard; ICC bumper|Most states require flaps behind the rearmost axle. Trailers need a rear impact guard in sound condition, with its certification label.
Numbers to know|Steer axle bearing set|steer bearings; 12000 lb steer; FF axle bearings|Common 12,000 to 13,200 lb steer axle: inner cone HM212049 with cup HM212011, outer cone 3782 with cup 3720. Heavier 14,600 lb axles use 6461A and 6420 inner, 555S and 552A outer. Check against the old numbers.
Numbers to know|Drive axle bearing set|drive bearings; R drive bearings|Common R-spindle drive axle: inner cone 594A with cup 592A, outer cone 580 with cup 572. Check against the old numbers.
Numbers to know|Trailer bearing sets|trailer bearings; TN bearings; TP bearings|TN: inner HM218248 and HM218210, outer HM212049 and HM212011. TP: HM518445 and HM518410 inside and out.
Numbers to know|Common brake shoe numbers|4707; 4515; 4709; 4311; shoe FMSI|4707: 16.5 x 7 Q Plus, the usual drive and trailer shoe. 4515: 16.5 x 7 older Q. 4709: 16.5 x 8.625 Q Plus. 4311: 12.25 x 7.5. 4692 and 4726: Eaton 16.5 x 7. Steer axles commonly take 15 x 4 or 16.5 x 5 shoes: go by the number on the old lining.
Numbers to know|Common brake chamber sizes|3030; 3036; 2424; type 30; type 24; type 20|Drives and trailers: 30/30 spring brake, standard or long stroke. Steers: type 20 or 24 service chamber. Heavy vocational: 30/36. Disc brakes take their own chambers.
Numbers to know|Common slack adjuster sizes|1.5 28 spline; 1.5 10 spline; slack sizes|Drive and trailer: 1.5 inch 28 spline, 5.5 or 6 inch arm. Steer: 1.5 inch 28 spline or 1.25 inch 10 spline. Count the splines and measure centre to centre.
Numbers to know|Common wheel sizes|22.5 x 8.25; 24.5 x 8.25; 22.5 x 12.25|22.5 x 8.25 and 24.5 x 8.25 for duals and steers; 22.5 x 12.25 or 13 for wide singles. Ten studs on an 11.25 inch circle, 285.75 mm, hub piloted with M22 x 1.5 studs.
Numbers to know|Common tyre sizes|11R22.5; 295/75R22.5; 11R24.5; 285/75R24.5; 445/50R22.5|11R22.5 and its low-profile match 295/75R22.5; 11R24.5 and 285/75R24.5; 275/70R22.5 on some; 445/50R22.5 wide single; 225/70R19.5 and 245/70R19.5 on medium duty.
Numbers to know|Common battery groups|group 31; 31 stud; 31 post; 4D; 8D|Group 31 is the truck standard, with threaded stud or post terminals. 4D and 8D on older and off-highway equipment. Cranking batteries run 700 to 1000 CCA; deep-cycle and AGM for sleeper loads.
Numbers to know|Common bulb numbers|1157; 1156; 194; 168; 3157; 9006; H11; H4|1157 two-filament stop and tail; 1156 single filament; 194 and 168 wedge markers and dash; 3157 two-filament wedge; 67 and 97 small markers; 9005, 9006, H11, H4, H7 and H13 headlight capsules; 4651 and 4656 sealed beams.
Numbers to know|Common lamp sizes|4 inch round; 6 inch oval; 2 inch round; 2.5 inch round|Stop, tail and turn: 4 inch round or 6 inch oval in a rubber grommet with a three-pin plug. Markers: 2 inch or 2.5 inch round, or 2 x 6 rectangular, with a two-pin plug.
Numbers to know|Common air line sizes|1/4 tube; 3/8 tube; 1/2 tube; 5/8 tube|Nylon air tubing by outside diameter: 1/4 for controls and gauges, 3/8 and 1/2 for brake lines, 5/8 for compressor and tank supply. Fittings are sized by tube and pipe thread.
Numbers to know|Common pipe thread sizes|1/8 NPT; 1/4 NPT; 3/8 NPT; 1/2 NPT|Pipe threads are named by nominal size, not what a ruler reads: 1/8 measures about 0.40 inch across the threads, 1/4 about 0.54, 3/8 about 0.68, 1/2 about 0.84, 3/4 about 1.05.
Numbers to know|Hose dash sizes|-4; -6; -8; -10; -12; dash size|Hose and fitting dash numbers are sixteenths of an inch: -4 is 1/4, -6 is 3/8, -8 is 1/2, -10 is 5/8, -12 is 3/4, -16 is 1 inch.
Numbers to know|Common filter threads|1-16; 1-12; 1 1/8-16; M16|Spin-on filters differ by thread and gasket diameter even when they look alike: 1-16 and 1-14 on fuel, 1 1/8-16 and 1 1/2-16 on oil, 11/16-16 on coolant. Cross the number; do not match by eye.
Numbers to know|Common belt numbers|8PK; 10PK; K080; K100|A ribbed belt number gives ribs and length: 8PK2235 is 8 ribs, 2235 mm; K080880 is 8 ribs, 88.0 inches. Count ribs and read the old belt.
Numbers to know|Common U-joint series|1710; 1810; SPL170; SPL250; RPL|Main driveshafts on highway tractors: 1710 or 1810, or the newer SPL170 and SPL250, or Meritor RPL20 and RPL25. Interaxle shafts are a series smaller. Measure across the caps and note the cap style.
Numbers to know|Common clutch sizes|15.5 inch; 14 inch; 2 inch 10 spline|Highway tractors: 15.5 inch two-plate with a 2 inch 10 spline input shaft, rated by torque (1650, 1850, 2050 lb-ft). Medium duty: 14 inch. Flywheel bore and pot depth matter.
Numbers to know|Common glad hand and electrical connectors|7 way; J560; ISO 3731|Trailer electrical: 7-way round-pin socket and plug to SAE J560. Glad hands: red emergency, blue service; universal fit either. A second ISO 3731 socket appears on some for extra circuits.
Numbers to know|Common oil grades|15W-40; 10W-30; 5W-40; CK-4; FA-4|15W-40 CK-4 is the long-time standard; 10W-30 CK-4 is now factory fill for many; 5W-40 synthetic for cold; FA-4 only where the engine maker allows. Gear oil 75W-90 or 80W-90; transmissions often 50 weight synthetic or the maker's own fluid.
Numbers to know|Common coolant types|ELC; OAT; NOAT; conventional; SCA|Red or orange extended-life (OAT or nitrited OAT) in most trucks since the 2000s; green or purple conventional with additive in older ones. Do not judge by colour alone; ask what is in it.
Numbers to know|Common refrigerants|R-134a; R-1234yf; R-12|R-134a in almost all trucks since the mid 1990s; R-1234yf arriving on the newest. R-12 only on old iron. Different fittings and oil for each.
Numbers to know|Common fuse and relay types|ATC; ATO; mini; maxi; ISO relay|Blade fuses: ATC/ATO standard, mini, low-profile mini and maxi. Relays: ISO mini (30 or 40 amp, four or five pin) and micro. Breakers come in the same blade shapes.
Who buys what|Linehaul fleet|over the road; OTR fleet; long haul|Tyres, brakes, wheel seals, filters and PM kits in volume, aftertreatment sensors, lighting, mud flaps, fifth wheel parts. They buy on price per mile and uptime.
Who buys what|Owner operator|O/O; lease operator|One truck, bought with their own money: chrome and accessories, comfort items, plus whatever broke today. They value advice and having it now.
Who buys what|Dump and aggregate hauler|dump truck fleet; gravel hauler|Brakes and drums, springs and suspension bushings, tarps and tarp motors, hydraulic hoses and PTO parts, mud flaps, lights that survive, tyres.
Who buys what|Ready-mix fleet|mixer fleet; concrete|Suspension and brake parts worn by weight, chute and drum parts, water system parts, hydraulic parts, wash-down damage: electrical connectors and lights.
Who buys what|Refuse fleet|garbage fleet; waste hauler|Brakes constantly (stop-and-go), hydraulic hoses and cylinders, cameras and lights, cab steps and door parts, tyres, starters.
Who buys what|Logging fleet|log hauler; timber|Suspension, driveline and U-joints, lights and wiring torn off in the bush, chains and binders, tyres, air lines.
Who buys what|Tanker fleet|fuel hauler; bulk hauler|Hoses and couplers, gaskets and valves for the tank, lighting and wiring to hazmat standards, placards, brakes and tyres, grounding equipment.
Who buys what|Reefer fleet|refrigerated fleet; produce hauler|Reefer unit belts, filters and batteries, door seals and hardware, floor and scuff repairs, plus the usual trailer brakes and lights.
Who buys what|Flatbed fleet|flatbedder; steel hauler|Straps, chains, binders, winches, tarps and bungees, edge protectors, headache rack parts, lights and conspicuity tape.
Who buys what|Heavy haul|lowboy; oversize|Heavy brakes and wheel ends, air ride and hydraulic parts for the trailer, chains and binders in the heavy grades, flags, signs and beacons.
Who buys what|Car hauler|auto transport|Hydraulic cylinders and hoses, ratchets, straps and chains, low-profile tyres, lighting.
Who buys what|Towing company|wrecker; recovery|Winch cable and hooks, chains and straps, light bars, hydraulic parts, air and electrical adapters for towed trucks, glad hand and light cords.
Who buys what|School and transit bus|bus fleet; school bus|Brakes, door and step parts, lights and flashers, mirrors, heaters, batteries, seats and glass. Inspection-driven and seasonal: summer is repair season.
Who buys what|Municipal fleet|city fleet; county; public works|Plow and spreader parts in season, lighting and beacons, hydraulics, brakes. Buys on contract or purchase order; paperwork matters.
Who buys what|Farm and ranch|ag; farmer; grain hauler|Older trucks: brakes, bearings and seals, belts and hoses, batteries, lights, tarps for hopper trailers. Very seasonal: harvest is urgent.
Who buys what|Construction contractor|contractor fleet; site trucks|Mixed fleet of trucks and trailers: brakes, lights, hitches and couplers, tie-downs, hydraulic hoses, batteries, filters for equipment too.
Who buys what|Rental and leasing company|lease fleet; rental fleet|PM parts in volume, tyres and brakes, body and mirror damage, liftgate parts. They want consistent parts and reporting.
Who buys what|Independent repair shop|repair garage; mobile mechanic|Everything, a job at a time. They need the right part first time, quick delivery, and a price that leaves them margin. Your best source of repeat business.
Who buys what|Trailer repair shop|trailer shop|Lights and harness, brakes and wheel ends, landing gear, doors and hardware, flooring, suspension parts, ABS valves and sensors.
Who buys what|Oilfield and vacuum service|oil patch; vac truck|Pumps and blower parts, hoses and couplers, hydraulic parts, heavy suspension and brakes, lights and wiring that suffer in mud.
Who buys what|Expedite and delivery fleet|box truck fleet; final mile|Medium-duty brakes, liftgate parts, roll-up door parts, mirrors, batteries and starters from many stops and starts.
Who buys what|Fire and emergency|fire department; apparatus|Lighting, batteries and chargers, air system parts, tyres by age rather than wear. Rarely in a hurry, but exact about specification.
Job lists|Drive axle brake job|brake job; reline; drive brakes|Per axle: two shoe kits with hardware, two drums if worn or cracked, cam bushing and seal kits if the cams are loose, wheel seals if oily, slack adjusters and clevis pins if worn, chambers if leaking. Check the other axle.
Job lists|Steer axle brake job|steer brakes; front brakes|Shoes with hardware or disc pads, drums or rotors, wheel seals and hub cap gaskets, oil. Check king pins and tie rod ends while it is apart.
Job lists|Air disc brake job|pad job; disc brake job|Pad set with retainers, wear sensors, guide pin and boot kit if pins drag, rotors if under thickness or cracked, tappet boots if torn.
Job lists|Wheel seal job|seal job; leaking hub|Seal, both bearings and cups if marked, hub cap or axle gasket, oil, axle nut lock parts, and shoes if the oil reached them.
Job lists|Clutch job|clutch replacement|Clutch kit, pilot bearing, clutch brake, flywheel resurface or new flywheel, release fork and cross shaft bushings, rear main seal if weeping, transmission input shaft bearing cover if grooved, fluid.
Job lists|King pin job|kingpin job; front end rebuild|King pin kit per side, thrust bearings, tie rod ends, drag link if loose, wheel seals, alignment afterwards.
Job lists|Spring and U-bolt job|spring replacement|Spring, new U-bolts and nuts (never reuse), spring pins and bushings, shackles if worn, centre bolt, shocks if tired, alignment.
Job lists|Air spring job|bag replacement|Air spring, fittings, shock if weak, height control valve and link if the bag failed from over-extension.
Job lists|Driveline job|u-joint job|U-joints at both ends, straps or bolts, centre bearing, slip yoke seal, grease. Check yokes for wear at the ears.
Job lists|Turbo replacement|turbo job|Turbo, gasket and stud kit, oil feed and drain lines or their seals, air filter, oil and filter change, charge air cooler cleaned or tested, actuator calibration where needed.
Job lists|Water pump replacement|water pump job|Pump and gasket, thermostat and seal, belt and tensioner if worn, coolant, coolant filter.
Job lists|Radiator replacement|radiator job|Radiator, upper and lower hoses, clamps, cap, mounts and pads, coolant, charge air cooler boots if disturbed.
Job lists|Injector replacement|injector job|Injectors, seals and hold-down bolts, connector tubes where used, valve cover gasket, fuel filters, oil change if fuel diluted the oil.
Job lists|EGR cooler replacement|egr cooler job|Cooler, gasket and clamp kit, coolant hoses, coolant, EGR valve cleaned or replaced, DPF checked for coolant damage.
Job lists|DPF service|dpf cleaning; dpf replacement|Cleaned or reman DPF, gaskets and clamps, pressure sensor hoses, DOC inspected, and a fix for whatever caused the soot.
Job lists|DEF system repair|def job|The failed part (pump, doser, sensor or header), pump filter, fresh DEF, and a flush if contaminated. Line heaters checked before winter.
Job lists|Alternator replacement|alternator job|Alternator, belt, tensioner if weak, cleaned or new cables, batteries load tested.
Job lists|Starter replacement|starter job|Starter, cleaned or new cables and grounds, relay, batteries load tested, flywheel ring gear checked.
Job lists|Battery replacement|battery job|All batteries in the bank, terminals or cable ends, hold-downs, protector spray, alternator output checked.
Job lists|Air compressor replacement|compressor job|Compressor, gaskets, discharge line, governor, air dryer cartridge and purge valve, coolant and oil lines, intake checked for restriction.
Job lists|Air dryer service|dryer job|Cartridge, purge valve kit, heater check, governor if cut-out is erratic, drain all tanks.
Job lists|Fifth wheel rebuild|fifth wheel job|Rebuild kit for the model (jaws, wedge, springs, pins), bracket bushings, release handle parts, grease or lube plate.
Job lists|Trailer brake and wheel end service|trailer service; trailer pm|Shoes and hardware, drums, seals, hub caps and oil or grease, slack adjusters, chambers, ABS sensors checked, lights and conspicuity tape.
Job lists|Full service PM|pm service; full service|Oil and filter, fuel filters, air filter if due, coolant filter and test, grease, cab filter, wiper blades, belts and hoses checked, DEF filter at its interval, differential and transmission levels.
Job lists|Getting a truck through inspection|inspection prep; DOT prep|Lights and tape, brakes within stroke, linings and drums, tyres, steering and suspension play, air leaks, wipers and glass, mud flaps, triangles and extinguisher.
Valve models|Bendix E-7 and E-15|E7; E15; foot valve|Floor-mounted and bulkhead foot valves on later trucks; the same job as the E-6, with different mounting and ports. Go by the tag.
Valve models|Bendix R-8 and R-12P|R8; R12P; pilot relay|Relay valves with special features: the R-8 with a balance port, the R-12P as a pilot relay for long trailers and dollies.
Valve models|Bendix SV-1 and SV-3|synchro valve; SV1|Synchronising valves that control when another valve applies, used on tractor and trailer supply circuits.
Valve models|Bendix RV-1 and RV-3|pressure reducing valve; RV1|Pressure reducing valves that hold a lower set pressure for an accessory or a front axle.
Valve models|Bendix DS-2 and double check valves|double check; DS2; shuttle valve|Double check valves pass whichever of two pressures is higher; the DS-2 adds a stop lamp switch.
Valve models|Bendix QR-N and QR-L|QRN; QRL; inline quick release|Compact quick release valves, often mounted at the axle or in line.
Valve models|Bendix SR-2 and SR-4|SR2; SR4; trailer spring brake valve|Older trailer spring brake control valves, replaced on newer trailers by the SR-5 and combined ABS valves.
Valve models|Bendix TW-1 to TW-6|flipper valve; TW1; toggle valve; control valve|Small manual control valves on the dash for accessories: fifth wheel slide, differential lock, air suspension dump.
Valve models|Bendix ADB22X caliper|ADB22X; air disc caliper; SN7|The common Bendix air disc brake caliper. Pads, guide pin kits, tappet boots and rotors are its service parts.
Valve models|Bendix EC-60 and EC-80|EC60; EC80; ABS ECU|Tractor ABS and stability electronic control units. Matched to the truck's configuration; a replacement may need programming.
Valve models|Bendix M-21 and M-22|M21; M22; ABS modulator|Earlier ABS modulator valves, replaced in service by the M-32 and M-40.
Valve models|Bendix ATR-6 and ATR-3|ATR6; traction relay; antilock traction relay|Rear axle relay valves with a traction control solenoid built in.
Valve models|Wabco trailer ABS valves|2S/1M; 4S/2M; Easy-Stop; RSS|Trailer ABS relay valves with the electronic unit attached. Described by sensors and modulators: 2S/1M, 2S/2M, 4S/2M. Newer ones add roll stability.
Valve models|Haldex trailer ABS and valves|PLC Select; ITCM; FFABS|Haldex trailer ABS valve assemblies and the spring brake valves beside them. Go by the number on the tag.
Valve models|Meritor Wabco air dryers|System Saver; SS1200; SS1800; twin dryer|Spin-on cartridge dryers: 1200 for most trucks, 1800 for heavy air users, twin for buses and bulk haulers.
`;
const LIB_TEXT6 = `
Vocational|Tarp motor and switch|tarp motor; tarp switch; rotary switch; tarp breaker|The 12 volt gear motor that rolls a tarp, and its reversing switch.|Motor burns out; switch contacts fail.|Breaker, cable.|Motor brand and gear ratio.
Vocational|Dump hoist cylinder|telescopic cylinder; hoist; lift cylinder|The hydraulic cylinder that raises a dump body.|Leaking seals, scored stages.|Seal kit, hoses.|Stages, stroke and largest diameter.
Vocational|Tailgate latch and air cylinder|air tailgate; tailgate lock; gate cylinder|The latch that holds a dump tailgate, often air operated.|Leaking cylinder, worn latch.|Air valve, lines.|Body make.
Vocational|Hydraulic oil and filter|hydraulic fluid; AW32; AW46; return filter|The fluid and filter in a hydraulic system.|Contamination ruins pumps.|Breather.|Grade the equipment calls for.
Vocational|Pintle hook|pintle hitch; pintle; combination hitch|A jaw-type hitch for towing trailers with a lunette eye.|Worn jaw and latch.|Mounting bolts, safety pin.|Capacity and bolt pattern.
Vocational|Lunette eye and drawbar|lunette ring; drawbar eye; tow ring|The ring on a trailer tongue that drops into a pintle hook.|Worn thin.|Bolts.|Inside diameter (2.5 or 3 inch) and capacity.
Vocational|Ball hitch and coupler|trailer ball; coupler; gooseneck ball|Ball-type couplings on lighter trailers.|Worn ball or coupler latch.|Pin, safety chains.|Ball diameter and shank.
Vocational|Safety chains and hooks|trailer safety chain; clevis hook|Chains that hold a trailer if the hitch fails.|Worn or stretched links.|Hooks, quick links.|Grade and length.
Vocational|Trailer jack|tongue jack; drop leg jack; landing leg|The jack that holds up the tongue of an equipment trailer.|Bent, stripped gears.|Foot, handle.|Capacity and mount.
Vocational|Electric brake parts|electric trailer brake; magnet; breakaway kit|Brakes on lighter trailers worked by an electromagnet.|Worn magnets and shoes.|Breakaway battery and switch.|Drum size and axle rating.
Vocational|Brake controller|trailer brake controller; electric brake control|The in-cab unit that powers electric trailer brakes.|Fails or is missing.|Harness.|Proportional or timed.
Vocational|Spreader and salter parts|sander; salt spreader; spinner; auger|The parts of a salt or sand spreader.|Corrosion, worn chains and bearings, motors.|Chain, bearings, spinner.|Spreader make and model.
Vocational|Plow cutting edge|cutting edge; plow blade; curb guard|The replaceable wear edge on a snow plow.|Wears away.|Plow bolts.|Length, height, thickness and hole spacing.
Vocational|Beacon and light bar|strobe; amber beacon; light bar; warning light|Amber warning lights for work trucks.|Failed strobes, corroded mounts.|Switch, wiring.|Mount and flash class.
Vocational|Backup alarm|reverse alarm; back-up beeper|The alarm that sounds in reverse.|Water kills them.|Pigtail.|Decibel rating and volts.
Vocational|Work lights|flood light; scene light; LED work lamp|Lights for working around the truck at night.|Broken lenses, water.|Switch, pigtail.|Lumens and beam.
Vocational|Liftgate motor and pump|liftgate motor; liftgate pump; power unit|The electric motor and pump that power a liftgate.|Burnt motor, weak pump.|Solenoid, fluid.|Liftgate make and model.
Vocational|Liftgate solenoid and switch|liftgate solenoid; start solenoid; liftgate switch; toggle|The solenoid that feeds the motor and the up-down switch.|Burnt contacts, corroded switch.|Cables.|Volts and terminals.
Vocational|Liftgate cylinder and seals|liftgate ram; lift cylinder|The cylinder that raises the platform.|Leaking seals.|Seal kit, hose.|Liftgate make and model.
Vocational|Liftgate batteries and charging|liftgate battery; trail charger|Batteries on the trailer that run the gate, and the system that charges them.|Flat batteries are the usual complaint.|Cables, breaker, charger.|Battery group; charger type.
Vocational|Reefer unit belts|reefer belt; alternator belt; compressor belt|Drive belts inside a refrigeration unit.|Wear, break.|Tensioner.|Unit make and model.
Vocational|Reefer unit filters|reefer filter kit; reefer oil filter; reefer fuel filter|Oil, fuel and air filters for the unit's small diesel.|Service items.|Oil.|Unit make and model.
Vocational|Reefer battery|reefer unit battery; group 31 reefer|The unit's own starting battery.|Goes flat when the unit sits.|Cables.|Group and terminals.
Vocational|Reefer door seal and curtain|strip curtain; reefer door gasket; bulkhead|Seals and curtains that keep cold in.|Torn.|Fasteners.|Door size.
Vocational|APU service parts|APU filter; APU belt; APU kit|Filters and belts for an auxiliary power unit.|Service items.|Oil.|APU make and model.
Vocational|Tanker hose and couplers|camlock; cam and groove; hose coupler; dry break|Hoses and quick couplers for loading and unloading tanks.|Worn gaskets, cracked arms.|Gaskets, caps and plugs.|Size and coupler type (A to F, DC, DP).
Vocational|Dome lid and gasket|manhole gasket; dome gasket; hatch|The lid on top of a tank and its seal.|Leaking gasket.|Clamp ring.|Lid diameter and material.
Vocational|Tank valves|internal valve; butterfly valve; ball valve|Valves that control flow from a tank.|Leaking seats.|Seal kits.|Size and type.
Vocational|Vapor recovery and grounding|vapor hose; ground reel; static reel|Equipment for safe fuel loading.|Damaged cables and hoses.|Clamps.|Not applicable.
Vocational|Pneumatic trailer parts|aeration; hopper tee; blower hose|Parts for dry bulk trailers unloaded by air.|Worn tees, gaskets and hoses.|Gaskets, clamps.|Pipe size.
Vocational|Hopper gate and tarp|hopper trap; grain trailer tarp; trap opener|The gates and roll tarp on a grain trailer.|Worn gears, torn tarp.|Crank, bearings.|Trailer make.
Vocational|Livestock trailer parts|cattle pot; gate latch; ramp|Gates, latches and floors of a livestock trailer.|Corrosion and wear.|Hinges.|Trailer make.
Vocational|Winch and cable|recovery winch; winch line; wire rope|Powered winches and their cable.|Frayed cable, worn brake.|Hook, rollers.|Capacity and cable diameter.
Vocational|Outrigger and stabiliser parts|outrigger pad; stabilizer|The legs that steady a crane or boom truck.|Leaking cylinders.|Pads.|Equipment make.
Cab and body|CB radio and antenna|CB; antenna; coax; antenna mount|Two-way radio and its antenna.|Bad coax and mounts cause most trouble.|Coax, mount, spring.|Antenna length and mount type.
Cab and body|Cab fridge and cooler|12 volt fridge; cooler; truck fridge|Refrigerators for the sleeper.|Fail, drain batteries.|Not applicable.|Size and volts.
Cab and body|Mattress and bedding|sleeper mattress; bunk mattress|The mattress in the sleeper.|Wears out.|Not applicable.|Width and length: sizes are not household sizes.
Cab and body|Seat cover and cushion|seat cover; seat cushion; armrest|Covers and replacement cushions for cab seats.|Torn, flattened.|Not applicable.|Seat make and model.
Cab and body|Floor mat|floor mats; rubber mat; floor liner|Shaped mats for the cab floor.|Wear through at the heel.|Not applicable.|Truck and year.
Cab and body|Dash and gauge trim|dash panel; gauge bezel; dash trim|Trim panels around the gauges.|Cracked.|Clips.|Truck.
Cab and body|Bug screen and winter front|bug screen; winter front; grille cover|Screens that keep insects out of the radiator and covers that keep cold out.|Torn.|Snaps.|Truck and hood.
Cab and body|Chrome and stainless accessories|chrome; stainless; visor; bumper; light bar|Dress-up parts.|Not applicable.|Mounting hardware, lamps.|Truck and year.
Cab and body|Hub and nut covers|nut cover; lug cover; hub cover; spike|Covers for wheel nuts and hubs.|Fall off.|Not applicable.|33 mm nut, thread-on or push-on.
Cab and body|Air and electric horn|air horn; city horn; electric horn|Air horns on the roof or under the cab, and the electric horn.|Diaphragms fail; valves leak.|Valve, line.|Trumpet length; volts.
Hardware|Tie-down strap|ratchet strap; winch strap; 4 inch strap|Webbing straps for securing loads.|Cuts and frays fail them.|Winch, ratchet.|Width, length, end fitting and working load limit.
Hardware|Chain and binder|transport chain; grade 70; lever binder; ratchet binder|Chain and tensioners for securing heavy loads.|Stretched or nicked links.|Hooks.|Chain size and grade; binder to match.
Hardware|Winch and winch bar|strap winch; sliding winch; winch bar|The winch on a flatbed that tightens a strap, and the bar that turns it.|Bent, seized.|Track.|Weld-on, sliding or bolt-on.
Hardware|Edge protector|corner protector; edge guard; vee board|Guards that stop straps cutting the load and the load cutting straps.|Lost.|Not applicable.|Strap width.
Hardware|Tarp and bungee|lumber tarp; steel tarp; bungee; tarp strap|Covers for flatbed loads and the rubber straps that hold them.|Tears; straps perish.|Tarp repair tape.|Tarp size and drop.
Hardware|Load bar and cargo bar|load lock; cargo bar; hoop|Bars that brace freight inside a van.|Bent, worn feet.|Feet.|Length range.
Hardware|Dunnage and air bags|dunnage bag; dunnage; blocking|Material that fills gaps between freight.|Not applicable.|Inflator.|Size.
Hardware|Wheel chock|chock; wheel block|Blocks that stop a parked vehicle rolling.|Lost.|Chain, holder.|Tyre size.
Hardware|Warning triangles and flares|triangle kit; reflective triangle; flares|The three triangles every truck must carry.|Broken or missing.|Not applicable.|DOT approved kit.
Hardware|Fire extinguisher|extinguisher; ABC extinguisher; 5 BC|The cab fire extinguisher.|Discharged or out of date.|Bracket.|Rating.
Hardware|Spill kit|spill kit; absorbent; oil dry|Absorbent materials for fuel and oil spills.|Used up.|Not applicable.|Size.
Hardware|Safety vest and gloves|hi-vis vest; work gloves; safety glasses|Personal safety gear.|Not applicable.|Not applicable.|Size and class.
Hardware|Placards and holders|hazmat placard; placard holder; flip placard|The diamond signs on hazmat loads.|Faded, missing.|Holder.|Class number.
Hardware|Flags and oversize signs|oversize load sign; wide load; flag|Signs and flags for oversize loads.|Torn.|Mounts.|Size the permit requires.
Hardware|Reflective tape|conspicuity tape; DOT-C2; red and white tape|The red and white tape on trailers and the rear of tractors.|Peels, fades.|Not applicable.|DOT-C2 marking and pattern.
Hardware|Mud flap hanger and weights|flap hanger; spring loaded hanger; flap weight|The bar a mud flap hangs from.|Bent, broken springs.|Flap, clamps.|Straight or angled, length.
Hardware|Padlocks and seals|trailer seal; bolt seal; king pin lock; glad hand lock|Security for trailers and loads.|Not applicable.|Not applicable.|Type.
Hardware|Jumper cables and booster|booster cables; jump pack; booster plug|Cables and plug-in sets for jump starting.|Burnt clamps.|Not applicable.|Gauge and length.
Hardware|Tow strap and recovery|tow strap; tow chain; clevis; shackle|Straps and hardware for pulling a stuck truck.|Cuts.|Shackles.|Rated capacity.
Fluids and filters|Washer fluid and de-icer|windshield washer; de-icer|Screen wash for summer and winter.|Not applicable.|Wiper blades.|Freeze rating.
Fluids and filters|Fuel additives|anti-gel; cetane boost; biocide; fuel conditioner|Treatments for diesel: anti-gel for cold, biocide for tank growth, lubricity and cleaners.|Not applicable.|Fuel filters.|Treat rate per gallon.
Fluids and filters|Hand cleaner and shop towels|hand cleaner; shop rags; wipes|Shop consumables.|Not applicable.|Not applicable.|Not applicable.
Fluids and filters|Brake cleaner and penetrant|brake clean; penetrating oil; rust penetrant|Aerosols every shop uses daily.|Not applicable.|Not applicable.|Chlorinated or not.
Fluids and filters|DEF equipment|DEF pump; DEF tote; DEF jug; DEF nozzle|Containers and pumps for handling DEF.|Contamination is the risk.|Not applicable.|Size.
`;
const SYMPTOM_TEXT3 = `
# Liftgate will not work
say: liftgate won't go up; liftgate is dead; tailgate lift quit; gate just clicks; liftgate is slow
ask: What does it do? | nothing | clicks | slow | drifts down
- Batteries flat or not charging @ Liftgate batteries and charging, Liftgate charge line @ nothing, clicks, slow
- Solenoid burnt @ Liftgate solenoid and switch @ clicks, nothing
- Switch or its wiring @ Liftgate solenoid and switch @ nothing
- Motor or pump worn @ Liftgate motor and pump @ slow, clicks
- Cylinder seals leaking @ Liftgate cylinder and seals @ drifts down
- Fluid low @ Hydraulic oil and filter @ slow
# Dump body or hoist will not raise
say: bed won't go up; hoist won't lift; dump won't raise; box won't dump; pto won't engage; bed comes down by itself
ask: What happens? | nothing | raises slowly | drifts down | pto will not engage
- PTO not engaging @ PTO @ pto will not engage, nothing
- Pump worn or cavitating @ Hydraulic pump and valve, Wet kit @ raises slowly, nothing
- Oil low or filter plugged @ Hydraulic oil and filter @ raises slowly
- Hose burst or leaking @ Hydraulic hose and fittings @ nothing, raises slowly
- Cylinder seals @ Dump hoist cylinder @ drifts down
- Control valve @ Hydraulic pump and valve @ drifts down, nothing
# Tarp will not roll
say: tarp won't roll; tarp motor quit; tarp is stuck; tarp won't cover; tarp only goes one way
ask: What does it do? | nothing | one way only | runs but tarp stays
- Motor burnt out @ Tarp motor and switch @ nothing
- Switch or breaker @ Tarp motor and switch @ nothing, one way only
- Springs or arms broken @ Tarp system @ runs but tarp stays
- Tarp torn or off its roller @ Tarp system @ runs but tarp stays
# Trailer lights or brakes fail on a small trailer
say: electric brakes not working; trailer brakes won't grab; equipment trailer has no brakes; breakaway doesn't work
ask: What is wrong? | no brakes | weak brakes | grabs
- Magnets worn @ Electric brake parts @ weak brakes, no brakes
- Controller fault or setting @ Brake controller @ no brakes, grabs, weak brakes
- Wiring or plug @ Pigtail, Wire and loom @ no brakes
- Breakaway battery flat @ Electric brake parts @ no brakes
`;
