import type { AppMode } from '../types/property';
import { cx } from './ui';

const NAV = [
  { href: '#overview', label: 'Property' },
  { href: '#shutoffs', label: 'Shut-offs' },
  { href: '#walk', label: 'Floor plan' },
  { href: '#compliance', label: 'Schedule' },
  { href: '#handover', label: 'Handover' },
];

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  savedAt: Date | null;
  saveFailed: boolean;
}

/** Plan-view house mark: a single wall outline with the door gap. */
function Mark() {
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      <path d="M4 12 14 4l10 8v12H17" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinejoin="miter" />
      <path d="M11 24H4V12" fill="none" stroke="currentColor" strokeWidth="2.25" />
      <circle cx="21" cy="19" r="2.25" fill="#D97706" />
    </svg>
  );
}

export function Header({ mode, onModeChange, savedAt, saveFailed }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-sm">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-slate-900 focus:px-3 focus:py-2 focus:text-sm focus:text-white">
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:h-16 sm:px-6">
        <a href="#overview" className="flex items-center gap-2 text-slate-900" aria-label="HomePass, back to top">
          <Mark />
          <span className="type-wide text-[17px] font-bold" translate="no">
            HomePass
          </span>
        </a>

        <nav className="ml-6 hidden h-full items-stretch lg:flex" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="flex items-center border-b-2 border-transparent px-3 text-[14px] text-slate-600 transition-colors hover:border-slate-900 hover:text-slate-900">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          {mode === 'edit' && (
            <span className={cx('hidden text-[13px] md:inline', saveFailed ? 'font-medium text-red-700' : 'text-slate-500')} aria-live="polite">
              {saveFailed ? 'Not saved: browser storage is full or blocked' : savedAt ? `Saved ${savedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'Saves automatically'}
            </span>
          )}
          <div role="radiogroup" aria-label="View" className="flex border border-slate-900">
            <ModeButton active={mode === 'edit'} onClick={() => onModeChange('edit')} long="Seller / Edit Mode" short="Edit" />
            <ModeButton active={mode === 'buyer'} onClick={() => onModeChange('buyer')} long="Buyer Handover View" short="Buyer view" />
          </div>
        </div>
      </div>
    </header>
  );
}

function ModeButton({ active, onClick, long, short }: { active: boolean; onClick: () => void; long: string; short: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cx(
        'min-h-9 cursor-pointer px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600',
        active ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-100',
      )}
    >
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{long}</span>
    </button>
  );
}
