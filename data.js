// Everything a person would edit: circuits, scenes, removable extras, hotspots and the tour. All positions in cm:
// x = along the bed wall from the clock-wall corner, y = up, z = away from the bed wall.
export const CIRC = [
  { k:'cove', n:'Cove LED', em:6, k_:1.0 }, { k:'bed', n:'Bed wall', em:7, k_:1.0 }, { k:'wardrobe', n:'Wardrobe', em:6, k_:1.0 }, { k:'tv', n:'TV wall', em:6, k_:1.0 },
  { k:'art', n:'Art lights', em:7, k_:1.0 }, { k:'desk', n:'Desk', em:6, k_:1.0 }, { k:'accent', n:'Amber glow', em:2.6, k_:1.0 }, { k:'downs', n:'Downlights', em:9, k_:1.0 } ];
const ALL = CIRC.map(c => c.k);
export const SCENES = [
  { k:'evening', n:'Evening', on:ALL.filter(k => k!=='downs') },
  { k:'all', n:'All on', on:ALL },
  { k:'work', n:'Work', on:['cove','desk','downs','bed'], lv:{bed:.3} },
  { k:'movie', n:'Movie', on:['tv','accent'], lv:{tv:.55, accent:.8} },
  { k:'bedtime', n:'Bedtime', on:['bed','accent'], lv:{bed:.35, accent:.7} },
  { k:'off', n:'All off', on:[] } ];
export const EXTRAS = [
  { g:'x_chair', n:'Gaming chair' }, { g:'x_monitor', n:'Curved ultrawide' }, { g:'x_desk', n:'Keyboard, mouse, mat, mug' }, { g:'x_speakers', n:'Desk speakers' },
  { g:'x_console', n:'Console and controller' }, { g:'x_mist', n:'Mist diffuser' }, { g:'x_lock', n:'Smart door lock' }, { g:'x_life', n:'Book, remote, cup' },
  { g:'throw', n:'Stone throw' }, { g:'rug', n:'Rug' }, { g:'curtain', n:'Curtains' }, { g:'fan', n:'Ceiling fan' } ];
export const SPOTS = [
  { n:'Bed', a:[250,66,120], p:[385,150,226], t:[226,58,96], f:56, ap:.012, d:'Queen on a recessed plinth, so it looks like it floats. Charcoal linen duvet, stone throw, off-white pillows.', k:[['Size','170 wide, foot stops 210 from the wall'],['Finish','Charcoal wool-look upholstery'],['Rough cost','₹25,000–40,000 for the base']] },
  { n:'Headboard wall', ap:.004, a:[230,150,8], p:[250,132,232], t:[228,118,4], f:56, d:'Eight padded channels from the floor to the cabinet, washed by one LED strip. It replaces a normal headboard.', k:[['Size','205 × 197 × 6'],['Finish','Charcoal upholstery on ply'],['Rough cost','₹25,000–40,000']] },
  { n:'Overhead cabinet', e:1.3, a:[284,230,38], p:[330,150,210], t:[270,212,20], f:58, ap:.01, d:'Four lift-up doors over the bed for things you rarely need. It hangs on a steel French cleat because people sleep under it.', k:[['Size','255 × 63 × 35, underside at 200'],['Finish','Charcoal laminate'],['Rough cost','₹25,000–45,000']] },
  { n:'Wardrobe', a:[90,140,66], p:[108,146,214], t:[61,128,40], f:60, ap:.004, door:0, act:['Slide the doors','doors'], d:'Two smoked-glass doors, walnut inside, a warm strip under every shelf. Glass shows everything, so keep it tidy.', k:[['Size','120 × 265 × 65'],['Finish','Smoked glass, black frames'],['Rough cost','₹90,000–1.4 lakh']] },
  { n:'Hanging bay', e:1.5, a:[30,150,60], p:[52,142,186], t:[33,134,30], f:60, ap:.004, door:1, act:['Slide the doors','doors'], x:1, r:2.6, d:'Two rails, one above the other, for about 22 shirts and jackets on slim hangers.', k:[['Rails','At 104 and 205 from the floor'],['Clear width','57 each']] },
  { n:'Folded clothes and valet shelf', a:[90,122,60], p:[92,150,136], t:[90,134,30], f:58, ap:.006, door:2, act:['Slide the doors','doors'], x:1, r:2.6, d:'Perfume and a watch box on the valet shelf, folded stacks above, three drawers below.', k:[['Shelves','At 108, 143 and 178'],['Drawers','3, inset to clear the doors']] },
  { n:'Bedside', a:[353,72,10], p:[362,112,84], t:[352,76,6], f:44, act:['Switch the bed lights','bed'], d:'A walnut ledge with a phone, a cup and the diffuser. The touch panel runs scenes from bed.', k:[['Ledge','42 × 3.5 × 15 at 61 high'],['Panel','Scenes, cove and bed light'],['Rough cost','₹2,000–4,000 for the ledge']] },
  { n:'Mist diffuser', ap:.006, g:'x_mist', a:[363,74,8], p:[378,88,48], t:[362,74,6], f:36, d:'Ceramic shell on a walnut base. Swap or remove it any time.', k:[['Size','11 wide, 13 tall']] },
  { n:'Desk', e:1.35, a:[456,84,46], p:[376,142,150], t:[456,104,14], f:58, ap:.008, act:['Switch the desk lights','desk'], d:'Walnut top against charcoal slats, with daylight from the side. The laptop hangs underneath and drives the monitor.', k:[['Size','140 × 60, top at 76'],['Finish','Walnut laminate, matte'],['Rough cost','₹15,000–24,000']] },
  { n:'Curved ultrawide', ap:.006, e:1.2, g:'x_monitor', a:[456,108,24], p:[449,118,92], t:[456,107,18], f:50, d:'34-inch curved screen on an arm, with a light bar on top.', k:[['Size','About 82 wide, 36 tall'],['OLED pick','LG UltraGear 34GS95QE, listed near ₹1.05 lakh in Dec 2026'],['Watch out','Static code can burn in on OLED. For mostly coding, buy IPS.']] },
  { n:'Keyboard and mouse', e:1.2, g:'x_desk', a:[446,80,44], p:[438,112,78], t:[442,76,40], f:44, ap:.015, d:'75% mechanical board with cream keycaps and orange accents, a wireless mouse and a wide felt mat.', k:[['Mat','90 × 31']] },
  { n:'Die-cast shelf', e:.85, a:[442,160,14], p:[430,164,72], t:[440,160,10], f:50, ap:.02, d:'Your cars on small plinths, lit by a slim strip above them. Headphones hang at the bed end.', k:[['Shelf','116 × 3 × 20 at 152'],['Rough cost','₹12,000–22,000 with the slats']] },
  { n:'Gaming chair', ap:.006, g:'x_chair', e:1.5, a:[455,92,118], p:[330,118,196], t:[450,68,102], f:54, d:'High-back chair in charcoal fabric. It turns and tucks under the desk.', k:[['Footprint','About 70 across'],['Tip','Fabric, not leather, for Chennai heat'],['Watch out','Secretlab is import-only here, listed at ₹1.68 lakh and up. I would not pay that.']] },
  { n:'TV wall', a:[230,150,392], p:[230,138,214], t:[230,128,396], f:62, ap:.006, act:['Switch the TV wall','tv'], d:'Your 65-inch on a walnut fluted wall, set back in the alcove about 3.4 m from your pillow.', k:[['Panel','176 × 277, flutes at 4 pitch'],['Screen centre','145 from the floor'],['Rough cost','₹20,000–30,000 with the mount']] },
  { n:'Floating console', e:1.2, a:[215,48,360], p:[272,74,262], t:[228,46,376], f:52, ap:.012, d:'Soundbar on top, three push-to-open doors, all cables inside.', k:[['Size','144 × 30 × 36, underside at 26'],['Rough cost','₹10,000–15,000']] },
  { n:'Game console', g:'x_console', e:1.7, a:[285,74,372], p:[252,92,300], t:[282,72,376], f:42, ap:.006, d:'A slim tower beside the soundbar, on its own stand. The shape is a stand-in for whichever console you buy.', k:[['Space needed','About 11 wide, 24 deep, 32 tall']] },
  { n:'Controller', g:'x_console', a:[268,72,172], p:[262,104,206], t:[268,66,172], f:36, ap:.008, d:'It lives on the bed, because that is where you play from.', k:[['Charging','Add a USB-C point by the bed']] },
  { n:'Display shelves', a:[134,150,346], p:[236,130,272], t:[126,120,346], f:62, ap:.004, d:'Three lit shelves on each side of the alcove. Books, ceramics, a camera and low-light plants.', k:[['Size','6 shelves, 101 long, 30 deep'],['Heights','38, 130 and 222'],['Rough cost','₹10,000–18,000 with LEDs']] },
  { n:'Print and console', e:.9, a:[8,140,163], p:[196,134,184], t:[2,116,164], f:56, ap:.004, act:['Switch the art lights','art'], d:'The big print hangs over a slim floating console, so keys and wallet land here when you walk in.', k:[['Print','70 × 100, black frame'],['Console','74 × 52 × 40'],['Rough cost','₹10,000–20,000 for the console']] },
  { n:'Full-length mirror', e:1.4, a:[4,150,251], p:[126,122,238], t:[2,104,251], f:66, ap:.003, d:'Behind the entry door. Add a door stop so the handle never touches it.', k:[['Size','54 × 172']] },
  { n:'Smart lock', g:'x_lock', e:3, a:[82,112,290], p:[62,108,212], t:[76,104,294], f:38, ap:.006, d:'Black fingerprint lock. Fingerprint on top, lever in the middle, key cylinder below.', k:[['Check first','Door thickness and the old handle cut-out']] },
  { n:'Discipline and the cars', a:[404,146,290], p:[398,142,206], t:[406,142,294], f:50, ap:.01, act:['Switch the art lights','art'], d:'Three prints under one picture light, on the wall opposite the desk. These are stand-ins for the posters you buy.', k:[['Sizes','40 × 56 and two at 34 × 26']] },
  { n:'Entry switch panel', e:2, a:[104,116,291], p:[103,118,246], t:[104,113,294], f:30, ap:.006, act:['Run Power on','power'], d:'The main circuits, the fan and All off on one glass panel, on the latch side of the door. Scenes run from the bed panels and your phone.', k:[['Height','Top edge at 120'],['Needs','A neutral wire in every switch box']] },
  { n:'Rug', g:'rug', a:[300,4,240], p:[352,96,262], t:[296,4,236], f:50, ap:.03, d:'High pile, partly under the bed, so your feet land on it in the morning.', k:[['Size','250 × 205'],['Colour','Grey']] },
  { n:'Balcony door and curtains', e:2.3, a:[512,130,170], p:[338,142,232], t:[520,120,182], f:58, ap:.006, act:['Switch day and night','day'], d:'Charcoal ripple-fold blackout on the existing track, stacking beside the desk.', k:[['Door','187.5 wide'],['Drop','About 233, floor to beam']] },
  { n:'Cove and fan', a:[263,250,182], p:[330,120,262], t:[250,252,120], f:70, ap:.0, act:['Switch the cove','cove'], d:'Your existing warm cove strip stays. With the white ceiling it is the main light in the room.', k:[['Ceiling','White, 277 high'],['Fan','Matte black, BLDC']] } ];
export const TOUR = [
  { n:'Walking in', p:[58,156,272], t:[222,92,20], p2:[92,152,258], t2:[236,88,10], f:68, ap:.004, pm:1, scene:'evening', door:0 },
  { n:'The bed', p:[404,128,232], t:[214,68,70], p2:[366,120,238], t2:[210,70,60], f:58, ap:.010 },
  { n:'Headboard wall', p:[312,100,118], t:[206,96,6], p2:[276,106,124], t2:[196,100,4], f:52, ap:.018 },
  { n:'Smoked glass', p:[150,150,206], t:[70,130,40], p2:[92,146,196], t2:[62,132,34], f:58, ap:.008 },
  { n:'Doors open', p:[84,138,154], t:[34,142,26], p2:[64,140,140], t2:[34,136,24], f:58, ap:.012, door:1 },
  { n:'The desk', p:[384,136,152], t:[462,98,14], p2:[404,126,128], t2:[460,98,12], f:56, ap:.018, door:0 },
  { n:'The shelf', p:[392,160,64], t:[440,158,10], p2:[474,162,62], t2:[436,158,10], f:44, ap:.025 },
  { n:'TV wall', p:[262,120,208], t:[226,118,396], p2:[226,114,226], t2:[230,118,396], f:64, ap:.004 },
  { n:'Entry wall', p:[190,140,196], t:[6,122,176], p2:[158,138,210], t2:[4,118,196], f:58, ap:.008 },
  { n:'Movie night', p:[232,104,96], t:[230,120,396], p2:[232,100,112], t2:[230,118,396], f:70, ap:.004, scene:'movie' },
  { n:'The whole room', p:[470,164,252], t:[172,94,92], p2:[456,158,244], t2:[180,94,86], f:66, ap:.0, pm:1, scene:'evening' } ];

// Colours that can be tried live. First entry is the locked design. Values are sRGB.
export const SWAPS = [
  { k:'throw', n:'Throw', o:[['Stone',null],['Rust','#8a4a2f'],['Olive','#5a5f45'],['Off-white','#cfc8ba']] },
  { k:'rug', n:'Rug', o:[['Grey',null],['Charcoal','#46464a'],['Cream','#c3b9a6'],['Rust','#7a4330']] },
  { k:'curtain', n:'Curtains', o:[['Charcoal',null],['Stone','#9a8e7b'],['Olive','#4a4f3c'],['Linen','#bdb3a3']] },
  { k:'accent', n:'Glow under the bed', o:[['Amber',null],['Ice blue','#58b8ff'],['Violet','#7a5cff'],['Red','#ff3b2a']] } ];
