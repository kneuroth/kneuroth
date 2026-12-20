import { RESEARCH_URL } from '@/lib/links';

/** Where a panel's buttons go. `page` is a route on this site (a project with a
    page of its own, under /portfolio/<name>); the rest open off-site. */
export type ProjectLink =
  { kind: 'page'; to: string } | { kind: 'site' | 'github'; href: string };

export type CategoryId = 'software' | 'art' | 'research';

/** One line in a category's panel: what, where, when. Facts only — no
    descriptions. */
export interface Fact {
  title: string;
  place?: string;
  when?: string;
}

/** A titled list in a category's panel ("Education", "Experience"). */
export interface FactGroup {
  heading: string;
  facts: Fact[];
}

export interface Category {
  id: CategoryId;
  label: string;
  /** In % of the page's width: pulls the node in from its edge or pushes it
      out, so the nodes don't line up in two neat columns. */
  nudge: number;
  /** What the category's own panel holds. An empty panel still opens. */
  github?: string;
  groups?: FactGroup[];
}

/** The nodes on the portfolio page, down the screen in this order, sides
    alternating. A node with no projects isn't drawn. */
export const CATEGORIES: Category[] = [
  {
    id: 'software',
    label: 'Software',
    nudge: 0,
    github: 'https://github.com/kneuroth',
    groups: [
      {
        heading: 'Education',
        facts: [
          {
            title: 'Software Engineering',
            place: 'Western University',
            when: '2021',
          },
        ],
      },
      {
        heading: 'Experience',
        facts: [
          {
            title: 'Software Engineer',
            place: 'M&T Bank',
            when: '2022 – present',
          },
          {
            title: 'Software Consultant',
            place: 'Munvo',
            when: '2021 – 2022',
          },
          {
            title: 'Software Engineering Intern',
            place: 'IBM',
            when: '2019',
          },
        ],
      },
    ],
  },
  { id: 'art', label: 'Art', nudge: -3 },
  { id: 'research', label: 'Research', nudge: 5 },
];

export interface Project {
  title: string;
  /** The node it hangs off. */
  category: CategoryId;
  /** Kelly writes these herself. Leave it out rather than drafting one. */
  description?: string;
  /** The first two are shown: a small tile, then a bigger one. */
  images?: string[];
  /** The heading links to the `page` if there is one, else the `site`. */
  links?: ProjectLink[];
}

/** Display order: down each open category in this order. */
export const PROJECTS: Project[] = [
  {
    title: 'Wordle Bot',
    category: 'software',
    description: 'A chatbot that keeps the score of your Wordle games',
    images: [
      'portfolio-images/wordle-bot/scoreboard-chat.png',
      'portfolio-images/wordle-bot/wordle-scoreboard.jpg',
      'portfolio-images/wordle-bot/wordle-chat.jpg',
    ],
    links: [
      { kind: 'page', to: '/portfolio/wordle-league' },
      {
        kind: 'github',
        href: 'https://github.com/kneuroth/wordle-telegram-bot',
      },
    ],
  },
  {
    title: 'Immersive Board Game Prototype',
    category: 'art',
    images: [
      'portfolio-images/river-board-game/notebook.jpg',
      'portfolio-images/river-board-game/stood-up.jpg',
      'portfolio-images/river-board-game/3d-model.jpg',
    ],
    links: [{ kind: 'page', to: '/portfolio/immersive-board-game' }],
  },
  {
    title: 'Faculty Finder',
    category: 'software',
    description:
      'A keyword search for OCAD U faculty for students finding MRP advisors. Based on web scrapped advisor info. Results link to the OCAD faculty page or most relevant page found',
    images: ['portfolio-images/advisor-finder/image-1.png'],
    links: [
      { kind: 'site', href: 'https://kneuroth.github.io/ocad-advisor-finder/' },
      {
        kind: 'github',
        href: 'https://github.com/kneuroth/ocad-advisor-finder',
      },
    ],
  },
  {
    title: '3D Art',
    category: 'art',
    description: 'A collection of 3D printed art pieces',
    images: [
      '3d-art/bricks-thumb.JPG',
      '3d-art/tetris-thumb.jpg',
      '3d-art/table-top-thumb.JPG',
    ],
    links: [{ kind: 'page', to: '/portfolio/3d-art' }],
  },
  {
    title: 'Arcade',
    category: 'software',
    description: 'arcade game style sandbox collection, try paddle master!',
    images: [
      'portfolio-images/arcade/image1.png',
      'portfolio-images/arcade/image2.png',
      'portfolio-images/arcade/image3.png',
    ],
    links: [
      { kind: 'site', href: 'https://kneuroth.github.io/arcade/' },
      { kind: 'github', href: 'https://github.com/kneuroth/arcade' },
    ],
  },
  {
    title: "Kelly's Ride to Conquer Cancer",
    category: 'software',
    description:
      'endless-runner game built to support my PMRCC fundraising in 2026',
    images: [
      'portfolio-images/rtcc/logo.png',
      'portfolio-images/rtcc/biker.png',
      'portfolio-images/rtcc/cancer-cell.png',
    ],
    links: [
      { kind: 'site', href: 'https://kelly-conquers-cancer.netlify.app/' },
      { kind: 'github', href: 'https://github.com/kneuroth/kellys-rtcc' },
    ],
  },
  {
    title: 'Science Communication Research',
    category: 'research',
    images: [
      'portfolio-images/science-communication-research/research-wall.png',
    ],
    links: [{ kind: 'site', href: RESEARCH_URL }],
  },
];
