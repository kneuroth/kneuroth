import type { CSSProperties } from 'react';
import { GlassPanel } from '@/components/ui/glass-panel';
import { GlassScroll } from '@/components/ui/glass-scroll';
import { GlowButton } from '@/components/ui/glow-button';
import { cx } from '@/components/ui/kn-utils';
import { GithubIcon } from '@/icons';
import { offsite } from '@/lib/links';
import type { Category } from './projects';

/**
 * The open category's own panel: its links and its facts (for software, the
 * degree and the jobs — no descriptions). A category with neither still gets
 * the panel, empty, so the space is there. Wide screens hang it under the
 * docked node on the left; below that it comes last in the column, after the
 * projects. `index` is its place in that column, for the entrance stagger.
 */
export function CategoryPanel({
  category,
  index,
}: {
  category: Category;
  index: number;
}) {
  const empty = !category.github && !category.groups?.length;
  return (
    <GlassPanel
      as="aside"
      id="portfolio-about"
      aria-label={category.label}
      className={cx('portfolio-about', empty && 'is-empty')}
      style={{ '--i': index } as CSSProperties}
    >
      {/* The scroll lives inside: on the panel it would clip the edge, which
          stands proud of it. Its thumb follows the panel's corners. */}
      <GlassScroll
        panel
        className="portfolio-about-body flex flex-col gap-5 p-5"
      >
        {category.github && (
          <GlowButton
            variant="icon"
            rounded
            aria-label="GitHub"
            href={category.github}
            {...offsite}
            icon={<GithubIcon />}
            className="self-start text-xl"
          />
        )}
        {category.groups?.map((group) => (
          <section key={group.heading} className="flex flex-col gap-3">
            <h2 className="text-sm text-frenchgrey">{group.heading}</h2>
            <ul className="flex flex-col gap-3">
              {group.facts.map((fact) => (
                <li
                  key={`${fact.title}-${fact.place}`}
                  className="leading-snug"
                >
                  <span className="block font-semibold text-white">
                    {fact.title}
                  </span>
                  {(fact.place || fact.when) && (
                    <span className="block text-sm text-white/70">
                      {[fact.place, fact.when].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </GlassScroll>
    </GlassPanel>
  );
}
