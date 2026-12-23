import type { Recipe } from '../hooks/useProperty';
import { PIN_META, PIN_TYPES } from '../lib/constants';
import { PinIcon } from './symbols';
import type { PinType, Property, UtilityPin } from '../types/property';
import { Drawer } from './Drawer';
import { Button, Field, SelectField } from './ui';

interface Props {
  pin: UtilityPin | null;
  property: Property;
  editable: boolean;
  update: (recipe: Recipe) => void;
  onClose: () => void;
}

export function PinDrawer({ pin, property, editable, update, onClose }: Props) {
  if (!pin) return null;
  const meta = PIN_META[pin.type];
  const floor = property.floors.find((f) => f.id === pin.floorId);
  const labelToType = Object.fromEntries(PIN_TYPES.map((t) => [PIN_META[t].label, t])) as Record<string, PinType>;

  const set = <K extends keyof UtilityPin>(key: K, value: UtilityPin[K]) =>
    update((d) => {
      const p = d.pins.find((x) => x.id === pin.id);
      if (p) p[key] = value;
    });

  const remove = () => {
    if (!window.confirm(`Delete the “${pin.label || meta.label}” pin?`)) return;
    update((d) => {
      d.pins = d.pins.filter((p) => p.id !== pin.id);
    });
    onClose();
  };

  return (
    <Drawer
      open
      onClose={onClose}
      accent={
        <PinIcon type={pin.type} size={44} className="shrink-0" />
      }
      title={editable ? <input className="w-full rounded-md border border-line-strong px-2 py-1 text-lg font-semibold focus:border-teal-600 focus:outline-none" value={pin.label} placeholder={meta.label} onChange={(e) => set('label', e.target.value)} aria-label="Pin label" /> : pin.label || meta.label}
      subtitle={
        <span>
          {meta.label}, {floor?.name.toLowerCase()}
        </span>
      }
      footer={
        editable ? (
          <div className="flex justify-between gap-2">
            <Button variant="danger" size="sm" onClick={remove}>
              Delete pin
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-5 p-5">
        {meta.tone === 'amber' && (
          <div className="border-l-[3px] border-amber-600 bg-amber-50 py-3 pl-4 pr-3 text-[14px] leading-6 text-amber-950">
            <p>This is an emergency isolation point. Make sure everyone in the household knows where it is.</p>
          </div>
        )}
        {editable && (
          <SelectField
            label="Pin type"
            value={meta.label}
            options={PIN_TYPES.map((t) => PIN_META[t].label)}
            onChange={(label) => set('type', labelToType[label])}
            editable
          />
        )}
        <div className="rounded-[3px] border border-line p-4">
          <p className="mb-2 text-[15px] font-semibold text-slate-900">
            Exact location
          </p>
          <Field label="Where to find it" value={pin.location} onChange={(v) => set('location', v)} editable={editable} multiline placeholder="e.g. Under kitchen sink behind false panel" />
        </div>
        <div className="rounded-[3px] border border-line p-4">
          <p className="mb-2 text-[15px] font-semibold text-slate-900">How to shut it off or reset it</p>
          <Field label="Step by step" value={pin.instructions} onChange={(v) => set('instructions', v)} editable={editable} multiline placeholder="1. Turn clockwise until it stops…" />
        </div>
        {editable && <p className="text-xs text-slate-500">Tip: close this panel and drag the pin on the plan to its exact position.</p>}
      </div>
    </Drawer>
  );
}
