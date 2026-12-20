import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from 'react';
import { useSearchParams } from 'react-router';
import { GlowNode } from '@/components/ui/glow-node';
import { cx } from '@/components/ui/kn-utils';
import { Header } from '@/header';
import { CategoryPanel } from './category-panel';
import { ProjectPanel } from './project-card';
import { CATEGORIES, PROJECTS, type CategoryId } from './projects';
import './portfolio.css';

/** Only categories with projects get a node. */
const NODES = CATEGORIES.filter((c) =>
  PROJECTS.some((p) => p.category === c.id),
);

/**
 * The project showcase — where the cube on the desk leads.
 *
 * At rest the categories are round glow nodes floating down the screen, off
 * to alternating sides, drifting like the words on the desk. Opening one
 * raises a dark overlay over the page with its projects on it.
 *
 * Large screens: the open node glides to the top left, with the category's own
 * panel (links, facts) under it. Smaller: it glides to the bottom centre and
 * becomes just its word in a glow, and the category's panel comes last in the
 * column, after the projects. The open node, Escape, or a click on the
 * overlay's empty dark closes it at any size.
 *
 * The open category is the `?c=` search param, so it survives a reload and
 * the back button, and can be linked to.
 */
export function Portfolio() {
  const [params, setParams] = useSearchParams();
  const param = params.get('c');
  const category = NODES.find((n) => n.id === param) ?? null;
  const open = category?.id ?? null;

  const slots = useRef(new Map<CategoryId, HTMLDivElement>());
  const before = useFlip(slots, open);

  const show = (id: CategoryId | null) => {
    before.current = snapshot(slots.current);
    setParams(id ? { c: id } : {}, { replace: true, preventScrollReset: true });
  };

  // The open node closes it again, at any size.
  const press = (id: CategoryId) => show(open === id ? null : id);

  // A click on the overlay's empty dark closes it; one on anything on it
  // doesn't.
  const closeOnSelf = (e: MouseEvent<HTMLElement>) => {
    if (e.target === e.currentTarget) show(null);
  };

  // Escape closes; the page under the overlay doesn't scroll.
  const onEscape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape') show(null);
  });
  useEffect(() => {
    if (!open) return;
    window.addEventListener('keydown', onEscape);
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onEscape);
      root.style.overflow = was;
    };
  }, [open]);

  const projects = open ? PROJECTS.filter((p) => p.category === open) : [];

  return (
    <>
      <Header animateOnLoad />

      <nav aria-label="Project categories" className="portfolio-graph">
        {NODES.map((node, i) => {
          const side = i % 2 === 0 ? 'left' : 'right';
          return (
            // The slot keeps the node's place on the page while it's docked,
            // so the others don't shift; the dock is what moves.
            <div
              key={node.id}
              className="portfolio-node"
              data-side={side}
              style={
                {
                  '--row': i,
                  '--nudge': `${node.nudge}vw`,
                } as CSSProperties
              }
            >
              <div
                ref={(el) => {
                  if (el) slots.current.set(node.id, el);
                  else slots.current.delete(node.id);
                }}
                className={cx(
                  'portfolio-dock',
                  open === node.id && 'is-docked',
                )}
              >
                <div className="portfolio-float">
                  <GlowNode
                    className="portfolio-node-button"
                    active={open === node.id}
                    aria-expanded={open === node.id}
                    aria-controls="portfolio-projects"
                    onClick={() => press(node.id)}
                  >
                    {node.label}
                  </GlowNode>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {category && (
        <div className="portfolio-overlay glass-scroll" onClick={closeOnSelf}>
          <section
            id="portfolio-projects"
            aria-label={category.label}
            className="portfolio-projects"
            onClick={closeOnSelf}
          >
            {projects.map((project, i) => (
              <ProjectPanel
                key={`${category.id}-${project.title}`}
                project={project}
                index={i}
              />
            ))}
            {/* After the projects: the foot of the column on smaller
                screens; large ones fix it under the docked node. */}
            <CategoryPanel category={category} index={projects.length} />
          </section>
        </div>
      )}
    </>
  );
}

const snapshot = (slots: Map<CategoryId, HTMLElement>) =>
  new Map([...slots].map(([id, el]) => [id, el.getBoundingClientRect()]));

/**
 * Glides a node from where it was to where it is now, when opening or closing
 * moves it (the open node docks top left, or at the bottom). The caller
 * snapshots the rects just before the change; this plays the difference back
 * on `translate`, which leaves the slot's own `transform` alone.
 */
function useFlip(
  slots: RefObject<Map<CategoryId, HTMLDivElement>>,
  open: CategoryId | null,
) {
  const before = useRef<Map<CategoryId, DOMRect> | null>(null);
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was) return;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      return;
    for (const [id, el] of slots.current) {
      const from = was.get(id);
      if (!from) continue;
      const to = el.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], {
        duration: 560,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      });
    }
  }, [open, slots]);
  return before;
}
