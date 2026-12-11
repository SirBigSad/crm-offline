// ===== knowhow9.js — directories: fault codes, valve models, component models, engines, trucks, trailer makers and brands. Short pages, one line each. =====
// Topic | Name | other names | text
const LIB_SHORT = `
Fault codes|SPN 27: EGR valve position|27; spn 27; egr position|The EGR valve is not where the ECM commanded it. Usually a valve stuck with soot or its actuator; check the connector first. Pages: EGR valve.
Fault codes|SPN 84: Vehicle speed|84; spn 84; wheel-based vehicle speed|The road-speed signal is missing or erratic. Usually the speed sensor on the transmission or its wiring. Pages: Vehicle speed sensor.
Fault codes|SPN 91: Accelerator pedal position|91; spn 91; throttle position|The pedal signal is out of range. Usually the pedal assembly or its harness. Pages: Accelerator pedal.
Fault codes|SPN 94: Fuel delivery pressure|94; spn 94; low fuel pressure|Low-side fuel pressure is out of range. Plugged filters, air in the fuel or a weak lift pump before the sensor itself. Pages: Fuel filter, Lift pump.
Fault codes|SPN 97: Water in fuel|97; spn 97; wif|Water has reached the sensor in the separator. Drain it and change the element; if it returns at once, suspect the sensor or bad fuel. Pages: Fuel water separator.
Fault codes|SPN 98: Engine oil level|98; spn 98|Oil level reads low or the sensor circuit is at fault. Check the level by dipstick first. Pages: Engine oil, Engine sensors, other.
Fault codes|SPN 100: Engine oil pressure|100; spn 100; oil pressure code|Oil pressure reads low or the sensor is faulty. Check level and pressure with a gauge before parts. FMI 3 or 4 points at the sensor or wiring. Pages: Oil pressure sensor, Oil pump.
Fault codes|SPN 101: Crankcase pressure|101; spn 101|High crankcase pressure: a plugged crankcase filter, or blow-by from a worn engine. Pages: Crankcase filter.
Fault codes|SPN 102: Boost pressure|102; spn 102; intake manifold pressure|Boost is lower or higher than expected. Leaks in the charge air system, a turbo or actuator fault, or a sooted sensor. Pages: Charge air cooler, Charge air boot, Turbocharger, Boost pressure sensor.
Fault codes|SPN 103: Turbo speed|103; spn 103|Turbocharger speed signal missing or out of range. Sensor, wiring, or a turbo problem. Pages: Turbocharger.
Fault codes|SPN 105: Intake manifold temperature|105; spn 105|Intake air is too hot or the sensor is faulty. A plugged charge air cooler or an EGR fault can cause a true high reading. Pages: Charge air cooler, EGR cooler.
Fault codes|SPN 108: Barometric pressure|108; spn 108|The ambient pressure sensor, often inside the ECM, is out of range.
Fault codes|SPN 110: Coolant temperature|110; spn 110; overheat code|Coolant is too hot or the sensor is faulty. FMI 0 or 16 means it really is hot: treat as overheating. Pages: Coolant temperature sensor, Thermostat, Fan clutch.
Fault codes|SPN 111: Coolant level|111; spn 111; low coolant code|Coolant is low or the level sensor is at fault. Top up and find the leak; the sensor is often part of the tank. Pages: Coolant level sensor, Coolant reservoir.
Fault codes|SPN 157: Fuel rail pressure|157; spn 157; rail pressure|Rail pressure is not what was commanded. Filters and air first, then the relief valve and metering valve, then the pump and injectors. Pages: Fuel rail pressure parts, High-pressure fuel pump, Fuel filter.
Fault codes|SPN 158 and 168: Battery voltage|158; 168; spn 168; voltage code|System voltage is low or high. Batteries, cables and the alternator. Pages: Battery, Battery cable, Alternator.
Fault codes|SPN 171: Ambient air temperature|171; spn 171|The outside air temperature sensor is out of range; it can upset DEF and regen logic. Pages: Engine sensors, other.
Fault codes|SPN 174: Fuel temperature|174; spn 174|Fuel temperature sensor fault or genuinely hot fuel from running low tanks.
Fault codes|SPN 175: Oil temperature|175; spn 175|Oil is hot or the sensor is faulty. Check the oil cooler and coolant temperature too. Pages: Oil cooler.
Fault codes|SPN 190: Engine speed|190; spn 190; crank sensor code|The crankshaft speed signal is lost or erratic. Pages: Crank and cam sensors.
Fault codes|SPN 411: EGR differential pressure|411; spn 411; egr delta p|EGR flow reading is out of range, usually soot in the sensor ports or tubes. Pages: EGR sensors and tubes.
Fault codes|SPN 412: EGR temperature|412; spn 412|EGR gas temperature is high or the sensor is faulty; a restricted or failing EGR cooler can cause it. Pages: EGR cooler, EGR sensors and tubes.
Fault codes|SPN 639: J1939 data link|639; spn 639; datalink code; lost communication|A module has lost communication on the main data link. Wiring, connectors, a terminating resistor or one module pulling the link down. Pages: Data link.
Fault codes|SPN 641: VGT actuator|641; spn 641; turbo actuator code|The variable geometry turbo actuator is not responding. Pages: Turbo actuator, Turbocharger.
Fault codes|SPN 651 to 656: Injector, cylinders 1 to 6|651; 652; 653; 654; 655; 656; injector code|An electrical or performance fault on one injector; the last digit is the cylinder. If several set together, suspect the harness under the valve cover. Pages: Injector, Injector harness.
Fault codes|SPN 723: Camshaft speed|723; spn 723; cam sensor code|The camshaft position signal is lost or does not agree with the crank. Pages: Crank and cam sensors.
Fault codes|SPN 729: Intake air heater|729; spn 729; grid heater code|The intake heater circuit has a fault: the relay, the heater or wiring. Pages: Intake grid heater.
Fault codes|SPN 1172: Compressor inlet temperature|1172; spn 1172|The sensor ahead of the turbo is out of range.
Fault codes|SPN 1209: Exhaust pressure|1209; spn 1209; exhaust back pressure|Exhaust pressure sensor reading is out of range, often a plugged sensor tube. Pages: Exhaust back pressure sensor.
Fault codes|SPN 1569: Engine protection derate|1569; spn 1569; torque derate|The engine has cut power to protect itself. It is a result, not a cause: look for the other active code.
Fault codes|SPN 1761: DEF tank level|1761; spn 1761; def level code|DEF is low or the level sensor is faulty. Fill the tank; if it still reads wrong, the header. Pages: DEF header, DEF.
Fault codes|SPN 3031: DEF tank temperature|3031; spn 3031|DEF temperature sensor fault. The sensor is in the tank header. Pages: DEF header.
Fault codes|SPN 3216: Inlet NOx sensor|3216; spn 3216; upstream nox|The NOx sensor ahead of the SCR has a fault or an implausible reading. Pages: NOx sensor.
Fault codes|SPN 3226: Outlet NOx sensor|3226; spn 3226; downstream nox|The NOx sensor after the SCR has a fault or an implausible reading. Pages: NOx sensor.
Fault codes|SPN 3242 and 3246: DPF inlet and outlet temperature|3242; 3246; spn 3242; spn 3246|A DPF temperature probe is out of range. Pages: Exhaust gas temperature sensor.
Fault codes|SPN 3251: DPF differential pressure|3251; spn 3251; dpf pressure code|Pressure across the DPF is too high (loaded with soot or ash) or the sensor or its hoses are at fault. Check hoses first. Pages: DPF pressure sensor, DPF.
Fault codes|SPN 3361: DEF dosing unit|3361; spn 3361; doser code|The DEF doser circuit or valve has a fault. Pages: DEF doser.
Fault codes|SPN 3363: DEF tank heater|3363; spn 3363|The coolant valve or heater that thaws the DEF tank is not working. Pages: DEF header, DEF tank and lines.
Fault codes|SPN 3364: DEF quality|3364; spn 3364; def quality code|The quality sensor reads the DEF as diluted or contaminated, or the sensor is faulty. Test the fluid; then the header. Pages: DEF, DEF header.
Fault codes|SPN 3480 and 3482: Aftertreatment fuel pressure and shut-off|3480; 3482; spn 3480; spn 3482|The fuel supply to the exhaust doser is out of range or its shut-off valve is faulty. Pages: Aftertreatment fuel injector.
Fault codes|SPN 3556: Aftertreatment hydrocarbon doser|3556; spn 3556; hc doser code|The exhaust fuel doser is plugged or not responding, so regens fail. Pages: Aftertreatment fuel injector.
Fault codes|SPN 3563: Intake manifold pressure sensor|3563; spn 3563|The second intake pressure sensor is out of range. Pages: Boost pressure sensor.
Fault codes|SPN 3719: DPF soot load|3719; spn 3719; soot level high|The DPF is loaded and needs a regeneration, or regens are failing. Pages: DPF, Regen.
Fault codes|SPN 3936: DPF system|3936; spn 3936|A general DPF system fault, often a failed or interrupted regeneration. Pages: DPF, DOC.
Fault codes|SPN 4094: NOx limits exceeded, DEF quality|4094; spn 4094|The system has decided the DEF is poor because NOx is not coming down. Fluid quality, the doser, or a sensor. Pages: DEF, DEF doser, NOx sensor.
Fault codes|SPN 4334: DEF pressure|4334; spn 4334; def pump code|DEF pressure is low or high. The pump filter, the pump, lines, or crystals. Pages: DEF pump, DEF filter.
Fault codes|SPN 4360 and 4363: SCR inlet and outlet temperature|4360; 4363; spn 4360; spn 4363|An SCR temperature probe is out of range. Pages: Exhaust gas temperature sensor.
Fault codes|SPN 4364: SCR efficiency|4364; spn 4364; scr conversion|NOx is not being reduced enough. DEF quality, dosing, NOx sensors, exhaust leaks, and last the catalyst. Pages: SCR catalyst, NOx sensor, DEF doser.
Fault codes|SPN 4765 and 4766: DOC inlet and outlet temperature|4765; 4766; spn 4765; spn 4766|A DOC temperature probe is out of range, or the DOC is not making heat. Pages: Exhaust gas temperature sensor, DOC.
Fault codes|SPN 4795: DPF missing|4795; spn 4795|The system reads the DPF as absent or cracked. Pages: DPF.
Fault codes|SPN 5246: SCR inducement|5246; spn 5246; derate countdown; 5 mph derate|The engine is derating in steps because of an unresolved DEF or SCR fault. A result: find the fault behind it.
Fault codes|SPN 5298: DOC efficiency|5298; spn 5298|The DOC is not raising temperature as expected: a plugged face, a failed doser or a worn catalyst. Pages: DOC, Aftertreatment fuel injector.
Fault codes|SPN 5394: DEF doser valve|5394; spn 5394|The dosing valve is stuck or plugged with crystals. Pages: DEF doser.
Fault codes|SPN 5397: DPF regenerating too often|5397; spn 5397|Regens are closer together than they should be: a duty-cycle problem, a sensor reading false, or an engine making too much soot. Pages: DPF pressure sensor, DPF.
Fault codes|SPN 5571: Rail pressure relief valve|5571; spn 5571|The high-pressure relief valve has opened, usually after an over-pressure event. Pages: Fuel rail pressure parts.
Valve models|Bendix AD-9|ad9; ad-9 dryer|Tall canister air dryer with a band clamp; the desiccant cartridge and purge valve are serviced from below. Pages: Air dryer.
Valve models|Bendix AD-IP|adip; ad-ip|Slim integral-purge air dryer with a replaceable cartridge. Pages: Air dryer.
Valve models|Bendix AD-IS|adis; ad-is|Air dryer with the governor and pressure protection valves built on, using a spin-on cartridge. Pages: Air dryer.
Valve models|Bendix D-2|d2 governor|The standard air governor, mounted on the compressor or remotely. Pages: Governor.
Valve models|Bendix E-6 and E-8P|e6; e8p; e-6; e-8|Dual-circuit foot brake valves; E-6 floor mounted, E-8P the later version. Pages: Foot valve.
Valve models|Bendix E-10 and E-12|e10; e12|Later foot valves, the E-10P common on firewall-mounted pedals. Pages: Foot valve.
Valve models|Bendix R-12|r12; r-12|Service relay valve for the rear axles, in several port and crack-pressure versions. Pages: Relay valve.
Valve models|Bendix R-14|r14; r-14|Relay valve with an extra balance port so it can also act as a quick release; used for service and spring brake circuits. Pages: Relay valve.
Valve models|Bendix R-6|r6; r-6|An older relay valve, still found on trailers. Pages: Relay valve.
Valve models|Bendix QR-1 and QR-1C|qr1; qr-1; qr1c|Quick release valve; the C version has a double check built in for spring brakes. Pages: Quick release valve.
Valve models|Bendix SR-1, SR-5 and SR-7|sr1; sr5; sr7|Spring brake valves. SR-1 on older tractors, SR-5 on trailers, SR-7 the modulating valve on newer tractors. Pages: Spring brake valve.
Valve models|Bendix PP-1 and PP-DC|pp1; pp-1; ppdc|Push-pull dash valves; PP-1 is the single yellow or red knob, PP-DC the double-check version for straight trucks. Pages: Dash valve.
Valve models|Bendix MV-3|mv3; mv-3|The two-knob dash module combining tractor parking and trailer supply. Pages: Dash valve.
Valve models|Bendix TP-3 and TP-5|tp3; tp5; tp-3; tp-5|Tractor protection valves. Pages: Tractor protection valve.
Valve models|Bendix TC-7|tc7; tc-7|Hand-operated trailer brake control valve. Pages: Hand valve.
Valve models|Bendix TR-3|tr3; tr-3|Inversion valve for spring brakes on straight trucks. Pages: Inversion valve.
Valve models|Bendix DC-4|dc4; dc-4|Double check valve. Pages: Double check valve.
Valve models|Bendix SC-1 and SC-3|sc1; sc3|Single check valves for tanks. Pages: Single check valve.
Valve models|Bendix ST-1 and ST-3|st1; st3|Safety (pop-off) valves, usually 150 psi. Pages: Safety valve.
Valve models|Bendix PR-2 and PR-4|pr2; pr4|Pressure protection valves. Pages: Pressure protection valve.
Valve models|Bendix LQ-4 and LQ-5|lq4; lq5|Ratio and bobtail valves that reduce front or rear braking in set conditions. Pages: Bobtail proportioning valve.
Valve models|Bendix BP-R1|bpr1; bp-r1|Bobtail proportioning relay valve. Pages: Bobtail proportioning valve.
Valve models|Bendix SL-5|sl5; sl-5|Stop light switch. Pages: Stop light switch.
Valve models|Bendix LP-3|lp3; lp-3|Low pressure indicator switch. Pages: Low air switch.
Valve models|Bendix M-32 and M-40|m32; m40; m-32|ABS modulator valves. Pages: ABS modulator valve.
Valve models|Bendix Tu-Flo 550 and 750|tuflo; tu-flo 550; tu-flo 750|Long-running two-cylinder compressors, 13.2 and 16.5 cfm. Pages: Air compressor.
Valve models|Bendix BA-921 and BA-922|ba921; ba922|Later compressors: BA-921 single cylinder, BA-922 twin. Pages: Air compressor.
Valve models|Wabco System Saver 1200 and 1800|ss1200; ss1800; system saver|Spin-on cartridge air dryers; the 1800 is the larger. Pages: Air dryer.
Valve models|Sealco and Haldex valves|sealco; midland; haldex valve|Other makers of relay, quick release and trailer valves; models cross to Bendix by function and ports. Pages: Relay valve.
Transmissions|Eaton Fuller model numbers|RTLO; FRO; FR; RT; fuller nomenclature|Letters first: R Roadranger, T twin countershaft, L low inertia, O overdrive, F forward shift bar. Then torque in hundreds of lb-ft, then series and number of speeds: RTLO-18918B is 1850 lb-ft, 18 speed. Pages: Transmission.
Transmissions|Eaton 10 speed|FR-15210; FRO-16210; RT-8710; 10 speed|The standard highway manual: five gears and a range. Direct or overdrive. Pages: Transmission, Range cylinder parts.
Transmissions|Eaton 13 speed|RTLO-18913; RTLO-16913; 13 speed|A 9 speed with a splitter on the high range: heavy haul and owner-operator favourite. Pages: Transmission, Shift knob.
Transmissions|Eaton 18 speed|RTLO-18918; RTLO-20918; 18 speed|Splits every gear in both ranges; highest torque ratings. Pages: Transmission, Shift knob.
Transmissions|Eaton 9 speed and Super 10|RT-8709; RTX; super 10; 9 speed|Older and lighter highway boxes. Pages: Transmission.
Transmissions|Eaton UltraShift and UltraShift Plus|ultrashift; autoshift; FO-16E310; automated eaton|Automated versions of the Fuller manual with electronic shifting and an automated clutch. Pages: Automated transmission parts.
Transmissions|Eaton Endurant|endurant; endurant HD; endurant XD|Eaton Cummins purpose-built 12 speed automated transmission. Pages: Automated transmission parts.
Transmissions|PACCAR TX-12 and TX-18|tx-12; tx12; paccar transmission|PACCAR automated transmissions for Kenworth and Peterbilt, based on the Endurant family. Pages: Automated transmission parts.
Transmissions|Detroit DT12|dt12; dt-12|Daimler automated 12 speed in Freightliner and Western Star. Pages: Automated transmission parts.
Transmissions|Volvo I-Shift and Mack mDrive|i-shift; ishift; mdrive|Volvo Group automated 12 speeds. Pages: Automated transmission parts.
Transmissions|Allison automatics|allison 3000; allison 4000; allison 2000; rds; hs|True automatics with a torque converter: 1000 and 2000 series for medium duty, 3000 and 4000 for heavy and vocational. Pages: Transmission fluid.
Axles|Meritor drive axle numbers|RT-40-145; MT-40-14X; RS-23-160; meritor axle nomenclature|R rear or M Meritor, T tandem or S single, then capacity in thousands of pounds, then the carrier series: RT-40-145 is a 40,000 lb tandem with 145 carriers. Pages: Differential.
Axles|Dana Spicer drive axle numbers|DS404; DSP40; S23-170; D46-170; dana axle|D for tandem, S for single, then capacity; DS404 and DSP40 are the common 40,000 lb tandems. Pages: Differential.
Axles|Steer axle families|Meritor MFS; Dana E-1202; Hendrickson Steertek; front axle|Steer axles rated 12,000 to 20,000 lb; the model on the beam tag sets the king pin kit. Pages: King pin.
Axles|Trailer axle makers|Hendrickson; Meritor trailer axle; Dexter; Ingersoll; AXN; trailer axle makers|Trailer axles carry a tag with capacity, track and spindle type (TN or TP). Pages: Trailer axle.
Suspensions|Hendrickson Primaax and HAS|primaax; has 230; has 400|Hendrickson truck air suspensions; Primaax for vocational and heavy haul, HAS for highway. Pages: Suspension bushing, Air spring.
Suspensions|Hendrickson RT and HMX|rt 400; rte; hmx; haulmaax|Walking-beam and rubber-block vocational suspensions. Pages: Walking beam.
Suspensions|Hendrickson Intraax and Vantraax|intraax; vantraax; aat; hkant|Trailer air suspension and axle systems; Vantraax is the slider version. Pages: Suspension bushing, Slider.
Suspensions|Kenworth AG and Peterbilt Air Trac|ag400; ag380; air trac; low air leaf|PACCAR's own drive axle air suspensions. Pages: Air spring, Torque rod, Leveling valve.
Suspensions|Freightliner AirLiner|airliner|Freightliner's drive axle air suspension. Pages: Air spring, Leveling valve.
Suspensions|Reyco and Hutchens spring suspensions|reyco 21b; hutchens 9700; trailer spring suspension|The common trailer leaf-spring suspensions, with hangers, equalizers and radius rods. Pages: Spring hanger, Torque rod.
Suspensions|Neway and SAF-Holland air|neway ad; rl-228; cbx|SAF-Holland air suspensions for trucks and trailers. Pages: Suspension bushing.
Fifth wheels|Holland FW35 and FW31|fw35; fw31; holland fifth wheel|SAF-Holland's standard fifth wheels with a twin-jaw lock. Pages: Fifth wheel.
Fifth wheels|Fontaine 6000 and 7000 No-Slack|fontaine 6000; 7000 series; no slack|Fontaine fifth wheels with a self-adjusting jaw and wedge. Pages: Fifth wheel.
Fifth wheels|Jost JSK37|jsk37; jost fifth wheel|Jost's standard fifth wheel. Pages: Fifth wheel.
Engines|Cummins N14|n14; celect|14 litre, built to about 2001; mechanical then Celect electronic injectors. Pre-emissions, widely rebuilt. Pages: In-frame kit, Injector.
Engines|Cummins ISX and ISX15|isx; isx15; signature|15 litre from 1998. Dual overhead cam to 2009, single cam from 2010. EGR from 2002, DPF from 2007, SCR from 2010. Common sales: EGR valve and cooler, VGT actuator, injectors, cam and rocker wear on some years. Pages: EGR cooler, Turbo actuator.
Engines|Cummins X15|x15; x15 efficiency; x15 performance|The ISX15 renamed and updated from 2017; Efficiency and Performance series. Pages: Turbocharger, NOx sensor.
Engines|Cummins ISX12 and X12|isx12; x12; isx11.9|11.9 litre lighter-weight engines for regional and vocational use.
Engines|Cummins ISL and L9|isl; isl9; l9; isc; 8.3|8.9 litre for medium and vocational trucks; ISC 8.3 was its predecessor.
Engines|Cummins ISB and B6.7|isb; b6.7; 5.9; 6.7 cummins|6.7 litre (5.9 before 2007) for medium duty.
Engines|Cummins ISM and M11|ism; m11; l10|10.8 litre mid-range engines of the 1990s and 2000s.
Engines|Detroit Series 60|series 60; 12.7; 14 litre detroit; s60|12.7 and 14 litre overhead-cam engine built to about 2010; DDEC electronics. Very common in older trucks. Pages: In-frame kit.
Engines|Detroit DD13|dd13|12.8 litre, from 2008; fits Freightliner and Western Star. Pages: Engines, other sensors.
Engines|Detroit DD15|dd15|14.8 litre highway engine from 2008, with turbo compounding on many. Common sales: aftertreatment sensors, EGR cooler, oil coolant module seals. Pages: EGR cooler, Oil cooler.
Engines|Detroit DD16|dd16|15.6 litre for heavy haul.
Engines|PACCAR MX-13|mx13; mx-13; paccar engine|12.9 litre in Kenworth and Peterbilt from 2010. Common sales: aftertreatment sensors, EGR parts, injectors, fuel system parts. Pages: NOx sensor, EGR cooler.
Engines|PACCAR MX-11|mx11; mx-11|10.8 litre lighter engine for regional and vocational trucks.
Engines|PACCAR PX-7 and PX-9|px7; px9; px-7; px-9|Cummins-built 6.7 and 8.9 litre engines sold in PACCAR medium-duty trucks.
Engines|Caterpillar 3406E|3406; 3406e; 3406b; 3406c|14.6 litre classic; B and C mechanical, E electronic from 1994. Pre-emissions and much rebuilt. Pages: In-frame kit.
Engines|Caterpillar C15 and C-15|c15; c-15; acert; 6nz; mxs; bxs; nxs|15 litre successor to the 3406E. Single turbo to 2003 (6NZ, MBN), twin-turbo ACERT from 2004 (MXS, BXS, NXS), with DPF from 2007 (SDP). Caterpillar left highway trucks in 2010. Pages: In-frame kit, Turbocharger.
Engines|Caterpillar C13 and C12|c13; c12; c-12; c-13|12 and 12.5 litre lighter versions.
Engines|Caterpillar C7 and 3126|c7; 3126; c9|Medium-duty engines with HEUI oil-fired injection.
Engines|Volvo D13 and D11|d13; d11; d16; ved12|Volvo's own engines in VN trucks. Pages: NOx sensor.
Engines|Mack MP7 and MP8|mp7; mp8; e7; mack engine|Mack versions of the Volvo 11 and 13 litre engines; the E7 was the earlier Mack engine.
Engines|International MaxxForce and A26|maxxforce 13; maxxforce 11; a26; dt466; n13|Navistar engines. MaxxForce 13 (2008 to about 2015) has a reputation for EGR and cooling trouble; the A26 followed. DT466 was the long-running medium-duty engine.
Trucks|Kenworth T680|t680|Aero highway tractor from 2013; redesigned for 2022. PACCAR MX or Cummins X15.
Trucks|Kenworth W900 and W990|w900; w900l; w900b; w990|Long-hood traditional tractors; the W900 dates from the 1960s and the W990 from 2018.
Trucks|Kenworth T880 and T800|t880; t800|Vocational and heavy-haul trucks; the T880 replaced the T800 from 2014.
Trucks|Kenworth T660 and T2000|t660; t600; t2000; t700|Earlier aerodynamic highway models.
Trucks|Kenworth medium duty|t270; t370; t170; t280; t380; t480|Class 5 to 8 medium-duty trucks; the T180 to T480 range replaced the T170 to T370 from 2021.
Trucks|Peterbilt 579|579|Aero highway tractor from 2012; redesigned for 2022. Sister to the T680.
Trucks|Peterbilt 389 and 379|389; 379; 589|Long-hood traditional tractors: 379 to 2007, 389 after, 589 from 2023.
Trucks|Peterbilt 567 and 367|567; 367; 365|Vocational trucks.
Trucks|Peterbilt 386, 387 and 587|386; 387; 587; 384|Earlier aero highway models.
Trucks|Freightliner Cascadia|cascadia; p3; p4; new cascadia|The best-selling highway tractor, from 2008; new generation from 2018.
Trucks|Freightliner Columbia, Century and Coronado|columbia; century; coronado; 122sd; fld; classic|Earlier Freightliner highway and traditional models.
Trucks|Freightliner M2|m2; m2 106; m2 112; business class|Medium-duty and vocational range.
Trucks|Western Star|4900; 5700; 49x; 57x; 47x|Daimler's premium vocational and highway brand.
Trucks|Volvo VNL and VNR|vnl; vnr; vn; vnl 670; vnl 780; vnl 860|Volvo highway (VNL) and regional (VNR) tractors.
Trucks|Mack Anthem, Pinnacle and Granite|anthem; pinnacle; granite; ch; cx; vision|Mack highway (Anthem, earlier Pinnacle and Vision) and vocational (Granite) trucks.
Trucks|International LT and ProStar|lt; prostar; lonestar; 9400; 9900|International highway tractors: ProStar 2007 to 2017, LT after.
Trucks|International HV, HX and WorkStar|hv; hx; workstar; paystar; 7600|International vocational trucks.
Trucks|International MV and DuraStar|mv; durastar; 4300; 4400|International medium duty.
Trucks|Hino and Isuzu|hino 268; hino 338; isuzu npr; ftr; cabover medium|Japanese medium-duty trucks, many of them cabovers.
Trailer makers|Great Dane|great dane; champion; everest|Dry vans, reefers and flatbeds.
Trailer makers|Wabash|wabash; duraplate|Dry vans (DuraPlate composite walls), reefers, platforms and tanks.
Trailer makers|Utility|utility; 3000r; 4000d|Reefers (3000R) and dry vans (4000D), and flatbeds.
Trailer makers|Hyundai Translead|hyundai; translead|Dry vans and reefers.
Trailer makers|Stoughton and Vanguard|stoughton; vanguard; cimc|Dry van makers.
Trailer makers|Fontaine, East and Reitnouer|fontaine trailer; east; reitnouer; mac|Flatbed and drop-deck makers.
Trailer makers|Wilson and Timpte|wilson; timpte|Grain hopper and livestock trailers.
Trailer makers|Trail King, Talbert and Landoll|trail king; talbert; landoll; fontaine heavy haul|Lowboy and heavy-haul trailers.
Trailer makers|Heil, Polar and Walker|heil; polar; walker; brenner; tanker makers|Tank trailers.
Brands|Bendix|bendix|Air brake valves, compressors, dryers, ABS and air disc brakes. Many valve models are known by their Bendix names.
Brands|Meritor|meritor; rockwell|Axles, brakes (Q Plus), slack adjusters, driveline (RPL) and trailer axles. Now part of Cummins.
Brands|Dana Spicer|dana; spicer|Drive axles, steer axles and driveshafts (the Spicer joint series).
Brands|Eaton|eaton; fuller; roadranger|Transmissions and clutches; aftermarket sold as Eaton and Roadranger.
Brands|Haldex|haldex; anchorlok; midland|Slack adjusters, brake chambers, valves and trailer ABS.
Brands|Wabco|wabco; zf|ABS, air dryers, compressors and valves; now ZF.
Brands|Stemco|stemco|Wheel seals, hub caps, hubodometers, bearings, king pin kits and suspension parts.
Brands|SKF, National and Timken|skf; chicago rawhide; cr; national; timken|Wheel seals and bearings; each has its own seal numbers.
Brands|ConMet, Webb and Gunite|conmet; webb; gunite; accuride; kic|Hubs, drums and rotors.
Brands|Accuride and Alcoa|accuride; alcoa; howmet|Steel and aluminum wheels.
Brands|Hendrickson|hendrickson|Truck and trailer suspensions, lift axles, springs and bumpers.
Brands|SAF-Holland, Fontaine and Jost|holland; saf; neway; fontaine; jost|Fifth wheels, landing gear, pintle hooks and suspensions.
Brands|Firestone and Goodyear air springs|firestone airide; goodyear; continental; contitech; triangle|The main air spring makers; numbers cross between them.
Brands|Gabriel and Monroe|gabriel; monroe; fleetline; gas magnum|Shock absorbers.
Brands|Fleetguard, Baldwin, Donaldson, Luber-finer and Wix|fleetguard; baldwin; donaldson; luberfiner; wix; napa filters|The main filter makers; every filter crosses between them.
Brands|Racor and Davco|racor; parker; davco; fuel pro|Fuel-water separators.
Brands|Gates, Dayco and Continental|gates; dayco; continental; goodyear belts|Belts, tensioners and hose.
Brands|Horton and Kysor|horton; kysor; borgwarner|Fan clutches and drives.
Brands|Delco Remy and Leece-Neville|delco; remy; leece neville; prestolite|Starters and alternators.
Brands|Grote, Truck-Lite and Peterson|grote; truck-lite; trucklite; peterson; optronics|Lighting and harness systems.
Brands|Phillips and Tectran|phillips; tectran; sonogrip|Electrical and air connections between tractor and trailer: cords, coils, glad hands.
Brands|Sanden, Red Dot and Bergstrom|sanden; red dot; bergstrom; t/cci|A/C compressors and HVAC units.
Brands|Webasto and Espar|webasto; espar; eberspaecher|Fuel-fired bunk and coolant heaters.
Brands|Thermo King and Carrier Transicold|thermo king; carrier; tripac|Trailer refrigeration units and APUs.
Brands|Holset, BorgWarner and Garrett|holset; cummins turbo; borg warner; garrett|Turbochargers.
Brands|Jacobs|jacobs; jake|Engine brakes.
Brands|TRW and Sheppard|trw; ross; sheppard; zf steering|Steering gears.
Brands|Bostrom, National and Sears|bostrom; national seating; sears seating|Truck seats.
Brands|MGM, TSE and Anchorlok|mgm; tse; anchorlok|Spring brake chambers.
Brands|TRP, Fleetrite, Alliance and Road Choice|trp; fleetrite; alliance; road choice; all-makes|Truck makers' own all-makes lines: TRP (PACCAR), Fleetrite (International), Alliance (Daimler), Road Choice (Volvo and Mack).
Brands|Automann, Dayton Parts and Dorman HD|automann; dayton parts; dorman; hd solutions|Aftermarket all-makes suppliers of chassis, suspension and body parts.
Brands|FP Diesel, Interstate-McBee and PAI|fp diesel; mcbee; pai; ipd|Aftermarket engine parts and overhaul kits.
Brands|Minimizer and Lund|minimizer; lund; belmor|Poly fenders, floor mats and accessories.
Brands|Kinedyne and Ancra|kinedyne; ancra|Cargo control: straps, winches, load bars and track.
Brands|Buyers and Betts|buyers; betts|Truck equipment, toolboxes, plow parts; Betts for mud flap hangers and springs.
Brands|Chelsea and Muncie|chelsea; parker chelsea; muncie|Power take-offs and pumps.
Brands|Maxon, Waltco and Anthony|maxon; waltco; anthony|Liftgates.
Brands|Weatherhead and Parker|weatherhead; parker; aeroquip|Hose and fittings.
Brands|Velvac|velvac|Mirrors, air fittings and fuel caps.
`;
