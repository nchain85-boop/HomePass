import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { PIN_META } from '../lib/constants';
import type { Floor, Room, Selection, UtilityPin } from '../types/property';

/** Pixels (SVG user units) per metre. */
export const SCALE = 60;
const MARGIN = 0.7; // metres of margin for rulers
const MIN_SIZE = 1; // metres
const DRAG_THRESHOLD = 0.08; // metres moved before a press becomes a drag

const snap = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

type DragKind = 'move' | 'resize' | 'pin';

interface DragState {
  kind: DragKind;
  id: string;
  pointerId: number;
  start: { x: number; y: number };
  orig: { x: number; y: number; w: number; h: number };
  moved: boolean;
}

interface Props {
  floor: Floor;
  rooms: Room[];
  pins: UtilityPin[];
  editable: boolean;
  selected: Selection | null;
  onSelect?: (sel: Selection) => void;
  onRoomChange?: (id: string, patch: Partial<Pick<Room, 'x' | 'y' | 'w' | 'h'>>) => void;
  onPinChange?: (id: string, patch: Pick<UtilityPin, 'x' | 'y'>) => void;
  /** Static rendering for the printed manual: no interaction, fixed sizing. */
  printMode?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function FloorPlanCanvas({ floor, rooms, pins, editable, selected, onSelect, onRoomChange, onPinChange, printMode, className, style }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const exterior = floor.kind === 'exterior';
  const W = floor.width * SCALE;
  const H = floor.height * SCALE;
  const M = MARGIN * SCALE;
  const patternId = `grid-${floor.id}${printMode ? '-print' : ''}`;

  const toWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: p.x / SCALE, y: p.y / SCALE };
  };

  const begin = (e: PointerEvent, kind: DragKind, id: string, orig: DragState['orig']) => {
    if (printMode) return;
    // Read-only views select on click (see onClick below) so touch scrolling still works.
    if (!editable) return;
    e.stopPropagation();
    if (e.button !== 0) return;
    e.preventDefault();
    dragRef.current = { kind, id, pointerId: e.pointerId, start: toWorld(e.clientX, e.clientY), orig, moved: false };
    svgRef.current?.setPointerCapture(e.pointerId);
    setDragId(id);
  };

  const move = (e: PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const p = toWorld(e.clientX, e.clientY);
    const dx = p.x - d.start.x;
    const dy = p.y - d.start.y;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    d.moved = true;
    const o = d.orig;
    if (d.kind === 'move') {
      onRoomChange?.(d.id, {
        x: clamp(snap(o.x + dx), 0, Math.max(0, floor.width - o.w)),
        y: clamp(snap(o.y + dy), 0, Math.max(0, floor.height - o.h)),
      });
    } else if (d.kind === 'resize') {
      onRoomChange?.(d.id, {
        w: clamp(snap(o.w + dx), MIN_SIZE, floor.width - o.x),
        h: clamp(snap(o.h + dy), MIN_SIZE, floor.height - o.y),
      });
    } else {
      onPinChange?.(d.id, { x: clamp(snap(o.x + dx), 0, floor.width), y: clamp(snap(o.y + dy), 0, floor.height) });
    }
  };

  const end = (e: PointerEvent) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    dragRef.current = null;
    setDragId(null);
    if (svgRef.current?.hasPointerCapture(e.pointerId)) svgRef.current.releasePointerCapture(e.pointerId);
    if (!d.moved) onSelect?.(d.kind === 'pin' ? { kind: 'pin', id: d.id } : { kind: 'room', id: d.id });
  };

  const keySelect = (e: KeyboardEvent, sel: Selection) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(sel);
    }
  };

  const ticks = (length: number) => Array.from({ length: Math.floor(length) + 1 }, (_, i) => i);
  const labelEvery = floor.width > 14 || floor.height > 14 ? 2 : 1;

  return (
    <svg
      ref={svgRef}
      viewBox={`${-M} ${-M} ${W + M * 1.4} ${H + M * 1.4}`}
      className={className}
      style={{ touchAction: editable && !printMode ? 'none' : 'manipulation', userSelect: 'none', ...style }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      role="img"
      aria-label={`${floor.name} plan, ${floor.width} by ${floor.height} metres`}
    >
      <defs>
        <pattern id={patternId} width={SCALE} height={SCALE} patternUnits="userSpaceOnUse">
          <path d={`M ${SCALE / 2} 0 V ${SCALE} M 0 ${SCALE / 2} H ${SCALE}`} stroke="#E2E8F0" strokeWidth="0.75" fill="none" />
          <path d={`M ${SCALE} 0 V ${SCALE} H 0`} stroke="#CBD5E1" strokeWidth="1" fill="none" />
        </pattern>
      </defs>

      {/* Canvas & grid */}
      <rect x={0} y={0} width={W} height={H} fill={exterior ? '#F7FDFB' : '#F8FAFC'} />
      <rect x={0} y={0} width={W} height={H} fill={`url(#${patternId})`} stroke="#94A3B8" strokeWidth={1} />

      {/* Rulers */}
      <g fontSize={11} fill="#64748B">
        {ticks(floor.width).map((i) => (
          <g key={`tx${i}`}>
            <line x1={i * SCALE} y1={-6} x2={i * SCALE} y2={0} stroke="#94A3B8" />
            {i % labelEvery === 0 && (
              <text x={i * SCALE} y={-12} textAnchor="middle">
                {i}
              </text>
            )}
          </g>
        ))}
        {ticks(floor.height).map((i) => (
          <g key={`ty${i}`}>
            <line x1={-6} y1={i * SCALE} x2={0} y2={i * SCALE} stroke="#94A3B8" />
            {i % labelEvery === 0 && (
              <text x={-12} y={i * SCALE + 4} textAnchor="end">
                {i}
              </text>
            )}
          </g>
        ))}
        <text x={W + 12} y={-12} textAnchor="start" fill="#0e766d" fontWeight={600}>
          m
        </text>
      </g>

      {/* Rooms */}
      {rooms.map((r) => {
        const isSel = selected?.kind === 'room' && selected.id === r.id;
        const w = r.w * SCALE;
        const h = r.h * SCALE;
        const maxChars = Math.max(3, Math.floor(w / 8.5));
        const name = r.name.length > maxChars ? `${r.name.slice(0, maxChars - 1)}…` : r.name;
        const items = r.appliances.length;
        const records = r.history.length;
        const showMeta = w >= 120 && h >= 80;
        const showDims = !showMeta && w >= 70 && h >= 60;
        const swatch = r.finishes.walls.colour ? r.finishes.walls.hex : null;
        return (
          <g
            key={r.id}
            transform={`translate(${r.x * SCALE} ${r.y * SCALE})`}
            className={printMode ? undefined : 'room-block'}
            style={{ cursor: printMode ? 'default' : editable ? (dragId === r.id ? 'grabbing' : 'grab') : 'pointer' }}
            onPointerDown={(e) => begin(e, 'move', r.id, { x: r.x, y: r.y, w: r.w, h: r.h })}
            onClick={!editable && !printMode ? () => onSelect?.({ kind: 'room', id: r.id }) : undefined}
            onKeyDown={(e) => keySelect(e, { kind: 'room', id: r.id })}
            tabIndex={printMode ? undefined : 0}
            role={printMode ? undefined : 'button'}
            aria-label={printMode ? undefined : `${r.name}, ${r.w.toFixed(1)} by ${r.h.toFixed(1)} metres, ${items} items`}
          >
            <rect
              width={w}
              height={h}
              fill={exterior ? '#ECFDF5' : '#FFFFFF'}
              fillOpacity={exterior ? 0.85 : 1}
              stroke={isSel ? '#0e766d' : '#0F172A'}
              strokeWidth={isSel ? 5 : exterior ? 1.5 : 4.5}
              strokeDasharray={exterior && !isSel ? '8 5' : undefined}
              className="room-rect"
            />
            {isSel && <rect x={-5} y={-5} width={w + 10} height={h + 10} fill="none" stroke="#0e766d" strokeOpacity={0.3} strokeWidth={2} />}
            {swatch && <circle cx={14} cy={14} r={6} fill={swatch} stroke="#0F172A" strokeOpacity={0.35} strokeWidth={1} />}
            <text x={w / 2} y={h / 2 + (showMeta ? -10 : 5)} textAnchor="middle" fontSize={15} fontWeight={600} fill="#0F172A" style={{ pointerEvents: 'none' }}>
              {name}
            </text>
            {showDims && (
              <text x={w / 2} y={h / 2 + 24} textAnchor="middle" fontSize={11.5} fill="#0e766d" style={{ pointerEvents: 'none' }}>
                {r.w.toFixed(1)} × {r.h.toFixed(1)} m
              </text>
            )}
            {showMeta && (
              <>
                <text x={w / 2} y={h / 2 + 9} textAnchor="middle" fontSize={11.5} fill="#0e766d" style={{ pointerEvents: 'none' }}>
                  {r.w.toFixed(1)} × {r.h.toFixed(1)} m
                </text>
                <text x={w / 2} y={h / 2 + 26} textAnchor="middle" fontSize={11} fill="#64748B" style={{ pointerEvents: 'none' }}>
                  {items === 0 && records === 0 ? 'Nothing logged' : `${items} appliance${items === 1 ? '' : 's'}, ${records} job${records === 1 ? '' : 's'}`}
                </text>
              </>
            )}
            {editable && !printMode && (
              <g
                transform={`translate(${w - 18} ${h - 18})`}
                style={{ cursor: 'nwse-resize' }}
                onPointerDown={(e) => begin(e, 'resize', r.id, { x: r.x, y: r.y, w: r.w, h: r.h })}
                aria-hidden
              >
                <rect width={22} height={22} x={-2} y={-2} fill="transparent" />
                <rect width={16} height={16} rx={1} fill="#0e766d" />
                <path d="M4 12 L12 4 M8 12 L12 8" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}

      {/* Utility pins */}
      {pins.map((p) => {
        const meta = PIN_META[p.type];
        const Icon = meta.icon;
        const isSel = selected?.kind === 'pin' && selected.id === p.id;
        return (
          <g
            key={p.id}
            transform={`translate(${p.x * SCALE} ${p.y * SCALE})`}
            style={{ cursor: printMode ? 'default' : editable ? (dragId === p.id ? 'grabbing' : 'grab') : 'pointer' }}
            onPointerDown={(e) => begin(e, 'pin', p.id, { x: p.x, y: p.y, w: 0, h: 0 })}
            onClick={!editable && !printMode ? () => onSelect?.({ kind: 'pin', id: p.id }) : undefined}
            onKeyDown={(e) => keySelect(e, { kind: 'pin', id: p.id })}
            tabIndex={printMode ? undefined : 0}
            role={printMode ? undefined : 'button'}
            aria-label={printMode ? undefined : `${meta.label}: ${p.label}`}
            className={printMode ? undefined : 'pin-marker'}
          >
            {isSel && <circle r={25} fill={meta.color} fillOpacity={0.18} stroke={meta.color} strokeWidth={2} />}
            <circle r={17} fill={meta.color} stroke="#FFFFFF" strokeWidth={3} />
            <Icon x={-10} y={-10} width={20} height={20} color="#FFFFFF" strokeWidth={2.25} style={{ pointerEvents: 'none' }} />
            {(isSel || printMode) && (
              <g style={{ pointerEvents: 'none' }}>
                <rect x={22} y={-11} rx={4} height={22} width={Math.max(54, (p.label || meta.short).length * 7 + 14)} fill="#0F172A" />
                <text x={29} y={4} fontSize={12} fontWeight={600} fill="#FFFFFF">
                  {p.label || meta.short}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
