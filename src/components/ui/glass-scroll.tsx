import {
  useEffect,
  useMemo,
  useRef,
  type ComponentPropsWithRef,
  type ElementType,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react';
import './glass-scroll.css';
import { cx, mergeRefs } from './kn-utils';

export interface GlassScrollProps extends ComponentPropsWithRef<'div'> {
  /** The element to render. Defaults to `div`. */
  as?: ElementType;
  /**
   * Set when the box fills a GlassPanel (or anything rounded). The native bar
   * gives way to a drawn thumb that runs down the panel's right side and, at
   * either end of the scroll, curls nearly half of the way round the corner.
   * The box takes the radius of what it sits in.
   */
  panel?: boolean;
}

/**
 * A box that scrolls with the glass scrollbar: `overflow: auto` plus
 * `.glass-scroll`. Give it a height (or max-height) with your own classes.
 * For the page's own scrollbar, put `glass-scroll` on <html> instead and
 * import `glass-scroll.css` once at the root.
 */
export function GlassScroll({
  as: Tag = 'div',
  panel = false,
  className,
  ...props
}: GlassScrollProps) {
  if (panel) return <PanelScroll as={Tag} className={className} {...props} />;
  return (
    <Tag
      className={cx('glass-scroll glass-scroll-box', className)}
      {...props}
    />
  );
}

/** How far in from the panel's edge the thumb runs, in px. */
const INSET = 5;
/** The thumb's width, in px (its round caps add half of it at each end). */
const WIDTH = 4;
/** The shortest the thumb gets, in px. */
const MIN_THUMB = 28;
/** How far round the corner's quarter turn the thumb curls: nearly half. */
const CURL = (Math.PI / 2) * 0.475;

interface Run {
  /** The path's full length. */
  length: number;
  /** How far the thumb can travel along it. */
  track: number;
  /** The thumb's length. */
  thumb: number;
  /** How far the box can scroll. */
  range: number;
}

function PanelScroll({
  as: Tag = 'div',
  className,
  ref,
  children,
  ...props
}: Omit<GlassScrollProps, 'panel'>) {
  const frame = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLElement | null>(null);
  const grip = useRef<SVGGElement>(null);
  const run = useRef<Run>({ length: 0, track: 0, thumb: 0, range: 0 });

  // Stable while the caller's ref is, so React doesn't detach and reattach it
  // on every render.
  const setBox = useMemo(
    () => mergeRefs<HTMLElement>(box, ref as Ref<HTMLElement> | undefined),
    [ref],
  );

  useEffect(() => {
    const el = box.current;
    const f = frame.current;
    const g = grip.current;
    if (!el || !f || !g) return;
    const paths = [...g.querySelectorAll('path')];
    let raf = 0;

    // Scrolling only slides the dash along the path it already has — done in
    // the scroll event itself, so the thumb never trails the content.
    const place = () => {
      const { track, thumb, range } = run.current;
      if (!range) return;
      const at = WIDTH / 2 + ((track - thumb) * el.scrollTop) / range;
      for (const p of paths) p.style.strokeDashoffset = `${-at}`;
    };

    // The path itself is redrawn only when the box or its content resizes.
    const measure = () => {
      raf = 0;
      const w = el.offsetWidth;
      const h = el.clientHeight;
      const range = el.scrollHeight - h;
      if (range <= 1 || w < INSET * 4) {
        run.current.range = 0;
        f.removeAttribute('data-scrollable');
        return;
      }
      f.setAttribute('data-scrollable', '');

      const style = getComputedStyle(el);
      const rt = Math.min(parseFloat(style.borderTopRightRadius) || 0, h / 2);
      const rb = Math.min(
        parseFloat(style.borderBottomRightRadius) || 0,
        h / 2,
      );
      const x = w - INSET;
      let d: string;
      let length = 0;

      // Top: from nearly half of the way round the corner down to the side.
      const ct = rt - INSET;
      const top = ct > 0 ? rt : INSET;
      if (ct > 0) {
        const sx = w - rt + ct * Math.cos(CURL);
        const sy = rt - ct * Math.sin(CURL);
        d = `M${sx} ${sy}A${ct} ${ct} 0 0 1 ${x} ${top}`;
        length += ct * CURL;
      } else d = `M${x} ${top}`;

      // Bottom: down the side, then nearly half of the way round.
      const cb = rb - INSET;
      const bottom = cb > 0 ? h - rb : h - INSET;
      d += `L${x} ${bottom}`;
      length += Math.max(0, bottom - top);
      if (cb > 0) {
        const ex = w - rb + cb * Math.cos(CURL);
        const ey = h - rb + cb * Math.sin(CURL);
        d += `A${cb} ${cb} 0 0 1 ${ex} ${ey}`;
        length += cb * CURL;
      }

      // The caps stay on the path: the dash runs inside it by half a width.
      const track = Math.max(0, length - WIDTH);
      const thumb = Math.min(
        track,
        Math.max(MIN_THUMB, (track * h) / (h + range)),
      );
      run.current = { length, track, thumb, range };
      for (const p of paths) {
        p.setAttribute('d', d);
        p.style.strokeDasharray = `${thumb} ${length * 2}`;
      }
      place();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    const resize = new ResizeObserver(schedule);
    const watch = () => {
      resize.disconnect();
      resize.observe(el);
      for (const child of el.children) resize.observe(child);
      schedule();
    };
    const mutate = new MutationObserver(watch);
    mutate.observe(el, { childList: true });
    el.addEventListener('scroll', place, { passive: true });
    measure();
    watch();
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      mutate.disconnect();
      el.removeEventListener('scroll', place);
    };
  }, []);

  // Dragging the thumb: the wheel, touch and keys still scroll the box itself.
  const drag = (e: ReactPointerEvent<SVGPathElement>) => {
    const el = box.current;
    const f = frame.current;
    if (!el || !f || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const { track, thumb, range } = run.current;
    const ratio = range / Math.max(1, track - thumb);
    const y0 = e.clientY;
    const s0 = el.scrollTop;
    f.setAttribute('data-dragging', '');
    const move = (ev: PointerEvent) => {
      el.scrollTop = s0 + (ev.clientY - y0) * ratio;
    };
    const end = () => {
      f.removeAttribute('data-dragging');
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  };

  return (
    <div ref={frame} className="glass-scroll-frame">
      <Tag
        ref={setBox}
        className={cx('glass-scroll-box', className)}
        {...props}
      >
        {children}
      </Tag>
      <svg className="glass-scroll-rail" aria-hidden="true">
        <g ref={grip} className="glass-scroll-grip">
          <path className="glass-scroll-hit" onPointerDown={drag} />
          <path className="glass-scroll-thumb" />
        </g>
      </svg>
    </div>
  );
}
