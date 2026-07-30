---
name: Lujo y Pureza
colors:
  surface: '#fbf9fb'
  surface-dim: '#dbd9db'
  surface-bright: '#fbf9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f5'
  surface-container: '#efedef'
  surface-container-high: '#eae7ea'
  surface-container-highest: '#e4e2e4'
  on-surface: '#1b1b1d'
  on-surface-variant: '#44474d'
  inverse-surface: '#303032'
  inverse-on-surface: '#f2f0f2'
  outline: '#75777e'
  outline-variant: '#c5c6cd'
  surface-tint: '#515f78'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#0d1c32'
  on-primary-container: '#76849f'
  inverse-primary: '#b9c7e4'
  secondary: '#5c5f61'
  on-secondary: '#ffffff'
  secondary-container: '#dee0e2'
  on-secondary-container: '#606365'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#191c1d'
  on-tertiary-container: '#828485'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#b9c7e4'
  on-primary-fixed: '#0d1c32'
  on-primary-fixed-variant: '#39475f'
  secondary-fixed: '#e1e3e5'
  secondary-fixed-dim: '#c4c7c9'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#e1e3e4'
  tertiary-fixed-dim: '#c5c7c8'
  on-tertiary-fixed: '#191c1d'
  on-tertiary-fixed-variant: '#454748'
  background: '#fbf9fb'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e4'
typography:
  display-lg:
    fontFamily: Libre Caslon Text
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Libre Caslon Text
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Libre Caslon Text
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 36px
  headline-md:
    fontFamily: Libre Caslon Text
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1200px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
  stack-lg: 48px
  stack-md: 24px
  stack-sm: 12px
---

## Brand & Style
The design system embodies "Sophisticated Care." It targets high-net-worth individuals who value time and impeccable garment maintenance. The UI must feel like a digital concierge: effortless, pristine, and authoritative. 

The aesthetic is **Modern Minimalism** infused with **Editorial Luxury**. By utilizing high-contrast typography and a vast amount of negative space, the interface mimics the feeling of a freshly pressed linen shirt. Visuals are focused on high-quality, high-key photography of natural fabrics and professional machinery, evoking an emotional response of relief and quiet confidence.

## Colors
The palette is rooted in a core trio of tones that represent cleanliness and reliability:
- **Navy Blue (Primary):** A deep, authoritative blue used for brand elements, primary actions, and heavy navigation headers. It represents trust and professional precision.
- **Crisp White (Surface):** The primary background color. It should be pure and expansive to emphasize a "sterile yet warm" environment.
- **Silver/Platinum (Accent):** Used for subtle borders, inactive states, and decorative strokes. It adds a metallic, high-end finish to the UI.
- **Status Colors:** Use a muted sage for success and a soft terracotta for errors to maintain the sophisticated mood without jarring the user.

## Typography
This design system employs a classic typographic pairing to balance tradition with modernity. 
- **Headings (Libre Caslon Text):** Used for all headlines to establish a sense of history and premium craft. The serif should feel "airy"—never cramped.
- **UI & Body (Manrope):** A highly legible, modern sans-serif. Use it for all functional elements, descriptions, and data.
- **Language Note:** All copy is in Spanish. Ensure line-heights accommodate character modifiers (accents/tildes). Labels should use slightly increased letter-spacing for a refined, spacious feel.

## Layout & Spacing
The layout follows a **Fluid Grid** model with generous safe areas. 
- **Desktop:** 12-column grid with a maximum container width of 1200px to prevent lines of text from becoming too long. Use wide margins (64px) to create an "art gallery" feel.
- **Mobile:** 4-column grid with 20px margins.
- **Philosophy:** Prioritize "Vertical Breathing Room." Elements should be grouped logically but separated by significant white space (stack-lg) to avoid a cluttered, transactional appearance.

## Elevation & Depth
Depth is conveyed through **Ambient Shadows** and **Tonal Layers** rather than harsh outlines.
- **Surfaces:** Use a subtle `tertiary` color (F8F9FA) for background sections to distinguish them from the pure white `primary` cards.
- **Shadows:** Shadows should be extremely soft and diffused, using a deep navy tint at low opacity (e.g., `rgba(10, 25, 47, 0.04)`).
- **Transitions:** Use 300ms ease-in-out for all elevation changes (e.g., a card slightly lifting on hover).

## Shapes
The shape language is "Tailored." 
- **Radius:** Standard components utilize a 12px-16px corner radius. This softens the professional navy blue and makes the interface feel approachable and "soft," much like the fabrics the service handles.
- **Buttons:** Primary buttons should maintain the standard radius (rounded-lg) rather than full pills to keep the look structured and high-end.
- **Images:** High-quality photography should always feature the standard 16px radius to unify them with the UI components.

## Components
- **Buttons:** Primary buttons are Solid Navy with White text. Secondary buttons are Outline Navy or Silver. Use "Manrope" Semibold for button labels in Title Case (e.g., "Solicitar Recogida").
- **Cards:** White background with a 1px Silver border and a very soft ambient shadow. Large internal padding (32px) is required to maintain the minimalist aesthetic.
- **Input Fields:** Clean, minimal lines. Use a bottom-border only or a very light silver frame that darkens to Navy on focus. Labels should sit above the field in "label-md" style.
- **Chips/Badges:** Used for service types (Seda, Algodón, Tintorería). Use a light silver background with Navy text, slightly rounded.
- **Service Lists:** Use large, high-resolution icons or macro-photography of fabrics as thumbnails. Text should be aligned with ample leading between items.
- **Navigation:** A sticky top bar that transitions from transparent to solid white with a subtle shadow upon scroll.