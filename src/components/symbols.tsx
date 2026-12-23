import { PIN_META } from '../lib/constants';
import type { PinType } from '../types/property';

/*
 * Building-services symbols in the style of a services drawing legend.
 * Stopcocks use the standard valve symbol (two triangles meeting at a
 * point, with a spindle and handle); the other points carry the letter
 * tags used on drawings (CU, GM, EM, B, AP). Everything is drawn on a
 * grid centred at 0,0 so it can sit inside the floor plan SVG or in HTML.
 */

interface GlyphProps {
  type: PinType;
  /** Outer radius in SVG units. */
  r?: number;
  /** Draw the white halo that separates the pin from the plan. */
  halo?: boolean;
}

export function PinGlyph({ type, r = 17, halo = true }: GlyphProps) {
  const meta = PIN_META[type];
  const k = r / 17;
  const ink = '#FFFFFF';
  return (
    <g>
      <circle r={r} fill={meta.color} stroke={halo ? '#FFFFFF' : 'none'} strokeWidth={halo ? 3 * k : 0} />
      <g transform={`scale(${k})`} style={{ pointerEvents: 'none' }}>
        {type === 'stopcock' && (
          <g transform="translate(0 3)">
            {/* Valve body */}
            <path d="M-8.5 -5 L0 0 L-8.5 5 Z M8.5 -5 L0 0 L8.5 5 Z" fill={ink} />
            {/* Spindle and handle */}
            <path d="M0 0 V-9.5 M-4.5 -9.5 H4.5" stroke={ink} strokeWidth={2} strokeLinecap="square" fill="none" />
          </g>
        )}
        {type === 'other' && (
          <g fill="none" stroke={ink} strokeWidth={1.75}>
            <circle r={5.5} />
            <path d="M0 -10 V-5.5 M0 5.5 V10 M-10 0 H-5.5 M5.5 0 H10" strokeLinecap="square" />
          </g>
        )}
        {meta.code && (
          <text
            textAnchor="middle"
            dominantBaseline="central"
            y={0.5}
            fill={ink}
            fontSize={meta.code.length > 1 ? 12 : 15}
            fontWeight={700}
            style={{ fontStretch: '112%', letterSpacing: meta.code.length > 1 ? '-0.02em' : 0 }}
          >
            {meta.code}
          </text>
        )}
      </g>
    </g>
  );
}

/** The same symbol as a standalone inline SVG for use in HTML. */
export function PinIcon({ type, size = 40, className }: { type: PinType; size?: number; className?: string }) {
  return (
    <svg viewBox="-19 -19 38 38" width={size} height={size} className={className} aria-hidden focusable="false">
      <PinGlyph type={type} r={17.5} halo={false} />
    </svg>
  );
}

/** A plain drafting cross used for close buttons. */
export function CloseMark({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden focusable="false">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" fill="none" />
    </svg>
  );
}
