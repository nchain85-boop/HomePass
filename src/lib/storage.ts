import { createSampleProperty } from '../data/sampleProperty';
import type {
  Appliance,
  ComplianceItem,
  Floor,
  Property,
  Room,
  RoomFinishes,
  UtilityPin,
  UtilitySupplier,
  WorkRecord,
} from '../types/property';
import { uid } from './ids';

export const STORAGE_KEY = 'homepass:property:v1';
export const MODE_KEY = 'homepass:mode';
export const FILE_EXTENSION = '.homepass.json';

type Json = Record<string, unknown>;

const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

export function emptyFinishes(): RoomFinishes {
  const blankPaint = { brand: '', colour: '', code: '', finish: '', hex: '#FFFFFF' };
  return {
    walls: { ...blankPaint },
    ceiling: { ...blankPaint },
    woodwork: { ...blankPaint },
    flooring: { type: '', supplier: '', notes: '' },
    windows: { type: '', supplier: '', installed: '', notes: '' },
  };
}

function normaliseFinishes(raw: unknown): RoomFinishes {
  const base = emptyFinishes();
  if (!isObj(raw)) return base;
  const paintOf = (v: unknown, b: RoomFinishes['walls']) =>
    isObj(v)
      ? { brand: str(v.brand), colour: str(v.colour), code: str(v.code), finish: str(v.finish), hex: str(v.hex, b.hex) || b.hex }
      : b;
  const fl = isObj(raw.flooring) ? raw.flooring : {};
  const wi = isObj(raw.windows) ? raw.windows : {};
  return {
    walls: paintOf(raw.walls, base.walls),
    ceiling: paintOf(raw.ceiling, base.ceiling),
    woodwork: paintOf(raw.woodwork, base.woodwork),
    flooring: { type: str(fl.type), supplier: str(fl.supplier), notes: str(fl.notes) },
    windows: { type: str(wi.type), supplier: str(wi.supplier), installed: str(wi.installed), notes: str(wi.notes) },
  };
}

function normaliseAppliance(v: unknown): Appliance | null {
  if (!isObj(v)) return null;
  return {
    id: str(v.id) || uid('app'),
    name: str(v.name, 'Appliance'),
    brand: str(v.brand),
    model: str(v.model),
    serial: str(v.serial),
    installDate: str(v.installDate),
    warrantyExpiry: str(v.warrantyExpiry),
    manualUrl: str(v.manualUrl),
    notes: str(v.notes),
  };
}

function normaliseWork(v: unknown): WorkRecord | null {
  if (!isObj(v)) return null;
  return {
    id: str(v.id) || uid('wr'),
    date: str(v.date),
    kind: oneOf(v.kind, ['Repair', 'Renovation', 'Installation', 'Maintenance', 'Certificate'] as const, 'Repair'),
    title: str(v.title),
    details: str(v.details),
    contractor: str(v.contractor),
    contractorPhone: str(v.contractorPhone),
    cost: typeof v.cost === 'number' && Number.isFinite(v.cost) ? v.cost : null,
  };
}

const notNull = <T,>(v: T | null): v is T => v !== null;

/**
 * Validates and repairs an unknown object (from localStorage or an imported
 * file) into a complete Property. Throws when the input is not a HomePass file.
 */
export function normaliseProperty(raw: unknown): Property {
  if (!isObj(raw)) throw new Error('File is not a valid JSON object.');
  if (raw.format !== 'homepass') throw new Error('This file is not a HomePass handover bundle.');

  const floors: Floor[] = arr(raw.floors)
    .filter(isObj)
    .map((f) => ({
      id: str(f.id) || uid('floor'),
      name: str(f.name, 'Floor'),
      kind: oneOf(f.kind, ['interior', 'exterior'] as const, 'interior'),
      width: Math.max(3, num(f.width, 10)),
      height: Math.max(3, num(f.height, 10)),
    }));
  if (floors.length === 0) throw new Error('The file contains no floors.');
  const floorIds = new Set(floors.map((f) => f.id));

  const rooms: Room[] = arr(raw.rooms)
    .filter(isObj)
    .filter((r) => floorIds.has(str(r.floorId)))
    .map((r) => ({
      id: str(r.id) || uid('room'),
      floorId: str(r.floorId),
      name: str(r.name, 'Room'),
      x: num(r.x),
      y: num(r.y),
      w: Math.max(0.5, num(r.w, 3)),
      h: Math.max(0.5, num(r.h, 3)),
      finishes: normaliseFinishes(r.finishes),
      appliances: arr(r.appliances).map(normaliseAppliance).filter(notNull),
      history: arr(r.history).map(normaliseWork).filter(notNull),
      notes: str(r.notes),
    }));

  const pins: UtilityPin[] = arr(raw.pins)
    .filter(isObj)
    .filter((p) => floorIds.has(str(p.floorId)))
    .map((p) => ({
      id: str(p.id) || uid('pin'),
      floorId: str(p.floorId),
      type: oneOf(
        p.type,
        ['stopcock', 'consumer-unit', 'boiler', 'gas-meter', 'electric-meter', 'alarm-panel', 'other'] as const,
        'other',
      ),
      label: str(p.label),
      x: num(p.x),
      y: num(p.y),
      location: str(p.location),
      instructions: str(p.instructions),
    }));

  const compliance: ComplianceItem[] = arr(raw.compliance)
    .filter(isObj)
    .map((c) => ({
      id: str(c.id) || uid('cmp'),
      title: str(c.title, 'Certificate'),
      category: oneOf(
        c.category,
        ['Gas', 'Electrical', 'Windows', 'Roof & Gutters', 'Fire Safety', 'Energy', 'Other'] as const,
        'Other',
      ),
      lastCompleted: str(c.lastCompleted),
      nextDue: str(c.nextDue),
      intervalMonths: typeof c.intervalMonths === 'number' ? c.intervalMonths : null,
      provider: str(c.provider),
      reference: str(c.reference),
      notes: str(c.notes),
    }));

  const ov = isObj(raw.overview) ? raw.overview : {};
  const ut = isObj(ov.utilities) ? ov.utilities : {};
  const utility = (v: unknown): UtilitySupplier =>
    isObj(v) ? { supplier: str(v.supplier), reference: str(v.reference), notes: str(v.notes) } : { supplier: '', reference: '', notes: '' };
  const ho = isObj(raw.handover) ? raw.handover : {};

  return {
    format: 'homepass',
    version: 1,
    id: str(raw.id) || uid('prop'),
    updatedAt: str(raw.updatedAt, new Date().toISOString()),
    overview: {
      address: str(ov.address),
      postcode: str(ov.postcode),
      propertyType: oneOf(
        ov.propertyType,
        ['Detached', 'Semi-Detached', 'Terraced', 'End of Terrace', 'Flat', 'Maisonette', 'Bungalow', 'Cottage', 'Other'] as const,
        'Other',
      ),
      tenure: oneOf(ov.tenure, ['Freehold', 'Leasehold', 'Share of Freehold', 'Commonhold'] as const, 'Freehold'),
      leaseNotes: str(ov.leaseNotes),
      bedrooms: num(ov.bedrooms),
      bathrooms: num(ov.bathrooms),
      yearBuilt: str(ov.yearBuilt),
      epcRating: oneOf(ov.epcRating, ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const, 'D'),
      epcScore: num(ov.epcScore, 60),
      epcExpiry: str(ov.epcExpiry),
      councilTaxBand: oneOf(ov.councilTaxBand, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] as const, 'D'),
      councilAuthority: str(ov.councilAuthority),
      utilities: {
        gas: utility(ut.gas),
        electric: utility(ut.electric),
        water: utility(ut.water),
        broadband: utility(ut.broadband),
      },
    },
    handover: {
      sellerName: str(ho.sellerName),
      sellerContact: str(ho.sellerContact),
      handoverDate: str(ho.handoverDate),
      welcomeMessage: str(ho.welcomeMessage),
    },
    floors,
    rooms,
    pins,
    compliance,
  };
}

export function createBlankProperty(): Property {
  const blankUtility = { supplier: '', reference: '', notes: '' };
  return {
    format: 'homepass',
    version: 1,
    id: uid('prop'),
    updatedAt: new Date().toISOString(),
    overview: {
      address: '',
      postcode: '',
      propertyType: 'Semi-Detached',
      tenure: 'Freehold',
      leaseNotes: '',
      bedrooms: 3,
      bathrooms: 1,
      yearBuilt: '',
      epcRating: 'D',
      epcScore: 60,
      epcExpiry: '',
      councilTaxBand: 'C',
      councilAuthority: '',
      utilities: { gas: { ...blankUtility }, electric: { ...blankUtility }, water: { ...blankUtility }, broadband: { ...blankUtility } },
    },
    handover: { sellerName: '', sellerContact: '', handoverDate: '', welcomeMessage: '' },
    floors: [
      { id: uid('floor'), name: 'Ground Floor', kind: 'interior', width: 10, height: 10 },
      { id: uid('floor'), name: 'First Floor', kind: 'interior', width: 10, height: 10 },
      { id: uid('floor'), name: 'Exterior / Garden', kind: 'exterior', width: 12, height: 20 },
    ],
    rooms: [],
    pins: [],
    compliance: [],
  };
}

export function loadProperty(): Property {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normaliseProperty(JSON.parse(raw));
  } catch (err) {
    console.warn('[HomePass] Stored data unreadable — loading sample property.', err);
  }
  return createSampleProperty();
}

export function saveProperty(property: Property): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(property));
    return true;
  } catch (err) {
    console.warn('[HomePass] Could not save to localStorage.', err);
    return false;
  }
}

export function loadMode(): 'edit' | 'buyer' {
  try {
    return localStorage.getItem(MODE_KEY) === 'buyer' ? 'buyer' : 'edit';
  } catch {
    return 'edit';
  }
}

export function saveMode(mode: 'edit' | 'buyer'): void {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* storage unavailable — mode simply won't persist */
  }
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'property'
  );
}

export function exportProperty(property: Property): string {
  const bundle = { ...property, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const filename = `${slugify(`${property.overview.address} ${property.overview.postcode}`)}${FILE_EXTENSION}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export async function readPropertyFile(file: File): Promise<Property> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file isn’t valid JSON.');
  }
  return normaliseProperty(parsed);
}
