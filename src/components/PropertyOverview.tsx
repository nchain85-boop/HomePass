import { Building2, CalendarDays, Cable, Droplets, Flame, Gift, Mail, PlugZap, type LucideIcon } from 'lucide-react';
import type { Recipe } from '../hooks/useProperty';
import { COUNCIL_TAX_BANDS, EPC_RATINGS, PROPERTY_TYPES, TENURES, UTILITY_KINDS, UTILITY_LABELS } from '../lib/constants';
import { formatDate } from '../lib/dates';
import type { Property, UtilityKind } from '../types/property';
import { Card, EpcBadge, Field, SelectField } from './ui';

const UTILITY_ICONS: Record<UtilityKind, LucideIcon> = {
  gas: Flame,
  electric: PlugZap,
  water: Droplets,
  broadband: Cable,
};

interface Props {
  property: Property;
  editable: boolean;
  update: (recipe: Recipe) => void;
}

export function PropertyOverview({ property, editable, update }: Props) {
  const { overview: o, handover: h } = property;
  const set = <K extends keyof Property['overview']>(key: K, value: Property['overview'][K]) =>
    update((d) => {
      d.overview[key] = value;
    });

  return (
    <section id="overview" className="scroll-mt-20">
      {!editable && (
        <div className="mb-5 overflow-hidden rounded-2xl bg-slate-900 text-white">
          <div className="blueprint-grid relative px-5 py-6 sm:px-8 sm:py-8">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
              <Gift className="size-4" aria-hidden /> Welcome home
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{o.address || 'Your new home'}</h1>
            {h.welcomeMessage && <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">{h.welcomeMessage}</p>}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
              {h.sellerName && (
                <span className="flex items-center gap-1.5">
                  <Mail className="size-4 text-teal-300" aria-hidden /> From {h.sellerName}
                  {h.sellerContact ? ` · ${h.sellerContact}` : ''}
                </span>
              )}
              {h.handoverDate && (
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4 text-teal-300" aria-hidden /> Keys handed over {formatDate(h.handoverDate)}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 gap-0 lg:grid-cols-[1.35fr_1fr]">
          <div className="border-b border-slate-200 p-5 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-teal-600/20">
                <Building2 className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">Property summary</p>
                {editable ? (
                  <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_9rem]">
                    <Field label="Address" value={o.address} onChange={(v) => set('address', v)} editable placeholder="House number, street, town" />
                    <Field label="Postcode" value={o.postcode} onChange={(v) => set('postcode', v.toUpperCase())} editable mono placeholder="B17 0QX" />
                  </div>
                ) : (
                  <>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{o.address || 'Untitled property'}</h2>
                    <p className="font-mono text-sm text-slate-500">{o.postcode}</p>
                  </>
                )}
              </div>
            </div>

            {!editable && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Chip>{o.propertyType}</Chip>
                <Chip>{o.tenure}</Chip>
                <Chip>
                  {o.bedrooms} bed · {o.bathrooms} bath
                </Chip>
                {o.yearBuilt && <Chip>Built {o.yearBuilt}</Chip>}
                <EpcBadge rating={o.epcRating} score={o.epcScore} />
                <span className="inline-flex items-center rounded-md bg-slate-900 px-2.5 py-1 text-sm font-bold text-white">Council Tax {o.councilTaxBand}</span>
              </div>
            )}

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
              <SelectField label="Property type" value={o.propertyType} options={PROPERTY_TYPES} onChange={(v) => set('propertyType', v)} editable={editable} />
              <SelectField label="Tenure" value={o.tenure} options={TENURES} onChange={(v) => set('tenure', v)} editable={editable} />
              <Field label="Year built" value={o.yearBuilt} onChange={(v) => set('yearBuilt', v)} editable={editable} placeholder="1934" />
              <Field label="Bedrooms" type="number" value={String(o.bedrooms)} onChange={(v) => set('bedrooms', Math.max(0, Number(v) || 0))} editable={editable} />
              <Field label="Bathrooms" type="number" value={String(o.bathrooms)} onChange={(v) => set('bathrooms', Math.max(0, Number(v) || 0))} editable={editable} />
              <SelectField
                label="EPC rating"
                value={o.epcRating}
                options={EPC_RATINGS}
                onChange={(v) => set('epcRating', v)}
                editable={editable}
                display={<EpcBadge rating={o.epcRating} size="sm" />}
              />
              <Field label="EPC score" type="number" value={String(o.epcScore)} onChange={(v) => set('epcScore', Math.min(120, Math.max(1, Number(v) || 1)))} editable={editable} />
              <Field label="EPC valid until" type="date" value={o.epcExpiry} onChange={(v) => set('epcExpiry', v)} editable={editable} display={formatDate(o.epcExpiry)} />
              <SelectField label="Council Tax band" value={o.councilTaxBand} options={COUNCIL_TAX_BANDS} onChange={(v) => set('councilTaxBand', v)} editable={editable} />
              <Field className="col-span-2" label="Council" value={o.councilAuthority} onChange={(v) => set('councilAuthority', v)} editable={editable} />
              {(o.tenure !== 'Freehold' || o.leaseNotes) && (
                <Field
                  className="col-span-2 sm:col-span-3"
                  label="Lease / management notes"
                  value={o.leaseNotes}
                  onChange={(v) => set('leaseNotes', v)}
                  editable={editable}
                  multiline
                  placeholder="Years remaining, ground rent, service charge, managing agent…"
                />
              )}
            </dl>
          </div>

          <div className="bg-slate-50 p-5 sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">Utility suppliers</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {UTILITY_KINDS.map((kind) => {
                const u = o.utilities[kind];
                const Icon = UTILITY_ICONS[kind];
                const setU = (key: keyof typeof u, value: string) =>
                  update((d) => {
                    d.overview.utilities[kind][key] = value;
                  });
                return (
                  <li key={kind} className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center gap-2">
                      <Icon className="size-4 text-teal-700" aria-hidden />
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{UTILITY_LABELS[kind]}</span>
                    </div>
                    {editable ? (
                      <div className="mt-2 grid gap-2">
                        <Field label="Supplier" value={u.supplier} onChange={(v) => setU('supplier', v)} editable />
                        <Field label="Meter / account ref" value={u.reference} onChange={(v) => setU('reference', v)} editable mono />
                        <Field label="Notes" value={u.notes} onChange={(v) => setU('notes', v)} editable />
                      </div>
                    ) : (
                      <div className="mt-1.5">
                        <p className="text-sm font-semibold text-slate-900">{u.supplier || '—'}</p>
                        {u.reference && <p className="mt-0.5 font-mono text-xs text-slate-500">{u.reference}</p>}
                        {u.notes && <p className="mt-1 text-xs leading-relaxed text-slate-600">{u.notes}</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Card>
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-200">{children}</span>;
}
