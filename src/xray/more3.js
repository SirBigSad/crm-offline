// The small parts of the truck, back half: transmission, axles, fuel, exhaust, electric, cab, frame.
const MORE3 = `
# clutchx
Clutch cover assembly|1|pressure plate|The half that squeezes the discs.|Sold with the discs as a set|d.2,.09,.05,x @clutch -.4,0,0 cast
Clutch disc, front|1|friction damper|The disc against the flywheel.|Has a side marked for the flywheel. Backwards burns it|d.19,.03,.012,x @clutch .8,0,0 lining
Clutch disc, rear|1|friction|The second disc.|Front and rear are not the same|d.19,.03,.012,x @clutch .2,0,0 lining
Clutch intermediate plate|1|center floater|A steel plate between the two discs.|Blue spots mean it ran hot|d.2,.08,.018,x @clutch .5,0,0 cast
Clutch damper spring|8|coaxial hub|Springs in the disc that soften the grab.|Loose ones rattle at idle|v.012,.04 @clutch .8,0,0 *o8,.07,x red
Clutch bolt|8|cap screw|Holds the clutch to the flywheel.|Tighten across, a bit at a time|h.008,.06,x @clutch -.7,0,0 *o8,.18,x
Clutch adjusting ring|1|kwik adjust|Turns to take up wear.|Free play in the pedal tells you when|w.12,.015,x @clutch -.9,0,0 dark
Release bearing grease hose|1|lube tube extension|Lets you grease the bearing from outside.|Grease at every oil change|p.004:0,0,0>-.02,-.08,.1>-.05,-.15,.25 @relb 0,-1,0 rubber
Release fork shaft bushing|2|cross shaft|Holds the shaft that swings the fork.|Worn ones make a heavy, sloppy pedal|d.022,.015,.03,z @fork 0,-.9,1 brass / d.022,.015,.03,z @fork 0,-.9,-1 brass
Clutch pedal return spring|1|assist|Brings the pedal back up.|Pedal stays down? Look here first|v.01,.12 @clnk 1,.8,-1
Clutch master cylinder|1|hydraulic|Pushes fluid on trucks with a hydraulic clutch.|Fluid on the driver’s carpet|c.02,.12,x @clnk 1,1,-1 .03,0,0 alu
Clutch slave cylinder|1|servo booster|Does the pushing down at the transmission.|Bleed it well or it feels spongy|c.026,.12,x @clnk 0,-.6,0 alu
Bell housing inspection cover|1|hand hole plate|The cover you open to see the clutch.|Missing ones let water in|b.14,.012,.16 @relb 0,-1,0 0,-.13,0 alu
# transx
Transmission oil fill plug|1|check|Where you fill and check the oil.|Oil should be level with the hole, not just reachable|h.018,.02,z @tcase 0,-.4,1 brass
Transmission drain plug|1|magnetic|Drains the oil and catches metal.|Fuzz is normal. Chips are not|h.018,.02 @tcase .1,-1,0
Transmission oil, synthetic|1|50 weight gear|The oil for heavy manuals.|Never mix types. Ask what’s in it|b.18,.26,.1 @tcase 0,-1,1 0,-.1,.25 blue
Shift tower|1|housing stub|The part the shift lever sits in.|Loose bolts feel like a worn transmission|c.05,.1 @shft .3,-1,0 .03,.05,0 cast
Shift boot|1|rubber bellows|Rubber skirt around the lever.|Keeps heat and noise out of the cab|c.09,.12,y @shft 0,-.3,0 rubber
Shift lever isolator|1|bushing|Rubber that stops the buzz.|A sloppy lever is often this|c.02,.05 @shft 0,-.5,0 rubber
Splitter button|1|shift knob valve|The button on the knob for half gears.|Hiss at the knob? It’s in the valve|c.007,.012,x @shft -1,1,0 red
Transmission filter regulator|1|air|Cleans and steadies the air for shifting.|Water in here freezes and you lose high range|c.024,.07 @rngv .4,-.8,-.6 alu
Slave valve|1|range shift|Sends air to the range cylinder.|Slow range shifts|b.08,.05,.05 @rngv 0,.6,-.6 alu
Range cylinder seal kit|1|piston o-ring|Seals the piston that picks high or low.|Air from the transmission breather is this|t.04,.004,x @rngv -1,.3,1 red / t.028,.003,x @rngv -.7,.3,1 red
Transmission air line set|1|tubing harness|The small lines from the knob to the box.|Swapped lines make it shift backwards|p.003:0,0,0>.06,.02,.05>.05,-.15,.05 @shft 0,-1,0 red / p.003:0,0,0>.07,.02,.03>.06,-.15,.03 @shft 0,-1,0 blue
Transmission breather|1|vent|Lets the case breathe.|Plugged, it pushes oil past seals|e.008 @tcase -.3,1,.3 brass
Neutral start switch|1|safety|Lets it start only in neutral or clutch down.|No crank at all can be this|k.018 @tcase .5,1,-.4
Backup light switch|1|reverse|Turns on the reverse lights.|Ball stuck in it is common|k.018 @tcase .5,1,.4
Transmission mount bolt|4|isolator|Holds the rear of the transmission.|Check after any driveline clunk|h.01,.07 @@tmnt .5,1,0 / h.01,.07 @@tmnt -.5,1,0
Automated shift unit|1|xy shifter electric actuator|On automated trucks, a motor moves the gears.|Needs calibrating after a clutch|b.2,.1,.18 @tcase .1,1,0 0,.03,0 dark
Transmission computer|1|tcm|Runs an automated transmission.|Save the old one for its settings|b.16,.12,.04 @tcase -.2,.1,-1 0,0,-.04 dark
# tinside
Main shaft|1|output center|The center shaft that carries power out.|Twisted splines come from hard hooking up|c.026,.55,x @tcase .1,.2,0
Countershaft|2|twin layshaft|Two shafts that share the load.|They must be timed together or it locks|c.022,.4,x @tcase .15,.1,.5 / c.022,.4,x @tcase .15,.1,-.5
Countershaft gear set|10|cluster|Gears pressed on the countershafts.|One broken tooth finds its way to every other gear|w.055,.024,x @tcase .15,.1,.5 *x5,.075 / w.055,.024,x @tcase .15,.1,-.5 *x5,.075
Main shaft gear|5|mainshaft speed|The gears that float on the main shaft.|A growl in one gear only|w.062,.024,x @tcase .15,.2,0 *x5,.075
Main drive gear|1|input|The gear on the input shaft.|It turns whenever the clutch is out|w.05,.03,x @inp -1,0,0
Sliding clutch|3|collar dog|Slides to lock a gear to the shaft.|Rounded teeth pop out of gear|w.044,.03,x @tcase .15,.2,0 *x3,.15 brass
Shift fork|3|yoke|Pushes the sliding clutch.|Bent forks come from forced shifts|b.014,.14,.09 @tcase .15,.5,0 *x3,.15 brass
Shift rail|3|bar|The bars the forks ride on.|Burrs make it stick|c.008,.35,x @tcase .15,.75,0 *z3,.035
Detent spring and ball|3|poppet|Holds the rail in gear.|Weak ones let it jump out|v.006,.04 @tcase .5,.95,0 *z3,.035
Interlock pin|1|safety ball|Stops two gears at once.|Left out in a rebuild, it locks up|c.004,.04,z @tcase .5,.8,0 brass
Synchronizer, range|1|cone high low|Matches speeds when the range changes.|Buzz going into high range|d.075,.05,.03,x @tcase -.55,.2,0 brass
Range gear set|1|auxiliary low|The big gears in the back box.|Low range only noise points here|w.085,.035,x @tcase -.7,.2,0 / w.045,.035,x @tcase -.7,.2,.45 / w.045,.035,x @tcase -.7,.2,-.45
Splitter gear|1|overdrive 13 18|Gives the half steps on 13 and 18 speeds.|Ten speeds don’t have one|w.075,.025,x @tcase -.4,.2,0
Auxiliary countershaft|2|back box|Short shafts in the range box.|Timing marks matter here too|c.02,.18,x @tcase -.6,.2,.45 / c.02,.18,x @tcase -.6,.2,-.45
Reverse idler gear|1|r|Turns the output backwards.|Damaged by grabbing reverse while rolling|w.032,.025,x @tcase -.1,-.4,.35
Transmission bearing kit|1|overhaul ball roller|All the bearings in one box.|Metal on the drain plug starts this talk|d.045,.024,.022,x @tcase .8,.2,0 / d.034,.02,.02,x @tcase .8,.1,.5 / d.034,.02,.02,x @tcase .8,.1,-.5 / d.045,.024,.022,x @tcase -.95,.2,0
Transmission gasket kit|1|seal overhaul|Paper and seals for the whole box.|Goes with any inside work|g.26,.24,x,.003 @tcase .9,0,0 rubber / g.24,.22,x,.003 @tcase -.35,0,0 rubber
Snap ring kit|1|retainer|Rings that hold gears and bearings.|Don’t reuse stretched ones|t.03,.0025,x @tcase .15,.2,0 *x6,.07
Output yoke|1|companion flange end|Where the driveshaft bolts on.|A groove where the seal rides ruins new seals|d.05,.024,.05,x @oseal -1,0,0 -.02,0,0 cast
Output yoke nut|1|lock|Holds the yoke.|Very high torque. Wrong, and bearings fail|n.032,x @oseal -1,0,0 -.05,0,0
Oil pump, transmission|1|lube|Pushes oil through bigger boxes.|Runs off a countershaft|w.024,.02,x @tcase .9,-.5,.3 dark
Input shaft bearing cover|1|quill retainer|Covers the front bearing and guides the release bearing.|Grooves here wear out bearings|d.07,.03,.03,x @iseal .8,0,0 cast
# dshaft
U-joint cap and needle|8|bearing cup|The caps hold tiny needles.|One needle dropped flat ruins the joint|c.02,.024,z @@ujoint 0,0,1 / c.02,.024,z @@ujoint 0,0,-1
U-joint cross|2|spider|The middle of the U-joint.|Grooves in it mean it ran dry|b.02,.12,.02 @@ujoint 0,0,0 cast / b.02,.02,.12 @@ujoint 0,0,0 cast
U-joint grease fitting|2|zerk|Greases the joint.|Pump until all four caps push out|e.004 @@ujoint .5,.5,0 brass
U-joint bolt|8|cap half round|Holds the straps or caps.|Never reuse strap bolts|h.006,.04,x @@strap 0,.8,.8 / h.006,.04,x @@strap 0,-.8,-.8
Driveshaft tube|2|weld|The long tube.|A dent means a new tube or shaft|d.062,.056,.2,x @@dsh 0,0,0 dark
Balance weight|4|welded|Small plates welded on to balance.|A clean square on the paint is where one fell off|b.03,.004,.03 @@dsh .8,1,0 / b.03,.004,.03 @@dsh -.8,1,0
Slip yoke dust cap|1|seal|Keeps grease in the splines.|A clunk after stopping needs grease here|d.052,.036,.015,x @slip -1,0,0 rubber
Slip yoke spline stub|1|shaft|The splines that slide as the truck moves.|Look for steps worn in the splines|w.035,.12,x @slip -.5,0,0
Center bearing bracket|1|hanger|Holds the center bearing to the frame.|Shims set the driveline angle|f.12,.1,z @cbearing 0,1,0
Center bearing cushion|1|rubber insert|Rubber around the bearing.|Torn rubber shudders on take-off|d.075,.045,.03,x @cbearing 0,0,0 rubber
Inter-axle driveshaft|1|jackshaft short|The short shaft between the two drive axles.|Works hard and gets forgotten at greasing|c.035,.42,x @ipd -1,0,0 -.45,0,0 dark
# raxle
Axle housing cover|2|bowl pan|The round back of the housing.|Weeping here is often just a loose plug|c.17,.03,x @@axhs -.95,0,0 cast
Axle fill plug|2|check gear oil|Fill level is at the hole.|Low oil is what kills axles|h.016,.02,x @@axhs -1,.1,.15 brass
Axle drain plug|2|magnetic|Drains the oil and catches chips.|Show the customer what is on it|h.016,.02 @@axhs 0,-1,0
Gear oil|1|75w90 synthetic|Oil for the axles.|Black and burnt smell means heat|b.18,.26,.1 @axhs 0,-1,.6 0,.05,0 amber
Carrier bolt|24|cap screw stud|Holds the carrier in the housing.|Clean threads and use locker|h.008,.05,x @@carr .3,0,0 *o12,.17,x
Carrier gasket or sealant|2|rtv|Seals the carrier.|One thin bead, wait, then bolt it|d.18,.16,.003,x @@carr .3,0,0 red
Pinion nut|2|lock staked|Holds the yoke on the pinion.|Special high torque. Too loose howls, too tight burns|n.03,x @@yoke 1,0,0
Pinion shim|2|depth spacer|Sets how the teeth meet.|Paint the teeth to see the pattern|d.06,.035,.003,x @@yoke -1,0,0 -.08,0,0 brass
Pinion bearing cage|2|retainer|Holds the pinion bearings.|O-rings and shims under it|d.085,.05,.04,x @@yoke -1,0,0 -.03,0,0 cast
Yoke wear sleeve|2|speedy|Gives the new seal a smooth ring.|Offer with every pinion seal|d.052,.05,.025,x @@yoke -.7,0,0 alu
Axle shaft, left and right|4|half|They differ side to side on many axles.|Ask: which side and spline count|c.022,.5,z @@axsh 0,0,-.2
Axle breather hose|2|vent line|Moves the breather up out of water.|Good for trucks that work in ponds and pits|p.005:0,0,0>.02,.1,0>.1,.2,0 @@abrth 0,1,0 rubber
Differential lock motor|1|shift air cylinder|Air pushes a fork to lock the power divider.|Won’t lock? Check air before gears|c.03,.08,x @ipd .3,1,.5 alu
Differential lock switch|1|indicator sender|Tells the dash it’s locked.|Light on all the time means switch or stuck|k.015 @ipd -.2,1,.5
# axin
Pinion gear|2|drive|The small gear that turns the ring.|Sold only as a pair with the ring|w.045,.05,x @@rpin 1,.1,0 cast
Ring gear|2|crown|The big gear.|Same teeth count on both axles|d.16,.1,.03,z @@rpin 0,0,.2
Ring gear bolt|24|rivet kit|Holds the ring gear.|Rivets get swapped for bolts in repair|h.007,.05,z @@rpin 0,0,.2 *o12,.115,z
Differential case|2|housing half|Holds the spider gears.|Halves are matched|c.09,.14,z @@carr 0,0,0 cast
Spider gear|8|pinion side|Small gears that let the wheels turn at different speeds.|Spinning one wheel in mud burns them|w.032,.02 @@carr 0,.25,0 brass / w.032,.02 @@carr 0,-.25,0 brass / w.032,.02,x @@carr .25,0,0 brass / w.032,.02,x @@carr -.25,0,0 brass
Side gear|4|axle|The axle shafts slide into these.|Worn splines clunk|w.045,.025,z @@carr 0,0,.2 / w.045,.025,z @@carr 0,0,-.2
Spider cross|2|shaft pin|The cross the spider gears turn on.|Blue marks mean no oil got there|c.011,.17 @@carr 0,0,0 / c.011,.17,x @@carr 0,0,0
Thrust washer set, differential|1|spacer|Thin washers behind the small gears.|In the rebuild kit|d.034,.013,.002 @@carr 0,.32,0 brass / d.034,.013,.002 @@carr 0,-.32,0 brass
Differential side bearing|4|carrier cone|Carries the differential.|Set tight with the adjusting rings|d.06,.04,.026,z @@carr 0,0,.8 / d.06,.04,.026,z @@carr 0,0,-.8
Bearing adjusting ring|4|threaded|Sets the bearing load and the gear gap.|Count the notches|w.064,.012,z @@carr 0,0,1 dark / w.064,.012,z @@carr 0,0,-1 dark
Bearing cap, carrier|4|saddle|Holds the side bearings.|Marked left and right|b.09,.06,.03 @@carr -.6,0,.8 cast / b.09,.06,.03 @@carr -.6,0,-.8 cast
Pinion pilot bearing|2|spigot|Holds the tip of the pinion.|Often the first to go|d.03,.016,.02,x @@rpin .2,.1,0
Helical gear, power divider|2|drop transfer|Drops the power down to the front pinion.|A whine at one road speed|w.08,.035,x @ipd 0,0,0 / w.08,.035,x @ipd 0,-1.3,0
Inter-axle differential|1|iad spider|Lets the two axles turn at different speeds.|Mismatched tires wear it out|c.055,.05,x @ipd .5,0,0 cast
Sliding clutch, power divider|1|lockout collar|Locks both axles together.|Lock it before you spin, not while|w.045,.022,x @ipd .8,0,0 brass
Power divider oil pump|1|lube|Feeds oil to the power divider.|Runs dry when towed wrong|w.022,.018,x @ipd 1,0,0 dark
Through shaft|1|output rear|Carries power through to the rear axle.|Its rear seal is the leak people miss|c.025,.42,x @ipd -1,0,0 -.15,0,0
Through shaft seal|1|rear output|Seals the back of the front drive axle.|Oil thrown on the rear axle|t.032,.006,x @ipd -1,0,0 -.38,0,0 red
# tankx
Tank strap bolt, fuel|4|t-bolt nut|Pulls the strap tight.|A loose tank wears through|h.008,.1 @tankstrap .9,-.9,.6 / h.008,.1 @tankstrap -.9,-.9,.6
Tank strap liner|4|rubber isolator|Rubber between strap and tank.|Without it, aluminum tanks get a groove|t.31,.004,x @tankstrap .9,0,0 rubber / t.31,.004,x @tankstrap -.9,0,0 rubber
Tank bracket|2|j hanger|The arm that holds the tank to the frame.|Rust cracks at the bend|f.08,.5,x @ftnk .6,-.6,-1 cast / f.08,.5,x @ftnk -.6,-.6,-1 cast
Fuel cap gasket|1|seal|Seals the cap.|Water in fuel can start here|t.045,.005 @fuelcap 0,-1,0 rubber
Fuel cap chain and lock|1|theft|Keeps the cap from being lost.|Locking caps sell when fuel is high|p.003:0,0,0>.05,-.03,.02>.1,0,0 @fuelcap .8,0,0 brass
Anti-siphon screen|1|theft insert|Stops people from stealing fuel.|Measure the neck|d.04,.036,.14 @fuelcap 0,-1,0 0,-.07,0 alu
Fuel pickup tube|1|draw stand pipe|Sucks fuel off the bottom.|A cracked one quits at half a tank|c.008,.45 @fsend .6,-1,0 0,-.15,0
Fuel return tube|1|drop|Drops warm fuel back in.|Goes below the fuel line so it doesn’t foam|c.007,.35 @fsend -.6,-1,0 0,-.1,0
Fuel tank vent valve|1|rollover breather|Lets air in as fuel goes out.|Plugged, the engine starves then runs again|e.01 @ftnk .5,1,-.3 brass
Fuel crossover line|1|equalizer|Joins two tanks so they stay level.|Low and exposed. It gets torn off|p.012:0,0,0>0,-.05,-.3>0,-.05,-.7 @ftnk 0,-1,-.6 rubber
Fuel tank drain plug|1|sump|Drains water and dirt.|A good yearly habit|h.014,.02 @ftnk -.7,-1,0 brass
Fuel shutoff valve|1|ball petcock|Closes the fuel at the tank.|Left half closed, it feels like a bad filter|e.013 @fsend .6,1,0 brass
Fuel sender gasket|1|seal|Seals the sender to the tank.|Fuel smell with a full tank|t.034,.003 @fsend 0,.8,0 rubber
Tank step bolt|4|bracket|Holds the steps on the tank.|A loose step is an injury|h.007,.03,z @tstep .7,0,-1 *x2,.1 / h.007,.03,z @tstep -.7,0,-1 *x2,.1
# defx
DEF tank strap|2|band|Holds the DEF tank.|DEF eats plain steel|b.02,.012,.32 @deft .5,1,0 / b.02,.012,.32 @deft -.5,1,0
DEF tank bracket|1|mount|Carries the tank.|White crust shows where it leaked|f.3,.2,x @deft 0,-1,-1 cast
DEF quality sensor|1|concentration urea|Checks that it’s real DEF.|Old or wrong DEF sets codes that cut power|k.018 @defs .5,1,0
DEF tank heater line|2|coolant thaw|Hot coolant melts frozen DEF.|Runs hot all the time? The valve is stuck|p.008:0,0,0>.05,.06,-.05>.2,.08,-.2 @defs .3,1,0 rubber / p.008:0,0,0>.05,.05,-.02>.2,.06,-.15 @defs -.3,1,0 rubber
DEF coolant valve|1|heater solenoid|Opens the coolant to the DEF tank.|A cooked DEF tank means it’s stuck open|k.02 @defs 1,1,-1 .12,.05,-.12
DEF fill neck screen|1|strainer|Keeps junk and wrong nozzles out.|Rinse it, don’t remove it|d.026,.022,.08 @defcap 0,-1,0 0,-.04,0 blue
DEF cap seal|1|o-ring|Seals the blue cap.|Dirt in DEF kills the pump|t.03,.003 @defcap 0,-1,0 rubber
DEF pump filter seal|1|o-ring kit|Seals the pump filter.|Change with the filter|t.034,.003 @deff 0,1,0 red
DEF pump connector|1|plug|The plug on the pump.|DEF creeps up inside wires and eats copper|k.02 @defp 1,.5,0
DEF line connector|4|quick heated end|Snaps the DEF lines together.|Rinse with water before you take it apart|e.007 @defp 0,1,.4 *x2,.04 blue / e.007 @defd 0,1,0 blue
DEF line heater wire|1|heated harness|Keeps the line from freezing.|Codes in winter only|p.003:0,0,0>.1,-.02,.05>.25,-.01,0 @defp .5,1,.2 dark
DEF test tool|1|refractometer strips|Tells good DEF from bad.|Every shop needs one|c.012,.14,x @deft 0,1,1 0,.03,0 blue
# after
DPF filter core|1|brick ceramic|The honeycomb that catches soot.|A clean light tap ring is good. Rattle is broken|c.13,.26,x @dpf 0,0,0 white
DOC core|1|brick catalyst|The honeycomb that makes the heat.|Face plugged with soot means the engine sent it|c.13,.09,x @docx 0,0,0 white
SCR core|1|brick catalyst|Where DEF turns smog gas harmless.|Oil or fuel in the exhaust ruins it|c.13,.2,x @scr .4,0,0 white / c.13,.2,x @scr -.4,0,0 white
DEF mixer|1|decomposition tube swirl|Twists DEF into the hot gas.|Can plug solid with white crust|b.08,.1,.004 @defd 0,-1,0 -.02,-.05,0 / b.08,.004,.1 @defd 0,-1,0 -.02,-.05,0
DPF mounting strap|3|band|Holds the heavy cans.|Loose cans crack pipes|t.176,.008,x @dpf .7,0,0 / t.176,.008,x @dpf -.7,0,0 / t.176,.008,x @scr 0,0,0
Aftertreatment heat blanket|2|insulation wrap|Keeps heat in so it can clean.|Not just looks. Cold cans don’t regen|d.185,.18,.2,x @dpf 0,0,0 alu / d.185,.18,.2,x @scr 0,0,0 alu
DPF sensor hose|2|delta p line|Carries pressure to the DPF sensor.|A melted one gives false plugged codes|p.005:0,0,0>-.02,-.04,.02>.05,-.08,.02 @dps .5,-1,0 rubber / p.005:0,0,0>-.02,-.04,.02>-.08,-.08,.02 @dps -.5,-1,0 rubber
DEF nozzle gasket|1|seal|Seals the nozzle to the pipe.|New one every time|d.018,.01,.003 @defd 0,-1,0 brass
DEF nozzle clamp|1|v-band|Holds the nozzle.|Tight and square or it leaks crust|m.026 @defd 0,-.7,0
NOx sensor module|2|control box|The box on the sensor’s wire. It’s one piece.|Don’t cut the wire. It comes together|b.07,.05,.025 @noxi -1,1,-1 dark / b.07,.05,.025 @noxo -1,1,-1 dark
Temperature sensor harness|1|egt module|Joins the heat sensors to one box.|Many codes at once point to the box|b.1,.04,.05 @egts 0,1,0 0,.05,0 dark
Ammonia sensor|1|nh3|On some trucks it checks the SCR’s work.|Ask: VIN and engine year|c.011,.05 @scr -.95,1,0
Aftertreatment bracket|2|cradle|Bolts the cans to the frame.|Cracks at the welds on rough roads|b.03,.36,.3 @dpf .7,-.1,-.6 cast / b.03,.36,.3 @scr .7,-.1,-.6 cast
Regen switch|1|dash button parked|Starts a parked regen.|Park away from dry grass|b.012,.04,.03 @gaug -1,-.9,-.9 dark
Exhaust temperature lamp|1|hest light|Warns that the exhaust is very hot.|Normal during a regen|c.006,.004,x @gaug -1,-.6,-.2 amber
# pipes
Exhaust elbow|2|90 degree bend|Turns the pipe a corner.|Ask: size, and does the pipe fit in or over?|p.062:0,0,0>-.1,0,0>-.14,.1,0 @epipe -.6,-1,.6 chrome2
Exhaust band clamp|4|lap flat|Wide clamp that seals without crushing.|Use once|d.068,.064,.06 @stack 0,-.6,1 / d.068,.064,.06 @stack 0,-.6,-1
Exhaust U-bolt clamp|4|saddle muffler|The old round clamp.|It dents the pipe, so it’s hard to take apart|m.066 @stack 0,-.8,1 / m.066 @stack 0,-.8,-1
Exhaust hanger|2|rubber isolator|Holds the pipe and soaks up shaking.|Broken ones crack the flex pipe|f.06,.12,x @epipe 0,1,.5 / f.06,.12,x @epipe 0,1,-.5
Exhaust gasket, donut|1|flare seal|Seals round joints.|A tick on a cold start|t.06,.007,x @dpipe -.8,-.8,.6 brass
Muffler|2|resonator|Quiets trucks without a DPF.|2006 and older mostly|c.12,.7 @stack 0,-.1,1 chrome2 / c.12,.7 @stack 0,-.1,-1 chrome2
Stack tip|2|turnout curved miter|The top piece of the stack.|Styles: curve, miter, bull horn|p.066:0,0,0>-.01,.1,0>-.09,.2,0 @stack 0,.95,1 chrome2 / p.066:0,0,0>-.01,.1,0>-.09,.2,0 @stack 0,.95,-1 chrome2
Rain cap|2|flapper|Keeps rain out of a straight stack.|Rattles at idle, which some love|c.07,.006 @stack 0,1,1 / c.07,.006 @stack 0,1,-1
Stack clamp bolt|4|bracket|Holds the stack to its bracket.|Anti-seize helps the next guy|h.007,.05,x @sbrk 1,.95,.8 / h.007,.05,x @sbrk 1,-.95,.8 / h.007,.05,x @sbrk 1,.95,-.8 / h.007,.05,x @sbrk 1,-.95,-.8
Exhaust wrap|1|heat tape|Wraps hot pipes to keep heat in.|Wet it first and wear gloves|d.056,.052,.2,x @dpipe .2,-.6,0 white
# battx
Battery jumper cable|3|parallel strap link|Joins the batteries together.|One bad link and the whole set acts weak|b.22,.012,.02 @battery 0,1,.4 0,.02,0 red / b.22,.012,.02 @battery 0,1,-.4 0,.02,0 dark
Battery terminal end|4|lug clamp|The end of the cable.|Clean until it shines|c.013,.012 @battery .7,1,.4 0,.01,0 brass / c.013,.012 @battery -.7,1,-.4 0,.01,0 brass
Terminal protector|1|spray felt washer|Slows the green fuzz.|A dollar that saves a tow|c.02,.004 @battery .7,1,.4 red / c.02,.004 @battery -.7,1,-.4 dark
Battery tray mat|1|pad acid|Rubber mat under the batteries.|Stops them bouncing|b.7,.01,.34 @battery 0,-1,0 rubber
Battery box latch|2|strap handle|Keeps the cover on.|Covers fly off on the highway|b.03,.1,.015 @bbox .6,.2,1 rubber / b.03,.1,.015 @bbox -.6,.2,1 rubber
Jump start stud|1|remote post|A place to jump it without opening the box.|Great on trucks with steps over the batteries|h.009,.05,z @bbox 1,.6,.6 red
Low voltage disconnect|1|lvd|Shuts off the cab power before the batteries go flat.|Sleeper goes dead overnight? Working as planned|b.1,.08,.05 @bdis 1,0,0 .1,0,0 dark
Fusible link|1|mega fuse|A fuse for the big wires.|Total darkness with good batteries|b.06,.02,.02 @magsw 0,-1,0 0,-.03,0 amber
Starting capacitor|1|ultracapacitor|Stores a burst of power to crank.|Fits where one battery was|b.33,.22,.16 @battery -.7,0,0 white
Battery charger port|1|shore power|Plug in while parked.|For trucks that sit weeks|c.026,.03,z @bbox -.8,.3,1 dark
# lights
Headlight bulb|2|h11 h4 led|The bulb inside the headlight.|Don’t touch the glass|c.012,.05,x @@headlight 0,0,0 lampy
Headlight bezel|2|trim ring|The chrome around the light.|Peeling chrome is an easy ask|t.08,.01,x @headlight 1,0,.9 chrome2 / t.08,.01,x @headlight 1,0,-.9 chrome2
Headlight housing|2|bucket pod|The can the light sits in.|Ask: left or right, and square or round|b.12,.2,.24 @headlight -.6,0,.9 dark / b.12,.2,.24 @headlight -.6,0,-.9 dark
Headlight adjusting screw|4|aim|Aims the beam.|Aim it after any swap|h.004,.04,x @headlight 1,.9,.95 / h.004,.04,x @headlight 1,.9,-.95
Headlight plug|2|pigtail socket|The plug behind the bulb.|Melted plugs kill new bulbs|k.02,x @headlight -1,0,.9 / k.02,x @headlight -1,0,-.9
Light grommet|4|rubber mount|Holds a round light in its hole.|Cracks and the light falls out|t.055,.008,x @@taillight -.5,0,0 rubber
Light plug pigtail|6|3 wire|The plug for a stop light.|Grease inside it stops rust|k.016,x @@taillight 1,0,0
Backup light|2|reverse white|Lights the way backwards.|LED upgrades sell themselves|c.05,.02,x @lbar -1,0,.35 lampy / c.05,.02,x @lbar -1,0,-.35 lampy
Marker light gasket|5|foam pad|Stops leaks at the roof lights.|Water on the headliner? Look up|b.12,.004,.1 @@marker 0,-1,0 rubber
Dome light|1|interior|Light inside the cab.|LED ones don’t drain batteries|b.1,.02,.14 @windshield -1,1,0 -.4,.1,0 lampy
Reading light|2|sleeper|A small light by the bed.|Drivers buy better ones|c.02,.04 @bunk -.8,1,.8 0,.4,0 lampy / c.02,.04 @bunk -.8,1,-.8 0,.4,0 lampy
Reflector|4|red amber stick on|Shines back at headlights.|Required by law|c.035,.006,z @frmrail .1,0,1 amber / c.035,.006,z @frmrail .1,0,-1 amber
Turn signal flasher|1|led relay|Makes the signals blink.|Fast blinking after LEDs? Needs this|c.016,.04 @relayk 0,-.5,.4 dark
Conspicuity tape|1|reflective dot|Red and white tape.|Two inches wide, DOT marked|b.6,.05,.003 @lbar -1,.3,0 0,-.09,0 red
# wiring
Horn relay and switch kit|1|button|Turns the electric horn on.|Check the clock spring too|b.03,.03,.03 @relayk 0,1,-.5 dark
Electric horn|1|city|The small horn.|The law wants it working|c.05,.03,x @radiator 1,-.6,-.9 .05,0,0 dark
Air horn diaphragm|2|repair|The plate that makes the sound.|Weak or buzzing horn, cheap fix|c.03,.004,x @horn -.9,0,.8 brass / c.03,.004,x @horn -.9,0,-.8 brass
Air horn mounting stud|4|base gasket|Holds the horn on the roof.|Roof leaks start here|h.007,.05 @horn .5,-1,.8 / h.007,.05 @horn -.5,-1,.8 / h.007,.05 @horn .5,-1,-.8 / h.007,.05 @horn -.5,-1,-.8
Air horn line|1|tube|Feeds the horn.|A leak drains the tanks overnight|p.004:0,0,0>.05,.1,.02>.05,.25,.1 @hornv 0,1,0 blue
Backup alarm plug|1|pigtail|The wires on the beeper.|Test with a jumper before selling an alarm|k.014,x @bualm 1,0,0
CB radio|1|cobra two way|Talks to other trucks.|Sell coax and an antenna with it|b.18,.05,.15 @windshield -1,.7,-.2 -.2,.12,0 dark
CB antenna|2|whip fiberglass|Sends the signal.|Needs a good ground at the mirror|c.005,1.1 @mirror 0,1,1 0,.5,0 white / c.005,1.1 @mirror 0,1,-1 0,.5,0 white
Speaker|4|6x9 stereo|For music.|Paper cones tear in the heat|c.07,.04,z @dglass -.6,-1,.95 0,-.35,0 dark / c.07,.04,z @dglass -.6,-1,-.95 0,-.35,0 dark
Backup camera|1|reverse monitor|Shows what is behind.|One dock bump pays for it|b.04,.04,.05 @lbar -1,1,0 dark
# chwire
Heat shrink butt connector|1|crimp splice|Joins two wires and seals out water.|The only splice that lasts under a truck|c.005,.03,x @charn .3,1,.6 blue / c.005,.03,x @charn -.3,1,.6 red
Weather-tight connector kit|1|deutsch weatherpack|Plugs with rubber seals.|Sell the pins and seals too|k.02,x @charn .1,1,.7
Junction box|1|terminal block rear|Where wires split to the lights.|Fill with grease|b.12,.09,.06 @lbar 1,.4,.4 .03,0,0 dark
Rear light harness|1|taillight jumper|Goes to the tail lights.|Whole back end dark? Look at the ground|p.007:0,0,0>-.04,.02,.2>-.02,-.02,.42 @lbar 1,.3,0 dark / p.007:0,0,0>-.04,.02,-.2>-.02,-.02,-.42 @lbar 1,.3,0 dark
Trailer cable, frame|1|7 way tractor|Runs back to the trailer plug.|Rubs through at the cab hinge|p.009:0,0,0>-.2,-.3,.1>-.3,-.55,.2 @recp .8,-1,0 dark
Ground block|1|stud bus|Many grounds, one bolt.|Three odd problems at once? Clean this|b.1,.03,.03 @gstrap 0,1,0 brass
Wire loom, split|1|conduit convoluted|Black ribbed tube for wires.|By the foot, in every size|d.014,.011,.008,x @charn .4,1,.6 *x20,.02 dark
Rubber grommet|6|firewall edge|Saves wires where they go through metal.|Without one, it shorts in a year|d.024,.014,.012,x @fusep 1,-.6,0 *z4,.06 rubber
Blade fuse assortment|1|ato mini|Protects each circuit.|Never go bigger. Find the short|b.006,.018,.018 @relayk -1,-.5,0 *z6,.025 amber
Circuit breaker|4|auto reset|A fuse that resets itself.|Clicks on and off? It’s telling you something|b.02,.03,.03 @relayk -1,.9,0 *z4,.035 dark
Diode|1|alternator spike a/c|Lets power go one way.|Tiny and often forgotten in A/C faults|c.004,.014,x @relayk -1,0,.9 dark
Data link connector|1|diagnostic 9 pin j1939|Where the scan tool plugs in.|Green or black, nine pins|c.02,.03,x @turnsw .6,-1,-.5 0,-.25,-.1 line
Terminating resistor|2|backbone 120 ohm|Ends the data wire so messages don’t bounce.|Every module complaining at once|k.016 @charn 1,1,.6 / k.016 @charn -.9,1,.6
# switch
Rocker switch|8|toggle dash|The switches on the dash.|Ask: what does it say on it?|b.012,.036,.022 @gaug -1,-.4,1 0,0,.14 *z8,.028 dark
Headlight switch|1|knob|Turns the lights on.|Hot to the touch means it’s worn|c.018,.03,x @gaug -1,-.4,-1 0,0,-.06 dark
Dimmer|1|panel brightness|Dims the dash.|All dash lights dead? Turn it before you sell it|c.014,.02,x @gaug -1,-.8,-1 0,0,-.06 dark
Engine brake switch|1|jake selector|Picks how strong the engine brake is.|Two steps up, one click bad|b.012,.036,.022 @gaug -1,.5,1 0,0,.14 red
Cruise control switch|1|set resume|Holds your speed.|Cancels by itself? Check the brake switch|b.012,.036,.022 @gaug -1,.5,1 0,0,.18 dark
Fan override switch|1|manual|Forces the engine fan on.|Left on, it burns fuel all day|b.012,.036,.022 @gaug -1,.5,1 0,0,.22 dark
Power window switch|2|door|Runs the window.|Coffee kills these|b.05,.015,.03 @regul 0,.4,1 0,0,-.06 dark / b.05,.015,.03 @regul 0,.4,-1 0,0,.06 dark
Mirror switch|1|heat adjust|Moves and heats the mirrors.|Try the heat with your hand|c.014,.015 @regul .3,.4,-1 0,0,.06 dark
Clutch switch|1|pedal|Tells the engine the clutch is down.|Won’t start and no cruise|k.014 @clnk .6,.7,-1
Wiper switch|1|intermittent|Runs the wipers.|On many trucks it’s part of the turn signal stalk|b.02,.02,.12 @turnsw 0,.3,1 dark
Door jamb switch|2|dome courtesy|Turns the dome light on.|Stuck, it drains the batteries|c.008,.02,x @dlat .8,0,.95 / c.008,.02,x @dlat .8,0,-.95
12 volt outlet|3|cigarette usb|Power for phones.|Newer ones with USB sell fast|c.014,.03,x @gaug -1,-1,1 0,-.05,.3 *z3,.05 dark
Inverter|1|120v power|Makes wall power for a fridge or TV.|Big ones need big cables and a fuse|b.35,.1,.2 @bunk .3,-1,-.4 0,-.18,0 dark
Voltmeter and pyrometer|2|gauge aux|Extra gauges drivers like.|Pyrometer shows exhaust heat|c.024,.012,x @gaug -1,.8,.95 white / c.024,.012,x @gaug -1,.8,-.95 white
# glass
Mirror glass|4|replacement heated flat|Just the glass.|Ask before selling the whole mirror|b.006,.3,.15 @mirror -.95,.15,1 glass / b.006,.3,.15 @mirror -.95,.15,-1 glass
Convex mirror|4|blind spot round|Shows a wider view.|Required on many jobs|c.08,.012,x @mirror -.5,-1,1 0,-.09,0 glass / c.08,.012,x @mirror -.5,-1,-1 0,-.09,0 glass
Hood mirror|2|fender look down|Shows the front corner.|A favorite with dump trucks|c.09,.02,x @fend .6,1,.7 0,.22,0 chrome2 / c.09,.02,x @fend .6,1,-.7 0,.22,0 chrome2
Mirror clamp|8|mount stainless|Clamps the mirror arms.|A shaking mirror is this|m.014,z @mbrk 0,.95,.6 / m.014,z @mbrk 0,-.95,.6 / m.014,z @mbrk 0,.95,-.6 / m.014,z @mbrk 0,-.95,-.6
Wiper blade refill|2|rubber insert|Just the rubber.|Cheaper by the box|b.008,.4,.008 @@wiper .5,0,0 rubber
Wiper transmission|1|linkage pivots|Turns the motor’s spin into a sweep.|One wiper moves and one doesn’t|b.02,.016,.6 @wmot 0,.4,.7
Washer nozzle|2|squirter jet|Sprays the glass.|Clear it with a pin|c.006,.015,x @warm .4,-.9,.5 dark / c.006,.015,x @warm .4,-.9,-.5 dark
Washer hose|1|tube|Carries washer fluid.|Splits in cold|p.003:0,0,0>-.05,.2,.1>-.1,.5,.3 @wash 0,1,0 rubber
Washer pump|1|motor|Pushes the fluid.|Hums but no spray? Plugged screen|c.016,.05 @wash .6,-.8,1 dark
Rear cab window|1|back glass|The glass behind the driver.|Day cabs mostly|b.01,.35,.7 @dplat 1,1,0 .22,.95,0 glass
Vent window|2|wing|The small front corner glass.|Whistles when its seal shrinks|b.12,.3,.006 @dglass .85,-.2,1 glass / b.12,.3,.006 @dglass .85,-.2,-1 glass
# doors
Door shell|2|skin panel|The door itself.|Used ones save money. Ask left or right|b.8,1.2,.02 @regul 0,-.5,1 paint / b.8,1.2,.02 @regul 0,-.5,-1 paint
Door panel, inside|2|trim card|The soft panel you see inside.|Clips always break, so sell a bag|b.75,.7,.012 @regul 0,-.3,1 0,0,-.06 cloth / b.75,.7,.012 @regul 0,-.3,-1 0,0,.06 cloth
Window motor|2|power regulator|Raises the glass.|Tap it. If it moves, it’s dying|c.03,.07,z @regul .1,-.4,1 0,0,-.03 dark / c.03,.07,z @regul .1,-.4,-1 0,0,.03 dark
Window crank handle|2|manual|Winds the window.|Splines strip|b.12,.015,.02 @regul -.2,-.2,1 0,0,-.09 dark / b.12,.015,.02 @regul -.2,-.2,-1 0,0,.09 dark
Window channel|4|run felt glass|The soft track the glass slides in.|Rattle or slow window|b.012,.6,.02 @dglass 1,-.4,1 rubber / b.012,.6,.02 @dglass 1,-.4,-1 rubber / b.012,.6,.02 @dglass -1,-.4,1 rubber / b.012,.6,.02 @dglass -1,-.4,-1 rubber
Window sweep|4|belt weatherstrip|Wipes the glass at the bottom.|Water inside the door|b.8,.015,.015 @dglass 0,-1,1 rubber / b.8,.015,.015 @dglass 0,-1,-1 rubber
Door strike|2|striker pin|What the latch grabs.|A door that won’t shut may just need this moved|c.007,.05,x @dlat -1,0,1 / c.007,.05,x @dlat -1,0,-1
Door lock cylinder|2|key|The lock and keys.|Ask for a keyed-alike set|c.011,.03,z @hndl .9,-1,1 brass / c.011,.03,z @hndl .9,-1,-1 brass
Inside door handle|2|pull release|Opens the door from inside.|Snaps when pulled at an angle|b.1,.02,.02 @regul .4,.3,1 0,0,-.08 dark / b.1,.02,.02 @regul .4,.3,-1 0,0,.08 dark
Door hinge pin and bushing|4|sag kit|Takes out the sag.|Lift the door. If it moves, sell this|c.007,.1 @dhng .5,.8,1 / c.007,.1 @dhng .5,-.8,1 / c.007,.1 @dhng .5,.8,-1 / c.007,.1 @dhng .5,-.8,-1
Door check strap|2|limiter|Stops the door from flying open.|Wind takes doors off without it|b.14,.014,.03 @dhng 0,0,.9 -.08,0,0 / b.14,.014,.03 @dhng 0,0,-.9 -.08,0,0
Grab handle, outside|2|assist bar|What you climb with.|Loose bolts get people hurt|c.014,.7 @hndl -1,.5,1 -.12,.05,.04 chrome2 / c.014,.7 @hndl -1,.5,-1 -.12,.05,-.04 chrome2
Armrest|2|pad|On the door.|Quick interior dress-up|b.3,.05,.07 @regul 0,-.1,1 0,0,-.1 dark / b.3,.05,.07 @regul 0,-.1,-1 0,0,.1 dark
# incab
Seat air spring|2|bag|The little air bag in the seat.|Seat sinks overnight|c.07,.09 @seat 0,-.75,.95 rubber / c.07,.09 @seat 0,-.75,-.95 rubber
Seat shock|2|damper|Stops the seat from bouncing.|Seat slams down on bumps|c.014,.2,x @seat .3,-.7,.8 / c.014,.2,x @seat .3,-.7,-.8
Seat height valve|2|air control|Adjusts the seat air.|Constant hiss by the driver’s leg|b.04,.03,.03 @seat .8,-.5,-.75 dark / b.04,.03,.03 @seat .8,-.5,.75 dark
Seat cushion|2|foam cover|The part you sit on.|Cheaper than a seat|b.5,.1,.5 @seat .2,-.15,.95 cloth / b.5,.1,.5 @seat .2,-.15,-.95 cloth
Seat slide|2|track rail|Moves the seat back and forth.|Crumbs jam it|b.5,.03,.05 @seat 0,-.95,.7 / b.5,.03,.05 @seat 0,-.95,-.7
Seat armrest|4|foldable|Bolts to the seat.|Sold per side|b.3,.05,.06 @seat .1,.2,.55 cloth / b.3,.05,.06 @seat .1,.2,-.55 cloth
Seat belt buckle|2|receiver|Where the belt clicks in.|Must be replaced after a crash|b.03,.09,.05 @belt2 .4,-1,1 0,0,.15 red
Floor mat|1|rubber carpet|Covers the floor.|Cut for the truck. Ask for VIN|b1.0,.012,1.6 @apps -5,-1.3,1.6 rubber
Headliner|1|roof liner|The soft ceiling.|Sags from heat and smoke|b.7,.02,1.6 @windshield -1,1,0 -.45,.16,0 cloth
Cab insulation|1|firewall mat noise|Blocks heat and noise.|A quiet cab is an easy upgrade|b.02,.5,1.1 @apps 1,1,1 .05,.1,.1 cloth
Fire extinguisher and triangles|1|safety kit|Required in every truck.|Check the date on the gauge|c.045,.32 @seat -.5,-.6,0 red
Brake pedal pad|2|rubber cover|Keeps your foot from slipping.|A bald one fails a picky inspection|b.1,.008,.08 @foot 0,1,0 .03,.05,0 rubber
# dash
Right gauge panel|1|auxiliary gauges oil water|The small gauges to the right of the wheel.|Ask which gauge quit. One dead gauge is usually its sensor|b.015,.13,.34 @gaug -1,0,1 0,.065,.42 dark / c.022,.012,x @gaug -1,0,1 -.01,.095,.42 *z4,.08 white / c.022,.012,x @gaug -1,0,1 -.01,.035,.42 *z4,.08 white
Dash panel|1|bezel trim wood|The face around the gauges.|Heat cracks them|b.015,.26,1.5 @gaug .4,0,1 0,0,.35 dark
Dash pad|1|top cover|The top of the dash.|Sun damage in Florida, every truck|b.3,.03,1.6 @gaug 1,1,1 .1,.04,.35 dark
Gauge bezel|6|chrome ring|Rings around the gauges.|Sold in sets|t.056,.004,x @gaug -1,0,-.35 chrome2 / t.056,.004,x @gaug -1,0,.35 chrome2 / t.03,.003,x @gaug -1,0,-.8 chrome2 / t.03,.003,x @gaug -1,0,.8 chrome2
Cluster connector|2|plug|The plugs behind the gauges.|All gauges drop at once? Push these in|b.02,.03,.06 @gaug 1,0,.4 dark / b.02,.03,.06 @gaug 1,0,-.4 dark
Speed signal cable|1|vss wire|Brings the speed to the dash.|No speed and no cruise|p.004:0,0,0>.05,.1,0>.3,.3,-.1 @tss2 0,1,0 dark
Glove box door|1|latch|Storage by the passenger.|Latches break first|b.02,.2,.4 @gaug 0,-.6,1 0,-.02,.95 dark
Cup holder|2|insert|Holds the coffee.|People do ask for this|c.045,.06 @gaug -1,-1,1 -.05,-.12,.35 dark
Tilt steering cylinder|1|telescoping release|Lets the wheel tilt.|Wheel drops by itself|c.012,.14,x @turnsw .8,-.8,.3
Horn button|1|center pad|The pad you push.|Sticks in the heat|c.04,.015,x @swhl -.6,.2,0 dark
Steering wheel spacer hub|1|adapter kit|Fits a custom wheel.|Sell with any custom wheel|d.05,.025,.05,x @swhl .6,-.3,0 chrome2
Trailer brake hand valve bracket|1|mount|Holds the hand valve by the wheel.|Wobbles when loose|f.05,.04,x @hndv 0,-1,0
Pedal bracket|1|cluster hanger|Holds the clutch and brake pedals.|Bushings squeak|b.06,.16,.3 @foot 1,1.5,-.8 cast
# sleeper
Bunk hinge and strut|2|gas shock lift|Holds the bed up.|Bed falls on your head|c.009,.3,x @bunk 0,-.8,.9 / c.009,.3,x @bunk 0,-.8,-.9
Upper bunk|1|top bed double|A second bed.|Ask for sleeper height|b.7,.1,1.8 @bunk 0,1,0 0,.75,0 cloth
Bunk restraint net|1|strap|Holds a sleeper in a crash.|Required if someone sleeps while rolling|b.01,.4,1.5 @bunk 1,1,0 0,.2,0 dark
Sleeper curtain|2|privacy|Closes off the bed.|Black-out ones sell best|b.02,1.1,.4 @bunk 1,1,.75 .06,.4,0 cloth / b.02,1.1,.4 @bunk 1,1,-.75 .06,.4,0 cloth
Sleeper cabinet|2|closet storage|Holds clothes and food.|Latches again|b.35,.5,.3 @bunk -.3,1,.8 0,.55,0 dark / b.35,.5,.3 @bunk -.3,1,-.8 0,.55,0 dark
Bunk heater|1|diesel espar webasto|Burns a sip of diesel to heat the bed.|Saves idling all night|b.3,.13,.13 @bunk 0,-1,.7 0,-.32,0 dark
Bunk heater glow pin|1|igniter|Lights the bunk heater.|Won’t light after three tries|c.005,.05 @bunk 0,-1,.7 .1,-.25,0
Bunk heater exhaust kit|1|pipe|Takes fumes outside.|Must never end under the bed|p.012:0,0,0>0,-.12,0>.1,-.16,.05 @bunk 0,-1,.7 0,-.38,0
Auxiliary power unit|1|apu generator|A small engine that runs A/C without idling.|Has its own filters and belts to sell|b.55,.55,.5 @frmrail .02,-.2,1 0,-.1,.3 dark
APU filter kit|1|oil fuel air|Service parts for the APU.|Every 500 to 1,000 hours|c.035,.1 @frmrail .05,.4,1 0,.12,.3 white
Sleeper refrigerator|1|12v fridge|Keeps food cold.|Drawer or door style|b.4,.4,.42 @bunk .3,-1,.5 0,-.2,0 white
Sleeper side window|2|vent glass|Light and air for the bed.|Seal shrinks and it leaks|b.35,.35,.01 @bunk 0,1,1 0,.75,.06 glass / b.35,.35,.01 @bunk 0,1,-1 0,.75,-.06 glass
Luggage door|2|side box|The outside storage door.|Seals and gas shocks wear out|b.5,.5,.015 @slpr .1,1,1 0,.3,0 body2 / b.5,.5,.015 @slpr .1,1,-1 0,.3,0 body2
Luggage door seal|2|weatherstrip|Keeps rain off his clothes.|Wet mattress starts here|g.5,.5,z,.012 @slpr .1,1,1 0,.3,-.012 rubber / g.5,.5,z,.012 @slpr .1,1,-1 0,.3,.012 rubber
# outside
Hood lift assist|2|spring strut cylinder|Helps lift a heavy hood.|A hood that falls is a hospital trip|c.013,.45,x @hhng -1,.8,.6 -.2,.15,0 / c.013,.45,x @hhng -1,.8,-.6 -.2,.15,0
Hood stop cable|2|limiter|Stops the hood at the right angle.|Broken, the hood hits the bumper|p.004:0,0,0>-.2,.1,0>-.4,.3,0 @hhng -1,1,.3 / p.004:0,0,0>-.2,.1,0>-.4,.3,0 @hhng -1,1,-.3
Hood seal|1|cowl gasket bulb|Rubber where the hood meets the cab.|Squeaks and heat in the cab|p.012:0,0,-.6>0,.05,-.4>0,.06,0>0,.05,.4>0,0,.6 @hoodp -1,.9,0 rubber
Hood handle|1|pull|Grab it to tip the hood.|Goes when the hood is flipped too hard|b.03,.03,.2 @grille 1,1,0 .02,.02,0 chrome2
Hood bug deflector|1|shield|Throws bugs over the glass.|Florida love bugs, twice a year|b.02,.14,1.0 @hoodp .95,1,0 0,.06,0 dark
Fender bracket|2|stay|Holds the fender.|Cracks at the bolt holes|f.08,.2,x @fend 0,.4,.2 cast / f.08,.2,x @fend 0,.4,-.2 cast
Fender liner|2|splash inner|Keeps spray off the engine.|Torn by a blown steer tire|t.6,.012,z @stire 0,0,-1 dark
Fender mud flap|2|small front|Small flap behind the steer tire.|Saves the steps and tanks|b.01,.3,.4 @fend -1,-1,.8 rubber / b.01,.3,.4 @fend -1,-1,-.8 rubber
Quarter fender|4|half full tandem|Covers the drive tires.|Stainless or poly. Bracket kits too|t.6,.02,z @tyres .5,.02,1 chrome2 / t.6,.02,z @tyres -.5,.02,1 chrome2
Bumper bolt|8|chrome button|Holds the bumper.|Polished heads match|h.01,.03,x @bumper 1,.4,.4 *y2,.1 / h.01,.03,x @bumper 1,.4,-.4 *y2,.1
License plate holder|1|swing plate|Holds the front plate.|Swing kind for low bumpers|b.008,.16,.31 @bumper 1,0,0 chrome2
Drop visor bracket|3|mount|Holds the sun visor.|Drilled ones leak|f.05,.06,x @visr 0,1,.7 chrome2 / f.05,.06,x @visr 0,1,0 chrome2 / f.05,.06,x @visr 0,1,-.7 chrome2
Step tread|4|grip pad|The rough top of the step.|Slick steps hurt people|b.6,.008,.1 @cstep 0,1,1 alu / b.6,.008,.1 @cstep 0,1,-1 alu
Cab trim panel|2|stainless rocker|Shiny strip below the door.|Sold as a set with lights|b.9,.12,.01 @cstep .1,1,1 0,.12,0 chrome2 / b.9,.12,.01 @cstep .1,1,-1 0,.12,0 chrome2
Side fairing|2|tank skirt aero|Smooths air along the side.|Aero trucks. One curb and it’s gone|b1.6,.5,.02 @slpr -.4,-1,1 0,-.3,0 body2 !w9 / b1.6,.5,.02 @slpr -.4,-1,-1 0,-.3,0 body2 !w9
Roof fairing|1|aero top wind|Pushes wind over the trailer.|Fiberglass repair or replace|b.9,.3,1.9 @bunk 0,1,0 0,1.55,0 body2 !w9
# intake
Air filter gasket|2|seal end|Seals the filter in the can.|Dust line past the seal means it wasn’t sealed|t.1,.008 @@afilt 0,1,0 rubber
Safety filter|2|inner secondary|A second small filter inside.|Change it every third time|c.06,.4 @@afilt 0,0,0 white
Air cleaner clamp|2|band lid|Holds the lid on.|Bent bands leak dust|m.19 @aclean 0,.5,1 !conv / m.19 @aclean 0,.5,-1 !conv
Air cleaner bracket|4|cowl strap|Holds the big cans to the cowl.|Worn straps scratch the chrome|f.1,.12,x @aclean 0,.5,.6 chrome2 / f.1,.12,x @aclean 0,.5,-.6 chrome2
Air cleaner screen|2|rain cap grille|The perforated piece where air goes in.|Many styles. Match the holes|d.17,.165,.14 @aclean 0,.6,1 chrome2 !conv / d.17,.165,.14 @aclean 0,.6,-1 chrome2 !conv
Dust drain valve|2|vacuator duck bill|Drops dust and water out.|Should be soft and not stuck shut|c.02,.05 @aclean 0,-1,1 rubber / c.02,.05 @aclean 0,-1,-1 rubber
Intake hose clamp|4|t-bolt|Clamps the big rubber elbows.|Any gap here eats an engine|m.066 @intp 1,.8,-.8 / m.066 @intp -1,-.5,.9
Snorkel intake door|1|inside outside valve|Picks dry air from under the hood.|Left open in summer it costs power|b.1,.1,.02 @intp 0,.6,.4 dark
# fifthx
Fifth wheel lock ring|1|rebuild spring|The spring that snaps the jaws shut.|Part of the rebuild kit|v.012,.12 @fjaw 1,0,0
Fifth wheel wear ring|1|liner|The ring that rubs the king pin.|Measure with a test pin|d.034,.026,.03 @fjaw 0,0,0 brass
Fifth wheel adjusting bolt|1|wedge|Takes up slack in the jaws.|A quarter turn, then test|h.009,.09,x @fjaw 1,0,0 .06,0,0
Fifth wheel release cable|1|air cab release|Lets you pull the pin from the cab.|Air kits are a good upgrade|p.005:0,0,0>.2,-.05,.05>.6,-.08,.02 @frel 0,0,-1 dark
Fifth wheel pivot pin|2|bracket shoe|The pin the plate rocks on.|A clunk front to back|c.022,.12,z @@fwbrk 0,.6,0
Fifth wheel bracket bushing|2|pad rubber|Quiets the pin.|Do both|d.032,.022,.08,z @@fwbrk 0,.6,0 rubber
Fifth wheel mounting bolt|12|frame angle|Bolts the slide to the frame.|Grade 8. Look for shiny rings|h.011,.05,z @@fslid 0,0,1 *x6,.13
Slide air cylinder|1|release|Pulls the pins so it can slide.|Won’t slide? Rock the truck first|c.035,.2,z @fslid 0,0,0 .15,0,0 alu
Slide rack|2|rail teeth|The toothed rails.|Grease and rust fight here|w.012,.8,x @@fslid 0,1,0 cast
Plastic lube plate|1|greaseless slip|A slick plate instead of grease.|Clean fifth wheel, clean pants|d.35,.3,.006 @fplt 0,1,0 white
Fifth wheel grease|1|lube packets|Keeps the plate slick.|Hard steering with a load means dry|c.05,.18 @fplt 1,1,.6 .1,.08,0 red
King pin test gauge|1|lock tester|Checks the jaws without a trailer.|Every shop should own one|c.025,.14 @fplt 0,1,0 -.1,.1,0
# framex
Frame liner|2|insert double|A second rail inside the first.|Rust swells between them|b2.2,.24,.01 @frmrail -.3,0,.82 dark / b2.2,.24,.01 @frmrail -.3,0,-.82 dark
Gusset plate|6|crossmember corner|Stiffens the corners.|Cracks start at the bolt holes|b.16,.006,.14 @xmem .9,1,.7 / b.16,.006,.14 @xmem .3,1,.7 / b.16,.006,.14 @xmem -.3,1,.7 / b.16,.006,.14 @xmem .9,1,-.7 / b.16,.006,.14 @xmem .3,1,-.7 / b.16,.006,.14 @xmem -.3,1,-.7
Flange lock nut|1|grade c frame|Nut for frame bolts.|New every time|n.012,z @@fbolt 0,0,-1
Hardened washer|1|grade 8 flat|Goes under frame bolts.|Soft washers let bolts loosen|d.018,.0115,.003,z @@fbolt 0,0,-.4
Mud flap weight|2|bottom bar chrome|Keeps the flap from sailing.|Pair with new flaps|b.012,.05,.6 @mudflap -.6,-.9,.9 chrome2 / b.012,.05,.6 @mudflap -.6,-.9,-.9 chrome2
Mud flap bolt kit|2|plate|Holds the flap on its hanger.|Spring washers let it break free|h.006,.04,x @mudflap 0,.9,.9 *z4,.12 / h.006,.04,x @mudflap 0,.9,-.9 *z4,.12
Pintle hook|1|tow trailer hitch|Hooks a tag trailer.|Vocational trucks. Ask capacity|b.12,.18,.1 @lbar -1,0,0 -.06,-.05,0 cast
Frame paint, chassis black|1|rust|Slows the rust.|Sell with any frame job|c.035,.2 @xmem .3,1,.2 0,.1,0 dark
Headache rack|1|cab guard|Stops cargo from hitting the cab.|Flatbeds. Lights and chain hangers sell too|b.05,1.2,1.7 @dplat -.2,1,0 0,.6,0 alu
Tool box|1|deck step box|Holds chains and straps.|Aluminum. Ask for width of frame|b.5,.4,.5 @frmrail -.1,0,-1 0,-.05,-.3 chrome2
Wet kit|1|hydraulic pto pump dump|Pump and tank that lift a dump trailer.|Starts with the PTO|b.12,.14,.14 @pto 0,0,1 0,0,.08 red
# cabmnt
Cab mount, front|2|bushing isolator|Rubber the front of the cab sits on.|A clunk when you hit the brakes|d.05,.015,.05 @frmrail .47,1,.9 0,.06,0 rubber / d.05,.015,.05 @frmrail .47,1,-.9 0,.06,0 rubber
Cab mount bolt|2|long|Goes through the mount.|Rusts into the sleeve|h.013,.16 @frmrail .47,1,.9 0,.08,0 / h.013,.16 @frmrail .47,1,-.9 0,.08,0
Cab leveling valve|1|suspension height|Keeps the cab at the right height.|Cab sits low or bounces hard|b.05,.06,.05 @cbag .6,.2,0 brass
Cab shock|2|damper|Calms the back of the cab.|Oil on it means it’s done|c.018,.28 @@cbag 1,.5,0 .05,.05,0 dark
Cab panhard rod|1|lateral link|Stops the cab from swaying sideways.|Worn bushings feel like steering trouble|c.016,.6,z @cbag 1,0,0 .06,0,0
Sleeper boot|1|rubber accordion|Joins the cab to the sleeper.|Leaks and dust. A long but simple job|g1.0,1.1,x,.03 @bunk 1,1,0 .08,.2,0 rubber
Hood pivot bolt|2|hinge pin|The bolts the hood tips on.|Grease them once a year|h.012,.12,z @@hhng .6,0,0
Hood locating pad|2|guide rubber|Centers the hood when it shuts.|Worn pads let it rub the cab|b.06,.05,.03 @hlatch -1,1,.9 rubber / b.06,.05,.03 @hlatch -1,1,-.9 rubber`;
