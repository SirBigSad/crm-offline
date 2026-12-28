const LEARN2 = `
rad rad|A big set of thin tubes. Air blows through it and carries off the engine’s heat.|Bugs and dirt between it and the air cooler block it from the inside, so have them look between;Green or white crust marks a leak;Ask: VIN, because it changes with the hood and engine|hose hosel cap cac
+rad rmnt|Radiator mount kit|2|rubber isolator|Rubber that lets the radiator float while the frame twists.|A worn one lets the frame crack the radiator tank|rad
rad cac|Cools the hot air from the turbo before the engine breathes it. Cooler air holds more oxygen.|A leak means low power and high exhaust heat. A shop can pressure test it;Clean it with the radiator|cacb rad
+rad cacp|Charge air pipe|2|cold hot side boost tube|Aluminum pipes that take air from the turbo to the cooler and back to the engine.|Look for shiny rub marks where it touches something|cacb cac
+rad condz|A/C condenser|1|coil|A thin radiator at the very front that takes heat out of the refrigerant.|Bent fins and road rocks end it. The drier gets changed with it;Must be charged by a certified shop|dryr acc
+rad clvl|Coolant level sensor|1|low probe|Warns the driver before coolant gets low enough to hurt the engine.|A false warning may just be a dirty probe|surg
fanx clutchf|Locks the fan on only when the engine needs cooling, and lets it freewheel the rest of the time.|On all the time burns fuel. Never on overheats in traffic;Most are held off by air, so an air leak changes how it acts;Ask: number on the hub tag|blade fhub fsol
fanx blade|Pulls air through the radiator.|One chipped blade shakes the water pump and hub to death;Ask: diameter and number of blades|clutchf shrd
+fanx shrd|Fan shroud|1|ring duct|A tunnel around the fan so it pulls air through the whole radiator, not just the middle.|A broken one runs hot at low speed only|blade
+fanx fsol|Fan solenoid valve|1|air|An electric valve that switches air to the fan clutch.|A cheap thing to check before a fan clutch|clutchf
hosex hose|Carries hot coolant from the engine to the radiator.|Squeeze it cold. Soft, swollen or cracked means replace;Sell the clamps with it|hosel hclmp stat
hosex hosel|Carries cooled coolant from the radiator back to the water pump.|It is on the suction side, so an old one can collapse|hose hclmp wp
+hosex hclmp|Constant tension clamp|8|hose band t-bolt|A clamp with springs that stays tight as the hose heats and cools.|Stops the cold weather drip that plain clamps allow|hose hosel
+hosex hthose|Heater hose|12|by the foot|Takes hot coolant to the cab heater and back.|Sold by the foot. Silicone lasts longer than rubber;Ask: inside diameter|htcore hclmp
hosex surg|The coolant’s overflow and fill tank. It also lets air escape.|Yellow, cracked plastic is common. Check the cap too|cap clvl
+hosex cap|Surge tank pressure cap|1|radiator|Holds pressure on the coolant so it boils at a higher heat.|A weak cap acts like an overheating engine. Cheapest thing to try first;Never open it hot|surg
ac acc|Squeezes the refrigerant and keeps it moving so the A/C can cool.|If the old one came apart, the drier and condenser need changing too;Ask: which refrigerant, and pulley grooves?|dryr txv belt
+ac dryr|A/C receiver drier|1|accumulator filter|Catches moisture and dirt in the A/C system.|Change it any time the system is opened|acc txv
+ac txv|Expansion valve|1|block|Drops the refrigerant’s pressure so it turns cold.|A plugged one freezes at the fitting|dryr evap
+ac evap|A/C evaporator|1|core coil|The cold coil in the cab box. Air blown over it comes out cool.|Dirt and a plugged drain wet the floor on the passenger side|txv cabf
+ac htcore|Heater core|1|radiator cab|A small radiator that warms the cab.|A sweet smell and foggy glass mean it leaks|hthose
+ac blow|Blower motor|1|fan heater|The fan that pushes air through the vents.|Works on high only is usually the resistor, not the motor|bres cabf
+ac bres|Blower resistor|1|speed|Sets the fan speeds.|Usually the answer when low speeds quit|blow
+ac cabf|Cab air filter|1|hvac fresh|Cleans the air the driver breathes.|Weak vents often come back with just this. Sleepers may have a second one|blow
+ac acl|A/C hose set|1|line freon|Carries refrigerant between the parts.|Oily dust on a fitting marks the leak|acc dryr
rbrake shoe|Curved steel with thick lining. They spread inside the drum and rub to slow the truck.|Always done in axle sets;Under a quarter inch of lining is out of service;Ask: shoe number, usually stamped on the web|drum hw seal slack
rbrake drum|The heavy iron bowl the shoes rub against. It turns with the wheel.|The largest size it can wear to is cast into it;Heat cracks that reach the edge mean replace;Ask: 16.5 x 7, and does it sit outside the hub?|shoe hw stud
rbrake hw|Springs, pins and rollers that pull the shoes back and hold them in place.|A weak return spring drags the brake and burns new shoes, so sell it with every shoe job|shoe roll bush
+rbrake roll|Cam roller kit|2|s-cam|Rollers on the shoes that ride on the S-shaped cam.|Flat spots make the brake grab|hw shoe scamt
+rbrake spidr|Brake spider|1|anchor plate|The bracket on the axle that the shoes hinge from.|Worn pin holes let the shoes sit crooked|bush
+rbrake scamt|S-camshaft|2|s cam|A shaft with an S-shaped end. As it turns, it spreads the shoes.|Left and right are different;Ask: length, splines and which side?|bush roll slack
+rbrake bush|S-cam bushing kit|2|camshaft seal|Lets the S-cam turn freely in its bracket.|Lift the shaft by hand. Play here throws off the brake adjustment|scamt slack
rbrake slack|The lever between the air chamber and the S-cam. It takes up slack as the lining wears.|An automatic one should not need adjusting by hand. If it does, something else is wrong;Measure the push rod travel to check;Ask: splines and arm length|clevis sbc scamt
+rbrake clevis|Clevis and pin kit|2|yoke push rod|Joins the chamber’s push rod to the slack adjuster.|A worn pin adds travel the inspector will measure|slack sbc
rbrake sbc|Two chambers in one. The front half works the foot brake, the back half has a huge spring that parks the truck when air is gone.|The spring inside can kill. Never open one, and cage it before removal;Air leaking only with the parking brake off points here;Ask: size, 30/30 is common, and stroke|clevis slack line
+rbrake dshld|Brake dust shield|2|backing plate|Keeps road grit out of the brake.|Bent ones scrape the drum and squeal|shoe
fbrake svc|An air-filled can with a rubber diaphragm. Air pushes a rod that turns the slack adjuster.|A leak only while the pedal is down is usually the diaphragm;Ask: type number, stamped on the clamp|fslk line
+fbrake fshoe|Brake shoe kit, front|2|steer linings|Same idea as the rear, on the steer axle.|Often a different width from the rear;Ask: shoe number|fdrm hw
+fbrake fdrm|Brake drum, front|2|steer|The drum on the steer axle.|Do both sides together or the truck will pull|fshoe
+fbrake fslk|Slack adjuster, front|2|steer|Turns the S-cam on the steer axle.|Uneven ones pull the truck to one side|svc
absx abs|Watches the wheel turn and tells the ABS if it is about to lock.|Usually just needs pushing back against the ring. Grease the clip;A light at road speed may be loose bearings|tonr absv
+absx tonr|ABS tone ring|2|exciter teeth|A toothed ring on the hub that the sensor reads.|A cracked or rusty ring gives the same fault as a bad sensor|abs
+absx absv|ABS modulator valve|2|solenoid|Lets air out of a chamber in quick pulses so the wheel keeps rolling.|A steady leak here can be dirt in the valve|abs absc
+absx absc|ABS control module|1|ecu computer|The computer for the ABS and traction control.|Blink codes can be read from the dash on many trucks before replacing anything|absv abs
supply dry|Takes water and oil out of the air before it reaches the tanks.|A sneeze every so often is normal. Constant blowing is not;Ask: model, on the tag|cart gov purge
supply cart|The drying beads inside the air dryer.|Change it about once a year, more often if the compressor passes oil;Water in the tanks means it is overdue;Ask: dryer model|purge gov drain
+supply purge|Dryer purge valve kit|1|exhaust|The valve on the bottom of the dryer that spits out water.|Air blowing nonstop from the dryer is usually this|cart gov
+supply dheat|Dryer heater|1|element|Keeps the purge valve from freezing.|Matters for trucks that run north|purge
supply gov|Tells the compressor when to stop and start pumping.|Stops near 125 psi and starts again around 100;Cheap, so try it before a compressor|comp cart
supply tank|Stores air so there is enough for several stops.|Drain it daily. Rust and dents mean replace;Ask: diameter, length and ports|drain chk
supply drain|Lets water out of the tank.|If water comes out every day, the dryer needs a cartridge|cart tank
+supply chk|Check valve|2|one way tank|Lets air into the tank but not back out, so one leak cannot empty both tanks.|If both gauges fall together, check this|tank
+supply psaf|Safety valve, 150 psi|1|pop off relief|Pops open if pressure climbs too high.|If it goes off, the governor or its line is the real problem|gov
control foot|The brake pedal’s valve. It sends air out in proportion to how hard you push.|Really two valves in one, front and rear;Leaks at the exhaust port under the floor|relay stpsw
+control stpsw|Stop light switch|1|air pressure|Turns the brake lights on when there is air in the brake line.|No brake lights but good bulbs points here|tail foot
control relay|Sits near the rear axles and dumps big tank air into the chambers quickly when the pedal asks.|Leaking at the exhaust can be the valve or a chamber backfeeding it. Test before selling;Ask: crack pressure on the tag|qrv sbc
+control qrv|Quick release valve|1|exhaust|Lets air out right at the axle so the brakes let go fast.|A slow release or hot brakes point here|relay
+control spv|Spring brake valve|1|parking|Controls the parking brakes and works them as a backup if rear air is lost.|Mixed up often with the relay valve. Get the number|relay dshv
control dshv|The yellow and red knobs. Yellow parks the truck, red feeds the trailer.|If it pops out on its own, look for low air first;Pulling the red one leaves the trailer on its own brakes|tpv
+control hndv|Trailer hand valve|1|johnson bar trolley|Works only the trailer brakes by hand.|Handy for checking trailer brakes. Not for parking|tpv
+control tpv|Tractor protection valve|1|breakaway|Saves the truck’s air if the trailer lines come off.|A trailer that will not charge can be this|glad dshv
+control ftg|Air fitting assortment|1|push to connect brass dot|Joins the air lines.|Must be DOT rated for brakes;Ask: tube size|line
trailer glad|The rubber face seal where trailer lines hook up.|Counter item. Hissing at the hookup is almost always this|coil ghnd
+trailer ghnd|Glad hand|2|coupler emergency service|The coupling that joins truck air to the trailer. Red is supply, blue is service.|Bent ones never seal, even with a new rubber|glad coil
trailer coil|Stretchy lines that carry air to the trailer.|Rub marks and flat spots mean replace;Ask: length and swivel ends?|glad abscord
+trailer abscord|Trailer light cord, 7-way|1|pigtail coiled electric abs|Powers the trailer’s lights and ABS. The green one is the ABS kind.|Corroded pins cause odd light troubles. Clean both ends first|recp
+trailer recp|7-way socket|1|receptacle plug nose box|Where the light cord plugs into the truck.|A dab of dielectric grease saves it|abscord
trailer line|Carries air all over the truck.|Colors matter. Green is primary, red is secondary, on most trucks;Sold by the foot;Ask: outside diameter|ftg
wtire tire|Drive tires carry the load and push the truck.|Both tires in a dual must be close to the same height;4/32 tread on steers and 2/32 on the rest is the legal low;Ask: size, position and what it hauls|rim vstem
+wtire stire|Steer tire, 11R22.5|2|front rib|Straight-ribbed tire for the front axle.|Uneven wear points at alignment or king pins, so ask how the old one wore|tie king
wtire rim|Holds the tire and bolts to the hub.|Cracks start at the bolt holes and hand holes;Hub-pilot and stud-pilot wheels do not mix;Ask: bolts, offset and steel or aluminum?|nut stud vstem
wtire nut|Clamps the wheel on.|Recheck the torque after the first 50 to 100 miles;Rust streaks at a nut mean it was loose|stud rim
+wtire stud|Wheel stud|10|bolt|Pressed into the hub. The nut threads onto it.|If one breaks, change the ones beside it as well;Ask: length and which axle|nut hubb
+wtire vstem|Valve stem|10|tire core cap|Lets air into the tire.|Goes in new with every tire|tire
+hubx hubb|Wheel hub|4|aluminum iron|The spinning center the wheel and drum bolt to.|A spun bearing ruins it;Ask: number cast on it|seal brg brgi
hubx brg|A ring of tapered rollers that lets the wheel turn. Smaller than the inner one.|Bearing and its race are a set, never mix old and new;Blue color means it got hot|brgi race seal snut
+hubx brgi|Wheel bearing, inner|4|cone hub big|The bigger bearing deep in the hub. It carries most of the weight.|Metal glitter in the oil means it is coming apart|brg race seal
+hubx race|Bearing race|8|cup|The smooth steel ring pressed into the hub that the rollers run on.|Always change it with its bearing|brg brgi
hubx seal|Keeps the hub’s oil in and off the brakes.|Oil on the shoes means new shoes too, because soaked lining cannot be cleaned;Ask: axle make, or old seal number|brg shoe hgsk
+hubx snut|Spindle nut kit|4|axle lock washer|Holds the bearings at the right tightness.|Bearings are set by a torque and back-off routine. Too tight burns them up|brg seal
+hubx hcap|Oil hub cap|2|sight window|The window cap on steer hubs that holds the oil and shows its level.|Milky oil means water got in|hgsk
+hubx hgsk|Hub cap and axle gasket|4|flange|Paper-thin seal at the end of the hub.|Goes with every wheel seal job|seal axsh
faxlex king|The pin the front wheel swings on when you steer.|Jack it up and rock the wheel top to bottom. Movement means worn;Needs grease often. Dry ones are the top cause;Ask: axle make and model|thrb tie stire
+faxlex beam|Front axle beam|1|i-beam|The forged beam across the front that carries the engine’s weight.|Never heat or bend it. A bent one is replaced|king
+faxlex knuc|Steering knuckle|2|spindle|The part that swings and carries the wheel.|Left and right are different|king tie
+faxlex thrb|King pin thrust bearing|2|shim|Carries the truck’s weight while the wheel swings.|Hard steering that comes back slowly can be this|king
faxlex tie|Joint at each end of the bar that joins both front wheels.|Any play fails inspection. Get an alignment after;Left end is left-hand thread;Ask: thread size and taper|tietb drgl
+faxlex tietb|Cross tube|1|tie rod|The bar that makes both front wheels turn together.|A bent one causes fast tire wear|tie
fspring leaf|Steel leaves that carry the front of the truck.|A lean to one side or a broken leaf means replace. Do both sides together;Ask: number of leaves and axle rating|spin fubl shkl
+fspring spin|Spring pin and bushing kit|2|eye|What the spring hinges on at its front end.|Grease keeps it alive. A clunk over bumps points here|shkl leaf
+fspring shkl|Spring shackle|2|hanger|The swinging link at the back of the spring, so it can get longer as it flattens.|Worn ones make the truck wander|spin
+fspring fubl|Front spring U-bolt|4|clamp|Clamps the spring to the axle.|Used once. Retighten after a few hundred miles|leaf
+fspring fshk|Shock absorber, front|2|damper|Stops the front end bouncing after a bump.|Cupped steer tires can mean dead shocks|leaf stire
steering gear|Turns the steering wheel’s spin into a strong push, using hydraulic pressure.|Leaks at the bottom seal are common and a seal kit may do;Comes with a core charge;Ask: number on the tag|pitm psp psres
+steering pitm|Pitman arm|1|steering|The arm on the steering gear that moves the drag link.|Line up the marks or the wheel sits crooked|gear drgl
steering drgl|The rod from the steering gear to the left wheel.|Play here feels like loose steering. Fails inspection;Ask: length, center to center|tie pitm
+steering stsh|Steering shaft|1|u-joint column lower|Joins the steering wheel to the gear, with joints at the bends.|Notchy steering is often a dry joint. Some can be greased|gear
+steering psres|Power steering reservoir|1|fluid tank filter|Holds the fluid. Many have a filter inside.|Change the filter with a pump or gear|psp pshose
+steering pshose|Power steering hose|1|pressure|Carries fluid between the pump and the gear.|Swells and weeps at the ends first;Ask: pressure or return side?|psp gear
rsusp bag|A rubber air spring that carries the load and gives a soft ride.|Cracks where it folds, or a rub hole, mean replace;Look at the leveling valve and shocks as well;Ask: number molded on it|levl shock line
rsusp arm2|The rubber joint where the suspension arm hinges on the frame.|Worn ones let the axle steer itself and eat tires|tarm trod
+rsusp tarm|Trailing arm|4|beam spring main support|Holds the axle in place and rests on the air bag.|Look for cracks near the axle seat|arm2 ubt
+rsusp trod|Torque rod|2|v-rod bushing panhard|A bar with rubber ends that keeps the axle from twisting or sliding sideways.|A clunk when taking off points here;Ask: length and bushing style|arm2
rsusp levl|Adds or lets out air to keep the frame at the same height.|A truck that leans or sits low may only have a bent link;Ask: which suspension?|bag lvlk
+rsusp lvlk|Leveling valve link|1|rod height|The little rod from the axle to the valve.|A few dollars that fixes a lot of “bad” valves|levl
rsusp shock|Stops the rear end from bouncing, and also keeps the bags from stretching too far.|Sold in sets of four;Oil running down the side means it is done;Ask: suspension make|bag
rsusp ubt|Clamps the axle to its arm.|Used once, and retightened after the first run|tarm
clutchx cl|Joins and separates the engine and transmission when you press the pedal.|Measure pedal free play before condemning it;Oil on it means a rear main or input seal too;Ask: 15.5 inch, 2 inch spline, torque and springs|cbr pilot flyw rms relb
clutchx cbr|A thin disc that stops the transmission’s shaft so first gear goes in without grinding.|Only works at the very bottom of the pedal;Drivers who floor the pedal while shifting tear it up|cl
+clutchx relb|Release bearing|1|throwout|Presses the clutch open. It comes with many clutches.|Needs grease. A squeal with the pedal part way down points to it|cl fork
+clutchx fork|Release fork and shaft|1|yoke cross|The fork that pushes the release bearing.|Worn tips waste pedal travel|relb
+clutchx clnk|Clutch linkage or cable|1|pedal hydraulic slave|Carries your foot’s push down to the clutch.|If the pedal height changed on its own, look here;Ask: rod, cable or hydraulic?|fork
+transx tcase|Transmission, reman|1|gearbox 10 13 18 speed|Swaps gears to trade speed for pulling power.|Comes with a big core charge;Ask: model on the tag, like 10, 13 or 18 speed|cl tranf tmnt
+transx inp|Input shaft|1|main drive gear|The splined shaft that sticks out of the front and into the clutch.|Worn splines make the clutch hang up|cl iseal
+transx iseal|Input shaft seal|1|front|Keeps gear oil out of the clutch.|Oil in the bell housing is this or the rear main. Smell it, gear oil stinks|cl rms
+transx shft|Shift knob and tower|1|stick air master valve|The stick. The knob’s switch uses air to change between low and high range.|Slow range shifts are often air, not gears|rngv
+transx rngv|Range valve|1|slave air splitter|Sends air to change the range or split gears.|An air leak near the shifter or side of the box points here|shft
transx tranf|Cleans the transmission’s oil on boxes that have a cooler.|Not every manual has one;Ask: transmission model|tcool
+transx tcool|Transmission oil cooler|1|heat|Cools the transmission’s oil.|Matters most on heavy haul|tranf
+transx pto|PTO cover and gasket|1|power take off|Covers the opening where a wet kit or pump bolts on.|Dump and tank trucks have a PTO here instead;Ask: 6 bolt or 8 bolt?|
+transx oseal|Output shaft seal|1|rear|Seals the back of the transmission.|Oil slung in a ring under the truck marks it|uj
+transx tss2|Speed sensor|1|speedometer output|Tells the dash and the computer how fast you are going.|A dead speedometer usually starts here|
+transx tmnt|Transmission mount|2|rubber|Rubber that holds the transmission.|Check with the engine mounts|emnt
dshaft shaft|Holds up the middle of a long driveshaft.|The rubber tears first, which gives a shudder when taking off loaded;Ask: shaft size and bolt spacing|uj
+dshaft dsh|Driveshaft|2|driveline tube|A spinning tube that carries power to the rear axles.|Must be balanced and its joints lined up. A dent is enough to shake;Ask: series, length and tube size|uj slip
dshaft uj|A cross with four bearings that lets the driveshaft bend as the axles move.|Red dust around a cap means it has gone dry;Grease until it shows at all four caps;Ask: series, 1810 and 1710 are common|strap shaft
+dshaft strap|U-joint strap kit|2|bolt|Holds the joint in its yoke.|Bolts are used once|uj
+dshaft slip|Slip yoke|1|spline|Lets the shaft get longer and shorter as the axles move.|Up and down play in the splines means it is worn|dsh uj
+raxle axhs|Rear axle housing|2|banjo|The big casting that holds the gears and carries the load.|Seldom sold. Usually comes from salvage|
+raxle rpin|Ring and pinion gear set|1|ratio diff|The gears that turn the power sideways to the wheels.|The ratio sets how the truck pulls and cruises. Both axles must match;Ask: ratio and axle model from the tag|diff brgset
+raxle carr|Differential carrier, reman|1|third member chunk hog head|The whole gear center, ready to bolt in.|Faster than rebuilding. Comes with a core charge;Ask: ratio, front or rear axle, and model|diff axsh
+raxle brgset|Differential bearing kit|1|pinion rebuild|All the bearings and races for one axle’s gears.|A howl that changes when you lift off the throttle points to gears or these|rpin diff
raxle diff|Seals the shaft where it enters the axle.|Oil thrown in a line underneath marks it;Look for a groove worn in the yoke|yoke uj
+raxle yoke|Pinion yoke|2|end|The fork on the axle that the U-joint bolts to.|A groove where the seal rides means a new seal will leak too|diff strap
+raxle axsh|Axle shaft|4|half|Slides through the hub and turns the wheel.|A truck that will not move but all the gears work may have a broken one;Ask: length and splines, left or right|hgsk seal
+raxle ipd|Power divider kit|1|interaxle differential|Shares power between the two rear axles, with a lock for slippery ground.|Spinning one wheel for long burns it up. Lock it before you are stuck|carr
+raxle abrth|Axle breather|2|vent|Lets air in and out as the axle heats and cools.|A plugged one pushes oil out past good seals. Check it before every seal job|seal diff
tankx fcap|Closes the fuel tank and lets it breathe.|A plugged vent can starve the engine;Ask: tank make and neck size, locking?|ftnk
+tankx ftnk|Fuel tank, aluminum|2|diesel|Holds the diesel. Most trucks have one each side.|Can be welded only by a shop that does fuel tanks;Ask: diameter, length, gallons and step cutouts|fstr fsend
tankx fstr|Bands that hold the tank to its brackets.|The rubber strip under it wears and lets it rub through the tank|ftnk
+tankx fsend|Fuel sending unit|1|gauge float level|A float that tells the gauge how much fuel is left.|A gauge stuck on full or empty is usually this;Ask: tank diameter, since the arm has to match|ftnk
+tankx fline|Fuel supply hose|1|pickup|Takes fuel from the tank to the engine.|A tiny air leak here makes it hard to start and gives no puddle|fuel wsep
+tankx tstep|Tank step|2|chrome|The step on the side of the tank.|Loose brackets rub the tank|ftnk
defx defc|Closes the DEF tank. Always blue.|DEF tanks get diesel by mistake, which ruins the system. Do not start it|deft
+defx deft|DEF tank|1|urea|Holds the fluid that cleans the exhaust.|Crystals around the neck are normal. Wash them off with water|defs defc
+defx defs|DEF tank header|1|level quality sensor sender heater|Measures how much DEF there is and whether it is good, and keeps it from freezing.|A bad reading can cut the truck’s power;Test the fluid first. Old DEF goes bad|deft
+defx defp|DEF pump|1|supply module|Pushes DEF to the exhaust and drains the line at shutdown.|Let it finish after the key goes off, or it freezes and crystallizes|deff defd
+defx deff|DEF filter|1|pump|Keeps dirt out of the DEF pump.|Easy to forget. Offer it at the yearly service|defp
+defx defl|DEF line, heated|1|hose|Carries DEF from the tank to the pump and nozzle.|White crust marks the leak|defp
after dpf|Traps soot from the exhaust and burns it off when hot. That burn-off is called a regen.|Ash does not burn, so it must be cleaned out every few hundred thousand miles;If it plugs early, something upstream is making soot;Ask: number on the band|dpfg docx dps
+after docx|DOC|1|oxidation catalyst|The first stage. It makes heat for the DPF to clean itself.|A white or oily face means fuel or coolant got to it|dpf
+after dpfg|DPF gasket and clamp kit|1|v-band|Seals the filter sections together.|Always new when it comes apart, so sell it with every DPF|dpf
after scr|The last stage. DEF turns the smoggy gas into harmless nitrogen and water.|Failing on efficiency is more often bad DEF or a NOx sensor than this|noxo defd
+after defd|DEF nozzle|1|doser injector dosing|Sprays DEF into the hot exhaust.|Plugs with white crystals. Warm water can clear it|defp scr
+after dosf|Fuel doser nozzle|1|hydrocarbon hc injector|Sprays a bit of diesel into the exhaust to start a regen.|Soot plugs it, and then the truck asks for regens all the time|dpf dvalv
+after noxi|NOx sensor, inlet|1|engine out nitrogen|Measures the smog gas before the SCR.|Common failure. The wrong one looks the same, so get the number;Ask: engine serial number or old number|noxo
+after noxo|NOx sensor, outlet|1|tailpipe nitrogen|Measures the gas after cleaning, to prove it works.|Mixing up inlet and outlet is the usual mistake|noxi
+after egts|Exhaust temperature sensor|3|egt probe thermistor|Watches heat before, inside and after the DPF.|Seizes in place. Offer all of them if one breaks|dps
+after dps|DPF pressure sensor|1|differential delta soot|Measures how plugged the filter is.|Check its small hoses for cracks or water first|dpf
pipes flex|A bendy section so the engine can move without cracking the pipe.|Soot marks show the leak;Ask: inside diameter, length and ends|clamp
pipes clamp|Squeezes two pipes together.|A flat band clamp seals better than a U-bolt and comes apart later;Ask: pipe size|flex stack
+pipes dpipe|Turbo exhaust pipe|1|down elbow|Takes exhaust from the turbo down toward the DPF.|Wrapped to keep heat in, so do not leave the wrap off|vband flex
+pipes vband|Turbo V-band clamp|1|marmon|Holds the exhaust pipe to the turbo.|Do not overtighten. A failed one can start a fire|dpipe
+pipes epipe|Exhaust pipe to stacks|1|y elbow|Splits the exhaust to the stacks.|Broken hangers crack it at the elbow;Ask: single or dual stacks?|clamp stack
pipes stack|The tall pipes behind the cab.|Sells on looks as well as wear;Ask: 5, 6, 7 or 8 inch, curved, miter or straight cut?|clamp sbrk hshd
+pipes sbrk|Stack bracket|2|mount exhaust|Holds the stack to the cab or frame.|A broken one cracks the stack at the elbow|stack
+pipes hshd|Stack heat shield|2|guard perforated|Keeps hands and hoses off the hot pipe.|Loose ones rattle and rub the stack;Ask: pipe size and hole style|stack`;
