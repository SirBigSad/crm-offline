// The small parts of the truck, front half: cooling, brakes, air, wheels, steering, suspension. Same layout as more1.js.
const MORE2 = `
# rad
Radiator side tank|2|header end|The tanks at each side that feed the tubes.|Cracks start at the corners|b.05,.75,.05 @radiator 0,0,1 dark / b.05,.75,.05 @radiator 0,0,-1 dark
Radiator core|1|tubes fins|The tubes and fins where the heat leaves.|Bent fins can be combed. Rotten fins fall out when washed|b.02,.68,.012 @radiator 0,0,0 *z20,.036 brass
Radiator drain valve|1|petcock|Drains the coolant.|Plastic ones snap. Carry a few|e.01 @radiator 0,-1,.8 0,-.01,0 brass
Radiator support rod|2|strut stay|Braces the top of the radiator to the cab.|Loose ones let it rock and rub hoses|p.009:0,0,0>-.5,.05,0>-1,.12,0 @radiator -1,1,.7 / p.009:0,0,0>-.5,.05,0>-1,.12,0 @radiator -1,1,-.7
Radiator mount bolt|2|stud nut|Holds the radiator down on its rubber.|Tight enough to squeeze the rubber, not flatten it|h.01,.09 @@rmnt 0,1,0
Radiator air seal|2|baffle foam|Keeps air from sneaking around the radiator.|Missing seals make it run warm on hills|b.02,.7,.03 @radiator 1,0,1 rubber / b.02,.7,.03 @radiator 1,0,-1 rubber
Air cooler side tank|2|cac end|The cast ends of the charge air cooler.|Cracks along the weld leak boost|b.05,.6,.06 @cac 0,0,1 alu / b.05,.6,.06 @cac 0,0,-1 alu
Air cooler mount|4|bushing|Rubber mounts for the air cooler.|Worn ones let it saw through the radiator|d.018,.008,.03,x @cac 1,0,0 *q.3,.42,x rubber
Charge air clamp|8|t-bolt spring|Clamps the boost boots.|Spring T-bolt clamps keep tension when hot|m.05,x @cacp .75,.7,.7 / m.05,x @cacp .75,.7,-.7 / m.05,x @cacp -.9,.4,.6 / m.05,x @cacp -.9,.4,-.6
Condenser fan|1|electric a/c|Pulls air through the condenser when parked, on some trucks.|Cold on the road, warm at idle? Look here|t.13,.012,x @condz 1,0,0 .02,0,0 dark / b.01,.22,.03 @condz 1,0,0 .02,0,0 dark / b.01,.03,.22 @condz 1,0,0 .02,0,0 dark
Transmission cooler lines at radiator|2|oil hose|Carry transmission oil to its cooler up front, on some trucks.|A leak here is sprayed all over the belly|p.01:0,0,0>-.3,-.05,0>-.9,-.15,0 @radiator -1,-.9,.5 rubber / p.01:0,0,0>-.3,-.05,0>-.9,-.15,0 @radiator -1,-.9,.42 rubber
# fanx
Fan clutch lining|1|friction disc|The disc that grabs to turn the fan.|Glazed or oily, the fan slips and the engine runs hot|d.075,.045,.01,x @fanclutch .3,0,0 lining
Fan clutch air seal|1|cartridge o-ring|Holds air inside the hub.|A hiss at the hub is this seal|t.035,.004,x @fanclutch 0,0,0 red
Fan clutch bearing|2|hub|Lets the fan spin free.|Rough or loose means rebuild before it leaves the truck|d.04,.022,.02,x @fanclutch .5,0,0 / d.04,.022,.02,x @fanclutch -.5,0,0
Fan bolt|8|stud nut|Holds the fan to the clutch.|New lock nuts every time|h.007,.035,x @fan 1,0,0 *o8,.07,x
Fan spacer|1|hub adapter|Sets how far the fan sits into the shroud.|Half in, half out is the rule of thumb|d.06,.03,.04,x @fan -1,0,0 alu
Fan air fitting|1|swivel|Where air goes into the hub.|A dry swivel leaks first|e.007,x @fanclutch 1,0,0 brass
Shroud seal strip|1|rubber lip|Closes the gap between shroud and radiator.|A cheap fix for running warm|t.37,.008,x @shrd 1,0,0 rubber
Shroud bolt and clip|8|j-nut|Holds the shroud.|A loose shroud gets hit by the fan|h.006,.03,x @shrd .9,0,0 *q.42,.4,x / h.006,.03,x @shrd .9,0,0 *q.42,.12,x
Fan temperature switch|1|thermal|Tells the fan when to come on, on older trucks.|Bypass it for a second to test the fan|k.018 @sthou 0,0,1
A/C fan pressure switch|1|high side binary|Brings the fan on when the A/C needs air.|Fan always on? Try unplugging this|k.016 @condz -1,.8,.7
Fan solenoid pigtail|1|plug|The plug on the fan valve.|Corrodes from road spray|k.014 @fsol 0,1,0
# hosex
Surge tank mounting strap|2|bracket|Holds the surge tank.|Rubbing straps wear through plastic|b.2,.012,.02 @surge 0,.4,1 / b.2,.012,.02 @surge 0,-.4,1
Surge tank sight glass|1|level window|Shows the coolant level.|Stained ones look full when they are not|c.016,.01,z @surge .3,0,1 glass
Surge tank overflow hose|1|vent|Where coolant goes when pressure is too high.|Wet all the time? Test the cap first|p.007:0,0,0>-.04,-.1,.02>-.05,-.4,.02 @surge -1,.8,0 rubber
Low coolant probe seal|1|o-ring|Seals the level sensor.|Any drip here gives false alarms|t.012,.003,z @clvl 0,0,1 red
Fill line, surge tank to pump|1|make up shunt hose|Feeds the water pump from the tank.|Kinked, the pump sucks air and wears out|p.019:0,0,0>.2,-.12,-.05>.7,-.3,-.1>1.1,-.35,-.15 @surge .6,-1,0 rubber
Silicone hose elbow|2|90 degree hump|A bent hose that takes heat better than rubber.|Needs lined clamps|p.024:0,0,0>.05,-.01,0>.06,-.07,0 @hoses 1,1,0 blue / p.024:0,0,0>.05,.01,0>.06,.07,0 @hoses 1,-1,0 blue
Hose support bracket|2|standoff|Holds the long hoses off the engine.|Look for shiny rub spots|f.05,.07,x @hoses 0,.2,.5 / f.05,.07,x @hoses .3,-.6,-.5
Coolant pipe, steel|1|tube|A steel pipe in the long run of hose.|Rust under the clamp is the usual leak|c.024,.3,x @hoses .1,-.9,0
Pressure cap seal|1|gasket|The rubber in the cap.|Hard rubber means a new cap|t.03,.004 @cap 0,-1,0 rubber
Coolant recovery drain|1|block radiator drain hose|A short hose that lets you save old coolant.|Coolant must never go down a drain|p.008:0,0,0>0,-.08,.03 @radiator 0,-1,.8 rubber
Coolant test strips and SCA|1|additive nitrite|Checks if the coolant still protects the liners.|A steady seller next to coolant filters|c.015,.09 @surge 1,.5,.4 .05,0,0 blue
# ac
A/C O-ring kit|1|green seal|Seals every A/C joint.|Green ones, oiled, every time|t.012,.0025,x @txv 1,.4,0 *z2,.02 line / t.012,.0025 @dryr 0,1,0 line
A/C service port|2|schrader high low|Where the gauges hook up.|Caps matter. They are the second seal|e.008 @acl .4,1,.3 blue / e.008 @acl .7,.8,-.2 red
A/C low pressure switch|1|cycling|Shuts the compressor off when gas is low.|It’s doing its job. Find the leak|k.015 @dryr 0,1,0
A/C high pressure switch|1|cutout|Shuts it off before something bursts.|Trips when the condenser is plugged|k.015 @acl .9,.2,-.6
A/C suction hose|1|low side big|The big cold hose back to the compressor.|Should sweat. If not, low charge|p.014:0,0,0>-.3,.12,.1>-.9,.2,.4 @accomp 0,1,0 rubber
A/C discharge hose|1|high side|The small hot hose to the condenser.|Oily dirt on it marks a leak|p.009:0,0,0>.2,.08,.1>.5,.1,.2 @accomp .4,1,0 rubber
Condenser mount bolt|4|clip|Holds the condenser.|Keep the rubber washers|h.005,.03,x @condz 1,0,0 *q.24,.35,x
Expansion valve bolt|2|screw|Holds the block valve.|Long thin ones. They strip|h.004,.05,x @txv 1,0,0 *z2,.015
Drier bracket|1|clamp|Holds the drier.|A rusty one takes the drier with it|m.039,y @dryr 0,.3,0
Compressor oil|1|pag|Oil that travels with the gas.|Match the type to the refrigerant|c.02,.09 @accomp -1,-1,0 -.05,0,0 blue
# heat
HVAC box|1|case plenum housing|The plastic box that holds the cores, fan and doors.|A broken door inside feels like bad controls|b.3,.34,.62 @evap -.2,0,-.3 dark
Blend door actuator|1|temperature motor|Moves the door that mixes hot and cold.|Clicking behind the dash is this|b.06,.04,.05 @evap -.6,1,-.5 dark
Mode door actuator|1|vent defrost motor|Sends air to the windshield, face or feet.|Stuck on defrost is the safe failure|b.06,.04,.05 @htcore -.8,-1,-.4 dark
Heater control panel|1|climate switch knobs|The knobs the driver turns.|Dead lights in it can be bulbs only|b.02,.1,.2 @gaug -.7,-.5,1 0,-.06,.2 dark
Heater control valve|1|water|Meters hot coolant to the cab.|Heat all summer means it’s stuck open|e.016 @htcore 1,.5,.4 brass
Heater core seal|1|foam gasket|Stops air leaking around the core.|Weak heat after a core job|g.26,.32,x,.01 @htcore 0,0,0 rubber
Evaporator drain hose|1|condensate|Drips water outside.|Wet passenger floor? Clear this first|p.01:0,0,0>.06,-.1,0>.08,-.35,.02 @evap 0,-1,0 rubber
Evaporator temperature probe|1|freeze thermostat|Keeps the core from icing up.|Cold for an hour and then nothing? Suspect ice|k.012 @evap -1,.4,.4
Defrost duct|1|vent hose|Carries air to the windshield.|Gets left loose after dash work|p.04:0,0,0>.06,.15,-.2>.08,.3,-.5 @evap 0,1,0 dark
Dash air vent|4|louver outlet|The vent you point at your face.|Broken fins are a quick easy sale|b.02,.06,.09 @gaug -.9,.6,1 0,0,.06 dark / b.02,.06,.09 @gaug -.9,.6,-1 0,0,-.06 dark / b.02,.06,.09 @gaug -.9,.3,1 0,0,.5 dark / b.02,.06,.09 @gaug -.9,.3,1 0,0,.75 dark
Sleeper heater and A/C unit|1|bunk hvac|A second unit for the bed.|Has its own filter and blower. Nobody checks them|b.34,.3,.4 @bunk -.2,-1,.6 0,-.2,0 dark
Cab filter door|1|access panel|The door over the cab filter.|Often lost, which lets dust around|b.01,.24,.32 @cabf 1,0,0 .01,0,0 dark
Blower wheel|1|squirrel cage|The round fan in the blower.|Leaves in it make a flutter|w.07,.07,z @blow 0,0,.4 dark
# rbrake
Brake lining block|8|friction pad|The part of the shoe that rubs the drum.|Riveted or bonded. Watch the rating letters|b.1,.03,.16 @@shoes .3,.93,0 lining / b.1,.03,.16 @@shoes -.3,.93,0 lining
Lining rivet|1|brass|Holds the lining to the shoe.|Shiny rivet tracks in the drum mean the shoes went too far|c.005,.02 @@shoes .3,.98,0 *z4,.035 brass
Anchor pin|4|shoe pin|The pin the shoes pivot on.|Grooved pins make shoes hang up|c.016,.17,z @@spidr .9,0,.3
Anchor pin bushing|4|sleeve|The sleeve that pin sits in.|Comes in the better hardware kits|d.022,.016,.03,z @@spidr .9,0,.3 brass
Shoe return spring|4|big pull back|Pulls the shoes off the drum.|A weak one drags and makes heat|v.012,.16 @@bhw 0,0,0 red
Shoe retainer spring|8|small keeper|Keeps the shoes sitting on their pins.|Broken ones end up in the drum|v.007,.05 @@bhw .9,0,0 brass
Cam roller pin|4|retainer clip|Holds the roller to the shoe.|Flat spots on a roller tell you the clip failed|c.008,.05,z @@roll 0,.6,0
S-cam snap ring|4|retaining c-clip washer|Keeps the S-cam from sliding out.|Comes with shim washers that set the play|t.021,.003,z @@scamt 0,0,-.8 / t.021,.003,z @@scamt 0,0,.7
S-cam seal|8|grease|Keeps grease in the cam bushing and off the lining.|Lips face the slack so extra grease goes out there|t.022,.004,z @@bush 0,0,.9 red
S-cam support bracket|4|camshaft tube|Holds the inner end of the S-cam.|A cracked one lets the cam wobble|b.05,.09,.02 @@slack 0,0,1 0,0,.04 cast
Grease fitting, brake|8|zerk|Where grease goes in.|If it won’t take grease, change it. Don’t skip it|e.004 @@bush 0,1,0 brass / e.004,z @@slack 0,-.6,1 brass
Drum screw|1|retaining bolt|Holds the drum still while wheels go on.|Rusted ones get cut off|h.006,.02,z @@drum .55,0,.95
Dust shield bolt|4|cap screw|Holds the dust shield.|Snugs up the tin so it doesn’t sing|h.005,.02,z @@dshld .4,.4,1 *x2,.05
Wear indicator|4|lining gauge|Shows shoe wear without pulling the wheel.|A tag on the cam that points to a mark|b.06,.012,.004 @@scamt 0,.5,-.9 red
Brake cleaner|1|spray|Washes off dust and oil.|One can per wheel. Never blow dust with air|c.033,.2 @drum .95,-.9,1 .1,0,.1 red
Chamber mounting nut|8|stud washer|Bolts the chamber to its bracket.|Always new nuts|n.012,x @@springbrake 1,.4,0 / n.012,x @@springbrake 1,-.4,0
Chamber clamp band|4|ring service side|Holds the two halves of the service side together.|Only the service side may be opened. Never the spring side|m.082,x @@springbrake .35,0,0
Chamber diaphragm|4|rubber type 30|The rubber cup the air pushes on.|A leak only when the pedal is down|d.075,.01,.008,x @@springbrake .35,0,0 rubber
Release bolt|4|caging t-bolt tool|Winds the big spring back so the truck can roll.|Must be used before anyone unbolts the can|c.007,.15,x @@springbrake -.6,.75,.3
Chamber dust plug|4|breather cap|Covers the hole for the release bolt.|If it’s missing, water rusts the spring|c.018,.008,x @@springbrake -1,0,0 rubber
Slack adjuster clevis pin|8|cotter|Joins the push rod to the slack.|Worn ones make an automatic slack over-adjust|c.007,.05,z @@clevis 0,0,0
Slack adjuster anchor bracket|4|control arm|Holds the fixed arm on some automatic slacks.|Bent or loose, and the slack can’t adjust|f.05,.08,z @@slack .6,.2,-1
# fbrake
Front chamber clamp|2|band|Holds the front can together.|Two bolts. Easy diaphragm job|m.072,x @@chamber .3,0,0
Front chamber diaphragm|2|rubber type 24|The rubber cup in the front can.|Match the type number|d.066,.01,.008,x @@chamber .3,0,0 rubber
Front brake hardware kit|2|springs rollers|Springs and rollers for the steer brakes.|Different from the rear kit|v.01,.14 @@fshoe -.6,0,.2 red / v.01,.14 @@fshoe -.6,0,-.2 red
Front brake hose|2|flex steer|Bends with the steering.|Turn the wheels both ways and look for rubbing|p.01:0,0,0>-.1,.05,-.06>-.15,.25,-.2 @@chamber -.6,1,0 rubber
Front brake spider|2|bracket|Carries the front brake parts.|Cracks after a drum seizes|d.1,.07,.02,z @@fdrm 0,0,-.9 cast
Front S-cam bushing kit|2|seals|Holds the front S-cam.|Steers sit in the most spray|d.026,.019,.03,z @@fslk 0,-.4,1 brass
Front dust shield|2|backing plate|Keeps water out of the front brake.|Left off for cooling, then the shoes rust|d.2,.11,.003,z @@fdrm 0,0,-1 dark
Front clevis kit|2|yoke pin|Joins the front can to its slack.|Check the angle. Close to square at full push|b.04,.03,.04 @@fslk 0,1,0 cast
Front lining block|4|friction|The front lining.|Steers often use a different grade|b.09,.02,.1 @@fshoe 0,.93,0 lining / b.09,.02,.1 @@fshoe 0,-.93,0 lining
Air disc brake caliper|2|adb conversion|The other kind of brake: a caliper squeezing a rotor.|If you see a rotor, none of the drum parts fit|b.14,.12,.12 @@fdrm .7,.6,-.6 cast
Brake rotor, air disc|2|disc|The disc a caliper squeezes.|Measure thickness and heat cracks|d.2,.1,.04,z @@fdrm 0,0,-.5 cast
Brake pads, air disc|2|friction set|Pads for air disc brakes.|Sold as an axle set, with the clips|b.12,.08,.022 @@fdrm .6,.6,-.35 lining / b.12,.08,.022 @@fdrm .6,.6,-.75 lining
# absx
ABS sensor bushing|4|friction clip sleeve|A springy sleeve that holds the sensor.|Push the sensor in until it touches. The wheel sets the gap|d.011,.009,.03,z @@abss 0,-.6,1 brass
ABS sensor extension cable|4|wire|Goes from the sensor to the frame.|Most ABS lights are wires, not sensors|p.004:0,0,0>-.05,.12,-.1>-.02,.3,-.2 @@abss 0,.8,-1 dark
ABS valve cable|2|modulator wire|Power to the ABS valve.|Clean the plug before you sell a valve|p.005:0,0,0>.1,.05,0>.3,.08,0 @@absv 1,1,0 dark
ABS module plug|2|connector 18 pin|The plugs on the ABS computer.|Water runs down the harness into them|b.04,.03,.02 @absc .5,-.6,-1 dark / b.04,.03,.02 @absc -.5,-.6,-1 dark
Traction control valve|1|atc|Taps one brake when a wheel spins.|Light on in mud is normal|c.03,.06 @absv 0,1,.3 dark
ABS warning lamp|1|light bulb|The dash light.|Should come on and go out at start. If it never lights, look at the bulb|c.006,.004,x @gaug -1,-.5,.3 amber
Trailer ABS lamp|1|plc|Dash light for the trailer’s ABS.|The signal rides on the power wire|c.006,.004,x @gaug -1,-.5,.15 amber
ABS exhaust port shield|2|diaphragm|Keeps dirt out of the valve.|A valve that hisses may just have dirt here|c.025,.01 @@absv 0,-1,0 rubber
Yaw and steering angle sensor|1|stability esc|Helps the truck stop a rollover, on newer trucks.|Needs calibrating after steering work|b.05,.03,.05 @xmem .1,.8,0 dark
Air pressure transducer|2|brake demand sensor|Tells the computer how hard you’re braking.|Two look the same with different ranges|k.016 @relay 1,.6,0 / k.016 @relay -1,.6,0
# supply
Dryer mounting bolt|3|bracket|Holds the dryer.|Heavy and high up, so check it at service|h.009,.05,z @dryer 0,.5,-1 *x3,.05
Dryer cartridge O-ring|2|seal kit|Seals the cartridge.|In the box. Grease it lightly|t.062,.004 @dcart 0,-1,0 rubber
Dryer head|1|end cover body|The metal base of the dryer.|Corroded sealing faces need a whole dryer|c.075,.04 @dcart 0,-1,0 0,-.02,0 alu
Dryer check valve|1|outlet|Stops tank air running back out the dryer.|A dryer that keeps leaking after it sneezes|c.012,.04,x @dryer 1,0,0 brass
Dryer safety valve|1|relief 150|Pops if pressure gets too high.|If it pops, the governor isn’t stopping the compressor|e.009,x @dryer -1,-.3,0 brass
Purge exhaust boot|1|muffler silencer|Points the dryer’s blast down.|Keeps oil spray off the frame|d.024,.018,.06 @purge 0,-1,0 0,-.03,0 rubber
Dryer heater plug|1|wire|Power for the little heater.|Matters when he runs north|k.014 @dheat 1,0,0
Coalescing oil filter|1|puraguard|Catches oil mist before the beads.|Offer it if the old cartridge was oily|c.045,.03 @dcart 0,-.8,0 white
Tank strap|6|band mount|Holds an air tank.|Rust hides under them|t.125,.006,x @tanks .6,0,0 / t.125,.006,x @tanks 0,0,0 / t.125,.006,x @tanks -.6,0,0
Tank strap bolt|6|t-bolt|Tightens the strap.|Soak them the day before|h.007,.05 @tanks .6,1,0 / h.007,.05 @tanks 0,1,0 / h.007,.05 @tanks -.6,1,0
Drain valve pull cord|3|lanyard cable|Lets the driver drain the tanks from the side.|Pull it every day|p.0025:0,0,0>.02,-.03,.1>.03,-.02,.35 @@drain 0,0,0
Automatic drain valve|1|spitter|Drains water by itself.|Leaking all the time means dirt in the seat|c.028,.06 @drain 0,-1,0 dark
Air tank plug|3|pipe|Closes extra holes in the tank.|Sealant on the threads, not over the end|h.012,.015,x @tanks 1,.4,0 brass
Low air pressure switch|2|buzzer sender 60|Turns on the warning at about 60 psi.|Buzzer won’t stop with full air? Try this|k.015 @tanks .9,.7,.3 / k.015 @foot .8,.2,.6
Check valve, inline|2|one way|Lets air go one way only.|If both gauges drop together, one is stuck|c.013,.05,x @chk 1,0,0 .04,0,0 brass
# control
Foot valve pedal|1|treadle plate|What your foot pushes.|The plunger under it wants a drop of oil|b.12,.012,.09 @foot 0,1,0 .03,.03,0 dark
Foot valve plunger|1|pin boot|Carries the push from the pedal to the valve.|Dry ones stick and drag the brakes|c.012,.05 @foot 0,1,0
Foot valve gasket|1|seal|Seals it to the floor.|Water on the driver’s floor|g.12,.1,y,.004 @foot 0,.3,0 rubber
Foot valve exhaust shield|1|diaphragm|The rubber flap where used air goes out.|Steady leak with the pedal up points here or back-feeding|c.026,.008 @foot 0,-1,0 rubber
Relay valve bracket|1|mount|Holds the relay valve on a crossmember.|Keep the exhaust pointing down|f.1,.08,x @relay 0,.8,0
Relay valve exhaust kit|1|diaphragm repair|The rubber in the relay exhaust.|Cheap rebuild when the seat is good|c.028,.01 @relay 0,-1,0 rubber
Parking brake knob, yellow|1|button|Sets the truck’s parking brakes.|Yellow diamond is the truck|b.03,.045,.045 @dashv -1,0,-.6 -.02,0,0 amber
Trailer supply knob, red|1|octagon button|Sends air to the trailer.|Red eight-sided is the trailer|c.024,.03,x @dashv -1,0,.6 -.02,0,0 red
Dash valve nut|2|bezel|Holds the push-pull valve in the dash.|A big thin wrench job|n.018,x @dashv -.8,0,.6 / n.018,x @dashv -.8,0,-.6
Hand valve handle|1|trolley spike|The lever for the trailer brakes only.|Never used for parking|c.008,.1 @hndv -.5,.8,0 dark
Double check valve|1|shuttle|Picks whichever air is higher.|A stuck one can hold the brakes on|b.06,.025,.025 @relay -.6,1.4,0 brass
Air gauge|2|primary secondary psi|Shows air in both tanks.|Compare the two. They should move together|c.024,.012,x @gaug -1,-.2,.7 white / c.024,.012,x @gaug -1,-.2,-.7 white
Brake application gauge|1|psi|Shows how hard you’re braking.|Helps a new driver learn hills|c.02,.012,x @gaug -1,.7,0 white
Inversion valve|1|spring brake modulating|Lets the spring brakes help stop when one tank is lost.|Test: drain the rear tank and step on it|b.06,.08,.06 @spv 0,-1,0 0,-.05,0 alu
Differential lock air valve|1|interaxle solenoid|Sends air to lock the power divider.|Only for slippery, slow going|k.022 @fusep -1,-.7,.4
# trailer
Glad hand bracket|1|dummy holder|Holds the hands when no trailer is on.|Keeps dirt and wasps out of the lines|b.04,.06,.2 @gladhand 0,-1,0 0,-.04,0
Glad hand mount bolt|2|bulkhead|Goes through the back of the cab.|Leaks behind it get blamed on the seal|h.01,.06,x @@ghnd -1,0,0
Glad hand dust cover|2|flap|Swings over the open hand.|A cheap sale to yard trucks|c.03,.008,z @@ghnd 0,.8,.6 rubber
Glad hand lock|1|anti theft|Stops someone from hooking up and leaving.|For trailers left overnight|b.05,.07,.04 @ghnd 0,0,1 amber
Air line spring guard|4|strain relief|Spring at the hose end that stops kinks.|If it’s stretched, the hose is next|v.012,.07 @coil .8,.6,1 / v.012,.07 @coil .8,.6,-1 / v.012,.07 @coil -.9,-.8,1 / v.012,.07 @coil -.9,-.8,-1
Air line hanger|1|tender spring pogo|Holds lines up off the deck.|Dragging lines are a ticket|v.018,.25 @coil 0,1,0 0,.12,0
Straight rubber air line|2|12 foot red blue|A plain hose instead of a coil.|Red is supply, blue is service|p.01:0,0,0>-.1,-.12,0>-.3,-.2,0>-.5,-.05,0 @ghnd -1,0,.7 red / p.01:0,0,0>-.1,-.12,0>-.3,-.2,0>-.5,-.05,0 @ghnd -1,0,-.7 blue
Trailer plug, 7-way|2|nite pigtail connector|The plug at each end of the cord.|Green pins make dim trailer lights|c.024,.07,x @abscord 0,.95,0 -.03,0,0 dark / c.024,.07,x @abscord 0,-.95,0 -.03,0,0 dark
Socket boot|1|gasket cover|Keeps water out behind the socket.|Pack it with grease|c.04,.03,x @recp .8,0,0 rubber
Three-in-one kit|1|wrapped assembly|Both air lines and the cord in one wrap.|Neater, and one sale instead of three|c.024,.4,x @coil 0,-1,0 0,-.04,0 dark
Cord holder clip|2|keeper|Keeps the plug in place on the cab.|A swinging plug scratches chrome|m.02,x @recp -1,0,0
# alines
Air tubing, 1/2 inch|1|nylon dot supply|The main plastic air line.|Sold by the foot. Cut square|p.0065:0,0,0>.6,.03,0>1.4,.02,.02>2.2,.05,.05 @tanks .5,1,-.3 blue
Air tubing, 3/8 inch|1|nylon dot brake|Feeds valves and chambers.|Color tells you what it does|p.005:0,0,0>.6,.03,0>1.4,.02,0 @tanks .4,1,-.1 red
Air tubing, 1/4 inch|1|nylon dot signal|Small lines for signals and accessories.|Kinks easily. Don’t bend it tight|p.0035:0,0,0>.6,.04,0>1.6,.02,0 @tanks .4,1,.1 white
Push-to-connect fitting|10|ptc dot straight|Push the tube in and it holds.|Push, then tug|e.007 @tanks 0,1,-.2 *x6,.09 white / e.007 @relay 0,1,0 *x3,.03 white
Push-to-connect elbow|8|ptc 90|Turns a corner without kinking.|Never use non-DOT ones on brakes|e.007,x @relay 1,.4,0 *z2,.04 white / e.007,x @relay -1,.4,0 *z2,.04 white / e.007,z @spv 0,0,1 *x2,.04 white
Push-to-connect tee|4|ptc union|Splits one line into two.|Handy for adding a horn or seat|e.007 @spv .8,1,0 white / c.007,.05,x @spv .8,1,0 0,.02,0 white
Compression fitting|6|brass dot nut sleeve|The older kind with a nut and a ring.|Needs the brass insert inside the tube|e.008,x @tanks 1,-.3,.4 brass / e.008,x @tanks 1,-.3,-.4 brass / e.008,x @tanks -1,.2,0 brass
Brass pipe elbow|6|npt street|Screws into valves and tanks.|Tapered threads seal, with a little sealant|e.01,x @tanks -1,.6,.3 brass / e.01,z @foot 0,-.4,1 brass / e.01,z @foot 0,-.4,-1 brass
Air hose, rubber to chamber|4|jounce flex|The flexing hose from the frame to each can.|Rub marks and cracks. Sold by length and ends|p.01:0,0,0>.05,.12,-.05>.12,.2,-.15 @@springbrake 0,1,0 rubber
Bulkhead fitting|4|firewall|Carries air through the cab wall.|A hiss under the dash is often here|h.012,.05,x @foot 1,.5,0 *z4,.05 brass
Manifold block, air|1|junction|One block that feeds many lines.|Label the lines before pulling it|b.14,.03,.05 @foot 1.6,-.5,2 alu
Line strap|12|p-clamp frame|Holds lines to the frame.|A rubbed line is a roadside stop|m.012,x @lines *x12,.2
Spiral wrap|1|chafe guard|Plastic wound around lines to save them.|Sold by the foot. Always worth offering|v.014,.4 @coil -1,-.9,0 dark
Pressure protection valve|1|accessory|Shuts off accessories if air gets low, so brakes keep theirs.|Air seat dead but brakes fine? Look here|b.04,.05,.04 @tanks 1,.8,0 .04,.03,0 brass
Air pressure regulator|1|reducer|Lowers air for a seat or fifth wheel.|Has an adjusting screw on top|c.024,.07 @tanks -1,.8,0 -.04,.03,0 alu
Thread sealant|1|pipe dope teflon|Seals tapered pipe threads.|Paste, not tape. Bits of tape jam valves|c.013,.08 @tanks -1,1,1 0,.05,0 white
# wtire
Valve cap|10|stem|Keeps dirt out of the valve.|Metal ones with a seal hold air too|c.006,.012,z @@vstem 0,.7,1
Valve core|10|schrader|The little valve inside the stem.|A slow leak for the price of a coffee|c.003,.02,z @@vstem 0,.3,.5 brass
Valve extension|4|inner dual|Lets you reach the inside dual.|Often the leak, not the tire|p.0045:0,0,0>.01,0,.05>.02,0,.12 @@vstem 0,1,1
Wheel weight|10|balance lead|Balances the tire.|Shaking at 60? Look for a clean spot where one fell off|b.03,.012,.012 @@rims .2,.8,.8 *x2,.05
Balancing beads|1|centramatic ring|Rings or beads that balance as you roll.|Popular on steers|t.2,.008,z @stire 0,0,0 alu
Inner dual spacer ring|4|wheel guard gasket|A thin plastic sheet between wheel and drum.|Saves aluminum wheels from sticking|t.14,.002,z @@rims 0,0,0 white
Lug nut cover|40|chrome thread on|Shiny cover for each nut.|Sold in sets of 10. Pure looks|c.023,.05,z @@nutx 0,0,1 0,0,.02 chrome2
Loose wheel nut indicator|40|yellow pointer|Plastic arrows that show if a nut turned.|A cheap way to catch a loose wheel|b.05,.02,.004 @@nutx .3,0,.6 amber
Hub cover|6|baby moon axle cover|Chrome cover for the hub or axle end.|Front and rear are different|c.1,.05,z @@hubb 0,0,1 0,0,.02 chrome2
Spare wheel carrier|1|tire rack|Carries a spare under the frame.|Seized winches are common|b.5,.02,.5 @xmem -.4,-1,0 0,-.05,0
Mud and snow chains|1|tire chain set|For snow states that require them.|Know the tire size|t.5,.012,z @tyres 1,0,1
Tire pressure sensor|10|tpms|Reads tire pressure while driving.|Screws on in place of the cap|c.012,.02,z @@vstem 0,.7,1 0,0,.02 dark
# hubx
Spindle nut lock washer|6|tab keyed|Keeps the nut from backing off.|Bend the tab or line up the pin every time|d.05,.034,.003,z @@snut 0,0,.4
Spindle nut, one-piece|6|pro-torq unitized|A one-piece nut with a snap keeper.|Has its own torque steps in the box|n.05,z @@snut 0,0,0 brass
Hub cap window|2|sight glass|See the oil without tools.|Milky oil means water got in|c.044,.006,z @hcap 0,0,1 glass
Hub cap vent plug|2|red rubber|Fills the hub with oil and lets it breathe.|Missing plug, empty hub|c.012,.012,z @@hcap 0,0,1 red
Hub cap bolt|12|cap screw|Holds the hub cap.|Snug evenly so it doesn’t weep|h.005,.025,z @@hcap 0,0,.2 *o6,.062,z
Axle flange stud|32|drive nut|Holds the axle shaft to the hub.|Use tapered dowels where they came out|h.008,.05,z @@axsh 0,0,1 *o8,.07,z
Axle flange cone|32|tapered dowel split|Centers the shaft on the studs.|Whack the flange and they pop out|c.011,.012,z @@axsh 0,0,1 0,0,.01 *o8,.07,z brass
Bearing cup, inner|6|race|The outer half of the inner bearing.|Turned a bit in the hub? The hub is done|d.075,.062,.03,z @@brgi 0,0,0 alu
Seal wear ring|6|sleeve axle ring|A sleeve the seal rides on.|Comes with two-piece seals|d.055,.05,.03,z @@wseal 0,0,-.5
Wheel bearing grease|1|hub oil gear|Fills the hub.|Oil or grease, never both|c.04,.15 @hubb 1,-1,1 .2,0,.1 red
Hub, preset|1|preadjusted|A hub that comes built with bearings and seal.|One box instead of six parts|d.17,.05,.02,z @@hubb 0,0,.55 cast
Exciter ring press fit|6|tone wheel hub|The toothed ring pressed on the hub.|Knocked crooked, the ABS light comes on at low speed|t.094,.003,z @@tonr 0,0,0
# faxlex
King pin bushing|4|sleeve|The sleeve the king pin turns in.|Must be reamed to size on some kits|d.027,.022,.05 @@kingpin 0,.6,0 brass / d.027,.022,.05 @@kingpin 0,-.6,0 brass
King pin cap|4|cover gasket|Closes the top and bottom of the king pin.|Grease coming out here is good|c.032,.008 @@kingpin 0,1,0 / c.032,.008 @@kingpin 0,-1,0
King pin draw key|4|lock wedge pin|Locks the king pin to the axle.|Drive it from the right side|c.007,.09,x @@kingpin 0,0,0
King pin shim|4|spacer|Takes up the gap between knuckle and axle.|Too much gap clunks|d.036,.022,.003 @@kingpin 0,.35,0 brass
King pin seal|4|o-ring|Keeps water out of the bushing.|Dry king pins make hard steering|t.026,.003 @@kingpin 0,.4,0 red
Steering stop bolt|2|knuckle|Stops the wheels from turning too far.|If it’s bent, he hit something hard|h.009,.06,x @@knuc -.7,0,-.6
Tie rod end clamp|2|cross tube|Pinches the tube so the end can’t turn.|Bolts point the right way or they hit the beam|m.03,z @@tierod 0,0,-.9
Tie rod end boot|2|dust|Rubber skirt that keeps grease in.|A torn boot means the joint is next|d.026,.014,.02 @@tierod 0,.4,0 rubber
Tie rod nut and cotter|2|castle|Locks the joint in place.|Never loosen it to fit the pin. Go tighter|n.014 @@tierod 0,1,0
Tie rod arm|2|ackermann steering lower|The arm from the knuckle to the cross tube.|Bent arms scrub tires|b.2,.03,.04 @@tierod .4,.6,0 .06,0,0 cast
Steering arm, upper|1|pitman to knuckle|The arm the drag link pushes.|Check its nut at every service|b.18,.03,.05 @draglink -.9,1,0 cast
Knuckle grease fitting|4|zerk|Greases the king pin.|Grease with the wheels off the ground|e.004,x @@knuc -.5,.8,0 brass / e.004,x @@knuc -.5,-.8,0 brass
# fspring
Spring center bolt|2|pin|Holds the leaves together and centers the axle.|A broken one lets the axle walk|h.007,.12 @@spring 0,.2,0
Spring clip|4|rebound band|Keeps the leaves lined up.|Loose clips rattle|b.03,.07,.09 @@spring .5,.2,0 *x2,.02 / b.03,.07,.09 @@spring -.5,.2,0
Main leaf|2|top number one|The top leaf with the eyes.|A cracked main leaf is out of service|b1.25,.014,.085 @@spring 0,.75,0
Spring pin lock bolt|4|pinch|Keeps the spring pin from turning.|Turning pins eat the hanger|h.006,.05,x @@spin 0,.8,0
Spring hanger, front|2|bracket|Holds the front of the spring to the frame.|Look for rust lines at its bolts|b.1,.16,.1 @@spring 1,.6,0 0,.06,0 cast
Spring hanger, rear|2|shackle bracket|Holds the shackle.|Wears oval where the pin turns|b.09,.14,.1 @@shkl 0,1,0 0,.05,0 cast
U-bolt nut and washer|16|deep high|Clamps the U-bolts.|U-bolts and nuts are one-time use|n.016 @@fubl 0,-1,0 *q.06,.05,y
Spring pad|2|liner spacer block|Sits between spring and axle.|Put it back the same way or the axle tilts|b.2,.02,.09 @@spring 0,-1,0 rubber
Caster shim|2|wedge alignment|A thin wedge that tilts the axle.|Alignment shops ask for these in degrees|b.18,.008,.09 @@spring 0,-1,0 0,-.015,0 brass
Front bump stop|2|axle jounce|Rubber that stops metal hitting metal.|A flattened one means a tired spring|c.035,.06 @@spring 0,1,0 0,.05,0 rubber
Shock bushing, front|4|eye grommet|Rubber at each shock eye.|A clank over small bumps|d.022,.01,.04,z @@fshk 0,1,0 rubber / d.022,.01,.04,z @@fshk 0,-1,0 rubber
Shock mount stud, front|4|bolt|Holds the shock.|Rusts solid. Quote one with each shock|h.01,.09,z @@fshk 0,1,0 / h.01,.09,z @@fshk 0,-1,0
# steering
Steering gear seal kit|1|input sector|Seals for the steering gear.|A leak at the pitman end means the bigger job|t.03,.005,z @sgear 0,-.6,-.9 red / t.02,.004,x @sgear -1,.3,0 red
Steering gear bolt|5|cap screw frame|Holds the gear to the frame.|Loose bolts feel like worn steering|h.011,.09,z @sgear 0,0,.8 *x5,.045
Pitman arm nut|1|castle lock|Holds the pitman arm on its splines.|Line up the marks or the wheel sits crooked|n.026,z @pitm 0,.9,-1
Drag link end|2|ball joint|The joints at each end of the drag link.|Wiggle the wheel and watch it|s.026 @draglink 1,1,0 cast / s.026 @draglink -1,-1,0 cast
Drag link clamp|1|sleeve|Locks the adjusting end.|Used to center the steering wheel|m.026,x @draglink .3,.3,0
Drag link boot|2|dust cover|Keeps grease in the joints.|Cheap now, or a joint later|d.024,.013,.018 @draglink 1,1,0 0,.02,0 rubber / d.024,.013,.018 @draglink -1,-1,0 0,.02,0 rubber
Steering shaft U-joint|2|yoke intermediate|Lets the shaft bend on its way down.|Stiff ones make the wheel catch|b.04,.05,.05 @stsh .85,-.85,0 / b.04,.05,.05 @stsh -.6,.6,0
Steering shaft pinch bolt|2|clamp|Holds the shaft to the gear.|If it comes loose, there’s no steering. New nut always|h.007,.05,z @stsh .85,-.85,0 / h.007,.05,z @stsh -.6,.6,0
Steering shaft carrier bearing|1|firewall boot|Holds the shaft where it goes through the floor.|Squeaks when you turn the wheel|d.036,.016,.02,x @stsh 0,0,0 rubber
Steering column cover|1|shroud trim|The plastic around the column.|Snaps break. Sold in halves|c.05,.2,x @turnsw .7,-.4,0 dark
Steering wheel bolt or nut|1|center|Holds the steering wheel.|A puller is needed to get the wheel off|n.014,x @swhl -.3,.1,0
Clock spring|1|slip ring horn|Keeps wires connected while the wheel turns.|Horn and cruise dead together is this|d.045,.02,.015,x @swhl .5,-.2,0 dark
Power steering filter|1|reservoir element|Cleans the steering oil.|Lives inside the reservoir. Nobody changes it|c.04,.09 @psres 0,-.1,0 white
Power steering reservoir cap|1|dipstick|Closes the reservoir.|Foam under it means air is getting in|c.035,.02 @psres 0,1,0 dark
Power steering return hose|1|low pressure|Takes oil back to the reservoir.|Old clamps let air in and it whines|p.012:0,0,0>-.05,-.15,-.03>.1,-.4,-.05 @psres 0,-1,0 rubber
Power steering cooler|1|loop tube|Cools the steering oil.|Bends easily when towing|p.009:0,0,0>0,0,.5>0,-.04,.5>0,-.04,0 @radiator 1,-1,-.5 0,-.04,0
# rsusp
Air bag bolt and nut|16|stud|Holds the air bag at top and bottom.|Rusty studs spin. Offer new hardware|h.009,.04 @@bags .5,1,0 / h.009,.04 @@bags -.5,1,0 / h.009,.04 @@bags 0,-1,0
Air bag piston|4|pedestal base|The can the rubber rolls over.|Cracked pistons cut new bags|c.09,.12 @@bags 0,-.6,0 cast
Air bag bumper|4|bump stop inside|Rubber inside that saves the bag if air is lost.|He can limp home on it slowly|c.05,.05 @@bags 0,-.1,0 rubber
Air bag fitting|4|elbow line|Air goes in here.|Spray soapy water before you sell a bag|e.008 @@bags .4,1,.3 brass
Suspension air line|2|height control tube|Runs from the leveling valve to the bags.|A rubbed line looks like a bad bag|p.005:0,0,0>-.1,.05,.1>-.4,.1,.2 @level 0,1,0 blue / p.005:0,0,0>-.1,.05,-.1>-.4,.1,-.2 @level 0,1,0 blue
Suspension dump valve|1|exhaust switch|Lets the bags down to slip under a trailer.|Must come back up before driving|b.05,.05,.05 @level 1,.6,0 .05,0,0 dark
Leveling valve bracket|1|mount|Holds the leveling valve.|Bent ones make the truck sit wrong|f.08,.07,x @level 0,.6,-1
Trailing arm bolt|4|pivot eye|The big bolt through the front bushing.|Torque it at ride height, not hanging|h.016,.18,z @@armb 0,0,0
Trailing arm hanger|4|bracket frame|Holds the front of the arm to the frame.|Wear plates inside get thin|b.12,.24,.12 @@armb 0,1,0 0,.08,0 cast
Hanger wear pad|8|liner shim|Slides against the arm.|Thin pads let the axle steer itself|d.045,.018,.008,z @@armb 0,0,1 white
Alignment cam bolt|4|eccentric adjuster|Moves the axle to set alignment.|Mark it before you loosen it|c.03,.012,z @@armb 0,0,1.2
Torque rod bushing|8|eye pin|Rubber and steel at each end of the rod.|A clunk on take-off and stops|d.036,.014,.05,z @@trod 1,0,0 rubber / d.036,.014,.05,z @@trod -1,0,0 rubber
Torque rod bolt|8|frame|Holds the torque rods.|Loose ones hammer the holes|h.011,.1,z @@trod 1,0,0 / h.011,.1,z @@trod -1,0,0
Rear shock bushing|8|eye|Rubber at the shock ends.|Replace the shock if they’re gone|d.02,.009,.04,z @@shock 0,1,0 rubber / d.02,.009,.04,z @@shock 0,-1,0 rubber
Rear shock mount bolt|8|stud|Holds the rear shocks.|Quote with the shocks|h.01,.08,z @@shock 0,1,0 / h.01,.08,z @@shock 0,-1,0
Axle seat|4|saddle clamp plate|Holds the axle on the arm.|Cracks around the weld are serious|b.2,.03,.13 @@ubolt 0,-.6,0 cast
Rear U-bolt nut|16|high|Clamps the axle U-bolts.|Retighten after the first weeks|n.015 @@ubolt 0,-1,0 *q.07,.05,y
Cross channel|1|crossmember beam|Ties the two arms together behind the axle.|Bent by curbs and docks|b.07,.09,1 @bags -1,-.9,0 dark
Ride height gauge|1|block tool|A quick way to check the ride height.|Wrong height eats U-joints|b.02,.18,.02 @lvlk 1,0,0 .05,0,0 amber`;
