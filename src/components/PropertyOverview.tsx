import type { ReactNode } from 'react';
import type { Recipe } from '../hooks/useProperty';
import { COUNCIL_TAX_BANDS, EPC_RATINGS, PROPERTY_TYPES, TENURES, UTILITY_KINDS, UTILITY_LABELS } from '../lib/constants';
import { formatDate } from '../lib/dates';
import type { Property } from '../types/property';
import { EpcBadge, Field, SelectField } from './ui';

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

  const [street, ...rest] = (o.address || 'Untitled property').split(',');
  const locality = rest.join(',').trim();

  return (
    <section id="overview" aria-labelledby="overview-title" className="scroll-mt-20">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
        {/* Address */}
        <div className="min-w-0">
          <h1 id="overview-title" className="type-wide text-[34px] font-bold leading-[1.05] text-slate-900 sm:text-[48px] lg:text-[56px]">
            {street}
            {locality && <span className="mt-2 block text-[20px] font-medium leading-tight text-slate-600 sm:text-[24px]">{locality}</span>}
          </h1>
          {!editable && <p className="mt-3 text-[17px] font-semibold tracking-wide text-slate-900">{o.postcode}</p>}
          {editable && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
              <Field label="Address" value={o.address} onChange={(v) => set('address', v)} editable placeholder="27 Larchwood Road, Harborne, Birmingham" />
              <Field label="Postcode" value={o.postcode} onChange={(v) => set('postcode', v.toUpperCase())} editable placeholder="B17 0QX" />
            </div>
          )}

          {!editable && h.welcomeMessage && (
            <div className="mt-8 max-w-[62ch] border-l-2 border-teal-600 pl-5">
              <p className="text-[17px] leading-7 text-slate-800">{h.welcomeMessage}</p>
              <p className="mt-3 text-[14px] text-slate-600">
                {h.sellerName && <>From {h.sellerName}</>}
                {h.handoverDate && <>{h.sellerName ? ', keys handed over ' : 'Keys handed over '}{formatDate(h.handoverDate)}</>}
                {h.sellerContact && (
                  <>
                    <br />
                    {h.sellerContact}
                  </>
                )}
              </p>
            </div>
          )}
        </div>

        {/* Title block */}
        <div className="min-w-0 self-start border border-slate-900">
          <p className="border-b border-slate-900 bg-slate-900 px-4 py-2 text-[13px] font-semibold text-white">Property details</p>
          {editable ? (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 p-4">
              <SelectField label="Property type" value={o.propertyType} options={PROPERTY_TYPES} onChange={(v) => set('propertyType', v)} editable />
              <SelectField label="Tenure" value={o.tenure} options={TENURES} onChange={(v) => set('tenure', v)} editable />
              <Field label="Year built" value={o.yearBuilt} onChange={(v) => set('yearBuilt', v)} editable placeholder="1934" />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bedrooms" type="number" value={String(o.bedrooms)} onChange={(v) => set('bedrooms', Math.max(0, Number(v) || 0))} editable />
                <Field label="Bathrooms" type="number" value={String(o.bathrooms)} onChange={(v) => set('bathrooms', Math.max(0, Number(v) || 0))} editable />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label="EPC band" value={o.epcRating} options={EPC_RATINGS} onChange={(v) => set('epcRating', v)} editable />
                <Field label="EPC score" type="number" value={String(o.epcScore)} onChange={(v) => set('epcScore', Math.min(120, Math.max(1, Number(v) || 1)))} editable />
              </div>
              <Field label="EPC valid until" type="date" value={o.epcExpiry} onChange={(v) => set('epcExpiry', v)} editable />
              <SelectField label="Council Tax band" value={o.councilTaxBand} options={COUNCIL_TAX_BANDS} onChange={(v) => set('councilTaxBand', v)} editable />
              <Field label="Council" value={o.councilAuthority} onChange={(v) => set('councilAuthority', v)} editable />
              {(o.tenure !== 'Freehold' || o.leaseNotes) && (
                <Field className="col-span-2" label="Lease and management" value={o.leaseNotes} onChange={(v) => set('leaseNotes', v)} editable multiline placeholder="Years remaining, ground rent, service charge, managing agent…" />
              )}
            </dl>
          ) : (
            <dl className="divide-y divide-line">
              <Row label="Type">{o.propertyType}</Row>
              <Row label="Tenure">{o.tenure}</Row>
              {o.yearBuilt && <Row label="Built">{o.yearBuilt}</Row>}
              <Row label="Rooms">
                {o.bedrooms} bedroom{o.bedrooms === 1 ? '' : 's'}, {o.bathrooms} bathroom{o.bathrooms === 1 ? '' : 's'}
              </Row>
              <Row label="Energy">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <EpcBadge rating={o.epcRating} score={o.epcScore} />
                  {o.epcExpiry && <span className="text-[14px] text-slate-600">Certificate valid until {formatDate(o.epcExpiry)}</span>}
                </span>
              </Row>
              <Row label="Council Tax">
                Band {o.councilTaxBand}
                {o.councilAuthority && <span className="text-slate-600">, {o.councilAuthority}</span>}
              </Row>
              {o.leaseNotes && <Row label="Lease">{o.leaseNotes}</Row>}
            </dl>
          )}
        </div>
      </div>

      {/* Utilities */}
      <div className="mt-10">
        <h2 className="mb-3 text-[15px] font-semibold text-slate-900">Utilities</h2>
        <ul className="grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {UTILITY_KINDS.map((kind) => {
            const u = o.utilities[kind];
            const setU = (key: keyof typeof u, value: string) =>
              update((d) => {
                d.overview.utilities[kind][key] = value;
              });
            return (
              <li key={kind} className="min-w-0 border-b border-line py-4 sm:pr-6 lg:border-b-0 lg:border-r lg:px-5 lg:first:pl-0 lg:last:border-r-0">
                <h3 className="text-[13px] text-slate-600">{UTILITY_LABELS[kind]}</h3>
                {editable ? (
                  <div className="mt-2 grid gap-2">
                    <Field label="Supplier" value={u.supplier} onChange={(v) => setU('supplier', v)} editable />
                    <Field label="Meter or account reference" value={u.reference} onChange={(v) => setU('reference', v)} editable />
                    <Field label="Notes" value={u.notes} onChange={(v) => setU('notes', v)} editable />
                  </div>
                ) : (
                  <>
                    <p className="mt-0.5 text-[16px] font-semibold leading-snug text-slate-900">{u.supplier || 'Not recorded'}</p>
                    {u.reference && <p className="mt-1 break-words text-[13px] text-slate-600">{u.reference}</p>}
                    {u.notes && <p className="mt-2 text-[14px] leading-6 text-slate-700">{u.notes}</p>}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 px-4 py-2.5">
      <dt className="text-[14px] text-slate-600">{label}</dt>
      <dd className="text-[15px] font-medium text-slate-900">{children}</dd>
    </div>
  );
}
