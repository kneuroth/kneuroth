import { GlassPanel } from '@/components/ui/glass-panel';
import { cx } from '@/components/ui/kn-utils';
import { Header } from '@/header';
import { asset } from '@/lib/router';
import { PageTitle } from '@/page-title';

const DIR = 'portfolio-images/river-board-game';

/** A photo or the video, with its own pixel size: a panel's row is laid out
    from the shapes, so nothing in it is cropped. */
interface Media {
  file: string;
  alt: string;
  w: number;
  h: number;
  video?: boolean;
}

interface Box {
  heading: string;
  media: Media[];
  /** Spans both columns of the bento on a wide screen. */
  wide?: boolean;
}

const BOXES: Box[] = [
  {
    heading: 'Idea',
    wide: true,
    media: [
      { file: 'notebook.jpg', alt: 'Notebook', w: 1280, h: 853 },
      { file: 'laptop-screen.jpg', alt: 'Laptop screen', w: 1280, h: 853 },
    ],
  },
  {
    heading: 'Prototyping',
    media: [
      { file: 'prototyping.jpg', alt: 'Prototyping', w: 960, h: 1280 },
      { file: '3d-model.jpg', alt: '3D model', w: 1280, h: 658 },
    ],
  },
  {
    heading: 'Building',
    media: [
      { file: 'before-paint.jpg', alt: 'Before painting', w: 960, h: 1280 },
      {
        file: 'painting-pieces-stack.jpg',
        alt: 'Painting the pieces',
        w: 1280,
        h: 960,
      },
    ],
  },
  {
    heading: 'Result',
    wide: true,
    media: [
      { file: 'stood-up.jpg', alt: 'Stood up', w: 1280, h: 960 },
      {
        file: 'float-video.mp4',
        alt: 'The board floating',
        w: 848,
        h: 464,
        video: true,
      },
    ],
  },
];

/**
 * The board game prototype as a bento: idea across the top, prototyping and
 * building side by side, the result across the bottom. One column on a phone.
 *
 * Inside a box the media share one row at a common height: each item grows in
 * proportion to its aspect ratio, so a portrait photo beside a landscape one
 * comes out level and uncropped at any width.
 */
export function ImmersiveBoardGame() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[rgb(6_10_20/0.35)] to-[rgb(6_10_20/0.5)]">
      <Header />
      <PageTitle title="Immersive Board Game Prototype" />
      <div className="mx-auto my-8 grid w-[calc(100%-2rem)] max-w-7xl gap-6 lg:grid-cols-2">
        {BOXES.map((box) => (
          <GlassPanel
            key={box.heading}
            className={cx('p-4 sm:p-6', box.wide && 'lg:col-span-2')}
          >
            <h2 className="mb-4 text-lg font-bold text-white">{box.heading}</h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              {box.media.map((m) => (
                <MediaTile key={m.file} media={m} />
              ))}
            </div>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}

function MediaTile({ media }: { media: Media }) {
  // Stacked full width on a phone; side by side, grown by aspect, above that.
  const style = {
    aspectRatio: `${media.w} / ${media.h}`,
    '--grow': media.w / media.h,
  } as React.CSSProperties;
  const className =
    'w-full min-w-0 rounded-lg object-cover shadow-lg shadow-black/30 sm:w-auto sm:flex-[var(--grow)_1_0]';

  if (media.video) {
    // Loops silently like a photo that moves — unless motion is turned down,
    // when it waits for the play button.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (
      <video
        src={asset(`${DIR}/${media.file}`)}
        aria-label={media.alt}
        style={style}
        className={className}
        autoPlay={!still}
        muted
        loop
        playsInline
        controls
        preload="metadata"
      />
    );
  }
  return (
    <img
      src={asset(`${DIR}/${media.file}`)}
      alt={media.alt}
      width={media.w}
      height={media.h}
      style={style}
      className={className}
      loading="lazy"
      decoding="async"
    />
  );
}
