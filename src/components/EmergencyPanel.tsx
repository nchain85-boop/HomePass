import { ChevronRight, ShieldAlert } from 'lucide-react';
import { PIN_META } from '../lib/constants';
import type { Property, UtilityPin } from '../types/property';
import { EmptyState, SectionHeader, cx } from './ui';

interface Props {
  property: Property;
  onOpenPin: (pin: UtilityPin) => void;
}

export function sortPins(pins: UtilityPin[]): UtilityPin[] {
  return [...pins].sort((a, b) => PIN_META[a.type].priority - PIN_META[b.type].priority);
}

export function EmergencyPanel({ property, onOpenPin }: Props) {
  const pins = sortPins(property.pins);
  const floorName = (id: string) => property.floors.find((f) => f.id === id)?.name ?? '';

  return (
    <section id="shutoffs" className="scroll-mt-20">
      <SectionHeader
        icon={ShieldAlert}
        eyebrow="In an emergency"
        title="Emergency shut-offs & utility points"
        subtitle="Know where to isolate water, power and gas before you need to. Tap any card to see it on the plan."
      />
      {pins.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="No utility pins yet">
          Switch to Edit Mode and use “Drop Utility Pin” on the floor plan.
        </EmptyState>
      ) : (
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
          {pins.map((pin) => {
            const meta = PIN_META[pin.type];
            const Icon = meta.icon;
            const amber = meta.tone === 'amber';
            return (
              <li key={pin.id} className="w-[80%] shrink-0 snap-start sm:w-auto">
                <button
                  type="button"
                  onClick={() => onOpenPin(pin)}
                  className={cx(
                    'group flex h-full w-full flex-col rounded-xl border bg-white p-4 text-left transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-teal-600',
                    amber ? 'border-amber-200 hover:border-amber-400' : 'border-slate-200 hover:border-teal-400',
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: meta.color }}>
                      <Icon className="size-[18px]" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{pin.label || meta.label}</p>
                      <p className="text-xs text-slate-500">
                        {meta.label} · {floorName(pin.floorId)}
                      </p>
                    </div>
                    <ChevronRight className="ml-auto size-4 shrink-0 text-slate-300 group-hover:text-slate-500" aria-hidden />
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-snug text-slate-700">{pin.location || 'Location not recorded yet.'}</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
