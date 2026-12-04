import { AppWindow, CalendarCheck2, CheckCircle2, Clock, Flame, Home, Leaf, Plus, ShieldCheck, Siren, Trash2, TriangleAlert, Zap, type LucideIcon } from 'lucide-react';
import type { Recipe } from '../hooks/useProperty';
import { COMPLIANCE_CATEGORIES } from '../lib/constants';
import { addMonths, dueStatus, formatDate, relativeDue, todayIso, warrantyStatus } from '../lib/dates';
import { uid } from '../lib/ids';
import type { ComplianceCategory, ComplianceItem, DueStatus, Property } from '../types/property';
import { Button, Card, EmptyState, Field, SectionHeader, SelectField, StatusBadge, WarrantyBadge, cx } from './ui';

const CATEGORY_ICONS: Record<ComplianceCategory, LucideIcon> = {
  Gas: Flame,
  Electrical: Zap,
  Windows: AppWindow,
  'Roof & Gutters': Home,
  'Fire Safety': Siren,
  Energy: Leaf,
  Other: ShieldCheck,
};

const STATUS_ORDER: Record<DueStatus, number> = { 'action-needed': 0, 'due-soon': 1, valid: 2 };

export function sortCompliance(items: ComplianceItem[]): ComplianceItem[] {
  return [...items].sort((a, b) => {
    const s = STATUS_ORDER[dueStatus(a.nextDue)] - STATUS_ORDER[dueStatus(b.nextDue)];
    if (s !== 0) return s;
    return (a.nextDue || '9999').localeCompare(b.nextDue || '9999');
  });
}

interface Props {
  property: Property;
  editable: boolean;
  update: (recipe: Recipe) => void;
  onOpenRoom: (roomId: string) => void;
}

export function ComplianceSection({ property, editable, update, onOpenRoom }: Props) {
  const items = sortCompliance(property.compliance);
  const counts = { valid: 0, 'due-soon': 0, 'action-needed': 0 } as Record<DueStatus, number>;
  items.forEach((i) => counts[dueStatus(i.nextDue)]++);

  const warranties = property.rooms
    .flatMap((r) => r.appliances.map((a) => ({ room: r, a, status: warrantyStatus(a.warrantyExpiry) })))
    .filter((w) => w.status === 'active' || w.status === 'expiring')
    .sort((x, y) => x.a.warrantyExpiry.localeCompare(y.a.warrantyExpiry));

  const set = <K extends keyof ComplianceItem>(id: string, key: K, value: ComplianceItem[K]) =>
    update((d) => {
      const c = d.compliance.find((x) => x.id === id);
      if (c) c[key] = value;
    });

  const markDone = (item: ComplianceItem) => {
    const today = todayIso();
    update((d) => {
      const c = d.compliance.find((x) => x.id === item.id);
      if (!c) return;
      c.lastCompleted = today;
      if (c.intervalMonths) c.nextDue = addMonths(today, c.intervalMonths);
    });
  };

  const add = () => {
    const today = todayIso();
    const item: ComplianceItem = { id: uid('cmp'), title: 'New certificate / service', category: 'Other', lastCompleted: today, nextDue: addMonths(today, 12), intervalMonths: 12, provider: '', reference: '', notes: '' };
    update((d) => {
      d.compliance.push(item);
    });
  };

  return (
    <section id="compliance" className="scroll-mt-20">
      <SectionHeader
        icon={CalendarCheck2}
        eyebrow="Property-wide"
        title="Compliance & service timeline"
        subtitle="Certificates and recurring maintenance, sorted by what needs attention first."
        actions={
          editable && (
            <Button icon={Plus} onClick={add}>
              Add certificate
            </Button>
          )
        }
      />

      <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
        <SummaryTile label="Action Needed" value={counts['action-needed']} icon={TriangleAlert} className="text-red-700 bg-red-50 ring-red-600/15" />
        <SummaryTile label="Due Soon" value={counts['due-soon']} icon={Clock} className="text-amber-800 bg-amber-50 ring-amber-600/20" />
        <SummaryTile label="Valid" value={counts.valid} icon={CheckCircle2} className="text-teal-800 bg-teal-50 ring-teal-600/20" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_20rem]">
        <Card className="min-w-0 p-4 sm:p-5">
          {items.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No certificates logged">
              Add gas safety, EICR, FENSA and other certificates.
            </EmptyState>
          ) : (
            <ol className="relative space-y-3">
              {items.map((item) => {
                const status = dueStatus(item.nextDue);
                const Icon = CATEGORY_ICONS[item.category];
                return (
                  <li
                    key={item.id}
                    className={cx(
                      'rounded-xl border p-4 transition-colors',
                      status === 'action-needed' ? 'border-red-200 bg-red-50/40' : status === 'due-soon' ? 'border-amber-200 bg-amber-50/40' : 'border-slate-200',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-teal-300">
                        <Icon className="size-[18px]" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {editable ? (
                            <input className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm font-semibold focus:border-teal-600 focus:outline-none" value={item.title} onChange={(e) => set(item.id, 'title', e.target.value)} aria-label="Certificate title" />
                          ) : (
                            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">{item.title}</h3>
                          )}
                          <StatusBadge status={status} />
                        </div>
                        {!editable && (
                          <>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.category} · {item.provider || 'Provider not recorded'}
                            </p>
                            <div className="mt-2.5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                              <Mini label="Last completed" value={formatDate(item.lastCompleted)} />
                              <Mini label="Next due" value={item.nextDue ? formatDate(item.nextDue) : 'One-off'} strong={status !== 'valid'} />
                              <Mini label="Status" value={relativeDue(item.nextDue)} className="col-span-2 sm:col-span-1" />
                            </div>
                            {(item.reference || item.notes) && (
                              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                                {item.reference && <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">{item.reference}</span>}
                                {item.notes}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {editable && (
                      <div className="mt-3 space-y-3">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          <SelectField label="Category" value={item.category} options={COMPLIANCE_CATEGORIES} onChange={(v) => set(item.id, 'category', v)} editable />
                          <Field label="Last completed" type="date" value={item.lastCompleted} onChange={(v) => set(item.id, 'lastCompleted', v)} editable />
                          <Field label="Next due" type="date" value={item.nextDue} onChange={(v) => set(item.id, 'nextDue', v)} editable />
                          <Field
                            label="Repeat (months)"
                            type="number"
                            value={item.intervalMonths === null ? '' : String(item.intervalMonths)}
                            onChange={(v) => set(item.id, 'intervalMonths', v.trim() === '' ? null : Math.max(1, Math.round(Number(v)) || 1))}
                            editable
                            placeholder="One-off"
                          />
                          <Field label="Provider" value={item.provider} onChange={(v) => set(item.id, 'provider', v)} editable className="col-span-2" />
                          <Field label="Certificate ref." value={item.reference} onChange={(v) => set(item.id, 'reference', v)} editable mono className="col-span-2" />
                          <Field label="Notes" value={item.notes} onChange={(v) => set(item.id, 'notes', v)} editable multiline className="col-span-2 sm:col-span-4" />
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <Button size="sm" variant="primary" icon={CheckCircle2} onClick={() => markDone(item)}>
                            Log completed today{item.intervalMonths ? ' & roll forward' : ''}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            icon={Trash2}
                            onClick={() => {
                              if (window.confirm(`Remove “${item.title}”?`))
                                update((d) => {
                                  d.compliance = d.compliance.filter((c) => c.id !== item.id);
                                });
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </Card>

        <Card className="h-fit p-4 sm:p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Appliance warranties in force</h3>
          {warranties.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">No active warranties recorded.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {warranties.map(({ room, a, status }) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onOpenRoom(room.id)} className="flex w-full items-start gap-2 py-2.5 text-left hover:bg-slate-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{a.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {a.brand} · {room.name} · until {formatDate(a.warrantyExpiry)}
                      </p>
                    </div>
                    <WarrantyBadge status={status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}

function SummaryTile({ label, value, icon: Icon, className }: { label: string; value: number; icon: LucideIcon; className: string }) {
  return (
    <div className={cx('rounded-xl px-3 py-3 ring-1 ring-inset sm:px-4', className)}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider sm:text-xs">
        <Icon className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-1 font-mono text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Mini({ label, value, strong, className }: { label: string; value: string; strong?: boolean; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={cx('text-sm', strong ? 'font-semibold text-slate-900' : 'text-slate-700')}>{value}</p>
    </div>
  );
}
