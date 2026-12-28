const LEARN3 = `
battx batt|Stores the power that starts the engine and runs things with the engine off.|Replace them as a set. One weak one drags down the rest;Test before selling. Dirty ends act like a dead battery;Ask: how many, and stud or post?|cable bhold alt
battx cable|Thick wires that carry the starting current.|Green crust inside the end means replace;Ask: length and end type|batt start gstrap
+battx bbox|Battery box and cover|1|step|Holds the batteries, usually under the cab with a step on top.|Rust under the batteries lets them bounce|bhold
+battx bhold|Battery hold-down|1|bracket|Keeps the batteries from jumping around.|A loose battery dies early from the shaking|batt
+battx bdis|Battery disconnect switch|1|cut off master|Turns off all power when parked.|Stops batteries going flat over a weekend|cable
+battx gstrap|Ground strap|2|braided earth|Joins the engine and cab to the frame so current can get back to the battery.|Strange electric troubles in more than one place often come from this|cable
+battx magsw|Starter relay|1|mag switch solenoid|A small switch that turns on the big current to the starter.|No click at all when you turn the key can be this|start
lights lamp|Lights the road.|Do both for even light;Ask: year, side, and halogen or LED?|fturn
+lights fturn|Front turn signal|2|amber marker|Shows which way the truck is turning.|Fast blinking means one is out|swh
lights mark|The five amber lights on the cab roof that show how wide and tall the truck is.|Water in the lens kills them. Reseal the base|
lights tail|Stop, tail and turn light at the back.|LED lasts far longer and draws less;Ask: round or oval, and which plug?|stpsw recp
+lights lic|License plate light|1|tag|Lights the plate.|A small bulb that still earns a ticket|tail
+lights wlamp|Work light|1|flood back up|Lights up the fifth wheel or the ground behind the cab.|Easy add-on to offer|
+lights fogl|Fog light|2|bumper|Low light that shines under fog.|Sits in the bumper, so rocks get it|bump
+wiring fusep|Fuse and relay panel|1|box power distribution|Splits power to every circuit and protects each with a fuse.|A fuse that blows again means a short. Do not go bigger|relayk
+wiring relayk|Relay and fuse kit|1|breaker|Small plug-in switches and fuses.|Swap a relay with the one beside it to test it|fusep
+wiring charn|Chassis harness|1|loom frame wires|The wires that run down the frame to the lights and sensors.|Look where it is clamped or rubbed|tail
+wiring bualm|Backup alarm|1|beeper|Beeps when the truck is in reverse.|Many job sites will not let a truck in without it|wlamp
+wiring horn|Air horn|2|trumpet roof|Loud horn that runs on air.|If it moans, water or dirt is in the diaphragm|hornv
+wiring hornv|Horn valve|1|lanyard solenoid|Lets air to the horn when you pull or press.|A hiss above the driver’s head is this|horn
glass wind|Lets the driver see out. On older cabs it is two flat halves.|Cracks in front of the driver fail inspection;Ask: left, right or one piece?|wseal2 wiper
+glass wseal2|Windshield seal|1|rubber gasket|The rubber that holds the glass and keeps water out.|Always new with the glass|wind
glass wiper|Clears rain off the glass.|Easy add-on every six months;Ask: length and arm style|warm wash
+glass warm|Wiper arm|2|linkage|Holds the blade and presses it to the glass.|A weak spring lets the blade chatter|wiper wmot
+glass wmot|Wiper motor|1|electric|Swings the wiper arms.|Check the linkage first. It often falls off|warm
+glass wash|Washer bottle and pump|1|fluid tank|Holds and sprays the washer fluid.|Pumps burn out when run dry|wiper
glass mirr|Shows what is beside and behind.|Heated ones stop fogging. Check the switch and fuse before replacing;Ask: side, heated, powered, and which shape?|mbrk
+glass mbrk|Mirror bracket|2|arm mount|The arm that holds the mirror out from the door.|A loose one makes the mirror shake|mirr
doors regu|Moves the window up and down.|A grinding noise with no movement is this. Silence is the switch or motor;Ask: which side, power or crank?|dglass
+doors dglass|Door glass|2|side window|The window in the door.|Comes tempered, so it breaks into small bits|regu
+doors hndl|Door handle|2|outside chrome|Opens the door.|A stiff latch is what breaks handles, so grease the latch|dlat
+doors dlat|Door latch|2|lock striker|Holds the door shut.|A rattle or a door that pops open|hndl
+doors dhng|Door hinge kit|2|pin bushing|What the door swings on.|A door that drops when opened has worn pins|dlat
+doors dseal|Door seal|2|weatherstrip rubber|Keeps out wind, water and noise.|A whistle at road speed is this|
incab seat|Floats on air to soften the ride.|If it will not stay up, check the air line and valve first;Ask: high or mid back, and which base?|belt2
+incab belt2|Seat belt|1|3 point|Holds the driver in a crash.|A frayed edge fails inspection|seat
incab swh|Turn signals, high beams and sometimes the wipers, on one stalk.|If the signals will not cancel, this is it|fturn
+incab swhl|Steering wheel|1|18 inch|What the driver holds.|A popular dress-up part|stsh
+incab ign|Ignition switch|1|key|Starts and shuts off the truck.|Losing power over bumps can be a worn one|magsw
+incab gaug|Gauge cluster|1|dash instrument speedometer|Shows speed, air, oil, heat and fuel.|One dead gauge is usually its sensor, not the cluster|ops cts
+incab apps|Throttle pedal|1|accelerator sensor gas|Tells the computer how much power you want. There is no cable.|A dead pedal with a check engine light points here|ecu
+incab cbag|Cab air bag and shock|2|suspension mount|Softens the ride of the cab.|A cab that leans or slams has a flat one|levl
+incab bunk|Bunk mattress|1|sleeper bed|Where the driver sleeps.|Truck sizes are not house sizes;Ask: sleeper size|
outside hood|Holds the hood shut.|Rubber ones dry out and snap. Offer both sides|hhng
+outside hoodp|Hood|1|bonnet fiberglass|Covers the engine and tips forward.|Freight costs a lot, so ask about the wreck and quote the hinges too;Ask: VIN|hhng grill hood
+outside hhng|Hood hinge kit|2|pivot spring assist|What the hood tips on.|A crooked hood or rubbing fenders|hoodp
outside grill|Lets air into the radiator and gives the truck its face.|Broken bars let road trash hit the radiator;Ask: VIN and which style?|bugs emb
+outside bugs|Bug screen|1|winterfront net|Catches bugs before they plug the radiator.|Quick add-on for Florida love bug season|rad grill
+outside emb|Hood ornament and emblem|1|badge|The badge.|Chrome sells|grill
outside bump|Protects the front and holds the lights.|Chrome shows every scrape, so most are replaced and not fixed;Ask: depth, holes for lights and tow pins|tow bbrk
+outside bbrk|Bumper bracket|2|mount|Bolts the bumper to the frame.|Bent in the same hit as the bumper, so check it|bump
+outside fend|Front fender|2|wheel|Covers the steer tire.|Often one piece with the hood on newer trucks|hoodp
+outside visr|Sun visor, outside|1|drop chrome|Shades the windshield.|Pure looks, and a steady seller|mark
+outside cstep|Cab step|2|running board|What the driver climbs on.|A loose or slick one is how drivers get hurt|bbox
+outside slpr|Sleeper panel and skirt|2|fairing extender|Covers the side below the sleeper.|Forklifts and curbs are the usual cause;Ask: sleeper size and side|
intake air2|Cleans the air going into the engine.|The restriction gauge tells you when, not how it looks;Blowing it out with air tears tiny holes;Trucks with two outside cleaners take two;Ask: old number, or measure it|rgau aclean
+intake aclean|Air cleaner housing|1|can canister cowl|The can that holds the air filter.|Dust past the filter means a bad seal or a dented can|air2
+intake rgau|Air restriction gauge|1|filter minder|Shows how plugged the air filter is.|A good reason to bring up air filters at every visit|air2
+intake intp|Intake pipe and elbow|1|rubber hump boot|Carries clean air from the filter to the turbo.|A split one feeds dust straight into the engine|air2 turbo
fifthx fth|The jaws that lock around the trailer’s king pin.|Too much play feels like a clunk on take-off;Ask: make and model on the plate|fplt frel
+fifthx fplt|Fifth wheel plate|1|top hitch|The greased plate the trailer sits on.|Keep it greased. A dry one makes the truck hard to steer;Ask: make and height|fth fwbrk
+fifthx frel|Release handle|1|pull arm|Unlocks the jaws.|If it is hard to pull, clean and grease before replacing|fth
+fifthx fwbrk|Fifth wheel bracket and pins|2|mount bushing|Lets the plate rock as the truck goes over bumps.|Bushings wear and bang|fplt
+fifthx fslid|Slide lock|1|air slider plunger|Locks the fifth wheel in place after it is moved forward or back.|Stuck ones are often just low air|fplt
+framex rail|Frame rail|2|chassis channel|The two long steel beams everything bolts to.|Never weld or drill the flanges. Cracks and rust between layers are serious|xmem
+framex xmem|Crossmember|6|frame|Ties the two rails together.|Loose bolts leave shiny marks and rust streaks|fbolt
+framex fbolt|Frame bolt kit|1|huck grade 8 flange|Holds brackets and crossmembers to the rails.|Grade 8 only|xmem
framex flap|Stops rocks and spray behind the wheels.|Required by law in most states;Ask: size, and plain or with a logo?|flhg
+framex flhg|Mud flap hanger|2|bracket spring|Holds the mud flap out behind the tire.|Spring ones survive docks better|flap
+framex tow|Tow hook|2|pin eye|Where a wrecker hooks on.|Pulling from the bumper instead bends it;Ask: hook or pin?|bump
+framex dplat|Deck plate|1|catwalk|The step plate behind the cab for hooking up the trailer.|Slick when oily|wlamp
+framex lbar|Rear light bar|1|crossmember panel|Holds the tail lights.|Bent by docks and trailers|tail`;
// put it together: every part gets its assembly, its words and its own spot on the truck
const K = { rail: 'frmrail', hw: 'bhw', abs: 'abss', brg: 'brgo', nut: 'nutx', pan: 'pang', man: 'mang', vcg: 'vcgk', cart: 'dcart', head: 'hgasket', hood: 'hlatch', fth: 'fjaw', diff: 'pinion', shaft: 'cbearing', arm2: 'armb', valv: 'valve', defc: 'defcap', tranf: 'tfilt', regu: 'regul', tie: 'tierod', air2: 'afilt' };
const ASM = {}; AREAS.forEach((a) => a.asm.forEach((s) => { ASM[s.id] = s; s.a = a.a; s.p = a.p; }));
[LEARN, LEARN2, LEARN3].join('').split('\n').forEach((l) => { if (!l) return; const add = l[0] === '+', f = (add ? l.slice(1) : l).split('|'), [asm, id] = f[0].split(' '); let p = by[id];
  if (add) { p = by[id] = { id, k: id, d: f[1], qty: +f[2], aka: f[3] }; P.push(p); f.splice(1, 3); }
  p.asm = asm; if (K[id]) p.k = K[id]; p.does = f[1]; const n = f[2].split(';'); p.know = n.filter((x) => !x.startsWith('Ask: ')); p.ask = n.filter((x) => x.startsWith('Ask: ')).map((x) => x.slice(5)); p.ask = p.ask.map((x) => x[0].toUpperCase() + x.slice(1)); p.with = (f[3] || '').trim().split(' ').filter(Boolean); });
