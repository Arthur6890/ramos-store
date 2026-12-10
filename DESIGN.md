---
name: Ramos Store
description: Camisas de time impressas em risografia com as duas tintas do brasão, sobre papel.
colors:
  pink: "#E42478"
  blue: "#489CCC"
  ink: "#242424"
  paper: "#F3EEE4"
  paper-deep: "#E8E0D2"
  card-stock: "#FBF8F2"
  ink-soft: "#544D45"
  photo-well: "#E9E6E1"
  error: "#B3123F"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(3.4rem, 17vw, 11.5rem)"
    fontWeight: 900
    lineHeight: 0.82
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 62"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.8rem, 9vw, 5rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 900
    lineHeight: 1.05
    fontVariation: "'wdth' 70"
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 800
    letterSpacing: "0.03em"
    fontVariation: "'wdth' 75"
  price:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 62"
rounded:
  cut: "0px"
  trim: "2px"
spacing:
  gutter: "clamp(1rem, 4vw, 2.5rem)"
  section: "clamp(2.5rem, 6vw, 4.5rem)"
  measure: "1200px"
  rule: "2px"
components:
  button-primary:
    backgroundColor: "{colors.pink}"
    textColor: "#FFFFFF"
    typography: "{typography.label}"
    rounded: "{rounded.trim}"
    padding: "0 22px"
    height: "50px"
  button-outlined:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.trim}"
    padding: "0 22px"
    height: "50px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "#FFFFFF"
    typography: "{typography.label}"
    rounded: "{rounded.cut}"
    padding: "0 1.4rem"
    height: "54px"
  card-jersey:
    backgroundColor: "{colors.card-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.cut}"
    padding: "0.65rem 0.7rem 0.7rem"
  input-text:
    backgroundColor: "{colors.card-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.trim}"
    padding: "0 0.85rem"
    height: "50px"
  chip-filter:
    backgroundColor: "{colors.card-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.trim}"
    padding: "0 0.75rem"
    height: "40px"
  chip-filter-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  nav-bag:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.trim}"
    padding: "0 0.75rem"
    height: "44px"
---

# Design System: Ramos Store

## Overview

**Creative North Star: "The Two-Ink Print Shop"**

The whole store is a risograph print run on warm paper. Every surface is made from three inks taken from the crest (pink, blue, black) laid onto paper that carries fiber grain and halftone. Pink and blue are printed as separate plates, a hair out of register; where they cross under multiply, violet blooms. Violet is an effect of overprinting, never a color anyone picks.

Structure is drawn, not lifted: 2px black rules separate everything, cards and buttons are cut paper with a second-ink plate offset behind them, and headings are condensed heavy grotesque in uppercase. Density is a shop counter, not a gallery: real jersey photos, prices large and pink, every step pointing toward the bag and the WhatsApp order.

The signature interaction is misregistration: when the reader reaches for an element (hover, focus, touch), its plates slip further apart. Under reduced motion they stay locked at their resting offset.

**Key Characteristics:**
- Three inks only: pink, blue, black on paper; violet only from multiply.
- Fiber grain over the entire viewport; halftone dots inside printed shapes.
- 2px black rules as the universal separator and border.
- Cut-paper surfaces with a flat offset blue plate instead of blurred shadows.
- Archivo variable, condensed to wdth 62 for display, normal width for reading.
- Misregistration on interaction; locked in register under reduced motion.

## Colors

Three printing inks on a warm uncoated paper, with paper tints for surfaces and nothing else.

### Primary
- **Crest Pink** (pink): the main ink. Primary buttons, prices, the top plate of the hero headline, the selection highlight, the caret, focus outlines, the full-bleed "ask us" sheet. As text it is reserved for large, heavy type (prices, display), since it reads about 3.7:1 on paper.

### Secondary
- **Crest Blue** (blue): the second plate. Printed behind pink or black as the offset impression on headings, buttons, cards, photos and the hero search; the step numerals; translucent blue (18-25% alpha) as the hover wash on outlined controls, chips, steppers and the bag.

### Neutral
- **Press Black** (ink): all body text, every rule and border, selected chips and pagination, the footer ground.
- **Uncoated Paper** (paper): the page ground and MUI background.
- **Deep Paper** (paper-deep): a second sheet tone for secondary bands (the "more jerseys" band on the product page) and the scrollbar track.
- **Card Stock** (card-stock): the lighter cut-paper fill of cards, inputs, chips, size options and the search box, so they sit on the page as separate pieces.
- **Faded Ink** (ink-soft): supporting text: ledes, facts, jersey names, captions, input labels.
- **Photo Well** (photo-well): the neutral fill behind product photos while they load.
- **Error Red** (error): validation messages only; functional, not a brand ink.

### Named Rules
**The Three Inks Rule.** Pink, blue and black are the only brand colors (ADR-0005). No fourth hue enters as a fill, text or accent; paper tones are the substrate, not inks.

**The Overprint Rule.** Violet exists only where pink and blue overlap under `mix-blend-mode: multiply`. Never write a violet value.

**The Dark Footer Rule.** The footer is the one sheet printed solid in black, with paper-colored type, a 6px pink rule and a blue plate above it; it keeps the dark ground for the Forge credit (ADR-0004).

## Typography

**Display Font:** Archivo variable (with Helvetica Neue, Arial)
**Body Font:** Archivo variable at its default width
**Label Font:** Archivo variable at wdth 75

**Character:** One family on its width axis. Squeezed to wdth 62 at weight 900 it is a poster grotesque shouted in caps; at normal width it is a plain, readable text face.

### Hierarchy
- **Display** (900, wdth 62, clamp(3.4rem, 17vw, 11.5rem), 0.82, uppercase): the hero headline only, set with the two-plate RisoText treatment.
- **Headline** (900, wdth 62, clamp(2.8rem, 9vw, 5rem), 0.88, uppercase): section titles; page titles on catalog and bag run larger (clamp(3.5rem, 12vw, 7rem)), the ask-us sheet up to 8rem.
- **Title** (900, wdth 70, 1.3-1.5rem, uppercase): club names on the featured print and product page, step titles.
- **Body** (400-500, normal width, 1-1.25rem, 1.45-1.55): ledes and descriptions, capped at 34-60ch, in Faded Ink with Press Black for emphasis.
- **Label** (800, wdth 75, 0.85-1.05rem, 0.02-0.04em, uppercase): buttons, nav, chips headers, testimonial attributions, card club line.
- **Price** (900, wdth 62-70, tabular figures, pink): 1.2rem on cards, 2.6rem on the featured print and bag total, up to 6rem on the product page.

### Named Rules
**The Width-Axis Rule.** Hierarchy comes from the wdth axis and weight, not from a second family: 62 for display and prices, 70 for titles, 75 for labels, default for reading.

**The Large-Pink Rule.** White on pink and pink on paper are used only at large bold sizes (at least 1.2rem / 19px bold); that is why buttons run at 1.2rem.

## Layout

Content sits in a centered 1200px measure with a fluid gutter (clamp(1rem, 4vw, 2.5rem)). Sections are full-bleed bands separated by 2px black top rules, padded by clamp(2.5rem, 6vw, 4.5rem). Mobile first: the hero stacks headline, lede, search, then the featured print; at 900px it splits 1.15fr / 0.85fr aligned to the bottom. The product page splits 1.1fr / 0.9fr at 900px with sticky details (top 84px); the catalog gets a sticky filter column at 960px with a toggle below it. Card grids run 2 columns on mobile and 4 from 760px; testimonials flow as 1/2/3 CSS columns at 760 and 1100px. Steps stack as ruled rows on mobile and become three ruled columns at 760px. Touch targets are at least 44px.

## Elevation & Depth

There is no blurred shadow anywhere. Depth is printing: a flat, hard-edged blue plate offset down-right behind a cut-paper piece, plus multiply blending where inks overlap. The header is the only stacked layer (sticky, paper ground, 2px bottom rule). The grain sits above everything at z-index 2000 with `pointer-events: none`.

### Shadow Vocabulary
- **Plate, small** (`box-shadow: 4px 4px 0 #489CCC`): contained MUI buttons and the autocomplete menu.
- **Plate, medium** (`box-shadow: 5px 5px 0 #489CCC`): the hero search and the ink action on the pink sheet.
- **Plate, large** (`box-shadow: 8px 8px 0 #489CCC`): product photo and the bag summary.
- **Plate, reached** (`box-shadow: 6px 6px 0 #489CCC` with `translate(-2px, -2px)`): a jersey card on hover or focus; at rest its plate sits at 0.
- **Pink tick** (`box-shadow: 2px 2px 0 #E42478`): the bag count badge.

### Named Rules
**The Misregistration Rule.** Offset plates are blue (pink only on the tiny bag badge), hard-edged and flat. On interaction they move further out of register (4px to 7px 6px on buttons, 0.045em to 0.075em on RisoText) over 220-360ms with the ease-out curve; reduced motion keeps the resting offset.

## Shapes

Paper is cut, not molded. Cards, photos, the hero search and the ink action are square (0px); MUI controls, inputs, chips, pagination and the bag keep a 2px trim so they read as die-cut. Every border is 2px solid black; the special-order link uses a 2px dashed border as a "cut here" line. The only curves are the hero's ink shapes: a halftone pink circle and a rotated halftone blue blob, both multiplied. The featured print is set slightly askew (-2deg, -1.2deg on mobile) and straightens on hover.

## Components

### Buttons
Cut paper printed in pink, with the blue plate behind.
- **Shape:** 2px trim, 50px minimum height, 22px inline padding.
- **Primary (contained):** pink fill, white label (800, wdth 75, 1.2rem, uppercase), small blue plate. Hover widens the plate; disabled goes to a pale paper fill with no plate.
- **Outlined:** 2px black border, black label, transparent; hover adds an 18% blue wash.
- **Text:** black label underlined at 2px, offset 0.25em.
- **Ink action:** on the pink sheet, a square black button with white label, 54px tall, medium blue plate.
- **Focus:** 3px pink outline offset 3px everywhere (white on the pink sheet).

### Chips
- **Style:** card-stock fill, 2px black border, 2px trim, 40px tall, weight 700.
- **State:** hover takes a 25% blue wash; pressed/selected inverts to black fill with paper text. Size options follow the same model at 54x50px; league tabs at 48px take a solid blue fill and lift 2px on hover.

### Cards / Containers
- **Corner Style:** square.
- **Background:** card stock, photo in a square photo well above a 2px rule.
- **Shadow Strategy:** plate appears only when reached (see Elevation).
- **Border:** 2px black, with a 2px rule above the footer row.
- **Internal Padding:** 0.65rem 0.7rem. Club line in label type with crest at 22px, name in Faded Ink clamped to two lines, price in pink; on hover the price inverts to black on pink.

### Inputs / Fields
- **Style:** card stock fill, 2px black stroke, 2px trim, 50-54px tall, placeholder in a muted paper-brown.
- **Focus:** stroke turns pink (MUI) or a 3px pink outline appears around the field.
- **Error:** Error Red text below, weight 700.

### Navigation
- **Header:** sticky paper bar, 2px bottom rule, crest at 44px plus wordmark (900, wdth 62, 1.45rem, 1.2rem under 420px). Links in label type; hover and current page take a 3px pink underline. The bag is a bordered tab with a black count badge (pink tick plate); empty shows as an outlined badge.
- **Footer:** see The Dark Footer Rule; links in paper, hover to blue.
- **Pagination:** selected page in black with paper text; hover draws a 2px black border.

### RisoText (signature)
Display text printed twice: a blue plate offset 0.045em/0.035em behind a top plate in ink or pink, the top multiplied so the overlap goes violet. The plate is `aria-hidden`; the heading reads once. Used for every display and section headline.

### Ink sheet
A full-bleed section printed solid pink with halftone dots, white bold copy and an ink headline over its blue plate. Used for the "ask us" call to action.

## Do's and Don'ts

### Do:
- **Do** separate sections, rows and card parts with 2px black rules.
- **Do** set every display headline with RisoText so it prints in two plates.
- **Do** use a flat offset blue plate for depth and widen it on hover or focus, with the ease-out curve (cubic-bezier(0.16, 1, 0.3, 1)).
- **Do** use halftone dots and multiply on large ink shapes and full ink sheets.
- **Do** keep pink text and white-on-pink at 1.2rem bold or larger.
- **Do** lock every misregistration at its resting offset under prefers-reduced-motion.

### Don't:
- **Don't** introduce a fourth hue or a hand-picked violet; violet only comes from pink over blue under multiply.
- **Don't** use blurred or ambient box-shadows; depth is a hard offset plate.
- **Don't** round cards or photos; only controls take the 2px trim.
- **Don't** render the footer on a light ground.
- **Don't** set body copy in the condensed display width.
