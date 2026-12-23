import {
  Droplets,
  Flame,
  Gauge,
  MapPin,
  PlugZap,
  Siren,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  ComplianceCategory,
  CouncilTaxBand,
  EpcRating,
  PinType,
  PropertyType,
  Tenure,
  UtilityKind,
  WorkKind,
} from '../types/property';

export const PROPERTY_TYPES: PropertyType[] = [
  'Detached',
  'Semi-Detached',
  'Terraced',
  'End of Terrace',
  'Flat',
  'Maisonette',
  'Bungalow',
  'Cottage',
  'Other',
];

export const TENURES: Tenure[] = ['Freehold', 'Leasehold', 'Share of Freehold', 'Commonhold'];

export const EPC_RATINGS: EpcRating[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export const EPC_COLOURS: Record<EpcRating, string> = {
  A: '#008054',
  B: '#19B459',
  C: '#8DCE46',
  D: '#FFD500',
  E: '#FCAA65',
  F: '#EF8023',
  G: '#E9153B',
};

export const COUNCIL_TAX_BANDS: CouncilTaxBand[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export const UTILITY_LABELS: Record<UtilityKind, string> = {
  gas: 'Gas',
  electric: 'Electricity',
  water: 'Water',
  broadband: 'Broadband',
};

export const UTILITY_KINDS: UtilityKind[] = ['gas', 'electric', 'water', 'broadband'];

export const WORK_KINDS: WorkKind[] = ['Repair', 'Renovation', 'Installation', 'Maintenance', 'Certificate'];

export const COMPLIANCE_CATEGORIES: ComplianceCategory[] = [
  'Gas',
  'Electrical',
  'Windows',
  'Roof & Gutters',
  'Fire Safety',
  'Energy',
  'Other',
];

export interface PinMeta {
  label: string;
  short: string;
  icon: LucideIcon;
  /** Amber = isolate in an emergency; teal = utility reference point. */
  tone: 'amber' | 'teal';
  color: string;
  priority: number;
}

export const PIN_META: Record<PinType, PinMeta> = {
  stopcock: { label: 'Water stopcock', short: 'Stopcock', icon: Droplets, tone: 'amber', color: '#D97706', priority: 1 },
  'consumer-unit': { label: 'Consumer unit (fuse box)', short: 'Fuse box', icon: Zap, tone: 'amber', color: '#D97706', priority: 2 },
  'gas-meter': { label: 'Gas meter and shut-off', short: 'Gas meter', icon: Gauge, tone: 'amber', color: '#D97706', priority: 3 },
  boiler: { label: 'Boiler', short: 'Boiler', icon: Flame, tone: 'teal', color: '#0D9488', priority: 4 },
  'electric-meter': { label: 'Electricity meter', short: 'Elec. meter', icon: PlugZap, tone: 'teal', color: '#0D9488', priority: 5 },
  'alarm-panel': { label: 'Alarm panel', short: 'Alarm', icon: Siren, tone: 'teal', color: '#0D9488', priority: 6 },
  other: { label: 'Other utility point', short: 'Other', icon: MapPin, tone: 'teal', color: '#0D9488', priority: 7 },
};

export const PIN_TYPES = Object.keys(PIN_META) as PinType[];
