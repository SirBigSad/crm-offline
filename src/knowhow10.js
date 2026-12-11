// ===== knowhow10.js — the glossary, second part: abbreviations, driver and dispatch talk, shop talk, parts-desk talk, units =====
const LIB_GLOSS2 = `
ABS|anti-lock braking system|Stops wheels locking under braking by releasing and re-applying air many times a second.
ATC|automatic traction control|Uses the ABS to brake a spinning drive wheel and cut engine power.
ESC|electronic stability control; roll stability|Brakes individual wheels to stop a rollover or a slide.
ADAS|driver assistance; collision mitigation|Radar and camera systems: adaptive cruise, automatic emergency braking, lane warning.
ACC|adaptive cruise control|Cruise control that holds a gap to the vehicle ahead by radar.
AEB|automatic emergency braking|Brakes the truck if a collision is about to happen.
ATD|aftertreatment device|Detroit's name for the DPF and DOC assembly.
ATS|aftertreatment system|Everything in the exhaust that cleans it: DOC, DPF, SCR and their sensors.
BOL|bill of lading|The document that travels with a load and describes it.
CAC|charge air cooler|The air-to-air cooler for intake air after the turbo.
CAN|controller area network; CAN bus|The wiring the truck's computers talk over.
CARB|California Air Resources Board|California's emissions regulator; some parts must be CARB compliant.
CCA|cold cranking amps|How much current a battery can give at 0 F; the main battery rating.
CEL|check engine light; MIL|The amber engine warning lamp.
CFM|cubic feet per minute|A measure of air flow, used for compressors.
CNG and LNG|natural gas|Compressed and liquefied natural gas, used as fuel in some trucks.
CVSA|Commercial Vehicle Safety Alliance|The body that sets roadside inspection standards and the out-of-service criteria.
DOT number|USDOT number|The carrier's federal registration number shown on the truck.
DRL|daytime running lights|Lights that are on whenever the truck is running.
DTC|diagnostic trouble code|A fault code.
DVIR|driver vehicle inspection report; pre-trip; post-trip|The daily inspection form a driver fills in; defects on it become repair orders.
ECU|electronic control unit|Any computer on the truck: engine, transmission, ABS, body.
EGT|exhaust gas temperature|Temperature of the exhaust, read by probes in the aftertreatment.
EPC|electronic parts catalogue|The maker's parts lookup system.
FMCSA|Federal Motor Carrier Safety Administration|The US regulator of trucking.
FMVSS|federal motor vehicle safety standard|The safety rules a vehicle is built to; 121 covers air brakes and 108 lighting.
GHG|greenhouse gas rules|Fuel-economy regulations that shaped engines from 2014, 2017 and 2021.
HVAC|heating ventilation air conditioning|The cab climate system.
IFTA|fuel tax agreement|The system for paying fuel tax across states; trucks carry an IFTA sticker.
IRP|international registration plan|Apportioned registration across states.
LTL and TL|less than truckload; truckload|LTL is freight sharing a trailer; TL fills one.
MPG|miles per gallon|Fuel economy; a highway tractor makes 6 to 9.
NHTSA|National Highway Traffic Safety Administration|The agency behind recalls and vehicle safety standards.
NOx|nitrogen oxides|The pollutant that EGR and SCR are there to cut.
OBD|on-board diagnostics|The truck's own fault monitoring; required in full from 2013 on heavy engines.
PDI|pre-delivery inspection|The check a dealer does before handing over a new truck.
PSI|pounds per square inch|The unit of pressure for air, oil, tyres and boost.
R and R|R&R; remove and replace; R and I|Shop shorthand for taking a part off and fitting a new one (or re-installing the same one).
SAE|Society of Automotive Engineers|The body behind many standards: oil grades, fittings, connectors, J1939.
SKU|stock keeping unit|One stocked item.
TPMS|tire pressure monitoring|Sensors that report tyre pressure.
TSB|technical service bulletin|A maker's notice of a known problem and its fix.
ULSD|ultra low sulphur diesel|The standard road diesel since 2006; needed by aftertreatment.
VGT|variable geometry turbo; VNT|A turbo with moving vanes to control boost and drive EGR.
VIO|vehicles in operation|How many of a model are on the road; used to decide what to stock.
VOR|vehicle off road|A down truck.
Alligator|gator|A strip of tread thrown from a recapped tyre, lying in the road.
Backhaul|back haul|A load carried on the return trip.
Bedbugger|household mover|A furniture-moving truck or driver.
Bill of lading number|pro number|The tracking number for an LTL shipment.
Blind side|blind-side backing|The passenger side, where the driver cannot see when backing.
Broker|freight broker|Arranges loads between shippers and carriers.
Bull hauler|cattle hauler|A livestock truck.
Bunk|sleeper berth|The bed in a sleeper.
Chicken coop|scale house; weigh station|A weigh and inspection station.
Consignee|receiver|Whoever the load is delivered to.
Detention|detention time|Time a truck is held at a dock beyond the free period.
Dispatch|dispatcher|The office that assigns loads to drivers.
Dock|loading dock|Where trailers are loaded and unloaded.
Drayage|dray|Short-haul moves of containers to and from ports and rail yards.
Drop and hook|drop-hook|Leaving one trailer and taking another already loaded.
Float gears|floating|Shifting without the clutch by matching engine speed.
Four-wheeler|four wheeler|What truck drivers call a car or pickup.
Fuel island|fuel desk|The diesel pumps at a truck stop.
Governed speed|speed limiter; governor|The top road speed set in the engine computer.
Granny gear|low low; creeper gear|The lowest, slowest gear.
Hammer lane|fast lane|The passing lane.
Hazmat|hazardous materials|Regulated dangerous goods; needs placards and an endorsed driver.
Hook up|couple|Connecting tractor to trailer.
Intermodal|container freight|Freight in containers that move by ship, rail and truck.
Layover|layover pay|A wait of a day or more between loads.
Live load|live unload|Loading or unloading while the driver waits.
Load board|loadboard|An online list of freight looking for trucks.
Logbook|logs; e-logs|The record of a driver's hours.
Lumper|lumper fee|Someone hired at a dock to unload a trailer.
Off-tracking|trailer swing|The rear wheels following a tighter path than the front in a turn.
Oversize|over-dimensional; wide load|A load beyond legal size, needing permits and often an escort.
Pilot car|escort vehicle|A car that leads or follows an oversize load.
Placard|hazmat placard|The diamond sign showing what hazardous material is on board.
POD|proof of delivery|The signed paper showing the load arrived.
PrePass|bypass; weigh station bypass|A transponder that lets approved trucks skip weigh stations.
Pre-trip|pre-trip inspection|The driver's walk-round check before driving.
Rate con|rate confirmation|The agreement on what a load pays.
Red tag|tagged out; deadlined|A unit marked not to be used until repaired.
Reefer|refrigerated trailer|A refrigerated trailer, or its cooling unit.
Scale out|scaling|Weighing a truck to check axle and gross weights.
Shipper|consignor|Whoever sends the load.
Skateboard|flatbed|A flatbed trailer.
Slide the tandems|sliding tandems|Moving the trailer axles to shift weight between axle groups.
Spotter|yard dog; yard goat; terminal tractor; shunt truck|A small tractor that moves trailers around a yard.
Team|team drivers|Two drivers sharing a truck so it keeps moving.
Tarping|tarp pay|Covering a flatbed load.
Tolls|toll transponder|Road charges; trucks pay by axle count.
Wiggle wagons|doubles; triples|A tractor pulling two or three short trailers.
Yard|drop yard; terminal|Where a fleet parks trucks and trailers.
Book time|flat rate; labour time|The standard time allowed for a repair, used to price labour.
Comeback|redo|A repair that returns because it was not fixed.
Diag|diagnosis; diagnostic time|Time spent finding the fault.
Estimate|quote for repair|The expected cost of a repair, given before work starts.
In-service date|warranty start|The date a truck first went to work; warranty runs from it.
Mobile service|road service; service truck|A technician who comes to the truck.
Repair order|RO; work order; WO|The shop's record of a job: complaint, cause, correction, parts and labour.
Road call|breakdown call|A repair needed at the roadside.
Shop supplies|misc charge|A charge for rags, cleaners and small hardware used on a job.
Sublet|sublet repair|Work sent to another shop.
Three Cs|complaint cause correction|What a repair order should record.
Tow-in|tow bill|Bringing a dead truck to the shop.
Bin|bin location|Where a part sits on the shelf.
Counter sale|walk-in|A sale to someone at the parts counter.
Cycle count|inventory count|Counting a few bins regularly to keep stock records right.
Dead stock|obsolete stock|Parts that have not sold in a year or more.
Dealer transfer|interbranch; locator|Getting a part from another dealer or branch.
Drop ship|direct ship|Shipping from the supplier straight to the customer.
Fill rate|first-time fill|The share of requests filled from stock.
Fitment|application|What a part fits.
Flyer|promo; special|A monthly list of discounted parts.
Landed cost|delivered cost|What a part costs once freight and fees are added.
Line card|product lines|The list of brands a supplier carries.
Lost sale|lost sale report|A request that could not be filled; tracking them shows what to stock.
MAP|minimum advertised price|The lowest price a seller may advertise.
Min and max|min/max; reorder point|The stock levels that trigger and cap a reorder.
Outside sales|route sales; field sales|Selling by visiting customers, as against the counter.
Pick ticket|picking list|The slip used to pull parts for an order.
Packing slip|packing list|The list in the box of what was shipped.
Rebate|volume rebate; program|Money back from a supplier for hitting purchase targets.
Turns|inventory turns|How many times a year the stock sells through.
Vendor|supplier|Whoever the dealer buys a part from.
Will call|pick-up|An order the customer collects.
Assy|assembly|A part supplied as an assembled unit.
Direct fit|OE fit|Made to fit one application with no changes.
Each, pair and set|ea; pr; st|How many pieces the price covers.
Exc and incl|except; including|Catalogue shorthand for exceptions and inclusions.
ID and OD|inside diameter; outside diameter|The two ways to measure a hose, tube, seal or bearing.
LH and RH|left hand; right hand|Driver's side and passenger side, or thread direction.
Universal|universal fit|Made to fit many applications, usually with some adapting.
W and W/O|with; without|Catalogue shorthand: w/ABS, w/o A/C.
Amp|ampere|The unit of electrical current.
Bar and kPa|kilopascal|Metric pressure: 1 bar is 100 kPa or about 14.5 psi.
Decibel|dB|The unit of loudness, used for horns and alarms.
Gauge|AWG; wire gauge; sheet gauge|A thickness scale where a smaller number is thicker.
GPM|gallons per minute|Flow rate of a pump.
Lb-ft and N·m|pound-feet; newton metres; foot-pounds|Units of torque: 1 lb-ft is about 1.36 N·m.
Lumen|lumens|The unit of light output for lamps.
Ohm|resistance|The unit of electrical resistance; sensors and senders are tested in ohms.
Thou|thousandth; mil|A thousandth of an inch: 0.001.
Volt|voltage|Electrical pressure; trucks are 12 volt.
Watt|wattage|Electrical power: volts times amps.
`;
// ===== more complaints for "What is wrong?" (same block format as symptoms.js) =====
const SYMPTOM_TEXT2 = `
# Coolant in the air system, or air in the coolant
say: coolant in air tanks; air in coolant; bubbles in coolant; coolant pushing out; pressure in the cooling system
- Air compressor head gasket or cracked head @ Air compressor @
- Head gasket @ Head gasket @
- EGR cooler @ EGR cooler @
- Injector cup leaking combustion gas into coolant @ Injector cup @

# Fuel in the oil
say: fuel in oil; oil level rising; oil smells like diesel; making oil; oil thinned out
- Leaking injector or injector seals @ Injector @
- High-pressure pump seal @ High-pressure fuel pump @
- Too many interrupted regens washing fuel past the rings @ Regen, DPF @
- Injector cup or line under the valve cover @ Injector cup @

# Engine knocking or ticking
say: knocking; ticking; tapping; rattle from the engine; rod knock; clatter
ask: What kind of noise? | deep knock under load | light tick at the top | tick that sounds like an exhaust leak
- Rod or main bearing @ Main and rod bearings, Crankshaft @ deep knock under load
- Injector fault or a miss @ Injector @ deep knock under load
- Valve train: lash, rocker, cam follower @ Rocker arm and push tube, Camshaft and followers @ light tick at the top
- Exhaust manifold leak @ Exhaust manifold @ tick that sounds like an exhaust leak
- Loose flex plate, damper or accessory @ Vibration damper, Idler pulley @ light tick at the top

# Engine brake not working
say: jake not working; engine brake weak; jake brake quit; no jake
- Switch, fuse or clutch and throttle switches not allowing it @ Rocker switch, Fuse, Switches on the driveline @
- A solenoid out: weak on one setting @ Engine brake @
- Low oil level or pressure @ Engine oil @
- Lash out of adjustment @ Engine brake @
- VGT actuator fault (on engines that use the turbo for braking) @ Turbo actuator @

# Cruise control will not set
say: cruise will not work; cruise will not set; cruise drops out; no cruise
- Brake light switch or clutch switch stuck on @ Stop light switch, Switches on the driveline @
- Vehicle speed sensor @ Vehicle speed sensor @
- Cruise switches @ Rocker switch, Turn signal switch @
- An active engine fault disabling it @ Fault code @

# Starter stays on or grinds
say: starter grinding; starter stays engaged; starter will not shut off; starter whine
- Starter solenoid or relay stuck @ Starter, Starter solenoid @
- Starter drive or flywheel ring gear worn @ Starter, Flywheel @
- Ignition switch sticking @ Ignition switch @

# Alternator not charging or overcharging
say: not charging; battery light on; overcharging; voltage low; voltage high; boiling batteries
- Belt slipping or broken @ Serpentine belt, Belt tensioner @
- Alternator or its regulator @ Alternator, Voltage regulator @
- Cables, grounds or the sense wire @ Battery cable, Fusible link and mega fuse @
- A bad battery pulling the system down @ Battery @

# Blower works only on high, or not at all
say: fan only on high; blower dead; no air from vents; heater fan quit
- Blower resistor @ Blower motor @
- Blower motor @ Blower motor @
- Fuse, relay or switch @ Fuse, Relay, Rocker switch @
- Cabin filter plugged (weak air) @ Cabin air filter @

# Air only comes out of one set of vents
say: stuck on defrost; air will not switch; no air at the floor; vents will not change; clicking in the dash
- Mode door actuator @ HVAC door actuator @
- Lost air or vacuum supply to the controls on older trucks @ Pressure protection valve @
- Control head @ Rocker switch @

# Water leaking into the cab
say: water in the cab; wet floor; roof leak; leaks when it rains; windshield leak
- Door seals @ Door seal @
- Windshield seal @ Windshield @
- Marker light gaskets on the roof @ Marker light @
- A/C drain tube plugged (water on the floor in hot weather) @ A/C evaporator and expansion valve @
- Heater core (coolant, not water) @ Heater core @

# Door will not open, close or latch
say: door will not latch; door stuck; door sags; door will not open; door pops open
- Latch or striker @ Door handle @
- Worn hinges letting the door drop @ Door hinge and check @
- Handle or rod broken @ Door handle @
- Lock cylinder @ Lock cylinder and keys @

# Hood will not stay up or is hard to close
say: hood slams; hood will not stay up; hood heavy; hood will not latch
- Struts weak @ Hood strut and cable @
- Latches torn @ Hood latch @
- Hinges or guides worn @ Hood hinge and guides @

# Seat will not hold air or rocks
say: seat leaks down; seat sinks; seat will not air up; seat rocks; seat bottoms out
- Seat air bag or line @ Seat parts, Seat @
- Seat height valve @ Seat parts @
- No air to it: pressure protection valve @ Pressure protection valve @
- Worn seat shock or bushings @ Seat parts @

# Horn not working
say: horn dead; air horn weak; horn will not blow; horn stuck on
- Horn valve or lanyard (air horn) @ Horn @
- Fuse, relay or horn button (electric) @ Fuse, Relay, Steering wheel @
- No air: pressure protection valve @ Pressure protection valve @
- The horn itself @ Horn @

# Trailer lights not working
say: trailer lights out; no trailer lights; trailer lights dim; one side of the trailer dark
- Trailer cord or plug @ Trailer cord, 7-way plug @
- Corroded nose box or socket @ Nose box @
- Ground @ Trailer harness @
- Tractor side: fuse or breaker for that circuit @ Fuse, Circuit breaker @
- Harness corrosion inside the trailer @ Trailer harness, Pigtail @

# Reefer or liftgate not working
say: reefer alarm; reefer will not start; liftgate dead; liftgate slow; gate will not lift
ask: Which? | reefer unit | liftgate
- Reefer: battery, fuel, belts, or a sensor alarm @ Reefer unit @ reefer unit
- Liftgate: batteries low or charge line fault @ Liftgate, Battery @ liftgate
- Liftgate: solenoid or control switch @ Liftgate @ liftgate
- Liftgate: low oil or a leaking cylinder @ Liftgate, Hydraulic oil @ liftgate

# Landing gear will not crank
say: landing gear stuck; cannot crank the legs; dollies will not go down; landing gear hard to turn
- Gearbox stripped or dry @ Landing gear, Landing gear parts @
- Bent leg or cross shaft @ Landing gear parts @
- Wrong gear selected (push or pull the crank) @ Landing gear @

# Trailer doors will not open or seal
say: trailer door stuck; door will not close; lock rod bent; door leaking
- Lock rods, cams or keepers bent @ Swing door hardware, Door hardware @
- Hinges seized @ Swing door hardware @
- Door seal @ Trailer door seal @
- Roll-up door: cable, spring or rollers @ Roll-up door parts @

# Dump or hoist will not lift or lower
say: dump will not go up; bed will not come down; hoist slow; wet kit not working; PTO will not engage
ask: What happens? | nothing at all | slow or weak | will not come down
- PTO not engaging: switch, air or cable @ PTO @ nothing at all
- Low hydraulic oil @ Hydraulic oil, Wet kit @ slow or weak, nothing at all
- Worn pump @ Hydraulic pump and valve, Wet kit @ slow or weak
- Filter plugged @ Hydraulic filter @ slow or weak
- Control valve or quick coupler not connected fully @ Hydraulic pump and valve, Hydraulic quick coupler @ will not come down, nothing at all
- Cylinder seals @ Hydraulic cylinder, Dump parts @ slow or weak

# Hydraulic leak
say: hydraulic leak; hydraulic oil leaking; hose blew; leaking cylinder
- Hose or fitting @ Hydraulic hose and fittings @
- Cylinder rod seal @ Hydraulic cylinder @
- Pump shaft seal @ Hydraulic pump and valve @
- Quick couplers @ Hydraulic quick coupler @

# Fifth wheel slack or banging
say: slack in the fifth wheel; trailer bangs; clunk from the trailer; fifth wheel loose
- Jaws worn or need adjusting @ Fifth wheel @
- Bracket pins and bushings @ Fifth wheel @
- Slider not locked or its plungers worn @ Fifth wheel slider parts @
- Trailer kingpin worn @ Kingpin @

# Trailer pulls or dog-tracks
say: trailer pulls; trailer dog tracks; trailer runs sideways; trailer tires wearing
- Axle out of alignment @ Alignment @
- Pivot bushings worn @ Suspension bushing @
- Bent axle or spindle @ Trailer axle @
- Slider pins not all locked @ Slider @
- A dragging brake on one side @ Brake hardware kit, Slack adjuster @

# Wheel nuts loose or studs breaking
say: loose lug nuts; wheel came loose; studs keep breaking; wheel off
- Dirt, rust or paint between wheel and hub faces @ Wheel spacer and guard @
- Nuts not torqued or rechecked @ Torque wrench, Wheel nut @
- Stretched studs from running loose @ Wheel stud @
- Worn stud holes in the wheel @ Wheel @
- Wrong nuts for the wheel type @ Inner and outer cap nuts, Wheel nut @

# Tyre keeps losing air
say: tire keeps going flat; slow leak; tire losing air; flat every morning
- Valve core or stem @ Valve core and cap, Valve stem @
- A nail or cut @ Tyre repair @
- Bead leak from rim corrosion @ Wheel, Tyre chemicals @
- Cracked wheel @ Wheel @
- Inflation system hose or fitting @ Tyre inflation system @

# Blowouts or tyres running hot
say: blowout; tire blew; tires hot; keeps blowing tires
- Under-inflation @ Tyre, TPMS sensor @
- Dragging brake heating the wheel @ Brake hardware kit, Spring brake chamber @
- Mismatched duals carrying uneven load @ Tyre @
- Overload @ Truck classes and weights @
- Bearing failure heating the hub @ Wheel bearing @

# Speed limited or will not rev
say: will not go over 5 mph; stuck at low speed; will not rev; limited to 55; no throttle
- Emissions inducement derate @ SPN 5246: SCR inducement, DEF header, NOx sensor @
- Accelerator pedal sensor @ Accelerator pedal @
- Engine protection derate for heat or oil pressure @ SPN 1569: Engine protection derate @
- A road speed setting in the ECM @ ECM @

# Many warning lights at once
say: dash lit up; christmas tree; all the lights came on; lost communication; gauges dropped out
- Data link fault @ Data link, SPN 639: J1939 data link @
- Low system voltage @ Battery, Alternator, Battery cable @
- A main ground or power feed loose @ Battery cable, Fusible link and mega fuse @
- Water in a connector or module @ Body controller, Terminals and connectors @

# Fuel leak
say: fuel leak; leaking diesel; fuel dripping; smell of fuel
ask: Where? | at the tank | at the filters | on the engine
- Tank seam, strap wear or fittings @ Fuel tank, Fuel tank strap @ at the tank
- Crossover or supply line @ Fuel line @ at the tank
- Filter seal, drain or housing @ Fuel filter, Fuel water separator @ at the filters
- Injector lines or return fittings @ Injector, Fuel line @ on the engine
- Pump seals @ High-pressure fuel pump, Lift pump @ on the engine

# Power steering leak
say: power steering leak; steering fluid leaking; steering box leaking
- Hoses @ Power steering hose and reservoir @
- Steering gear seals @ Steering gear @
- Pump seal @ Power steering pump @

# Transmission leak or noise
say: transmission leaking; trans leak; transmission noise; growl in neutral; whine in gear
- Rear seal or speed sensor O-ring @ Output seal, Vehicle speed sensor @
- PTO cover or gasket @ PTO @
- Input shaft bearing (noise in neutral, clutch out) @ Transmission @
- Low or wrong oil @ Transmission fluid @
- Release bearing (noise with the pedal down) @ Clutch @

# Clutch pedal problems
say: clutch pedal hard; pedal to the floor; no free play; clutch pedal sticks; clutch will not disengage
- Needs adjusting, or the self-adjuster is stuck @ Clutch @
- Linkage worn or hydraulic leak @ Clutch linkage @
- Release bearing or fork @ Clutch, Clutch linkage @
- Pilot bearing seized @ Pilot bearing @

# Diff lock or power divider will not engage
say: diff lock will not work; locker will not engage; power divider will not lock; spinning one wheel
- Air supply or dash valve @ Differential lock, Push-to-connect fitting @
- Shift cylinder at the axle @ Differential lock @
- Indicator switch (it is locked but the light is not on) @ Differential lock @

# Suspension will not air up
say: suspension will not air up; no air in the bags; frame sitting on the axle; will not come up
- Pressure protection valve @ Pressure protection valve @
- Leveling valve or link @ Leveling valve, Height control linkage @
- Dump valve stuck open @ Dump valve @
- Bag blown @ Air spring @

# Lift axle will not raise or lower
say: lift axle stuck down; pusher will not lift; tag axle will not come down; drop axle problem
- Control valve or switch @ Lift axle parts @
- Lift bags leaking @ Lift axle parts @
- Regulator set wrong @ Lift axle parts @

# Cab bounces or bangs
say: cab bouncing; cab banging; rough in the cab; cab rocks
- Cab air springs or cab shocks @ Cab air spring, Shock absorber @
- Cab leveling valve @ Leveling valve @
- Cab mounts @ Cab mount @

# Windshield wipers streak or chatter
say: wipers streak; wipers chatter; wipers smear; cannot see in the rain
- Blades worn @ Wiper blade @
- Arm spring weak @ Wiper arm @
- Washer fluid out or nozzles plugged @ Washer fluid, Washer pump @

# Mirror problems
say: mirror shakes; mirror will not adjust; mirror heater not working; mirror loose
- Bracket or arm loose or cracked @ Mirror parts, Mirror @
- Motor @ Mirror parts @
- Heater element or its fuse @ Mirror parts, Fuse @

# Bunk heater will not run
say: bunk heater not working; webasto will not start; espar smoking; heater shuts off
- Low voltage @ Battery @
- Carbon in the burner, worn glow pin or screen @ Bunk heater @
- Fuel metering pump or air in its line @ Bunk heater @
- Blocked intake or exhaust @ Bunk heater @

# APU or inverter problems
say: apu will not start; apu not cooling; inverter shuts off; no power in the sleeper
- Batteries @ Battery @
- APU service items: filters, belt @ APU @
- Inverter overloaded or cables undersized @ Inverter @
- Low-voltage disconnect tripping @ Battery disconnect @

# Engine oil too hot or coolant in strange places
say: oil temperature high; oil running hot
- Oil cooler restricted @ Oil cooler @
- Low oil level @ Engine oil @
- Coolant system running hot @ Thermostat, Radiator @
- Sensor @ Oil pressure sensor @

# Smell in the cab
say: smell in the cab; exhaust smell; burning smell; sweet smell; fuel smell
ask: What kind? | exhaust | sweet | burning or electrical | fuel
- Exhaust leak under the cab @ Flex pipe, Exhaust manifold, Exhaust clamp @ exhaust
- Heater core or a coolant leak @ Heater core @ sweet
- Wiring or a switch overheating @ Rocker switch, Wire and loom @ burning or electrical
- Dragging brake or slipping clutch @ Brake hardware kit, Clutch @ burning or electrical
- Fuel leak @ Fuel line @ fuel

# Truck will not move
say: will not move; no drive; engine revs but truck does not go; stuck
- Brakes not releasing @ Spring brake chamber, Dash valve @
- Broken axle shaft @ Axle shaft @
- Driveline: U-joint or shaft failed @ U-joint, Driveshaft @
- Clutch gone @ Clutch @
- Power divider or differential failure @ Differential @
- Automated transmission fault @ Automated transmission parts @

# Air seat, horn and suspension dead but brakes work
say: no air to accessories; accessories have no air; seat and horn dead
- Pressure protection valve @ Pressure protection valve @
- A line off or kinked @ Air line @
- Manifold or fitting leak @ Air manifold @

# Brake lights stay on or do not work
say: brake lights stay on; no brake lights; stop lights stuck on
- Stop light switch @ Stop light switch @
- Foot valve not fully releasing @ Foot valve @
- Bulbs, sockets or the trailer cord @ Stop tail turn light, Trailer cord @
- Fuse or wiring @ Fuse, Pigtail @

# Low air warning stays on
say: low air buzzer; low air light on; buzzer will not shut off
- Pressure really is low: leak or supply fault @ Air compressor, Governor, Air line @
- Low air switch @ Low air switch @
- Gauge and switch disagree: wiring @ Pigtail, Air gauge @

# Water or oil in the air system
say: water in the air tanks; oil in the air tanks; milky stuff from the drain; air lines freezing
- Dryer cartridge spent @ Air dryer cartridge @
- Purge valve not working @ Purge valve kit, Air dryer @
- Compressor passing oil @ Air compressor @
- Tanks not being drained @ Drain valve @
- Dryer heater failed (freezing) @ Dryer heater kit @

# Parking brake will not hold
say: parking brake will not hold; truck rolls; rolls with brakes set; park brake weak
- Broken power spring in a chamber @ Spring brake chamber @
- Brakes out of adjustment or linings worn @ Slack adjuster, Brake shoe @
- Oil on the linings @ Wheel seal, Brake shoe @
- A brake left caged @ Caging bolt @

# Brake noise
say: brakes squeal; brakes grind; metal on metal; brakes chatter
- Linings worn to the metal @ Brake shoe, Brake drum @
- Glazed linings or drums @ Brake shoe, Brake drum @
- Weak hardware letting shoes chatter @ Brake hardware kit @
- Dust shield rubbing @ Dust shield @
- Disc brake: pads worn or a caliper hung up @ Brake pad, Air disc brake @

# DEF consumption too high or too low
say: using too much def; not using def; def usage; def level not dropping
- Doser stuck open or leaking @ DEF doser @
- Doser plugged, not dosing @ DEF doser, DEF pump @
- A DEF leak (white crust) @ DEF tank and lines @
- Level sensor reading wrong @ DEF header @
`;
