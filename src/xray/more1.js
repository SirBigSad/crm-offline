// The small parts of the engine. "# asm" starts an assembly. Then: name | how many | other words | what it does | good to know | how it is drawn (see detail.js)
const MORE1 = `
# top
Valve cover bolt|14|screw isolator grommet|Holds the valve cover down evenly.|Too tight cracks a plastic cover|h.006,.05 @vcov 0,-.75,1 *x7,.17 / h.006,.05 @vcov 0,-.75,-1 *x7,.17
Valve cover isolator|14|rubber grommet bushing|Rubber under each cover bolt that keeps noise and shaking out.|Hard ones let the cover leak|d.013,.006,.012 @vcov 0,-.8,1 *x7,.17 rubber / d.013,.006,.012 @vcov 0,-.8,-1 *x7,.17 rubber
Rocker shaft bolt|7|cap screw hold down|Clamps the rocker shaft to the head.|Loosen them a little at a time so the shaft doesn’t bend|h.007,.07 @rshaft 0,1,0 0,.02,0 *x7,.17
Rocker shaft support|7|pedestal stand|The stand that holds up the rocker shaft.|Oil comes up through some of them, so holes must line up|b.03,.05,.04 @rshaft 0,-1,0 0,-.03,0 *x7,.17 cast
Rocker arm bushing|12|sleeve bearing|The soft sleeve inside the rocker that rides on the shaft.|Worn ones make the overhead noisy|d.017,.012,.024,x @@rocker brass
Rocker adjusting screw and nut|12|lash jam nut|The screw that sets the valve gap.|Set during an overhead. The jam nut keeps it there|c.005,.04 @@rocker 0,.2,-.85 / n.009 @@rocker 0,1,-.85
Rocker spacer|6|clip washer|Keeps the rockers lined up over the valves.|Easy to lose, so count them|d.016,.012,.012,x @@injector 0,1,0 0,.01,0 alu
Rocker shaft end plug|2|cup expansion|Plugs the ends of the shaft so oil goes to the rockers.|A missing one starves the overhead|c.012,.008,x @rshaft 1,0,0 brass / c.012,.008,x @rshaft -1,0,0 brass
Cam bearing|7|bushing insert|Holds the camshaft and carries its oil film.|Worn ones drop oil pressure|d.026,.02,.024,x @cam *x7,.17 brass
Camshaft cap|7|cam bearing cap|The top half of each cam support.|They are numbered. Each goes back where it came from|b.024,.026,.07 @cam 0,1,0 0,.004,0 *x7,.17 cast !mx
Camshaft cap bolt|14|screw|Holds the cam caps down.|Tightened in steps|h.005,.045 @cam 0,1,0 0,.02,.03 *x7,.17 !mx / h.005,.045 @cam 0,1,0 0,.02,-.03 *x7,.17 !mx
Camshaft thrust plate|1|retainer|Stops the cam from sliding end to end.|Too much end play can upset the cam sensor|b.006,.07,.07 @cam 1,0,0 brass
Valve seat insert|24|ring seat|The hard ring the valve closes on.|Cut or replaced when the head is rebuilt|t.021,.003 @@vspr 0,-1,0 0,-.12,0 alu
Valve guide|24|sleeve|The sleeve the valve slides in.|Worn guides burn oil at start-up|d.008,.0048,.06 @@vspr 0,-1,0 0,-.045,0 brass
Valve spring retainer|24|rotator cap washer|The cap that the spring pushes on.|Some turn the valve a little each time so it wears evenly|d.015,.006,.005 @@vspr 0,1,0 alu
Valve spring seat|24|shim washer|A hard washer under the spring so it doesn’t dig into the head.|Goes under the stem seal|d.016,.007,.002 @@vspr 0,-1,0
Head lifting bracket|2|eye hook|A steel eye for hoisting the engine or the head.|Only for lifting straight up|f.06,.08,x @headc 1,1,-.8 0,.02,0 / f.06,.08,x @headc -1,1,-.8 0,.02,0
Head core plug|5|freeze expansion cup|Seals the casting holes in the head.|Weeping coolant on top of the engine can be one of these|c.018,.008,z @headc 0,-.2,1 *x5,.19 brass
Head dowel|2|locating pin ring|Lines the head up with the block.|Clean the holes, or the gasket won’t sit flat|c.009,.03 @hgasket .97,0,.8 / c.009,.03 @hgasket -.97,0,-.8
Injector O-ring kit|6|seal|Rubber rings that keep fuel and oil apart around the injector.|New ones every time an injector comes out|t.0145,.0018 @@injector 0,.25,0 red / t.0145,.0018 @@injector 0,.55,0 red
Injector tip washer|6|copper crush|The soft washer that seals fire at the injector tip.|Never reuse it. A leak here sounds like a chirp|t.0085,.0018 @@injector 0,-.72,0 brass
Injector wiring harness, under cover|1|pigtail passthrough|Carries the signal from the cover plug to each injector.|Oil and heat cook it. It can act like a bad injector|p.005:-.44,0,0>-.2,.02,0>0,0,0>.2,.02,0>.44,0,0 @injector 0,1,0 0,.03,.05 dark
Injector plug|6|connector terminal|Clips the wire to each injector.|A loose one is a dead cylinder|k.016 @@injector 0,1,0 0,.012,0
Crosshead guide pin|12|bridge|The post some valve bridges slide on.|A bent one wears the bridge|c.004,.045 @@vbridge 0,-1,0 0,-.015,0
Engine brake piston|6|slave master plunger|Oil pushes it out to hold the exhaust valve open.|Sticks when the oil is dirty|c.012,.035 @jake -.8,-1,0 *x6,.17 alu
Engine brake oil seal ring|3|o-ring|Seals oil between the brake housing and its feed.|A leak here makes one brake stage weak|t.012,.002 @@jake 0,-1,0 red
Engine brake bolt|9|cap screw|Holds the brake housings down.|They carry a big load, so follow the torque steps|h.008,.09 @jake 0,1,0 *x9,.11
Valve cover breather elbow|1|vent tube|Lets crankcase gas out of the cover.|Oil dripping here can mean worn rings|p.018:0,0,0>-.05,.05,0>-.12,.05,0 @vcov -.7,1,0 dark
# bottom
Piston pin retainer|12|snap ring circlip clip|A ring that keeps the piston pin from sliding out.|Use new ones. One that pops out ruins the liner|t.0265,.002,x @@wpin 1,0,0 / t.0265,.002,x @@wpin -1,0,0
Connecting rod bushing|6|small end|The bronze sleeve at the top of the rod.|Worn ones knock lightly|d.031,.0265,.034,x @@wpin brass
Rod cap|6|big end|The bottom half of the rod that bolts around the crank.|Rod and cap are a pair. Never mix them|b.03,.03,.12 @@rod 0,-.95,0 cast
Main cap bolt|14|cap screw|Holds the main caps that hold the crank.|Often replaced at overhaul|h.011,.13 @@mcap 0,-1,.55 0,.03,0 / h.011,.13 @@mcap 0,-1,-.55 0,.03,0
Main cap dowel|14|locating sleeve|Lines each cap up exactly.|A cap that rocks was put in wrong|d.014,.011,.02 @@mcap 0,1,.55 / d.014,.011,.02 @@mcap 0,1,-.55
Side bolt|14|cross bolt|On some blocks, bolts from the side make the main caps stiffer.|Check for O-rings under the heads|h.009,.05,z @blk 0,-.62,1 *x7,.17
Crankshaft wear sleeve|2|speedy sleeve|A thin steel ring that gives a new seal a fresh place to ride.|Offer it with any crank seal|d.053,.051,.02,x @fseal alu / d.0625,.06,.02,x @rearseal alu
Crankshaft oil hole plug|6|gallery|Closes the drilled oil passages in the crank.|Pulled and cleaned only at a machine shop|c.006,.01,z @@rbearing 0,0,1 brass
Tone wheel, crankshaft|1|reluctor ring speed|A toothed ring the crank sensor reads.|A bent tooth gives false codes|w.085,.008,x @crank -1,0,0 .05,0,0
Block stiffener plate|1|ladder girdle|Ties the bottom of the block together.|Must be flat to seal the pan|g1,.32,y,.012 @pang 0,1,0 0,.012,0 cast
Oil gallery plug|4|pipe threaded|Closes the long oil passages drilled through the block.|Take them out to clean after a bearing failure|c.013,.02,z @blk 0,-.35,1 *x4,.24 brass
Liner shim|6|spacer|A thin ring that sets how high the liner stands.|Too low and the head gasket fails again|t.076,.0015 @@liner 0,.92,0 brass
Fire ring|6|combustion seal|The strong ring in the head gasket around each cylinder.|A dark streak across it shows where it leaked|t.074,.0022 @@liner 0,1,0
Block drain cock|1|coolant petcock|Drains coolant out of the block.|Often plugged with scale|e.012,z @blk -.5,-.1,1 brass
Cylinder block cover|1|side plate cam follower inspection|A plate on the side of the block.|A slow oil leak here looks like a pan leak|b.32,.12,.012 @blk .1,.2,-1 paint
Side cover gasket|1|seal|Seals the side cover.|Cheap, and easy to do with the starter off|g.33,.13,z,.003 @blk .1,.2,-1 0,0,-.008 rubber
Block heater cord|1|plug in 120v|Plugs the block heater into the wall.|Melted ends are common|p.006:0,0,0>.1,-.1,.05>.35,-.12,.08>.5,0,.06 @bheat 0,-.5,1 rubber
Expansion plug cover|2|retainer|A plate that keeps a core plug from walking out.|Add it when a plug has already moved once|b.05,.05,.004 @fplug 1,0,1 0,0,.01 / b.05,.05,.004 @fplug -1,0,1 0,0,.01
Main bearing thrust half|2|flange bearing|The half bearing that takes the push from the clutch.|Riding the clutch wears it|d.064,.054,.006,x @thrw 0,1,0 0,-.06,0 brass
# efuel
Fuel filter seal ring|1|gasket|Seals the filter to its head.|Oil it first. Old one stuck to the head is a classic leak|t.045,.004 @fuelfilter 0,1,0 rubber
Water separator bowl|1|clear glass|The clear cup that shows water.|Hand tight only|d.036,.03,.05 @watersep 0,-1,0 0,-.03,0 glass
Bowl seal ring|1|o-ring|Seals the clear bowl.|If fuel leaks at rest, air gets in when it runs|t.036,.0025 @watersep 0,-1,0 rubber
Water in fuel sensor|1|wif probe|Lights the dash when water collects.|Drain the bowl before you sell a sensor|k.016 @watersep 0,-1,0 0,-.07,0
Fuel drain valve|1|petcock|Lets water out of the separator.|Drain it cold, before the first start|e.007 @watersep 0,-1,0 .03,-.05,0 brass
Filter head bolt|3|mounting|Bolts the filter head to the engine.|A loose head lets lines crack|h.008,.05,z @fhead 0,0,1 *x3,.09
Fuel pressure test port|2|gauge fitting|A place to hook up a gauge.|The first stop for a no-start with good cranking|e.007 @fhead .6,1,0 brass / e.007 @fhead -.3,1,0 brass
Fuel heater|1|warmer element|Warms fuel so it doesn’t gel in the cold.|Rarely matters in Florida, but trucks travel|c.028,.02 @fhead -.1,1,0 dark
Fuel check valve|1|anti drain back|Keeps fuel from running back to the tank.|Long cranking after a night parked points here|c.01,.05,x @fhead 1,.2,0 .03,0,0 brass
Fuel supply line, to filter|1|suction hose inlet|Brings fuel from the tank to the filter.|A pinhole sucks air and never drips|p.01:0,0,0>-.08,-.08,-.03>-.3,-.16,-.02 @fhead -1,0,0 rubber
Fuel line, filter to pump|1|tube|Carries clean fuel to the high-pressure pump.|Keep it capped when it’s off. Dirt kills injectors|p.007:0,0,0>.06,.06,-.02>.2,.03,-.02 @fhead 1,.3,0
Fuel banjo bolt|6|hollow screw|A bolt with a hole through it that lets fuel pass.|Sold with two washers|h.008,.03,z @hppump .8,.4,1 *x3,.04 / h.008,.03,z @fhead 0,.2,1 *x3,.05
Copper sealing washer|12|crush banjo|Soft washers that seal a banjo bolt.|New ones each time|d.011,.007,.0015,z @hppump .8,.4,1 0,0,.004 *x3,.04 brass / d.011,.007,.0015,z @fhead 0,.2,1 0,0,.004 *x3,.05 brass
High-pressure pump gasket|1|seal|Seals the fuel pump to the gear housing.|Oil down the front driver side can be this|g.11,.11,x,.003 @hppump 1,0,0 rubber
Fuel pump drive coupling|1|spider gear|Turns the pump from the engine gears.|A broken one means no fuel at all|c.02,.03,x @hppump 1,0,0 .015,0,0
Pump metering valve|1|actuator imv fuel control|Tells the pump how much fuel to squeeze.|Hunting idle and rail pressure codes point here|k.024 @hppump -.4,1,0
Pumping element|2|plunger barrel head|The part of the pump that makes the pressure.|Metal flakes here mean the whole fuel system needs cleaning|c.018,.05 @hppump .45,1,0 / c.018,.05 @hppump -.45,1,0
Fuel pump bolt|4|mounting|Holds the pump on.|The pump has to be lined up before they go tight|h.007,.04,x @hppump 1,0,0 *q.045,.045,x
Rail bolt|6|mounting|Holds the fuel rail.|Tighten the rail and lines in the right order or they leak|h.006,.04,z @frl *x6,.15
Injector line nut|12|tube|Clamps each high-pressure line.|Never loosen one with the engine running|n.009 @@rail 0,1,0 / n.009 @@rail 0,-1,0
Injector feed connector|6|edge filter crossover tube|A short steel tube that feeds the injector through the head.|It seats once. Replace it with the injector|c.006,.09,z @@rail 0,1,-1 0,0,-.03
Return line fitting|2|banjo leak off|Where spare fuel leaves the head.|Fuel here is hot, so rubber near it goes hard|e.008,z @frtn .9,1,0 brass / e.008,z @frtn -.9,-.5,0 brass
Fuel cooler|1|return|Cools fuel on its way back to the tank.|Hot fuel makes less power|b.12,.06,.02 @frtn -1,-1,0 -.04,-.03,0 alu
Doser supply line|1|hydrocarbon hc fuel|Feeds fuel to the exhaust doser for a regen.|Leaks here are close to heat, so fix them now|p.006:0,0,0>-.06,.05,-.02>-.16,.12,.05 @dvalv -1,.4,0
Doser block solenoid|2|valve shutoff|Opens and closes the regen fuel.|Regens that never get hot can be this|k.018 @dvalv .5,1,0 / k.018 @dvalv -.5,1,0
Fuel line clamp|5|p-clip cushion|Keeps lines from rubbing.|A missing clamp is how a line wears through|m.01,x @frtn *x3,.12 / m.01,x @frl .5,0,0 / m.01,x @frl -.5,0,0
# eair
Turbo compressor wheel|1|impeller cold side|The wheel that packs air into the engine.|Chips or bent blades mean something got past the filter|c.045,.03,x @turbo .75,0,0 alu / b.026,.08,.003,x @turbo .75,0,0 alu / b.026,.003,.08 @turbo .75,0,0 alu
Turbo turbine wheel|1|hot side|The wheel the exhaust spins.|Rust-colored dust and oil here mean the seals are done|c.042,.03,x @turbo -.55,0,0 cast / b.028,.076,.003 @turbo -.55,0,0 cast / b.028,.003,.076 @turbo -.55,0,0 cast
Turbo bearing kit|1|rebuild journal|Tiny bearings that hold the shaft.|Feel for play in and out. Side play alone is normal|d.012,.008,.02,x @turbo .2,0,0 brass / d.012,.008,.02,x @turbo 0,0,0 brass
VGT nozzle ring|1|sliding vanes variable geometry|A ring that moves to squeeze the exhaust and speed up the turbo.|Soot makes it stick. That looks like a bad actuator|d.062,.045,.014,x @turbo -.4,0,0
Turbo compressor clamp|1|v-band|Holds the front housing on.|Lets the housing be turned to line up|m.075,x @turbo .55,0,0
Turbo mounting nut|4|stud lock|Holds the turbo on the manifold.|Heat locks them on. Bring new studs too|n.009 @tgask 0,1,0 *q.045,.03,y brass
Turbo oil feed fitting|1|adapter|Where clean oil enters the turbo.|Coked oil in here starves a new turbo|e.009 @toil .3,1,0 brass
Turbo oil drain gasket|1|seal|Seals the oil drain under the turbo.|Oil must fall freely. Extra sealant can block it|g.05,.04,y,.003 @toil -.3,.35,.6 rubber
Turbo coolant line|2|water|Cools the turbo’s middle and its actuator.|A slow coolant loss with no puddle can be here|p.008:0,0,0>-.03,-.1,-.04>-.02,-.22,-.1 @turbo .1,-.5,-.3 / p.008:0,0,0>.05,.08,-.05>.12,.12,-.12 @tact .5,.5,-.5
Actuator gasket|1|seal|Seals the turbo actuator and its gear.|Goes with every actuator|g.09,.07,z,.003 @tact 0,0,-1 rubber
Actuator bolt|4|screw|Holds the actuator to the turbo.|Short engine-off cool down before you touch it|h.005,.03,z @tact 0,0,1 *q.037,.027,z
Turbo actuator plug|1|connector|Power and signal to the actuator.|Heat makes the wires brittle|k.022 @tact 1,.2,0
Compressor inlet sensor|1|temperature pressure|Reads the air going into the turbo.|Codes for it can follow a plugged air filter|k.016 @turbo .95,.7,0
Exhaust pressure sensor|1|emp back pressure|Reads pressure in the exhaust manifold.|Its little tube plugs with soot first|k.018 @exman .5,1,.3 0,.08,0
Exhaust pressure tube|1|sense line|Carries exhaust pressure to the sensor.|Clean it before you replace the sensor|p.004:0,0,0>.02,.05,.01>0,.08,0 @exman .5,1,.3
Manifold slip joint seal|4|ring expansion|Metal rings where the manifold pieces slide together.|Black soot streaks show a leak|t.04,.003,x @exman .35,-.45,.2 / t.04,.003,x @exman .3,-.45,.2 / t.04,.003,x @exman -.35,-.45,.2 / t.04,.003,x @exman -.3,-.45,.2
Manifold bolt spacer|12|sleeve|A long spacer that lets the bolt stretch with heat.|Without it the bolts snap|d.009,.005,.03,z @mstud 0,1,.6 *x6,.17 / d.009,.005,.03,z @mstud 0,-1,.6 *x6,.17
Exhaust manifold heat shield|1|cover guard|Keeps heat off wires and hoses.|If it’s missing, ask what got cooked|b.75,.12,.004 @exman 0,.2,1 0,0,.05 alu
EGR cooler clamp|4|v-band|Joins the EGR cooler to its pipes.|Use new ones with a new cooler|m.047,x @egrcooler .82,0,0 / m.047,x @egrcooler -.82,0,0 / m.03,z @egrt .6,.4,.5 / m.03,z @egrt .6,.4,-.4
EGR cooler gasket kit|2|seal|Seals exhaust at each end of the cooler.|Never sell a cooler without it|g.1,.1,x,.003 @egrcooler .78,0,0 brass / g.1,.1,x,.003 @egrcooler -.78,0,0 brass
EGR coolant line|2|hose water|Brings coolant to the cooler and back.|Air trapped here kills the new cooler|p.013:0,0,0>.02,-.08,-.03>.05,-.2,-.05 @egrcooler .6,-1,0 / p.013:0,0,0>-.03,.05,-.05>.1,.06,-.12 @egrcooler -.5,1,0
EGR cooler bracket|2|mount|Holds the heavy cooler.|A cracked bracket shakes the cooler until it leaks|f.08,.1,x @egrcooler .5,-1,0 cast / f.08,.1,x @egrcooler -.5,-1,0 cast
EGR valve gasket|2|seal|Seals the EGR valve.|A leak whistles and leaves soot|g.09,.09,x,.003 @egrv 1,-.3,0 brass / g.09,.09,x,.003 @egrv -1,-.3,0 brass
EGR valve bolt|4|screw|Holds the valve on.|Often break. Soak them first|h.006,.05 @egrv 0,.2,0 *q.035,.035,y
EGR temperature sensor|1|probe|Checks that the cooler is cooling.|Reading high can mean a cooler plugged with soot|k.015 @egrt .5,.7,.4
EGR bellows|1|flex expansion|A folded piece that lets the pipe grow with heat.|Cracks here sound like an exhaust tick|d.04,.03,.006,z @egrt .5,.5,.2 *z6,.012
Intake throttle gasket|1|seal|Seals the throttle.|Black oily wet spots show a boost leak|t.052,.003,x @ithr -1,-.3,0 rubber
Intake throttle bolt|4|screw|Holds the throttle on.|Snug, not hard. The housing is aluminum|h.005,.06,x @ithr 1,-.3,0 *q.042,.042,x
Intake manifold bolt|12|cap screw|Holds the intake on the head.|A loose one leaks boost|h.006,.04,z @mixr -.1,.9,1 *x6,.14 / h.006,.04,z @mixr -.1,-.9,1 *x6,.14
Grid heater|1|intake air element|Warms the air for cold starts.|White smoke on cold mornings can mean it’s dead|g.1,.1,x,.02 @ithr -1,-.3,0 -.03,0,0 brass
Air horn elbow|1|intake connection|Turns the boost pipe into the intake.|Check inside for oil from the turbo|p.046:0,0,0>-.05,0,0>-.09,-.04,.01 @cacb -1,0,0 alu
# eoil
Oil filter seal ring|1|gasket|Seals the spin-on filter.|Two seals stacked is the classic big oil leak|t.056,.004 @oilfilter 0,1,0 rubber
Oil filter stud|1|nipple adapter|The threaded pipe the filter spins onto.|Loctite it if it comes out with the filter|c.014,.05 @oilfilter 0,1,0 0,.01,0
Oil filter bypass valve|1|relief|Lets oil go around a plugged filter.|Dirty oil is better than none|v.01,.04 @ofh -.5,.5,0 brass
Oil filter head gasket|1|seal|Seals the filter head to the cooler.|A leak runs down and looks like the filter|g.17,.08,z,.003 @ofh 0,0,-1 rubber
Oil filter head bolt|5|cap screw|Holds the filter head.|Different lengths, so lay them out in order|h.007,.06,z @ofh 0,.4,1 *x5,.035
Oil cooler element|1|core plates|The stack of plates where coolant cools the oil.|Milky coolant or oily surge tank points here|b.36,.012,.05 @oilcooler 0,0,0 *y5,.022 brass
Oil cooler bolt|10|cap screw|Holds the cooler cover.|Go around evenly|h.006,.05,z @oilcooler 0,.95,1 *x5,.09 / h.006,.05,z @oilcooler 0,-.95,1 *x5,.09
Oil cooler thermostat|1|bypass valve oil|Sends oil around the cooler until it’s warm.|Cold oil that never warms up makes sludge|c.016,.05,x @oilcooler 1,.4,0 brass
Oil pump bolt|4|cap screw|Holds the oil pump.|If the pump is out, look at the pickup seal|h.007,.06,x @oilpump 0,0,0 *q.038,.04,x
Oil pump gear set|1|rotor|The gears inside that push the oil.|Scratches mean something went through it|w.024,.03,x @oilpump 0,.2,.3 / w.024,.03,x @oilpump 0,.2,-.3
Oil pump idler gear|1|drive|Turns the oil pump from the crank.|Look at the teeth any time the front is open|w.034,.02,x @oilpump .4,.9,0
Oil pickup seal|1|o-ring|Seals the pickup tube to the pump.|A bad one sucks air, and pressure drops when hot|t.016,.003,x @pickup 1,1,0 red
Oil pickup screen|1|strainer mesh|Keeps big pieces out of the pump.|What you find in it tells you what broke|d.044,.03,.008 @pickup -.9,-1,0 brass
Oil pickup bracket|1|brace|Stops the long tube from shaking.|If it breaks, the tube cracks and pressure is gone|f.05,.08,x @pickup 0,-.4,0
Oil pan bolt|30|cap screw flange|Holds the oil pan up.|Rubber gasket, so don’t crush it|h.0055,.03 @pang 0,-1,.93 *x10,.1 / h.0055,.03 @pang 0,-1,-.93 *x10,.1
Oil pan isolator|12|grommet|Rubber that quiets the pan.|Replace with the gasket|d.012,.006,.01 @pang 0,-1,.93 0,-.006,0 *x6,.18 rubber / d.012,.006,.01 @pang 0,-1,-.93 0,-.006,0 *x6,.18 rubber
Oil temperature sensor|1|probe|Tells the computer how hot the oil is.|Reading way off from coolant? Suspect the sensor|k.015 @ofh .8,1,0
Oil level sensor|1|pan probe|Warns when oil is low.|A dirty probe gives false warnings|k.018 @opan .3,-.6,.75
Dipstick tube bracket|1|clip|Holds the dipstick tube still.|A broken one lets the tube crack at the pan|m.008,y @dipst 0,.2,0
Dipstick tube seal|1|o-ring grommet|Seals the tube at the pan.|A small steady leak on the side of the pan|t.009,.002 @dipst 0,-1,0 rubber
Oil fill tube|1|neck|Where you pour the oil.|Wipe it first. Dirt goes straight in|c.027,.06 @ofill 0,-1,0 0,-.03,0 dark
Oil fill cap seal|1|o-ring gasket|Seals the fill cap.|Oil on top of the engine starts here|t.029,.003 @ofill 0,-1,0 rubber
Piston cooling nozzle bolt|6|banjo|Holds each oil jet under its piston.|A bent jet misses and the piston melts|h.006,.025,z @@pcool .3,-.8,.9
Breather housing|1|ccv canister|Holds the crankcase breather filter.|Oil from the tube means the filter is full|d.066,.061,.15 @ccv dark
Breather drain line|1|return oil|Returns caught oil to the pan.|Plugged, it pushes oil out the breather|p.009:0,0,0>-.03,-.15,.03>-.04,-.4,.12 @ccv 0,-1,0 rubber
Breather outlet tube|1|road draft vent|Lets clean gas out.|Puffing hard here means worn rings or liners|p.017:0,0,0>-.07,-.02,.04>-.12,-.3,.08 @ccv -1,.3,0 rubber
Oil sample port|1|probe valve test|A place to pull clean oil for a lab test.|A cheap test that finds coolant, fuel and metal early|e.008 @ofh -.8,1,.3 brass
# ecool
Thermostat seal|2|gasket ring|Seals around the thermostat.|A bad one lets coolant sneak by and the engine runs cold|t.036,.003,x @thermostat 1,0,0 rubber
Thermostat housing bolt|4|cap screw|Holds the housing.|Aluminum threads strip, so go easy|h.006,.05,x @sthou .5,-.6,0 *q.036,.036,x
Thermostat housing gasket|1|seal|Seals the housing to the head.|Green or pink crust shows an old leak|g.1,.1,x,.003 @sthou -1,-.5,0 rubber
Water pump impeller|1|vane wheel|The wheel inside that throws coolant.|Vanes eaten away mean the coolant was never tested|c.055,.012,x @waterpump -.6,0,0 brass / b.02,.1,.006 @waterpump -.5,0,0 brass / b.02,.006,.1 @waterpump -.5,0,0 brass
Water pump shaft seal|1|mechanical|Keeps coolant out of the bearing.|When it goes, the weep hole drips|d.024,.014,.014,x @waterpump 0,0,0 red
Water pump bearing|1|shaft|Carries the pump shaft.|Wobble or growl means replace it before the belt flies off|d.03,.014,.035,x @waterpump .3,0,0
Water pump bolt|6|cap screw|Holds the pump.|Several lengths, so keep track|h.006,.07,x @waterpump .3,0,0 *o6,.078,x
Water pump pulley|1|sheave|The belt turns this to run the pump.|Look for shiny slipped spots|d.075,.03,.03,x @waterpump 1,0,0 .01,0,0
Coolant filter head|1|mount|Holds the coolant filter.|Has shutoff valves so you don’t drain it all|b.1,.04,.09 @coolfilter 0,1,0 0,.015,0 alu
Coolant filter shutoff valve|2|petcock|Closes coolant so the filter can be changed.|Forget to open it and the filter does nothing|e.009 @coolfilter .5,1,0 0,.045,0 brass / e.009 @coolfilter -.5,1,0 0,.045,0 brass
Coolant filter line|2|hose|Carries coolant to and from the filter.|Small and easy to overlook when hunting a leak|p.007:0,0,0>.03,.06,-.03>.06,.05,-.09 @coolfilter .5,1,0 0,.05,0 rubber / p.007:0,0,0>-.03,.06,-.03>-.08,.05,-.09 @coolfilter -.5,1,0 0,.05,0 rubber
Engine vent line|1|de-aeration bleed|Lets trapped air go to the surge tank.|Plugged, the engine overheats with a full tank|p.006:0,0,0>-.1,.1,.02>-.4,.12,.06>-.7,.05,.1 @sthou 0,1,0 rubber
Coolant bypass seal|2|o-ring|Seals the ends of the bypass tube.|Pushes out when the cap holds too much pressure|t.021,.003 @cbyp 0,.95,-.5 red / t.021,.003 @cbyp 0,-.95,-.5 red
Coolant outlet connection|1|neck hose|Where the upper hose clamps on.|Corroded necks never seal. Clean or replace|d.036,.03,.05 @sthou .6,1,0 0,.02,0 alu
Lower water inlet|1|connection elbow|Where cooled coolant comes back in.|Look here when only the bottom is wet|p.032:0,0,0>.03,-.05,.02>.1,-.08,.03 @waterpump 0,-1,.6 alu
Coolant temperature switch|1|fan sender|A second sensor on some engines, for the fan or the gauge.|Know which one you need. They look alike|k.014 @sthou 0,.4,1
Coolant manifold|1|water rail|Carries coolant out of all six cylinders.|Seals between sections go hard|c.022,.8,x @headc 0,.6,1 0,.02,.02 alu
Coolant manifold seal|6|gasket|Seals the coolant manifold to the head.|Do all of them at once|t.02,.003,z @headc 0,.6,1 *x6,.17 red
# edrive
Alternator pulley|1|sheave decoupler|The belt spins it.|Some let go when the engine slows. A chirp can be this|d.036,.012,.03,x @alternator 1,0,0 .01,0,0
Alternator regulator|1|voltage|Holds the charge near 14 volts.|Too high boils batteries, too low leaves them flat|b.02,.05,.05 @alternator -1,.2,0 dark
Alternator battery cable|1|charge wire b+|Takes the charge to the batteries.|A burnt end looks like a bad alternator|p.008:0,0,0>-.05,-.08,-.03>-.2,-.3,.02>-.5,-.4,.02 @alternator -1,-.2,0 red
Alternator mounting bolt|3|pivot|Holds the alternator.|Loose ones throw belts|h.008,.14,x @alternator 0,-1,0 / h.008,.14,x @alternator 0,1,0 / h.008,.05,z @altb 0,.6,0
Tensioner bolt|1|center|Holds the tensioner.|Goes tight only after the pin lines up|h.009,.06,x @tensioner 1,.3,0
Belt tensioner spring|1|arm|Keeps the belt tight by itself.|If the arm bounces, the tensioner is worn|v.02,.03,x @tensioner -.5,-.6,0
Fan belt|1|second accessory v-belt|A second belt on some front ends.|Compare to the old one before he leaves|p.006:0,0,0>0,.17,.03>0,.18,-.04>0,0,-.05>0,0,0 @fhub .9,-1,0 rubber
Fan hub bearing|2|pilot|The bearings the fan spins on.|A growl at the front, louder with the fan on|d.034,.018,.018,x @fhub .3,0,0 / d.034,.018,.018,x @fhub -.5,0,0
Fan hub bracket|1|support|Holds the fan hub to the engine.|Cracks shake the fan into the radiator|b.02,.14,.12 @fhub -1,-.3,0 cast
Fan hub bolt|6|stud nut|Holds the fan clutch to its hub.|Use new lock nuts|h.006,.03,x @fhub 1,0,0 *o6,.055,x
A/C compressor bracket|1|mount|Holds the A/C compressor.|If it eats belts, check that it sits straight|f.12,.1,x @accomp 0,.6,-1 cast
A/C compressor clutch|1|coil hub pulley|Connects the compressor only when you want cold air.|Clicks but no cold? Check for low charge first|d.066,.03,.02,x @accomp 1,0,0 / c.045,.008,x @accomp 1,0,0 .014,0,0 dark
Starter solenoid|1|bendix|Pushes the starter gear in and closes the big switch.|One click and no crank points here|c.028,.09,x @starter .1,1,-.2 0,-.01,0 dark
Starter solenoid cover|1|boot terminal|Keeps a wrench from touching the hot stud.|Missing covers start fires|b.03,.04,.05 @starter 1,.9,0 red
Starter mounting bolt|3|cap screw|Holds the starter to the flywheel housing.|A loose starter chews the ring gear|h.009,.06,x @starter -.7,0,0 *o3,.06,x
Starter battery stud nut|2|terminal|Clamps the big cables on the starter.|Two wrenches, or the stud twists off|n.01,x @starter 1,.6,.3 brass / n.01,x @starter 1,.6,-.3 brass
Starter gasket|1|spacer|Seals road grit out of the housing.|Some use a spacer. Put it back|t.05,.003,x @starter -.8,0,0 rubber
Compressor head|1|air cylinder|The top of the air compressor, where valves live.|Carbon in the outlet means it runs hot or pumps oil|b.15,.03,.11 @compressor 0,1,0 0,.012,0 alu
Compressor head gasket|1|seal|Seals the compressor head.|Coolant in the air tanks can be this|g.16,.12,y,.003 @compressor 0,.9,0 brass
Compressor gasket to engine|1|flange seal|Seals the compressor to the gear housing.|Goes with every compressor|g.14,.13,x,.003 @compressor 1,0,0 rubber
Compressor drive gear|1|nut|Turns the compressor from the engine gears.|Reuse it only if the teeth are clean|w.045,.02,x @compressor 1,0,0 .02,0,0
Compressor coolant line|2|water|Cools the compressor head.|Air bubbles in the coolant can start here|p.007:0,0,0>-.03,.06,.03>-.04,.05,.09 @compressor -.6,1,0 / p.007:0,0,0>.03,.06,.03>.04,.05,.09 @compressor .6,1,0
Compressor oil feed line|1|supply|Brings oil to the compressor.|Restricted drain, not feed, is what makes it pump oil|p.005:0,0,0>-.05,-.04,.02>-.08,0,.08 @compressor -.8,-.7,0
Power steering pump seal|1|gasket o-ring|Seals the pump to its drive.|Steering fluid in the engine oil comes from here|t.045,.003,x @psp 1,0,0 red
Governor gasket|1|seal|Seals the governor to the compressor.|A torn one leaks air and looks like a bad governor|g.045,.07,z,.003 @governor 0,0,-1 rubber
Governor signal line|1|unloader air|Tells the compressor and the dryer when to rest.|Cracked, the compressor never stops|p.003:0,0,0>-.05,.05,-.02>-.3,.05,-.05>-.5,0,-.05 @governor 0,1,0 blue
# gears
Vibration damper cover|1|guard|Covers the damper.|Never hit or pry on the damper. It’s filled with fluid|t.166,.004,x @damper 1,0,0 dark
Crankshaft front adapter|1|hub pulley|Joins the damper and pulley to the crank.|Clean, dry faces only|d.06,.03,.03,x @damper -.6,0,0
Crankshaft pulley|1|sheave|Drives the belt.|Rubber dust below means a slipping belt|d.12,.1,.05,x @damper -1,0,0 dark
Idler gear shaft|3|stub axle|The pin each idler gear spins on.|Oil goes through it to the gear|c.022,.06,x @@geartrain
Idler gear bushing|3|bearing|The bronze sleeve inside the idler gear.|Worn ones let the gears growl|d.028,.022,.03,x @@geartrain brass
Idler gear retainer|3|thrust plate bolt|Holds the idler gear on its shaft.|Torque steps matter here|d.035,.008,.006,x @@geartrain 1,0,0 / h.007,.03,x @@geartrain 1,0,0 .005,0,0
Scissor gear spring set|1|anti backlash|Splits a gear in two and pushes the halves apart so it runs quiet.|Must be locked with a pin before removal|v.008,.03,z @@geartrain 0,.5,0
Camshaft gear bolt|6|screw|Holds the cam gear on.|Use new ones when timing is set|h.005,.03,x @camg 1,0,0 *o6,.03,x
Crankshaft gear dowel|1|pin key|Sets the gear in the one right position.|A sheared one throws timing off|c.005,.03,x @crkg -1,.55,0
Front cover bolt|20|cap screw|Holds the front cover.|Several lengths. Make a cardboard map|h.0065,.05,x @fcov 1,0,.93 0,0,0 *y8,.055 / h.0065,.05,x @fcov 1,0,-.93 *y8,.055 / h.0065,.05,x @fcov 1,-.9,0 *z4,.08
Front cover access plate|1|inspection|Lets you see the gears or turn the engine.|Reseal it when it’s been off|c.05,.008,x @fcov 1,.35,-.4 cast
Front seal installer sleeve|1|pilot tool|A plastic guide that slides the seal on without folding it.|Comes with the seal. Don’t throw it away|d.056,.053,.03,x @fseal 1,0,0 .02,0,0 white
Rear seal housing|1|carrier|Holds the rear crank seal.|Reseal both, not just the seal|d.1,.067,.018,x @rearseal cast
Rear seal housing gasket|1|seal|Seals that housing to the block.|Oil at the bell housing isn’t always the seal itself|d.1,.07,.002,x @rearseal 1,0,0 .01,0,0 rubber
Flywheel bolt|8|cap screw|Holds the flywheel to the crank.|New ones with every flywheel|h.009,.06,x @flyw -1,0,0 *o8,.055,x
Flywheel dowel|2|pin|Lines up the flywheel.|Look for it before the bolts go in|c.007,.04,x @flyw 0,.33,0 / c.007,.04,x @flyw 0,-.33,0
Flywheel housing bolt|12|cap screw|Holds the bell housing to the block.|Oil behind the housing can weep along these|h.009,.06,x @flyh .6,0,0 *o12,.262,x
Flywheel housing gasket|1|seal|Seals the housing to the block.|Do it while the clutch is out|d.262,.252,.003,x @flyh 1,0,0 rubber
Timing inspection plug|1|barring hole cover|Rubber plug over the hole used to turn the engine by hand.|Missing ones let water onto the ring gear|c.022,.012,x @flyh -1,.75,.45 rubber
Barring tool gear|1|turning tool|A small gear tool that turns the engine by hand.|Shops lose these. Easy counter sale|w.02,.04,x @flyh 1,.6,.7
Engine mount bolt|8|cap screw|Holds the rubber mounts.|Check them when the engine jumps on start|h.011,.09 @@emnt .5,1,0 / h.011,.09 @@emnt -.5,1,0
Engine mount bracket, front|1|support cradle|Carries the front of the engine.|Look for cracks when the fan has hit the shroud|b.05,.02,.62 @fcov 1,-1,0 0,-.03,0 cast
Accessory gear bearing|2|bushing|Carries the accessory drive gear.|Metal in the oil at the front end starts here|d.022,.014,.03,x @@acgr brass
# esens
Crank sensor O-ring|1|seal|Seals the crank sensor.|Oil it so it slides in|t.011,.002,z @cks 0,0,-.4 red
Cam sensor O-ring|1|seal|Seals the cam sensor.|A tiny ring that can make a big mess|t.011,.002,z @cms 0,0,-.4 red
Sensor hold-down bolt|2|clamp screw|Keeps the speed sensors at the right gap.|A loose sensor cuts out at random|h.004,.02,z @cks 1,0,.2 .012,0,0 / h.004,.02,z @cms 1,0,.2 .012,0,0
ECM mounting isolator|4|cushion grommet|Rubber that protects the computer from shaking.|Missing ones break solder inside|d.012,.006,.018,z @ecm 0,0,-1 *q.115,.085,z rubber
ECM mounting bolt|4|screw|Holds the computer.|Also part of its ground, so keep them clean|h.005,.05,z @ecm 0,0,.4 *q.115,.085,z
ECM cooling plate|1|fuel cooler|Fuel runs behind the computer to cool it.|A fuel leak here wets the computer|b.25,.19,.012 @ecm 0,0,-1 alu
Air pressure sensor|1|barometric ambient|Tells the computer how high above the sea you are.|Rarely bad. Look at the wires first|k.014 @ecm -.9,1,0
Humidity and intake air sensor|1|mass iat|Reads the air coming in.|Oil from cheap washable filters ruins it|k.018 @ithr .5,-.8,-.9
Crankcase pressure sensor|1|blow-by|Watches pressure in the crankcase.|High can be a plugged breather, not a dead engine|k.015 @ccv .6,1,0
Exhaust gas pressure sensor bracket|1|mount|Keeps the sensor away from the heat.|If it broke off, the sensor cooked|f.05,.05,x @exman .5,1,.3 0,.05,0
Knock and vibration sensor|1|accelerometer|Listens to the engine on some versions.|Ask for the serial number. Many don’t have one|k.014 @blk .3,.3,1
# ewire
Main engine harness connector|2|60 pin ecm plug|The big plugs on the computer.|Green pins inside mean water got in|b.05,.05,.03 @ecm .54,-1,1 dark / b.05,.05,.03 @ecm -.54,-1,1 dark
Connector lock lever|2|slide|Pulls the big plug tight.|A broken one lets the plug back out|b.05,.012,.012 @ecm .54,-1,1 0,-.03,.02 red / b.05,.012,.012 @ecm -.54,-1,1 0,-.03,.02 red
Harness P-clamp|8|cushion clip|Holds the harness off sharp and hot things.|Every missing one is a future wire repair|m.014,x @harn 0,-.2,1 *x8,.1
Harness loom|1|split conduit wrap|The ribbed sleeve around the wires.|Sold by the foot|d.016,.013,.008,x @harn 0,-.2,1 *x24,.02 dark
Sensor pigtail kit|6|repair plug wires|A plug with short wires to splice on.|Often the real fix instead of a new sensor|k.013 @cks 0,0,1 / k.013 @cms 0,0,1 / k.013 @ops 0,0,1 / k.013 @cts 0,0,1 / k.013 @bps 0,1,0 / k.013 @frps 1,0,0 .02,0,0
Injector harness plug at cover|1|passthrough bulkhead|Where injector wires go through the cover.|Oil in this plug wicks down the wires|k.03,z @vcov .5,-.6,-1
Engine ground cable|1|strap block|Grounds the engine to the frame.|Rusty grounds make strange codes|p.009:0,0,0>.05,-.12,-.04>0,-.2,-.12 @blk -.7,-.2,-1 dark
Starter signal wire|1|s terminal|The small wire that tells the starter to crank.|Loose, it gives you a click some days and nothing on others|p.004:0,0,0>.08,.12,0>.2,.3,.02 @starter .8,1,0 dark
Dielectric grease and seal kit|1|silicone|Keeps water out of plugs.|Sell it with every pigtail|c.014,.07 @ecm 1,-.9,1 .05,0,0 white
Alternator sense plug|1|exciter ignition|Small plug that wakes up the alternator.|No charge with a good alternator? Look here|k.014 @alternator -1,.6,.3
Harness heat sleeve|2|foil wrap|Shiny wrap that guards wires near the exhaust.|Put it back after turbo work|d.018,.015,.16,x @tact 0,1,0 0,.03,0 alu / d.016,.013,.12,x @egrd 0,1,0 alu
Wire tie mount|10|zip christmas tree|The clips that hold wires to the engine.|Give him a handful|b.014,.01,.014 @harn 0,.3,1 *x10,.08 dark
# elines
Heater supply fitting|1|elbow|Sends hot coolant to the cab.|A tiny drip here smells sweet in the cab|e.014 @headc -.8,1,.6 brass
Heater return fitting|1|elbow|Brings it back.|If only one hose is hot, the core is plugged|e.014,z @waterpump -.9,.2,1 brass
Heater shutoff valve|2|ball|Turns heater coolant off at the engine.|Closed for summer and forgotten, then no heat|e.016 @headc -.8,1,.6 0,.05,0 brass / e.016,z @waterpump -.9,.2,1 0,0,.05 brass
Coolant hose clamp, small|10|worm gear|Clamps the small coolant hoses.|Lined ones don’t cut silicone hose|m.013 @cbyp 0,.7,0 / m.013 @cbyp 0,-.6,0 / m.012 @egrcooler .6,-1,0 0,-.03,0 / m.012 @egrcooler -.5,1,0 0,.03,0
Quick connect fitting|4|push lock fuel|A snap-on line end.|Push, then pull to be sure|e.008,x @fhead 1,.3,0 white / e.008,x @fhead -1,0,0 white / e.008 @hppump .4,1,0 white / e.008 @frtn -1,-1,0 white
Air line to fan clutch|1|fan hub control|Carries air that turns the fan on or off.|A cut line can leave the fan on all the time|p.003:0,0,0>.02,.1,.02>-.1,.2,.05>-.4,.2,.1 @fhub 0,1,0 blue
Boost sense line|1|manifold pressure|Carries boost to older sensors.|A small rub hole costs a lot of power|p.003:0,0,0>-.05,.06,0>-.2,.05,0 @mixr -.6,1,0
Oil line P-clamp|4|clip|Holds the turbo oil lines still.|Lines crack where the clamp fell off|m.009 @toil .2,.2,0 / m.016 @toil -.2,-.2,.2 / m.016 @toil -.2,-.5,-.2 / m.009 @toil .5,.6,-.4
Coolant line to throttle|1|heater water|Warms the intake throttle or doser.|Air locks here after a coolant change|p.005:0,0,0>-.05,.04,.04>-.1,0,.1 @ithr 0,1,0
Crankcase vent hose|1|ccv rubber|Joins the cover to the breather.|Collapsed inside, it can blow out seals|p.016:0,0,0>-.05,.03,0>-.1,.02,.02 @ccv .9,.6,0 rubber
Fuel return hose|1|tank low pressure|Takes warm fuel back to the tank.|Pinched, it makes the engine stumble|p.008:0,0,0>-.1,-.05,-.02>-.35,-.12,.02 @frtn -1,-1,0 rubber
# brkt
Engine data plate|1|tag esn cpl|The plate with the serial number and CPL.|Take a photo of it. It’s the key to every engine part|b.09,.05,.002 @vcov .2,.1,-1 alu
Emission label|1|sticker|Shows the engine’s emission year and settings.|Tells you which exhaust parts it should have|b.07,.09,.002 @vcov -.4,.1,-1 white
Fan guard|1|shield|Keeps hands out of the fan.|Shops leave them off. Sell them back|t.12,.004,x @fhub 1,0,0 .05,0,0 / t.08,.003,x @fhub 1,0,0 .05,0,0
Fuel filter bracket|1|support|Holds the filter housing to the block.|Heavy filters crack thin brackets|f.12,.1,x @fhead 0,-.5,1 cast
Turbo support bracket|1|brace strut|Holds up the heavy exhaust end.|If it’s missing, the manifold cracks next|b.02,.2,.03 @turbo -.8,-1,0 0,-.06,0 cast
ECM bracket|1|mount plate|Holds the computer to the block.|Bent, it squeezes the wires|f.24,.08,x @ecm 0,1,-1 cast
Harness bracket|4|standoff|Small arms that carry the wiring.|Save every one in a bag|f.03,.05,x @blk .7,.7,-1 / f.03,.05,x @blk .2,.7,-1 / f.03,.05,x @blk -.3,.7,-1 / f.03,.05,x @blk -.75,.7,-1
Belt guard|1|cover|Covers the front belt.|Often gone. Ask if he wants one|b.004,.3,.08 @belt 1,0,-.6 .02,0,0 dark
Exhaust manifold lock tab|6|plate|Bends up to stop manifold bolts from turning.|One-time use|b.06,.02,.002 @mstud 0,0,1 *x6,.17
Engine paint and sealant|1|rtv silicone gasket maker|Fills the joints where castings meet.|A thin bead. Extra squeezes inside and plugs oil holes|c.018,.12 @blk -1,.9,-1 -.04,0,-.1 red
Dust cap and plug kit|1|shipping covers|Caps for open fuel and oil ports.|The cheapest way to save a set of injectors|c.01,.015,z @hppump .8,.4,1 *x4,.03 red
Crossmember clearance shield|1|splash|Keeps road spray off the starter.|Water kills starters slowly|b.3,.003,.16 @starter 0,-1,0 0,-.03,0 alu`;
