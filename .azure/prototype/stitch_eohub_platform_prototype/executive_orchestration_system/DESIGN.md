---
name: EOHub Professional
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#45464d'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#75777e'
  outline-variant: '#c5c6ce'
  surface-tint: '#525e7b'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#0e1b35'
  on-primary-container: '#7883a3'
  inverse-primary: '#bac6e8'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#346cef'
  on-secondary-container: '#fefcff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#271900'
  on-tertiary-container: '#ab7b00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#bac6e8'
  on-primary-fixed: '#0e1b35'
  on-primary-fixed-variant: '#3b4663'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea7'
  tertiary-fixed: '#ffdea7'
  tertiary-fixed-dim: '#f8bd45'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5e4200'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
  surface-glass: rgba(255, 255, 255, 0.7)
  on-surface-muted: '#45464d'
  outline-soft: '#c5c6ce'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.25'
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
  caption:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  container-max: 1280px
  section-padding: 128px
---

## Brand & Style

EOHub embodies a **Sophisticated Corporate** aesthetic with a touch of **Modern Glassmorphism**. The brand personality is professional, organized, and premium, aimed at both high-end social clients (weddings) and corporate procurement managers. 

The visual style uses expansive white space, precise typography, and layered depth. It balances a deep, authoritative navy with a vibrant digital blue to signal both reliability and technological innovation. The emotional response should be one of "effortless luxury"—making complex event planning feel calm, structured, and high-status.

## Colors

The palette is anchored by **Midnight Navy (#000a24)** for primary branding and headers, establishing a foundation of trust. **Electric Blue (#0051d5)** serves as the functional accent for calls to action, active states, and highlights, providing energy and focus.

**Gold (#f8bd45)** is used sparingly as a tertiary accent to denote premium status, reviews, or special alerts. The neutral system relies on a cool-toned gray scale (**#f7f9fb** backgrounds), ensuring the interface feels airy and modern. Functional transparency is used for "glass-cards" to maintain context over complex backgrounds.

## Typography

We use **Plus Jakarta Sans** exclusively across all levels to maintain a cohesive, modern, and friendly tone. 

The hierarchy is strictly enforced: 
- **Display** styles are used for hero sections and major headers, utilizing tight tracking and heavy weights.
- **Body** styles prioritize readability with generous line heights (1.5 - 1.6).
- **Label** styles use uppercase or semi-bold weights for high scannability in buttons and metadata.
- **Captions** (12px) are reserved for supplementary information or fine print within cards.

## Layout & Spacing

The system uses a **Fixed Grid** approach for the core content container, capped at **1280px** for desktop. 

- **Vertical Rhythm**: Major sections are separated by significant vertical padding (**128px**) to reinforce the premium, "uncluttered" brand feeling.
- **Desktop Grid**: A 12-column layout with 24px gutters.
- **Mobile Grid**: A single-column layout with 16px side margins.
- **Internal Spacing**: Components follow an 8px base grid. Cards and containers typically use 32px or 40px internal padding to ensure content has "room to breathe."

## Elevation & Depth

Depth is established through three primary methods:
1.  **Ambient Shadows**: Large-scale containers use very soft, diffused shadows (`shadow-2xl` style) with low opacity to simulate depth without heavy borders.
2.  **Glassmorphism**: Floating utility elements (like AI chips or interactive badges) use a semi-transparent white background (70% opacity) with a **12px backdrop-blur**.
3.  **Tonal Stacking**: Different sections use subtle background shifts (from white to `#f2f4f6`) to indicate context changes without hard dividers.

## Shapes

The shape language is consistently **Rounded**, using a geometric logic that softens the professional edge of the brand:
- **Standard Cards**: 32px (2rem) corner radius for large containers.
- **Buttons & Inputs**: 12px to 16px (0.75rem to 1rem) radius.
- **Icons & Badges**: Circular or 8px (0.5rem) radius.
- **Interactive Elements**: All interactive cards should feature a subtle `translate-y` hover state to emphasize their tactile nature.

## Components

### Buttons
- **Primary**: Midnight Navy background, white text, 12px radius, bold label.
- **Secondary/Action**: Electric Blue background, white text.
- **Outline**: 1px border using `outline-soft`, navy text, 12px radius.

### Cards
- **Product/Package Cards**: 32px radius, light border (`#e6e8ea`), soft shadow. Featured cards use a secondary color border (4px) to pop.
- **Glass Cards**: 24px radius, white 40% border, blur-12.

### Input Fields
- Use `#f2f4f6` background with no border by default. 
- Focus state: 2px Electric Blue ring.
- Roundedness: 12px.

### Category Chips
- Circular containers for icons with a 10% opacity background of the icon's color.
- Hover state: 110% scale with a soft shadow increase.

### Chat/AI Components
- Proactive bubbles: 16px - 24px radius with "cut" corners for directional speaking.
- Use simple material symbols for high-speed recognition in small sizes.