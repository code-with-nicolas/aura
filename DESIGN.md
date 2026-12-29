---
name: Aura
description: Headphones hanging in window light on one painted wall that changes colour with them.
colors:
  wall-periwinkle: "#a9b8e8"
  wall-pink: "#f0b4c3"
  wall-sage: "#8fc2a6"
  wall-lilac: "#cdb8ea"
  shell-cobalt: "#3049d8"
  shell-tomato: "#d93a22"
  shell-chalk: "#d2d9ec"
  shell-fern: "#1c6b4c"
  cloth-cobalt: "#1d2660"
  cloth-tomato: "#6b1a1c"
  cloth-chalk: "#8a93b2"
  cloth-fern: "#123b2f"
  window-butter: "#fff0b8"
  ink-indigo: "#1b2145"
  moonlit-blue: "#3c4c9c"
  night-text: "#f3f4fb"
typography:
  display:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "min(10.3vw, 19vh)"
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "min(6.6vw, 13vh, 6rem)"
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  logo:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "clamp(1.5rem, 2.2vw, 2rem)"
    fontWeight: 600
    letterSpacing: "-0.04em"
  title:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "1.4em"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "clamp(1.0625rem, 0.97rem + 0.32vw, 1.25rem)"
    fontWeight: 450
    lineHeight: 1.55
  nav:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "clamp(0.9375rem, 1.1vw, 1.0625rem)"
    fontWeight: 500
  label:
    fontFamily: "'Familjen Grotesk Variable', sans-serif"
    fontSize: "1rem"
    fontWeight: 450
    lineHeight: 1.2
rounded:
  focus: "4px"
  dot: "50%"
spacing:
  page-edge: "clamp(20px, 3.9vw, 72px)"
  dot-gap: "8px"
  named-dot-gap: "20px"
  hero-stack: "24px"
  copy-stack: "32px"
components:
  paint-dot:
    backgroundColor: "{colors.shell-cobalt}"
    rounded: "{rounded.dot}"
    size: "48px"
  paint-dot-named:
    backgroundColor: "{colors.shell-cobalt}"
    rounded: "{rounded.dot}"
    size: "clamp(56px, 5.4vw, 76px)"
  motion-button:
    textColor: "{colors.ink-indigo}"
    padding: "8px 0"
  nav-link:
    textColor: "{colors.ink-indigo}"
    typography: "{typography.nav}"
    padding: "12px 0"
  part-label:
    textColor: "{colors.ink-indigo}"
    typography: "{typography.label}"
    width: "6.5rem"
---

# Design System: Aura

## Overview

**Creative North Star: "The Sunlit Wall"**

The page is one painted wall in one room, and scrolling is the afternoon passing. A pair of headphones hangs from a cord in a patch of window light. The patch moves as you scroll, the room goes dark for one section, and choosing a colour repaints the wall. The world refuses the black studio void with a glowing product.

The wall is painted plaster with light on it: brightest around the window patch, deeper in colour further away, with a faint raking relief and a soft shade behind the headphones. Everything round and glossy is the product. That contrast makes the headphones the only object in the room, so type sits straight on the wall with no panels around it.

Motion shows the room or the product. It follows the visitor's system setting until they use the motion button, and the still version is a complete page.

**Key Characteristics:**
- One full-screen painted wall behind the whole page.
- Hard-edged, four-pane window light with a shadow cast by the real model.
- One typeface, large and tight, in indigo ink.
- Round paint dots as the main control.
- Four colourways, each pairing a shell, a cloth and a wall.
- One night section, where wall and text swap to dark and light.

## Colors

Mid-pale wall paints, one butter-yellow light and one deep indigo ink, with full-strength colour kept for the headphones and their dots.

### Primary
Shell and wall colours work as pairs. Cobalt is the default. The cloth colour covers the cushions and headband pad in 3D and never appears in the interface.

- **Cobalt** (#3049d8): shell and dot. Cloth #1d2660, on the **Periwinkle Wall** (#a9b8e8).
- **Tomato** (#d93a22): shell and dot. Cloth #6b1a1c, on the **Pink Wall** (#f0b4c3).
- **Chalk** (#d2d9ec): shell and dot. Cloth #8a93b2, on the **Sage Wall** (#8fc2a6).
- **Fern** (#1c6b4c): shell and dot. Cloth #123b2f, on the **Lilac Wall** (#cdb8ea).

### Secondary
- **Window Butter** (#fff0b8): the sunlit patch of wall, the same in every daytime colourway. It is light, so it never fills a control or colours text.

### Neutral
- **Indigo Ink** (#1b2145): all daytime text, rings, underlines and label lines, plus the cord. At night the same value becomes the wall.
- **Night Text** (#f3f4fb): text, rings and lines in the night section.
- **Moonlit Blue** (#3c4c9c): the window patch at night.

### Named Rules
**The Whole Coat Rule.** A colourway changes shell, cloth, wall and browser theme colour together. A new colourway needs a shell, a cloth and a wall.

**The Two Variables Rule.** Interface colour comes from `--wall` and `--ink`. Night swaps those two values, and components carry no night styles of their own.

## Typography

**Display Font:** Familjen Grotesk Variable (with sans-serif)
**Body Font:** Familjen Grotesk Variable (with sans-serif)

**Character:** One friendly, slightly quirky grotesk does every job. Size separates the roles, with quiet steps in weight: 450 for reading, 500 for headings and header links, 600 for the logo, figures and footer link. At night body text goes up to 500, because pale text on dark looks thinner.

### Hierarchy
- **Display** (500, min(10.3vw, 19vh), 0.92, -0.04em): the hero headline, about 148px on a 1440 by 900 window. Tall screens use min(18.5vw, 15vh).
- **Headline** (500, min(6.6vw, 13vh, 6rem), 0.92, -0.04em): section headings, balanced over two or three short lines. Tall screens use min(11.5vw, 8vh).
- **Logo** (600, clamp(1.5rem, 2.2vw, 2rem), -0.04em): the word Aura, set as plain text.
- **Title** (600, 1.4em of body, 1.25, -0.02em): the figure in a feature fact.
- **Body** (450, clamp(1.0625rem, 0.97rem + 0.32vw, 1.25rem), 1.55): paragraphs, in columns 25rem to 38rem wide at most. Small landscape windows use 0.9375rem at 1.4.
- **Nav** (500, clamp(0.9375rem, 1.1vw, 1.0625rem)): header links. Dot names sit close by at 1.0625rem.
- **Label** (450, 1rem, 1.2): part labels on the model, 0.875rem on tall screens and 0.8125rem in small landscape windows. The motion button is also 1rem.

### Named Rules
**The Height Counts Rule.** Headings are limited by window height as well as width, so text and headphones share one screen.

## Layout

The 3D wall is a fixed, full-window canvas behind the page. Content scrolls over it in stages. Each section is 150svh tall and holds a sticky stage of 100svh, so the page rests for half a screen while the model settles. The last section, the colour picker, is 100svh.

Every stage uses the same page edge (clamp(20px, 3.9vw, 72px)). Text takes an edge or a corner and the headphones take the open space. The side changes from section to section: text right for sound, left for comfort, split along the bottom for battery, bottom left for colour.

Two layouts exist, chosen by window shape:
- **Wide** (aspect ratio above 17/20): text beside the model.
- **Tall** (aspect ratio up to 17/20): model in the upper half and text at the bottom, one column up to 34rem wide with 16px gaps.

Wide windows at most 1000px across or 480px high get smaller text and tighter gaps. Model positions are stored as fractions of the visible area, with one pose per section for each layout. A new section therefore needs a wide pose and a tall pose.

## Elevation & Depth

The interface has no elevation. There are no cards, panels or drop shadows, and depth belongs to the 3D room: the headphones hang in front of the wall and block the sun.

The shadow is the wall's own paint colour showing where sunlight does not reach. It has hard edges and no grey. The window frame is never drawn; only its light is visible.

### Shadow Vocabulary
- **Dot focus ring** (`box-shadow: 0 0 0 3px var(--wall), 0 0 0 11px var(--ink)`): keyboard focus on a paint dot. This is a ring, with no blur or offset, and it is the only `box-shadow` in the build.

### Named Rules
**The Real Shadow Rule.** Shadows on the wall are cast by the model or its cord in the 3D scene. Interface elements cast none.

## Shapes

Two shape families meet: skewed, sharp-cornered window panes and soft ovals from the headphones. Controls take the round side, as full circles (50%). The only other corner radius is the 4px on the focus outline.

Lines are few and carry meaning. Underlines are 2px, part label lines are 2px, the focus outline is 3px and the selected dot ring is 4px. There are no borders or dividers.

## Components

### Paint Dots
Round pots of paint, and the main control on the page. They are native radio buttons in a fieldset with a hidden legend, so arrow keys work.
- **Shape:** a 48px circle in the hero, clamp(56px, 5.4vw, 76px) in the named picker, with 6px of padding around each. Small landscape windows use 36px in the hero.
- **Colour:** filled with the shell colour.
- **Names:** the colour section shows each name under its dot. The hero dots carry the name as an accessible label.
- **Hover:** grows to 1.08 over 0.35s.
- **Selected:** a 4px ink ring, 3px away from the dot. In the named picker the name is underlined too.
- **Focus:** an 8px ink ring outside a 3px wall-coloured gap.
- **Sync:** both pickers always show the same choice.

### Text Links and Navigation
Plain words on the wall. Header links have 12px of vertical padding and no underline until hover, when a 2px underline appears. Footer links are weight 600 and always underlined. Focus is a 3px ink outline, 4px away. The header scrolls away with the hero. On tall screens the links sit on a patch of wall colour, because the cord hangs behind them.

### Motion Button
An underlined text button (1rem, 2px underline, 3px on hover) in the hero. Its words state what pressing it will do: "Turn motion off" or "Turn motion on". It is hidden when 3D cannot run.

### Feature Fact
A figure in the title style with a body-size line beneath it. All current feature figures are samples, and each says "Sample figure" directly under the number.

### Part Labels
Short names tied to parts of the open ear cup. A 2px vertical line (28px long, with a longer line for the driver) points up to the part. They appear only once the cup is almost fully open. They are hidden from screen readers, so the text beside them must carry anything a visitor needs to know.

### The Room (signature)
The canvas holds the wall, the window light and the headphones.
- **Model:** semi-gloss shell, matt knitted cloth and bright metal joints, hung from a thin indigo cord.
- **Scroll:** moves between poses and slides the window patch. In the sound section one ear cup comes apart.
- **Idle and pointer:** a slow full turn in the first and last sections, a gentle sway in between, and a slight lean towards the pointer.
- **Repaint:** the new wall colour goes on in five horizontal roller strokes, top to bottom, alternating direction, in 1.1s.
- **Night:** the battery section fades the wall to indigo and the window patch to moonlit blue, while the page text turns pale over 0.5s.
- **No 3D:** a short message explains how to turn on hardware acceleration.

### Motion Behaviour
- Motion follows the system's reduced-motion setting. The motion button overrides it for this page, and the browser remembers that choice for later visits.
- With motion off, nothing spins, sways or follows the pointer. Scrolling shows one still pose per section, colours change at once, and section text stays fully visible.
- On machines without a graphics card, animation is capped at 20 frames a second and drawn at full size, or at 0.6 while the page scrolls. A still picture is drawn at 1.5. The model also uses simpler materials.
- On other machines, resolution steps down, to no less than 0.75, when frames stay slow.

## Do's and Don'ts

### Do:
- **Do** set text straight on the wall in `--ink`, and use `--wall` for any gap or patch behind it.
- **Do** give every new colourway a shell, a cloth and a wall, and check ink text on both the wall and Window Butter (#fff0b8).
- **Do** show selection with a 4px ink ring as well as colour, and name the colour in text or an accessible label.
- **Do** build the motion-off state for every new movement: jump straight to the end state.
- **Do** keep "Sample figure" next to every feature figure until a confirmed one replaces it.
- **Do** place the headphones with a wide pose and a tall pose for each section.

### Don't:
- **Don't** put the headphones in a black studio void or give them a glow. Night is indigo (#1b2145) with a moonlit window.
- **Don't** put text in cards or panels, or add drop shadows to interface elements.
- **Don't** blur the edges of the window light. Light may fall off across the wall, but the patch keeps hard edges.
- **Don't** turn the plaster up until it reads as crumpled paper, or let the wall go grey away from the light.
- **Don't** use Window Butter (#fff0b8) as an interface colour.
- **Don't** add a second typeface.
- **Don't** force motion on or raise the frame cap on machines without a graphics card.
