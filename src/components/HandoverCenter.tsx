import { Download, FolderOpen, Printer } from 'lucide-react';
import { useRef } from 'react';
import type { Recipe } from '../hooks/useProperty';
import { formatDate } from '../lib/dates';
import type { Property } from '../types/property';
import { Button, Field, SectionHeader } from './ui';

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
  const appliances = property.rooms.reduce((n, r) => n + r.appliances.length, 0);
  const records = property.rooms.reduce((n, r) => n + r.history.length, 0);
  const set = <K extends keyof Property['handover']>(key: K, value: string) =>
    update((d) => {
      d.handover[key] = value;
    });

  return (
    <section id="handover" aria-labelledby="handover-title" className="scroll-mt-20">
      <SectionHeader
        id="handover-title"
        title="Hand it over"
        subtitle={`This passport holds ${property.rooms.length} rooms, ${appliances} appliances, ${records} work records, ${property.pins.length} utility points and ${property.compliance.length} certificates. Send it as one file, or print it as a booklet.`}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button variant="primary" icon={Download} onClick={onExport}>
          Download handover pack
        </Button>
        <Button variant="amber" icon={Printer} onClick={onPrint}>
          Print or save as PDF
        </Button>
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
        <Button icon={FolderOpen} onClick={() => fileRef.current?.click()}>
          Open a HomePass file
        </Button>
      </div>
      <p className="mt-3 max-w-[70ch] text-[14px] leading-6 text-slate-600">
        The pack is a <span translate="no">.homepass.json</span> file you can email to your buyer, solicitor or letting agent. Opening one replaces the passport stored in this browser. Everything is saved on this device only, so download a pack to keep a copy.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <h3 className="mb-4 text-[15px] font-semibold text-slate-900">Note to the new owner</h3>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="From" value={h.sellerName} onChange={(v) => set('sellerName', v)} editable={editable} />
            <Field label="Keys handed over" type="date" value={h.handoverDate} onChange={(v) => set('handoverDate', v)} editable={editable} display={formatDate(h.handoverDate)} />
            <Field label="Contact after completion" value={h.sellerContact} onChange={(v) => set('sellerContact', v)} editable={editable} className="sm:col-span-2" />
            <Field label="Welcome note" value={h.welcomeMessage} onChange={(v) => set('welcomeMessage', v)} editable={editable} multiline className="sm:col-span-2" placeholder="Bin days, neighbours, quirks of the house…" />
          </dl>
        </div>
        {editable && (
          <div className="min-w-0 self-start border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <h3 className="text-[15px] font-semibold text-slate-900">Start again</h3>
            <p className="mt-1 text-[14px] leading-6 text-slate-600">Both options replace what is stored in this browser. Download a pack first if you want to keep it.</p>
            <div className="mt-3 flex flex-col items-start gap-1">
              <Button size="sm" variant="ghost" onClick={onResetSample} className="min-h-9 px-0! underline">
                Reload the sample house
              </Button>
              <Button size="sm" variant="ghost" onClick={onStartBlank} className="min-h-9 px-0! underline">
                Start a blank passport
              </Button>
            </div>
            <p className="mt-4 text-[13px] text-slate-500">Last changed {new Date(property.updatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.</p>
          </div>
        )}
      </div>
    </section>
  );
}
