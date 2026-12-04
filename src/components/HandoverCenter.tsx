import { Download, FilePlus2, FolderOpen, PackageCheck, Printer, RotateCcw } from 'lucide-react';
import { useRef } from 'react';
import type { Recipe } from '../hooks/useProperty';
import { formatDate } from '../lib/dates';
import { FILE_EXTENSION } from '../lib/storage';
import type { Property } from '../types/property';
import { Button, Card, Field, SectionHeader } from './ui';

interface Props {
  property: Property;
  editable: boolean;
  update: (recipe: Recipe) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onPrint: () => void;
  onResetSample: () => void;
  onStartBlank: () => void;
}

export function HandoverCenter({ property, editable, update, onExport, onImport, onPrint, onResetSample, onStartBlank }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const h = property.handover;
  const stats = {
    rooms: property.rooms.length,
    appliances: property.rooms.reduce((n, r) => n + r.appliances.length, 0),
    records: property.rooms.reduce((n, r) => n + r.history.length, 0),
    pins: property.pins.length,
    certs: property.compliance.length,
  };
  const set = <K extends keyof Property['handover']>(key: K, value: string) =>
    update((d) => {
      d.handover[key] = value;
    });

  return (
    <section id="handover" className="scroll-mt-20">
      <SectionHeader icon={PackageCheck} eyebrow="Seller → buyer" title="Handover & export centre" subtitle="Everything in this passport travels with the house in one portable file." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ActionCard
          icon={Download}
          title="Download Handover Pack"
          body={`Exports the complete digital footprint as a ${FILE_EXTENSION} file — email it to your buyer, solicitor or letting agent.`}
          action={
            <Button variant="primary" icon={Download} onClick={onExport} className="w-full">
              Download Handover Pack (.json)
            </Button>
          }
        />
        <ActionCard
          icon={FolderOpen}
          title="Load Property File"
          body="Received a HomePass from a seller? Open it here to view or take over the property. It replaces the passport stored in this browser."
          action={
            <>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImport(file);
                  e.target.value = '';
                }}
              />
              <Button icon={FolderOpen} onClick={() => fileRef.current?.click()} className="w-full">
                Load Property File
              </Button>
            </>
          }
        />
        <ActionCard
          icon={Printer}
          title="Print / Save PDF Manual"
          body="A structured booklet: emergency shut-offs, floor plans, compliance schedule and room-by-room specs. Choose “Save as PDF” in the print dialog."
          action={
            <Button variant="amber" icon={Printer} onClick={onPrint} className="w-full">
              Print / Save PDF Handover Manual
            </Button>
          }
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">Message to the new owner</h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="From (seller / landlord)" value={h.sellerName} onChange={(v) => set('sellerName', v)} editable={editable} />
            <Field label="Handover date" type="date" value={h.handoverDate} onChange={(v) => set('handoverDate', v)} editable={editable} display={formatDate(h.handoverDate)} />
            <Field label="Contact after completion" value={h.sellerContact} onChange={(v) => set('sellerContact', v)} editable={editable} className="sm:col-span-2" />
            <Field label="Welcome note" value={h.welcomeMessage} onChange={(v) => set('welcomeMessage', v)} editable={editable} multiline className="sm:col-span-2" placeholder="Bin days, neighbours, quirks of the house…" />
          </dl>
        </Card>

        <Card className="flex flex-col p-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">What’s in this passport</h3>
          <dl className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-3">
            <Stat label="Rooms" value={stats.rooms} />
            <Stat label="Appliances" value={stats.appliances} />
            <Stat label="Work records" value={stats.records} />
            <Stat label="Utility pins" value={stats.pins} />
            <Stat label="Certificates" value={stats.certs} />
            <Stat label="Floors" value={property.floors.length} />
          </dl>
          <p className="mt-4 text-xs text-slate-500">
            Last changed {new Date(property.updatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}. Saved automatically in this browser only — download the pack to back it up.
          </p>
          {editable && (
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              <Button size="sm" variant="ghost" icon={RotateCcw} onClick={onResetSample}>
                Reload sample house
              </Button>
              <Button size="sm" variant="ghost" icon={FilePlus2} onClick={onStartBlank}>
                Start a blank passport
              </Button>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}

function ActionCard({ icon: Icon, title, body, action }: { icon: typeof Download; title: string; body: string; action: React.ReactNode }) {
  return (
    <Card className="flex flex-col p-5">
      <span className="grid size-10 place-items-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20">
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">{body}</p>
      <div className="mt-4">{action}</div>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
      <dd className="font-mono text-xl font-semibold text-slate-900">{value}</dd>
      <dt className="text-[11px] text-slate-500">{label}</dt>
    </div>
  );
}
