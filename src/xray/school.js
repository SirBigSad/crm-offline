// Truck school. "=" starts a lesson (id | title | area it belongs to). "-" is a step (words | parts to light). "?" is a question (question | right answer | wrong | wrong | why). "!" is a part to tap on the truck.
const LEVELS = [['Start from zero', 'You have never opened a hood'], ['How it all works', 'Every system, one at a time'], ['What goes wrong', 'Why parts fail and what it feels like'], ['Sell it right', 'What to ask, and what goes with it'], ['Expert', 'The ISX, the W900 and the hard calls']];
const LESSONS = [`
= tour | What a truck is made of | frame
- Start with the outside. A highway tractor is a cab, a hood, and a long frame with wheels under it. The trailer does the carrying. | BODY
- Under the paint, everything bolts to two long steel rails. That is the frame. If you remember one thing, remember that the frame holds all the rest. | rail xmem
- The engine sits up front, between the rails, under the hood. | blk head turbo
- Behind it comes the clutch and the transmission, which pick the gear. | cl tcase
- A long spinning tube, the driveshaft, carries power back to the rear axles. | dsh axhs
- The cab holds the driver. On a sleeper there is a bed behind the seats. | seat bunk swhl
- At the back, the fifth wheel is the big plate the trailer sits on and locks into. | fplt fth
? What does everything on the truck bolt to? | The frame rails | The cab | The rear axles | Two steel rails run the whole length and carry it all.
! Tap the fifth wheel plate | fplt
= power | How power gets to the ground | drive
- Fuel burns inside the engine and pushes pistons down. | pist
- The crankshaft turns that up-and-down push into spinning. | crk
- The flywheel is bolted to the back of the crank. The clutch grabs it to take the power, or lets go so you can shift. | flyw cl
- The transmission trades speed for pulling strength. Low gears pull hard, high gears go fast. | tcase
- The driveshaft carries the spin back. U-joints let it bend as the axles move. | dsh uj
- Inside each rear axle, the ring and pinion turn the spin sideways and slow it down once more. | rpin
- Axle shafts carry it out to the wheels, and the tires push on the road. | axsh tire
? Which part lets the driveshaft bend as the axle moves? | The U-joint | The clutch | The axle shaft | There is one at each end, and they wear out.
? Which comes first after the engine? | The clutch | The driveshaft | The transmission | Engine, clutch, transmission, driveshaft, axle, wheels.
! Tap the clutch | cl
= sides | Which side, which end | steer
- Truck people never say left and right from where they stand. They say driver side and passenger side, from the driver’s seat. | swhl
- The steer axle is the front one. Its tires do the turning. | stire beam
- The drive axles are the ones the engine turns. Most big trucks have two, called a tandem. | axhs tire
- Of the two, the front one is the forward-rear and the back one is the rear-rear. They use different parts, so always ask which. | axhs ipd
- Parts closer to the middle of the truck are inner or inboard. Parts closer to the outside are outer or outboard. | brgi brg
? A customer needs a seal for a drive axle. What must you know? | Which axle | The color of the truck | Which mirror it has | Forward-rear and rear-rear parts are often different.
? Whose left is it? | The driver’s, sitting in the seat | Yours, facing the truck | The mechanic’s, from under it | Driver side and passenger side end the argument.
! Tap a steer tire | stire
= weights | Weights and kinds of trucks | frame
- Trucks are sorted by the most they may weigh loaded. That is the GVWR. Over 33,000 pounds is Class 8, the heavy trucks you sell to. | BODY
- A tractor and trailer together may usually weigh 80,000 pounds on the interstate without a special permit. | fplt
- 6x4 means six wheel positions, four of them driven. That is one steer axle and two drive axles. | stire axhs
- A day cab has no bed. A sleeper does. | bunk
- Vocational trucks work for a living off the highway: dumps, mixers, loggers. They get heavier springs, axles and brakes, and they eat them faster. | leaf shoe
? What does 6x4 mean? | Six wheel positions, four driven | Six cylinders, four gears | Six tires, four spares | One steer axle and two drive axles.
? Class 8 starts above what weight? | 33,000 pounds | 10,000 pounds | 80,000 pounds | 80,000 is the usual loaded limit on the interstate.
= vin | The VIN and the numbers that matter | elec
- Every truck has a 17-character VIN. It never uses the letters I, O or Q, because they look like 1 and 0. | dhng
- The last 8 are what most parts counters ask for. They point to one exact truck and how it was built. | dhng
- The VIN is not enough for engine parts. The engine has its own serial number, called the ESN, on a data plate. | vcov
- The transmission and axles have their own tags too. When the customer is standing at the truck, ask for a photo of the tag. | tcase axhs
? Someone wants injectors. Which number do you need most? | The engine serial number | The last 8 of the VIN | The plate number | The engine has its own number, and engines get swapped.
? Which letter can never be in a VIN? | O | K | X | I, O and Q are left out.
= holds | Bolts and nuts: what holds it together | frame
- A truck is thousands of parts held by bolts. A bolt works by stretching a tiny bit, like a stiff spring, and that stretch squeezes the parts together. | frontcoverbolt oilpanbolt
- Inch bolts show their strength with lines on the head. Three lines is grade 5. Six lines is grade 8, and that is what frames and suspensions want. | fbolt
- Metric bolts show numbers instead. 10.9 is close to a grade 8. | flywheelbolt hbolt
- A lock nut grips the threads so it can’t shake loose. Most are used once. | flangelocknut fifthwheelmountingbolt
- A hardened washer spreads the squeeze. A soft one crushes, and the bolt goes loose. | hardenedwasher
- Some bolts, like many head bolts, are stretched on purpose when tightened. Those are sold new with the gasket. | hbolt head
? Six lines on a bolt head means what? | Grade 8 | Grade 5 | Six inches long | Three lines is grade 5, six is grade 8.
? Why sell new head bolts with a head gasket? | They stretch when tightened | They rust shut | They come in a new color | A stretched bolt may not clamp as hard twice.
! Tap the flywheel bolt | flywheelbolt
= sealsin | Gaskets, seals and O-rings | engine
- A gasket sits still between two parts that are bolted together. It fills the tiny gaps. | vcg pan
- An O-ring is a rubber ring that sits in a groove. Squeezing it is what makes it seal. | cranksensororing oilpickupseal
- An oil seal rubs on something that spins. It has a thin lip, and the shaft must be smooth. | fseal rms
- When a shaft has a groove worn in it, a new seal leaks right away. A thin wear sleeve gives the seal a fresh place to ride. | crankshaftwearsleeve
- A crush washer is soft copper. It squashes once to seal a fuel line bolt, and then it’s done. | coppersealingwasher
- So any time a part comes off, ask yourself what seals it. That is the add-on they forget. | thermostathousinggasket turbooildraingasket
? Which seal rubs on a spinning shaft? | An oil seal | A flat gasket | A crush washer | It has a lip that rides on the shaft.
? A new seal leaks after a week. What might he need? | A wear sleeve | A longer bolt | Thicker oil | The old seal can wear a groove in the shaft.
! Tap the oil filter seal ring | oilfiltersealring
`, `
= strokes | How a diesel makes power | engine
- A diesel has no spark plugs. It squeezes air so hard that the air gets hot enough to light the fuel. | blk
- Stroke one, intake. The piston drops and air comes in past the intake valves. | pist vint
- Stroke two, compression. The piston comes up and squeezes that air. | pist linr
- Stroke three, power. The injector sprays fuel, it burns, and the piston is shoved down. | inj pist
- Stroke four, exhaust. The piston comes back up and pushes the smoke out past the exhaust valves. | pist valv
- Six cylinders take turns, so one is always about to push. That is why it runs smooth. | crk
? What lights the fuel in a diesel? | Hot squeezed air | A spark plug | The alternator | Squeezing air makes it hot.
? How many strokes to make power once? | Four | Two | Six | Intake, compression, power, exhaust.
! Tap a piston | pist
= bottom | Pistons, rods and crank | engine
- The block is the big casting everything lives in. | blk
- Each piston slides in a liner, a sleeve that can be replaced so you don’t throw away the block. | linr
- Rings seal the gap between them. Worn rings let burned gas leak down, called blow-by. | rings
- The connecting rod joins the piston to the crank. | crod wpin
- Bearings are thin soft shells. A film of oil is all that keeps metal off metal. | rbr mbr
- Liner seals keep the coolant outside the liner out of the oil. | lseal
? What keeps the crank from touching its bearings? | A film of oil | Grease packed by hand | Coolant | Lose oil pressure and the bearings go first.
? Why have liners? | So the cylinder can be replaced without a new block | To hold the injectors | To cool the oil | That is what makes a rebuild possible.
! Tap the crankshaft | crk
= overhead | The overhead: cam, rockers, valves | engine
- The head sits on top of the block and closes off the cylinders. The head gasket seals between them. | headc head
- The camshaft has egg-shaped bumps. As it turns, each bump pushes a rocker. | cams
- On your ISX the cam is up in the head, so there are no long pushrods. On an MX-13 it sits down in the block and pushes through rods. | cams rock
- The rocker is a see-saw. Pushed on one end, it opens valves on the other. | rock vbridge
- Springs close the valves again. | vspr valv vint
- The engine brake opens the exhaust valves early to let the squeezed air go. That turns the engine into an air pump and slows the truck. | jake jsol
? What closes a valve? | Its spring | The rocker | The piston | The cam opens it, the spring closes it.
? Where is the camshaft on an ISX15? | Up in the head | Down in the block | In the oil pan | So there are no pushrods to sell for it.
! Tap the camshaft | cams
= fuelsys | Fuel, from tank to flame | engine
- Fuel rides in the big tanks on the sides, held on by steel straps. | ftnk fstr
- A water separator catches water and dirt first. Water ruins injectors. | wsep
- The lift pump pulls fuel up, and the filter cleans it down to very fine dirt. | lpump fuel
- The high-pressure pump squeezes it hard, and the rail stores it at that pressure for all six injectors. | hpp frl
- The injector is an electric valve. The computer tells it when to open and for how long. | inj ecu
- Never crack a line on a running common-rail engine to look for a leak. The jet can go through skin. | frail
? Why does the water separator matter so much? | Water ruins injectors | It cools the fuel | It adds pressure | It is a cheap part guarding expensive ones.
? What decides how long an injector stays open? | The engine computer | The lift pump | The fuel cap | It is an electric valve.
! Tap the fuel filter | fuel
= airin | Air in: filter, turbo, cooler | engine
- More air means more fuel can burn, and that means more power. | air2
- Air comes in through the filter first. On a W900 the two big canisters on the cowl hold them. | aclean air2
- The turbo is two fans on one shaft. Exhaust spins one side, and the other side packs air into the engine. | turbo
- Packed air is hot. The charge air cooler, in front of the radiator, cools it so more fits in. | cac cacp
- Rubber boots join the pipes. A split boot sounds like a loud hiss under load, and the truck loses power. | cacb
? What spins the turbo? | Exhaust gas | The serpentine belt | An electric motor | It uses energy that would be wasted.
? Low power and a hiss when pulling. What is a likely cause? | A split charge air boot | A bad battery | A worn king pin | The boost leaks out before it reaches the engine.
! Tap the turbo | turbo
= oilsys | Oil: the engine’s blood | engine
- Oil sits in the pan and is pulled up through the pickup tube by the pump. | opan pickup opmp
- The cooler takes heat out of it using coolant. | ocool
- The filter cleans it, then it goes to every bearing, the cam and the turbo. | oil toil
- The turbo spins incredibly fast on a film of oil. A blocked oil line kills a new turbo quickly. | turbo toil
- Pressure too low means worn bearings, a bad pump, thin oil or a bad sensor. Check with a real gauge first. | ops rbr
? What should go with a new turbo? | Its oil lines and gaskets | A fan belt | A battery | A blocked line can kill the new one.
? Low oil pressure light. What is first? | Prove it with a real gauge | Replace the engine | Change the thermostat | The sensor may be lying.
! Tap the oil filter | oil
= coolsys | Cooling: getting rid of heat | cooling
- Burning fuel makes far more heat than the engine can use. Coolant carries it away. | rad
- The water pump pushes coolant through the engine. | wp
- The thermostat stays shut until the engine is warm, then lets coolant go to the radiator. | stat sthou
- The radiator gives the heat to the air. The fan pulls more air when the truck is slow or working hard. | rad blade clutchf
- The fan clutch lets the fan rest most of the time, which saves fuel. | clutchf fsol
- The surge tank gives coolant room to swell, and its cap holds pressure so it boils later. | surg cap
? What does the thermostat do? | Holds coolant back until the engine is warm | Turns on the fan | Measures oil | Stuck shut it overheats. Stuck open it runs cold.
? Why does the cap hold pressure? | Coolant boils at a higher heat under pressure | To push the pump | To seal the radiator hose | Never open it hot.
! Tap the radiator | rad
= elecsys | Batteries, starter, alternator | elec
- Most big trucks run on 12 volts, with three or four batteries sharing the work. | batt
- The starter is a strong electric motor. It pushes a small gear into the ring gear on the flywheel and turns the engine over. | start ringg
- The key doesn’t carry that much power. It trips a relay, and the relay feeds the starter. | ign magsw
- Once running, the belt turns the alternator, which charges the batteries and runs the lights. | alt belt
- Every circuit needs a way back. That is what ground straps do, and they rust. | gstrap cable
? What charges the batteries while driving? | The alternator | The starter | The relay | Bad alternator, flat batteries tomorrow.
? One weak battery in a set of four does what? | Drags the others down | Nothing | Charges faster | Test each one on its own.
! Tap the starter | start
= clutchtr | Clutch and transmission | trans
- The clutch is a disc pack squeezed against the flywheel. Pedal up it grips, pedal down it lets go. | cl flyw
- The release bearing pulls the clutch open. The fork moves the bearing. | relb fork
- On most big manual trucks, pushing the pedal to the floor also squeezes a clutch brake, which stops the gears so it slides into first. | cbr
- The transmission holds the gears. Many are ten, thirteen or eighteen speeds: a few main gears, multiplied by a range box in the back. | tcase
- A small air valve picks low or high range. Air trouble can feel like a bad transmission. | rngv shft
? What does the clutch brake do? | Stops the gears so first goes in without grinding | Stops the truck | Holds the clutch closed | It only works with the pedal at the floor.
? It won’t go into high range. What is a cheap thing to check first? | The air supply and range valve | The flywheel | The fifth wheel | The range box shifts with air.
! Tap the transmission | tcase
= rearaxle | Driveshafts and rear axles | drive
- The driveshaft is a balanced tube. A lost weight or a dent shakes the whole truck. | dsh
- Long trucks need two shafts, with a center bearing hanging from the frame. | shaft dsh
- The yoke bolts the shaft to the axle. The pinion seal keeps gear oil in behind it. | yoke diff
- The pinion turns the ring gear. If the ring has 3.55 times the teeth, the axle is a 3.55 ratio. | rpin
- The front drive axle has a power divider that shares power with the axle behind it. | ipd
- The differential lets the outside wheel turn faster in a corner. | carr
? A 3.55 axle means what? | The driveshaft turns 3.55 times for one turn of the wheel | The axle weighs 3.55 tons | It has 3.55 inches of travel | Higher number pulls harder, lower number cruises easier.
? What shares power between the two drive axles? | The power divider | The clutch | The center bearing | It lives on the forward-rear axle.
! Tap a U-joint | uj
= wheelend | Inside a wheel | wheels
- The spindle is the fixed end of the axle. The hub spins on it. | hubb
- Two bearings carry the hub, an inner and an outer, each rolling in a race. | brgi brg race
- The wheel seal rides behind the inner bearing. It keeps oil in the hub and off the brakes. | seal
- The spindle nut sets how tight the bearings run. Wrong here, and a wheel can come off. | snut
- On drive axles the axle shaft slides through the middle and bolts to the hub. | axsh hgsk
- On the steer axle, an oil cap with a window lets you check the oil without tools. | hcap
? What does the wheel seal protect? | The brakes, by keeping oil in the hub | The tire | The rim finish | Oil on the shoes means new shoes.
? What sets the bearing play? | The spindle nut | The lug nuts | The drum | It has its own exact steps to follow.
! Tap the wheel hub | hubb
= airsys | Where the air comes from | air
- Trucks stop with air. The compressor on the engine makes it. | comp
- The governor tells the compressor when to stop, around 125 psi, and when to start again, around 100. | gov
- The dryer takes water and oil out. Its cartridge is full of drying beads. | dry cart
- Each time the compressor rests, the dryer spits. That sneeze is normal. | purge
- Clean air goes to separate tanks, so one leak can’t take all the brakes. Check valves keep them apart. | tank chk
- A warning has to come on before the tanks fall to about 60 psi. | gaug
? What takes water out of the air? | The dryer | The governor | The foot valve | Water in the lines freezes and rusts valves.
? The dryer sneezes now and then. What is that? | Normal, it is cleaning itself | A bad tank | A leaking glad hand | Sneezing all the time is a fault.
! Tap the air dryer | dry
= airbrake | How air brakes stop the truck | brakes
- Your foot opens the foot valve. It sends an air signal, not much air. | foot
- The relay valve near the back gets that signal and sends lots of air from a nearby tank. That makes the rear brakes quick. | relay tank
- Air pushes a rubber diaphragm in the chamber, which pushes a rod. | sbc
- The rod pulls the slack adjuster, a lever that turns the S-cam. | slack scamt
- The S-cam spreads the shoes against the drum. Rubbing makes heat, and heat is what stops you. | shoe drum
- The back half of the chamber holds a huge spring, held off by air. Lose the air and the spring sets the brake by itself. | sbc
- That spring can kill. Never take apart the spring side of a chamber. | sbc
? What holds the parking brake off? | Air pressure | The shoes | The pedal | No air, the spring sets the brake.
? What does the relay valve do? | Sends a lot of air fast from a nearby tank | Dries the air | Makes the air | The foot valve only sends it a signal.
! Tap a spring brake chamber | sbc
= steersys | Steering and the front axle | steer
- The steering wheel turns a shaft down to the steering gear. | swhl stsh gear
- The gear uses oil pressure from a pump on the engine to do the heavy work. | psp psres gear
- The pitman arm swings, and the drag link pushes the driver-side wheel. | pitm drgl
- The cross tube ties both wheels together. A tie rod end sits at each end of it. | tietb tie
- Each wheel swings on a king pin, a thick steel pin through the end of the axle. | king knuc
- Leaf springs hold the axle under the frame, and shocks stop the bouncing. | leaf fshk
? What does a front wheel swing on? | The king pin | The U-joint | The wheel stud | Worn ones make the truck wander and eat tires.
? What joins the two front wheels? | The cross tube | The drag link | The driveshaft | The drag link comes from the steering gear.
! Tap the steering gear | gear
= suspsys | Air ride | susp
- Air bags carry the rear of most highway trucks. More air for more load. | bag
- The leveling valve feels how high the truck sits and adds or lets out air. | levl lvlk
- Trailing arms locate the axle front to back. Torque rods stop it from twisting. | tarm trod
- Shocks stop the bouncing. Bad shocks wear out bags and make scalloped tires. | shock
- Heavy work trucks may use springs or rubber blocks instead, so always ask what is under it. | ubt
? What sets the ride height? | The leveling valve | The shocks | The fifth wheel | A bent link will do it too.
? What wears the tires in cups or scallops? | Worn shocks | A bad horn | Low fuel | The tire bounces and scrubs.
! Tap an air bag | bag
= exhsys | DPF, SCR and DEF | exhaust
- Newer trucks clean their own smoke. It happens in cans under the cab or on the frame. | docx dpf scr
- First the DOC burns off leftover fuel and makes heat. | docx
- Then the DPF, a filter, traps the soot. | dpf
- When it fills up, the truck sprays a bit of fuel to make heat and burn the soot to ash. That is a regen. | dosf dpf egts
- Ash does not burn. In the end the filter has to be cleaned or swapped. | dpf
- Last, DEF is sprayed in. In the SCR it turns smog gas into harmless nitrogen and water. | defd scr deft
- NOx sensors before and after check that it worked. | noxi noxo
? What does a regen do? | Burns the soot out of the DPF | Refills the DEF | Cleans the oil | It leaves ash behind, and ash builds up.
? Where does DEF go? | Into the exhaust | Into the fuel | Into the coolant | DEF in the fuel tank is a very expensive mistake.
! Tap the DPF | dpf
= acsys | Air conditioning | cooling
- A/C moves heat from inside the cab to outside. Nothing makes cold. | evap condz
- The compressor squeezes the gas, which makes it hot. | acc
- The condenser, up front, dumps that heat, and the gas turns to liquid. | condz
- The drier takes out water. | dryr
- The expansion valve lets it spray and go cold, and the evaporator chills the cab air. | txv evap
- The same box holds the heater core, which is just a small radiator with engine heat. | htcore blow
? What should be changed any time the system is opened? | The receiver drier | The blower motor | The cab air bag | It soaks up water from open air.
? Weak airflow but it is cold. What is cheap to check? | The cab air filter | The compressor | The condenser | A plugged filter chokes it.
! Tap the A/C condenser | condz
= enginesmall | Fuel and oil plumbing on the engine | engine
- Fuel comes to the filter head, gets cleaned, and goes on to the high-pressure pump. | fuelsupplylinetofilter fuellinefiltertopump
- The clear bowl at the bottom catches water. A sensor in it lights the dash. | waterseparatorbowl waterinfuelsensor
- Where lines meet the pump you will see a banjo bolt. It’s hollow, so fuel flows right through it. | fuelbanjobolt coppersealingwasher
- The oil side is the same idea. Oil goes up from the pan through the pickup, to the pump, the cooler and the filter. | pickup opmp ocool oil
- If a filter plugs up, a bypass valve lets oil go around it. Dirty oil is better than no oil. | oilfilterbypassvalve
- The turbo has its own oil lines. A thin one brings oil in under pressure, and a fat one lets it fall back out. | toil
? Why is a banjo bolt hollow? | So fuel can flow through it | To make it lighter | So it breaks first | The bolt is part of the fuel path.
? What does the filter bypass do? | Lets oil go around a plugged filter | Drains the oil | Cools the oil | The engine can’t run dry while waiting for a filter.
! Tap the water separator bowl | waterseparatorbowl
= turboin | Inside the turbo | engine
- Exhaust hits the turbine wheel and spins it. | turboturbinewheel
- That spins the compressor wheel on the other end of the same shaft. It packs air into the engine. | turbocompressorwheel
- The shaft floats on oil in tiny bearings, so clean oil matters more here than anywhere. | turbobearingkit turbooilfeedfitting
- On an ISX the turbo can change its shape. A ring slides to squeeze the exhaust, so it wakes up faster. That is what VGT means. | vgtnozzlering
- An electric actuator moves that ring. Soot can jam the ring and make a good actuator look bad. | tact turboactuatorplug
? What turns the compressor wheel? | The turbine wheel, on the same shaft | A belt | The starter | Exhaust does the work for free.
? A turbo actuator code can also be what? | A ring stuck with soot | A flat tire | Low washer fluid | The actuator can’t move a ring that’s stuck.
! Tap the turbo compressor wheel | turbocompressorwheel
= geartr | The gear train up front | engine
- The crankshaft turns a gear at the front of the ISX. Everything else follows it. | crkg
- Idler gears pass the turn up the front of the engine to the cam. | gset idlergearbushing
- One cam turn takes two crank turns. If a gear jumps a tooth, valves open at the wrong time. | camshaftgearbolt
- Other gears drive the air compressor, the fuel pump and the oil pump. | compressordrivegear fuelpumpdrivecoupling oilpumpidlergear
- The front cover holds the oil in. The crank pokes through it, with a seal around it. | frontcoverbolt fseal
- The damper on the nose of the crank soaks up twist. It’s filled with fluid, so never pry on it. | damp
? How many crank turns make one cam turn? | Two | One | Four | Each valve opens once in every two turns.
? Where are the timing gears on an ISX? | At the front | At the back | Under the oil pan | The deep front cover is there to hold them.
! Tap the front cover bolt | frontcoverbolt
= tranin | Inside the transmission | trans
- Power comes in on the input shaft and turns the main drive gear. | inp maindrivegear
- It splits to two countershafts, one on each side, so each carries half. | countershaft countershaftgearset
- The big gears on the main shaft spin freely until a sliding clutch locks one of them. That is what picking a gear does. | mainshaftgear slidingclutch mainshaft
- A fork pushes the sliding clutch, and the fork rides on a rail moved by the shift lever. | shiftfork shiftrail
- Behind the main box is the range box. Air moves it between low and high, which doubles your gears. | rangegearset rngv
- Only that range shift has a synchronizer. In the main box, the driver matches the speeds by ear. | synchronizerrange
? What locks a gear to the main shaft? | A sliding clutch | The clutch pedal | A snap ring | The gears turn freely until it slides over.
? What moves the range from low to high? | Air | Oil pressure from the engine | A cable | That is why air leaks cause shifting trouble.
! Tap the shift fork | shiftfork
= axleins | Inside the rear axle | drive
- The driveshaft turns the pinion. The pinion turns the ring gear and sends the power out sideways. | piniongear ringgear
- The two are cut as a pair. You never sell just one. | rpin
- The ring gear carries a case with small spider gears inside. They let one wheel turn faster in a corner. | spidergear sidegear
- The first drive axle also has a power divider. It shares power with the axle behind it. | interaxledifferential throughshaft
- The driver can lock the two axles together for slick ground. An air motor pushes a collar over. | differentiallockmotor slidingclutchpowerdivider
- Spinning one wheel in mud with it unlocked burns up the spider gears. | spidercross
? What lets the wheels turn at different speeds in a corner? | Spider gears | The ring gear bolts | The brake shoes | They roll against each other in the turn.
? A customer needs a ring gear. What do you sell? | The ring and pinion together | Only the ring | A new axle housing | They are cut and matched as a pair.
! Tap the ring gear | ringgear
= brakesmall | The small parts of a brake | brakes
- The shoes pivot on anchor pins at one end. | anchorpin anchorpinbushing
- At the other end, rollers ride the S-cam as it turns and push the shoes out. | camrollerpin scamt
- When the air lets go, a strong spring pulls the shoes back. | shoereturnspring
- The S-cam turns in bushings with seals and snap rings. The kit has it all. | bush scamseal scamsnapring
- The chamber pushes the slack adjuster through a clevis and pin. | clevis slackadjusterclevispin
- A yellow or red tag on the cam shows wear without pulling a wheel. | wearindicator
? What pulls the shoes off the drum? | The return spring | Air pressure | The driver’s foot | Weak springs let shoes drag and get hot.
? What does the slack adjuster turn? | The S-cam | The wheel | The hub cap | The slack is the lever and the S-cam is what it turns.
! Tap the shoe return spring | shoereturnspring
= airplumb | Air lines and fittings | air
- Plastic air tubing runs along the frame. It’s sold by the outside size and must say DOT on it. | airtubing12inch airtubing38inch airtubing14inch
- Push-to-connect fittings grab the tube. Cut it square, push it in, then tug to check. | pushtoconnectfitting pushtoconnectelbow
- Older compression fittings use a nut and a sleeve, and need a brass insert inside the tube. | compressionfitting
- Pipe threads are tapered, so they get tighter as they go in. They need a little sealant. | brasspipeelbow threadsealant
- Near the wheels the lines have to flex, so rubber hose takes over. | airhoserubbertochamber
- A tube with no clamp rubs through. Sell the clamp with the tube. | linestrap
? How do you cut air tubing for a push fitting? | Square | At a sharp angle | Any way you like | A slanted end leaks.
? Which threads need sealant? | Tapered pipe threads | Lug nut threads | Straight threads with an O-ring | The taper seals, and paste fills what is left.
! Tap the glad hand | glad
= wiresmall | Wires, plugs and fuses | elec
- Power starts at the batteries, goes through big cables, and gets split up at the fuse panel. | cable fusep
- A fuse burns out to save the wire. Never put in a bigger one. | bladefuseassortment circuitbreaker
- A relay lets a small switch turn on something big. | relayk rockerswitch
- Under the truck, plugs have rubber seals. Water inside turns the pins green. | weathertightconnectorkit
- Every circuit also needs a way back, called the ground. A rusty ground makes strange problems. | gstrap groundblock
- Many sensors are fine and only the plug is bad. A pigtail is a new plug on short wires. | sensorpigtailkit
- The scan tool plugs in under the dash. On most heavy trucks it’s a round plug with nine pins. | datalinkconnector
? A fuse keeps blowing. What does he need? | To find the short | A bigger fuse | A new battery | A bigger fuse lets the wire burn instead.
? What is a pigtail? | A new plug with short wires | A battery cable | A kind of fuse | You splice it on when the old plug is bad.
! Tap the battery cable | cable
= cabsmall | Dash, seats and sleeper | cab
- The gauges read what the sensors tell them. One dead gauge is usually a sensor. All of them dead is a plug. | gaug clusterconnector
- The seat rides on a small air bag with its own shock and valve. You can sell those without selling a seat. | seatairspring seatshock seatheightvalve
- The whole cab floats too, on rubber in front and air in back. | cabmountfront cbag cabshock
- Heat comes from hot coolant going through the heater core. A blower pushes the air. | htcore blow
- Little motors move doors inside the box, to mix hot and cold and pick where it blows. | blenddooractuator modedooractuator
- In the sleeper there’s a second heater and A/C, and often a bunk heater that sips diesel. | sleeperheaterandacunit bunkheater
? The seat sinks overnight. What is the likely part? | The seat air spring | The seat cushion | The seat belt | The little bag leaks down.
? Every gauge drops at once. Look where first? | The plug behind the cluster | Each sensor | The fuel tank | One plug feeds them all.
! Tap the steering wheel | swhl
`, `
= wearout | What wears out, and how often | engine
- Some parts are meant to be used up. Filters, linings, tires, wiper blades, belts. This is steady business. | oil fuel shoe wiper
- Oil and fuel filters go with each oil service. | oil fuel
- The air filter goes by its gauge, not by looks. A dirty filter can still catch dirt. | air2 rgau
- The air dryer cartridge is usually a yearly to every-few-years part, sooner when the compressor passes oil. | cart
- Rubber ages whether it moves or not: belts, hoses, air bags, bushings. | belt hose bag arm2
? How do you know an air filter is done? | The restriction gauge | It looks dirty | It smells | Dirt on it can even help it filter, until it chokes.
? Which is a use-it-up part? | Brake shoes | The frame rail | The steering wheel | Plan on selling them again.
= leaks | It loses air | air
- First question: when does it leak? With the pedal up, the pedal down, or the parking brake off? | foot dshv
- Only with the pedal down points to the service side: chamber diaphragms, foot valve, relay valve. | svc foot relay
- Only with the parking brake off points to the spring side of a chamber, because that is when it is full of air. | sbc
- All the time points to lines, fittings, tanks, the dryer or a glad hand seal. | line ftg cart glad
- Soapy water finds it. Bubbles grow at the leak. | ftg
- A common test for a truck and trailer allows up to 4 psi lost in a minute with the pedal held. A single truck gets 3. | gaug
? It leaks only when you push the pedal. Where do you look? | Service side: chambers, foot valve, relay | The spring side of the chamber | The air bags | The pedal is what puts air there.
? It leaks only with the parking brake off. Likely part? | A spring brake chamber | The compressor | The wiper motor | The spring side is full of air then.
! Tap the relay valve | relay
= brakewear | Brakes that wear or drag | brakes
- On a drive axle, lining under a quarter inch at the middle of the shoe is out of limits. | shoe
- Oil on the lining means a leaking wheel seal. New shoes alone won’t fix it. | seal shoe
- One wheel wearing faster usually means something is stuck: a dry S-cam bushing, a weak return spring, a seized slack. | bush hw slack
- An automatic slack that keeps going out of adjustment has a cause. Turning it by hand only hides it. | slack clevis
- A standard type 30 chamber is out of limits past 2 inches of stroke. Long-stroke ones get 2 and a half. | sbc
- Hot drums crack or wear oversize. A new shoe in a worn drum touches only in the middle. | drum
? Shoes are soaked in oil. What else is needed? | A wheel seal | A foot valve | A governor | Find where the oil came from first.
? An automatic slack keeps going out. What now? | Find the worn part behind it | Adjust it every week | Replace the tire | Bushings, clevis pins or the slack itself.
! Tap a slack adjuster | slack
= hot | It runs hot | cooling
- When does it run hot? Pulling a hill, sitting still, or all the time? | rad
- Hot on hills: not enough cooling at full load. Plugged radiator or cooler, a sticking thermostat. | rad cac stat
- Hot sitting still: no airflow. Fan clutch or its air valve. | clutchf fsol blade
- Hot all the time: low coolant, bad water pump, slipping belt, stuck thermostat. | wp belt stat hose
- Bugs and dirt pack in between the cooler and the radiator where you can’t see them. | cac rad
- Bubbles in the surge tank with the engine running can mean burned gas is getting in, often from a head gasket. | surg head
? It only gets hot in traffic. First suspect? | The fan clutch | The radiator cap on a parked truck | The alternator | No road wind, so the fan has to work.
? Bubbles in the surge tank can mean what? | Burned gas getting in past the head gasket | A good water pump | Too much oil | Test before tearing it down.
! Tap the fan clutch | clutchf
= nostart | It won’t start | elec
- Split it in two. Does it crank? If it doesn’t turn over, stay with batteries, cables and starter. | batt cable start
- Rapid clicking: weak batteries or a bad connection. | batt cable
- One solid click: the starter or its power. | start magsw
- It cranks well but won’t fire: fuel or a sensor. Is it out of fuel, sucking air, plugged filter? | fuel lpump prim
- The crank sensor tells the computer the engine is turning. No signal, no fuel. | cks
- Dead again next morning after a charge: alternator, belt, or something left drawing power. | alt belt
? It clicks fast and won’t crank. Check what first? | Batteries and cables | Injectors | The turbo | Low voltage makes the relay chatter.
? It cranks strong but won’t fire. Which way do you look? | Fuel and the crank sensor | Batteries | The starter | The batteries just proved themselves.
! Tap the batteries | batt
= smoke | What smoke tells you | engine
- Black smoke is too much fuel for the air. Think boost leak, plugged air filter, bad injector. | cacb air2 inj
- White smoke that smells of raw fuel is unburned fuel, common when cold. | inj
- White smoke that smells sweet is coolant. Think EGR cooler or head gasket. | egr head
- Blue smoke is oil. Think turbo seals, rings or valve guides. | turbo rings valv
- With a DPF, the smoke is trapped, so you may see nothing. A DPF that plugs over and over is the new black smoke. | dpf
? White sweet-smelling smoke, and coolant going missing. Likely part? | EGR cooler | Fuel cap | Air dryer | It leaks coolant into the exhaust.
? Blue smoke means what is burning? | Oil | Coolant | DEF | Turbo seals, rings or valve guides.
! Tap the EGR cooler | egr
= regens | Regen after regen | exhaust
- A truck that wants a regen all the time is telling you something. A new DPF alone will plug again. | dpf
- Too much soot coming in: boost leaks, bad injectors, a bad EGR valve. | cacb inj egrv
- Not enough heat to clean: a plugged doser nozzle, a tired DOC, bad temperature sensors, or a truck that only idles. | dosf docx egts
- Wrong numbers: a pressure sensor or its little hoses can lie about how full the filter is. | dps
- NOx codes: sensors, DEF quality, and white crust at the DEF nozzle. | noxi noxo defd
- Ask what codes it has, and ask what was already replaced. | ecu
? A new DPF plugged in a month. What is likely? | Something else is making the soot | The new filter was the wrong color | Too much DEF | Find the cause or he buys another one.
? White crust at the nozzle is what? | Dried DEF | Salt from the road | Ash | It blocks the spray.
! Tap the DPF pressure sensor | dps
= shakes | Shakes, wanders and noises | drive
- Shake that grows with road speed: tires, wheels or driveshaft. | tire dsh
- Shudder pulling away from a stop: U-joints, center bearing, or a grabbing clutch. | uj shaft cl
- Clunk going from drive to coast: worn U-joints or slip yoke. | uj slip
- Wandering: king pins, tie rod ends, drag link, steering gear, spring pins. | king tie drgl gear spin
- Growl from a wheel that changes in a curve: wheel bearing. Stop and check that one. | brg brgi
- Rust streaks running from a U-joint cap mean it is dry inside. | uj
? A growl that changes in curves points to what? | A wheel bearing | The horn valve | The thermostat | It can seize or lose the wheel, so don’t wait.
? Rust dust at a U-joint cap means? | It ran dry | It is new | Nothing | Red dust is worn steel.
! Tap the driveshaft center bearing | shaft
= clutchbad | Clutch and transmission trouble | trans
- Slipping: engine speed climbs but the truck doesn’t. Worn out, oily, or out of adjustment. | cl
- Grinds into first when stopped: clutch not letting go all the way, or a worn clutch brake. | cbr clnk
- Noise only with the pedal down: release bearing or pilot bearing. | relb pilot
- Oil under the bell housing: rear main seal or the transmission input seal. Fix it while the clutch is out. | rms iseal
- Hard shifts hot: check fluid and the cooler. | tcool tranf
? Noise only while the pedal is down points to? | The release or pilot bearing | The ring and pinion | A flat tire | Those only work with the pedal down.
? Clutch is out and there is oil behind it. What else do you sell? | A rear main seal | A radiator | A mirror | The labor is already paid for.
! Tap the clutch brake | cbr
`, `
= askfirst | Five questions before any quote | elec
- Which truck? Last 8 of the VIN. | dhng
- Which engine? The serial number, or a photo of the plate. An engine may not be the one it was built with. | vcov
- What number is on the old part? A clear photo beats any description. | tcase
- Which side, which axle, how many? | axhs
- How soon, and is it down? A truck that is down buys what is on the shelf. A truck that is planned can wait for the better price. | BODY
? A customer calls: I need a starter for my Pete. Best first question? | Last 8 of the VIN, and the number on the old one | What color is it? | How old are you? | Then ask if it is down.
? Why ask if the truck is down? | It changes what is worth more, price or time | It changes the VIN | Manners | A parked truck costs money every day.
= brakejob | The brake job | brakes
- Shoes are sold by axle. Never do one side. | shoe
- Ask for the shoe number, often stamped on the steel, and the drum size. 16.5 by 7 is common on drives, and steers are narrower. | shoe drum
- Offer the hardware kit every time. Old springs and rollers let new shoes drag. | hw roll
- Then drums. Measure or replace. | drum
- Then what the wheel shows you: seal, S-cam bushings, slacks. | seal bush slack
- Chambers: match the size, like 30/30, the stroke, and the length of the rod. | sbc
? What goes with shoes every time? | A hardware kit | A water pump | A mirror | Tired springs ruin new shoes.
? He wants shoes for one side only. You say? | They are done by the axle | Sure | Do all six wheels | One side new and one worn pulls the truck.
! Tap the brake shoes | shoe
= hubjob | The wheel seal job | wheels
- Which axle, and what make? The seal must match the spindle and the hub. | seal
- While it is open, offer bearings and races as a matched set. | brg brgi race
- Add the axle or hub cap gasket. It costs very little and it stops a comeback. | hgsk
- Look at the shoes. Oil-soaked lining is done. | shoe
- Wheel nuts: the usual hub-piloted M22 nut takes 450 to 500 foot-pounds, and should be checked again after the first 50 to 100 miles. | nut stud
? Seal is out. Which cheap part does he forget? | The axle flange gasket | The rim | The hub | One gasket can bring the truck back.
? When are wheel nuts checked again? | After the first 50 to 100 miles | Never | Next year | Paint and rust settle, and the clamp gets loose.
= clutchjob | The clutch job | trans
- Ask the size, usually 15 and a half inches, the shaft splines, and the engine’s torque. | cl
- Is the pull-type clutch set by hand or self-adjusting? Match what he runs, or offer the step up. | cl
- It all comes out together, so sell it together: pilot bearing, clutch brake, rear main seal. | pilot cbr rms
- The flywheel needs to be resurfaced or replaced. | flyw
- Clutches carry a core charge. Say so before he sees the bill. | cl
? Three small parts for every clutch? | Pilot bearing, clutch brake, rear main seal | Wiper, horn, mirror | Drain valve, belt, fuse | Pulling the transmission again costs far more.
? What do you say about the core before the invoice? | The amount, and when it is due back | Nothing | That it is free | Surprises lose customers.
! Tap the pilot bearing | pilot
= pmkit | The service that brings him back | engine
- Oil filter, fuel filter, water separator. Quote the full set, not one. | oil fuel wsep
- Check the coolant filter and the coolant itself. | cfil
- Air filter by the gauge. Cab filter, which nearly everyone forgets. | air2 cabf
- Air dryer cartridge once a year or so. | cart
- Know how often each truck comes in. If it buys oil filters every 75 days and none of the rest, someone else is selling him the rest. | oil fuel air2
? He buys oil filters from you but never fuel filters. What does it mean? | He gets them somewhere else | He has no fuel filter | His truck is electric | Ask for the whole kit.
? Which filter is most forgotten? | The cab air filter | The oil filter | The fuel filter | Drivers feel that one right away.
! Tap the cab air filter | cabf
= rebuild | The big one: engine rebuild | engine
- In-frame means the engine stays in the truck. New pistons, liners, rings and bearings go in from the top and bottom. | pist linr rings rbr
- Out-of-frame means it comes out, and the block and crank get machined. | blk crk
- The parts come as a kit by engine serial number or CPL, Cummins’ number for engines built alike. | vcov
- Then the head: rebuilt or new, with bolts and gaskets. | headc hbolt head
- Then what is cheap to do now and dear later: oil pump, water pump, cam and rockers if worn. | opmp wp cams rock
- Look at what killed it. If coolant got in the oil, the cooler and liner seals matter more than the pistons. | ocool lseal egr
? What number gets the right rebuild kit? | Engine serial number or CPL | License plate | Tire size | Two engines that look the same may take different pistons.
? In-frame means? | Rebuilt without taking the engine out | A bigger frame | Only the head | Out-of-frame lets the shop machine the block.
= cores | New, reman and cores | engine
- New is new. Reman is rebuilt by a factory to work like new, often with a warranty close to new. | turbo egr
- A core charge is a deposit on the old part. He gets it back when the old one comes back complete. | turbo
- Cracked, taken apart or missing pieces can mean no credit. Tell him to drain it and keep it whole. | headc
- Common cores: turbos, injectors, starters, alternators, EGR coolers, clutches, DPFs. | turbo inj start alt egr cl dpf
- Write down which cores are out. That is his money and yours. | start
? What is a core charge? | A deposit on the old part | A tax | A delivery fee | It comes back with a good core.
? What can lose the core credit? | A broken or incomplete part | Dirt | Bringing it early | Keep it whole.
= measure | Measure it like a pro | drive
- U-joints: measure the cap across, and the length from cap to cap. Ask how the caps are held. | uj strap
- Hoses: inside size, length and shape. Bends have to match. | hose
- Belts: count the ribs, then the length printed on the back. | belt
- Batteries: group 31 is the common size. Ask threaded stud or post, and the cold cranking amps. | batt
- Tires: 11R22.5 is width, radial, and wheel size. Steers need 4/32 of tread, drives 2/32. | stire tire
- Air springs: the number molded in the rubber or stamped on the plate. | bag
- Slacks: arm length and the spline count. | slack
? Least legal tread on a steer tire? | 4/32 of an inch | 2/32 | 1/32 | Drives may go to 2/32.
? Two numbers for a U-joint? | Cap across, and cap to cap | Weight and color | Ribs and length | And how the caps are held.
! Tap the serpentine belt | belt
= littleones | The little parts that save a comeback | engine
- The big part gets the call. The small part gets the job done right. Ask about it every time. | wp waterpumpbolt
- Water pump: seal, thermostat, a hose and clamps, and coolant. | wpg stat hclmp
- Turbo: gasket and studs, oil lines, drain gasket and a clamp. | tgask turbooildraingasket turbocompressorclamp
- Injector: sleeve, O-rings, tip washer and hold-down. | injectororingkit injectortipwasher injc
- EGR cooler: gaskets, clamps and coolant. | egrcoolergasketkit egrcoolerclamp
- Any chamber: new nuts, a clevis pin and a hose. | chambermountingnut slackadjusterclevispin airhoserubbertochamber
? He buys an EGR cooler. What should go in the box? | Gaskets and clamps | A wiper blade | A mud flap | The old ones never seal twice.
? He buys six injectors. What else? | O-rings and tip washers | Brake shoes | A fan belt | They are made to be used one time.
! Tap the EGR cooler clamp | egrcoolerclamp
`, `
= isx | Know the ISX family | engine
- The engine keeps its name while the parts change. The serial number tells you which one it is. | vcov
- Older ISX engines have two camshafts in the head: one for valves, one that pushes the injectors. | cams
- From about 2010 the ISX15 dropped the injector cam. A pump and a common rail make the pressure instead. | hpp frl inj
- That means injectors, cams and rockers don’t cross between the two. Always get the serial number. | inj cams rock
- Bore is 137 mm and stroke is 169 mm on both. | pist crk
- The turbo is on the passenger side, and an electric actuator moves its vanes. Sometimes the actuator alone is the fault, and it has to be calibrated. | turbo tact
- The timing gears are at the front. | gset camg crkg fcov
? Older ISX, two cams. What does the second one do? | Pushes the injectors | Runs the fan | Drives the starter | The common rail replaced it.
? Can injectors cross from the two-cam ISX to the ISX15? | No, they work in different ways | Yes, always | Only in winter | One is pushed by a cam, the other fed by a rail.
! Tap the turbo actuator | tact
= mxisx | ISX or MX-13: tell them apart | engine
- Same job, different layout. Both are big straight sixes. | blk
- ISX15: the cam is up in the head, with gears at the front. | cams fcov
- MX-13: the cam is in the block with lifters and pushrods, and the gears are at the flywheel end. | rock flyh
- MX-13 is 130 by 162 mm, about 13 liters. The ISX is about 15. | pist
- So a pushrod is a real part for an MX-13, and no such thing on an ISX. | rock
? A customer asks for ISX15 pushrods. What do you tell him? | It has none. Check the engine serial number | They are on order | Use MX-13 ones | It may be a different engine in the truck.
? Where are the MX-13’s timing gears? | At the flywheel end | At the front | On top | On the ISX they are at the front.
= w900 | Know the W900 | cab
- It is Kenworth’s long square-nose truck. The W900L has a 130-inch front end, from bumper to back of cab. | BODY
- The W900B is shorter, about 121 and a half inches. Hood, fender and bumper parts can differ, so ask L or B. | hoodp fend bump
- The air cleaners sit outside on the cowl, one on each side. Two housings, two filters. | aclean air2
- The windshield is two flat pieces on many of them, and one curved piece on others. Ask before you ship glass. | wind
- Owners care how it looks. Chrome, visors, lights, stacks and bumpers are easy extra sales. | bump visr stack mark
? Hood parts for a W900. What do you ask? | L or B | Diesel or gas | How many doors | The L has the longer nose.
? How many air filters on one with two outside cleaners? | Two | One | Four | Quote both.
! Tap an air cleaner | aclean
= gearmath | Gears, tires and engine speed | drive
- Engine speed on the road comes from four things: road speed, axle ratio, top gear and tire size. | rpin tcase tire
- Miles per hour, times tire turns per mile, divided by 60, gives wheel turns per minute. | tire
- Times the axle ratio, times the top gear, gives engine speed. | rpin tcase
- Try it: 65 mph, 500 turns a mile, a 3.55 axle and a 0.73 top gear is about 1,400 rpm. | rpin
- A lower axle number drops engine speed and saves fuel. A higher number pulls better. | rpin
- Both drive axles must match. Never sell a different ratio for one of them. | rpin carr
? A lower axle number does what on the highway? | Drops the engine speed | Raises it | Changes nothing | It pulls less hard from a stop.
? He needs one rear carrier. What must match? | The ratio of the other axle | The paint | The tire brand | Two ratios fight each other and break.
= chains | One failure, many parts | engine
- Experts don’t sell the broken part. They sell the reason and what it hurt. | turbo
- Leaking injector: fuel in the oil, thin oil, worn bearings. Ask for an oil sample. | inj oil rbr
- Leaking EGR cooler: coolant in the exhaust, plugged DPF, bad sensors. | egr dpf noxi
- Compressor passing oil: soaked dryer cartridge, sticking valves all through the truck. | comp cart relay
- Turbo that came apart: pieces in the charge air cooler. Flush or replace it, or the new engine eats them. | turbo cac
- Bad ground: strange lights, dead sensors, eaten bearings. | gstrap ecu
? The dryer cartridge is full of oil. Where did it come from? | The air compressor | The transmission | The steering gear | A new cartridge will just fill again.
? A turbo broke up. What else must be checked? | The charge air cooler | The fifth wheel | The wiper motor | Metal waits in there.
! Tap the air compressor | comp
= isxsmall | The ISX, piece by piece | engine
- Start at the data plate. It has the serial number and the CPL, which tell you which parts were used. | enginedataplate
- Top end: cam caps, bearings, rockers with bushings, and the engine brake on top. | camshaftcap cambearing rockerarmbushing enginebrakepiston
- Driver side: fuel head, pump, computer and air compressor. | fhead hpp ecu comp
- Passenger side: turbo, EGR cooler, water pump, oil filter head. | turbo egr wp oilfilterheadgasket
- Under the block: caps, side bolts, pickup and pan. | sidebolt oilpickupscreen oilpanbolt
- Back end: flywheel, housing and rear seal in its own carrier. | flywheelhousingbolt rearsealhousing
? Which numbers on the ISX plate pick the parts? | Serial number and CPL | Color code | Tire size | Two ISX engines can look alike and take different parts.
? Which side is the turbo on? | Passenger | Driver | Under the pan | The fuel system and computer are across from it.
! Tap the engine data plate | enginedataplate
= calls | Six real phone calls | air
- Now put it together. You will hear what the customer says. Pick the best answer. | BODY
? “Truck’s down on the road, one wheel is smoking.” | Stop, don’t drive. Ask which wheel and whether it is oil or hot brakes | Sell him a tire | Tell him to drive slower | A hot wheel can catch fire or come off.
? “I put two starters on it this year.” | Ask about batteries, cables, grounds and the ring gear | Sell a third | Tell him to push it | Low voltage burns up good starters.
? “I need a relay valve, it leaks at the exhaust hole.” | Ask if it leaks with the brakes released. A bad chamber can feed air back | Sell two | Sell a dryer | A leaking spring diaphragm can leak out of a good valve.
? “DPF light again, and I just put a new one in.” | Ask about codes, boost leaks and injectors | Sell another DPF | Tell him to add DEF | Something is still making the soot.
? “My W900 needs a water pump, how much?” | Ask for the engine serial number | Quote the cheapest | Ask the paint color | The pump goes by the engine, not the truck.
? “Your price is higher than the other guy.” | Check that it is the same part, core and wait, then talk about what goes with it | Hang up | Cut it in half | Reman against new, or a core left out, explains a lot of gaps.
`].flatMap((txt, lv) => txt.trim().split(/\n(?== )/).map((b) => { const [h, ...ls] = b.split('\n'), cut = (l) => l.slice(2).split(' | ').map((x) => x.trim()), [id, name, ar] = cut(h); return { id, name, area: ar, lv, steps: ls.filter((l) => l[0] === '-').map((l) => { const [t, k] = cut(l); return { t, k: k.split(' ') }; }), qs: ls.filter((l) => l[0] !== '-').map((l, i) => { const c = cut(l), key = id + '.' + i; return l[0] === '!' ? { key, find: c[1], q: c[0] } : { key, q: c[0], a: c.slice(1, 4), why: c[4] }; }) }; }));
