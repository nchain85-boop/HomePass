import { PIN_META, UTILITY_KINDS, UTILITY_LABELS } from '../lib/constants';
import { dueStatus, formatCurrency, formatDate, relativeDue, todayIso, warrantyStatus } from '../lib/dates';
import type { PaintSurface, Property } from '../types/property';
import { sortCompliance } from './ComplianceSection';
import { sortPins } from './EmergencyPanel';
import { FloorPlanCanvas } from './FloorPlanCanvas';
import { EpcBadge, StatusBadge } from './ui';

const SURFACE_LABEL: Record<PaintSurface, string> = { walls: 'Walls', ceiling: 'Ceiling', woodwork: 'Woodwork' };

/**
 * Print-only handover booklet. Hidden on screen; `@media print` in index.css
 * hides the interactive app and shows this instead.
 */
export function PrintManual({ property }: { property: Property }) {
  const { overview: o, handover: h } = property;
  const floorName = (id: string) => property.floors.find((f) => f.id === id)?.name ?? '';
  const pins = sortPins(property.pins);

  return (
    <div className="print-manual hidden text-slate-900 print:block">
      {/* ─── Cover ─────────────────────────────────────────────── */}
      <section className="print-cover">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-700">HomePass · Handover Manual</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{o.address || 'Property'}</h1>
        <p className="font-mono text-lg text-slate-600">{o.postcode}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded border border-slate-300 px-2 py-0.5">{o.propertyType}</span>
          <span className="rounded border border-slate-300 px-2 py-0.5">{o.tenure}</span>
          <span className="rounded border border-slate-300 px-2 py-0.5">
            {o.bedrooms} bed · {o.bathrooms} bath
          </span>
          {o.yearBuilt && <span className="rounded border border-slate-300 px-2 py-0.5">Built {o.yearBuilt}</span>}
          <EpcBadge rating={o.epcRating} score={o.epcScore} size="sm" />
          <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-white">Council Tax {o.councilTaxBand}</span>
        </div>

        <table className="print-table mt-6">
          <tbody>
            <tr>
              <th>Prepared by</th>
              <td>{h.sellerName || '—'}</td>
              <th>Handover date</th>
              <td>{formatDate(h.handoverDate)}</td>
            </tr>
            <tr>
              <th>Contact</th>
              <td colSpan={3}>{h.sellerContact || '—'}</td>
            </tr>
            <tr>
              <th>Council</th>
              <td>{o.councilAuthority || '—'}</td>
              <th>EPC valid until</th>
              <td>{formatDate(o.epcExpiry)}</td>
            </tr>
            {o.leaseNotes && (
              <tr>
                <th>Lease</th>
                <td colSpan={3}>{o.leaseNotes}</td>
              </tr>
            )}
          </tbody>
        </table>

        {h.welcomeMessage && <p className="mt-5 rounded border-l-4 border-teal-600 bg-slate-50 p-4 text-sm leading-relaxed">{h.welcomeMessage}</p>}

        <h2 className="print-h2">Utility suppliers</h2>
        <table className="print-table">
          <thead>
            <tr>
              <th>Utility</th>
              <th>Supplier</th>
              <th>Meter / account ref.</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {UTILITY_KINDS.map((k) => (
              <tr key={k}>
                <td className="font-semibold">{UTILITY_LABELS[k]}</td>
                <td>{o.utilities[k].supplier || '—'}</td>
                <td className="font-mono text-[11px]">{o.utilities[k].reference || '—'}</td>
                <td>{o.utilities[k].notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-[10px] text-slate-500">Generated {formatDate(todayIso())} from HomePass. Information supplied by the seller; verify safety-critical details with a qualified professional.</p>
      </section>

      {/* ─── Emergency shut-offs ───────────────────────────────── */}
      <section className="print-break">
        <h2 className="print-h1">1 · Emergency shut-offs & utility points</h2>
        <p className="mb-3 text-sm text-slate-600">Gas emergency: <strong>0800 111 999</strong> · Power cut: <strong>105</strong> · Emergency services: <strong>999</strong></p>
        <div className="space-y-3">
          {pins.map((p) => {
            const meta = PIN_META[p.type];
            return (
              <div key={p.id} className="print-avoid rounded border border-slate-300 p-3" style={{ borderLeft: `5px solid ${meta.color}` }}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold">
                    {p.label || meta.label} <span className="font-normal text-slate-500">· {meta.label}</span>
                  </h3>
                  <span className="text-xs text-slate-500">{floorName(p.floorId)}</span>
                </div>
                <p className="mt-1 text-sm">
                  <strong>Location:</strong> {p.location || '—'}
                </p>
                {p.instructions && <p className="mt-1 whitespace-pre-line text-sm">{p.instructions}</p>}
              </div>
            );
          })}
          {pins.length === 0 && <p className="text-sm text-slate-500">No utility points recorded.</p>}
        </div>
      </section>

      {/* ─── Floor plans ──────────────────────────────────────── */}
      <section className="print-break">
        <h2 className="print-h1">2 · Floor plans</h2>
        <div className="print-plans">
          {property.floors.map((f) => (
            <figure key={f.id} className="print-avoid rounded border border-slate-300 p-2">
              <figcaption className="mb-1 text-sm font-semibold">
                {f.name} <span className="font-mono font-normal text-slate-500">({f.width} × {f.height} m)</span>
              </figcaption>
              <FloorPlanCanvas
                floor={f}
                rooms={property.rooms.filter((r) => r.floorId === f.id)}
                pins={property.pins.filter((p) => p.floorId === f.id)}
                editable={false}
                selected={null}
                printMode
                className="mx-auto block h-auto w-full"
                style={{ maxHeight: '115mm' }}
              />
            </figure>
          ))}
        </div>
      </section>

      {/* ─── Compliance ───────────────────────────────────────── */}
      <section className="print-break">
        <h2 className="print-h1">3 · Compliance & service schedule</h2>
        <table className="print-table">
          <thead>
            <tr>
              <th>Certificate / service</th>
              <th>Provider & ref.</th>
              <th>Last done</th>
              <th>Next due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sortCompliance(property.compliance).map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.title}</strong>
                  {c.notes && <div className="text-[10px] text-slate-500">{c.notes}</div>}
                </td>
                <td>
                  {c.provider}
                  {c.reference && <div className="font-mono text-[10px] text-slate-500">{c.reference}</div>}
                </td>
                <td className="whitespace-nowrap">{formatDate(c.lastCompleted)}</td>
                <td className="whitespace-nowrap">
                  {c.nextDue ? formatDate(c.nextDue) : 'One-off'}
                  <div className="text-[10px] text-slate-500">{relativeDue(c.nextDue)}</div>
                </td>
                <td>
                  <StatusBadge status={dueStatus(c.nextDue)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* ─── Room by room ─────────────────────────────────────── */}
      <section className="print-break">
        <h2 className="print-h1">4 · Room-by-room specification</h2>
        {property.floors.map((f) => {
          const rooms = property.rooms.filter((r) => r.floorId === f.id);
          if (rooms.length === 0) return null;
          return (
            <div key={f.id}>
              <h3 className="print-h2">{f.name}</h3>
              {rooms.map((r) => {
                const paints = (['walls', 'ceiling', 'woodwork'] as PaintSurface[]).filter((s) => r.finishes[s].colour);
                const history = [...r.history].sort((a, b) => b.date.localeCompare(a.date));
                return (
                  <article key={r.id} className="print-room">
                    <header className="flex items-baseline justify-between border-b-2 border-slate-900 pb-1">
                      <h4 className="text-base font-bold">{r.name}</h4>
                      <span className="font-mono text-xs text-slate-600">
                        {r.w.toFixed(1)} × {r.h.toFixed(1)} m · {(r.w * r.h).toFixed(1)} m²
                      </span>
                    </header>
                    {r.notes && <p className="mt-1.5 text-xs italic text-slate-600">{r.notes}</p>}

                    {paints.length > 0 && (
                      <table className="print-table mt-2">
                        <thead>
                          <tr>
                            <th style={{ width: '18mm' }}>Surface</th>
                            <th style={{ width: '8mm' }} />
                            <th>Brand</th>
                            <th>Colour</th>
                            <th>Code</th>
                            <th>Finish</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paints.map((s) => {
                            const p = r.finishes[s];
                            return (
                              <tr key={s}>
                                <td className="font-semibold">{SURFACE_LABEL[s]}</td>
                                <td>
                                  <span className="print-swatch" style={{ backgroundColor: p.hex }} />
                                </td>
                                <td>{p.brand}</td>
                                <td>{p.colour}</td>
                                <td className="font-mono text-[10px]">{p.code}</td>
                                <td>{p.finish}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {(r.finishes.flooring.type || r.finishes.windows.type) && (
                      <dl className="mt-2 grid grid-cols-2 gap-3 text-xs">
                        {r.finishes.flooring.type && (
                          <div>
                            <dt className="font-semibold uppercase tracking-wider text-slate-500">Flooring</dt>
                            <dd>
                              {r.finishes.flooring.type}
                              {r.finishes.flooring.supplier && ` — ${r.finishes.flooring.supplier}`}
                              {r.finishes.flooring.notes && <div className="text-slate-500">{r.finishes.flooring.notes}</div>}
                            </dd>
                          </div>
                        )}
                        {r.finishes.windows.type && (
                          <div>
                            <dt className="font-semibold uppercase tracking-wider text-slate-500">Windows & doors</dt>
                            <dd>
                              {r.finishes.windows.type}
                              {r.finishes.windows.supplier && ` — ${r.finishes.windows.supplier}`}
                              {r.finishes.windows.installed && ` (installed ${formatDate(r.finishes.windows.installed)})`}
                            </dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {r.appliances.length > 0 && (
                      <table className="print-table mt-2">
                        <thead>
                          <tr>
                            <th>Appliance / fixture</th>
                            <th>Model</th>
                            <th>Serial</th>
                            <th>Installed</th>
                            <th>Warranty</th>
                          </tr>
                        </thead>
                        <tbody>
                          {r.appliances.map((a) => {
                            const ws = warrantyStatus(a.warrantyExpiry);
                            return (
                              <tr key={a.id}>
                                <td>
                                  <strong>{a.name}</strong>
                                  {a.notes && <div className="text-[10px] text-slate-500">{a.notes}</div>}
                                </td>
                                <td>
                                  {a.brand} {a.model}
                                </td>
                                <td className="font-mono text-[10px]">{a.serial}</td>
                                <td className="whitespace-nowrap">{formatDate(a.installDate)}</td>
                                <td className="whitespace-nowrap">
                                  {formatDate(a.warrantyExpiry)}
                                  {ws === 'expired' && <div className="text-[10px] text-slate-500">expired</div>}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    {history.length > 0 && (
                      <table className="print-table mt-2">
                        <thead>
                          <tr>
                            <th style={{ width: '22mm' }}>Date</th>
                            <th>Work completed</th>
                            <th>Contractor</th>
                            <th style={{ width: '18mm' }}>Cost</th>
                          </tr>
                        </thead>
                        <tbody>
                          {history.map((w) => (
                            <tr key={w.id}>
                              <td className="whitespace-nowrap">{formatDate(w.date)}</td>
                              <td>
                                <strong>{w.title}</strong> <span className="text-slate-500">({w.kind})</span>
                                {w.details && <div className="text-[10px] text-slate-600">{w.details}</div>}
                              </td>
                              <td>
                                {w.contractor}
                                {w.contractorPhone && <div className="font-mono text-[10px]">{w.contractorPhone}</div>}
                              </td>
                              <td className="font-mono">{formatCurrency(w.cost)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </article>
                );
              })}
            </div>
          );
        })}
      </section>
    </div>
  );
}
