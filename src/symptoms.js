// ===== symptoms.js — "my truck keeps doing this": from what the customer says to the short list of what it probably is =====
// Each complaint is a block:
//   # the complaint, as a title
//   say: other ways people put it; separated by semicolons
//   ask: a question to ask | answer | answer | answer          (up to three; each answer narrows the list)
//   - what it probably is @ pages of the library to open @ the answers this cause goes with (blank = any)
// Causes are in order, most likely first. General trade knowledge: a short list to check, not a diagnosis.
const SYMPTOM_TEXT = `
# Losing air or an air leak
say: air leak; losing air; leaks down; air pressure drops; hissing; leaking air; will not hold air; air goes down overnight
ask: When does it leak? | pedal released | only with the pedal pressed | only with the parking brake released | all the time
ask: Where is the noise? | at a wheel | under the cab or dash | at the air dryer | at the trailer hook-up | cannot tell
- Spring brake (parking) diaphragm leaking @ Spring brake chamber @ only with the parking brake released, at a wheel
- Service diaphragm in a chamber leaking @ Brake chamber, Spring brake chamber @ only with the pedal pressed, at a wheel
- Glad hand seals or coiled lines @ Glad hand seal, Glad hand, Coiled air lines @ at the trailer hook-up
- Purge valve stuck open, or the governor not unloading @ Air dryer, Governor, Air dryer cartridge @ at the air dryer, pedal released, all the time
- Foot valve leaking at its exhaust @ Foot valve @ under the cab or dash, only with the pedal pressed
- Dash valve or a line behind the dash @ Dash valve, Push-to-connect fitting @ under the cab or dash
- Relay or quick release valve exhaust @ Relay valve, Quick release valve @ only with the pedal pressed
- Chafed or cracked air line or hose @ Air line, Brake hose, Push-to-connect fitting @ pedal released, all the time, cannot tell
- Tank drain valve or a check valve @ Drain valve, Air tank @ pedal released, all the time
- Air suspension: bag or leveling valve @ Air spring, Leveling valve @ pedal released, all the time, cannot tell

# Slow to build air, or will not build air
say: slow to build air; air builds slow; will not build air; compressor runs all the time; takes forever to air up; low air
ask: Does it reach full pressure eventually? | yes but slow | stops at a low pressure | never builds
ask: Any water or oil at the tanks or dryer? | oil | water | neither
- A leak somewhere (check with the engine off) @ Air line, Brake chamber, Air dryer @ yes but slow, neither
- Compressor worn or passing oil @ Air compressor, Air dryer cartridge @ yes but slow, never builds, oil
- Discharge line carboned up or dryer cartridge plugged @ Air compressor, Air dryer cartridge, Air dryer @ yes but slow, oil
- Governor stuck or set low @ Governor @ stops at a low pressure
- Purge valve stuck open @ Air dryer @ never builds, yes but slow
- Dryer saturated, water through the system @ Air dryer cartridge, Drain valve @ water

# Compressor will not shut off, safety valve popping
say: compressor will not cut out; safety valve pops; pop off valve; pressure too high; over 150 psi
- Governor failed or its signal line blocked @ Governor @
- Dryer purge or unloader problem @ Air dryer, Air compressor @
- Safety valve weak with age (pops below 150) @ Safety valve @

# Brakes dragging or will not release
say: brakes dragging; brakes hanging up; brakes will not release; wheel is hot; brakes stuck; brakes locked up; smoking brakes
ask: Which brakes? | one wheel | one axle | all of them | trailer only
ask: Service or parking? | after using the pedal | parking brake will not release | not sure
- Broken power spring or leaking parking diaphragm: spring brake not fully releasing @ Spring brake chamber @ one wheel, parking brake will not release
- Weak or broken return springs, seized rollers @ Brake hardware kit, Brake shoe @ one wheel, one axle, after using the pedal
- Seized S-cam or slack adjuster @ S-cam, Slack adjuster, Camshaft bushing kit @ one wheel, after using the pedal
- Relay or quick release valve slow to exhaust @ Relay valve, Quick release valve @ one axle, all of them, after using the pedal
- Low system pressure, parking brakes partly applied @ Governor, Air compressor @ all of them, parking brake will not release
- Trailer supply not charging: glad hands, tractor protection valve @ Glad hand seal, Tractor protection valve, Spring brake valve @ trailer only
- Seized caliper or guide pins on a disc brake @ Air disc brake @ one wheel
- Frozen with ice or moisture (winter) @ Air dryer cartridge, Air brake antifreeze @ parking brake will not release, all of them

# Brakes pull to one side, or grab
say: pulls when braking; brakes pull; brakes grab; uneven braking; brakes jerk
- Oil or grease on the linings on one side @ Wheel seal, Brake shoe @
- One slack out of adjustment or seized @ Slack adjuster, S-cam @
- Mismatched chambers or slack lengths on one axle @ Brake chamber, Slack adjuster @
- Glazed linings or a cracked drum @ Brake shoe, Brake drum @
- A restricted or kinked hose to one chamber @ Brake hose @

# Weak brakes, long stopping, or out of adjustment
say: brakes weak; will not stop; long stopping; brake fade; out of adjustment; brake stroke; pedal goes far
ask: What changed? | got a stroke or adjustment violation | fades when hot | always weak
- Worn cam bushings, clevis or foundation parts stopping the automatic slack from adjusting @ Camshaft bushing kit, Slack adjuster, S-cam @ got a stroke or adjustment violation
- Linings worn out or glazed @ Brake shoe, Brake hardware kit @ always weak, fades when hot
- Drums worn oversize or heat checked @ Brake drum @ fades when hot, got a stroke or adjustment violation
- Wrong chamber size or stroke fitted @ Brake chamber, Spring brake chamber @ got a stroke or adjustment violation, always weak
- Low delivery pressure: foot valve or relay valve @ Foot valve, Relay valve @ always weak

# ABS light on
say: abs light; abs lamp; abs code; anti lock light; trailer abs light
ask: Tractor or trailer lamp? | tractor | trailer
ask: When did it start? | after wheel or brake work | after rain or washing | no idea
- Wheel sensor pushed out of position @ ABS wheel speed sensor @ after wheel or brake work
- Sensor or its extension cable damaged or corroded @ ABS wheel speed sensor @ after rain or washing, no idea
- Tone ring damaged or rusted @ Tone ring, Hub @ after wheel or brake work, no idea
- Modulator valve or its connector @ ABS modulator valve @ tractor
- Trailer: no power on the blue wire or a bad cord or plug @ Trailer cord, 7-way plug @ trailer
- Trailer ABS valve and ECU assembly @ Trailer ABS valve @ trailer

# Engine overheating
say: overheating; running hot; temperature climbing; temp gauge high; hot on hills
ask: When? | pulling a load or a hill | in traffic or idling | all the time
ask: Losing coolant? | yes | no
- Fan clutch not engaging @ Fan clutch, Fan blade @ in traffic or idling
- Radiator or charge air cooler plugged with dirt and bugs on the outside @ Radiator, Charge air cooler @ pulling a load or a hill
- Thermostat stuck closed @ Thermostat @ all the time, pulling a load or a hill
- Low coolant from a leak @ Radiator hose, Water pump, Radiator, Coolant reservoir @ yes
- Radiator cap weak, pushing coolant out @ Radiator cap @ yes
- Water pump impeller worn or belt slipping @ Water pump, Serpentine belt, Belt tensioner @ all the time, no
- Head gasket or EGR cooler putting gas into the coolant @ Head gasket, EGR cooler @ yes, pulling a load or a hill
- Fan shroud missing or damaged @ Fan shroud @ in traffic or idling

# Losing coolant
say: losing coolant; coolant disappearing; adding coolant; low coolant light; coolant leak; antifreeze leak
ask: Can you see a leak? | yes on the ground | no visible leak
ask: Anything else? | white smoke or sweet smell at the exhaust | oil in the coolant | coolant in the oil | wet floor in the cab | nothing else
- Hoses, clamps or the radiator @ Radiator hose, Hose clamp, Radiator @ yes on the ground
- Water pump weep hole @ Water pump @ yes on the ground
- Cracked surge tank or bad cap @ Coolant reservoir, Radiator cap @ yes on the ground
- EGR cooler leaking into the exhaust @ EGR cooler @ no visible leak, white smoke or sweet smell at the exhaust
- Head gasket or a cracked head @ Head gasket @ no visible leak, white smoke or sweet smell at the exhaust, coolant in the oil
- Oil cooler failed internally @ Oil cooler @ oil in the coolant
- Heater core @ Heater core @ wet floor in the cab
- Air compressor head leaking coolant into the air system @ Air compressor @ no visible leak, nothing else
- Liner seals or a pitted liner @ Cylinder liner, Coolant @ coolant in the oil

# No heat in the cab
say: no heat; heater blows cold; heater not working; cab cold; defrost not working
- Engine not reaching temperature: thermostat stuck open @ Thermostat @
- Low coolant or air in the system @ Coolant, Coolant reservoir @
- Heater valve stuck closed @ Heater valve @
- Heater core plugged @ Heater core @
- Blower not moving air @ Blower motor, Cabin air filter @

# A/C not cold
say: ac not cold; a/c blows warm; air conditioning not working; no ac; ac quit
ask: Does the compressor clutch engage? | yes | no | cycles on and off quickly
ask: Airflow from the vents? | strong | weak
- Low refrigerant from a leak @ Refrigerant, A/C compressor, A/C condenser @ no, cycles on and off quickly
- Compressor clutch or coil failed @ A/C compressor @ no
- Pressure switch or a fuse or relay @ A/C switches and sensors, Relay, Fuse @ no
- Condenser plugged, or the engine fan not coming on @ A/C condenser, Fan clutch @ yes
- Expansion valve or a saturated drier @ A/C evaporator and expansion valve, Receiver drier @ yes
- Cabin filter plugged or blower weak @ Cabin air filter, Blower motor @ weak

# Low power
say: low power; no power; will not pull; sluggish; gutless; down on power; slow on hills
ask: Any smoke? | black smoke | white smoke | none
ask: Any lights or codes? | check engine or derate light | DPF or DEF light | none
- Fuel filters plugged @ Fuel filter, Fuel water separator @ none
- Charge air cooler or a boot leaking boost @ Charge air cooler, Charge air boot @ black smoke, none
- Air filter plugged @ Air filter @ black smoke
- Turbo or its actuator @ Turbocharger, Turbo actuator @ black smoke, check engine or derate light
- Aftertreatment plugged or in derate @ DPF, DOC, DPF pressure sensor @ DPF or DEF light, check engine or derate light
- DEF system fault causing a derate @ DEF header, NOx sensor, DEF pump @ DPF or DEF light
- EGR valve stuck @ EGR valve @ black smoke, check engine or derate light
- Weak lift pump or air in the fuel @ Lift pump, Fuel line @ none, white smoke
- Injectors @ Injector @ white smoke, check engine or derate light
- Boost or other sensor reading wrong @ Boost pressure sensor @ check engine or derate light

# Cranks but will not start, or hard to start
say: will not start; hard starting; cranks but will not fire; long crank; no start
ask: When? | cold mornings | after sitting overnight | any time | after running out of fuel or a filter change
- Air in the fuel: losing prime through a seal, fitting or check valve @ Fuel water separator, Fuel line, Fuel filter @ after sitting overnight, after running out of fuel or a filter change
- Gelled fuel or iced filters @ Fuel additive, Fuel filter, Fuel heater @ cold mornings
- Intake heater or block heater not working @ Intake grid heater, Block heater @ cold mornings
- Plugged filters @ Fuel filter @ any time
- Lift pump weak @ Lift pump @ any time, after sitting overnight
- Low rail pressure: pump, relief valve or injectors @ High-pressure fuel pump, Fuel rail pressure parts, Injector @ any time
- Crank or cam sensor @ Crank and cam sensors @ any time
- Weak batteries cranking too slowly @ Battery, Battery cable @ cold mornings

# Will not crank, or clicks
say: will not crank; just clicks; no crank; starter clicks; dead; will not turn over; slow crank
ask: What happens with the key? | one click | rapid clicking | nothing at all | cranks slowly
- Batteries low or one bad in the bank @ Battery @ rapid clicking, cranks slowly
- Corroded or loose cables and grounds @ Battery cable @ one click, cranks slowly, nothing at all
- Starter or its solenoid @ Starter @ one click
- Starter relay (mag switch) @ Starter solenoid @ nothing at all, one click
- Ignition switch or a neutral or clutch safety switch @ Ignition switch @ nothing at all
- Alternator not charging, so the batteries are flat @ Alternator, Serpentine belt @ rapid clicking, cranks slowly

# Batteries keep going dead
say: batteries dead; battery keeps dying; dead in the morning; will not hold a charge; battery light
ask: When? | overnight or after sitting | while driving
- Alternator not charging @ Alternator, Serpentine belt, Belt tensioner @ while driving
- Old batteries, or one bad battery pulling the rest down @ Battery @ overnight or after sitting
- A drain with the key off: inverter, lights, a fridge @ Inverter, Battery disconnect @ overnight or after sitting
- Corroded cables or grounds @ Battery cable @ while driving, overnight or after sitting

# Engine dies or stalls
say: dies; stalls; shuts off; cuts out; quits running; engine shuts down
ask: When? | at idle | under load | randomly then restarts
- Fuel starvation: filters, air leak, lift pump @ Fuel filter, Fuel water separator, Lift pump @ under load, at idle
- Low coolant or low oil pressure shutdown @ Coolant level sensor, Oil pressure sensor, Coolant reservoir @ randomly then restarts
- Crank or cam sensor dropping out @ Crank and cam sensors @ randomly then restarts
- Loose power or ground to the ECM @ Battery cable, ECM, Ignition switch @ randomly then restarts
- Idle shutdown timer doing its job (ask) @ ECM @ at idle

# Rough idle or a miss
say: rough idle; misfire; miss; runs rough; shaking at idle; knocking
- Injector @ Injector @
- Air in the fuel @ Fuel water separator, Fuel line @
- EGR valve stuck open @ EGR valve @
- Engine mounts collapsed (shake, not a miss) @ Engine mount @
- Valve adjustment or a mechanical fault @ In-frame kit @

# Black smoke
say: black smoke; smoking black; rolling coal; soot
- Air filter plugged @ Air filter @
- Boost leak: charge air cooler, boots, clamps @ Charge air cooler, Charge air boot, Hose clamp @
- Turbo not making boost @ Turbocharger, Turbo actuator @
- EGR stuck open @ EGR valve @
- Injectors over-fuelling @ Injector @
- On a DPF truck, black smoke at the pipe means the DPF is cracked or missing @ DPF @

# White smoke
say: white smoke; smoking white; steam from the stack
ask: Smell? | sweet (coolant) | raw fuel | none and only when cold
- Coolant in the exhaust: EGR cooler or head gasket @ EGR cooler, Head gasket @ sweet (coolant)
- Unburnt fuel: injector, low compression or timing @ Injector @ raw fuel
- Cold engine, intake heater not working @ Intake grid heater @ none and only when cold
- DEF crystallising or a regen in progress (normal vapour) @ DEF doser, Regen @ none and only when cold

# Blue smoke or using oil
say: blue smoke; burning oil; using oil; oil consumption; adding oil
- Turbo seals passing oil @ Turbocharger @
- Worn rings and liners @ In-frame kit, Cylinder kit @
- Crankcase filter plugged, pushing oil into the intake @ Crankcase filter @
- Valve guides or seals @ Head gasket @
- Air compressor passing oil (shows in the air tanks) @ Air compressor @

# Oil leak
say: oil leak; leaking oil; oil on the ground; oil dripping
ask: Where? | front of the engine | rear of the engine or bell housing | side or top of the engine | under the oil pan | at a wheel | at an axle
- Front crank seal or gear cover @ Rear main seal, Vibration damper @ front of the engine
- Rear main seal @ Rear main seal @ rear of the engine or bell housing
- Valve cover gasket @ Valve cover gasket @ side or top of the engine
- Oil cooler or filter head seals @ Oil cooler, Oil filter @ side or top of the engine
- Oil pan gasket or drain plug @ Oil pan gasket @ under the oil pan
- Turbo oil lines @ Turbocharger @ side or top of the engine
- Wheel seal @ Wheel seal @ at a wheel
- Pinion seal or axle gasket @ Pinion seal, Axle flange gasket @ at an axle
- Crankcase pressure from a plugged breather pushing oil out everywhere @ Crankcase filter @ side or top of the engine, front of the engine

# Oil in the coolant, or coolant in the oil
say: oil in coolant; milky oil; chocolate milk; coolant in oil; oil in the radiator
- Oil cooler @ Oil cooler @
- Head gasket @ Head gasket @
- EGR cooler (coolant loss, not usually oil mixing) @ EGR cooler @
- Liner seals or a cracked liner or block @ Cylinder liner @
- Air compressor head @ Air compressor @

# Low oil pressure
say: low oil pressure; oil pressure light; oil pressure dropping; oil gauge low
- Low oil level or wrong or diluted oil @ Engine oil, Dipstick and tube @
- Sensor or gauge reading wrong @ Oil pressure sensor, Gauges and cluster @
- Plugged oil filter @ Oil filter @
- Worn bearings or oil pump @ Main and rod bearings, Oil pump @
- Fuel dilution from a leaking injector @ Injector @

# Keeps regenerating, DPF light, or stuck in derate
say: regen all the time; keeps regening; dpf light; dpf full; derate; limp mode; parked regen; 5 mph derate
ask: What kind of driving? | short trips and idling | highway
ask: Which light or code? | DPF soot or pressure | DEF or NOx | no idea
- Duty cycle: too much idling and short runs to burn soot @ Regen, DPF @ short trips and idling
- DPF pressure sensor or its hoses giving a false reading @ DPF pressure sensor @ DPF soot or pressure
- DOC face plugged or the doser not spraying, so regens fail @ DOC, Aftertreatment fuel injector @ DPF soot or pressure
- DPF full of ash and due for cleaning @ DPF @ DPF soot or pressure, highway
- Temperature sensors @ Exhaust gas temperature sensor @ DPF soot or pressure
- An engine fault making extra soot: EGR, injectors, boost leak @ EGR valve, Injector, Charge air cooler @ highway, DPF soot or pressure
- NOx sensor or DEF quality @ NOx sensor, DEF header, DEF @ DEF or NOx
- DEF pump, doser or lines @ DEF pump, DEF doser, DEF filter @ DEF or NOx

# DEF light or DEF problems
say: def light; def code; def quality; def level wrong; using too much def; def frozen
- Level, temperature or quality sensor in the tank @ DEF header @
- Contaminated or old DEF @ DEF @
- Pump or its filter @ DEF pump, DEF filter @
- Doser plugged with crystals @ DEF doser @
- Heated line or tank heater failed (cold weather) @ DEF tank and lines @
- NOx sensors @ NOx sensor @

# Check engine light
say: check engine; engine light; mil; code; throwing a code; fault light
- Get the code first: SPN and FMI, or the maker's number @ Fault code @
- Aftertreatment sensors are the most common cause on newer trucks @ NOx sensor, DPF pressure sensor, Exhaust gas temperature sensor @
- Engine sensors and wiring @ Wheel speed and other sensors, Pigtail @

# Vibration at road speed
say: vibration; shakes at speed; shimmy; vibrates on the highway; steering wheel shakes
ask: Where do you feel it? | steering wheel | seat or floor | whole truck
ask: When? | at a certain speed | under power only | all the time
- Steer tyres out of balance, out of round or worn unevenly @ Tyre, Balancing compound, Wheel @ steering wheel, at a certain speed
- Loose steering parts or king pins @ Tie rod end, King pin, Drag link @ steering wheel
- Worn shocks @ Shock absorber @ steering wheel, seat or floor
- U-joints worn or the shaft out of balance or phase @ U-joint, Driveshaft @ seat or floor, under power only, at a certain speed
- Centre bearing @ Centre bearing @ seat or floor, under power only
- Drive tyres or a bent wheel @ Tyre, Wheel @ seat or floor, whole truck
- Driveline angle wrong: ride height off @ Leveling valve, Torque rod @ under power only
- Brake drum out of balance or out of round @ Brake drum @ whole truck, at a certain speed

# Shudder or vibration on take-off
say: shudder on take off; shakes pulling away; vibration starting out; chatter taking off
- Centre bearing @ Centre bearing @
- U-joints @ U-joint @
- Clutch chatter: worn or contaminated disc, flywheel @ Clutch, Flywheel @
- Ride height wrong, changing driveline angles @ Leveling valve @
- Torque rod bushings or engine mounts @ Torque rod, Engine mount @

# Clunk or bang
say: clunk; bang; knock; pops; clunks when shifting; noise over bumps
ask: When? | taking up drive or shifting | over bumps | turning | coupling or pulling a trailer
- U-joint or slip yoke worn @ U-joint, Yoke, Driveshaft @ taking up drive or shifting
- Torque rod bushings @ Torque rod @ taking up drive or shifting, over bumps
- Differential backlash or a worn power divider @ Differential @ taking up drive or shifting
- Spring pins, bushings or a broken leaf @ Spring pin, Leaf spring, Suspension bushing @ over bumps
- Shocks or their mounts @ Shock absorber @ over bumps
- Cab mounts or cab air springs @ Cab mount, Cab air spring @ over bumps
- King pins or tie rod ends @ King pin, Tie rod end @ turning
- Fifth wheel jaws worn or out of adjustment @ Fifth wheel @ coupling or pulling a trailer

# Steering loose, wanders, or pulls
say: steering loose; wanders; play in the steering; pulls to one side; will not track straight; darting
ask: Which? | free play in the wheel | wanders on the road | pulls one way
- Drag link or tie rod ends worn @ Drag link, Tie rod end @ free play in the wheel
- Steering shaft joints @ Steering shaft @ free play in the wheel
- Steering gear worn or out of adjustment @ Steering gear @ free play in the wheel, wanders on the road
- King pins @ King pin @ wanders on the road
- Alignment: toe, or a drive axle out of square @ Alignment, Torque rod @ wanders on the road, pulls one way
- Tyre pressure or mismatched steer tyres @ Tyre @ pulls one way
- A dragging brake @ Slack adjuster, Brake shoe @ pulls one way
- Worn spring pins or suspension bushings letting the axle shift @ Spring pin, Suspension bushing @ wanders on the road

# Hard steering
say: hard steering; stiff steering; heavy steering; no power steering
- Low or foamy fluid, a suction leak @ Power steering fluid, Power steering pump @
- Pump worn @ Power steering pump @
- Steering gear @ Steering gear @
- Reservoir filter plugged @ Hydraulic filter @
- Dry king pins or seized joints @ King pin, Grease @
- Low steer tyre pressure @ Tyre @

# Tyres wearing unevenly
say: tire wear; tires wearing; cupping; wearing on the edge; scalloped; feathered
ask: What pattern? | one shoulder | both shoulders | centre | cupped or scalloped | feathered across the tread
- Camber or king pin wear @ King pin, Alignment @ one shoulder
- Under-inflation @ Tyre, Valve stem, Tyre inflation system @ both shoulders
- Over-inflation @ Tyre @ centre
- Shocks worn or wheels out of balance @ Shock absorber, Balancing compound @ cupped or scalloped
- Loose wheel bearings @ Wheel bearing, Spindle nut @ cupped or scalloped
- Toe setting, tie rod ends @ Alignment, Tie rod end @ feathered across the tread
- Axle out of square: torque rods or suspension bushings @ Torque rod, Suspension bushing @ one shoulder, feathered across the tread

# Sits low, leans, or the suspension leaks down
say: sits low; leaning; suspension leaks down; air bags flat; drops overnight; rides low
ask: When? | overnight | all the time | one corner only
- Air bag leaking @ Air spring @ overnight, one corner only
- Leveling valve leaking or its link broken @ Leveling valve @ all the time, overnight
- A fitting or line to the bags @ Air line, Push-to-connect fitting @ overnight, one corner only
- Broken or sagged leaf spring @ Leaf spring @ one corner only, all the time
- Pressure protection valve not opening, so the suspension gets no air @ Pressure protection valve @ all the time

# Rough ride or bouncing
say: rough ride; bouncing; rides hard; beating me up; bottoming out
- Shocks worn out @ Shock absorber @
- Ride height wrong @ Leveling valve @
- Cab air springs or cab shocks @ Cab air spring, Shock absorber @
- Seat air bag or shock @ Seat @
- Tyre pressure too high @ Tyre @

# Oil on a wheel, or a hot hub
say: oil on the wheel; hub leaking; wheel seal leaking; hot hub; hub smoking; bearing noise; wheel growling
ask: Which? | oil leak | heat or noise
- Wheel seal @ Wheel seal @ oil leak
- Hub cap gasket or window @ Hub cap @ oil leak
- Axle flange gasket on a drive axle @ Axle flange gasket @ oil leak
- Bearing failing from low oil or bad adjustment @ Wheel bearing, Spindle nut, Wheel end kit @ heat or noise
- Dragging brake heating the hub @ Brake hardware kit, Slack adjuster, Spring brake chamber @ heat or noise

# Clutch slipping
say: clutch slipping; rpm goes up but no speed; slips in high gear; clutch smell
- Clutch worn out @ Clutch, Flywheel, Pilot bearing @
- No free play: needs adjusting, or a self-adjuster stuck @ Clutch, Clutch linkage @
- Oil on the disc from a rear main or input seal @ Rear main seal @
- Clutch under-rated for the engine torque @ Clutch @

# Hard to get in gear, or grinding
say: will not go in gear; hard to shift; grinds; grinding gears; cannot get it in gear
ask: When? | from a stop into first or reverse | while moving | range or splitter will not change
- Clutch brake worn out @ Clutch brake @ from a stop into first or reverse
- Clutch not releasing: adjustment, linkage or hydraulic @ Clutch linkage, Clutch @ from a stop into first or reverse, while moving
- Pilot bearing seized @ Pilot bearing @ from a stop into first or reverse
- Range or splitter air parts @ Range cylinder parts, Shift knob @ range or splitter will not change
- Low or wrong oil, or worn synchronisers and gears @ Transmission fluid, Transmission @ while moving

# Jumps out of gear
say: jumps out of gear; pops out of gear; will not stay in gear
- Worn engine or transmission mounts letting it move @ Engine mount @
- Worn shift forks, rails or gear clutching teeth @ Transmission @
- Shifter linkage or tower @ Shift knob, Transmission @
- Range not fully engaging: air parts @ Range cylinder parts @

# Rear end noise
say: rear end howling; diff noise; whine from the back; axle noise; growl from the rear
ask: When? | on power | coasting | all the time | turning
- Low or contaminated gear oil @ Gear oil, Pinion seal @ all the time
- Pinion bearings @ Differential @ coasting, on power
- Ring and pinion wear @ Differential @ on power
- Wheel bearings (changes with a weave left and right) @ Wheel bearing @ all the time, turning
- Power divider @ Differential, Differential lock @ on power
- Tyres (mismatched sizes on a tandem strain the power divider) @ Tyre @ all the time

# Lights out or flickering
say: lights out; lights flicker; no lights; lights dim; headlight out; marker lights out
ask: Which lights? | one lamp | a whole group | all the trailer lights | everything dims
- Lamp or bulb failed @ Headlight, Marker light, Stop tail turn light @ one lamp
- Corroded plug or pigtail at the lamp @ Pigtail @ one lamp
- Fuse, breaker or relay @ Fuse, Circuit breaker, Relay @ a whole group
- Switch @ Rocker switch, Turn signal switch @ a whole group
- Bad ground @ Battery cable, Wire and loom @ a whole group, everything dims
- Trailer cord or 7-way plug @ Trailer cord, 7-way plug, Nose box @ all the trailer lights
- Low system voltage: alternator or batteries @ Alternator, Battery @ everything dims

# Turn signals fast, stuck, or not working
say: blinkers fast; turn signals not working; signals stay on; hyper flash; flasher
- A lamp out on that side @ Stop tail turn light, Marker light @
- Flasher wrong for LED lamps or failed @ Flasher @
- Turn signal switch @ Turn signal switch @
- Trailer plug or cord @ 7-way plug, Trailer cord @

# Trailer brakes or trailer air problems
say: trailer brakes will not release; trailer brakes locked; no air to the trailer; trailer brakes not working
- Glad hand seals or crossed lines @ Glad hand seal, Glad hand @
- Red knob not staying in, low pressure @ Dash valve @
- Tractor protection valve @ Tractor protection valve @
- Trailer spring brake valve or relay valve @ Spring brake valve, Trailer ABS valve @
- Coiled lines cracked or kinked @ Coiled air lines @
- A caged or broken spring brake on the trailer @ Spring brake chamber @

# Fifth wheel will not lock or release
say: fifth wheel will not lock; cannot unhook; hard to unhook; fifth wheel slack; will not couple
- Dry or dirty mechanism: clean and grease @ Fifth wheel, Grease @
- Jaws or lock worn, or out of adjustment @ Fifth wheel @
- Release handle or cable bent @ Fifth wheel @
- Trailer kingpin worn or damaged @ Kingpin @
- Slide lock plungers stuck (sliding fifth wheel) @ Fifth wheel @

# Fuel mileage dropped
say: fuel mileage down; bad mpg; using more fuel; fuel economy
- Tyre pressure and alignment @ Tyre, Alignment @
- Air filter, charge air leaks @ Air filter, Charge air cooler, Charge air boot @
- Thermostat stuck open, engine running cold @ Thermostat @
- Fan clutch locked on @ Fan clutch @
- Frequent regens: aftertreatment trouble @ DPF, DOC @
- Dragging brakes @ Brake hardware kit, Slack adjuster @
- Injectors or sensors @ Injector, Boost pressure sensor @

# Water in the fuel, or fuel gelling
say: water in fuel light; wif light; fuel gelled; gelling; fuel filter froze; waxed up
- Drain the separator; replace the element @ Fuel water separator, Fuel filter @
- Treat the fuel and carry spare filters (cold) @ Fuel additive @
- Fuel heater not working @ Fuel heater @
- Water-in-fuel sensor fault @ Wheel speed and other sensors @
- Bad fuel: tank needs draining @ Fuel tank @

# Squeal or squeak
say: squeal; squeak; chirp; screech; belt noise; squeaks
ask: When? | on start-up or with A/C on | when braking | follows road speed | over bumps
- Belt glazed or the tensioner weak @ Serpentine belt, Belt tensioner @ on start-up or with A/C on
- Idler or accessory bearing @ Belt tensioner, Alternator, A/C compressor @ on start-up or with A/C on
- Brake linings glazed, or a dust shield rubbing @ Brake shoe, Dust shield @ when braking
- U-joint dry @ U-joint @ follows road speed
- Wheel bearing @ Wheel bearing @ follows road speed
- Dry spring pins, bushings or fifth wheel @ Spring pin, Grease, Fifth wheel @ over bumps

# Exhaust leak or exhaust noise
say: exhaust leak; loud exhaust; ticking; soot under the hood; exhaust smell in the cab
- Manifold gasket, cracked manifold or broken studs @ Exhaust manifold @
- Flex pipe @ Flex pipe @
- Clamps and gaskets at the aftertreatment joints @ Exhaust clamp @
- Turbo gaskets @ Turbocharger @
- EGR cooler or tube leaks @ EGR cooler @

# Turbo whistle, whine or siren
say: turbo noise; whistling; siren noise; whoosh; turbo whine
- Boost leak: boots, clamps, charge air cooler @ Charge air boot, Hose clamp, Charge air cooler @
- Turbo bearings or a damaged wheel @ Turbocharger @
- Exhaust leak before the turbo @ Exhaust manifold @
- Air filter housing or intake pipe loose @ Air filter @

# Wipers, washers or windows not working
say: wipers quit; wipers not working; washer not spraying; window will not go up; window stuck
- Fuse or switch @ Fuse, Turn signal switch, Window and door switches @
- Wiper motor or linkage @ Wiper motor, Wiper arm @
- Washer pump, or the fluid is frozen @ Washer pump, Washer fluid @
- Window regulator or motor @ Window regulator @

# Fan runs all the time, or never
say: fan always on; fan roaring; fan will not shut off; fan never comes on
- Fan clutch failed locked or failed free @ Fan clutch @
- Fan solenoid valve or its air supply @ Fan clutch @
- Coolant temperature sensor or A/C pressure switch telling it to run @ Coolant temperature sensor, A/C switches and sensors @
- Wiring or the ECM output @ Pigtail @

# Speedometer or gauges not working
say: speedometer not working; speedo dead; gauges dead; gauge reads wrong; cruise will not set
- Vehicle speed sensor @ Vehicle speed sensor @
- Sender for that gauge @ Fuel sender, Oil pressure sensor, Coolant temperature sensor @
- Cluster fault or its power and ground @ Gauges and cluster, Fuse @
- Wiring @ Pigtail, Wire and loom @
`;
const SYMPTOMS = (() => { const out = []; let cur = null;
  for (const raw of (SYMPTOM_TEXT + '\n' + SYMPTOM_TEXT2 + '\n' + SYMPTOM_TEXT3).split('\n')) { const l = raw.trim(); if (!l) continue;
    if (l.startsWith('# ')) { cur = { title: l.slice(2), id: 'sx-' + l.slice(2).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), say: [], asks: [], causes: [] }; out.push(cur); }
    else if (!cur) continue;
    else if (l.startsWith('say:')) cur.say = l.slice(4).split(';').map((s) => s.trim()).filter(Boolean);
    else if (l.startsWith('ask:')) { const p = l.slice(4).split('|').map((s) => s.trim()); cur.asks.push({ q: p[0], opts: p.slice(1) }); }
    else if (l.startsWith('- ')) { const p = l.slice(2).split('@').map((s) => s.trim()); cur.causes.push({ text: p[0], pages: (p[1] || '').split(',').map((s) => s.trim()).filter(Boolean), when: (p[2] || '').split(',').map((s) => s.trim()).filter(Boolean) }); } }
  return out; })();
// words are cut back hard here, so "leaking", "leaks" and "leak" are one word, and the small words people wrap a complaint in are dropped
const SX_SKIP = new Set('my the a an it its is are was keeps keep kept keeping truck trailer tractor unit when and or on in to of i he she they we have has had got get gets getting that this there just really still always been being do does did says said say customer driver guy from with for at all time some thing something problem issue having trouble'.split(' '));
const sxStem = (w) => { w = String(w).toLowerCase().replace(/[^a-z0-9]/g, ''); if (w.length > 4) w = w.replace(/(ing|ed|es|s)$/, ''); else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1); return w.length > 3 ? w.replace(/e$/, '') : w; };
const sxWords = (s) => String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !SX_SKIP.has(w)).map(sxStem).filter(Boolean);
let _sxIdx = null;
function sxIndex() { if (_sxIdx) return _sxIdx; const df = new Map(), docs = SYMPTOMS.map((s) => { const title = new Set(sxWords(s.title)), all = new Set(sxWords(s.title + ' ' + s.say.join(' '))); for (const w of all) df.set(w, (df.get(w) || 0) + 1); return { s, title, all, phrases: s.say.concat([s.title]).map((p) => sxWords(p)).filter((p) => p.length) }; }); return (_sxIdx = { docs, df, n: docs.length }); }
// symptomFind('my brakes keep dragging') -> the complaints it most likely is, best first
function symptomFind(q) {
  const qw = sxWords(q); if (!qw.length) return []; const ix = sxIndex(), have = new Set(qw), out = [];
  // a part named in the complaint counts too: "my slack keeps..." points at complaints whose causes open that page
  const named = new Set(); try { for (const g of termGroups()) for (const t of g.terms) { const tw = t.map(sxStem); if (tw.length && tw.every((w) => have.has(w))) named.add(g.name); } } catch (_) {}
  for (const d of ix.docs) { let score = 0; for (const w of have) if (d.all.has(w)) score += (d.title.has(w) ? 1.5 : 1) * Math.log(1 + ix.n / (ix.df.get(w) || 1));
    for (const p of d.phrases) if (p.every((w) => have.has(w))) { score += 2 + p.length; break; }
    let part = 0; if (named.size) for (const c of d.s.causes) if (c.pages.some((pg) => named.has(pg))) part++; if (part) score += 1.2 + Math.min(part, 3) * 0.4;
    if (score > 0.9) out.push({ s: d.s, score, named: [...named] }); }
  return out.sort((a, b) => b.score - a.score).slice(0, 6);
}
// causes of one complaint, split by whether they fit the answers given so far: { fit: [...], rest: [...] }
function symptomCauses(s, answers, named) {
  const fit = [], rest = []; (s.causes || []).forEach((c, i) => { let ok = true, hits = 0;
    s.asks.forEach((a, qi) => { const pick = answers && answers[qi]; if (!pick) return; const mine = c.when.filter((w) => a.opts.includes(w)); if (!mine.length) return; if (mine.includes(pick)) hits++; else ok = false; });
    const boost = named && c.pages.some((p) => named.includes(p)) ? 1 : 0; (ok ? fit : rest).push({ c, key: -(hits * 2 + boost) * 100 + i }); });
  const order = (a) => a.sort((x, y) => x.key - y.key).map((x) => x.c); return { fit: order(fit), rest: order(rest) };
}
// pages of the library where what customers say, or how it fails, sounds like this
function symptomPages(q, skip) { const qw = [...new Set(sxWords(q))]; if (!qw.length) return []; const out = []; for (const e of LIB) { if (e.guide || (skip && skip.has(e.name))) continue; const text = new Set(sxWords((e.says || '') + ' ' + (e.fails || '') + ' ' + e.name + ' ' + e.aka.join(' '))); let n = 0; for (const w of qw) if (text.has(w)) n++; if (n >= Math.min(2, qw.length)) out.push([n / qw.length, e]); } return out.sort((a, b) => b[0] - a[0]).slice(0, 6).map((x) => x[1]); }

// ---------- the screen ----------
const libIdOf = (name) => { const e = LIB.find((x) => x.name === name); return e ? e.id : ''; };
function fixView() {
  const q = S.f.fixq || '', back = '<div class="bar"><button class="btn sm quiet" data-a="fix-close">' + ic('back') + 'Knowledge</button><h2 class="grow">What is wrong?</h2></div>';
  const box = '<input class="inp" id="fixq" data-i="lf" data-k="fixq" value="' + esc(q) + '" placeholder="What did they say? My brakes keep dragging" aria-label="What did the customer say" autocomplete="off">';
  const pageBtn = (name) => { const id = libIdOf(name); return id ? '<button class="chip" data-a="open" data-t="misc" data-id="' + id + '">' + esc(name) + '</button>' : ''; };
  const causeHtml = (c, dim) => '<div class="fix-cause' + (dim ? ' dim' : '') + '"><div class="t">' + esc(c.text) + '</div><div class="chips">' + c.pages.map(pageBtn).join('') + '</div></div>';
  const s = S.f.fixid && SYMPTOMS.find((x) => x.id === S.f.fixid);
  if (s) { const ans = S.f.fixa || {}, found = q ? symptomFind(q).find((x) => x.s === s) : null, split = symptomCauses(s, ans, found ? found.named : []), answered = Object.keys(ans).length;
    return back + '<div class="fix-head"><button class="btn sm" data-a="fix-pick" data-id="">' + ic('back') + 'Other complaints</button><h1>' + esc(s.title) + '</h1></div>' +
      s.asks.map((a, qi) => '<div class="fix-ask"><div class="muted small">' + esc(a.q) + '</div><div class="chips">' + a.opts.map((o) => '<button class="chip' + (ans[qi] === o ? ' on' : '') + '" data-a="fix-ans" data-q="' + qi + '" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div></div>').join('') +
      '<div class="group"><span>' + (answered ? 'Fits what they said, most likely first' : 'What it usually is, most likely first') + '</span><span>' + split.fit.length + '</span></div>' + (split.fit.length ? split.fit.map((c) => causeHtml(c)).join('') : '<div class="muted small" style="padding:10px">Nothing on the list fits every answer. Clear one of them, or look at the less likely ones below.</div>') +
      (split.rest.length ? '<div class="group"><span>Less likely given the answers</span><span>' + split.rest.length + '</span></div>' + split.rest.map((c) => causeHtml(c, true)).join('') : '') +
      '<div class="muted small" style="padding:12px 0">A short list to check, from general trade knowledge. It narrows things down; it does not replace looking at the truck.</div>'; }
  if (!q.trim()) return back + box + '<div id="list"><div class="muted small" style="padding:8px 0">Type the complaint the way it was said. Or pick one:</div><div class="list">' + SYMPTOMS.map((x) => '<button class="row" data-a="fix-pick" data-id="' + x.id + '"><span class="grow"><div class="t">' + esc(x.title) + '</div></span>' + ic('next') + '</button>').join('') + '</div></div>';
  const hits = symptomFind(q), skip = new Set(), pages = symptomPages(q, skip);
  return back + box + '<div id="list">' + (hits.length ? '<div class="group"><span>Sounds like</span></div><div class="list">' + hits.map((h) => '<button class="row" data-a="fix-pick" data-id="' + h.s.id + '"><span class="grow"><div class="t">' + esc(h.s.title) + '</div><div class="s">' + esc(h.s.causes.slice(0, 3).map((c) => c.text.split(/[:@]/)[0]).join('; ')) + '</div></span>' + ic('next') + '</button>').join('') + '</div>' : '<div class="empty">No complaint on file sounds like that yet. Try fewer words, such as “air leak” or “overheating”.</div>') +
    (pages.length ? '<div class="group"><span>Parts whose pages mention it</span></div><div class="chips" style="padding:4px 0 12px">' + pages.map((e) => pageBtn(e.name)).join('') + '</div>' : '') + '</div>';
}
if (typeof ACT !== 'undefined') Object.assign(ACT, {
  'fix-open': () => { S.f.kfix = true; S.f.fixid = ''; S.f.fixa = {}; renderMain(); const el = document.getElementById('fixq'); if (el && isWide()) el.focus(); },
  'fix-close': () => { S.f.kfix = false; renderMain(); },
  'fix-pick': (el) => { S.f.fixid = el.dataset.id || ''; S.f.fixa = {}; renderMain(); const m = document.scrollingElement; if (m) m.scrollTop = 0; },
  'fix-ans': (el) => { const a = Object.assign({}, S.f.fixa || {}), qi = el.dataset.q; if (a[qi] === el.dataset.v) delete a[qi]; else a[qi] = el.dataset.v; S.f.fixa = a; renderMain(); },
});
