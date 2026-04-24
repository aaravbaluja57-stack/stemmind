# Design Brief

## Aesthetic
Modern academic/research — clean, focused, intellectually rigorous. Premium digital textbook meets Apple science apps. Sophisticated cool-toned palette with teal/cyan primary and emerald accents for STEM credibility.

## Tone
Serious but approachable. Confidence-building interface for problem-solving. Information hierarchy takes priority; excessive decoration is absent. Supports high-complexity content (equations, diagrams, formulas) with breathing room.

## Palette
| Token | Light OKLCH | Dark OKLCH | Purpose |
|-------|------------|-----------|---------|
| Primary (Teal) | 0.52 0.17 220 | 0.7 0.2 220 | Focus, active states, primary CTAs |
| Accent (Emerald) | 0.48 0.18 142 | 0.68 0.21 142 | Solution highlights, success, solver emphasis |
| Foreground | 0.18 0.01 240 | 0.96 0.01 240 | Text, high contrast |
| Muted | 0.92 0.01 240 | 0.22 0.01 240 | Secondary text, disabled states |
| Destructive | 0.55 0.21 27 | 0.62 0.19 24 | Errors, warnings, destructive actions |
| Border | 0.88 0.01 240 | 0.26 0.01 240 | Subtle structure, minimal elevation |

## Typography
| Role | Font | Usage |
|------|------|-------|
| Display | Figtree (400–900) | Headers, section titles, problem headings |
| Body | DM Sans (400–700) | Body text, descriptions, labels, tab nav |
| Mono | Geist Mono (400–700) | Equations, code snippets, technical content |

## Structural Zones
| Zone | Treatment | Purpose |
|------|-----------|---------|
| Header | Elevated with border-bottom, thin border, theme toggle | App identity, mode toggle |
| Content | bg-background, generous padding, card-based layout | Main reading/solving area, information hierarchy |
| Solver Section | bg-card with accent left border (4px, emerald) | Visual emphasis for problem solver tool |
| Cards/Components | bg-card, subtle border (0.88 L), no heavy shadow | Modular content blocks, minimal elevation |
| Bottom Tab Nav | Elevated (shadow-xs), persistent, icons + labels | Core navigation: Home, Solver, Diagrams, Materials, Profile |

## Shape Language
Minimal, intentional. Radius: 6px (cards, large), 3px (inputs, small), 0px (some borders). No rounded pill buttons; respect academic aesthetic. Minimal corner radius reinforces intellectual tone.

## Spacing & Rhythm
Mobile-first density. Generous breathing room in content area (16–24px padding). Touch targets: ≥44px (tab nav buttons, form inputs). Typography scale: 12px (caption) → 14px (body) → 16px (heading) → 20px (display).

## Component Patterns
- **Buttons**: Semantic colors (primary/accent/destructive), minimal, no unnecessary shadow
- **Cards**: Subtle border + bg-card, consistent spacing, no gradient backgrounds
- **Form Inputs**: bg-input, border-input, focus ring-primary with smooth transition
- **Icons**: Consistent weight (20–24px), semantic color mapping (active = primary)
- **Lists**: Vertical rhythm via spacing, optional dividers at border-color opacity

## Motion & Interaction
Single transition default: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`. Applied to hover/focus states, tab nav, theme toggle. No decorative animations. Responsive to user interaction, not gratuitous.

## Dark Mode
First-class implementation, not an afterthought. Background darkens to 0.11 L (near-black), text to 0.96 L (near-white). Primary and accent lightness increase for same visual weight. All contrast pairs tested for AA+ compliance.

## Differentiation
Mobile-optimized bottom tab navigation with intentional touch spacing. Problem solver gets visual hierarchy via left-border accent and card elevation. Dark mode respects system preference. AI integration (diagrams, materials generation) supported via success/accent color feedback.

## Mobile-First Strategy
Viewport optimization: 320px–768px priority. Tab nav occupies ≤56px height (mobile constraint). Content scrolls within viewport bounds. Cards stack vertically, full-width or gutter-padded. Form inputs: full viewport width minus safe gutters.
