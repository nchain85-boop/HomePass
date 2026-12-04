import { BookOpen, ExternalLink, History, Paintbrush, Phone, Plus, Refrigerator, Trash2, Wrench } from 'lucide-react';
import { useState } from 'react';
import type { Recipe } from '../hooks/useProperty';
import { WORK_KINDS } from '../lib/constants';
import { formatCurrency, formatDate, todayIso, warrantyStatus } from '../lib/dates';
import { uid } from '../lib/ids';
import type { Appliance, PaintSpec, PaintSurface, Property, Room, WorkRecord } from '../types/property';
import { Drawer } from './Drawer';
import { Button, EmptyState, Field, SelectField, WarrantyBadge, cx } from './ui';

type Tab = 'finishes' | 'appliances' | 'history';

interface Props {
  room: Room | null;
  property: Property;
  editable: boolean;
  update: (recipe: Recipe) => void;
  onClose: () => void;
}

export function RoomDrawer({ room, property, editable, update, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('finishes');
  if (!room) return null;
  const floor = property.floors.find((f) => f.id === room.floorId);

  const mutate = (fn: (r: Room) => void) =>
    update((d) => {
      const r = d.rooms.find((x) => x.id === room.id);
      if (r) fn(r);
    });

  const remove = () => {
    if (!window.confirm(`Delete “${room.name}” and all of its specs, appliances and history?`)) return;
    update((d) => {
      d.rooms = d.rooms.filter((r) => r.id !== room.id);
    });
    onClose();
  };

  const tabs: { id: Tab; label: string; icon: typeof Paintbrush; count?: number }[] = [
    { id: 'finishes', label: 'Finishes', icon: Paintbrush },
    { id: 'appliances', label: 'Appliances', icon: Refrigerator, count: room.appliances.length },
    { id: 'history', label: 'History', icon: History, count: room.history.length },
  ];

  return (
    <Drawer
      open
      onClose={onClose}
      accent={<span className="mt-1 size-9 shrink-0 rounded-lg ring-1 ring-slate-900/15" style={{ backgroundColor: room.finishes.walls.colour ? room.finishes.walls.hex : '#F8FAFC' }} aria-hidden />}
      title={editable ? <input className="w-full rounded-md border border-slate-300 px-2 py-1 text-lg font-semibold focus:border-teal-600 focus:outline-none" value={room.name} onChange={(e) => mutate((r) => (r.name = e.target.value))} aria-label="Room name" /> : room.name}
      subtitle={
        <span>
          {floor?.name} · <span className="font-mono text-teal-700">{room.w.toFixed(1)} × {room.h.toFixed(1)} m</span> · <span className="font-mono">{(room.w * room.h).toFixed(1)} m²</span>
        </span>
      }
      footer={
        editable ? (
          <div className="flex justify-between gap-2">
            <Button variant="danger" size="sm" icon={Trash2} onClick={remove}>
              Delete room
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className="sticky top-0 z-10 flex gap-1 border-b border-slate-200 bg-white px-3 pt-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cx(
              '-mb-px flex min-w-0 flex-1 items-center justify-center gap-1.5 border-b-2 px-1.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm',
              tab === t.id ? 'border-teal-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800',
            )}
          >
            <t.icon className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{t.label}</span>
            {t.count !== undefined && <span className="rounded-full bg-slate-100 px-1.5 font-mono text-[10px] text-slate-600">{t.count}</span>}
          </button>
        ))}
      </div>

      <div className="p-5">
        {tab === 'finishes' && <FinishesTab room={room} editable={editable} mutate={mutate} />}
        {tab === 'appliances' && <AppliancesTab room={room} editable={editable} mutate={mutate} />}
        {tab === 'history' && <HistoryTab room={room} editable={editable} mutate={mutate} />}
      </div>
    </Drawer>
  );
}

type Mutate = (fn: (r: Room) => void) => void;

/* ─── Finishes ────────────────────────────────────────────────────────── */

const SURFACES: { key: PaintSurface; label: string }[] = [
  { key: 'walls', label: 'Walls' },
  { key: 'ceiling', label: 'Ceiling' },
  { key: 'woodwork', label: 'Woodwork' },
];

function FinishesTab({ room, editable, mutate }: { room: Room; editable: boolean; mutate: Mutate }) {
  const f = room.finishes;
  return (
    <div className="space-y-4">
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-teal-700">Paint</h4>
        <div className="space-y-3">
          {SURFACES.map(({ key, label }) => (
            <PaintCard
              key={key}
              label={label}
              spec={f[key]}
              editable={editable}
              onChange={(field, value) =>
                mutate((r) => {
                  r.finishes[key][field] = value;
                })
              }
            />
          ))}
        </div>
      </div>

      <SpecCard title="Flooring">
        <Field label="Type" value={f.flooring.type} onChange={(v) => mutate((r) => (r.finishes.flooring.type = v))} editable={editable} />
        <Field label="Supplier / range" value={f.flooring.supplier} onChange={(v) => mutate((r) => (r.finishes.flooring.supplier = v))} editable={editable} />
        <Field label="Care & spares" value={f.flooring.notes} onChange={(v) => mutate((r) => (r.finishes.flooring.notes = v))} editable={editable} multiline />
      </SpecCard>

      <SpecCard title="Windows & doors">
        <Field label="Specification" value={f.windows.type} onChange={(v) => mutate((r) => (r.finishes.windows.type = v))} editable={editable} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_10rem]">
          <Field label="Supplier / installer" value={f.windows.supplier} onChange={(v) => mutate((r) => (r.finishes.windows.supplier = v))} editable={editable} />
          <Field label="Installed" type="date" value={f.windows.installed} onChange={(v) => mutate((r) => (r.finishes.windows.installed = v))} editable={editable} display={formatDate(f.windows.installed)} />
        </div>
        <Field label="Notes" value={f.windows.notes} onChange={(v) => mutate((r) => (r.finishes.windows.notes = v))} editable={editable} multiline />
      </SpecCard>

      <SpecCard title="Room notes">
        <Field label="Anything a new owner should know" value={room.notes} onChange={(v) => mutate((r) => (r.notes = v))} editable={editable} multiline />
      </SpecCard>
    </div>
  );
}

function PaintCard({ label, spec, editable, onChange }: { label: string; spec: PaintSpec; editable: boolean; onChange: (field: keyof PaintSpec, value: string) => void }) {
  if (!editable) {
    return (
      <div className="flex items-stretch overflow-hidden rounded-xl border border-slate-200">
        <div className="w-16 shrink-0 border-r border-slate-200" style={{ backgroundColor: spec.colour ? spec.hex : '#F8FAFC' }} aria-hidden />
        <div className="min-w-0 flex-1 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          {spec.colour ? (
            <>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{spec.colour}</p>
              <p className="text-xs text-slate-600">
                {spec.brand}
                {spec.code && <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">{spec.code}</span>}
              </p>
              {spec.finish && <p className="mt-1 text-xs text-slate-500">{spec.finish}</p>}
            </>
          ) : (
            <p className="mt-0.5 text-sm text-slate-400">Not recorded</p>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <label className="flex items-center gap-2 text-[11px] text-slate-500">
          Swatch
          <input type="color" value={spec.hex || '#FFFFFF'} onChange={(e) => onChange('hex', e.target.value.toUpperCase())} className="h-7 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Brand" value={spec.brand} onChange={(v) => onChange('brand', v)} editable placeholder="Farrow & Ball" />
        <Field label="Colour" value={spec.colour} onChange={(v) => onChange('colour', v)} editable placeholder="Hague Blue" />
        <Field label="Code" value={spec.code} onChange={(v) => onChange('code', v)} editable mono placeholder="No. 30" />
        <Field label="Finish" value={spec.finish} onChange={(v) => onChange('finish', v)} editable placeholder="Estate Emulsion" />
      </div>
    </div>
  );
}

function SpecCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-teal-700">{title}</h4>
      <dl className="space-y-3">{children}</dl>
    </div>
  );
}

/* ─── Appliances ──────────────────────────────────────────────────────── */

function AppliancesTab({ room, editable, mutate }: { room: Room; editable: boolean; mutate: Mutate }) {
  const add = () => {
    const a: Appliance = { id: uid('app'), name: 'New appliance', brand: '', model: '', serial: '', installDate: todayIso(), warrantyExpiry: '', manualUrl: '', notes: '' };
    mutate((r) => r.appliances.unshift(a));
  };
  const set = (id: string, key: keyof Appliance, value: string) =>
    mutate((r) => {
      const a = r.appliances.find((x) => x.id === id);
      if (a) a[key] = value;
    });

  return (
    <div className="space-y-3">
      {editable && (
        <Button icon={Plus} onClick={add} className="w-full">
          Add appliance or fixture
        </Button>
      )}
      {room.appliances.length === 0 && (
        <EmptyState icon={Refrigerator} title="No appliances recorded">
          {editable ? 'Add boilers, ovens, alarms, shower valves…' : 'Nothing has been logged for this room.'}
        </EmptyState>
      )}
      {room.appliances.map((a) => {
        const ws = warrantyStatus(a.warrantyExpiry);
        if (!editable) {
          return (
            <article key={a.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">{a.name}</h4>
                  <p className="text-sm text-slate-600">
                    {a.brand} {a.model}
                  </p>
                </div>
                <WarrantyBadge status={ws} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <Field label="Serial no." value={a.serial} editable={false} mono className="col-span-2" />
                <Field label="Installed" value={a.installDate} editable={false} display={formatDate(a.installDate)} />
                <Field label="Warranty until" value={a.warrantyExpiry} editable={false} display={formatDate(a.warrantyExpiry)} />
              </dl>
              {a.notes && <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-600">{a.notes}</p>}
              {a.manualUrl && (
                <a href={a.manualUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline">
                  <BookOpen className="size-3.5" aria-hidden /> Manual & support <ExternalLink className="size-3" aria-hidden />
                </a>
              )}
            </article>
          );
        }
        return (
          <article key={a.id} className="space-y-2.5 rounded-xl border border-slate-200 p-3.5">
            <div className="flex items-center gap-2">
              <input className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm font-semibold focus:border-teal-600 focus:outline-none" value={a.name} onChange={(e) => set(a.id, 'name', e.target.value)} aria-label="Appliance name" />
              <WarrantyBadge status={ws} />
              <button type="button" className="grid size-8 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => mutate((r) => (r.appliances = r.appliances.filter((x) => x.id !== a.id)))} aria-label={`Remove ${a.name}`}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Brand" value={a.brand} onChange={(v) => set(a.id, 'brand', v)} editable />
              <Field label="Model" value={a.model} onChange={(v) => set(a.id, 'model', v)} editable />
              <Field label="Serial no." value={a.serial} onChange={(v) => set(a.id, 'serial', v)} editable mono className="col-span-2" />
              <Field label="Installed" type="date" value={a.installDate} onChange={(v) => set(a.id, 'installDate', v)} editable />
              <Field label="Warranty until" type="date" value={a.warrantyExpiry} onChange={(v) => set(a.id, 'warrantyExpiry', v)} editable />
              <Field label="Manual URL" type="url" value={a.manualUrl} onChange={(v) => set(a.id, 'manualUrl', v)} editable className="col-span-2" placeholder="https://" />
              <Field label="Notes" value={a.notes} onChange={(v) => set(a.id, 'notes', v)} editable multiline className="col-span-2" />
            </div>
          </article>
        );
      })}
    </div>
  );
}

/* ─── Work history ────────────────────────────────────────────────────── */

const KIND_STYLES: Record<WorkRecord['kind'], string> = {
  Repair: 'bg-red-50 text-red-700 ring-red-600/20',
  Renovation: 'bg-teal-50 text-teal-800 ring-teal-600/25',
  Installation: 'bg-sky-50 text-sky-800 ring-sky-600/20',
  Maintenance: 'bg-slate-100 text-slate-700 ring-slate-400/30',
  Certificate: 'bg-amber-50 text-amber-800 ring-amber-600/25',
};

function HistoryTab({ room, editable, mutate }: { room: Room; editable: boolean; mutate: Mutate }) {
  const records = [...room.history].sort((a, b) => b.date.localeCompare(a.date));
  const total = records.reduce((sum, r) => sum + (r.cost ?? 0), 0);

  const add = () => {
    const w: WorkRecord = { id: uid('wr'), date: todayIso(), kind: 'Repair', title: 'New work record', details: '', contractor: '', contractorPhone: '', cost: null };
    mutate((r) => r.history.push(w));
  };
  const set = <K extends keyof WorkRecord>(id: string, key: K, value: WorkRecord[K]) =>
    mutate((r) => {
      const w = r.history.find((x) => x.id === id);
      if (w) w[key] = value;
    });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-inset ring-slate-200">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Recorded spend</p>
          <p className="font-mono text-lg font-semibold text-slate-900">{formatCurrency(total)}</p>
        </div>
        {editable && (
          <Button icon={Plus} size="sm" onClick={add}>
            Add record
          </Button>
        )}
      </div>

      {records.length === 0 && (
        <EmptyState icon={Wrench} title="No work recorded">
          Repairs, renovations and certificates for this room appear here.
        </EmptyState>
      )}

      <ol className="relative space-y-4 border-l-2 border-slate-200 pl-5">
        {records.map((w) => (
          <li key={w.id} className="relative">
            <span className="absolute -left-[27px] top-1.5 size-3 rounded-full bg-white ring-[3px] ring-teal-600" aria-hidden />
            {editable ? (
              <div className="space-y-2 rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-2">
                  <input className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm font-semibold focus:border-teal-600 focus:outline-none" value={w.title} onChange={(e) => set(w.id, 'title', e.target.value)} aria-label="Work title" />
                  <button type="button" className="grid size-8 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => mutate((r) => (r.history = r.history.filter((x) => x.id !== w.id)))} aria-label="Remove record">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Date" type="date" value={w.date} onChange={(v) => set(w.id, 'date', v)} editable />
                  <SelectField label="Type" value={w.kind} options={WORK_KINDS} onChange={(v) => set(w.id, 'kind', v)} editable />
                  <Field label="Work completed" value={w.details} onChange={(v) => set(w.id, 'details', v)} editable multiline className="col-span-2" />
                  <Field label="Contractor" value={w.contractor} onChange={(v) => set(w.id, 'contractor', v)} editable />
                  <Field label="Phone" type="tel" value={w.contractorPhone} onChange={(v) => set(w.id, 'contractorPhone', v)} editable mono />
                  <Field
                    label="Cost (£)"
                    type="number"
                    value={w.cost === null ? '' : String(w.cost)}
                    onChange={(v) => set(w.id, 'cost', v.trim() === '' || Number.isNaN(Number(v)) ? null : Number(v))}
                    editable
                    mono
                  />
                </div>
              </div>
            ) : (
              <article>
                <div className="flex flex-wrap items-center gap-2">
                  <time className="font-mono text-xs text-slate-500">{formatDate(w.date)}</time>
                  <span className={cx('rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset', KIND_STYLES[w.kind])}>{w.kind}</span>
                  {w.cost !== null && <span className="ml-auto font-mono text-sm font-semibold text-slate-900">{formatCurrency(w.cost)}</span>}
                </div>
                <h4 className="mt-1 text-sm font-semibold text-slate-900">{w.title}</h4>
                {w.details && <p className="mt-1 text-sm leading-relaxed text-slate-600">{w.details}</p>}
                {(w.contractor || w.contractorPhone) && (
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="font-medium">{w.contractor}</span>
                    {w.contractorPhone && (
                      <a href={`tel:${w.contractorPhone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1 font-mono text-teal-700 hover:underline">
                        <Phone className="size-3" aria-hidden /> {w.contractorPhone}
                      </a>
                    )}
                  </p>
                )}
              </article>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
