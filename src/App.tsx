import { CheckCircle2, Eye, TriangleAlert, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ComplianceSection } from './components/ComplianceSection';
import { EmergencyPanel } from './components/EmergencyPanel';
import { FloorPlanSection } from './components/FloorPlanSection';
import { HandoverCenter } from './components/HandoverCenter';
import { Header } from './components/Header';
import { PinDrawer } from './components/PinDrawer';
import { PrintManual } from './components/PrintManual';
import { PropertyOverview } from './components/PropertyOverview';
import { RoomDrawer } from './components/RoomDrawer';
import { cx } from './components/ui';
import { createSampleProperty } from './data/sampleProperty';
import { useProperty } from './hooks/useProperty';
import { PIN_META } from './lib/constants';
import { uid } from './lib/ids';
import { createBlankProperty, emptyFinishes, exportProperty, loadMode, readPropertyFile, saveMode } from './lib/storage';
import type { AppMode, Floor, PinType, Selection, UtilityPin } from './types/property';

interface Toast {
  id: number;
  tone: 'ok' | 'error';
  text: string;
}

export default function App() {
  const { property, update, replace, savedAt, saveFailed } = useProperty();
  const [mode, setMode] = useState<AppMode>(() => loadMode());
  const [activeFloorId, setActiveFloorId] = useState(property.floors[0]?.id ?? '');
  const [selected, setSelected] = useState<Selection | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const editable = mode === 'edit';

  // Keep the active floor valid after imports/deletions.
  useEffect(() => {
    if (!property.floors.some((f) => f.id === activeFloorId)) setActiveFloorId(property.floors[0]?.id ?? '');
  }, [property.floors, activeFloorId]);

  // Close the drawer if its subject was deleted.
  useEffect(() => {
    if (!selected) return;
    const exists = selected.kind === 'room' ? property.rooms.some((r) => r.id === selected.id) : property.pins.some((p) => p.id === selected.id);
    if (!exists) setSelected(null);
  }, [property.rooms, property.pins, selected]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = (tone: Toast['tone'], text: string) => setToast({ id: Date.now(), tone, text });

  const changeMode = (m: AppMode) => {
    setMode(m);
    saveMode(m);
  };

  const select = useCallback((sel: Selection) => setSelected(sel), []);
  const closeDrawer = useCallback(() => setSelected(null), []);

  const openPin = (pin: UtilityPin) => {
    setActiveFloorId(pin.floorId);
    setSelected({ kind: 'pin', id: pin.id });
    document.getElementById('walk')?.scrollIntoView({ block: 'start' });
  };

  const openRoom = (roomId: string) => {
    const room = property.rooms.find((r) => r.id === roomId);
    if (!room) return;
    setActiveFloorId(room.floorId);
    setSelected({ kind: 'room', id: roomId });
  };

  const addRoom = (floor: Floor) => {
    const id = uid('room');
    const w = Math.min(3, floor.width);
    const h = Math.min(3, floor.height);
    const count = property.rooms.filter((r) => r.floorId === floor.id).length;
    const offset = (count % 5) * 0.4;
    update((d) => {
      d.rooms.push({
        id,
        floorId: floor.id,
        name: floor.kind === 'exterior' ? 'New Area' : 'New Room',
        x: Math.min(0.4 + offset, floor.width - w),
        y: Math.min(0.4 + offset, floor.height - h),
        w,
        h,
        finishes: emptyFinishes(),
        appliances: [],
        history: [],
        notes: '',
      });
    });
    setSelected({ kind: 'room', id });
  };

  const dropPin = (floor: Floor, type: PinType) => {
    const id = uid('pin');
    update((d) => {
      d.pins.push({ id, floorId: floor.id, type, label: PIN_META[type].label, x: Math.round(floor.width * 5) / 10, y: Math.round(floor.height * 5) / 10, location: '', instructions: '' });
    });
    setSelected({ kind: 'pin', id });
  };

  const addFloor = () => {
    const id = uid('floor');
    const interiorCount = property.floors.filter((f) => f.kind === 'interior').length;
    const names = ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor', 'Loft'];
    const base = property.floors.find((f) => f.kind === 'interior') ?? property.floors[0];
    update((d) => {
      const floor: Floor = { id, name: names[interiorCount] ?? `Floor ${interiorCount + 1}`, kind: 'interior', width: base?.width ?? 10, height: base?.height ?? 10 };
      const firstExterior = d.floors.findIndex((f) => f.kind === 'exterior');
      if (firstExterior === -1) d.floors.push(floor);
      else d.floors.splice(firstExterior, 0, floor);
    });
    setActiveFloorId(id);
  };

  const handleExport = () => {
    const name = exportProperty(property);
    notify('ok', `Downloaded ${name}`);
  };

  const handleImport = async (file: File) => {
    try {
      const next = await readPropertyFile(file);
      if (!window.confirm(`Load “${next.overview.address || file.name}”? This replaces the passport currently stored in this browser.`)) return;
      replace(next);
      setSelected(null);
      setActiveFloorId(next.floors[0].id);
      notify('ok', `Loaded ${next.overview.address || file.name}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not read that file.');
    }
  };

  const handlePrint = () => {
    setSelected(null);
    // Let the drawer unmount before the print snapshot is taken.
    window.setTimeout(() => window.print(), 50);
  };

  const resetSample = () => {
    if (!window.confirm('Replace the current passport with the sample house? Download a handover pack first if you want to keep your data.')) return;
    const sample = createSampleProperty();
    replace(sample);
    setSelected(null);
    setActiveFloorId(sample.floors[0].id);
    notify('ok', 'Sample property reloaded.');
  };

  const startBlank = () => {
    if (!window.confirm('Start a blank passport? The current data in this browser will be replaced.')) return;
    const blank = createBlankProperty();
    replace(blank);
    setSelected(null);
    setActiveFloorId(blank.floors[0].id);
    notify('ok', 'Blank passport created — start with the address.');
  };

  const selectedRoom = selected?.kind === 'room' ? (property.rooms.find((r) => r.id === selected.id) ?? null) : null;
  const selectedPin = selected?.kind === 'pin' ? (property.pins.find((p) => p.id === selected.id) ?? null) : null;

  return (
    <>
      <div className="min-h-dvh bg-white print:hidden">
        <Header mode={mode} onModeChange={changeMode} savedAt={savedAt} saveFailed={saveFailed} />

        {!editable && (
          <div className="border-b border-line bg-slate-50">
            <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-[13px] text-slate-700 sm:px-6">
              <Eye className="size-4 shrink-0 text-teal-700" strokeWidth={1.75} aria-hidden />
              You are viewing the handover copy. Switch to Seller / Edit Mode to make changes.
            </p>
          </div>
        )}

        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl space-y-16 px-4 pb-24 pt-8 outline-none sm:space-y-24 sm:px-6 sm:pt-12">
          <PropertyOverview property={property} editable={editable} update={update} />
          <EmergencyPanel property={property} onOpenPin={openPin} />
          <FloorPlanSection
            property={property}
            editable={editable}
            update={update}
            activeFloorId={activeFloorId}
            onFloorChange={setActiveFloorId}
            selected={selected}
            onSelect={select}
            onAddRoom={addRoom}
            onDropPin={dropPin}
            onAddFloor={addFloor}
          />
          <ComplianceSection property={property} editable={editable} update={update} onOpenRoom={openRoom} />
          <HandoverCenter
            property={property}
            editable={editable}
            update={update}
            onExport={handleExport}
            onImport={handleImport}
            onPrint={handlePrint}
            onResetSample={resetSample}
            onStartBlank={startBlank}
          />
        </main>

        <footer className="border-t border-slate-900">
          <div className="mx-auto max-w-7xl px-4 py-6 text-[13px] leading-5 text-slate-600 sm:px-6">
            HomePass keeps everything in this browser and uploads nothing. The details are supplied by the owner. Use a Gas Safe registered engineer for gas work and a registered electrician for electrics.
          </div>
        </footer>

        <RoomDrawer room={selectedRoom} property={property} editable={editable} update={update} onClose={closeDrawer} />
        <PinDrawer pin={selectedPin} property={property} editable={editable} update={update} onClose={closeDrawer} />

        {toast && (
          <div className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4" role="status" aria-live="polite">
            <div className={cx('toast flex max-w-md items-center gap-2.5 rounded-[4px] px-4 py-3 text-[14px] font-medium text-white shadow-lg', toast.tone === 'ok' ? 'bg-slate-900' : 'bg-red-700')}>
              {toast.tone === 'ok' ? <CheckCircle2 className="size-4 shrink-0 text-teal-300" aria-hidden /> : <TriangleAlert className="size-4 shrink-0" aria-hidden />}
              <span className="min-w-0 break-words">{toast.text}</span>
              <button type="button" onClick={() => setToast(null)} className="ml-1 rounded p-0.5 text-white/70 hover:text-white" aria-label="Dismiss">
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        )}
      </div>

      <PrintManual property={property} />
    </>
  );
}
