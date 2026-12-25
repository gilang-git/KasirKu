---
version: alpha
name: KasirKu
description: Mobile-first point of sale for Indonesian neighborhood shops.
colors:
  primary: "#2F56CC"
  on-primary: "#FFFFFF"
  primary-dark: "#2545A8"
  primary-soft: "#E7EDFC"
  primary-tint: "#F3F6FE"
  ink: "#2545A8"
  on-ink: "#FFFFFF"
  ink-raised: "#4863B6"
  on-ink-raised: "#FFFFFF"
  on-ink-muted: "#E8EEFF"
  background: "#F3F5F8"
  on-background: "#172033"
  surface: "#FFFFFF"
  on-surface: "#172033"
  surface-soft: "#F1F4F8"
  on-surface-soft: "#172033"
  muted: "#566174"
  subtle: "#687487"
  border: "#DCE2EA"
  accent: "#16836F"
  on-accent: "#FFFFFF"
  danger: "#B93227"
  danger-soft: "#FBE4E0"
  ring: "#1D65D6"
  media: "#0B0F0D"
  on-media: "#FFFFFF"
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 2.75rem
    fontWeight: 800
    lineHeight: 1.1
  heading:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.25rem
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.8125rem
    fontWeight: 600
    lineHeight: 1.4
  helper:
    fontFamily: Plus Jakarta Sans
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.4
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  xxl: 28px
rounded:
  sm: 8px
  md: 12px
  lg: 18px
  xl: 24px
  full: 999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 52px
  button-primary-pressed:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 52px
  button-accent:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 52px
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    height: 56px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  brand-surface:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.lg}"
  brand-surface-muted:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink-muted}"
    rounded: "{rounded.lg}"
  brand-surface-inset:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.on-ink-raised}"
    rounded: "{rounded.md}"
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
  text-muted:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
  text-subtle:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.subtle}"
  surface-soft:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.on-surface-soft}"
  primary-tint-surface:
    backgroundColor: "{colors.primary-tint}"
    textColor: "{colors.primary-dark}"
  media-viewer:
    backgroundColor: "{colors.media}"
    textColor: "{colors.on-media}"
  button-secondary:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-dark}"
    rounded: "{rounded.md}"
    height: 52px
  button-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
    height: 52px
  field-error:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
    height: 56px
  chart-qris:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    size: 8px
  focus-indicator:
    backgroundColor: "{colors.ring}"
    textColor: "{colors.on-primary}"
    height: 3px
  separator:
    backgroundColor: "{colors.border}"
    height: 1px
---

## Overview

KasirKu is an operational tool for Indonesian neighborhood shops. Its screens should feel direct, legible, and dependable. Primary taste direction is operational, with compact data hierarchy and native mobile interactions. Dial: ENERGY 2 / RHYTHM 2 / MOTION 2. Keep the existing cobalt identity and Plus Jakarta Sans rather than importing a generic dashboard palette or typeface. The fixed light theme suits counter use in mixed lighting and keeps payment, stock, and warning states consistent without a mode switch.

## Signature Element

The centered new-transaction control in the bottom navigation stays the quickest route into checkout. Daily sales lead the home screen because they are the first result a shop owner checks.

## Colors

Use white work surfaces over a cool, light gray page, with cobalt for the app shell identity, primary action, and selected navigation. Keep larger cobalt surfaces to the app heading, brief sales summaries, and the cart bar. Use teal for QRIS indicators and badges, with their labels beside the color. Red is reserved for destructive actions and errors. Keep normal text contrast at WCAG AA or better. The previous blue-purple page wash and repeated radial light effects are removed because they compete with prices and transaction totals.

## Typography

Use Plus Jakarta Sans for app UI and tabular figures for amounts, with the platform sans-serif fallback. Keep body copy at 14px or larger, labels at 13px or larger, and line height at least 1.4. Use weight and size to establish hierarchy; avoid uppercase tracking and decorative display styling.

## Layout

Use a 4px spacing base and the spacing tokens above. Keep the app surface full-width on phones and capped at 480px on the web so the cashier flow remains thumb-friendly. Scroll belongs to each screen's main list or content area; checkout totals and the primary payment action remain anchored at the bottom when the viewport allows.

## Elevation & Depth

Use solid white surfaces with a 1px border. Do not blur surfaces. Use cobalt for primary actions, the brand shell, and brief sales summaries; keep all other panels white. Avoid ambient shadows that make every panel appear elevated.

## Shapes

Use 8px for compact controls, 12px for fields and buttons, 18px for grouped cards, and 24px for large branded panels. Controls must keep a 44px minimum hit area.

## Components

Buttons use cobalt for primary actions, a pale surface for secondary actions, and a pale red for destructive actions. Web hover and keyboard focus use a visible border or ring; press feedback is brief, while disabled and loading states remain distinct. Fields change the border on focus and show red border plus inline message on error. Cards use white fill and one border. Empty collections explain the next action. Tab navigation keeps the new-transaction action visually distinct without hiding the four destinations.

## Motion & Interaction

ENERGY 2 / RHYTHM 2 / MOTION 2. Use short press feedback, a brief cart bar transition, and one settled checkout confirmation. No ambient or looping motion. Cart and confirmation motion respects reduced-motion settings. Keep system navigation gestures untouched. Controls remain operable by keyboard on web and have accessible names and selected states. The login role selector uses a check indicator and short role guidance so its selection does not rely on color alone.

## Do's and Don'ts

Do keep prices, stock, totals, and payment actions easy to scan. Do use realistic shop data already stored by the app. Do keep one high-emphasis action per screen. Do not add decorative gradients, glowing blobs, fake metrics, emoji labels, or links to unfinished routes. Do not use translucency to signal hierarchy.

## Accessibility Constraints & Accepted Debt

Maintain 44px touch targets, visible focus feedback, explicit labels for icon-only controls, and AA contrast for normal text. Helper text uses the 13px theme token; chart axis labels stay at 12px and expose their values through each chart's accessibility label.

## Research Log

- Existing project tokens and components: retained the KasirKu cobalt, Plus Jakarta Sans, and centered new-transaction tab control; removed repeated radial page decoration to keep prices and transaction totals prominent.
- Local dashboard palette data (Data Prism, prepared design reference): used its neutral-first surface and cobalt hierarchy; kept the app's existing brand and selected teal for QRIS rather than adopting the sample's pink categorical accent.
- Local mobile typography and UX data: retained Plus Jakarta Sans already shipped by the app; kept one primary action per view, raised helper copy to 13px, and set interactive targets to at least 44px.
- Expo SDK 58 and React Native 0.88 versioned references: checked the matching docs before changing font loading and adding web hover/focus handling; aligned 12 dependencies with Expo Doctor's expected versions and added no native module. Expo Router's platform-specific module guidance supports `db.web.ts`, keeping the native SQLite worker out of the web bundle.
