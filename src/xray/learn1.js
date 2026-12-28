// The map (area > assembly) and what every part does. Lines starting with + are parts the first list didn't have.
// area id | name | camera turn, tilt | assemblies
const AREAS = `engine|Engine|.95,.22|top:Overhead: cam, rockers and valves,bottom:Pistons, rods and crank,efuel:Fuel system,eair:Turbo, EGR and intake,eoil:Oil system,ecool:Water pump and thermostat,edrive:Belt, alternator and starter,gears:Gears, flywheel and seals,esens:Sensors and computer,ewire:Engine wiring and plugs,elines:Engine lines and fittings,brkt:Tags, guards and supports
cooling|Cooling and A/C|.5,.2|rad:Radiator and air cooler,fanx:Fan,hosex:Hoses and surge tank,ac:A/C,heat:Heater and cab air
brakes|Brakes|-.8,.24|rbrake:Rear wheel brake,fbrake:Front wheel brake,absx:ABS
air|Air system|.8,.4|supply:Dryer, governor and tanks,control:Brake valves,trailer:Trailer lines,alines:Air lines and fittings
wheels|Wheels and hubs|.75,.16|wtire:Wheels and tires,hubx:Hub, bearings and seal
steer|Front axle and steering|.5,.2|faxlex:Front axle and king pins,fspring:Front springs,steering:Steering
susp|Rear suspension|1.1,.3|rsusp:Air bags and arms
trans|Clutch and transmission|1.1,.24|clutchx:Clutch,transx:Transmission,tinside:Inside the transmission
drive|Driveline and rear axles|1.1,.42|dshaft:Driveshafts,raxle:Rear axles,axin:Inside the rear axle
fuel|Fuel and DEF tanks|.95,.25|tankx:Fuel tanks,defx:DEF
exhaust|Exhaust and DPF|1.05,.25|after:DPF and SCR,pipes:Pipes and stacks
elec|Batteries and lights|-.9,.25|battx:Batteries and cables,lights:Lights,wiring:Horns, alarms and radio,chwire:Truck wiring and fuses,switch:Switches and outlets
cab|Cab and body|.72,.18|glass:Glass, mirrors and wipers,doors:Doors,incab:Seats and trim,dash:Dash and gauges,sleeper:Sleeper,outside:Hood, grille and chrome,intake:Air filter and intake
frame|Frame and fifth wheel|1,.45|fifthx:Fifth wheel,framex:Frame and mounts,cabmnt:Cab mounts and hood pivots`.split('\n').map((l) => { const [id, name, cam, a] = l.split('|'), [t, p] = cam.split(','); return { id, name, a: +t, p: +p, asm: a.split(/,(?=\w+:)/).map((x) => { const i = x.indexOf(':'); return { id: x.slice(0, i), name: x.slice(i + 1), area: id }; }) }; });
// + assembly id|name|how many|other words|what it does|things to know; Ask: ...|goes with      (no +: a part from the first list, just its assembly and words)
const LEARN = `
top cams|Opens the valves at the right moment. Egg-shaped lobes on a spinning shaft push the rockers, and on some engines fire the injectors too.|A flat or pitted lobe shows up as a miss, low power or a ticking noise;Followers ride on it, so they get changed with it;Ask: engine serial number|followr rock vcg
+top camx|Injector camshaft|1|second cam dual overhead|The older ISX has two cams in the head. This one works the injectors, and the other works the valves.|Only on the dual cam ISX, before the 2010 emissions engine;The single cam ISX15 does not have it;Ask: engine serial number, and is it dual cam?|cams rock
top lift|Rides on the cam lobe and passes the push up the pushrod to the rocker.|A worn roller eats the cam lobe, so look at both;They come out from under the head on many engines, which makes the job bigger|cams push
+top followr|Cam follower roller|12|lifter roller|The small roller on the rocker that rolls along the cam lobe.|If a roller is flat or pitted the cam lobe under it probably is too;Needs clean oil, so ask when the oil was last changed|cams rock
top push|A thin steel tube that carries the push from the cam, low in the block, up to the rocker.|Bent ones usually mean something else went wrong, like a valve touching a piston;Roll it on glass to see if it is straight|rock lift
top rock|A lever that rocks on a shaft. One end is pushed by the cam, the other end pushes the valves or injector down.|Valve and injector settings are checked on a schedule called an overhead;A loose one ticks;Ask: intake, exhaust or injector rocker?|rshaft vcg
+top rshaft|Rocker shaft|1|rail|The bar the rockers pivot on. It also carries oil to them.|A plugged oil hole starves the rockers and scores the shaft|rock
+top vbridge|Valve bridge|12|crosshead yoke|A small steel piece that sits across two valves so one rocker can open both together.|They wear where the rocker touches;Keep them in the order they came out|rock valv
+top vspr|Valve spring|24|coil|Snaps the valve shut after the rocker opens it.|A broken one causes a miss and can drop a valve into the cylinder|vkeep valv
+top vkeep|Valve keepers and seal kit|24|locks retainer stem seal|The little locks that hold the spring to the valve, and the seal that keeps oil from running down the stem.|Worn stem seals give blue smoke at start-up;Cheap to do while the head is apart|vspr valv
top valv|Lets burned gas out of the cylinder and seals it shut the rest of the time.|Exhaust valves run the hottest and burn first;Low compression on one hole is the usual clue|vint vkeep head
+top vint|Valve, intake|12|inlet|Lets fresh air into the cylinder. It is bigger than the exhaust valve.|Seats wear and recess over time, which closes up the valve setting|valv vkeep
+top headc|Cylinder head, reman|1|casting|The heavy casting bolted on top of the block. It holds the valves and injectors, and has passages for air, exhaust, coolant and oil.|Cracks show up as coolant loss, bubbles in the surge tank or coolant in the oil;Comes with a core charge;Ask: engine serial number, bare or loaded?|head hbolt inj
top head|Seals the head to the block so fire, oil and coolant stay apart.|Signs of a bad one are bubbles in the surge tank, coolant loss, or a push of coolant after shutdown;The set includes the small seals for the top end;Ask: engine serial number|hbolt valv stat
+top hbolt|Head bolt|26|cap screw|Clamps the head down hard enough to hold back combustion.|They stretch when tightened, so many shops replace them with the gasket|head headc
+top injs|Injector sleeve|6|cup tube|A thin metal cup the injector sits in. It keeps coolant away from the injector.|A leaking one puts fuel or air into the coolant;Needs special tools to swap|inj injc
+top injc|Injector hold-down clamp|6|fork bolt|Pins the injector into the head against cylinder pressure.|The bolt is usually replaced with the injector|inj injs
top vcg|Seals the valve cover so oil stays inside the top of the engine.|An oily engine side is often just this;Hot oil on the exhaust smells before anyone sees it|vcov ofill
+top vcov|Valve cover|1|rocker cover lid|The lid over the rockers and cam. It keeps oil in and dirt out.|Plastic ones warp and crack, so a new gasket alone may not stop the leak|vcg
+top jake|Engine brake housing|3|jake compression brake retarder|Turns the engine into an air compressor on a downhill. It opens the exhaust valves at the top of the stroke so the truck slows without the wheel brakes.|A weak hold is often a solenoid or low oil pressure;It has its own setting during an overhead;Ask: engine serial number|jsol rock
+top jsol|Engine brake solenoid|3|jake|An electric valve that sends oil to switch the engine brake on.|If only part of the brake works, one solenoid may be dead|jake
bottom pist|Slides in the cylinder. Burning fuel pushes it down, and that push is what turns the crank.|One kit does one hole. A full overhaul takes six;Kits often bring rings, pin and liner together;Ask: engine serial number|rings linr rbr
+bottom rings|Piston ring set|6|compression oil ring|Springy steel bands around the piston. The top ones hold pressure in, the bottom one scrapes oil off the wall.|Worn rings give blow-by, oil use and hard starting;New rings need a fresh liner or a honed one|pist linr
+bottom wpin|Piston pin|6|wrist gudgeon|The steel pin that joins the piston to the rod and lets it swing.|Held by a clip each side. Never reuse the clips|pist crod
bottom linr|A replaceable steel sleeve the piston runs in, with coolant on its outside.|Pinholes from bad coolant let water into the oil, which is why coolant treatment matters;Its height above the block has to be measured|lseal pist cfil
+bottom lseal|Liner seal kit|6|o-ring shim crevice|Rings around the bottom of the liner that keep coolant out of the oil pan.|Coolant in the oil with a good head gasket points here|linr
bottom crod|Ties the piston to the crank and turns up-and-down into round-and-round.|A bent rod shows as odd wear on one side of the piston;The cap and rod are a matched pair|rbolt rbr wpin
+bottom rbolt|Connecting rod bolt|12|cap screw|Holds the rod cap around the crank. It takes the full snatch load on every turn.|Replace them when the rods come apart|crod rbr
bottom rbr|Soft-faced shells between the rod and the crank. They ride on a film of oil.|Low oil pressure and a deep knock point here;Often changed ahead of time as cheap insurance;Ask: standard or undersize?|mbr rbolt oil
bottom mbr|Shells the crank spins in, held by the main caps.|Copper showing on the old ones means they are worn through;Ask: standard or undersize?|thrw rbr
+bottom thrw|Thrust washer set|1|end play|Stops the crank sliding forward and back, mainly when the clutch is pushed.|Too much crank end play often comes from riding the clutch|mbr crk
+bottom mcap|Main bearing cap|7|cradle|Bolts the crank up into the block.|They are machined with the block, so they stay with it and go back in the same order|mbr
bottom crk|The long shaft at the bottom that turns the pistons’ push into spin for the clutch and truck.|Reground ones need undersize bearings;Heavy and slow to ship, so check the damper while waiting;Ask: engine serial number|rbr mbr damp rms
+bottom pcool|Piston cooling nozzle|6|oil jet squirter|Sprays oil up under each piston to keep it from melting.|A bent or plugged one burns up a piston, so check them at every overhaul|pist rbr
+bottom blk|Engine block|1|cylinder short long|The main casting everything else bolts to. It holds the liners, crank, and oil and coolant passages.|Usually sold as part of a reman long block instead;Ask: engine serial number|fplug linr
+bottom fplug|Cup plug kit|1|freeze expansion core|Thin metal cups that seal the casting holes in the side of the block.|A slow coolant drip on the side of the block is often one of these|blk
+bottom bheat|Block heater|1|cold start plug in|An electric element that warms the coolant so the engine starts easily in the cold.|Slow seller in Florida, but trucks that run north need it;Check the cord first|
efuel fuel|The last filter before the injectors. It catches dirt finer than a hair.|Low power under load with a good air filter often starts here;Fill it the way the maker says. Dirty fuel poured in ruins injectors;Ask: engine serial number or old filter number|wsep oil prim
efuel wsep|Pulls water and big dirt out of the fuel first. The bowl at the bottom can be drained.|Water in the fuel light means drain it, then find out why;Changed along with the fuel filter|fuel oil
+efuel fhead|Fuel filter head|1|housing mount base|The casting the fuel filters screw onto. It also carries sensors and check valves.|Air getting in here makes hard starting after it sits overnight|fuel prim
efuel prim|A hand pump that fills the filters and clears air after a filter change.|If it goes soft or leaks, the engine loses its prime|fuel fhead
+efuel lpump|Fuel lift pump|1|transfer feed|Pulls fuel from the tank and feeds the high pressure pump.|Weak lift pumps act like a plugged filter, so change the filter first;Some engines use an electric one to prime|fuel hpp
efuel hpp|Raises fuel to very high pressure so the injectors can spray a fine mist.|A failed one can send metal through the whole system, which turns into rail, lines and injectors;Never loosen a line with the engine running. The spray can cut skin;Ask: engine serial number|inj frail fuel
+efuel frl|Fuel rail|1|common accumulator|A strong tube that stores high pressure fuel for all six injectors.|It is replaced if a pump comes apart and sends metal through it|frail rprv hpp
+efuel rprv|Rail pressure relief valve|1|dump|A safety valve that lets fuel out if rail pressure climbs too high.|One that leaks back causes hard starts and low rail pressure codes|frl
efuel frail|Steel lines from the rail to each injector.|They seal by being crushed once, so many makers want new ones each time;Ask: which cylinder, or the full set?|inj frl
efuel inj|Sprays a fine, exactly timed mist of fuel into the cylinder.|Haze, a miss or fuel in the oil can be a bad one;Newer ones have a trim code that must be typed into the computer;Comes with a core charge;Ask: engine serial number|injs injc frail
+efuel frtn|Fuel return line|1|leak off|Takes unused fuel from the injectors and pump back to the tank.|Return flow is measured to find a leaking injector|inj
+efuel dvalv|Fuel shutoff and doser block|1|aftertreatment|Feeds a little fuel to the exhaust during a cleaning cycle and shuts it off the rest of the time.|If it plugs or leaks, the DPF stops cleaning itself|dosf dpf
eair turbo|Uses exhaust to spin a wheel that crams more air into the engine.|Check the oil supply before blaming the turbo. Dirty oil kills the new one too;Oil in the pipes, whistling or low power are the clues;Comes with a core charge;Ask: engine serial number|tact tgask cacb oil
+eair tact|Turbo actuator|1|vgt electronic motor|An electric motor on the turbo that moves a ring inside to change how hard it boosts. It also helps the engine brake.|On many engines it can be changed without the turbo, but it must be set up with a computer;Ask: engine serial number|turbo
+eair tgask|Turbo gasket and stud kit|1|mounting|Seals the turbo to the exhaust manifold.|A black sooty streak and a chirp mean this is leaking|turbo man
+eair toil|Turbo oil supply and drain lines|1|feed return tube|Bring clean oil to the turbo bearings and let it run back to the pan.|A plugged drain makes a good turbo look like it is leaking oil|turbo oil
eair man|Seals the exhaust manifold to the head.|A ticking noise when cold that goes away hot is the classic sign;Broken studs often turn up during this job|mstud exman tgask
+eair exman|Exhaust manifold|1|three piece header|Gathers exhaust from all six cylinders and sends it to the turbo.|Cracks and warps from heat. Three-piece ones leak where the pieces slide together|man mstud
+eair mstud|Exhaust manifold stud kit|1|bolt spacer|Holds the manifold to the head through hundreds of heat cycles.|Sold with the gaskets because old ones snap|man
eair egr|Cools exhaust gas before it goes back into the engine, using coolant.|If it leaks inside, the engine loses coolant with no puddle and can blow white smoke;Ask: engine serial number|egrv egrt cfil
+eair egrv|EGR valve|1|recirculation|Lets a measured amount of exhaust back into the engine to lower emissions.|Soot makes it stick. Stuck open gives black smoke and poor power|egr egrt
+eair egrt|EGR crossover tube|1|pipe bellows|Carries cooled exhaust across the engine to the intake side.|The bellows crack, which lets soot and heat out|egr mixr
+eair egrd|EGR pressure sensor|1|differential delta|Measures exhaust flow through the EGR system for the computer.|Soot plugs the small tubes, so clean those before replacing it|egrv
+eair mixr|Intake mixer|1|horn elbow|Where cooled exhaust and fresh air blend before the cylinders.|Packs up with soot over the years, which chokes the engine|egrt imang
+eair ithr|Intake throttle valve|1|air|A flap that holds back intake air to raise exhaust heat for cleaning the DPF.|If it sticks closed the truck has no power|mixr
+eair imang|Intake manifold gasket set|1|inlet|Seals the intake to the head.|A leak lets boost out with a hiss and loses power|mixr
+eair cacb|Charge air cooler boot kit|1|hose coupler clamp|Rubber sleeves and clamps that join the boost pipes.|A split one gives a loud hiss under load, black smoke and low power;Oil on it makes it slip off|cac turbo
eoil oil|Cleans the oil before it reaches the bearings.|The most regular sale there is. If they buy oil filters, ask about fuel and water filters too;Ask: engine serial number or old filter number|fuel wsep cfil dplug
+eoil ofh|Oil filter head|1|housing base adapter|The casting that the filter screws onto, with a bypass valve in case the filter plugs.|A leak here gets blamed on the filter. Clean it and look again|oil ocool
eoil ocool|Uses coolant to take heat out of the oil.|If it leaks inside, oil turns up in the coolant or coolant in the oil;Cooler gaskets are often all that is needed|ocg cfil oil
+eoil ocg|Oil cooler gasket kit|1|seal|Seals the cooler to the block so oil and water stay apart.|Worth replacing any time the cooler comes off|ocool
eoil opmp|Pushes oil through the filter and to every bearing.|Low pressure is more often worn bearings or a loose pickup than the pump|pickup rbr
+eoil pickup|Oil pickup tube|1|suction screen|The straw that draws oil from the bottom of the pan, with a screen on the end.|A cracked tube sucks air and drops the pressure|opmp pan
+eoil oreg|Oil pressure regulator|1|relief valve|Bleeds off extra oil so pressure stays in range.|Stuck open gives low pressure at idle|opmp
+eoil opan|Oil pan|1|sump|Holds the oil under the engine.|Aluminum ones crack from road hits and over-tight drain plugs;Ask: front sump or rear sump?|pan dplug
eoil pan|Seals the pan to the block.|Oil on the back of the pan may really be the rear main seal, so look higher first|opan dplug rms
+eoil dplug|Drain plug and washer|1|oil magnetic|Lets the old oil out. The magnet on the end catches metal.|The washer is crushed once and should be new each change|oil
+eoil dipst|Dipstick and tube|1|level gauge|Shows how much oil is in the pan.|The tube cracks at its bracket and leaks|ofill
+eoil ofill|Oil fill cap|1|filler|Covers the oil fill.|A bad seal lets oil mist coat the engine|vcg
+eoil ccv|Crankcase breather filter|1|ccv ventilation blow-by|Cleans oil mist out of the air the engine pushes from its crankcase.|A plugged one builds pressure and makes seals leak all over;Often forgotten at service, so it is an easy one to offer|oil ofill
ecool wp|Moves coolant around the engine and radiator.|A drip from the small weep hole means the seal is going;Good time for a belt, thermostat and hoses;Ask: engine serial number|belt stat hose wpg
+ecool wpg|Water pump seal kit|1|o-ring gasket|Seals the pump to the engine.|Comes with most pumps, sold alone for a reseal|wp
ecool stat|A heat-operated door. It stays shut until the engine is warm, then lets coolant go to the radiator.|Stuck closed runs hot. Stuck open runs cold, burns more fuel and stops the DPF cleaning itself;Some engines use two;Ask: engine serial number|sthou hose
+ecool sthou|Thermostat housing|1|water outlet|The cover that holds the thermostat and connects the upper hose.|Corrosion pits the sealing face and it weeps|stat hose
ecool cfil|Cleans the coolant, and on some trucks adds the chemical that protects the liners.|Extended life coolant takes a plain filter with no added chemical. The wrong one causes trouble;Ask: what color or type of coolant?|hose surg
+ecool cbyp|Coolant bypass tube|1|water transfer|Lets coolant circulate inside the engine while the thermostat is shut.|Its O-rings harden and drip down the front of the engine|stat wp
edrive belt|Drives the alternator, water pump, A/C and sometimes the fan.|Cracks across several ribs or a squeal on wet mornings mean it is time;A new belt on a weak tensioner will not last;Ask: does it have A/C?|tens idlr wp
edrive tens|A spring arm that keeps the belt tight.|If the arm shakes at idle, it is worn out|belt idlr
+edrive idlr|Idler pulley|1|smooth|A free-spinning wheel that guides the belt around a corner.|Spin it by hand. A rough or noisy one is done|belt tens
edrive alt|Makes electricity while the engine runs and keeps the batteries full.|Test the batteries first. Bad batteries burn up a new alternator;Ask: amps, and pad or hinge mount?|belt batt cable
+edrive altb|Alternator bracket|1|mount|Holds the alternator to the engine.|A cracked one throws the belt|alt belt
edrive start|A strong electric motor that spins the flywheel to start the engine.|One click with good batteries points here;Check cables first. A lot of good starters come back;Comes with a core charge|cable batt ringg magsw
edrive comp|Pumps air for the brakes, bags and horn. It is driven by the engine’s gears.|Oil in the air tanks often means it is worn or its line is plugged;Change the dryer cartridge with it;Comes with a core charge;Ask: engine serial number|cart gov compl
+edrive compl|Compressor discharge line|1|braided carbon|Carries hot air from the compressor to the dryer.|Fills with carbon. A plugged one makes a good compressor pump slowly and run hot|comp cart
+edrive psp|Power steering pump|1|hydraulic|Pushes fluid to the steering gear to make steering light.|A groan when turning can just be low fluid;Flush the old fluid or the new pump goes the same way|psres gear pshose
+edrive fhub|Fan hub|1|pulley bearing|The bearing and pulley the fan and its clutch bolt to.|Rock the fan by hand. Any play means the bearing is worn|clutchf belt
gears damp|Soaks up twisting shakes in the crank. It is the heavy round weight on the front of the engine.|A bad one can break a crankshaft, so it is replaced on age as well as damage;Never hit or pry on it|crk fseal
+gears dampb|Vibration damper bolt kit|1|crank|Holds the damper to the crank.|Used once|damp
+gears fseal|Front crank seal|1|main cover|Stops oil leaking out where the crank comes through the front cover.|Comes with a tool that sets it straight. Install it dry if the instructions say so|damp fcovg
+gears fcov|Front gear cover|1|timing case|Covers the gears.|Often resealed instead of replaced|fcovg fseal
+gears fcovg|Gear cover gasket set|1|timing|Seals the gear cover.|A big job for a small leak, so quote the seals and thermostat with it|fseal fcov
gears gset|Sits between two gears and passes the drive from the crank to the cam and pumps.|Timing marks must line up. One tooth off can put a valve into a piston;Ask: which gear, and engine serial number|crkg camg
+gears crkg|Crankshaft gear|1|timing|The gear on the end of the crank that drives all the others.|Pressed on hot|gset
+gears camg|Camshaft gear|1|timing adjustable|Turns the cam at half the speed of the crank.|Backlash between gears is measured, not guessed|cams gset
+gears acgr|Accessory drive gear|1|compressor pump|Drives the air compressor or fuel pump off the gear train.|Lines up with timing marks on some engines|gset comp
+gears flyw|Flywheel|1|heavy disc|A heavy steel disc on the back of the crank. It smooths the engine and gives the clutch something to grab.|Resurface or replace it with every clutch;Heat cracks and blue spots mean it got too hot|ringg cl pilot
+gears ringg|Flywheel ring gear|1|teeth starter|The ring of teeth around the flywheel that the starter grabs.|Grinding at start-up can be chewed teeth here, not the starter|start flyw
+gears flyh|Flywheel housing|1|bell sae|The casting that joins the engine to the transmission.|Has to be centered to the crank or it eats clutches|rms
gears rms|Seals the back of the crank so oil stays out of the clutch.|Oil dripping from the bell housing. The transmission comes out, so offer a clutch at the same time|cl flyw pilot
+gears pilot|Pilot bearing|1|clutch crank|A small bearing in the flywheel that holds the nose of the transmission shaft.|Always replaced with a clutch. A squeal with the pedal down points to it|cl cbr
+gears emnt|Engine mount|4|motor insulator rubber|Rubber blocks that hold the engine and soak up shaking.|A clunk when taking off, or a shake in the cab;Ask: front or rear?|
esens ecu|The engine’s computer. It reads the sensors and decides when and how much fuel to spray.|A new one must be programmed to the truck;Check power and grounds first, because it is rarely the computer;Ask: engine serial number|harn
+esens cks|Crankshaft position sensor|1|speed ckp|Tells the computer how fast the engine turns and where the pistons are.|Can cause cutting out or a long crank with no start|cms harn
+esens cms|Camshaft position sensor|1|cmp|Tells the computer which cylinder is next.|Often replaced along with the crank sensor|cks
+esens ops|Oil pressure sensor|1|temperature sender|Measures oil pressure for the gauge and engine protection.|Check with a real gauge before trusting or blaming it|oil
+esens cts|Coolant temperature sensor|1|ect sender|Tells the computer how hot the coolant is.|If the gauge jumps around, suspect the sensor or low coolant|stat
+esens bps|Boost and air temperature sensor|1|map imap intake manifold|Measures boost pressure and air temperature in the intake.|Gets coated with soot. Cleaning sometimes fixes it|cacb
+esens tss|Turbo speed sensor|1|shaft|Counts how fast the turbo spins.|A fault here can limit power to protect the turbo|turbo
+esens frps|Fuel rail pressure sensor|1|high|Tells the computer the pressure in the rail.|Low pressure codes are usually filters or the pump, so check those first|frl fuel
+esens harn|Engine wiring harness|1|loom injector wires|The bundle of wires that joins every sensor and injector to the computer.|Rubbing and oil soak cause faults that come and go;Repair connectors are a cheaper first step|ecu`;
