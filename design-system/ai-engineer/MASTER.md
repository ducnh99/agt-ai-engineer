# AI Engineer — UI system

Applied using UI UX Pro Max, installed at C:/Users/ASUS/.codex/skills/ui-ux-pro-max.

## Verified skill searches
- `professional learning platform soft --design-system`: Inter, purple/cyan accents, minimal chrome; typography and interface recommendations fit a professional learning workspace. Marketing demo patterns do not apply to the lesson reader.
- `soft UI evolution --domain style`: soft surfaces, modern subtle elevation, contrast and visible focus. This is the chosen visual direction.
- `responsive navigation accessibility --stack nextjs`: Next Link for internal navigation.
- Initial education query returned a children's education style; rejected for this adult professional curriculum.

## Project decisions
User requirements take precedence over generated suggestions: white main canvas, Inter everywhere, English default, Vietnamese alternative, react-icons, readable contrast, content first.

- Forest teal primary #006b55 on white; dark text #112725; secondary text #3d5350.
- Fresh mint hero with lilac dimensional illustration; six phase palettes: lilac, mint, peach, sky, rose, lemon.
- Tinted cards with dark text, 20–32px radii, subtle elevation; no inset low-contrast neumorphism.
- White reading canvas, 74ch maximum measure, 16px text, 1.95 line height. Scenarios get a separate mint surface. Code and references use native disclosure controls.
- Light sage sidebar, rounded active navigation, pill language controls, all route families use shared components and tokens.
- 44px primary controls, visible purple focus ring, reduced-motion support; mobile drawer with Escape, focus containment and background inert.
- Responsive layouts at 600, 850, 1200, 1600px. Main canvas remains white in every system color preference.

## Coverage
Overview, roadmap, nine phases, 71 lesson routes, resources, profile, localized not-found, English and Vietnamese. Progress, backups and read state remain browser-local.

## Header and contrast refinement
- Fixed white header, 64px desktop and 60px mobile, with matching content offset. Sidebar width tokens control its left edge. Sticky lesson navigation and focus/anchor offsets clear the header.
- Richer mint hero and phase surfaces; solid colored phase icons with white glyphs; stronger borders and selected states. Main canvas remains white.

## Lesson reader expansion
- 71 lessons across phase counts 7 / 15 / 7 / 6 / 7 / 7 / 6 / 7 / 9, ordered from fundamentals to applied AI.
- Full-width manual section reader: overview, concepts, worked examples, business application, optional implementations, references. No anchor rail or autoplay.
- Native labeled section select, section count status, previous/next controls, focus management clearing fixed header, reduced-motion-safe section changes.
- Server-authored lesson bodies remain server components; a small client deck switches server-rendered children. Existing lesson IDs/routes remain stable for local progress.

## Expanded foundations
- Separate Machine Learning, Deep Learning, and Cloud/System Design phases. Nine phase icon/palette assignments remain consistent on sidebar/cards. Docker keeps its legacy route; CI/CD lives with release and operations.

## Continuous reader and primary controls (current)
- All lesson sections are visible vertically. Remove slide navigation, section select, anchor rail, and per-section hiding.
- Chapter headings, in-context examples, visible implementations and server-rendered diagrams create a readable hierarchy.
- Lesson lists use two-column cards on desktop and one column on mobile; read state remains local.
- Header/search/profile controls, secondary interactions, active filters and focus rings use the green primary palette. Semantic diagram colors remain distinct with labels.
- Header is 72px desktop / 68px mobile; flag-only language trigger retains full-name popover.
