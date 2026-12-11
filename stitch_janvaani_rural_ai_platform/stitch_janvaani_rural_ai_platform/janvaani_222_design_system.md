---
name: "JANVAANI 222 — Rural AI Companion"
description: "Warm, picture-first, voice-first design system for rural India, pairing editorial flat illustrations with high-contrast, touch-friendly surfaces."
---

## Overview

**JANVAANI 222** is a multimodal, multilingual, voice-first AI companion designed for rural communities across India—built to be independently usable by people who cannot read, elderly citizens, and first-time smartphone users.

The aesthetic combines **Airbnb-inspired visual navigation**, **Headspace-inspired warmth and flat editorial illustrations**, **Apple-inspired typographic clarity**, **Google Lens-inspired camera intelligence**, and **WhatsApp-inspired calling simplicity**. Surfaces are matte, warm, and tactile—grounded in Warm Ivory, Soft Sand, and Terracotta—never sterile, clinical, glossy, or futuristic.

## Colors

The palette uses warm, muted, earth-rooted tones that feel trustworthy and calm in bright outdoor sunlight. Every domain has a distinct, gentle pastel container paired with high-contrast Charcoal (`#262521`) typography so meaning is communicated through both illustration and color without relying on color alone.

- **Backgrounds & Surfaces:** Warm Ivory (`#FAF7F0`) as the primary canvas, Soft Sand (`#EDE3D3`) for secondary sections and pill bars, and Warm White (`#FFFDF8`) for elevated cards.
- **Primary & Secondary Actions:** Terracotta (`#9E472D` accessible primary / `#B65B40` brand terracotta) drives primary voice and call actions; Deep Teal (`#284F4C`) anchors secondary actions, camera intelligence, and verification states.
- **Domain Identities:** Muted Peach (`#EBC1AA`) for Healthcare, Dusty Blue (`#B3C8CE`) for Education, Muted Sage (`#BFC8A5`) for Farming & Livelihoods, and Soft Mustard (`#E5C579`) for Government Schemes.

```yaml
colors:
  primary: "#9E472D"
  on-primary: "#FFFFFF"
  primary-container: "#B65B40"
  on-primary-container: "#FFFFFF"
  terracotta: "#B65B40"
  on-terracotta: "#030201"
  secondary: "#284F4C"
  on-secondary: "#FFFFFF"
  secondary-container: "#D6E5E3"
  on-secondary-container: "#183331"
  background: "#FAF7F0"
  on-background: "#262521"
  surface: "#FAF7F0"
  on-surface: "#262521"
  surface-container-low: "#F3ECE0"
  surface-container: "#EDE3D3"
  surface-container-high: "#E5D9C6"
  surface-card: "#FFFDF8"
  on-surface-card: "#262521"
  on-surface-muted: "#59554C"
  outline: "#8C8476"
  outline-variant: "#DDD2C0"
  healthcare: "#EBC1AA"
  on-healthcare: "#262521"
  education: "#B3C8CE"
  on-education: "#262521"
  farming: "#BFC8A5"
  on-farming: "#262521"
  schemes: "#E5C579"
  on-schemes: "#262521"
  success: "#2D6A4F"
  on-success: "#FFFFFF"
  warning: "#9A6700"
  on-warning: "#FFFFFF"
  error: "#B3261E"
  on-error: "#FFFFFF"
  error-container: "#F9DEDC"
  on-error-container: "#410E0B"
```

## Typography

**Manrope** powers display and headline levels with warm geometric clarity, **Inter** (paired with **Noto Sans** for Devanagari, Odia, and Kannada scripts) handles body copy and touch-target labels, and **JetBrains Mono** renders call durations, 222 dial codes, and scheme reference numbers with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.2px
```

## Layout & Spacing

A mobile-first fluid grid (`390px` base viewport) built on a strict **8-point spacing scale** with `20px`–`24px` outer screen margins, generous negative space, and `48px+` minimum touch targets for one-handed operation.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 48px
```

## Elevation & Depth

Depth is conveyed through **tonal surface layering** (`background` `#FAF7F0` → `surface-container` `#EDE3D3` → `surface-card` `#FFFDF8`) and subtle `1px` `outline-variant` (`#DDD2C0`) borders rather than heavy drop shadows. Glassmorphism, backdrop blurs, neon glows, and saturated gradients are strictly forbidden.

## Shapes

Generous, approachable corner radii soften every touch target and pictorial card: `16px` (`lg`) for standard buttons and inputs, `20px`–`24px` (`xl`–`2xl`) for bento service cards, and `9999px` (`full`) for voice triggers, language pills, and bottom navigation action buttons.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, organic, and purposeful—supporting `prefers-reduced-motion` at all times. Voice waveforms gently breathe while listening or speaking; button presses give immediate `120ms` tactile feedback via opacity and scale.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  voice-pulse:
    duration: 1400ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

- **Tone:** Warm, respectful, plain-spoken, and reassuring—like a knowledgeable neighbor or community health worker.
- **Text-Minimal:** Labels are 1–3 words paired with a clear icon and illustration. Never show walls of text; always offer a spoken audio playback button (`Listen`) on guidance cards.
- **Safety & Transparency:** Clearly distinguish AI guidance from professional medical diagnosis or official government submission. Never fabricate live professional availability.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do** dedicate 65–75% of primary service cards to flat, editorial, human-proportioned illustrations in warm Indian rural contexts.
- **Do** ensure every interactive control is at least `48px` tall/wide with clear icons + short labels.
- **Don't** use purple, neon colors, glassmorphism (`backdrop-blur`), heavy drop shadows, glossy 3D renders, or Pixar-style characters.
- **Don't** use arbitrary Tailwind color classes or arbitrary pixel values; use only tokens from `tailwind.config.js`.
