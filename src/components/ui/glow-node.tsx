'use client';

import { useRef, type ComponentPropsWithRef, type SVGProps } from 'react';
import './glow-node.css';
import { cx, mergeRefs, useGlowDelay } from './kn-utils';

export interface GlowNodeProps extends ComponentPropsWithRef<'button'> {
  /** Open: the disc swells and burns and the node stays forward. Pair it with
      the ARIA that fits — `aria-expanded` for a node that shows something,
      `aria-pressed` for a toggle. */
  active?: boolean;
}

/**
 * A GlowButton drawn as a point on a graph: the word inside a circle of dark
 * frost, the cube ring blooming round its rim. It brings its own ground, so it
 * reads on any surface and has no variants. Children are the word. What it
 * opens hangs off it on `GlowWire`s — measure the node itself for a wire's
 * start.
 */
export function GlowNode({
  active = false,
  className,
  ref,
  ...props
}: GlowNodeProps) {
  const host = useRef<HTMLButtonElement>(null);
  useGlowDelay(host);

  return (
    <button
      type="button"
      {...props}
      ref={mergeRefs(host, ref)}
      className={cx('glow-link glow-node', className)}
      data-active={active ? '' : undefined}
    />
  );
}

export interface GlowWireProps extends Omit<SVGProps<SVGGElement>, 'd'> {
  /** The path, from the node outward: the colour races in this direction. */
  d: string;
}

/**
 * A live connection: an SVG group (put it in your own `<svg>`) that draws `d`
 * in once, then runs a fast band of the cube triad along it. Key it to what
 * it connects, so a new connection draws in afresh.
 */
export function GlowWire({ d, className, ...props }: GlowWireProps) {
  return (
    <g className={cx('glow-wire', className)} {...props}>
      <path className="glow-wire-base" d={d} pathLength={1} />
      <path className="glow-wire-pulse glow-wire-pulse-w" d={d} />
      <path className="glow-wire-pulse glow-wire-pulse-a" d={d} />
      <path className="glow-wire-pulse glow-wire-pulse-b" d={d} />
    </g>
  );
}
