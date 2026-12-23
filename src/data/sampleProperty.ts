import { addDays, todayIso } from '../lib/dates';
import type {
  Appliance,
  ComplianceItem,
  Floor,
  PaintSpec,
  Property,
  Room,
  RoomFinishes,
  UtilityPin,
  WorkRecord,
} from '../types/property';

/**
 * A realistic 1930s three-bed semi-detached house in Birmingham.
 * Compliance and warranty dates are generated relative to today so the
 * demo always shows a mix of Valid / Due Soon / Action Needed states.
 */

const paint = (brand: string, colour: string, code: string, finish: string, hex: string): PaintSpec => ({
  brand,
  colour,
  code,
  finish,
  hex,
});

const WHITE_CEILING = paint('Dulux Trade', 'Pure Brilliant White', 'PBW', 'Vinyl Matt', '#FFFFFF');
const WIMBORNE_WOODWORK = paint('Farrow & Ball', 'Wimborne White', 'No. 239', 'Estate Eggshell', '#F1EDE2');

function finishes(partial: Partial<RoomFinishes> & Pick<RoomFinishes, 'walls'>): RoomFinishes {
  return {
    ceiling: WHITE_CEILING,
    woodwork: WIMBORNE_WOODWORK,
    flooring: { type: '', supplier: '', notes: '' },
    windows: { type: '', supplier: '', installed: '', notes: '' },
    ...partial,
  };
}

const UPVC_WINDOWS = {
  type: 'uPVC double-glazed, A-rated, anthracite grey (RAL 7016)',
  supplier: 'Midland Glazing Co. — FENSA reg. 61822',
  installed: '2020-06-15',
  notes: 'Trickle vents on all openers. Spare handle keys in kitchen drawer.',
};

export function createSampleProperty(): Property {
  const t = todayIso();

  const floors: Floor[] = [
    { id: 'floor_ground', name: 'Ground Floor', kind: 'interior', width: 9, height: 10.6 },
    { id: 'floor_first', name: 'First Floor', kind: 'interior', width: 9, height: 9 },
    { id: 'floor_garden', name: 'Exterior / Garden', kind: 'exterior', width: 12, height: 23.5 },
  ];

  const appliance = (a: Omit<Appliance, 'manualUrl' | 'notes'> & Partial<Pick<Appliance, 'manualUrl' | 'notes'>>): Appliance => ({
    manualUrl: '',
    notes: '',
    ...a,
  });

  const work = (w: WorkRecord): WorkRecord => w;

  const rooms: Room[] = [
    // ─── Ground floor ────────────────────────────────────────────────
    {
      id: 'room_hall',
      floorId: 'floor_ground',
      name: 'Hallway',
      x: 1.6, y: 0.8, w: 1.9, h: 4.6,
      finishes: finishes({
        walls: paint('Farrow & Ball', 'Elephant’s Breath', 'No. 229', 'Modern Emulsion', '#CBBFB2'),
        woodwork: paint('Farrow & Ball', 'Railings', 'No. 31', 'Full Gloss (front door, inside face)', '#3A3F45'),
        flooring: {
          type: 'Victorian-style encaustic tiles, 200×200 mm, “Chester” pattern',
          supplier: 'Original Style via Topps Tiles, Selly Oak',
          notes: '6 spare tiles stored in loft, labelled. Grout: Mapei Ultracolor Plus 113 Cement Grey.',
        },
        windows: { type: 'Composite front door with leaded side light', supplier: 'Solidor (fitted by Midland Glazing)', installed: '2020-06-15', notes: 'Door code on handover card. Hinges adjustable with 5 mm Allen key.' },
      }),
      appliances: [
        appliance({ id: 'app_ring', name: 'Video doorbell', brand: 'Ring', model: 'Battery Video Doorbell Pro', serial: 'RG4BX2219004', installDate: '2023-02-04', warrantyExpiry: '2024-02-04', manualUrl: 'https://ring.com/support', notes: 'Account to be transferred on completion — seller will remove from their Ring app.' }),
        appliance({ id: 'app_alarm', name: 'Intruder alarm system', brand: 'Texecom', model: 'Premier Elite 24 with Premier Elite LCD keypad', serial: 'TX-PE24-77310', installDate: '2019-09-30', warrantyExpiry: '2022-09-30', notes: 'Monitored by SafeHome Security (annual contract optional).' }),
      ],
      history: [
        work({ id: 'wr_hall_1', date: '2022-05-14', kind: 'Renovation', title: 'Hall floor re-tiled & stair runner fitted', details: 'Lifted 1970s quarry tiles, new ply sub-floor, encaustic tiles laid. Wool stair runner with antique brass rods.', contractor: 'B17 Tiling & Flooring', contractorPhone: '0121 427 3310', cost: 2150 }),
        work({ id: 'wr_hall_2', date: '2019-09-30', kind: 'Installation', title: 'Alarm system installed', details: 'Texecom Premier Elite, 4 PIRs, door contacts, external bell box.', contractor: 'SafeHome Security', contractorPhone: '0121 550 1200', cost: 895 }),
      ],
      notes: 'Under-stairs cupboard houses the consumer unit and electricity meter.',
    },
    {
      id: 'room_living',
      floorId: 'floor_ground',
      name: 'Living Room',
      x: 3.5, y: 0.8, w: 3.9, h: 4.6,
      finishes: finishes({
        walls: paint('Farrow & Ball', 'Hague Blue', 'No. 30', 'Estate Emulsion', '#31414D'),
        ceiling: paint('Farrow & Ball', 'Pointing', 'No. 2003', 'Estate Emulsion', '#F1EBDC'),
        woodwork: paint('Farrow & Ball', 'Hague Blue', 'No. 30', 'Estate Eggshell (colour-drenched)', '#31414D'),
        flooring: { type: 'Engineered oak herringbone, 14/3 mm, brushed & oiled', supplier: 'Woodpecker Flooring — Chepstow range', notes: 'Maintain with Osmo Wash & Care. Re-oil every 2–3 years.' },
        windows: { ...UPVC_WINDOWS, type: 'uPVC double-glazed bay window, 5 panes, anthracite grey' },
      }),
      appliances: [
        appliance({ id: 'app_stove', name: 'Wood-burning stove', brand: 'Clearview', model: 'Pioneer 400P', serial: 'CV-P400-18852', installDate: '2021-10-08', warrantyExpiry: '2026-10-08', manualUrl: 'https://www.clearviewstoves.com', notes: 'HETAS certificate in Handover Pack. Burn dry wood only (<20% moisture). Chimney swept annually.' }),
        appliance({ id: 'app_hive', name: 'Smart thermostat', brand: 'Hive', model: 'Thermostat Mini + Hub (Gen 3)', serial: 'HV-UK7-501223', installDate: '2021-03-12', warrantyExpiry: '2022-03-12', notes: 'Controls heating & hot water schedules. Reset by holding Menu for 10 s.' }),
      ],
      history: [
        work({ id: 'wr_living_1', date: '2021-10-08', kind: 'Installation', title: 'Wood-burner & flue liner installed', details: 'Twin-wall flexible liner (316 grade), new register plate, slate hearth. HETAS compliance cert. issued.', contractor: 'Black Country Stoves', contractorPhone: '01384 400 912', cost: 3480 }),
        work({ id: 'wr_living_2', date: '2023-04-22', kind: 'Renovation', title: 'Colour-drench redecoration', details: 'Walls, skirtings and picture rail in Hague Blue. Ceiling in Pointing. Minor plaster repairs.', contractor: 'J. Okafor Decorating', contractorPhone: '07700 900 418', cost: 1100 }),
      ],
      notes: 'Original 1930s picture rail and ceiling rose retained.',
    },
    {
      id: 'room_kitchen',
      floorId: 'floor_ground',
      name: 'Kitchen / Diner',
      x: 1.6, y: 5.4, w: 4.4, h: 4.2,
      finishes: finishes({
        walls: paint('Dulux', 'Egyptian Cotton', '10YY 83/063', 'Easycare Kitchen Matt', '#E8E2D6'),
        woodwork: paint('Dulux Trade', 'Pure Brilliant White', 'PBW', 'Satinwood', '#FFFFFF'),
        flooring: { type: 'Karndean LVT — Van Gogh “Classic Oak”, VGW80T', supplier: 'Karndean via Carpetright, Five Ways', notes: 'Spare box in garage loft. Do not use steam mops.' },
        windows: { ...UPVC_WINDOWS, type: 'Aluminium bi-fold doors (3-pane) + uPVC window over sink' },
      }),
      appliances: [
        appliance({ id: 'app_oven', name: 'Single oven', brand: 'Bosch', model: 'Serie 6 HBS573BS0B', serial: 'FD9907-412886', installDate: '2022-08-19', warrantyExpiry: '2027-08-19', manualUrl: 'https://www.bosch-home.co.uk', notes: '5-year extended warranty registered online.' }),
        appliance({ id: 'app_hob', name: 'Induction hob', brand: 'Neff', model: 'N70 T56FHS1L0', serial: 'FD0001-773201', installDate: '2022-08-19', warrantyExpiry: '2024-08-19', notes: 'Dedicated 32A radial circuit (breaker #4).' }),
        appliance({ id: 'app_dish', name: 'Integrated dishwasher', brand: 'Bosch', model: 'Serie 4 SMV4HTX31G', serial: 'FD9912-559104', installDate: '2022-08-19', warrantyExpiry: addDays(t, 45), notes: 'Clean filter monthly. Salt & rinse aid under sink.' }),
        appliance({ id: 'app_fridge', name: 'Fridge freezer', brand: 'Samsung', model: 'RB38C7B5CS9/EU', serial: '0BKX4AF-T22981', installDate: '2023-06-02', warrantyExpiry: '2025-06-02', notes: 'Included in sale. Water filter HAF-QIN replaced every 6 months.' }),
      ],
      history: [
        work({ id: 'wr_kit_1', date: '2022-08-19', kind: 'Renovation', title: 'Full kitchen refit & rear knock-through', details: 'Removed wall between kitchen and dining room (steel beam, Building Control cert. BC/22/1187). Shaker kitchen, quartz worktops, bi-fold doors.', contractor: 'Harborne Kitchens & Build Ltd', contractorPhone: '0121 427 8800', cost: 28500 }),
        work({ id: 'wr_kit_2', date: '2024-01-09', kind: 'Repair', title: 'Sink waste & trap replaced', details: 'Slow leak at compression joint. Replaced with McAlpine 40 mm trap.', contractor: 'Quinton Plumbing', contractorPhone: '07700 900 266', cost: 95 }),
      ],
      notes: 'Building Control completion certificate for the knock-through is in the Handover Pack.',
    },
    {
      id: 'room_utility',
      floorId: 'floor_ground',
      name: 'Utility & WC',
      x: 6.0, y: 5.4, w: 1.4, h: 4.2,
      finishes: finishes({
        walls: paint('Farrow & Ball', 'Mizzle', 'No. 266', 'Modern Emulsion', '#C2C6B5'),
        flooring: { type: 'Porcelain tile, 600×300 mm, matt grey', supplier: 'Tile Giant, Edgbaston', notes: '' },
        windows: { ...UPVC_WINDOWS, type: 'uPVC obscure-glazed window' },
      }),
      appliances: [
        appliance({ id: 'app_boiler', name: 'Combi boiler', brand: 'Worcester Bosch', model: 'Greenstar 4000 30kW', serial: '47-406-61 / 1129-0021-773', installDate: '2021-03-12', warrantyExpiry: '2031-03-12', manualUrl: 'https://www.worcester-bosch.co.uk', notes: '10-year guarantee — requires annual service by a Gas Safe engineer to stay valid. System pressure 1–1.5 bar cold.' }),
        appliance({ id: 'app_washer', name: 'Washing machine', brand: 'Miele', model: 'WWD 320 WCS', serial: '000-171-09-554', installDate: '2020-11-27', warrantyExpiry: '2022-11-27', notes: 'Not included in sale unless agreed.' }),
      ],
      history: [
        work({ id: 'wr_util_1', date: '2021-03-12', kind: 'Installation', title: 'Boiler replacement', details: 'Removed old Baxi back boiler. Installed Worcester Greenstar 4000, magnetic filter, power-flushed system. Benchmark completed.', contractor: 'Harborne Heating Ltd (Gas Safe 512345)', contractorPhone: '0121 426 0550', cost: 2850 }),
        work({ id: 'wr_util_2', date: '2023-11-03', kind: 'Repair', title: 'Expansion vessel recharged', details: 'Pressure dropping weekly. Vessel recharged to 1 bar, PRV checked.', contractor: 'Harborne Heating Ltd', contractorPhone: '0121 426 0550', cost: 120 }),
      ],
      notes: '',
    },

    // ─── First floor ────────────────────────────────────────────────
    {
      id: 'room_bed1',
      floorId: 'floor_first',
      name: 'Bedroom 1',
      x: 3.5, y: 0.8, w: 3.9, h: 3.8,
      finishes: finishes({
        walls: paint('Farrow & Ball', 'Setting Plaster', 'No. 231', 'Estate Emulsion', '#E2C5B6'),
        flooring: { type: '80/20 wool-mix twist carpet, “Oatmeal”', supplier: 'Cormar Carpets — Primo Plains, via Carpetright', notes: '12 mm PU underlay.' },
        windows: { ...UPVC_WINDOWS, type: 'uPVC double-glazed bay window with fire-escape hinges' },
      }),
      appliances: [
        appliance({ id: 'app_wardrobes', name: 'Fitted wardrobes', brand: 'Hammonds', model: 'Fusion range, 3-door', serial: 'HMD-22-0915', installDate: '2022-09-15', warrantyExpiry: '2032-09-15', notes: '10-year guarantee on carcasses.' }),
      ],
      history: [
        work({ id: 'wr_b1_1', date: '2022-09-15', kind: 'Installation', title: 'Fitted wardrobes installed', details: 'Floor-to-ceiling wardrobes in chimney alcoves.', contractor: 'Hammonds Furniture', contractorPhone: '0800 251 9000', cost: 3200 }),
      ],
      notes: '',
    },
    {
      id: 'room_bed2',
      floorId: 'floor_first',
      name: 'Bedroom 2',
      x: 3.5, y: 4.6, w: 3.9, h: 3.6,
      finishes: finishes({
        walls: paint('Farrow & Ball', 'Skimming Stone', 'No. 241', 'Estate Emulsion', '#DAD0C3'),
        flooring: { type: '80/20 wool-mix twist carpet, “Oatmeal”', supplier: 'Cormar Carpets — Primo Plains', notes: '' },
        windows: UPVC_WINDOWS,
      }),
      appliances: [],
      history: [],
      notes: 'Overlooks rear garden.',
    },
    {
      id: 'room_bed3',
      floorId: 'floor_first',
      name: 'Bedroom 3',
      x: 1.6, y: 0.8, w: 1.9, h: 2.6,
      finishes: finishes({
        walls: paint('Dulux', 'Denim Drift', '30BB 33/062', 'Matt', '#8B9AA5'),
        flooring: { type: 'Engineered oak plank, natural', supplier: 'Woodpecker Flooring', notes: '' },
        windows: UPVC_WINDOWS,
      }),
      appliances: [],
      history: [],
      notes: 'Currently used as a home office. Cat6 data point by window.',
    },
    {
      id: 'room_landing',
      floorId: 'floor_first',
      name: 'Landing',
      x: 1.6, y: 3.4, w: 1.9, h: 2.6,
      finishes: finishes({
        walls: paint('Farrow & Ball', 'Elephant’s Breath', 'No. 229', 'Modern Emulsion', '#CBBFB2'),
        flooring: { type: 'Wool stair runner continuing onto landing', supplier: 'Roger Oates — “Morven” in Smoke', notes: '' },
      }),
      appliances: [
        appliance({ id: 'app_smoke', name: 'Interlinked smoke & heat alarms', brand: 'Aico', model: 'Ei3016 (smoke) / Ei3014 (heat) with Ei3000MRF', serial: 'AICO-3016-22813', installDate: '2022-08-19', warrantyExpiry: '2028-08-19', notes: 'Mains-powered with 10-year sealed lithium backup. Test monthly via button.' }),
      ],
      history: [],
      notes: 'Loft hatch with drop-down ladder. Airing cupboard removed when boiler changed to combi.',
    },
    {
      id: 'room_bath',
      floorId: 'floor_first',
      name: 'Bathroom',
      x: 1.6, y: 6.0, w: 1.9, h: 2.2,
      finishes: finishes({
        walls: paint('Little Greene', 'French Grey Pale', 'No. 162', 'Intelligent Matt', '#D8D9CC'),
        ceiling: paint('Dulux', 'Bathroom+ Pure Brilliant White', 'PBW', 'Soft Sheen', '#FFFFFF'),
        flooring: { type: 'Porcelain hexagon tiles, 200 mm, terrazzo effect', supplier: 'Mandarin Stone', notes: 'Electric underfloor heating mat (Warmup) — controlled by wall thermostat.' },
        windows: { ...UPVC_WINDOWS, type: 'uPVC obscure-glazed, tilt & turn' },
      }),
      appliances: [
        appliance({ id: 'app_shower', name: 'Thermostatic shower', brand: 'Grohe', model: 'Grohtherm 800 Cosmopolitan', serial: 'GR-34765-0412', installDate: '2023-03-17', warrantyExpiry: '2028-03-17', notes: 'Isolation valves behind access panel in Bedroom 3 cupboard.' }),
        appliance({ id: 'app_fan', name: 'Extractor fan', brand: 'Vent-Axia', model: 'Lo-Carbon Silent Fan Plus T', serial: 'VA-479101-8821', installDate: '2023-03-17', warrantyExpiry: '2028-03-17', notes: 'Humidistat + overrun timer.' }),
      ],
      history: [
        work({ id: 'wr_bath_1', date: '2023-03-17', kind: 'Renovation', title: 'Bathroom refit', details: 'Stripped to studs, tanked shower area (Schlüter KERDI), new suite, underfloor heating, extractor. Part P certificate issued.', contractor: 'Quinton Plumbing & Bathrooms', contractorPhone: '07700 900 266', cost: 9800 }),
      ],
      notes: '',
    },

    // ─── Exterior ───────────────────────────────────────────────────
    {
      id: 'room_front',
      floorId: 'floor_garden',
      name: 'Front Garden',
      x: 1, y: 1, w: 5, h: 4.5,
      finishes: finishes({
        walls: paint('Sandtex', 'Brilliant White masonry (render band)', 'Trade Smooth', 'Masonry', '#FAFAF7'),
        ceiling: paint('', '', '', '', '#FFFFFF'),
        woodwork: paint('Farrow & Ball', 'Railings', 'No. 31', 'Exterior Eggshell (gate & bin store)', '#3A3F45'),
        flooring: { type: 'Indian sandstone path, Raj Green, riven', supplier: 'Marshalls via Travis Perkins', notes: 'Low box hedging, lavender border.' },
      }),
      appliances: [],
      history: [],
      notes: 'Outside stop tap is under the small metal cover in the pavement by the front gate.',
    },
    {
      id: 'room_drive',
      floorId: 'floor_garden',
      name: 'Driveway',
      x: 6.2, y: 1, w: 4.5, h: 7.5,
      finishes: finishes({
        walls: paint('', '', '', '', '#FFFFFF'),
        ceiling: paint('', '', '', '', '#FFFFFF'),
        woodwork: paint('', '', '', '', '#FFFFFF'),
        flooring: { type: 'Permeable block paving, charcoal', supplier: 'Marshalls Priora', notes: 'SuDS compliant — no planning permission needed.' },
      }),
      appliances: [
        appliance({ id: 'app_ev', name: 'EV charger (7 kW)', brand: 'Ohme', model: 'Home Pro', serial: 'OHM-HP-22-401996', installDate: '2023-09-12', warrantyExpiry: addDays(t, 280), manualUrl: 'https://ohme-ev.com/support', notes: 'Dedicated 40A circuit with Type A RCD. App account to be transferred.' }),
      ],
      history: [
        work({ id: 'wr_drive_1', date: '2023-09-12', kind: 'Installation', title: 'EV charger installed', details: 'OZEV-approved install, DNO notified.', contractor: 'Volt Midlands EV', contractorPhone: '0121 285 6600', cost: 1050 }),
      ],
      notes: '',
    },
    {
      id: 'room_patio',
      floorId: 'floor_garden',
      name: 'Patio',
      x: 1, y: 11, w: 5.8, h: 3,
      finishes: finishes({
        walls: paint('', '', '', '', '#FFFFFF'),
        ceiling: paint('', '', '', '', '#FFFFFF'),
        woodwork: paint('', '', '', '', '#FFFFFF'),
        flooring: { type: 'Porcelain paving 900×600 mm, light grey', supplier: 'London Stone', notes: 'Laid on full mortar bed with 1:80 fall away from house.' },
      }),
      appliances: [],
      history: [
        work({ id: 'wr_patio_1', date: '2022-10-03', kind: 'Renovation', title: 'Patio laid outside bi-folds', details: 'Level threshold with linear drain channel to soakaway.', contractor: 'Harborne Kitchens & Build Ltd', contractorPhone: '0121 427 8800', cost: 4200 }),
      ],
      notes: '',
    },
    {
      id: 'room_rear',
      floorId: 'floor_garden',
      name: 'Rear Garden',
      x: 1, y: 14, w: 7, h: 8.5,
      finishes: finishes({
        walls: paint('', '', '', '', '#FFFFFF'),
        ceiling: paint('', '', '', '', '#FFFFFF'),
        woodwork: paint('Cuprinol', 'Garden Shades — Urban Slate', '5083469', 'Exterior wood paint (fences)', '#5B6266'),
        flooring: { type: 'Lawn (rye mix) with mixed borders', supplier: '', notes: 'Apple tree (Bramley) at rear — prune in winter.' },
      }),
      appliances: [],
      history: [],
      notes: 'Boundary fences on the left are ours; right-hand fence belongs to No. 25.',
    },
    {
      id: 'room_shed',
      floorId: 'floor_garden',
      name: 'Shed',
      x: 8.3, y: 14, w: 2.4, h: 2.6,
      finishes: finishes({
        walls: paint('Cuprinol', 'Garden Shades — Urban Slate', '5083469', 'Exterior wood paint', '#5B6266'),
        ceiling: paint('', '', '', '', '#FFFFFF'),
        woodwork: paint('', '', '', '', '#FFFFFF'),
        flooring: { type: 'Concrete base, 100 mm', supplier: '', notes: '' },
      }),
      appliances: [],
      history: [
        work({ id: 'wr_shed_1', date: '2024-04-20', kind: 'Repair', title: 'Shed roof re-felted', details: 'Torch-on felt, new fascia boards.', contractor: 'Harborne Roofing', contractorPhone: '0121 426 7781', cost: 340 }),
      ],
      notes: 'Armoured cable supply from consumer unit (breaker #9). Power sockets & light.',
    },
  ];

  const pins: UtilityPin[] = [
    {
      id: 'pin_stopcock',
      floorId: 'floor_ground',
      type: 'stopcock',
      label: 'Internal stopcock',
      x: 2.3, y: 9.2,
      location: 'Under kitchen sink, behind the false kick-board panel — press the panel to release the push-latch.',
      instructions: '1. Turn the brass handle clockwise (righty-tighty) until it stops.\n2. Open the cold kitchen tap to confirm the flow stops.\n3. If stiff, do not force it — use the outside stop tap by the front gate instead.',
    },
    {
      id: 'pin_cu',
      floorId: 'floor_ground',
      type: 'consumer-unit',
      label: 'Consumer unit',
      x: 2.5, y: 4.8,
      location: 'Under-stairs cupboard, top left, behind the coat hooks.',
      instructions: 'Main switch (red, far left) cuts all power. Circuits labelled 1–10. If an RCD trips, switch all MCBs off, reset the RCD, then switch circuits back on one at a time to find the fault.',
    },
    {
      id: 'pin_emeter',
      floorId: 'floor_ground',
      type: 'electric-meter',
      label: 'Electricity smart meter',
      x: 3.1, y: 4.8,
      location: 'Under-stairs cupboard, beside the consumer unit.',
      instructions: 'SMETS2 smart meter. Read the display by pressing button 9 for import reading. Do not touch the supplier seal.',
    },
    {
      id: 'pin_boiler',
      floorId: 'floor_ground',
      type: 'boiler',
      label: 'Combi boiler',
      x: 6.7, y: 6.2,
      location: 'Utility room, wall-mounted above the washing machine.',
      instructions: 'Pressure gauge on front should read 1–1.5 bar when cold. To repressurise, open the filling loop key underneath slowly until gauge reaches 1.2 bar, then close. Reset button: hold 5 s.',
    },
    {
      id: 'pin_alarm',
      floorId: 'floor_ground',
      type: 'alarm-panel',
      label: 'Alarm keypad',
      x: 2.0, y: 1.3,
      location: 'Hallway wall, immediately right of the front door at shoulder height.',
      instructions: 'Entry delay 30 s. Codes changed on completion by SafeHome (0121 550 1200). Battery backup in control panel inside loft hatch.',
    },
    {
      id: 'pin_loft',
      floorId: 'floor_first',
      type: 'other',
      label: 'Loft hatch',
      x: 2.5, y: 4.2,
      location: 'Landing ceiling — pole hook stored behind Bedroom 3 door.',
      instructions: '270 mm mineral wool insulation. Boarded walkway to the water tank (now decommissioned) and alarm control panel.',
    },
    {
      id: 'pin_gasmeter',
      floorId: 'floor_garden',
      type: 'gas-meter',
      label: 'Gas meter box',
      x: 6.0, y: 6.2,
      location: 'External meter box on the front-right side wall, facing the driveway. Key on the hook in the under-stairs cupboard.',
      instructions: 'If you smell gas: turn the yellow lever a quarter-turn so it sits across the pipe (horizontal) = OFF. Then call the National Gas Emergency line 0800 111 999. Do not use switches.',
    },
    {
      id: 'pin_outside_stoptap',
      floorId: 'floor_garden',
      type: 'stopcock',
      label: 'Outside stop tap',
      x: 3.6, y: 0.4,
      location: 'Under the small square metal cover in the pavement, just left of the front gate (approx. 0.9 m deep).',
      instructions: 'Requires a stop-tap key (stored in the shed). Turn clockwise to close. Owned by Severn Trent up to the property boundary.',
    },
    {
      id: 'pin_outside_tap',
      floorId: 'floor_garden',
      type: 'other',
      label: 'Outside tap isolator',
      x: 1.6, y: 11.3,
      location: 'Outside tap on rear wall by bi-folds; isolating valve inside, under the kitchen sink (left of stopcock).',
      instructions: 'Isolate and drain the outside tap in November to prevent frost damage.',
    },
  ];

  const compliance: ComplianceItem[] = [
    {
      id: 'cmp_gas',
      title: 'Gas safety check and boiler service',
      category: 'Gas',
      lastCompleted: addDays(t, -381),
      nextDue: addDays(t, -16),
      intervalMonths: 12,
      provider: 'Harborne Heating Ltd (Gas Safe 512345)',
      reference: 'CP12 / Benchmark #HH-23-0911',
      notes: 'Annual service is a condition of the 10-year Worcester Bosch guarantee.',
    },
    {
      id: 'cmp_roof',
      title: 'Roof and gutter inspection',
      category: 'Roof & Gutters',
      lastCompleted: addDays(t, -335),
      nextDue: addDays(t, 30),
      intervalMonths: 12,
      provider: 'Harborne Roofing',
      reference: '',
      notes: 'Clear gutters after leaf fall. Check ridge tiles and lead flashing to chimney.',
    },
    {
      id: 'cmp_alarms',
      title: 'Smoke, heat and CO alarm test',
      category: 'Fire Safety',
      lastCompleted: addDays(t, -78),
      nextDue: addDays(t, 12),
      intervalMonths: 3,
      provider: 'Self-check',
      reference: '',
      notes: 'Press test button on any Aico unit — all interlinked alarms should sound.',
    },
    {
      id: 'cmp_chimney',
      title: 'Chimney sweep (wood-burner)',
      category: 'Fire Safety',
      lastCompleted: addDays(t, -200),
      nextDue: addDays(t, 165),
      intervalMonths: 12,
      provider: 'Sweep-a-Flue Midlands (HETAS registered)',
      reference: 'Cert. SAF-24-1187',
      notes: '',
    },
    {
      id: 'cmp_eicr',
      title: 'Electrical installation condition report (EICR)',
      category: 'Electrical',
      lastCompleted: '2022-02-10',
      nextDue: '2032-02-10',
      intervalMonths: 120,
      provider: 'Brightwire Electrical (NICEIC)',
      reference: 'EICR-BW-0221-55',
      notes: 'Satisfactory. Owner-occupied: 10 years recommended. Rented: renew every 5 years.',
    },
    {
      id: 'cmp_fensa',
      title: 'FENSA window and door certificate',
      category: 'Windows',
      lastCompleted: '2020-06-15',
      nextDue: '',
      intervalMonths: null,
      provider: 'Midland Glazing Co.',
      reference: 'FENSA 61822-0615-20',
      notes: 'One-off certificate covering 11 windows and the front door. 10-year installer guarantee to June 2030.',
    },
    {
      id: 'cmp_epc',
      title: 'Energy Performance Certificate',
      category: 'Energy',
      lastCompleted: '2021-04-20',
      nextDue: '2031-04-20',
      intervalMonths: 120,
      provider: 'Domestic Energy Assessors UK',
      reference: '0350-2938-7420-2021-0415',
      notes: 'Rated C (71). Recommendations: solar PV, loft top-up.',
    },
  ];

  return {
    format: 'homepass',
    version: 1,
    id: 'prop_sample_larchwood',
    updatedAt: new Date().toISOString(),
    overview: {
      address: '27 Larchwood Road, Harborne, Birmingham',
      postcode: 'B17 0QX',
      propertyType: 'Semi-Detached',
      tenure: 'Freehold',
      leaseNotes: '',
      bedrooms: 3,
      bathrooms: 1,
      yearBuilt: '1934',
      epcRating: 'C',
      epcScore: 71,
      epcExpiry: '2031-04-20',
      councilTaxBand: 'D',
      councilAuthority: 'Birmingham City Council',
      utilities: {
        gas: { supplier: 'Octopus Energy', reference: 'MPRN 7514 0029 11', notes: 'Meter in external box, front-right wall.' },
        electric: { supplier: 'Octopus Energy (Intelligent Octopus Go)', reference: 'MPAN 14 1100 0392 811', notes: 'Smart meter under the stairs. Off-peak 23:30–05:30.' },
        water: { supplier: 'Severn Trent Water', reference: 'Meter serial 18M209457', notes: 'Water meter in the pavement chamber by the front gate.' },
        broadband: { supplier: 'Openreach FTTP via Zen Internet', reference: 'ONT serial OR-ONT-5521', notes: 'Fibre ONT and router in Bedroom 3 (home office).' },
      },
    },
    handover: {
      sellerName: 'Priya & Tom Hartley',
      sellerContact: 'hartleys.larchwood@example.com · 07700 900 123',
      handoverDate: addDays(t, 21),
      welcomeMessage:
        'Welcome to Larchwood Road! We’ve loved living here for seven years. Everything we know about the house is in this passport — where to turn things off, every paint colour, and who has worked on what. Bin day is Tuesday (green bin fortnightly). The neighbours at No. 25 are lovely and have a spare key until you change the locks.',
    },
    floors,
    rooms,
    pins,
    compliance,
  };
}
