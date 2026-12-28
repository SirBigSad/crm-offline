// The first parts drawn on the 3D truck. id, area, 3D key | name | how many a truck takes | other words for it
// No part numbers live here: a truck's own numbers come from its ECAT list, its engine list and your invoices.
const P = `shoe brakes shoes|Brake shoe kit, rear|4|linings pads
drum brakes drum|Brake drum, 16.5 x 7|4|
hw brakes scam|Brake hardware kit|4|springs rollers
seal wheels wseal|Wheel seal, drive|4|hub oil leak
brg wheels hub|Wheel bearing, outer|4|hub cone
sbc brakes springbrake|Spring brake chamber, 30/30|1|can pot maxi parking
svc brakes chamber|Brake chamber, type 24|1|can front
slack brakes slack|Automatic slack adjuster|1|
abs wheels hub|ABS wheel sensor|1|speed
cart air dryer|Air dryer cartridge|1|filter desiccant
dry air dryer|Air dryer, complete|1|
gov air governor|Governor|1|air pressure
comp air compressor|Air compressor, reman|1|
foot air foot|Foot valve|1|treadle brake pedal
relay air relay|Relay valve|1|
glad air gladhand|Glad hand seal, 10 pack|1|trailer rubber grommet
coil air coil|Coiled air lines, 15 foot|1|trailer hose red blue
line air lines|Air line, 3/8, by the foot|12|hose tubing nylon
drain air drain|Tank drain valve|1|pull cord
tank air tanks|Air tank|1|reservoir
stat cooling thermostat|Thermostat, 190 degree|1|
wp cooling waterpump|Water pump|1|coolant
clutchf cooling fanclutch|Fan clutch rebuild kit|1|
blade cooling fan|Fan blade, 32 inch|1|
rad cooling radiator|Radiator|1|
hose cooling hoses|Radiator hose, upper|1|coolant pipe
hosel cooling hosel|Radiator hose, lower|1|coolant pipe
cac cooling cac|Charge air cooler|1|intercooler
acc cooling accomp|A/C compressor|1|air conditioning freon
batt elec battery|Battery, group 31|3|
cable elec cables|Battery cable, 2/0|2|wire
start elec starter|Starter, reman|1|motor crank
alt elec alternator|Alternator, 160 amp|1|charging
belt elec belt|Serpentine belt|1|fan belt
tens elec tensioner|Belt tensioner|1|pulley
oil engine oilfilter|Oil filter|1|lube service pm
fuel engine fuelfilter|Fuel filter|1|service pm
wsep engine watersep|Fuel water separator|1|filter
turbo engine turbo|Turbocharger, reman|1|
head engine hgasket|Head gasket set|1|
inj engine injector|Injector, reman|6|fuel
vcg engine vcover|Valve cover gasket|1|rocker leak
pan engine pan|Oil pan gasket|1|leak
damp engine damper|Vibration damper|1|crank balancer
cfil engine coolfilter|Coolant filter|1|water filter
ocool engine oilcooler|Oil cooler|1|
egr engine egrcooler|EGR cooler, reman|1|exhaust gas
hpp engine hppump|Fuel pump unit, reman|2|high pressure injection
prim engine primer|Hand primer pump|1|fuel
frail engine rail|Injector line set|1|fuel rail pipe
ecu engine ecm|Engine computer, reman|1|ecm module
pist engine piston|Piston kit, one hole|6|rings pin overhaul inframe
linr engine liner|Cylinder liner|6|sleeve overhaul inframe
crod engine rod|Connecting rod|6|con rod
rbr engine rbearing|Rod bearing set|1|overhaul inframe
mbr engine mbearing|Main bearing set|1|overhaul crank
crk engine crank|Crankshaft, reman|1|
rms engine rearseal|Rear main seal|1|crank oil leak
cams engine cam|Camshaft|1|
lift engine lifter|Roller lifter|12|tappet cam follower
push engine pushrod|Pushrod|12|
rock engine rocker|Rocker arm|12|valve
valv engine valve|Valve, exhaust|12|intake
opmp engine oilpump|Oil pump|1|
gset engine geartrain|Timing gear, idler|1|cam gear
arm2 steer arm|Trailing arm bushing|2|suspension
levl steer level|Leveling valve|1|height control air ride
ubt steer ubolt|Spring U-bolt kit|2|
drgl steer draglink|Drag link|1|steering
scr exhaust scr|SCR catalyst|1|def aftertreatment
defc fuel deftank|DEF tank cap|1|diesel exhaust fluid
surg cooling surge|Coolant surge tank|1|reservoir
dshv air dashv|Dash valve, park and trailer|1|push pull knob
tail body taillight|Tail light, LED|2|stop turn lamp
uj drive ujoint|U-joint|2|driveline universal
cl drive clutch|Clutch, 15.5 inch|1|
cbr drive cbrake|Clutch brake|1|
tranf drive trans|Transmission filter|1|gearbox
diff drive pinion|Pinion seal|1|differential rear axle leak
shaft drive cbearing|Driveshaft center bearing|1|carrier driveline
shock steer shock|Shock absorber|4|
bag steer bags|Air spring|1|air bag suspension
leaf steer spring|Front leaf spring|1|
king steer kingpin|King pin kit|1|front axle
tie steer tierod|Tie rod end|2|steering
gear steer sgear|Steering gear, reman|1|box
tire wheels tyres|Drive tire, 11R22.5|8|tyre
rim wheels rims|Aluminum wheel, 22.5 x 8.25|2|rim
nut wheels rims|Lug nut, 33 mm|10|wheel
dpf exhaust dpf|DPF exchange|1|filter soot regen aftertreatment
clamp exhaust clamp|Exhaust clamp, 5 inch|2|band
flex exhaust flex|Flex pipe|1|
stack exhaust stack|Chrome stack, 5 inch|2|pipe
man exhaust manifold|Exhaust manifold gasket set|1|leak tick
air2 body airclean|Air filter|1|engine intake cleaner
wind body windshield|Windshield, left half|1|glass window
mirr body mirror|Mirror, heated|1|glass
lamp body headlight|Headlight, left|1|lamp light
wiper body wiper|Wiper blade, 20 inch|2|
bump body bumper|Bumper, chrome|1|
grill body grille|Grille|1|
hood body hood|Hood latch|2|strap
flap body mudflap|Mud flap, 24 x 30|2|
mark body marker|Cab marker light, LED|5|lamp roof
seat body seat|Air ride seat|1|
regu body doorglass|Window regulator|1|door glass
swh body turnsw|Turn signal switch|1|steering column
fth frame fifth|Fifth wheel jaw kit|1|hitch plate
fcap fuel fuelcap|Fuel cap|1|tank
fstr fuel tankstrap|Fuel tank strap|2|band`.split('\n').map((l) => { const [a, d, qty, aka] = l.split('|'), [id, sys, k] = a.split(' '); return { id, sys, k, d, qty: +qty, aka: aka || '' }; });
const by = Object.fromEntries(P.map((p) => [p.id, p]));
