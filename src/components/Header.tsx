import { Eye, House, Pencil } from 'lucide-react';
import type { AppMode } from '../types/property';
import { cx } from './ui';

const NAV = [
  { href: '#overview', label: 'Overview' },
  { href: '#shutoffs', label: 'Shut-offs' },
  { href: '#walk', label: 'Walk the House' },
  { href: '#compliance', label: 'Compliance' },
  { href: '#handover', label: 'Handover' },
];

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  savedAt: Date | null;
  saveFailed: boolean;
}

export function Header({ mode, onModeChange, savedAt, saveFailed }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:h-16 sm:px-6">
        <a href="#overview" className="flex items-center gap-2.5" aria-label="HomePass home">
          <span className="relative grid size-8 place-items-center rounded-lg bg-slate-900 text-teal-300">
            <House className="size-[18px]" aria-hidden />
            <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight text-slate-900">HomePass</span>
            <span className="hidden text-[11px] text-slate-500 sm:block">Property handover passport</span>
          </span>
        </a>

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-md px-2.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {mode === 'edit' && (
            <span className={cx('hidden text-xs md:inline', saveFailed ? 'text-red-600' : 'text-slate-400')} aria-live="polite">
              {saveFailed
                ? 'Not saved — browser storage full or blocked'
                : savedAt
                  ? `Autosaved ${savedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
                  : 'Autosave on'}
            </span>
          )}
          <div role="radiogroup" aria-label="View mode" className="flex rounded-lg bg-slate-100 p-0.5 ring-1 ring-inset ring-slate-200">
            <ModeButton active={mode === 'edit'} onClick={() => onModeChange('edit')} icon={<Pencil className="size-3.5" aria-hidden />} long="Seller / Edit Mode" short="Edit" />
            <ModeButton active={mode === 'buyer'} onClick={() => onModeChange('buyer')} icon={<Eye className="size-3.5" aria-hidden />} long="Buyer Handover View" short="Buyer" />
          </div>
        </div>
      </div>
    </header>
  );
}

function ModeButton({ active, onClick, icon, long, short }: { active: boolean; onClick: () => void; icon: React.ReactNode; long: string; short: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3',
        active ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800',
      )}
    >
      {icon}
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{long}</span>
    </button>
  );
}
