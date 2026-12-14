---
name: 'RancangNikah — Warm Cultural Elegance'
description: 'Design system for RancangNikah, blending Indonesian Bugis-Makassar cultural heritage with warm, trustworthy modern SaaS clarity.'
---

## Overview

RancangNikah brings together the warmth of Indonesian wedding traditions—beginning with Bugis-Makassar _Adat_—and the precision of a modern SaaS planning workspace. The aesthetic is **Warm Cultural Elegance**: generous warm ivory canvases, crisp white cards framed by delicate champagne gold accents, and deep emerald green primary actions that evoke trust, prosperity, and ceremonial dignity.

The target audience includes Indonesian couples, parents, and wedding committees (_panitia / saro_) who need clarity without losing cultural soul. The UI should feel calm, organized, respectful of tradition, and effortless to scan.

## Colors

The palette pairs **Deep Emerald Green** (`#0F5132`) as the primary brand and action color with **Warm Champagne Gold** (`#C5A059`) for ceremonial accents, borders, and highlights, and **Rich Maroon** (`#7A1C24`) for traditional _Adat_ badges and secondary cultural callouts. All surfaces rest on **Soft Warm Ivory** (`#FAF8F5`) with crisp **White** (`#FFFFFF`) elevated cards.

- **Deep Emerald (`#0F5132`):** Primary CTAs, active navigation states, and key financial/progress indicators.
- **Champagne Gold (`#C5A059`):** Hairline ornamental borders, _Lipak Sabbe_ geometric watermarks, and "Best Value" highlights. Paired with dark ink (`#261900`) when used as a badge fill, or deepened to `secondary` (`#775A19`) for text on light surfaces.
- **Rich Maroon (`#7A1C24`):** Cultural _Adat_ tags, ceremonial milestones (_Mappettu Ada_, _Mappacci_), and heritage accents.
- **Warm Ivory (`#FAF8F5`):** Primary page background for calm, paper-like readability.

```yaml
colors:
    deep-emerald: '#0F5132'
    champagne-gold: '#C5A059'
    rich-maroon: '#7A1C24'
    warm-ivory: '#FAF8F5'
    whatsapp-green: '#15803D'
    light:
        primary: '#0F5132'
        on-primary: '#FFFFFF'
        primary-container: '#E6F0EB'
        on-primary-container: '#0A3622'
        secondary: '#775A19'
        on-secondary: '#FFFFFF'
        secondary-container: '#FFEFD7'
        on-secondary-container: '#412D00'
        tertiary: '#7A1C24'
        on-tertiary: '#FFFFFF'
        tertiary-container: '#FFEDEC'
        on-tertiary-container: '#551E22'
        surface: '#FAF8F5'
        surface-container-lowest: '#FFFFFF'
        surface-container-low: '#F5F2EC'
        surface-container: '#EFECE4'
        surface-container-high: '#E8E4DA'
        on-surface: '#1B1C1A'
        on-surface-variant: '#4A4E4B'
        outline: '#737874'
        outline-variant: '#D5CFC4'
        error: '#BA1A1A'
        on-error: '#FFFFFF'
        error-container: '#FFDAD6'
        on-error-container: '#93000A'
        success: '#15803D'
        on-success: '#FFFFFF'
        success-container: '#DCFCE7'
        on-success-container: '#14532D'
    dark:
        primary: '#95D4AC'
        on-primary: '#003920'
        primary-container: '#0F5132'
        on-primary-container: '#C1FFD5'
        secondary: '#E9C176'
        on-secondary: '#412D00'
        secondary-container: '#604403'
        on-secondary-container: '#FFEFD7'
        tertiary: '#FFB3B4'
        on-tertiary: '#551E22'
        tertiary-container: '#713437'
        on-tertiary-container: '#FFDAD9'
        surface: '#121513'
        surface-container-lowest: '#0D0F0E'
        surface-container-low: '#191D1A'
        surface-container: '#1F2421'
        surface-container-high: '#2A302C'
        on-surface: '#ECEAE4'
        on-surface-variant: '#C2C7C2'
        outline: '#8A938B'
        outline-variant: '#3A423C'
        error: '#FFB4AB'
        on-error: '#690005'
        error-container: '#93000A'
        on-error-container: '#FFDAD6'
        success: '#86EFAC'
        on-success: '#052E16'
        success-container: '#14532D'
        on-success-container: '#DCFCE7'
```

## Typography

Headings use **Playfair Display** to convey editorial grace and ceremonial heritage, while all UI controls, tables, calculators, and body copy use **Plus Jakarta Sans** for crisp legibility at dense data scales. Monospace figures or reference codes use **JetBrains Mono**, and numeric metrics use `tabular-nums`.

```yaml
typography:
    display-lg:
        fontFamily: 'Playfair Display'
        fontSize: 48px
        fontWeight: 700
        lineHeight: 56px
        letterSpacing: -0.5px
    display-lg-mobile:
        fontFamily: 'Playfair Display'
        fontSize: 32px
        fontWeight: 700
        lineHeight: 40px
        letterSpacing: -0.25px
    display-md:
        fontFamily: 'Playfair Display'
        fontSize: 36px
        fontWeight: 700
        lineHeight: 44px
        letterSpacing: -0.25px
    display-md-mobile:
        fontFamily: 'Playfair Display'
        fontSize: 28px
        fontWeight: 700
        lineHeight: 36px
        letterSpacing: 0px
    headline-lg:
        fontFamily: 'Playfair Display'
        fontSize: 34px
        fontWeight: 600
        lineHeight: 42px
        letterSpacing: -0.25px
    headline-lg-mobile:
        fontFamily: 'Playfair Display'
        fontSize: 24px
        fontWeight: 600
        lineHeight: 32px
        letterSpacing: 0px
    headline-md:
        fontFamily: 'Playfair Display'
        fontSize: 24px
        fontWeight: 600
        lineHeight: 32px
        letterSpacing: 0px
    headline-sm:
        fontFamily: 'Playfair Display'
        fontSize: 20px
        fontWeight: 600
        lineHeight: 28px
        letterSpacing: 0px
    title-lg:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 18px
        fontWeight: 600
        lineHeight: 26px
        letterSpacing: 0px
    title-md:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 16px
        fontWeight: 600
        lineHeight: 24px
        letterSpacing: 0px
    title-sm:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 14px
        fontWeight: 600
        lineHeight: 20px
        letterSpacing: 0px
    body-lg:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 16px
        fontWeight: 400
        lineHeight: 26px
        letterSpacing: 0px
    body-md:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 14px
        fontWeight: 400
        lineHeight: 22px
        letterSpacing: 0px
    body-sm:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 12px
        fontWeight: 400
        lineHeight: 18px
        letterSpacing: 0px
    label-lg:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 14px
        fontWeight: 600
        lineHeight: 20px
        letterSpacing: 0.1px
    label-md:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 12px
        fontWeight: 600
        lineHeight: 16px
        letterSpacing: 0.25px
    label-sm:
        fontFamily: 'Plus Jakarta Sans'
        fontSize: 11px
        fontWeight: 600
        lineHeight: 16px
        letterSpacing: 0.25px
    mono-sm:
        fontFamily: 'JetBrains Mono'
        fontSize: 12px
        fontWeight: 500
        lineHeight: 18px
        letterSpacing: 0px
```

## Layout & Spacing

Desktop marketing pages use a centered container (`max-w-7xl`, 1280px) with generous vertical section rhythm (`64px`–`80px`). Authenticated SaaS workspaces use a fixed `260px` left sidebar paired with a fluid main workspace (`32px` padding) and 12-column CSS Grid layouts. Onboarding wizards center a focused `720px` card over the warm ivory canvas.

```yaml
spacing:
    gutter-xs: 4px
    gutter-sm: 8px
    gutter-md: 16px
    gutter-lg: 24px
    gutter-xl: 32px
    section: 64px
    page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`warm-ivory` canvas -> `surface-container-low` -> crisp `surface-container-lowest` `#FFFFFF` cards) paired with delicate `1px` `outline-variant` or `champagne-gold` borders and soft, warm-tinted ambient shadows (`0 8px 24px -4px rgba(27, 28, 26, 0.06)`). Heavy drop shadows and dark glassmorphism are avoided so the interface feels like fine stationery and an organized ledger.

## Shapes

Cards and containers use refined, approachable corners (`12px`–`16px`) while buttons and inputs use crisp `8px`–`10px` radii. Pills, status badges, and selector chips use `full` (`9999px`) rounding.

```yaml
rounded:
    sm: 6px
    DEFAULT: 8px
    md: 12px
    lg: 16px
    xl: 24px
    full: 9999px
```

## Motion & Micro-interaction

Interactions feel calm and deliberate. Hover states and tab transitions respond within `150ms` using `ease-out`, while step transitions and panel reveals settle over `240ms`. Decorative looping animations are avoided.

```yaml
motion:
    state-change:
        duration: 150ms
        delay: 0ms
        timingFunction: ease-out
    surface-enter:
        duration: 240ms
        delay: 0ms
        timingFunction: cubic-bezier(0.2, 0, 0, 1)
    surface-exit:
        duration: 150ms
        delay: 0ms
        timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language & Tone:** Natural, warm, and respectful Bahasa Indonesia. Helpful and practical for couples and parents alike—never overly stiff or slangy.
- **Terminology:** Respect cultural terms accurately (_Adat Bugis-Makassar_, _Mappettu Ada_, _Mappacci_, _Dui Menre_, _Saro_, _Passolo_, _Indo Botting_, _Lipak Sabbe_, _Toppalada_, _Nasu Likku_).
- **Action Labels:** Verb-first, outcome-oriented labels (_"Coba Kalkulator Porsi Gratis"_, _"Simpan & Lanjut"_, _"Unduh PDF Belanja Pasar"_, _"Kirim ke WhatsApp Panitia"_).
- **Formatting:** Indonesian Rupiah formatted with dots (`Rp 89.000`, `Rp 150.000.000`) and tabular numerals (`tabular-nums`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
