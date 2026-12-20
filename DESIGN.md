# Design — kneuroth.github.io

The components, colour, type and motion rules live in kneuroth-ui's
[DESIGN.md](../kneuroth-ui/DESIGN.md) — read that first. This file is only what
belongs to this site: the desk, and how its pages are laid out.

## The desk

**The whole site stands on one photograph.** `opportunities.jpg` — the laptop on
the windowsill — is fixed behind every page, mounted once in the layout
(`src/desk/`) so navigating slides panels over the room instead of rebuilding
it. There's no per-page backdrop. Off the home route a veil drops over the photo
so frosted panels read against it.

**On the home route the photograph is the interface.** The veil lifts and
`<ImageSurface>` (`@image-aware/react`) projects real DOM onto the surfaces
marked in `public/opportunities.surfaces.json` (beside the photo, where the
editor saves it), angled to match the shot:

| Surface                 | Carries                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `laptop`                | "Hello, I'm Kelly" (the name links to `/about`), github, email                                                |
| `cube-teal`, `cube-red` | The Rubik's cube — decorative duplicates of the portfolio link                                                |
| `cube-label`            | `portfolio`, the cube's real link                                                                             |
| `notebook`              | Decorative duplicate of the research link, lit pale blue                                                      |
| `notebook-label`        | `research` (the research wall, off-site); floated on a phone, a stack of glass buttons: research, blog, about |
| `keyboard`              | Decorative duplicate of the blog link; unlit at rest, a dim grey on hover (it's empty)                        |
| `keyboard-label`        | `blog`, pending                                                                                               |

The home page has **no header**: the cube is the way through to the rest of the
site. Other pages' headers carry Portfolio, Research, Blog and About — Research
leaves the site, in a new tab.

Rules:

- **The manifest owns the surface list.** Slot names are surface ids; re-marking
  the photo with the image-aware editor (`pnpm mark`) can rename or drop them.
  After re-marking, check every `slot` in `desk.tsx` and the design-space sizes
  in `desk.css`.
- **Projected content is written in design space**, raw `px` (laptop 490×363,
  notebook page 392×56) — never rem.
- **Framing is art direction in the manifest** (`variants`: crop, object
  position, projected / floated / dropped), not CSS.
- **A floated surface is a different stylesheet.** It keeps its box but loses
  the transform; `desk.tsx` reads each surface's placement from the layout event
  and sets `.is-floating`. Size floated content off the box (`min()` of a vw and
  a vh unit, then em). A floated card brings its own glass (`.glass-edge` +
  `.glass-dark`) and, if it can overflow, clips itself.
- **Projecting is reported, never guessed.** `useDesk().projecting` comes from
  the element's own layout/error events (`null` until the first one). Home falls
  back to an ordinary panel only when it's `false`.
- **Touch gets a beacon.** Under `hover: none` the lit objects breathe to full
  every few seconds, since nothing tells a touch user they're interactive.

## Layout

- **The portfolio is floating categories**: one round `GlowNode` per category,
  the name inside (software, art, research — `CATEGORIES` in `projects.ts`; a
  category with no projects gets no node), zigzagging close down a narrow
  centred column, off to alternating sides, each pushed in or out by its
  `nudge`, drifting on its own clock like the words on the desk. No lines join
  them, and no wires run from them: the page uses no `GlowWire`.
- **Opening one is an overlay**: the room goes dark under an overlay and its
  projects come up on it, in a column with equal room either side. The open
  node, Escape or the overlay's empty dark closes it. The open category is the
  `?c=` param. The category's own panel (`CategoryPanel`: links and facts from
  `CATEGORIES` — no descriptions) is plain glass, not cube-lit: it is the
  category's standing facts, not something the reader brought to life.
  - Large screens (≥1024px): the node glides to the top left, and the category's
    panel hangs under it.
  - Smaller: the node glides to the bottom centre and becomes just its word, a
    pill of dark frost in the glow. The category's panel comes last in the
    column, after the projects.
- **Everything stays inside its panel**: a project is one
  `GlassPanel glow="cube"` holding a small tile and a bigger one, then the words
  and links — nothing hangs over the edge. The reader opened it, so its edge is
  alive, staggered by `--glow-delay`. Tile sizes cycle a little by row so no two
  rows match. Panels draw in left to right, one after another (a clip, so
  nothing moves).
- **Every scrolling surface wears `.glass-scroll`** — the page (on `<html>`) and
  the overlay. The category panel scrolls in `GlassScroll panel`, so its thumb
  runs along the panel's own edge and curls into the corners.
- **Scrolling is tight**: nothing on the overlay is redrawn by script as it
  scrolls. The glows keep moving while it does.
- **A project's heading is its link**: to its page on this site if it has one,
  else the live project. The icon buttons stay as well.
- **A preview keeps its own framing — never cropped.** A tile has a set height
  and takes its image's width, up to a cap; past the cap the image is fitted
  whole inside it. Sprites under 200px sit at their own size. Don't hand-tag
  entries.
- **A project with a page of its own lives at `/portfolio/<name>`**, linked from
  its card by an arrow icon button.
- **Wordle League** is a timeline: one hairline down the page, a glyph marker
  per chapter, each chapter a floating panel arriving once from alternating
  sides. It earns the ordering because it's genuinely a sequence; nothing else
  on the site is numbered or timelined.
- **3D art** is one glass card around a native scroll-snap track, paged by two
  icon buttons; prints are `contain` at a fixed height so the row stays level.
- **Immersive board game prototype** is a bento: one glass panel per stage —
  idea and result across the full width, prototyping and building side by side
  between them, one column on a phone. Inside a panel the media share a row,
  each grown by its aspect ratio, so portrait and landscape sit level and
  uncropped. The video loops muted, and waits for play under reduced motion.
- The site isn't designed for print.

## The about page

A contact form: one glass panel, centred, holding name, email and message, and a
`GlassButton` to send, under a panel with Kelly's own introduction (her words,
as given — don't rephrase them). The fields are page-local (`contact.css`): a
dark well inside the glass with a hairline that warms to the pale blue on focus.
"Sent." or the reason it couldn't send shows beside the button.
