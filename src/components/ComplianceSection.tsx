import { CheckCircle2, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Recipe } from '../hooks/useProperty';
import { COMPLIANCE_CATEGORIES } from '../lib/constants';
import { addMonths, dueStatus, formatDate, relativeDue, todayIso, warrantyStatus } from '../lib/dates';
import { uid } from '../lib/ids';
import type { ComplianceItem, DueStatus, Property } from '../types/property';
import { Button, EmptyState, Field, SectionHeader, SelectField, StatusBadge, WarrantyBadge, cx } from './ui';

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

const GRID = 'md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_7.5rem_9.5rem_9rem] md:gap-x-5';

export function ComplianceSection({ property, editable, update, onOpenRoom }: Props) {
  const items = sortCompliance(property.compliance);
  const [editingId, setEditingId] = useState<string | null>(null);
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
    const id = uid('cmp');
    update((d) => {
      d.compliance.push({ id, title: 'New certificate or service', category: 'Other', lastCompleted: today, nextDue: addMonths(today, 12), intervalMonths: 12, provider: '', reference: '', notes: '' });
    });
    setEditingId(id);
  };

  const summary = [
    counts['action-needed'] && `${counts['action-needed']} overdue`,
    counts['due-soon'] && `${counts['due-soon']} due in the next 60 days`,
    `${counts.valid} up to date`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <section id="compliance" aria-labelledby="compliance-title" className="scroll-mt-20">
      <SectionHeader
        id="compliance-title"
        title="Certificates and servicing"
        subtitle={items.length ? `${summary.charAt(0).toUpperCase()}${summary.slice(1)}.` : 'Gas safety, electrics, windows, roof and other recurring checks.'}
        actions={
          editable && (
            <Button icon={Plus} onClick={add}>
              Add certificate
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          {items.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No certificates recorded">
              Add the gas safety record, EICR, FENSA certificate and any regular servicing.
            </EmptyState>
          ) : (
            <div role="table" aria-label="Certificates and servicing schedule">
              <div role="row" className={cx('hidden border-b-2 border-slate-900 pb-2 text-[13px] text-slate-600', GRID)}>
                <span role="columnheader">Certificate or service</span>
                <span role="columnheader">Carried out by</span>
                <span role="columnheader">Last done</span>
                <span role="columnheader">Next due</span>
                <span role="columnheader">Status</span>
              </div>
              <div role="rowgroup" className="divide-y divide-line border-b border-line">
                {items.map((item) => {
                  const status = dueStatus(item.nextDue);
                  const editing = editable && editingId === item.id;
                  return (
                    <div key={item.id} role="row" className={cx('relative py-4', status === 'action-needed' && 'bg-red-50/60', status === 'due-soon' && 'bg-amber-50/50')}>
                      {status !== 'valid' && <span aria-hidden className={cx('absolute inset-y-0 -left-3 w-[3px]', status === 'action-needed' ? 'bg-red-600' : 'bg-amber-500')} />}
                      <div className={cx('grid grid-cols-2 gap-x-4 gap-y-2', GRID)}>
                        <div role="cell" className="col-span-2 min-w-0 md:col-span-1">
                          <p className="text-[16px] font-semibold leading-snug text-slate-900">{item.title}</p>
                          <p className="text-[13px] text-slate-600">{item.category}</p>
                        </div>
                        <div role="cell" className="col-span-2 min-w-0 text-[14px] leading-6 text-slate-800 md:col-span-1">
                          {item.provider || <span className="text-slate-500">Not recorded</span>}
                          {item.reference && <span className="block break-words text-[13px] text-slate-600">{item.reference}</span>}
                        </div>
                        <div role="cell" className="text-[14px] text-slate-800">
                          <span className="text-[13px] text-slate-600 md:hidden">Last done </span>
                          {formatDate(item.lastCompleted)}
                        </div>
                        <div role="cell" className="text-[14px] text-slate-800">
                          <span className="text-[13px] text-slate-600 md:hidden">Next due </span>
                          <span className={cx(status !== 'valid' && 'font-semibold text-slate-900')}>{item.nextDue ? formatDate(item.nextDue) : 'One-off'}</span>
                          <span className="block text-[13px] text-slate-600">{relativeDue(item.nextDue)}</span>
                        </div>
                        <div role="cell" className="col-span-2 flex flex-wrap items-start gap-x-4 gap-y-2 md:col-span-1 md:flex-col md:gap-1">
                          <StatusBadge status={status} />
                          {editable && !editing && (
                            <span className="flex gap-3">
                              {item.intervalMonths !== null && (
                                <button type="button" className="min-h-9 cursor-pointer text-[13px] font-medium text-teal-700 underline underline-offset-4 md:min-h-0" onClick={() => markDone(item)}>
                                  Log as done
                                </button>
                              )}
                              <button type="button" className="inline-flex min-h-9 cursor-pointer items-center gap-1 text-[13px] text-slate-600 underline underline-offset-4 hover:text-slate-900 md:min-h-0" onClick={() => setEditingId(item.id)}>
                                <Pencil className="size-3.5" aria-hidden />
                                Edit
                              </button>
                            </span>
                          )}
                        </div>
                      </div>
                      {!editing && item.notes && <p className="mt-2 max-w-[75ch] text-[14px] leading-6 text-slate-600">{item.notes}</p>}

                      {editing && (
                        <div className="mt-4 border-l-2 border-teal-600 pl-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <Field label="Title" value={item.title} onChange={(v) => set(item.id, 'title', v)} editable className="sm:col-span-2" />
                            <SelectField label="Category" value={item.category} options={COMPLIANCE_CATEGORIES} onChange={(v) => set(item.id, 'category', v)} editable />
                            <Field
                              label="Repeats every (months)"
                              type="number"
                              value={item.intervalMonths === null ? '' : String(item.intervalMonths)}
                              onChange={(v) => set(item.id, 'intervalMonths', v.trim() === '' ? null : Math.max(1, Math.round(Number(v)) || 1))}
                              editable
                              placeholder="Leave empty if one-off"
                            />
                            <Field label="Last done" type="date" value={item.lastCompleted} onChange={(v) => set(item.id, 'lastCompleted', v)} editable />
                            <Field label="Next due" type="date" value={item.nextDue} onChange={(v) => set(item.id, 'nextDue', v)} editable />
                            <Field label="Carried out by" value={item.provider} onChange={(v) => set(item.id, 'provider', v)} editable className="sm:col-span-2" />
                            <Field label="Certificate reference" value={item.reference} onChange={(v) => set(item.id, 'reference', v)} editable className="sm:col-span-2" />
                            <Field label="Notes" value={item.notes} onChange={(v) => set(item.id, 'notes', v)} editable multiline className="sm:col-span-2" />
                          </div>
                          <div className="mt-4 flex flex-wrap justify-between gap-2">
                            <div className="flex flex-wrap gap-2">
                              <Button size="sm" variant="primary" onClick={() => setEditingId(null)}>
                                Done
                              </Button>
                              <Button size="sm" icon={CheckCircle2} onClick={() => markDone(item)}>
                                Log as done today
                              </Button>
                            </div>
                            <Button
                              size="sm"
                              variant="danger"
                              icon={Trash2}
                              onClick={() => {
                                if (window.confirm(`Remove “${item.title}” from the schedule?`))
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
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <aside aria-labelledby="warranties-title" className="min-w-0">
          <h3 id="warranties-title" className="border-b-2 border-slate-900 pb-2 text-[15px] font-semibold text-slate-900">
            Appliance warranties still running
          </h3>
          {warranties.length === 0 ? (
            <p className="mt-3 text-[14px] text-slate-500">None recorded.</p>
          ) : (
            <ul className="divide-y divide-line">
              {warranties.map(({ room, a, status }) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onOpenRoom(room.id)} className="group w-full cursor-pointer py-3 text-left focus-visible:outline-2 focus-visible:outline-teal-600">
                    <span className="block text-[15px] font-medium text-slate-900 group-hover:underline group-hover:underline-offset-4">{a.name}</span>
                    <span className="block text-[13px] text-slate-600">
                      {a.brand}, {room.name.toLowerCase()}. Until {formatDate(a.warrantyExpiry)}
                    </span>
                    {status === 'expiring' && (
                      <span className="mt-1 block">
                        <WarrantyBadge status={status} />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}
