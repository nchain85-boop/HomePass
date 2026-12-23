import { MapPin } from 'lucide-react';
import { PIN_META } from '../lib/constants';
import type { Property, UtilityPin } from '../types/property';
import { EmptyState, SectionHeader } from './ui';

interface Props {
  property: Property;
  onOpenPin: (pin: UtilityPin) => void;
}

export function sortPins(pins: UtilityPin[]): UtilityPin[] {
  return [...pins].sort((a, b) => PIN_META[a.type].priority - PIN_META[b.type].priority);
}

/**
 * A ruled schedule rather than cards: in an emergency nobody should have to
 * open anything to read where the stopcock is or how to turn it.
 */
export function EmergencyPanel({ property, onOpenPin }: Props) {
  const pins = sortPins(property.pins);
  const floorName = (id: string) => property.floors.find((f) => f.id === id)?.name ?? '';
  const urgent = pins.filter((p) => PIN_META[p.type].tone === 'amber');
  const other = pins.filter((p) => PIN_META[p.type].tone !== 'amber');

  return (
    <section id="shutoffs" aria-labelledby="shutoffs-title" className="scroll-mt-20">
      <SectionHeader id="shutoffs-title" title="If something goes wrong" subtitle="Where to turn off the water, power and gas, and how. Gas emergency: 0800 111 999. Power cut: 105." />
      {pins.length === 0 ? (
        <EmptyState icon={MapPin} title="No shut-offs recorded yet">
          In Edit Mode, use “Drop utility pin” on the floor plan.
        </EmptyState>
      ) : (
        <>
          <PinList pins={urgent} floorName={floorName} onOpenPin={onOpenPin} showSteps />
          {other.length > 0 && (
            <>
              <h3 className="mb-1 mt-8 text-[15px] font-semibold text-slate-900">Other utility points</h3>
              <PinList pins={other} floorName={floorName} onOpenPin={onOpenPin} />
            </>
          )}
        </>
      )}
    </section>
  );
}

function PinList({ pins, floorName, onOpenPin, showSteps }: { pins: UtilityPin[]; floorName: (id: string) => string; onOpenPin: (p: UtilityPin) => void; showSteps?: boolean }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {pins.map((pin) => {
        const meta = PIN_META[pin.type];
        const Icon = meta.icon;
        return (
          <li key={pin.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-5 md:grid-cols-[2.5rem_minmax(0,16rem)_minmax(0,1fr)_auto] md:gap-x-6">
            <span className="grid size-10 place-items-center rounded-full text-white" style={{ backgroundColor: meta.color }}>
              <Icon className="size-5" strokeWidth={2} aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="text-[17px] font-semibold leading-snug text-slate-900">{pin.label || meta.label}</h3>
              <p className="mt-0.5 text-[14px] text-slate-600">
                {meta.label}, {floorName(pin.floorId).toLowerCase()}
              </p>
            </div>
            <div className="col-start-2 mt-3 min-w-0 md:col-start-auto md:mt-0">
              <p className="text-[15px] leading-6 text-slate-900">{pin.location || 'Location not recorded yet.'}</p>
              {showSteps && pin.instructions && <p className="mt-2 max-w-[70ch] whitespace-pre-line text-[15px] leading-6 text-slate-700">{pin.instructions}</p>}
            </div>
            <button
              type="button"
              onClick={() => onOpenPin(pin)}
              className="col-start-2 mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 self-start justify-self-start text-[14px] font-medium text-teal-700 underline decoration-teal-600/40 underline-offset-4 hover:decoration-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 md:col-start-auto md:mt-0 md:min-h-0"
            >
              <MapPin className="size-4" strokeWidth={1.75} aria-hidden />
              Show on plan
            </button>
          </li>
        );
      })}
    </ul>
  );
}
