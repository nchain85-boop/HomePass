/**
 * HomePass data model.
 *
 * Every measurement on the floor plan is stored in metres, with the origin
 * at the top-left corner of the floor's canvas. Dates are ISO strings
 * (YYYY-MM-DD); an empty string means "not recorded".
 */

export type PropertyType =
  | 'Detached'
  | 'Semi-Detached'
  | 'Terraced'
  | 'End of Terrace'
  | 'Flat'
  | 'Maisonette'
  | 'Bungalow'
  | 'Cottage'
  | 'Other';

export type Tenure = 'Freehold' | 'Leasehold' | 'Share of Freehold' | 'Commonhold';

export type EpcRating = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export type CouncilTaxBand = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export type UtilityKind = 'gas' | 'electric' | 'water' | 'broadband';

export interface UtilitySupplier {
  supplier: string;
  /** Meter serial, MPAN/MPRN or account reference. */
  reference: string;
  notes: string;
}

export interface PropertyOverview {
  address: string;
  postcode: string;
  propertyType: PropertyType;
  tenure: Tenure;
  /** Lease length / ground rent / management company — leasehold only. */
  leaseNotes: string;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: string;
  epcRating: EpcRating;
  epcScore: number;
  epcExpiry: string;
  councilTaxBand: CouncilTaxBand;
  councilAuthority: string;
  utilities: Record<UtilityKind, UtilitySupplier>;
}

export interface HandoverInfo {
  sellerName: string;
  sellerContact: string;
  handoverDate: string;
  welcomeMessage: string;
}

export type FloorKind = 'interior' | 'exterior';

export interface Floor {
  id: string;
  name: string;
  kind: FloorKind;
  /** Canvas width in metres. */
  width: number;
  /** Canvas depth in metres. */
  height: number;
}

export interface PaintSpec {
  brand: string;
  colour: string;
  code: string;
  finish: string;
  /** Approximate on-screen swatch colour. */
  hex: string;
}

export interface FlooringSpec {
  type: string;
  supplier: string;
  notes: string;
}

export interface WindowSpec {
  type: string;
  supplier: string;
  installed: string;
  notes: string;
}

export interface RoomFinishes {
  walls: PaintSpec;
  ceiling: PaintSpec;
  woodwork: PaintSpec;
  flooring: FlooringSpec;
  windows: WindowSpec;
}

export type PaintSurface = 'walls' | 'ceiling' | 'woodwork';

export interface Appliance {
  id: string;
  name: string;
  brand: string;
  model: string;
  serial: string;
  installDate: string;
  warrantyExpiry: string;
  manualUrl: string;
  notes: string;
}

export type WorkKind = 'Repair' | 'Renovation' | 'Installation' | 'Maintenance' | 'Certificate';

export interface WorkRecord {
  id: string;
  date: string;
  kind: WorkKind;
  title: string;
  details: string;
  contractor: string;
  contractorPhone: string;
  /** Cost in GBP; null when unknown. */
  cost: number | null;
}

export interface Room {
  id: string;
  floorId: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  finishes: RoomFinishes;
  appliances: Appliance[];
  history: WorkRecord[];
  notes: string;
}

export type PinType =
  | 'stopcock'
  | 'consumer-unit'
  | 'boiler'
  | 'gas-meter'
  | 'electric-meter'
  | 'alarm-panel'
  | 'other';

export interface UtilityPin {
  id: string;
  floorId: string;
  type: PinType;
  label: string;
  x: number;
  y: number;
  /** Exact physical location, e.g. "Under kitchen sink behind false panel". */
  location: string;
  /** Step-by-step shut-off or reset instructions. */
  instructions: string;
}

export type ComplianceCategory =
  | 'Gas'
  | 'Electrical'
  | 'Windows'
  | 'Roof & Gutters'
  | 'Fire Safety'
  | 'Energy'
  | 'Other';

export interface ComplianceItem {
  id: string;
  title: string;
  category: ComplianceCategory;
  lastCompleted: string;
  /** Empty for one-off certificates that never need renewing (e.g. FENSA). */
  nextDue: string;
  /** Recurrence in months; null for one-off certificates. */
  intervalMonths: number | null;
  provider: string;
  reference: string;
  notes: string;
}

export interface Property {
  format: 'homepass';
  version: 1;
  id: string;
  updatedAt: string;
  overview: PropertyOverview;
  handover: HandoverInfo;
  floors: Floor[];
  rooms: Room[];
  pins: UtilityPin[];
  compliance: ComplianceItem[];
}

export type AppMode = 'edit' | 'buyer';

export type DueStatus = 'valid' | 'due-soon' | 'action-needed';

export type WarrantyStatus = 'active' | 'expiring' | 'expired' | 'none';

export type Selection = { kind: 'room'; id: string } | { kind: 'pin'; id: string };
