import { Footprints, Layers, MapPin, Maximize2, Plus, Trash2, Trees, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Recipe } from '../hooks/useProperty';
import { PIN_META, PIN_TYPES } from '../lib/constants';
import type { Floor, FloorKind, PinType, Property, Selection } from '../types/property';
import { sortPins } from './EmergencyPanel';
import { FloorPlanCanvas } from './FloorPlanCanvas';
import { Button, Card, SectionHeader, cx } from './ui';

interface Props {
  property: Property;
  editable: boolean;
  update: (recipe: Recipe) => void;
  activeFloorId: string;
  onFloorChange: (id: string) => void;
  selected: Selection | null;
  onSelect: (sel: Selection) => void;
  onAddRoom: (floor: Floor) => void;
  onDropPin: (floor: Floor, type: PinType) => void;
  onAddFloor: () => void;
}

const ZOOMS = [1, 1.35, 1.75, 2.25];

export function FloorPlanSection({ property, editable, update, activeFloorId, onFloorChange, selected, onSelect, onAddRoom, onDropPin, onAddFloor }: Props) {
  const floor = property.floors.find((f) => f.id === activeFloorId) ?? property.floors[0];
  const rooms = property.rooms.filter((r) => r.floorId === floor.id);
  const pins = property.pins.filter((p) => p.floorId === floor.id);
  const [zoomIdx, setZoomIdx] = useState(0);
  const [pinMenu, setPinMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pinMenu) return;
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setPinMenu(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [pinMenu]);

  const setFloor = <K extends keyof Floor>(key: K, value: Floor[K]) =>
    update((d) => {
      const f = d.floors.find((x) => x.id === floor.id);
      if (f) f[key] = value;
    });

  const deleteFloor = () => {
    if (property.floors.length <= 1) return;
    const count = rooms.length + pins.length;
    if (!window.confirm(`Delete “${floor.name}”${count ? ` and its ${count} rooms/pins` : ''}? This can’t be undone.`)) return;
    const next = property.floors.find((f) => f.id !== floor.id);
    update((d) => {
      d.floors = d.floors.filter((f) => f.id !== floor.id);
      d.rooms = d.rooms.filter((r) => r.floorId !== floor.id);
      d.pins = d.pins.filter((p) => p.floorId !== floor.id);
    });
    if (next) onFloorChange(next.id);
  };

  const zoom = ZOOMS[zoomIdx];

  return (
    <section id="walk" className="scroll-mt-20">
      <SectionHeader
        icon={Footprints}
        eyebrow="Walk the house"
        title="Interactive floor plan"
        subtitle={
          editable
            ? 'Drag rooms to arrange them, pull the teal corner to resize, and drag pins to their exact spot. Tap a room to open its specs.'
            : 'Tap any room for paint colours, appliances and work history — or a pin for shut-off instructions.'
        }
        actions={
          editable && (
            <>
              <Button variant="primary" icon={Plus} onClick={() => onAddRoom(floor)}>
                Add Room
              </Button>
              <div className="relative" ref={menuRef}>
                <Button variant="amber" icon={MapPin} onClick={() => setPinMenu((v) => !v)} aria-expanded={pinMenu} aria-haspopup="menu">
                  Drop Utility Pin
                </Button>
                {pinMenu && (
                  <div role="menu" className="absolute right-0 z-20 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                    {PIN_TYPES.map((t) => {
                      const meta = PIN_META[t];
                      const Icon = meta.icon;
                      return (
                        <button
                          key={t}
                          role="menuitem"
                          type="button"
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                          onClick={() => {
                            setPinMenu(false);
                            onDropPin(floor, t);
                          }}
                        >
                          <span className="grid size-6 place-items-center rounded-full text-white" style={{ backgroundColor: meta.color }}>
                            <Icon className="size-3.5" aria-hidden />
                          </span>
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )
        }
      />

      <Card className="overflow-hidden">
        {/* Floor tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 pt-2">
          {property.floors.map((f) => {
            const active = f.id === floor.id;
            const Icon = f.kind === 'exterior' ? Trees : Layers;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onFloorChange(f.id)}
                className={cx(
                  '-mb-px flex shrink-0 items-center gap-1.5 rounded-t-lg border px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'border-slate-200 border-b-white bg-white text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800',
                )}
                aria-current={active ? 'true' : undefined}
              >
                <Icon className={cx('size-4', active ? 'text-teal-600' : 'text-slate-400')} aria-hidden />
                {f.name}
              </button>
            );
          })}
          {editable && (
            <button type="button" onClick={onAddFloor} className="mb-1 ml-1 flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium text-teal-700 hover:bg-teal-50">
              <Plus className="size-4" aria-hidden /> Add floor
            </button>
          )}
        </div>

        {editable && (
          <div className="grid grid-cols-2 items-end gap-3 border-b border-slate-200 px-4 py-3 sm:flex sm:flex-wrap">
            <label className="col-span-2 flex flex-col gap-1 sm:w-56">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Floor name</span>
              <input className="h-9 rounded-lg border border-slate-300 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20" value={floor.name} onChange={(e) => setFloor('name', e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Type</span>
              <select className="h-9 rounded-lg border border-slate-300 px-2 text-sm" value={floor.kind} onChange={(e) => setFloor('kind', e.target.value as FloorKind)}>
                <option value="interior">Interior</option>
                <option value="exterior">Exterior / Garden</option>
              </select>
            </label>
            <DimInput label="Width (m)" value={floor.width} min={Math.max(3, ...rooms.map((r) => r.x + r.w))} onChange={(v) => setFloor('width', v)} />
            <DimInput label="Depth (m)" value={floor.height} min={Math.max(3, ...rooms.map((r) => r.y + r.h))} onChange={(v) => setFloor('height', v)} />
            <Button variant="danger" size="sm" icon={Trash2} onClick={deleteFloor} disabled={property.floors.length <= 1} className="h-9 sm:ml-auto">
              Delete floor
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_17rem]">
          {/* Canvas */}
          <div className="relative border-b border-slate-200 lg:border-b-0 lg:border-r">
            <div className="absolute right-3 top-3 z-10 flex overflow-hidden rounded-lg border border-slate-200 bg-white/95 shadow-sm">
              <button type="button" className="grid size-8 place-items-center text-slate-600 hover:bg-slate-50 disabled:opacity-30" onClick={() => setZoomIdx((i) => Math.max(0, i - 1))} disabled={zoomIdx === 0} aria-label="Zoom out">
                <ZoomOut className="size-4" aria-hidden />
              </button>
              <button type="button" className="grid h-8 place-items-center border-x border-slate-200 px-2 font-mono text-[11px] text-slate-600 hover:bg-slate-50" onClick={() => setZoomIdx(0)} aria-label="Fit to width">
                {zoomIdx === 0 ? <Maximize2 className="size-3.5" aria-hidden /> : `${Math.round(zoom * 100)}%`}
              </button>
              <button type="button" className="grid size-8 place-items-center text-slate-600 hover:bg-slate-50 disabled:opacity-30" onClick={() => setZoomIdx((i) => Math.min(ZOOMS.length - 1, i + 1))} disabled={zoomIdx === ZOOMS.length - 1} aria-label="Zoom in">
                <ZoomIn className="size-4" aria-hidden />
              </button>
            </div>
            <div className="max-h-[72vh] overflow-auto bg-white p-3 sm:p-5">
              <FloorPlanCanvas
                floor={floor}
                rooms={rooms}
                pins={pins}
                editable={editable}
                selected={selected}
                onSelect={onSelect}
                onRoomChange={(id, patch) =>
                  update((d) => {
                    const r = d.rooms.find((x) => x.id === id);
                    if (r) Object.assign(r, patch);
                  })
                }
                onPinChange={(id, patch) =>
                  update((d) => {
                    const p = d.pins.find((x) => x.id === id);
                    if (p) Object.assign(p, patch);
                  })
                }
                className="mx-auto block h-auto"
                style={{ width: `${zoom * 100}%`, minWidth: `${Math.round(440 * zoom)}px`, maxWidth: zoomIdx === 0 ? `${Math.max(760, floor.width * 95)}px` : undefined }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 px-4 py-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-amber-600" /> Emergency isolation
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-teal-600" /> Utility point
              </span>
              <span className="font-mono">Grid: 1 m · snaps to 0.1 m</span>
            </div>
          </div>

          {/* Side list */}
          <aside className="bg-slate-50 p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Rooms on {floor.name} <span className="text-slate-400">({rooms.length})</span>
            </h3>
            <ul className="mt-2 space-y-1">
              {rooms.length === 0 && <li className="text-sm text-slate-400">No rooms yet.</li>}
              {rooms.map((r) => {
                const active = selected?.kind === 'room' && selected.id === r.id;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => onSelect({ kind: 'room', id: r.id })}
                      className={cx('flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors', active ? 'bg-white text-slate-900 shadow-sm ring-1 ring-teal-600/40' : 'text-slate-700 hover:bg-white')}
                    >
                      <span className="size-3 shrink-0 rounded-sm ring-1 ring-slate-900/20" style={{ backgroundColor: r.finishes.walls.colour ? r.finishes.walls.hex : '#FFFFFF' }} />
                      <span className="flex-1 truncate font-medium">{r.name}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {(r.w * r.h).toFixed(1)} m²
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Pins <span className="text-slate-400">({pins.length})</span>
            </h3>
            <ul className="mt-2 space-y-1">
              {pins.length === 0 && <li className="text-sm text-slate-400">No utility pins on this floor.</li>}
              {sortPins(pins).map((p) => {
                const meta = PIN_META[p.type];
                const Icon = meta.icon;
                const active = selected?.kind === 'pin' && selected.id === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onSelect({ kind: 'pin', id: p.id })}
                      className={cx('flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors', active ? 'bg-white shadow-sm ring-1 ring-amber-500/40' : 'text-slate-700 hover:bg-white')}
                    >
                      <span className="grid size-5 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: meta.color }}>
                        <Icon className="size-3" aria-hidden />
                      </span>
                      <span className="flex-1 truncate">{p.label || meta.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </Card>
    </section>
  );
}

function DimInput({ label, value, min, onChange }: { label: string; value: number; min: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const n = Number(text);
    const v = Number.isFinite(n) ? Math.min(60, Math.max(Math.ceil(min * 10) / 10, Math.round(n * 10) / 10)) : value;
    setText(String(v));
    if (v !== value) onChange(v);
  };
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step={0.5}
        className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm sm:w-24 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
      />
    </label>
  );
}
