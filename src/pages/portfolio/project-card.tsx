import { ArrowRight, ExternalLink } from 'lucide-react';
import { useState, type CSSProperties, type SyntheticEvent } from 'react';
import { GlassPanel } from '@/components/ui/glass-panel';
import { GlowButton } from '@/components/ui/glow-button';
import { cx } from '@/components/ui/kn-utils';
import { SweepLink } from '@/components/ui/sweep-link';
import { GithubIcon, OffsiteIcon } from '@/icons';
import { offsite } from '@/lib/links';
import { SweepNavLink, asset, useRouterLink } from '@/lib/router';
import type { Project, ProjectLink } from './projects';

/** Tile sizes (rem) by row, cycled: the sketch's rows are near-identical but
    never quite the same, so neither are these. [small tile's widest, big
    tile's widest, height]; each tile is as wide as its image, up to that. */
const SHAPES: [number, number, number][] = [
  [4.5, 9.5, 6.5],
  [4, 9, 5.75],
  [4.75, 8.75, 6.25],
];

/**
 * One project in an open category: a glass panel holding everything — a small
 * tile and a bigger one beside it, the words, the links. Nothing hangs over
 * its edge. The edge is lit with the cube colours — the reader opened it.
 *
 * `index` staggers the entrance and the edges' cube cycles, and picks the
 * tiles' sizes.
 */
export function ProjectPanel({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const images = project.images?.slice(0, 2) ?? [];
  const [small, big, height] = SHAPES[index % SHAPES.length]!;
  const tile = useTile();

  return (
    <GlassPanel
      as="article"
      glow="cube"
      className="portfolio-panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
      style={
        {
          '--i': index,
          '--small-w': `${small}rem`,
          '--big-w': `${big}rem`,
          '--tile-h': `${height}rem`,
          '--glow-delay': `${-index * 5.3}s`,
        } as CSSProperties
      }
    >
      {images.length > 0 && (
        <div className="flex max-w-full min-w-0 shrink-0 items-start gap-2">
          {tile(images[0]!, 'portfolio-tile-small')}
          {images[1] && tile(images[1], 'portfolio-tile-big')}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:self-stretch sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-white">
            <ProjectTitle project={project} />
          </h2>
          {project.description && (
            <p className="mt-1 text-sm text-white/70">{project.description}</p>
          )}
        </div>
        <ProjectLinks links={project.links} />
      </div>
    </GlassPanel>
  );
}

/** The heading is a link of its own: to the project's page on this site if it
    has one, else to the live project. Neither, and it's just the name. */
function ProjectTitle({ project }: { project: Project }) {
  const page = project.links?.find((l) => l.kind === 'page');
  if (page && 'to' in page)
    return <SweepNavLink to={page.to}>{project.title}</SweepNavLink>;
  const site = project.links?.find((l) => l.kind === 'site');
  if (site && 'href' in site)
    return (
      <SweepLink href={site.href} {...offsite}>
        {project.title}
        <OffsiteIcon />
      </SweepLink>
    );
  return <>{project.title}</>;
}

/** Below this, an asset is a sprite or icon: shown at its own size, not blown
    up to fill the tile. */
const MIN_NATURAL_PX = 200;

/**
 * A thumbnail tile renderer. Every image keeps its own framing — never
 * cropped: the tile has a set height and takes the image's width, up to a
 * cap; past the cap the image is fitted whole inside it. Small sprites sit at
 * their own size in the middle of the tile.
 */
function useTile() {
  const [small, setSmall] = useState<ReadonlySet<string>>(new Set());
  const onLoad = (src: string) => (e: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    if (w && h && (w < MIN_NATURAL_PX || h < MIN_NATURAL_PX))
      setSmall((set) => new Set(set).add(src));
  };

  return (src: string, className: string) => (
    <figure
      key={src}
      className={cx(
        'thumb flex shrink-0 items-center justify-center',
        className,
      )}
    >
      <img
        className={cx(
          'max-w-full object-contain',
          small.has(src) ? 'max-h-full p-2' : 'h-full w-auto',
        )}
        src={asset(src)}
        onLoad={onLoad(src)}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </figure>
  );
}

const LABELS = {
  page: 'Read more',
  site: 'Open project',
  github: 'View source on GitHub',
} as const;

function ProjectLinks({ links }: { links: ProjectLink[] | undefined }) {
  if (!links?.length) return null;
  return (
    <div className="flex shrink-0 gap-1 self-end">
      {links.map((link) => (
        <ProjectLinkButton
          key={'to' in link ? link.to : link.href}
          link={link}
        />
      ))}
    </div>
  );
}

/** Every link button's look; only where it goes and its icon differ. */
const LINK_BUTTON = { variant: 'icon', rounded: true, size: 'md' } as const;

function ProjectLinkButton({ link }: { link: ProjectLink }) {
  if (link.kind === 'page') return <PageButton to={link.to} />;
  return (
    <GlowButton
      {...LINK_BUTTON}
      aria-label={LABELS[link.kind]}
      href={link.href}
      {...offsite}
      icon={link.kind === 'github' ? <GithubIcon /> : <ExternalLink />}
    />
  );
}

/** Its own component so the router hook isn't called conditionally. */
function PageButton({ to }: { to: string }) {
  return (
    <GlowButton
      {...LINK_BUTTON}
      aria-label={LABELS.page}
      {...useRouterLink(to)}
      icon={<ArrowRight />}
    />
  );
}
