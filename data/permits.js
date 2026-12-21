// Licenses and permits: shown on each water page ("Licenses and permits") and read by Eddy, so both say the same thing.
// Checked by hand against the sources below. Each source keeps the date the source itself shows (updated) so a
// visitor can see how current it is. Review it when ODFW opens a new license year (fees change) or the Confederated
// Tribes of Warm Springs publish a new year's permit regulations (usually January).
// The same two notes for every guide water in ODFW's Rogue-South Coast steelhead area (Rogue Basin, Sixes south to Winchuck).
const ORFF_RSC_STEELHEAD = [
  {head: 'Steelhead, Dec 1 to Apr 30: a second permit', text: 'To fish for any steelhead here, hatchery or wild, even if you release it, you need a Rogue-South Coast Steelhead Validation as well as your license and Combined Angling Tag. It is required at any age: $4 for residents, $8 for nonresidents. Daily and multi-day license holders need an ODFW ID number to buy one, and pre-paid daily licenses do not qualify.', src: ['odfw_southwest', 'odfw_rsc', 'odfw_fees']},
  {head: 'Keeping a wild steelhead', text: 'You also need the Rogue-South Coast Wild Steelhead Harvest Tag: $20 for residents, $40 for nonresidents. The area limit is 1 a day and 3 for the season, and the fish goes on this tag, not the Combined Angling Tag. Some rivers and sections do not allow keeping wild steelhead at all, so check this river’s own rules first.', src: ['odfw_southwest', 'odfw_rsc', 'odfw_fees']}
];
window.ORFF_PERMITS = {
  checked_on: '2026-12-21',
  sources: {
    odfw_license: {label: 'ODFW license rules (eRegulations)', url: 'https://www.eregulations.com/oregon/fishing/license-information', updated: '2026-07-24'},
    odfw_fees: {label: 'ODFW license fees, 2026-2027 (eRegulations)', url: 'https://www.eregulations.com/oregon/fishing/license-tag-permit-fees', updated: '2026-07-24'},
    odfw_buy: {label: 'ODFW: how to buy a fishing license', url: 'https://myodfw.com/articles/how-buy-fishing-license', updated: null},
    odfw_central: {label: 'ODFW Central Zone rules (eRegulations)', url: 'https://www.eregulations.com/oregon/fishing/central-zone', updated: '2026-01-06'},
    odfw_southwest: {label: 'ODFW Southwest Zone rules (eRegulations)', url: 'https://www.eregulations.com/oregon/fishing/southwest-zone', updated: '2026-07-24'},
    odfw_rsc: {label: 'ODFW: Rogue and South Coast validation, 2026-27 season', url: 'https://myodfw.com/news/rogue-basin-south-coast-winter-steelhead-anglers-validation-and-harvest-tags-sale-beginning', updated: '2026-10-30'},
    odfw_rsc_area: {label: 'ODFW: Rogue-South Coast area, Sixes River to Winchuck River', url: 'https://myodfw.com/node/1849', updated: '2026-01-06'},
    ws_regs: {label: 'Warm Springs Reservation 2026 fishing regulations (adopted Sept. 29, 2025)', url: 'https://fisheries.warmsprings-nsn.gov/wp-content/uploads/2026/01/2026_FISHING_PERMIT_REGULATIONS.pdf', updated: null},
    ws_permits: {label: 'Warm Springs tribal permits (buy online)', url: 'https://fisheries.warmsprings-nsn.gov/', updated: null},
    ws_metolius_arm: {label: 'Warm Springs: Metolius Arm of Lake Billy Chinook (Area 4)', url: 'https://fisheries.warmsprings-nsn.gov/fishing-areas/metolius-arm-lake-billy-chinook-area-4/', updated: null},
    ws_boundary: {label: 'Spilyay Tymoo (Warm Springs tribal paper), Sept. 18, 1992: Metolius planning', url: 'https://oregonnews.uoregon.edu/lccn/sn93050507/1992-09-18/ed-1/seq-3/', updated: null}
  },
  // Every Oregon water.
  statewide: [
    {head: 'Oregon angling license', text: 'Everyone 12 and older needs one; children under 12 do not. Annual license for the 2026-2027 license year: $50 for residents, $138 for nonresidents. Ages 12 to 17 buy the $10 Youth License, which also covers the Columbia River Basin Endorsement.', src: ['odfw_license', 'odfw_fees', 'odfw_buy']},
    {head: 'Salmon, steelhead, sturgeon or halibut', text: 'A Combined Angling Tag is required at any age to fish for these: $69 for residents, $89 for nonresidents, $5 for resident youth. From Dec 1 to Apr 30 the Rogue Basin and the coast rivers from the Sixes south to the Winchuck also need a Rogue-South Coast Steelhead Validation to fish for steelhead.', src: ['odfw_license', 'odfw_fees', 'odfw_southwest', 'odfw_rsc_area']},
    {head: 'Columbia River basin', text: 'A Columbia River Basin Endorsement is required at any age to fish for salmon, steelhead or sturgeon in the Columbia from Buoy 10 upstream and in the rivers that flow into it. It is not needed for trout.', src: ['odfw_license']},
    {head: 'Ocean', text: 'New for 2026: an Ocean Endorsement is required to fish the ocean from beaches, jetties or boats, unless you fish only for salmon or steelhead.', src: ['odfw_license']},
    {head: 'Carry it', text: 'Your license (paper or on your phone) must be ready to show to ODFW staff or police. Tags must be in your possession.', src: ['odfw_license']}
  ],
  // Notes for one guide water: rules for the reach and any permit beyond the Oregon license.
  waters: {
    'metolius-river-grandview': [
      {head: 'This reach: flies and lures, not fly-only', text: 'The Grandview gauge is below Bridge 99 (Lower Bridge), in the section from the cable car crossing near the mouth up to Bridge 99. There the river is open all year and limited to artificial flies and lures. Fly fishing only with barbless hooks starts at Bridge 99: open all year up to Allingham Campground Bridge, and May 22 to Oct 31 above it. No trout may be kept anywhere on the river: the daily trout limit is zero, catch-and-release for every trout, bull trout included. Tributaries are closed except Lake Creek.', src: ['odfw_central']},
      {head: 'No tribal permit covers the river', text: 'Warm Springs tribal permits do not cover the Metolius River. The lower 16.8 miles of the river form the southern boundary of the Warm Springs Reservation, and the tribe closes every reservation water that is not one of its four permit areas to non-tribal anglers. Stay off the north (reservation) bank and fish from the south side with your Oregon license. The tribe also bans fishing from floating devices on the Metolius.', src: ['ws_regs', 'ws_boundary']},
      {head: 'Where a tribal permit starts', text: 'A tribal permit is needed, along with your Oregon license, on the Metolius Arm of Lake Billy Chinook (tribal Area 4, open Mar 1 to Oct 31). It is closed to all fishing from the cable car crossing to a signed point about 350 yards downstream. Non-member permits: $17 a day, $30 for three days, $60 a season.', src: ['ws_regs', 'ws_metolius_arm', 'ws_permits']}
    ],
    'lower-deschutes-warm-springs-trout-creek': [
      {head: 'Reservation side of the river', text: 'The west bank along this reach is the Warm Springs Reservation. Without a tribal permit, fish from the east side; ODFW limits anglers to the eastern half of the river where it borders the reservation.', src: ['odfw_central']},
      {head: 'Tribal permit area', text: 'With a tribal permit you may also fish tribal Area 2: from the locked gate at Dry Creek downstream about 6 miles to the Wasco-Jefferson county line, Apr 22 to Oct 31, artificial lures or flies only. Every angler needs an Area 2 permit regardless of age, plus an Oregon license. Other reservation waters are closed to non-tribal anglers, and fishing from a floating device on the Deschutes is banned there. Non-member permits: $17 a day, $30 for three days, $60 a season.', src: ['ws_regs', 'ws_permits']}
    ],
    'lake-billy-chinook-crooked-arm': [
      {head: 'No tribal permit on this arm', text: 'Warm Springs tribal permits apply only on the Metolius Arm of the reservoir (Area 4). The Crooked River arm needs only an Oregon license.', src: ['ws_regs', 'odfw_central']}
    ],
    'rogue-river-touvelle': ORFF_RSC_STEELHEAD,
    'rogue-river-grants-pass': ORFF_RSC_STEELHEAD,
    'rogue-river-gold-beach': ORFF_RSC_STEELHEAD,
    'chetco-river-loeb': ORFF_RSC_STEELHEAD,
    'elk-river-port-orford': ORFF_RSC_STEELHEAD,
    'sixes-river-cape-blanco': ORFF_RSC_STEELHEAD
  }
};
