<!DOCTYPE html>
<html lang="de">
<head>
<!-- E-Mail-Assistent · gebündelt 2026-12-05 09:25 · Quelle: index.html, css/, js/, vendor/, seed/ -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>E-Mail-Assistent · Vertragsversand</title>
<style>
:root {
  color-scheme: light;

  /* Abstände (8-px-Raster) */
  --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 24px; --sp-6: 32px; --sp-7: 48px; --sp-8: 64px;

  /* Typografie */
  --font-sans: "Segoe UI Variable Text", "Segoe UI Variable", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
  --font-display: "Segoe UI Variable Display", "Segoe UI Variable", "Segoe UI", system-ui, sans-serif;
  --font-mono: "Cascadia Mono", "Consolas", ui-monospace, monospace;
  --fs-xs: 0.75rem; --fs-sm: 0.8125rem; --fs-md: 0.9375rem; --fs-lg: 1.0625rem; --fs-xl: 1.375rem; --fs-2xl: 1.75rem;
  --lh: 1.5;

  /* Farben – kühler heller Grund, Petrol als einziger Akzent */
  --c-bg: oklch(97.4% 0.006 230);
  --c-bg-2: oklch(95% 0.009 230);
  --c-surface: oklch(100% 0 0);
  --c-line: oklch(90.5% 0.01 235);
  --c-line-strong: oklch(82% 0.014 235);
  --c-ink: oklch(24% 0.025 245);
  --c-ink-2: oklch(38% 0.022 245);
  --c-muted: oklch(52% 0.018 245);

  --c-accent: oklch(50% 0.095 200);
  --c-accent-hover: oklch(44% 0.095 200);
  --c-accent-soft: oklch(95.5% 0.025 200);
  --c-accent-line: oklch(84% 0.05 200);
  --c-accent-ink: oklch(99% 0 0);

  --c-warn: oklch(55% 0.13 65);
  --c-warn-soft: oklch(97% 0.035 85);
  --c-warn-line: oklch(86% 0.08 80);
  --c-danger: oklch(53% 0.19 27);
  --c-danger-soft: oklch(96.5% 0.02 25);
  --c-success: oklch(52% 0.12 155);
  --c-success-soft: oklch(96% 0.03 155);

  --c-focus: oklch(58% 0.14 215);

  /* Form */
  --r-sm: 6px; --r-md: 10px; --r-lg: 14px; --r-pill: 999px;
  --shadow-1: 0 1px 2px oklch(30% 0.03 245 / 0.06);
  --shadow-2: 0 1px 2px oklch(30% 0.03 245 / 0.05), 0 6px 20px oklch(30% 0.03 245 / 0.07);
  --shadow-3: 0 12px 40px oklch(25% 0.03 245 / 0.18);

  /* Bewegung */
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --dur-1: 120ms; --dur-2: 220ms; --dur-3: 380ms;

  /* Layout */
  --topbar-h: 56px; --rail-w: 272px; --content-max: 1180px;
  --z-sticky: 20; --z-modal: 100; --z-toast: 200;
}

@media (prefers-reduced-motion: reduce) {
  :root { --dur-1: 0ms; --dur-2: 0ms; --dur-3: 0ms; }
}

</style>
<style>
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
html { -webkit-text-size-adjust: 100%; }
body {
  font-family: var(--font-sans);
  font-size: var(--fs-md);
  line-height: var(--lh);
  color: var(--c-ink);
  background: var(--c-bg);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
h1, h2, h3, h4 { margin: 0; font-family: var(--font-display); line-height: 1.25; color: var(--c-ink); text-wrap: balance; }
h1 { font-size: var(--fs-2xl); font-weight: 600; letter-spacing: -0.015em; }
h2 { font-size: var(--fs-xl); font-weight: 600; letter-spacing: -0.01em; }
h3 { font-size: var(--fs-lg); font-weight: 600; }
h4 { font-size: var(--fs-md); font-weight: 600; }
p { margin: 0; text-wrap: pretty; }
a { color: var(--c-accent); text-underline-offset: 2px; }
a:hover { color: var(--c-accent-hover); }
ul, ol { margin: 0; padding-left: 1.25em; }
code, kbd { font-family: var(--font-mono); font-size: 0.92em; }
img, svg { display: block; max-width: 100%; }
[hidden] { display: none !important; }

:focus { outline: none; }
:focus-visible { outline: 2px solid var(--c-focus); outline-offset: 2px; border-radius: var(--r-sm); }

/* ---------- Buttons ---------- */
.btn {
  --btn-bg: var(--c-surface); --btn-ink: var(--c-ink); --btn-line: var(--c-line-strong);
  display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-2);
  min-height: 36px; padding: 0 var(--sp-4);
  font: inherit; font-size: var(--fs-sm); font-weight: 600; line-height: 1;
  color: var(--btn-ink); background: var(--btn-bg);
  border: 1px solid var(--btn-line); border-radius: var(--r-sm);
  cursor: pointer; white-space: nowrap; text-decoration: none;
  transition: background var(--dur-1) var(--ease), border-color var(--dur-1) var(--ease), color var(--dur-1) var(--ease), transform var(--dur-1) var(--ease);
}
.btn:hover { background: var(--c-bg-2); color: var(--btn-ink); }
.btn:active { transform: translateY(1px); }
.btn:disabled, .btn[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; transform: none; }
.btn svg { width: 16px; height: 16px; flex: none; }
.btn-primary { --btn-bg: var(--c-accent); --btn-ink: var(--c-accent-ink); --btn-line: var(--c-accent); }
.btn-primary:hover { background: var(--c-accent-hover); border-color: var(--c-accent-hover); color: var(--c-accent-ink); }
.btn-ghost { --btn-bg: transparent; --btn-line: transparent; }
.btn-ghost:hover { background: var(--c-bg-2); }
.btn-danger { --btn-ink: var(--c-danger); }
.btn-danger:hover { background: var(--c-danger-soft); }
.btn-sm { min-height: 28px; padding: 0 var(--sp-3); font-size: var(--fs-xs); }
.btn-lg { min-height: 44px; padding: 0 var(--sp-5); font-size: var(--fs-md); }
.btn-icon { padding: 0; width: 32px; min-height: 32px; }

/* ---------- Formulare ---------- */
.field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.field > label, .label { font-size: var(--fs-sm); font-weight: 600; color: var(--c-ink-2); }
.field .req { color: var(--c-danger); margin-left: 2px; }
.field .hint { font-size: var(--fs-xs); color: var(--c-muted); }
.field .err { font-size: var(--fs-xs); color: var(--c-danger); min-height: 0; }
.input, .select, .textarea {
  width: 100%; min-height: 38px; padding: 8px 12px;
  font: inherit; font-size: var(--fs-md); color: var(--c-ink);
  background: var(--c-surface); border: 1px solid var(--c-line-strong); border-radius: var(--r-sm);
  transition: border-color var(--dur-1) var(--ease), box-shadow var(--dur-1) var(--ease);
}
.textarea { min-height: 96px; resize: vertical; line-height: 1.5; }
.textarea.mono { font-family: var(--font-mono); font-size: var(--fs-sm); }
.input:hover, .select:hover, .textarea:hover { border-color: var(--c-muted); }
.input:focus, .select:focus, .textarea:focus { outline: none; border-color: var(--c-accent); box-shadow: 0 0 0 3px oklch(58% 0.1 200 / 0.18); }
.input[aria-invalid="true"], .textarea[aria-invalid="true"] { border-color: var(--c-danger); }
.input[aria-invalid="true"]:focus { box-shadow: 0 0 0 3px oklch(55% 0.19 27 / 0.16); }
.select { appearance: none; padding-right: 32px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23556' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; }
.check { display: inline-flex; align-items: center; gap: var(--sp-2); cursor: pointer; font-size: var(--fs-md); }
.check input { width: 18px; height: 18px; accent-color: var(--c-accent); margin: 0; }

/* ---------- Tabellen ---------- */
.table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
.table th, .table td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--c-line); vertical-align: top; }
.table th { font-weight: 600; color: var(--c-muted); font-size: var(--fs-xs); text-transform: uppercase; letter-spacing: 0.04em; background: var(--c-bg); position: sticky; top: 0; }
.table tbody tr:hover td { background: var(--c-bg); }
.num { font-variant-numeric: tabular-nums; }

</style>
<style>
/* ================= Grundgerüst ================= */
.ic { width: 18px; height: 18px; flex: none; display: inline-block; vertical-align: -3px; }
.ic-ok { color: var(--c-success); width: 15px; height: 15px; }
.muted { color: var(--c-muted); }
.small { font-size: var(--fs-sm); }
.pad { padding: var(--sp-5); }
.pad-x { padding: 4px var(--sp-4); }
.nowrap { white-space: nowrap; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.row-gap { display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; }
.link-btn { background: none; border: 0; padding: 0; font: inherit; color: var(--c-accent); text-decoration: underline; text-underline-offset: 2px; cursor: pointer; font-weight: 600; }
.link-btn:hover { color: var(--c-accent-hover); }
.opt { font-weight: 400; color: var(--c-muted); font-size: var(--fs-xs); margin-left: 4px; }
code { background: var(--c-bg-2); border: 1px solid var(--c-line); border-radius: 4px; padding: 0 4px; font-size: 0.85em; color: var(--c-ink-2); }

/* ================= Topbar ================= */
.topbar {
  position: sticky; top: 0; z-index: var(--z-sticky);
  height: var(--topbar-h); display: flex; align-items: center; gap: var(--sp-6);
  padding: 0 var(--sp-5); background: var(--c-surface); border-bottom: 1px solid var(--c-line);
}
.brand { display: flex; align-items: center; gap: var(--sp-3); min-width: calc(var(--rail-w) - var(--sp-5)); }
.brand-mark { width: 32px; height: 32px; color: var(--c-accent); }
.brand-text { display: flex; flex-direction: column; line-height: 1.15; }
.brand-text strong { font-size: var(--fs-md); letter-spacing: -0.01em; }
.brand-text span { font-size: var(--fs-xs); color: var(--c-muted); }
.tabs { display: flex; gap: var(--sp-1); height: 100%; }
.tab {
  display: inline-flex; align-items: center; gap: 6px; height: 100%; padding: 0 var(--sp-4);
  background: none; border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px;
  font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--c-muted); cursor: pointer;
}
.tab .ic { width: 14px; height: 14px; }
.tab:hover { color: var(--c-ink); }
.tab[aria-selected="true"] { color: var(--c-accent); border-bottom-color: var(--c-accent); }
.topbar-end { margin-left: auto; display: flex; align-items: center; gap: var(--sp-3); }
.mode-badge { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-xs); font-weight: 600; padding: 4px 10px; border-radius: var(--r-pill); background: var(--c-bg-2); color: var(--c-ink-2); cursor: help; }
.mode-badge .dot-live { width: 7px; height: 7px; border-radius: 50%; background: var(--c-muted); }
.mode-badge.is-sp { background: var(--c-success-soft); color: var(--c-success); }
.mode-badge.is-sp .dot-live { background: var(--c-success); box-shadow: 0 0 0 3px oklch(52% 0.12 155 / 0.18); }
.mode-badge.is-local { background: var(--c-warn-soft); color: var(--c-warn); }
.mode-badge.is-local .dot-live { background: var(--c-warn); }
.banner { display: flex; gap: var(--sp-2); align-items: center; padding: 10px var(--sp-5); background: var(--c-warn-soft); border-bottom: 1px solid var(--c-warn-line); color: oklch(38% 0.09 65); font-size: var(--fs-sm); }

/* ================= Vorgang: Rail + Bühne ================= */
.view-vorgang { display: grid; grid-template-columns: var(--rail-w) minmax(0, 1fr); min-height: calc(100vh - var(--topbar-h)); }
.rail {
  position: sticky; top: var(--topbar-h); align-self: start; height: calc(100vh - var(--topbar-h)); overflow-y: auto;
  padding: var(--sp-5) var(--sp-4); border-right: 1px solid var(--c-line); background: var(--c-bg);
  display: flex; flex-direction: column; gap: var(--sp-5);
}
.stepper { list-style: none; margin: 0; padding: 0; position: relative; }
.stepper li { position: relative; }
.stepper li:not(:last-child)::after { content: ""; position: absolute; left: 25px; top: 44px; bottom: -6px; width: 2px; background: var(--c-line); border-radius: 2px; }
.stepper li.is-done:not(:last-child)::after { background: var(--c-accent-line); }
.stepper button {
  width: 100%; display: flex; align-items: center; gap: var(--sp-3); padding: 8px 10px; margin: 2px 0;
  background: none; border: 0; border-radius: var(--r-md); text-align: left; font: inherit; color: var(--c-ink); cursor: pointer;
  transition: background var(--dur-1) var(--ease);
}
.stepper button:hover:not(:disabled) { background: var(--c-bg-2); }
.stepper button:disabled { cursor: not-allowed; }
.stepper .dot {
  flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center;
  font-size: var(--fs-sm); font-weight: 700; background: var(--c-surface); border: 2px solid var(--c-line-strong); color: var(--c-muted);
  transition: all var(--dur-2) var(--ease); position: relative; z-index: 1;
}
.stepper .dot .ic { width: 14px; height: 14px; vertical-align: 0; }
.stepper .lbl { display: flex; flex-direction: column; line-height: 1.25; }
.stepper .lbl b { font-size: var(--fs-md); font-weight: 600; }
.stepper .lbl small { font-size: var(--fs-xs); color: var(--c-muted); }
.stepper li.is-current .dot { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-accent-ink); box-shadow: 0 0 0 4px var(--c-accent-soft); }
.stepper li.is-current button { background: var(--c-surface); box-shadow: var(--shadow-1); }
.stepper li.is-done .dot { background: var(--c-accent-soft); border-color: var(--c-accent-line); color: var(--c-accent); }
.stepper li.is-locked .lbl { opacity: 0.55; }
.stepper li.is-locked .dot { border-style: dashed; }

.summary { border-top: 1px solid var(--c-line); padding-top: var(--sp-4); }
.summary h2 { font-size: var(--fs-xs); text-transform: uppercase; letter-spacing: 0.06em; color: var(--c-muted); font-weight: 700; margin-bottom: var(--sp-3); }
.summary dl { display: grid; grid-template-columns: 76px 1fr; gap: 6px var(--sp-2); margin: 0; font-size: var(--fs-sm); }
.summary dt { color: var(--c-muted); }
.summary dd { margin: 0; min-width: 0; overflow-wrap: anywhere; font-weight: 500; }
.summary code { font-size: 0.78em; }

.stage { padding: var(--sp-6) var(--sp-7) var(--sp-8); min-width: 0; }
.step { max-width: var(--content-max); margin: 0 auto; display: flex; flex-direction: column; gap: var(--sp-5); animation: stepIn var(--dur-3) var(--ease); }
@keyframes stepIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.step-head { display: flex; flex-direction: column; gap: 6px; }
.eyebrow { font-size: var(--fs-xs); font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--c-accent); }
.lead { color: var(--c-ink-2); max-width: 72ch; }
.step-head h1:focus { outline: none; }

.step-nav { display: flex; justify-content: space-between; align-items: center; gap: var(--sp-4); padding-top: var(--sp-5); margin-top: var(--sp-2); border-top: 1px solid var(--c-line); }
.step-nav-end { display: flex; align-items: center; gap: var(--sp-4); }
.step-nav-hint { font-size: var(--fs-sm); color: var(--c-muted); }

/* ================= Karten, Boxen ================= */
.card { background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--r-lg); padding: var(--sp-5); box-shadow: var(--shadow-1); display: flex; flex-direction: column; gap: var(--sp-4); }
.card-flush { padding: 0; gap: 0; overflow: hidden; }
.card-title { font-size: var(--fs-lg); display: flex; align-items: center; gap: var(--sp-2); }
.card-title .ic { color: var(--c-accent); }
.card-title-row { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); flex-wrap: wrap; }
.sub-h { font-size: var(--fs-md); margin-top: var(--sp-2); }

.alert { display: flex; gap: var(--sp-2); align-items: flex-start; padding: 10px 14px; border-radius: var(--r-md); font-size: var(--fs-sm); border: 1px solid; line-height: 1.45; }
.alert > .ic { margin-top: 1px; }
.alert-info { background: var(--c-accent-soft); border-color: var(--c-accent-line); color: oklch(33% 0.07 210); }
.alert-warn { background: var(--c-warn-soft); border-color: var(--c-warn-line); color: oklch(38% 0.09 65); }
.alert-error { background: var(--c-danger-soft); border-color: oklch(85% 0.06 25); color: oklch(42% 0.15 27); }
.alert-ok { background: var(--c-success-soft); border-color: oklch(85% 0.06 155); color: oklch(36% 0.09 155); }

.empty { display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); padding: var(--sp-7) var(--sp-5); color: var(--c-muted); text-align: center; grid-column: 1 / -1; }
.empty .ic { width: 28px; height: 28px; color: var(--c-line-strong); }
.empty-sm { padding: var(--sp-5); border: 1px dashed var(--c-line-strong); border-radius: var(--r-md); }

.badge { display: inline-flex; align-items: center; gap: 4px; font-size: var(--fs-xs); font-weight: 600; padding: 2px 8px; border-radius: var(--r-pill); background: var(--c-bg-2); color: var(--c-ink-2); white-space: nowrap; }
.badge .ic { width: 12px; height: 12px; vertical-align: 0; }
.badge-xs { font-size: 0.6875rem; padding: 1px 6px; }
.badge-lg { font-size: var(--fs-sm); padding: 4px 10px; }
.badge-pdf { background: oklch(95% 0.03 25); color: oklch(45% 0.15 27); }
.badge-type { background: var(--c-accent-soft); color: var(--c-accent); }
.badge-type[data-t="Partner"] { background: oklch(95.5% 0.03 290); color: oklch(45% 0.13 290); }
.badge-type[data-t="EU"] { background: oklch(95.5% 0.035 255); color: oklch(42% 0.14 255); }
.badge-type[data-t="Intern"] { background: oklch(95.5% 0.02 140); color: oklch(42% 0.09 145); }
.tag { display: inline-flex; align-items: center; gap: 3px; font-size: 0.6875rem; font-weight: 600; padding: 1px 6px; border-radius: 4px; background: var(--c-bg-2); color: var(--c-muted); }
.tag .ic { width: 11px; height: 11px; vertical-align: 0; }
.tag-ok { background: var(--c-success-soft); color: var(--c-success); }
.tag-warn { background: var(--c-warn-soft); color: var(--c-warn); }
.pill { display: inline-flex; align-items: center; gap: 4px; font-size: var(--fs-sm); font-weight: 600; padding: 3px 10px; border-radius: var(--r-pill); background: var(--c-bg-2); color: var(--c-ink-2); }
.pill .ic { width: 14px; height: 14px; vertical-align: 0; }
.pill-ok { background: var(--c-success-soft); color: var(--c-success); }
.pill-err { background: var(--c-danger-soft); color: var(--c-danger); }
.pill-warn { background: var(--c-warn-soft); color: var(--c-warn); }

/* ================= Schritt 1 ================= */
.toolbar { display: flex; flex-wrap: wrap; gap: var(--sp-3); align-items: center; }
.segmented { display: inline-flex; padding: 3px; gap: 2px; background: var(--c-bg-2); border-radius: var(--r-md); border: 1px solid var(--c-line); }
.segmented button { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 7px 14px; font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--c-ink-2); border-radius: 7px; cursor: pointer; transition: all var(--dur-1) var(--ease); }
.segmented button:hover { color: var(--c-ink); }
.segmented button[aria-selected="true"] { background: var(--c-surface); color: var(--c-accent); box-shadow: var(--shadow-1); }
.segmented .count { font-size: var(--fs-xs); font-weight: 600; background: var(--c-bg); color: var(--c-muted); border-radius: var(--r-pill); padding: 0 7px; }
.segmented button[aria-selected="true"] .count { background: var(--c-accent-soft); color: var(--c-accent); }
.segmented-lg { align-self: flex-start; }
.segmented-lg button { padding: 9px 18px; font-size: var(--fs-md); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { border: 1px solid var(--c-line-strong); background: var(--c-surface); border-radius: var(--r-pill); padding: 4px 12px; font: inherit; font-size: var(--fs-sm); font-weight: 500; color: var(--c-ink-2); cursor: pointer; }
.chip:hover { border-color: var(--c-muted); }
.chip[aria-pressed="true"] { background: var(--c-ink); border-color: var(--c-ink); color: var(--c-surface); }
.search { position: relative; margin-left: auto; min-width: 240px; }
.search .ic { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--c-muted); width: 16px; height: 16px; pointer-events: none; }
.search .input { padding-left: 34px; }

.tpl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: var(--sp-3); }
.tpl-card {
  position: relative; display: flex; flex-direction: column; gap: var(--sp-2); text-align: left;
  padding: var(--sp-4); min-height: 128px; font: inherit; color: var(--c-ink); cursor: pointer;
  background: var(--c-surface); border: 1.5px solid var(--c-line); border-radius: var(--r-lg); box-shadow: var(--shadow-1);
  transition: border-color var(--dur-1) var(--ease), box-shadow var(--dur-2) var(--ease), transform var(--dur-2) var(--ease);
}
.tpl-card:hover { border-color: var(--c-accent-line); box-shadow: var(--shadow-2); transform: translateY(-1px); }
.tpl-card.is-selected { border-color: var(--c-accent); box-shadow: 0 0 0 3px var(--c-accent-soft), var(--shadow-2); }
.tpl-card-top { display: flex; gap: 6px; align-items: center; }
.tpl-check { margin-left: auto; width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid var(--c-line-strong); display: grid; place-items: center; color: transparent; transition: all var(--dur-1) var(--ease); }
.tpl-check .ic { width: 13px; height: 13px; vertical-align: 0; }
.tpl-card.is-selected .tpl-check { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-accent-ink); }
.tpl-name { font-size: var(--fs-lg); font-weight: 600; line-height: 1.3; text-wrap: balance; }
.tpl-meta { margin-top: auto; font-size: var(--fs-xs); color: var(--c-muted); }

.info-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-4); }
.reveal { animation: reveal var(--dur-3) var(--ease); }
@keyframes reveal { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.infobox { border-radius: var(--r-lg); padding: var(--sp-4) var(--sp-5); border: 1px solid; display: flex; flex-direction: column; gap: var(--sp-3); }
.infobox h3 { display: flex; align-items: center; gap: var(--sp-2); font-size: var(--fs-md); }
.infobox ul, .infobox ol { display: flex; flex-direction: column; gap: 6px; font-size: var(--fs-md); }
.infobox-warn { background: var(--c-warn-soft); border-color: var(--c-warn-line); border-left: 4px solid var(--c-warn); }
.infobox-warn h3 { color: oklch(40% 0.1 60); }
.infobox-warn h3 .ic { color: var(--c-warn); }
.infobox-info { background: var(--c-accent-soft); border-color: var(--c-accent-line); border-left: 4px solid var(--c-accent); }
.infobox-info h3 { color: oklch(34% 0.08 205); }
.infobox-info h3 .ic { color: var(--c-accent); }
ol.proc { list-style: none; padding: 0; counter-reset: p; }
ol.proc li { counter-increment: p; position: relative; padding-left: 32px; min-height: 22px; }
ol.proc li::before { content: counter(p); position: absolute; left: 0; top: 0; width: 22px; height: 22px; border-radius: 50%; background: var(--c-accent); color: var(--c-accent-ink); font-size: var(--fs-xs); font-weight: 700; display: grid; place-items: center; }
.selected-line { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); padding: 10px var(--sp-4); background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--r-md); font-size: var(--fs-sm); }
.selected-line > span:first-child { margin-right: var(--sp-3); }

/* ================= Schritt 2 ================= */
.progress-head { display: flex; justify-content: space-between; align-items: center; font-size: var(--fs-sm); color: var(--c-ink-2); }
.progress { height: 6px; background: var(--c-bg-2); border-radius: var(--r-pill); overflow: hidden; }
.progress span { display: block; height: 100%; width: 0; background: var(--c-accent); border-radius: inherit; transition: width var(--dur-3) var(--ease); }
.checklist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--sp-2); }
.check-row { display: flex; align-items: center; gap: var(--sp-3); padding: 14px var(--sp-4); border: 1.5px solid var(--c-line); border-radius: var(--r-md); cursor: pointer; transition: all var(--dur-1) var(--ease); position: relative; }
.check-row:hover { border-color: var(--c-accent-line); background: var(--c-bg); }
.check-row input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.check-row .box { flex: none; width: 24px; height: 24px; border-radius: 7px; border: 2px solid var(--c-line-strong); display: grid; place-items: center; color: transparent; transition: all var(--dur-1) var(--ease); background: var(--c-surface); }
.check-row .box .ic { width: 15px; height: 15px; vertical-align: 0; }
.check-row input:checked + .box { background: var(--c-accent); border-color: var(--c-accent); color: var(--c-accent-ink); }
.check-row input:focus-visible + .box { outline: 2px solid var(--c-focus); outline-offset: 2px; }
.check-row:has(input:checked) { border-color: var(--c-accent-line); background: var(--c-accent-soft); }
.check-row .txt { display: flex; gap: var(--sp-3); align-items: baseline; font-size: var(--fs-md); }
.check-row .num { font-size: var(--fs-xs); font-weight: 700; color: var(--c-muted); min-width: 1.2em; }
.fineprint { display: flex; gap: var(--sp-2); align-items: center; font-size: var(--fs-sm); color: var(--c-muted); }

/* ================= Schritt 3 ================= */
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-4) var(--sp-5); }
.form-grid-3 { grid-template-columns: 160px minmax(0, 1fr) minmax(0, 1fr); }
.field-span { grid-column: 1 / -1; }
.date-wrap { position: relative; display: flex; }
.date-wrap .input { padding-right: 44px; font-variant-numeric: tabular-nums; }
.date-btn { position: absolute; right: 3px; top: 3px; min-height: 32px; }
.date-native { position: absolute; right: 0; bottom: 0; width: 1px; height: 1px; opacity: 0; pointer-events: none; border: 0; padding: 0; }
.card-eu { border-color: oklch(85% 0.05 255); background: linear-gradient(180deg, oklch(98.5% 0.012 255), var(--c-surface)); }
.pairs { display: flex; flex-direction: column; gap: var(--sp-2); }
.pair { display: grid; grid-template-columns: 28px minmax(0, 1fr) minmax(0, 1fr) 32px; gap: var(--sp-3); align-items: start; }
.pair-no { padding-top: 9px; font-weight: 700; color: oklch(42% 0.14 255); font-size: var(--fs-sm); }
.pair .err:empty { display: none; }
.dropzone { display: flex; align-items: center; justify-content: center; gap: var(--sp-3); padding: var(--sp-6); border: 2px dashed var(--c-line-strong); border-radius: var(--r-lg); background: var(--c-bg); color: var(--c-ink-2); cursor: pointer; text-align: center; transition: all var(--dur-1) var(--ease); }
.dropzone .ic { width: 24px; height: 24px; color: var(--c-accent); }
.dropzone:hover, .dropzone.is-over { border-color: var(--c-accent); background: var(--c-accent-soft); }
.dropzone.is-invalid { border-color: var(--c-danger); }
.dropzone-sm { padding: var(--sp-4); }
.csv-summary { display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; }
.csv-summary .btn { margin-left: auto; }
.table-wrap { max-height: 380px; overflow: auto; border: 1px solid var(--c-line); border-radius: var(--r-md); }
.table-tall { max-height: none; border: 0; border-radius: 0; }
.row-invalid td { background: oklch(98.5% 0.01 25); color: var(--c-muted); }
.status { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: var(--fs-xs); }
.status .ic { width: 13px; height: 13px; vertical-align: 0; }
.status-ok { color: var(--c-success); }
.status-err { color: var(--c-danger); }
.status-note { display: block; font-size: var(--fs-xs); color: var(--c-warn); }

/* ================= Schritt 4: E-Mail ================= */
.series { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
.series-list { padding: 0; gap: 0; position: sticky; top: calc(var(--topbar-h) + var(--sp-4)); max-height: calc(100vh - var(--topbar-h) - 2 * var(--sp-4)); overflow: hidden; }
.series-list-head { display: flex; justify-content: space-between; align-items: center; padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--c-line); }
.series-list ol { list-style: none; margin: 0; padding: 4px; overflow-y: auto; }
.series-list li { display: flex; align-items: center; gap: 4px; border-radius: var(--r-sm); }
.series-list li > button:first-child { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; padding: 7px 10px; border: 0; background: none; font: inherit; text-align: left; cursor: pointer; border-radius: var(--r-sm); }
.series-list li:hover { background: var(--c-bg); }
.series-list li.is-active { background: var(--c-accent-soft); }
.sl-name { font-weight: 600; font-size: var(--fs-sm); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sl-mail { font-size: var(--fs-xs); color: var(--c-muted); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sl-state { display: flex; gap: 2px; }

.mail { background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--r-lg); box-shadow: var(--shadow-2); overflow: hidden; display: flex; flex-direction: column; }
.mail.is-editing { border-color: var(--c-accent); box-shadow: 0 0 0 3px var(--c-accent-soft), var(--shadow-2); }
.mail-admin { border-top: 4px solid oklch(55% 0.1 290); }
.mail-bar { display: flex; justify-content: space-between; align-items: center; gap: var(--sp-3); flex-wrap: wrap; padding: 10px var(--sp-4); background: var(--c-bg); border-bottom: 1px solid var(--c-line); }
.mail-bar-title { display: flex; align-items: center; gap: var(--sp-2); font-size: var(--fs-sm); }
.mail-bar-title > .ic { color: var(--c-accent); }
.mail-bar-actions { display: flex; gap: var(--sp-2); }
.mail > .alert { margin: var(--sp-3) var(--sp-4) 0; }
.mail-head { padding: var(--sp-3) var(--sp-5); border-bottom: 1px solid var(--c-line); display: flex; flex-direction: column; }
.mh-row { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: var(--sp-3); align-items: center; padding: 6px 0; font-size: var(--fs-sm); }
.mh-row + .mh-row { border-top: 1px solid var(--c-bg-2); }
.mh-k { color: var(--c-muted); font-weight: 600; font-size: var(--fs-xs); text-transform: uppercase; letter-spacing: 0.05em; }
.mh-v { display: flex; flex-wrap: wrap; gap: 4px; min-width: 0; }
.mh-subject .mh-v { font-size: var(--fs-lg); font-weight: 600; color: var(--c-ink); }
.mh-err:empty { display: none; }
.mh-err { padding-top: 4px; color: var(--c-danger); font-size: var(--fs-sm); }
.addr { display: inline-flex; align-items: baseline; gap: 5px; padding: 2px 10px; border-radius: var(--r-pill); background: var(--c-bg-2); font-weight: 500; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.addr small { color: var(--c-muted); font-size: var(--fs-xs); }
.addr-bad { background: var(--c-danger-soft); color: var(--c-danger); }
.mail-body { padding: var(--sp-5) var(--sp-6); font-family: Aptos, Calibri, "Segoe UI", Arial, sans-serif; font-size: 15px; line-height: 1.55; color: #1f2328; min-height: 180px; overflow-wrap: anywhere; }
.mail-body p { margin: 0 0 12px; }
.mail-body ul, .mail-body ol { margin: 0 0 12px; }
.mail-body table { border-collapse: collapse; margin: 0 0 12px; font-size: 14px; }
.mail-body td, .mail-body th { border: 1px solid #d0d7de; padding: 5px 9px; text-align: left; vertical-align: top; }
.mail-body th { background: #f6f8fa; font-weight: 600; white-space: nowrap; }
.mail-editor { padding: var(--sp-3) var(--sp-4); }
.mail-atts { display: flex; flex-wrap: wrap; gap: var(--sp-2); padding: var(--sp-3) var(--sp-5) var(--sp-4); border-top: 1px solid var(--c-line); background: var(--c-bg); }
.att { display: inline-flex; align-items: center; gap: var(--sp-3); padding: 8px 6px 8px 10px; min-width: 240px; max-width: 360px; background: var(--c-surface); border: 1px solid var(--c-line); border-radius: var(--r-md); box-shadow: var(--shadow-1); }
.att-lg { max-width: none; width: 100%; padding: var(--sp-3) var(--sp-4); }
.att-icon { flex: none; width: 34px; height: 40px; border-radius: 4px; background: oklch(55% 0.19 27); color: #fff; font-size: 10px; font-weight: 800; letter-spacing: 0.04em; display: grid; place-items: end center; padding-bottom: 6px; position: relative; clip-path: polygon(0 0, 70% 0, 100% 24%, 100% 100%, 0 100%); }
.att-meta { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.att-name { font-weight: 600; font-size: var(--fs-sm); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.att-size { font-size: var(--fs-xs); color: var(--c-muted); display: flex; align-items: center; gap: 6px; overflow-wrap: anywhere; }
.att-error { border-color: oklch(85% 0.06 25); background: var(--c-danger-soft); }
.att-error .att-size { color: var(--c-danger); }
.att-add { justify-content: center; border-style: dashed; color: var(--c-accent); font-weight: 600; font-size: var(--fs-sm); cursor: pointer; box-shadow: none; min-width: 160px; }
.att-add:hover { background: var(--c-accent-soft); }
.admin-toggle { flex-direction: row; padding: var(--sp-4) var(--sp-5); }
.admin-toggle .check { align-items: flex-start; }
.admin-toggle .check input { margin-top: 3px; }
.pdf-frame { width: 100%; height: 70vh; border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-bg-2); }

/* Rich-Text-Editor */
.rte { border: 1px solid var(--c-line-strong); border-radius: var(--r-md); background: var(--c-surface); overflow: hidden; }
.rte:focus-within { border-color: var(--c-accent); box-shadow: 0 0 0 3px oklch(58% 0.1 200 / 0.18); }
.rte-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 4px 6px; border-bottom: 1px solid var(--c-line); background: var(--c-bg); }
.rte-btn { min-width: 30px; height: 28px; padding: 0 7px; border: 0; border-radius: 5px; background: none; font: inherit; font-size: var(--fs-sm); color: var(--c-ink-2); cursor: pointer; display: inline-grid; place-items: center; }
.rte-btn:hover:not(:disabled) { background: var(--c-bg-2); color: var(--c-ink); }
.rte-btn[aria-pressed="true"] { background: var(--c-ink); color: var(--c-surface); }
.rte-btn:disabled { opacity: 0.4; }
.rte-btn .ic { width: 15px; height: 15px; vertical-align: 0; }
.rte-sep { width: 1px; height: 18px; background: var(--c-line-strong); margin: 0 4px; }
.rte-grow { flex: 1; }
.rte-ph { height: 28px; border: 1px solid var(--c-line); border-radius: 5px; background: var(--c-surface); font: inherit; font-size: var(--fs-xs); color: var(--c-accent); padding: 0 6px; cursor: pointer; }
.rte-area { padding: var(--sp-3) var(--sp-4); font-family: Aptos, Calibri, "Segoe UI", Arial, sans-serif; font-size: 15px; line-height: 1.55; outline: none; overflow-wrap: anywhere; }
.rte-area p { margin: 0 0 10px; }
.rte-area table { border-collapse: collapse; }
.rte-area td, .rte-area th { border: 1px solid #d0d7de; padding: 4px 8px; }
.rte-code { border: 0; border-radius: 0; }
.rte-code:focus { box-shadow: none; }
.ph-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.ph-chip { border: 1px solid var(--c-accent-line); background: var(--c-accent-soft); color: var(--c-accent); border-radius: 5px; padding: 1px 7px; font-family: var(--font-mono); font-size: 0.72rem; cursor: pointer; }
.ph-chip:hover { background: var(--c-accent); color: var(--c-accent-ink); }

/* ================= Schritt 5 ================= */
.crm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--sp-3); }
.crm-tile { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3) var(--sp-4); border: 1px solid var(--c-line); border-radius: var(--r-md); text-decoration: none; color: var(--c-ink); transition: all var(--dur-1) var(--ease); }
.crm-tile:hover { border-color: var(--c-accent); background: var(--c-accent-soft); color: var(--c-ink); }
.crm-tile.is-disabled { opacity: 0.5; pointer-events: none; }
.crm-ic { flex: none; width: 36px; height: 36px; border-radius: var(--r-sm); background: var(--c-accent-soft); color: var(--c-accent); display: grid; place-items: center; }
.crm-ic .ic { vertical-align: 0; }
.crm-txt { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.crm-txt small { color: var(--c-muted); font-size: var(--fs-xs); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.crm-go { color: var(--c-muted); }
.crm-text { font-family: var(--font-mono); font-size: var(--fs-sm); background: var(--c-bg); }
.btn.is-ok { --btn-bg: var(--c-success); --btn-line: var(--c-success); }
.btn-row { display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; }
.btn-row-sep { flex: 1; }
.mode-chip { font-size: var(--fs-xs); font-weight: 600; color: var(--c-muted); background: var(--c-bg-2); padding: 3px 10px; border-radius: var(--r-pill); }

/* ================= Seiten (Archiv / Admin) ================= */
.page { max-width: 1320px; margin: 0 auto; padding: var(--sp-6) var(--sp-7) var(--sp-8); display: flex; flex-direction: column; gap: var(--sp-5); }
.page-wide { max-width: 1480px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: var(--sp-4); flex-wrap: wrap; }
.page-head h1 { margin-bottom: 4px; }
.page-head .search { margin-left: 0; }

.login { min-height: calc(100vh - var(--topbar-h)); display: grid; place-items: center; padding: var(--sp-6); }
.login-card { width: min(420px, 100%); padding: var(--sp-6); gap: var(--sp-4); box-shadow: var(--shadow-2); }
.login-icon { width: 48px; height: 48px; border-radius: 14px; background: var(--c-accent-soft); color: var(--c-accent); display: grid; place-items: center; }
.login-icon .ic { width: 22px; height: 22px; vertical-align: 0; }

.admin { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: var(--sp-5); align-items: start; }
.admin-nav { display: flex; flex-direction: column; gap: 2px; position: sticky; top: calc(var(--topbar-h) + var(--sp-5)); }
.admin-nav button { text-align: left; padding: 9px 12px; border: 0; background: none; border-radius: var(--r-sm); font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--c-ink-2); cursor: pointer; }
.admin-nav button:hover { background: var(--c-bg-2); color: var(--c-ink); }
.admin-nav button[aria-current="page"] { background: var(--c-surface); color: var(--c-accent); box-shadow: var(--shadow-1); }
.admin-body { display: flex; flex-direction: column; gap: var(--sp-4); min-width: 0; }

.tpl-admin { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
.tpl-list { position: sticky; top: calc(var(--topbar-h) + var(--sp-5)); max-height: calc(100vh - var(--topbar-h) - 2 * var(--sp-5)); overflow-y: auto; }
.tpl-list-head { display: flex; justify-content: space-between; align-items: center; padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--c-line); position: sticky; top: 0; background: var(--c-surface); z-index: 1; }
.tpl-list-group { font-size: var(--fs-xs); text-transform: uppercase; letter-spacing: 0.06em; color: var(--c-muted); padding: var(--sp-3) var(--sp-4) 4px; }
.tpl-list ul { list-style: none; margin: 0; padding: 0 6px 6px; }
.tpl-list li button { width: 100%; text-align: left; display: flex; flex-direction: column; gap: 3px; padding: 8px 10px; border: 0; background: none; border-radius: var(--r-sm); font: inherit; cursor: pointer; color: var(--c-ink); }
.tpl-list li button:hover { background: var(--c-bg); }
.tpl-list li button[aria-current="true"] { background: var(--c-accent-soft); }
.tpl-list li button.is-inactive .tl-name { color: var(--c-muted); text-decoration: line-through; }
.tl-name { font-weight: 600; font-size: var(--fs-sm); }
.tl-meta { display: flex; gap: 4px; flex-wrap: wrap; }
.tl-meta:empty { display: none; }
.ed-head { display: flex; justify-content: space-between; align-items: center; gap: var(--sp-3); flex-wrap: wrap; padding: var(--sp-4) var(--sp-5); border-bottom: 1px solid var(--c-line); }
.ed-head h2 { font-size: var(--fs-xl); }
.subtabs { display: flex; gap: 2px; padding: 0 var(--sp-4); border-bottom: 1px solid var(--c-line); overflow-x: auto; }
.subtabs button { padding: 10px 12px; border: 0; background: none; border-bottom: 2px solid transparent; margin-bottom: -1px; font: inherit; font-size: var(--fs-sm); font-weight: 600; color: var(--c-muted); cursor: pointer; white-space: nowrap; }
.subtabs button:hover { color: var(--c-ink); }
.subtabs button[aria-selected="true"] { color: var(--c-accent); border-bottom-color: var(--c-accent); }
.subtabs button.is-muted { opacity: 0.5; }
.ed-body { padding: var(--sp-5); display: flex; flex-direction: column; gap: var(--sp-4); }
.edit-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--sp-2); }
.edit-list li { display: flex; align-items: center; gap: var(--sp-2); }
.edit-list .num { width: 22px; font-weight: 700; color: var(--c-muted); font-size: var(--fs-sm); text-align: right; }
.block-field { padding-bottom: var(--sp-3); }
.block-field .label { display: flex; align-items: center; gap: var(--sp-2); }
.url-row { display: flex; gap: var(--sp-2); }
.url-row .input { flex: 1; }
.crm-edit { display: flex; flex-direction: column; gap: var(--sp-2); }
.crm-edit-row { display: grid; grid-template-columns: 22px minmax(0, 0.6fr) minmax(0, 1.4fr) 32px; gap: var(--sp-2); align-items: center; }
.crm-edit-row .num { font-weight: 700; color: var(--c-muted); font-size: var(--fs-sm); text-align: right; }
.input.mono { font-family: var(--font-mono); font-size: var(--fs-sm); }
.kv { display: grid; grid-template-columns: 140px 1fr; gap: var(--sp-2) var(--sp-4); margin: 0; font-size: var(--fs-sm); }
.kv dt { color: var(--c-muted); }
.kv dd { margin: 0; overflow-wrap: anywhere; }

/* ================= Modal, Toast, Spinner ================= */
.modal-backdrop { position: fixed; inset: 0; z-index: var(--z-modal); background: oklch(20% 0.02 245 / 0.45); display: grid; place-items: center; padding: var(--sp-5); animation: fade var(--dur-2) var(--ease); }
@keyframes fade { from { opacity: 0; } }
.modal { width: min(520px, 100%); max-height: 90vh; display: flex; flex-direction: column; background: var(--c-surface); border-radius: var(--r-lg); box-shadow: var(--shadow-3); animation: pop var(--dur-2) var(--ease); }
.modal-wide { width: min(1000px, 100%); }
@keyframes pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } }
.modal-head { display: flex; justify-content: space-between; align-items: center; padding: var(--sp-4) var(--sp-5); border-bottom: 1px solid var(--c-line); }
.modal-head h2 { font-size: var(--fs-lg); }
.modal-body { padding: var(--sp-5); overflow: auto; }
.modal-foot { display: flex; justify-content: flex-end; gap: var(--sp-2); padding: var(--sp-3) var(--sp-5); border-top: 1px solid var(--c-line); background: var(--c-bg); border-radius: 0 0 var(--r-lg) var(--r-lg); }

#toasts { position: fixed; right: var(--sp-5); bottom: var(--sp-5); z-index: var(--z-toast); display: flex; flex-direction: column; gap: var(--sp-2); align-items: flex-end; pointer-events: none; }
.toast { max-width: 440px; padding: 12px 16px; border-radius: var(--r-md); background: var(--c-ink); color: var(--c-surface); font-size: var(--fs-sm); box-shadow: var(--shadow-3); opacity: 0; transform: translateY(8px); transition: all var(--dur-2) var(--ease); pointer-events: auto; border-left: 4px solid var(--c-accent); }
.toast.in { opacity: 1; transform: none; }
.toast-ok { border-left-color: oklch(70% 0.14 155); }
.toast-warn { border-left-color: oklch(78% 0.14 75); }
.toast-error { border-left-color: oklch(65% 0.19 27); }
.spinner { display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: spin 0.8s linear infinite; vertical-align: -1px; margin-right: 6px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ================= Schmalere Fenster ================= */
@media (max-width: 1180px) {
  :root { --rail-w: 232px; }
  .stage { padding: var(--sp-5); }
  .page { padding: var(--sp-5); }
  .series { grid-template-columns: 240px minmax(0, 1fr); }
  .tpl-admin { grid-template-columns: 230px minmax(0, 1fr); }
  .admin { grid-template-columns: 180px minmax(0, 1fr); }
}
@media (max-width: 900px) {
  .view-vorgang { grid-template-columns: 1fr; }
  .rail { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--c-line); }
  .stepper { display: flex; overflow-x: auto; gap: 4px; }
  .stepper li::after { display: none; }
  .stepper .lbl small { display: none; }
  .summary { display: none; }
  .brand { min-width: 0; }
  .brand-text span { display: none; }
  .info-row, .form-grid, .form-grid-3, .series, .tpl-admin, .admin { grid-template-columns: 1fr; }
  .series-list, .tpl-list, .admin-nav { position: static; max-height: 320px; }
  .search { margin-left: 0; min-width: 0; width: 100%; }
}

/* ================= Druck ================= */
#print-area { display: none; }
@media print {
  body.is-printing > *:not(#print-area) { display: none !important; }
  body.is-printing #print-area { display: block; }
  body { background: #fff; }
  .print-doc { font-family: "Segoe UI", Arial, sans-serif; font-size: 10.5pt; color: #000; }
  .print-doc h1 { font-size: 18pt; margin-bottom: 2pt; }
  .print-doc h2 { font-size: 12pt; margin: 14pt 0 6pt; border-bottom: 1px solid #999; padding-bottom: 2pt; }
  .print-doc .print-sub { color: #555; }
  .print-doc table { width: 100%; border-collapse: collapse; }
  .print-doc th, .print-doc td { border: 1px solid #bbb; padding: 3pt 6pt; text-align: left; vertical-align: top; }
  .print-doc th { background: #f2f2f2; width: 28%; }
  .print-doc thead th { width: auto; }
  .print-doc pre { white-space: pre-wrap; font-family: Consolas, monospace; font-size: 9.5pt; border: 1px solid #bbb; padding: 6pt; }
  .print-doc ul { padding-left: 0; list-style: none; }
}
.rte-btn { white-space: nowrap; }
.rte-btn sub { line-height: 0; font-size: 0.7em; }

</style>
<script>
  /* Konfiguration: leer lassen = Site-URL automatisch aus dem Speicherort der Datei ermitteln */
  window.EA_CONFIG = {
    siteUrl: '',                    // z. B. 'https://contoso.sharepoint.com/sites/vertrieb'
    templatesList: 'EmailTemplates',
    archiveList: 'EmailArchiv',
    forceLocal: false               // true = SharePoint ignorieren (Tests)
  };
</script>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-alert" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></g></symbol>
  <symbol id="i-info" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></g></symbol>
  <symbol id="i-file" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></g></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></g></symbol>
  <symbol id="i-edit" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></g></symbol>
  <symbol id="i-open" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/></g></symbol>
  <symbol id="i-download" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></g></symbol>
  <symbol id="i-zip" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M10 3v2h2v2h-2v2h2v2h-2v3h4"/></g></symbol>
  <symbol id="i-copy" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></g></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></g></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
  <symbol id="i-trash" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></g></symbol>
  <symbol id="i-upload" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/></g></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/></g></symbol>
  <symbol id="i-right" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-left" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></g></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></g></symbol>
  <symbol id="i-print" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></g></symbol>
  <symbol id="i-save" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/></g></symbol>
  <symbol id="i-archive" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/></g></symbol>
  <symbol id="i-link" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></g></symbol>
  <symbol id="i-refresh" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></g></symbol>
  <symbol id="i-up" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-cal" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></g></symbol>
  <symbol id="i-logo" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M8 11.5h16v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 8 21.5Z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="m8 12 8 6 8-6" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="23.5" cy="9.5" r="3.5" fill="#fff"/><path d="m22 9.6 1.1 1.1 2-2.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>

<header class="topbar">
  <div class="brand">
    <svg class="brand-mark"><use href="#i-logo"/></svg>
    <div class="brand-text"><strong>E-Mail-Assistent</strong><span>Vertragsversand</span></div>
  </div>
  <nav class="tabs" role="tablist" aria-label="Bereiche">
    <button class="tab" role="tab" data-view="vorgang" aria-selected="true">Vorgang</button>
    <button class="tab" role="tab" data-view="archiv" aria-selected="false">Archiv</button>
    <button class="tab" role="tab" data-view="admin" aria-selected="false"><svg class="ic"><use href="#i-lock"/></svg>Administration</button>
  </nav>
  <div class="topbar-end">
    <span class="mode-badge" id="mode-badge" title="">Lädt …</span>
    <button class="btn btn-sm" id="btn-new" type="button"><svg><use href="#i-refresh"/></svg>Neuer Vorgang</button>
  </div>
</header>

<div id="banner" class="banner" hidden></div>

<main id="app">
  <section class="view view-vorgang" id="view-vorgang" aria-label="Vorgang">
    <aside class="rail">
      <ol class="stepper" id="stepper">
        <li data-step="1"><button type="button"><span class="dot">1</span><span class="lbl"><b>Vorlage</b><small>Template &amp; Hinweise</small></span></button></li>
        <li data-step="2"><button type="button"><span class="dot">2</span><span class="lbl"><b>Vorabprüfung</b><small>Voraussetzungen</small></span></button></li>
        <li data-step="3"><button type="button"><span class="dot">3</span><span class="lbl"><b>Daten</b><small>Einzeln oder CSV-Serie</small></span></button></li>
        <li data-step="4"><button type="button"><span class="dot">4</span><span class="lbl"><b>E-Mail</b><small>Vorschau &amp; Outlook</small></span></button></li>
        <li data-step="5"><button type="button"><span class="dot">5</span><span class="lbl"><b>Abschluss</b><small>CRM &amp; Archiv</small></span></button></li>
      </ol>
      <div class="summary" id="summary"></div>
    </aside>
    <div class="stage">
      <section class="step" id="step-1" data-step="1"></section>
      <section class="step" id="step-2" data-step="2" hidden></section>
      <section class="step" id="step-3" data-step="3" hidden></section>
      <section class="step" id="step-4" data-step="4" hidden></section>
      <section class="step" id="step-5" data-step="5" hidden></section>
    </div>
  </section>

  <section class="view view-archiv" id="view-archiv" aria-label="Archiv" hidden></section>
  <section class="view view-admin" id="view-admin" aria-label="Administration" hidden></section>
</main>

<div id="print-area" aria-hidden="true"></div>
<div id="toasts" aria-live="polite"></div>
<div class="modal-backdrop" id="modal" hidden><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"></div></div>

<script>
/*!

JSZip v3.10.2 - A JavaScript class for generating and reading zip files
<http://stuartk.com/jszip>

(c) 2009-2016 Stuart Knightley <stuart [at] stuartk.com>
Dual licenced under the MIT license or GPLv3. See https://raw.github.com/Stuk/jszip/main/LICENSE.markdown.

JSZip uses the library pako released under the MIT license :
https://github.com/nodeca/pako/blob/main/LICENSE
*/

!function(e){if("object"==typeof exports&&"undefined"!=typeof module)module.exports=e();else if("function"==typeof define&&define.amd)define([],e);else{("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).JSZip=e()}}(function(){return function s(a,o,h){function u(r,e){if(!o[r]){if(!a[r]){var t="function"==typeof require&&require;if(!e&&t)return t(r,!0);if(l)return l(r,!0);var n=new Error("Cannot find module '"+r+"'");throw n.code="MODULE_NOT_FOUND",n}var i=o[r]={exports:{}};a[r][0].call(i.exports,function(e){var t=a[r][1][e];return u(t||e)},i,i.exports,s,a,o,h)}return o[r].exports}for(var l="function"==typeof require&&require,e=0;e<h.length;e++)u(h[e]);return u}({1:[function(e,t,r){"use strict";var d=e("./utils"),c=e("./support"),p="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";r.encode=function(e){for(var t,r,n,i,s,a,o,h=[],u=0,l=e.length,f=l,c="string"!==d.getTypeOf(e);u<e.length;)f=l-u,n=c?(t=e[u++],r=u<l?e[u++]:0,u<l?e[u++]:0):(t=e.charCodeAt(u++),r=u<l?e.charCodeAt(u++):0,u<l?e.charCodeAt(u++):0),i=t>>2,s=(3&t)<<4|r>>4,a=1<f?(15&r)<<2|n>>6:64,o=2<f?63&n:64,h.push(p.charAt(i)+p.charAt(s)+p.charAt(a)+p.charAt(o));return h.join("")},r.decode=function(e){var t,r,n,i,s,a,o=0,h=0,u="data:";if(e.substr(0,u.length)===u)throw new Error("Invalid base64 input, it looks like a data url.");var l,f=3*(e=e.replace(/[^A-Za-z0-9+/=]/g,"")).length/4;if(e.charAt(e.length-1)===p.charAt(64)&&f--,e.charAt(e.length-2)===p.charAt(64)&&f--,f%1!=0)throw new Error("Invalid base64 input, bad content length.");for(l=c.uint8array?new Uint8Array(0|f):new Array(0|f);o<e.length;)t=p.indexOf(e.charAt(o++))<<2|(i=p.indexOf(e.charAt(o++)))>>4,r=(15&i)<<4|(s=p.indexOf(e.charAt(o++)))>>2,n=(3&s)<<6|(a=p.indexOf(e.charAt(o++))),l[h++]=t,64!==s&&(l[h++]=r),64!==a&&(l[h++]=n);return l}},{"./support":30,"./utils":32}],2:[function(e,t,r){"use strict";var n=e("./external"),i=e("./stream/DataWorker"),s=e("./stream/Crc32Probe"),a=e("./stream/DataLengthProbe");function o(e,t,r,n,i){this.compressedSize=e,this.uncompressedSize=t,this.crc32=r,this.compression=n,this.compressedContent=i}o.prototype={getContentWorker:function(){var e=new i(n.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new a("data_length")),t=this;return e.on("end",function(){if(this.streamInfo.data_length!==t.uncompressedSize)throw new Error("Bug : uncompressed data size mismatch")}),e},getCompressedWorker:function(){return new i(n.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize",this.compressedSize).withStreamInfo("uncompressedSize",this.uncompressedSize).withStreamInfo("crc32",this.crc32).withStreamInfo("compression",this.compression)}},o.createWorkerFrom=function(e,t,r){return e.pipe(new s).pipe(new a("uncompressedSize")).pipe(t.compressWorker(r)).pipe(new a("compressedSize")).withStreamInfo("compression",t)},t.exports=o},{"./external":6,"./stream/Crc32Probe":25,"./stream/DataLengthProbe":26,"./stream/DataWorker":27}],3:[function(e,t,r){"use strict";var n=e("./stream/GenericWorker");r.STORE={magic:"\0\0",compressWorker:function(){return new n("STORE compression")},uncompressWorker:function(){return new n("STORE decompression")}},r.DEFLATE=e("./flate")},{"./flate":7,"./stream/GenericWorker":28}],4:[function(e,t,r){"use strict";var n=e("./utils");var o=function(){for(var e,t=[],r=0;r<256;r++){e=r;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[r]=e}return t}();t.exports=function(e,t){return void 0!==e&&e.length?"string"!==n.getTypeOf(e)?function(e,t,r,n){var i=o,s=n+r;e^=-1;for(var a=n;a<s;a++)e=e>>>8^i[255&(e^t[a])];return-1^e}(0|t,e,e.length,0):function(e,t,r,n){var i=o,s=n+r;e^=-1;for(var a=n;a<s;a++)e=e>>>8^i[255&(e^t.charCodeAt(a))];return-1^e}(0|t,e,e.length,0):0}},{"./utils":32}],5:[function(e,t,r){"use strict";r.base64=!1,r.binary=!1,r.dir=!1,r.createFolders=!0,r.date=null,r.compression=null,r.compressionOptions=null,r.comment=null,r.unixPermissions=null,r.dosPermissions=null},{}],6:[function(e,t,r){"use strict";var n=null;n="undefined"!=typeof Promise?Promise:e("lie"),t.exports={Promise:n}},{lie:37}],7:[function(e,t,r){"use strict";var n="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Uint32Array,i=e("pako"),s=e("./utils"),a=e("./stream/GenericWorker"),o=n?"uint8array":"array";function h(e,t){a.call(this,"FlateWorker/"+e),this._pako=null,this._pakoAction=e,this._pakoOptions=t,this.meta={}}r.magic="\b\0",s.inherits(h,a),h.prototype.processChunk=function(e){this.meta=e.meta,null===this._pako&&this._createPako(),this._pako.push(s.transformTo(o,e.data),!1)},h.prototype.flush=function(){a.prototype.flush.call(this),null===this._pako&&this._createPako(),this._pako.push([],!0)},h.prototype.cleanUp=function(){a.prototype.cleanUp.call(this),this._pako=null},h.prototype._createPako=function(){this._pako=new i[this._pakoAction]({raw:!0,level:this._pakoOptions.level||-1});var t=this;this._pako.onData=function(e){t.push({data:e,meta:t.meta})}},r.compressWorker=function(e){return new h("Deflate",e)},r.uncompressWorker=function(){return new h("Inflate",{})}},{"./stream/GenericWorker":28,"./utils":32,pako:38}],8:[function(e,t,r){"use strict";function A(e,t){var r,n="";for(r=0;r<t;r++)n+=String.fromCharCode(255&e),e>>>=8;return n}function n(e,t,r,n,i,s){var a,o,h=e.file,u=e.compression,l=s!==O.utf8encode,f=I.transformTo("string",s(h.name)),c=I.transformTo("string",O.utf8encode(h.name)),d=h.comment,p=I.transformTo("string",s(d)),m=I.transformTo("string",O.utf8encode(d)),_=c.length!==h.name.length,g=m.length!==d.length,b="",v="",y="",w=h.dir,k=h.date,x={crc32:0,compressedSize:0,uncompressedSize:0};t&&!r||(x.crc32=e.crc32,x.compressedSize=e.compressedSize,x.uncompressedSize=e.uncompressedSize);var S=0;t&&(S|=8),l||!_&&!g||(S|=2048);var z=0,C=0;w&&(z|=16),"UNIX"===i?(C=798,z|=function(e,t){var r=e;return e||(r=t?16893:33204),(65535&r)<<16}(h.unixPermissions,w)):(C=20,z|=function(e){return 63&(e||0)}(h.dosPermissions)),a=k.getUTCHours(),a<<=6,a|=k.getUTCMinutes(),a<<=5,a|=k.getUTCSeconds()/2,o=k.getUTCFullYear()-1980,o<<=4,o|=k.getUTCMonth()+1,o<<=5,o|=k.getUTCDate(),_&&(v=A(1,1)+A(B(f),4)+c,b+="up"+A(v.length,2)+v),g&&(y=A(1,1)+A(B(p),4)+m,b+="uc"+A(y.length,2)+y);var E="";return E+="\n\0",E+=A(S,2),E+=u.magic,E+=A(a,2),E+=A(o,2),E+=A(x.crc32,4),E+=A(x.compressedSize,4),E+=A(x.uncompressedSize,4),E+=A(f.length,2),E+=A(b.length,2),{fileRecord:R.LOCAL_FILE_HEADER+E+f+b,dirRecord:R.CENTRAL_FILE_HEADER+A(C,2)+E+A(p.length,2)+"\0\0\0\0"+A(z,4)+A(n,4)+f+b+p}}var I=e("../utils"),i=e("../stream/GenericWorker"),O=e("../utf8"),B=e("../crc32"),R=e("../signature");function s(e,t,r,n){i.call(this,"ZipFileWorker"),this.bytesWritten=0,this.zipComment=t,this.zipPlatform=r,this.encodeFileName=n,this.streamFiles=e,this.accumulate=!1,this.contentBuffer=[],this.dirRecords=[],this.currentSourceOffset=0,this.entriesCount=0,this.currentFile=null,this._sources=[]}I.inherits(s,i),s.prototype.push=function(e){var t=e.meta.percent||0,r=this.entriesCount,n=this._sources.length;this.accumulate?this.contentBuffer.push(e):(this.bytesWritten+=e.data.length,i.prototype.push.call(this,{data:e.data,meta:{currentFile:this.currentFile,percent:r?(t+100*(r-n-1))/r:100}}))},s.prototype.openedSource=function(e){this.currentSourceOffset=this.bytesWritten,this.currentFile=e.file.name;var t=this.streamFiles&&!e.file.dir;if(t){var r=n(e,t,!1,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);this.push({data:r.fileRecord,meta:{percent:0}})}else this.accumulate=!0},s.prototype.closedSource=function(e){this.accumulate=!1;var t=this.streamFiles&&!e.file.dir,r=n(e,t,!0,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);if(this.dirRecords.push(r.dirRecord),t)this.push({data:function(e){return R.DATA_DESCRIPTOR+A(e.crc32,4)+A(e.compressedSize,4)+A(e.uncompressedSize,4)}(e),meta:{percent:100}});else for(this.push({data:r.fileRecord,meta:{percent:0}});this.contentBuffer.length;)this.push(this.contentBuffer.shift());this.currentFile=null},s.prototype.flush=function(){for(var e=this.bytesWritten,t=0;t<this.dirRecords.length;t++)this.push({data:this.dirRecords[t],meta:{percent:100}});var r=this.bytesWritten-e,n=function(e,t,r,n,i){var s=I.transformTo("string",i(n));return R.CENTRAL_DIRECTORY_END+"\0\0\0\0"+A(e,2)+A(e,2)+A(t,4)+A(r,4)+A(s.length,2)+s}(this.dirRecords.length,r,e,this.zipComment,this.encodeFileName);this.push({data:n,meta:{percent:100}})},s.prototype.prepareNextSource=function(){this.previous=this._sources.shift(),this.openedSource(this.previous.streamInfo),this.isPaused?this.previous.pause():this.previous.resume()},s.prototype.registerPrevious=function(e){this._sources.push(e);var t=this;return e.on("data",function(e){t.processChunk(e)}),e.on("end",function(){t.closedSource(t.previous.streamInfo),t._sources.length?t.prepareNextSource():t.end()}),e.on("error",function(e){t.error(e)}),this},s.prototype.resume=function(){return!!i.prototype.resume.call(this)&&(!this.previous&&this._sources.length?(this.prepareNextSource(),!0):this.previous||this._sources.length||this.generatedError?void 0:(this.end(),!0))},s.prototype.error=function(e){var t=this._sources;if(!i.prototype.error.call(this,e))return!1;for(var r=0;r<t.length;r++)try{t[r].error(e)}catch(e){}return!0},s.prototype.lock=function(){i.prototype.lock.call(this);for(var e=this._sources,t=0;t<e.length;t++)e[t].lock()},t.exports=s},{"../crc32":4,"../signature":23,"../stream/GenericWorker":28,"../utf8":31,"../utils":32}],9:[function(e,t,r){"use strict";var u=e("../compressions"),n=e("./ZipFileWorker");r.generateWorker=function(e,a,t){var o=new n(a.streamFiles,t,a.platform,a.encodeFileName),h=0;try{e.forEach(function(e,t){h++;var r=function(e,t){var r=e||t,n=u[r];if(!n)throw new Error(r+" is not a valid compression method !");return n}(t.options.compression,a.compression),n=t.options.compressionOptions||a.compressionOptions||{},i=t.dir,s=t.date;t._compressWorker(r,n).withStreamInfo("file",{name:e,dir:i,date:s,comment:t.comment||"",unixPermissions:t.unixPermissions,dosPermissions:t.dosPermissions}).pipe(o)}),o.entriesCount=h}catch(e){o.error(e)}return o}},{"../compressions":3,"./ZipFileWorker":8}],10:[function(e,t,r){"use strict";function n(){if(!(this instanceof n))return new n;if(arguments.length)throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");this.files=Object.create(null),this.comment=null,this.root="",this.clone=function(){var e=new n;for(var t in this)"function"!=typeof this[t]&&(e[t]=this[t]);return e}}(n.prototype=e("./object")).loadAsync=e("./load"),n.support=e("./support"),n.defaults=e("./defaults"),n.version="3.10.2",n.loadAsync=function(e,t){return(new n).loadAsync(e,t)},n.external=e("./external"),t.exports=n},{"./defaults":5,"./external":6,"./load":11,"./object":15,"./support":30}],11:[function(e,t,r){"use strict";var u=e("./utils"),i=e("./external"),n=e("./utf8"),s=e("./zipEntries"),a=e("./stream/Crc32Probe"),l=e("./nodejsUtils");function f(n){return new i.Promise(function(e,t){var r=n.decompressed.getContentWorker().pipe(new a);r.on("error",function(e){t(e)}).on("end",function(){r.streamInfo.crc32!==n.decompressed.crc32?t(new Error("Corrupted zip : CRC32 mismatch")):e()}).resume()})}t.exports=function(e,o){var h=this;return o=u.extend(o||{},{base64:!1,checkCRC32:!1,optimizedBinaryString:!1,createFolders:!1,decodeFileName:n.utf8decode}),l.isNode&&l.isStream(e)?i.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")):u.prepareContent("the loaded zip file",e,!0,o.optimizedBinaryString,o.base64).then(function(e){var t=new s(o);return t.load(e),t}).then(function(e){var t=[i.Promise.resolve(e)],r=e.files;if(o.checkCRC32)for(var n=0;n<r.length;n++)t.push(f(r[n]));return i.Promise.all(t)}).then(function(e){for(var t=e.shift(),r=t.files,n=0;n<r.length;n++){var i=r[n],s=i.fileNameStr,a=u.resolve(i.fileNameStr);h.file(a,i.decompressed,{binary:!0,optimizedBinaryString:!0,date:i.date,dir:i.dir,comment:i.fileCommentStr.length?i.fileCommentStr:null,unixPermissions:i.unixPermissions,dosPermissions:i.dosPermissions,createFolders:o.createFolders}),i.dir||(h.file(a).unsafeOriginalName=s)}return t.zipComment.length&&(h.comment=t.zipComment),h})}},{"./external":6,"./nodejsUtils":14,"./stream/Crc32Probe":25,"./utf8":31,"./utils":32,"./zipEntries":33}],12:[function(e,t,r){"use strict";var n=e("../utils"),i=e("../stream/GenericWorker");function s(e,t){i.call(this,"Nodejs stream input adapter for "+e),this._upstreamEnded=!1,this._bindStream(t)}n.inherits(s,i),s.prototype._bindStream=function(e){var t=this;(this._stream=e).pause(),e.on("data",function(e){t.push({data:e,meta:{percent:0}})}).on("error",function(e){t.isPaused?this.generatedError=e:t.error(e)}).on("end",function(){t.isPaused?t._upstreamEnded=!0:t.end()})},s.prototype.pause=function(){return!!i.prototype.pause.call(this)&&(this._stream.pause(),!0)},s.prototype.resume=function(){return!!i.prototype.resume.call(this)&&(this._upstreamEnded?this.end():this._stream.resume(),!0)},t.exports=s},{"../stream/GenericWorker":28,"../utils":32}],13:[function(e,t,r){"use strict";var i=e("readable-stream").Readable;function n(e,t,r){i.call(this,t),this._helper=e;var n=this;e.on("data",function(e,t){n.push(e)||n._helper.pause(),r&&r(t)}).on("error",function(e){n.emit("error",e)}).on("end",function(){n.push(null)})}e("../utils").inherits(n,i),n.prototype._read=function(){this._helper.resume()},t.exports=n},{"../utils":32,"readable-stream":16}],14:[function(e,t,r){"use strict";t.exports={isNode:"undefined"!=typeof Buffer,newBufferFrom:function(e,t){if(Buffer.from&&Buffer.from!==Uint8Array.from)return Buffer.from(e,t);if("number"==typeof e)throw new Error('The "data" argument must not be a number');return new Buffer(e,t)},allocBuffer:function(e){if(Buffer.alloc)return Buffer.alloc(e);var t=new Buffer(e);return t.fill(0),t},isBuffer:function(e){return Buffer.isBuffer(e)},isStream:function(e){return e&&"function"==typeof e.on&&"function"==typeof e.pause&&"function"==typeof e.resume}}},{}],15:[function(e,t,r){"use strict";function s(e,t,r){var n,i=u.getTypeOf(t),s=u.extend(r||{},f);s.date=s.date||new Date,null!==s.compression&&(s.compression=s.compression.toUpperCase()),"string"==typeof s.unixPermissions&&(s.unixPermissions=parseInt(s.unixPermissions,8)),s.unixPermissions&&16384&s.unixPermissions&&(s.dir=!0),s.dosPermissions&&16&s.dosPermissions&&(s.dir=!0),s.dir&&(e=g(e)),s.createFolders&&(n=_(e))&&b.call(this,n,!0);var a="string"===i&&!1===s.binary&&!1===s.base64;r&&void 0!==r.binary||(s.binary=!a),(t instanceof c&&0===t.uncompressedSize||s.dir||!t||0===t.length)&&(s.base64=!1,s.binary=!0,t="",s.compression="STORE",i="string");var o=null;o=t instanceof c||t instanceof l?t:p.isNode&&p.isStream(t)?new m(e,t):u.prepareContent(e,t,s.binary,s.optimizedBinaryString,s.base64);var h=new d(e,o,s);this.files[e]=h}var i=e("./utf8"),u=e("./utils"),l=e("./stream/GenericWorker"),a=e("./stream/StreamHelper"),f=e("./defaults"),c=e("./compressedObject"),d=e("./zipObject"),o=e("./generate"),p=e("./nodejsUtils"),m=e("./nodejs/NodejsStreamInputAdapter"),_=function(e){"/"===e.slice(-1)&&(e=e.substring(0,e.length-1));var t=e.lastIndexOf("/");return 0<t?e.substring(0,t):""},g=function(e){return"/"!==e.slice(-1)&&(e+="/"),e},b=function(e,t){return t=void 0!==t?t:f.createFolders,e=g(e),this.files[e]||s.call(this,e,null,{dir:!0,createFolders:t}),this.files[e]};function h(e){return"[object RegExp]"===Object.prototype.toString.call(e)}var n={load:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},forEach:function(e){var t,r,n;for(t in this.files)n=this.files[t],(r=t.slice(this.root.length,t.length))&&t.slice(0,this.root.length)===this.root&&e(r,n)},filter:function(r){var n=[];return this.forEach(function(e,t){r(e,t)&&n.push(t)}),n},file:function(e,t,r){if(1!==arguments.length)return e=this.root+e,s.call(this,e,t,r),this;if(h(e)){var n=e;return this.filter(function(e,t){return!t.dir&&n.test(e)})}var i=this.files[this.root+e];return i&&!i.dir?i:null},folder:function(r){if(!r)return this;if(h(r))return this.filter(function(e,t){return t.dir&&r.test(e)});var e=this.root+r,t=b.call(this,e),n=this.clone();return n.root=t.name,n},remove:function(r){r=this.root+r;var e=this.files[r];if(e||("/"!==r.slice(-1)&&(r+="/"),e=this.files[r]),e&&!e.dir)delete this.files[r];else for(var t=this.filter(function(e,t){return t.name.slice(0,r.length)===r}),n=0;n<t.length;n++)delete this.files[t[n].name];return this},generate:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},generateInternalStream:function(e){var t,r={};try{if((r=u.extend(e||{},{streamFiles:!1,compression:"STORE",compressionOptions:null,type:"",platform:"DOS",comment:null,mimeType:"application/zip",encodeFileName:i.utf8encode})).type=r.type.toLowerCase(),r.compression=r.compression.toUpperCase(),"binarystring"===r.type&&(r.type="string"),!r.type)throw new Error("No output type specified.");u.checkSupport(r.type),"darwin"!==r.platform&&"freebsd"!==r.platform&&"linux"!==r.platform&&"sunos"!==r.platform||(r.platform="UNIX"),"win32"===r.platform&&(r.platform="DOS");var n=r.comment||this.comment||"";t=o.generateWorker(this,r,n)}catch(e){(t=new l("error")).error(e)}return new a(t,r.type||"string",r.mimeType)},generateAsync:function(e,t){return this.generateInternalStream(e).accumulate(t)},generateNodeStream:function(e,t){return(e=e||{}).type||(e.type="nodebuffer"),this.generateInternalStream(e).toNodejsStream(t)}};t.exports=n},{"./compressedObject":2,"./defaults":5,"./generate":9,"./nodejs/NodejsStreamInputAdapter":12,"./nodejsUtils":14,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31,"./utils":32,"./zipObject":35}],16:[function(e,t,r){"use strict";t.exports=e("stream")},{stream:void 0}],17:[function(e,t,r){"use strict";var n=e("./DataReader");function i(e){n.call(this,e);for(var t=0;t<this.data.length;t++)e[t]=255&e[t]}e("../utils").inherits(i,n),i.prototype.byteAt=function(e){return this.data[this.zero+e]},i.prototype.lastIndexOfSignature=function(e){for(var t=e.charCodeAt(0),r=e.charCodeAt(1),n=e.charCodeAt(2),i=e.charCodeAt(3),s=this.length-4;0<=s;--s)if(this.data[s]===t&&this.data[s+1]===r&&this.data[s+2]===n&&this.data[s+3]===i)return s-this.zero;return-1},i.prototype.readAndCheckSignature=function(e){var t=e.charCodeAt(0),r=e.charCodeAt(1),n=e.charCodeAt(2),i=e.charCodeAt(3),s=this.readData(4);return t===s[0]&&r===s[1]&&n===s[2]&&i===s[3]},i.prototype.readData=function(e){if(this.checkOffset(e),0===e)return[];var t=this.data.slice(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./DataReader":18}],18:[function(e,t,r){"use strict";var n=e("../utils");function i(e){this.data=e,this.length=e.length,this.index=0,this.zero=0}i.prototype={checkOffset:function(e){this.checkIndex(this.index+e)},checkIndex:function(e){if(this.length<this.zero+e||e<0)throw new Error("End of data reached (data length = "+this.length+", asked index = "+e+"). Corrupted zip ?")},setIndex:function(e){this.checkIndex(e),this.index=e},skip:function(e){this.setIndex(this.index+e)},byteAt:function(){},readInt:function(e){var t,r=0;for(this.checkOffset(e),t=this.index+e-1;t>=this.index;t--)r=(r<<8)+this.byteAt(t);return this.index+=e,r},readString:function(e){return n.transformTo("string",this.readData(e))},readData:function(){},lastIndexOfSignature:function(){},readAndCheckSignature:function(){},readDate:function(){var e=this.readInt(4);return new Date(Date.UTC(1980+(e>>25&127),(e>>21&15)-1,e>>16&31,e>>11&31,e>>5&63,(31&e)<<1))}},t.exports=i},{"../utils":32}],19:[function(e,t,r){"use strict";var n=e("./Uint8ArrayReader");function i(e){n.call(this,e)}e("../utils").inherits(i,n),i.prototype.readData=function(e){this.checkOffset(e);var t=this.data.slice(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./Uint8ArrayReader":21}],20:[function(e,t,r){"use strict";var n=e("./DataReader");function i(e){n.call(this,e)}e("../utils").inherits(i,n),i.prototype.byteAt=function(e){return this.data.charCodeAt(this.zero+e)},i.prototype.lastIndexOfSignature=function(e){return this.data.lastIndexOf(e)-this.zero},i.prototype.readAndCheckSignature=function(e){return e===this.readData(4)},i.prototype.readData=function(e){this.checkOffset(e);var t=this.data.slice(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./DataReader":18}],21:[function(e,t,r){"use strict";var n=e("./ArrayReader");function i(e){n.call(this,e)}e("../utils").inherits(i,n),i.prototype.readData=function(e){if(this.checkOffset(e),0===e)return new Uint8Array(0);var t=this.data.subarray(this.zero+this.index,this.zero+this.index+e);return this.index+=e,t},t.exports=i},{"../utils":32,"./ArrayReader":17}],22:[function(e,t,r){"use strict";var n=e("../utils"),i=e("../support"),s=e("./ArrayReader"),a=e("./StringReader"),o=e("./NodeBufferReader"),h=e("./Uint8ArrayReader");t.exports=function(e){var t=n.getTypeOf(e);return n.checkSupport(t),"string"!==t||i.uint8array?"nodebuffer"===t?new o(e):i.uint8array?new h(n.transformTo("uint8array",e)):new s(n.transformTo("array",e)):new a(e)}},{"../support":30,"../utils":32,"./ArrayReader":17,"./NodeBufferReader":19,"./StringReader":20,"./Uint8ArrayReader":21}],23:[function(e,t,r){"use strict";r.LOCAL_FILE_HEADER="PK",r.CENTRAL_FILE_HEADER="PK",r.CENTRAL_DIRECTORY_END="PK",r.ZIP64_CENTRAL_DIRECTORY_LOCATOR="PK",r.ZIP64_CENTRAL_DIRECTORY_END="PK",r.DATA_DESCRIPTOR="PK\b"},{}],24:[function(e,t,r){"use strict";var n=e("./GenericWorker"),i=e("../utils");function s(e){n.call(this,"ConvertWorker to "+e),this.destType=e}i.inherits(s,n),s.prototype.processChunk=function(e){this.push({data:i.transformTo(this.destType,e.data),meta:e.meta})},t.exports=s},{"../utils":32,"./GenericWorker":28}],25:[function(e,t,r){"use strict";var n=e("./GenericWorker"),i=e("../crc32");function s(){n.call(this,"Crc32Probe"),this.withStreamInfo("crc32",0)}e("../utils").inherits(s,n),s.prototype.processChunk=function(e){this.streamInfo.crc32=i(e.data,this.streamInfo.crc32||0),this.push(e)},t.exports=s},{"../crc32":4,"../utils":32,"./GenericWorker":28}],26:[function(e,t,r){"use strict";var n=e("../utils"),i=e("./GenericWorker");function s(e){i.call(this,"DataLengthProbe for "+e),this.propName=e,this.withStreamInfo(e,0)}n.inherits(s,i),s.prototype.processChunk=function(e){if(e){var t=this.streamInfo[this.propName]||0;this.streamInfo[this.propName]=t+e.data.length}i.prototype.processChunk.call(this,e)},t.exports=s},{"../utils":32,"./GenericWorker":28}],27:[function(e,t,r){"use strict";var n=e("../utils"),i=e("./GenericWorker");function s(e){i.call(this,"DataWorker");var t=this;this.dataIsReady=!1,this.index=0,this.max=0,this.data=null,this.type="",this._tickScheduled=!1,e.then(function(e){t.dataIsReady=!0,t.data=e,t.max=e&&e.length||0,t.type=n.getTypeOf(e),t.isPaused||t._tickAndRepeat()},function(e){t.error(e)})}n.inherits(s,i),s.prototype.cleanUp=function(){i.prototype.cleanUp.call(this),this.data=null},s.prototype.resume=function(){return!!i.prototype.resume.call(this)&&(!this._tickScheduled&&this.dataIsReady&&(this._tickScheduled=!0,n.delay(this._tickAndRepeat,[],this)),!0)},s.prototype._tickAndRepeat=function(){this._tickScheduled=!1,this.isPaused||this.isFinished||(this._tick(),this.isFinished||(n.delay(this._tickAndRepeat,[],this),this._tickScheduled=!0))},s.prototype._tick=function(){if(this.isPaused||this.isFinished)return!1;var e=null,t=Math.min(this.max,this.index+16384);if(this.index>=this.max)return this.end();switch(this.type){case"string":e=this.data.substring(this.index,t);break;case"uint8array":e=this.data.subarray(this.index,t);break;case"array":case"nodebuffer":e=this.data.slice(this.index,t)}return this.index=t,this.push({data:e,meta:{percent:this.max?this.index/this.max*100:0}})},t.exports=s},{"../utils":32,"./GenericWorker":28}],28:[function(e,t,r){"use strict";function n(e){this.name=e||"default",this.streamInfo={},this.generatedError=null,this.extraStreamInfo={},this.isPaused=!0,this.isFinished=!1,this.isLocked=!1,this._listeners={data:[],end:[],error:[]},this.previous=null}n.prototype={push:function(e){this.emit("data",e)},end:function(){if(this.isFinished)return!1;this.flush();try{this.emit("end"),this.cleanUp(),this.isFinished=!0}catch(e){this.emit("error",e)}return!0},error:function(e){return!this.isFinished&&(this.isPaused?this.generatedError=e:(this.isFinished=!0,this.emit("error",e),this.previous&&this.previous.error(e),this.cleanUp()),!0)},on:function(e,t){return this._listeners[e].push(t),this},cleanUp:function(){this.streamInfo=this.generatedError=this.extraStreamInfo=null,this._listeners=[]},emit:function(e,t){if(this._listeners[e])for(var r=0;r<this._listeners[e].length;r++)this._listeners[e][r].call(this,t)},pipe:function(e){return e.registerPrevious(this)},registerPrevious:function(e){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.streamInfo=e.streamInfo,this.mergeStreamInfo(),this.previous=e;var t=this;return e.on("data",function(e){t.processChunk(e)}),e.on("end",function(){t.end()}),e.on("error",function(e){t.error(e)}),this},pause:function(){return!this.isPaused&&!this.isFinished&&(this.isPaused=!0,this.previous&&this.previous.pause(),!0)},resume:function(){if(!this.isPaused||this.isFinished)return!1;var e=this.isPaused=!1;return this.generatedError&&(this.error(this.generatedError),e=!0),this.previous&&this.previous.resume(),!e},flush:function(){},processChunk:function(e){this.push(e)},withStreamInfo:function(e,t){return this.extraStreamInfo[e]=t,this.mergeStreamInfo(),this},mergeStreamInfo:function(){for(var e in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo,e)&&(this.streamInfo[e]=this.extraStreamInfo[e])},lock:function(){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.isLocked=!0,this.previous&&this.previous.lock()},toString:function(){var e="Worker "+this.name;return this.previous?this.previous+" -> "+e:e}},t.exports=n},{}],29:[function(e,t,r){"use strict";var h=e("../utils"),i=e("./ConvertWorker"),s=e("./GenericWorker"),u=e("../base64"),n=e("../support"),a=e("../external"),o=null;if(n.nodestream)try{o=e("../nodejs/NodejsStreamOutputAdapter")}catch(e){}function l(e,o){return new a.Promise(function(t,r){var n=[],i=e._internalType,s=e._outputType,a=e._mimeType;e.on("data",function(e,t){n.push(e),o&&o(t)}).on("error",function(e){n=[],r(e)}).on("end",function(){try{var e=function(e,t,r){switch(e){case"blob":return h.newBlob(h.transformTo("arraybuffer",t),r);case"base64":return u.encode(t);default:return h.transformTo(e,t)}}(s,function(e,t){var r,n=0,i=null,s=0;for(r=0;r<t.length;r++)s+=t[r].length;switch(e){case"string":return t.join("");case"array":return Array.prototype.concat.apply([],t);case"uint8array":for(i=new Uint8Array(s),r=0;r<t.length;r++)i.set(t[r],n),n+=t[r].length;return i;case"nodebuffer":return Buffer.concat(t);default:throw new Error("concat : unsupported type '"+e+"'")}}(i,n),a);t(e)}catch(e){r(e)}n=[]}).resume()})}function f(e,t,r){var n=t;switch(t){case"blob":case"arraybuffer":n="uint8array";break;case"base64":n="string"}try{this._internalType=n,this._outputType=t,this._mimeType=r,h.checkSupport(n),this._worker=e.pipe(new i(n)),e.lock()}catch(e){this._worker=new s("error"),this._worker.error(e)}}f.prototype={accumulate:function(e){return l(this,e)},on:function(e,t){var r=this;return"data"===e?this._worker.on(e,function(e){t.call(r,e.data,e.meta)}):this._worker.on(e,function(){h.delay(t,arguments,r)}),this},resume:function(){return h.delay(this._worker.resume,[],this._worker),this},pause:function(){return this._worker.pause(),this},toNodejsStream:function(e){if(h.checkSupport("nodestream"),"nodebuffer"!==this._outputType)throw new Error(this._outputType+" is not supported by this method");return new o(this,{objectMode:"nodebuffer"!==this._outputType},e)}},t.exports=f},{"../base64":1,"../external":6,"../nodejs/NodejsStreamOutputAdapter":13,"../support":30,"../utils":32,"./ConvertWorker":24,"./GenericWorker":28}],30:[function(e,t,r){"use strict";if(r.base64=!0,r.array=!0,r.string=!0,r.arraybuffer="undefined"!=typeof ArrayBuffer&&"undefined"!=typeof Uint8Array,r.nodebuffer="undefined"!=typeof Buffer,r.uint8array="undefined"!=typeof Uint8Array,"undefined"==typeof ArrayBuffer)r.blob=!1;else{var n=new ArrayBuffer(0);try{r.blob=0===new Blob([n],{type:"application/zip"}).size}catch(e){try{var i=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);i.append(n),r.blob=0===i.getBlob("application/zip").size}catch(e){r.blob=!1}}}try{r.nodestream=!!e("readable-stream").Readable}catch(e){r.nodestream=!1}},{"readable-stream":16}],31:[function(e,t,s){"use strict";for(var o=e("./utils"),h=e("./support"),r=e("./nodejsUtils"),n=e("./stream/GenericWorker"),u=new Array(256),i=0;i<256;i++)u[i]=252<=i?6:248<=i?5:240<=i?4:224<=i?3:192<=i?2:1;u[254]=u[254]=1;function a(){n.call(this,"utf-8 decode"),this.leftOver=null}function l(){n.call(this,"utf-8 encode")}s.utf8encode=function(e){return h.nodebuffer?r.newBufferFrom(e,"utf-8"):function(e){var t,r,n,i,s,a=e.length,o=0;for(i=0;i<a;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),o+=r<128?1:r<2048?2:r<65536?3:4;for(t=h.uint8array?new Uint8Array(o):new Array(o),i=s=0;s<o;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),r<128?t[s++]=r:(r<2048?t[s++]=192|r>>>6:(r<65536?t[s++]=224|r>>>12:(t[s++]=240|r>>>18,t[s++]=128|r>>>12&63),t[s++]=128|r>>>6&63),t[s++]=128|63&r);return t}(e)},s.utf8decode=function(e){return h.nodebuffer?o.transformTo("nodebuffer",e).toString("utf-8"):function(e){var t,r,n,i,s=e.length,a=new Array(2*s);for(t=r=0;t<s;)if((n=e[t++])<128)a[r++]=n;else if(4<(i=u[n]))a[r++]=65533,t+=i-1;else{for(n&=2===i?31:3===i?15:7;1<i&&t<s;)n=n<<6|63&e[t++],i--;1<i?a[r++]=65533:n<65536?a[r++]=n:(n-=65536,a[r++]=55296|n>>10&1023,a[r++]=56320|1023&n)}return a.length!==r&&(a.subarray?a=a.subarray(0,r):a.length=r),o.applyFromCharCode(a)}(e=o.transformTo(h.uint8array?"uint8array":"array",e))},o.inherits(a,n),a.prototype.processChunk=function(e){var t=o.transformTo(h.uint8array?"uint8array":"array",e.data);if(this.leftOver&&this.leftOver.length){if(h.uint8array){var r=t;(t=new Uint8Array(r.length+this.leftOver.length)).set(this.leftOver,0),t.set(r,this.leftOver.length)}else t=this.leftOver.concat(t);this.leftOver=null}var n=function(e,t){var r;for((t=t||e.length)>e.length&&(t=e.length),r=t-1;0<=r&&128==(192&e[r]);)r--;return r<0?t:0===r?t:r+u[e[r]]>t?r:t}(t),i=t;n!==t.length&&(h.uint8array?(i=t.subarray(0,n),this.leftOver=t.subarray(n,t.length)):(i=t.slice(0,n),this.leftOver=t.slice(n,t.length))),this.push({data:s.utf8decode(i),meta:e.meta})},a.prototype.flush=function(){this.leftOver&&this.leftOver.length&&(this.push({data:s.utf8decode(this.leftOver),meta:{}}),this.leftOver=null)},s.Utf8DecodeWorker=a,o.inherits(l,n),l.prototype.processChunk=function(e){this.push({data:s.utf8encode(e.data),meta:e.meta})},s.Utf8EncodeWorker=l},{"./nodejsUtils":14,"./stream/GenericWorker":28,"./support":30,"./utils":32}],32:[function(e,t,a){"use strict";var o=e("./support"),h=e("./base64"),r=e("./nodejsUtils"),u=e("./external");function n(e){return e}function l(e,t){for(var r=0;r<e.length;++r)t[r]=255&e.charCodeAt(r);return t}e("setimmediate"),a.newBlob=function(t,r){a.checkSupport("blob");try{return new Blob([t],{type:r})}catch(e){try{var n=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);return n.append(t),n.getBlob(r)}catch(e){throw new Error("Bug : can't construct the Blob.")}}};var i={stringifyByChunk:function(e,t,r){var n=[],i=0,s=e.length;if(s<=r)return String.fromCharCode.apply(null,e);for(;i<s;)"array"===t||"nodebuffer"===t?n.push(String.fromCharCode.apply(null,e.slice(i,Math.min(i+r,s)))):n.push(String.fromCharCode.apply(null,e.subarray(i,Math.min(i+r,s)))),i+=r;return n.join("")},stringifyByChar:function(e){for(var t="",r=0;r<e.length;r++)t+=String.fromCharCode(e[r]);return t},applyCanBeUsed:{uint8array:function(){try{return o.uint8array&&1===String.fromCharCode.apply(null,new Uint8Array(1)).length}catch(e){return!1}}(),nodebuffer:function(){try{return o.nodebuffer&&1===String.fromCharCode.apply(null,r.allocBuffer(1)).length}catch(e){return!1}}()}};function s(e){var t=65536,r=a.getTypeOf(e),n=!0;if("uint8array"===r?n=i.applyCanBeUsed.uint8array:"nodebuffer"===r&&(n=i.applyCanBeUsed.nodebuffer),n)for(;1<t;)try{return i.stringifyByChunk(e,r,t)}catch(e){t=Math.floor(t/2)}return i.stringifyByChar(e)}function f(e,t){for(var r=0;r<e.length;r++)t[r]=e[r];return t}a.applyFromCharCode=s;var c={};c.string={string:n,array:function(e){return l(e,new Array(e.length))},arraybuffer:function(e){return c.string.uint8array(e).buffer},uint8array:function(e){return l(e,new Uint8Array(e.length))},nodebuffer:function(e){return l(e,r.allocBuffer(e.length))}},c.array={string:s,array:n,arraybuffer:function(e){return new Uint8Array(e).buffer},uint8array:function(e){return new Uint8Array(e)},nodebuffer:function(e){return r.newBufferFrom(e)}},c.arraybuffer={string:function(e){return s(new Uint8Array(e))},array:function(e){return f(new Uint8Array(e),new Array(e.byteLength))},arraybuffer:n,uint8array:function(e){return new Uint8Array(e)},nodebuffer:function(e){return r.newBufferFrom(new Uint8Array(e))}},c.uint8array={string:s,array:function(e){return f(e,new Array(e.length))},arraybuffer:function(e){return e.buffer},uint8array:n,nodebuffer:function(e){return r.newBufferFrom(e)}},c.nodebuffer={string:s,array:function(e){return f(e,new Array(e.length))},arraybuffer:function(e){return c.nodebuffer.uint8array(e).buffer},uint8array:function(e){return f(e,new Uint8Array(e.length))},nodebuffer:n},a.transformTo=function(e,t){if(t=t||"",!e)return t;a.checkSupport(e);var r=a.getTypeOf(t);return c[r][e](t)},a.resolve=function(e){for(var t=e.split("/"),r=[],n=0;n<t.length;n++){var i=t[n];"."===i||""===i&&0!==n&&n!==t.length-1||(".."===i?r.pop():r.push(i))}return r.join("/")},a.getTypeOf=function(e){if("string"==typeof e)return"string";var t=Object.prototype.toString.call(e);return"[object Array]"===t?"array":o.nodebuffer&&r.isBuffer(e)?"nodebuffer":o.uint8array&&"[object Uint8Array]"===t?"uint8array":o.arraybuffer&&"[object ArrayBuffer]"===t?"arraybuffer":void 0},a.checkSupport=function(e){if(!o[e.toLowerCase()])throw new Error(e+" is not supported by this platform")},a.MAX_VALUE_16BITS=65535,a.MAX_VALUE_32BITS=-1,a.pretty=function(e){var t,r,n="";for(r=0;r<(e||"").length;r++)n+="\\x"+((t=e.charCodeAt(r))<16?"0":"")+t.toString(16).toUpperCase();return n},a.delay=function(e,t,r){setImmediate(function(){e.apply(r||null,t||[])})},a.inherits=function(e,t){function r(){}r.prototype=t.prototype,e.prototype=new r},a.extend=function(){var e,t,r={};for(e=0;e<arguments.length;e++)for(t in arguments[e])Object.prototype.hasOwnProperty.call(arguments[e],t)&&void 0===r[t]&&(r[t]=arguments[e][t]);return r},a.prepareContent=function(r,e,n,i,s){return u.Promise.resolve(e).then(function(n){return o.blob&&(n instanceof Blob||-1!==["[object File]","[object Blob]"].indexOf(Object.prototype.toString.call(n)))?void 0!==Blob.prototype.arrayBuffer?n.arrayBuffer():"undefined"!=typeof FileReader?new u.Promise(function(t,r){var e=new FileReader;e.onload=function(e){t(e.target.result)},e.onerror=function(e){r(e.target.error)},e.readAsArrayBuffer(n)}):u.Promise.reject(new Error(r+" is a Blob, but we have no way of reading it.")):n}).then(function(e){var t=a.getTypeOf(e);return t?("arraybuffer"===t?e=a.transformTo("uint8array",e):"string"===t&&(s?e=h.decode(e):n&&!0!==i&&(e=function(e){return l(e,o.uint8array?new Uint8Array(e.length):new Array(e.length))}(e))),e):u.Promise.reject(new Error("Can't read the data of '"+r+"'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"))})}},{"./base64":1,"./external":6,"./nodejsUtils":14,"./support":30,setimmediate:54}],33:[function(e,t,r){"use strict";var n=e("./reader/readerFor"),i=e("./utils"),s=e("./signature"),a=e("./zipEntry"),o=e("./support");function h(e){this.files=[],this.loadOptions=e}h.prototype={checkSignature:function(e){if(!this.reader.readAndCheckSignature(e)){this.reader.index-=4;var t=this.reader.readString(4);throw new Error("Corrupted zip or bug: unexpected signature ("+i.pretty(t)+", expected "+i.pretty(e)+")")}},isSignature:function(e,t){var r=this.reader.index;this.reader.setIndex(e);var n=this.reader.readString(4)===t;return this.reader.setIndex(r),n},readBlockEndOfCentral:function(){this.diskNumber=this.reader.readInt(2),this.diskWithCentralDirStart=this.reader.readInt(2),this.centralDirRecordsOnThisDisk=this.reader.readInt(2),this.centralDirRecords=this.reader.readInt(2),this.centralDirSize=this.reader.readInt(4),this.centralDirOffset=this.reader.readInt(4),this.zipCommentLength=this.reader.readInt(2);var e=this.reader.readData(this.zipCommentLength),t=o.uint8array?"uint8array":"array",r=i.transformTo(t,e);this.zipComment=this.loadOptions.decodeFileName(r)},readBlockZip64EndOfCentral:function(){this.zip64EndOfCentralSize=this.reader.readInt(8),this.reader.skip(4),this.diskNumber=this.reader.readInt(4),this.diskWithCentralDirStart=this.reader.readInt(4),this.centralDirRecordsOnThisDisk=this.reader.readInt(8),this.centralDirRecords=this.reader.readInt(8),this.centralDirSize=this.reader.readInt(8),this.centralDirOffset=this.reader.readInt(8),this.zip64ExtensibleData={};for(var e,t,r,n=this.zip64EndOfCentralSize-44;0<n;)e=this.reader.readInt(2),t=this.reader.readInt(4),r=this.reader.readData(t),this.zip64ExtensibleData[e]={id:e,length:t,value:r}},readBlockZip64EndOfCentralLocator:function(){if(this.diskWithZip64CentralDirStart=this.reader.readInt(4),this.relativeOffsetEndOfZip64CentralDir=this.reader.readInt(8),this.disksCount=this.reader.readInt(4),1<this.disksCount)throw new Error("Multi-volumes zip are not supported")},readLocalFiles:function(){var e,t;for(e=0;e<this.files.length;e++)t=this.files[e],this.reader.setIndex(t.localHeaderOffset),this.checkSignature(s.LOCAL_FILE_HEADER),t.readLocalPart(this.reader),t.handleUTF8(),t.processAttributes()},readCentralDir:function(){var e;for(this.reader.setIndex(this.centralDirOffset);this.reader.readAndCheckSignature(s.CENTRAL_FILE_HEADER);)(e=new a({zip64:this.zip64},this.loadOptions)).readCentralPart(this.reader),this.files.push(e);if(this.centralDirRecords!==this.files.length&&0!==this.centralDirRecords&&0===this.files.length)throw new Error("Corrupted zip or bug: expected "+this.centralDirRecords+" records in central dir, got "+this.files.length)},readEndOfCentral:function(){var e=this.reader.lastIndexOfSignature(s.CENTRAL_DIRECTORY_END);if(e<0)throw!this.isSignature(0,s.LOCAL_FILE_HEADER)?new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html"):new Error("Corrupted zip: can't find end of central directory");this.reader.setIndex(e);var t=e;if(this.checkSignature(s.CENTRAL_DIRECTORY_END),this.readBlockEndOfCentral(),this.diskNumber===i.MAX_VALUE_16BITS||this.diskWithCentralDirStart===i.MAX_VALUE_16BITS||this.centralDirRecordsOnThisDisk===i.MAX_VALUE_16BITS||this.centralDirRecords===i.MAX_VALUE_16BITS||this.centralDirSize===i.MAX_VALUE_32BITS||this.centralDirOffset===i.MAX_VALUE_32BITS){if(this.zip64=!0,(e=this.reader.lastIndexOfSignature(s.ZIP64_CENTRAL_DIRECTORY_LOCATOR))<0)throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");if(this.reader.setIndex(e),this.checkSignature(s.ZIP64_CENTRAL_DIRECTORY_LOCATOR),this.readBlockZip64EndOfCentralLocator(),!this.isSignature(this.relativeOffsetEndOfZip64CentralDir,s.ZIP64_CENTRAL_DIRECTORY_END)&&(this.relativeOffsetEndOfZip64CentralDir=this.reader.lastIndexOfSignature(s.ZIP64_CENTRAL_DIRECTORY_END),this.relativeOffsetEndOfZip64CentralDir<0))throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir),this.checkSignature(s.ZIP64_CENTRAL_DIRECTORY_END),this.readBlockZip64EndOfCentral()}var r=this.centralDirOffset+this.centralDirSize;this.zip64&&(r+=20,r+=12+this.zip64EndOfCentralSize);var n=t-r;if(0<n)this.isSignature(t,s.CENTRAL_FILE_HEADER)||(this.reader.zero=n);else if(n<0)throw new Error("Corrupted zip: missing "+Math.abs(n)+" bytes.")},prepareReader:function(e){this.reader=n(e)},load:function(e){this.prepareReader(e),this.readEndOfCentral(),this.readCentralDir(),this.readLocalFiles()}},t.exports=h},{"./reader/readerFor":22,"./signature":23,"./support":30,"./utils":32,"./zipEntry":34}],34:[function(e,t,r){"use strict";var n=e("./reader/readerFor"),s=e("./utils"),i=e("./compressedObject"),a=e("./crc32"),o=e("./utf8"),h=e("./compressions"),u=e("./support");function l(e,t){this.options=e,this.loadOptions=t}l.prototype={isEncrypted:function(){return 1==(1&this.bitFlag)},useUTF8:function(){return 2048==(2048&this.bitFlag)},readLocalPart:function(e){var t,r;if(e.skip(22),this.fileNameLength=e.readInt(2),r=e.readInt(2),this.fileName=e.readData(this.fileNameLength),e.skip(r),-1===this.compressedSize||-1===this.uncompressedSize)throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");if(null===(t=function(e){for(var t in h)if(Object.prototype.hasOwnProperty.call(h,t)&&h[t].magic===e)return h[t];return null}(this.compressionMethod)))throw new Error("Corrupted zip : compression "+s.pretty(this.compressionMethod)+" unknown (inner file : "+s.transformTo("string",this.fileName)+")");this.decompressed=new i(this.compressedSize,this.uncompressedSize,this.crc32,t,e.readData(this.compressedSize))},readCentralPart:function(e){this.versionMadeBy=e.readInt(2),e.skip(2),this.bitFlag=e.readInt(2),this.compressionMethod=e.readString(2),this.date=e.readDate(),this.crc32=e.readInt(4),this.compressedSize=e.readInt(4),this.uncompressedSize=e.readInt(4);var t=e.readInt(2);if(this.extraFieldsLength=e.readInt(2),this.fileCommentLength=e.readInt(2),this.diskNumberStart=e.readInt(2),this.internalFileAttributes=e.readInt(2),this.externalFileAttributes=e.readInt(4),this.localHeaderOffset=e.readInt(4),this.isEncrypted())throw new Error("Encrypted zip are not supported");e.skip(t),this.readExtraFields(e),this.parseZIP64ExtraField(e),this.fileComment=e.readData(this.fileCommentLength)},processAttributes:function(){this.unixPermissions=null,this.dosPermissions=null;var e=this.versionMadeBy>>8;this.dir=!!(16&this.externalFileAttributes),0==e&&(this.dosPermissions=63&this.externalFileAttributes),3==e&&(this.unixPermissions=this.externalFileAttributes>>16&65535),this.dir||"/"!==this.fileNameStr.slice(-1)||(this.dir=!0)},parseZIP64ExtraField:function(){if(this.extraFields[1]){var e=n(this.extraFields[1].value);this.uncompressedSize===s.MAX_VALUE_32BITS&&(this.uncompressedSize=e.readInt(8)),this.compressedSize===s.MAX_VALUE_32BITS&&(this.compressedSize=e.readInt(8)),this.localHeaderOffset===s.MAX_VALUE_32BITS&&(this.localHeaderOffset=e.readInt(8)),this.diskNumberStart===s.MAX_VALUE_32BITS&&(this.diskNumberStart=e.readInt(4))}},readExtraFields:function(e){var t,r,n,i=e.index+this.extraFieldsLength;for(this.extraFields||(this.extraFields={});e.index+4<i;)t=e.readInt(2),r=e.readInt(2),n=e.readData(r),this.extraFields[t]={id:t,length:r,value:n};e.setIndex(i)},handleUTF8:function(){var e=u.uint8array?"uint8array":"array";if(this.useUTF8())this.fileNameStr=o.utf8decode(this.fileName),this.fileCommentStr=o.utf8decode(this.fileComment);else{var t=this.findExtraFieldUnicodePath();if(null!==t)this.fileNameStr=t;else{var r=s.transformTo(e,this.fileName);this.fileNameStr=this.loadOptions.decodeFileName(r)}var n=this.findExtraFieldUnicodeComment();if(null!==n)this.fileCommentStr=n;else{var i=s.transformTo(e,this.fileComment);this.fileCommentStr=this.loadOptions.decodeFileName(i)}}},findExtraFieldUnicodePath:function(){var e=this.extraFields[28789];if(e){var t=n(e.value);return 1!==t.readInt(1)?null:a(this.fileName)!==t.readInt(4)?null:o.utf8decode(t.readData(e.length-5))}return null},findExtraFieldUnicodeComment:function(){var e=this.extraFields[25461];if(e){var t=n(e.value);return 1!==t.readInt(1)?null:a(this.fileComment)!==t.readInt(4)?null:o.utf8decode(t.readData(e.length-5))}return null}},t.exports=l},{"./compressedObject":2,"./compressions":3,"./crc32":4,"./reader/readerFor":22,"./support":30,"./utf8":31,"./utils":32}],35:[function(e,t,r){"use strict";function n(e,t,r){this.name=e,this.dir=r.dir,this.date=r.date,this.comment=r.comment,this.unixPermissions=r.unixPermissions,this.dosPermissions=r.dosPermissions,this._data=t,this._dataBinary=r.binary,this.options={compression:r.compression,compressionOptions:r.compressionOptions}}var s=e("./stream/StreamHelper"),i=e("./stream/DataWorker"),a=e("./utf8"),o=e("./compressedObject"),h=e("./stream/GenericWorker");n.prototype={internalStream:function(e){var t=null,r="string";try{if(!e)throw new Error("No output type specified.");var n="string"===(r=e.toLowerCase())||"text"===r;"binarystring"!==r&&"text"!==r||(r="string"),t=this._decompressWorker();var i=!this._dataBinary;i&&!n&&(t=t.pipe(new a.Utf8EncodeWorker)),!i&&n&&(t=t.pipe(new a.Utf8DecodeWorker))}catch(e){(t=new h("error")).error(e)}return new s(t,r,"")},async:function(e,t){return this.internalStream(e).accumulate(t)},nodeStream:function(e,t){return this.internalStream(e||"nodebuffer").toNodejsStream(t)},_compressWorker:function(e,t){if(this._data instanceof o&&this._data.compression.magic===e.magic)return this._data.getCompressedWorker();var r=this._decompressWorker();return this._dataBinary||(r=r.pipe(new a.Utf8EncodeWorker)),o.createWorkerFrom(r,e,t)},_decompressWorker:function(){return this._data instanceof o?this._data.getContentWorker():this._data instanceof h?this._data:new i(this._data)}};for(var u=["asText","asBinary","asNodeBuffer","asUint8Array","asArrayBuffer"],l=function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},f=0;f<u.length;f++)n.prototype[u[f]]=l;t.exports=n},{"./compressedObject":2,"./stream/DataWorker":27,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31}],36:[function(e,l,t){(function(t){"use strict";var r,n,e=t.MutationObserver||t.WebKitMutationObserver;if(e){var i=0,s=new e(u),a=t.document.createTextNode("");s.observe(a,{characterData:!0}),r=function(){a.data=i=++i%2}}else if(t.setImmediate||void 0===t.MessageChannel)r="document"in t&&"onreadystatechange"in t.document.createElement("script")?function(){var e=t.document.createElement("script");e.onreadystatechange=function(){u(),e.onreadystatechange=null,e.parentNode.removeChild(e),e=null},t.document.documentElement.appendChild(e)}:function(){setTimeout(u,0)};else{var o=new t.MessageChannel;o.port1.onmessage=u,r=function(){o.port2.postMessage(0)}}var h=[];function u(){var e,t;n=!0;for(var r=h.length;r;){for(t=h,h=[],e=-1;++e<r;)t[e]();r=h.length}n=!1}l.exports=function(e){1!==h.push(e)||n||r()}}).call(this,"undefined"!=typeof global?global:"undefined"!=typeof self?self:"undefined"!=typeof window?window:{})},{}],37:[function(e,t,r){"use strict";var i=e("immediate");function u(){}var l={},s=["REJECTED"],a=["FULFILLED"],n=["PENDING"];function o(e){if("function"!=typeof e)throw new TypeError("resolver must be a function");this.state=n,this.queue=[],this.outcome=void 0,e!==u&&d(this,e)}function h(e,t,r){this.promise=e,"function"==typeof t&&(this.onFulfilled=t,this.callFulfilled=this.otherCallFulfilled),"function"==typeof r&&(this.onRejected=r,this.callRejected=this.otherCallRejected)}function f(t,r,n){i(function(){var e;try{e=r(n)}catch(e){return l.reject(t,e)}e===t?l.reject(t,new TypeError("Cannot resolve promise with itself")):l.resolve(t,e)})}function c(e){var t=e&&e.then;if(e&&("object"==typeof e||"function"==typeof e)&&"function"==typeof t)return function(){t.apply(e,arguments)}}function d(t,e){var r=!1;function n(e){r||(r=!0,l.reject(t,e))}function i(e){r||(r=!0,l.resolve(t,e))}var s=p(function(){e(i,n)});"error"===s.status&&n(s.value)}function p(e,t){var r={};try{r.value=e(t),r.status="success"}catch(e){r.status="error",r.value=e}return r}(t.exports=o).prototype.finally=function(t){if("function"!=typeof t)return this;var r=this.constructor;return this.then(function(e){return r.resolve(t()).then(function(){return e})},function(e){return r.resolve(t()).then(function(){throw e})})},o.prototype.catch=function(e){return this.then(null,e)},o.prototype.then=function(e,t){if("function"!=typeof e&&this.state===a||"function"!=typeof t&&this.state===s)return this;var r=new this.constructor(u);this.state!==n?f(r,this.state===a?e:t,this.outcome):this.queue.push(new h(r,e,t));return r},h.prototype.callFulfilled=function(e){l.resolve(this.promise,e)},h.prototype.otherCallFulfilled=function(e){f(this.promise,this.onFulfilled,e)},h.prototype.callRejected=function(e){l.reject(this.promise,e)},h.prototype.otherCallRejected=function(e){f(this.promise,this.onRejected,e)},l.resolve=function(e,t){var r=p(c,t);if("error"===r.status)return l.reject(e,r.value);var n=r.value;if(n)d(e,n);else{e.state=a,e.outcome=t;for(var i=-1,s=e.queue.length;++i<s;)e.queue[i].callFulfilled(t)}return e},l.reject=function(e,t){e.state=s,e.outcome=t;for(var r=-1,n=e.queue.length;++r<n;)e.queue[r].callRejected(t);return e},o.resolve=function(e){if(e instanceof this)return e;return l.resolve(new this(u),e)},o.reject=function(e){var t=new this(u);return l.reject(t,e)},o.all=function(e){var r=this;if("[object Array]"!==Object.prototype.toString.call(e))return this.reject(new TypeError("must be an array"));var n=e.length,i=!1;if(!n)return this.resolve([]);var s=new Array(n),a=0,t=-1,o=new this(u);for(;++t<n;)h(e[t],t);return o;function h(e,t){r.resolve(e).then(function(e){s[t]=e,++a!==n||i||(i=!0,l.resolve(o,s))},function(e){i||(i=!0,l.reject(o,e))})}},o.race=function(e){var t=this;if("[object Array]"!==Object.prototype.toString.call(e))return this.reject(new TypeError("must be an array"));var r=e.length,n=!1;if(!r)return this.resolve([]);var i=-1,s=new this(u);for(;++i<r;)a=e[i],t.resolve(a).then(function(e){n||(n=!0,l.resolve(s,e))},function(e){n||(n=!0,l.reject(s,e))});var a;return s}},{immediate:36}],38:[function(e,t,r){"use strict";var n={};(0,e("./lib/utils/common").assign)(n,e("./lib/deflate"),e("./lib/inflate"),e("./lib/zlib/constants")),t.exports=n},{"./lib/deflate":39,"./lib/inflate":40,"./lib/utils/common":41,"./lib/zlib/constants":44}],39:[function(e,t,r){"use strict";var a=e("./zlib/deflate"),o=e("./utils/common"),h=e("./utils/strings"),i=e("./zlib/messages"),s=e("./zlib/zstream"),u=Object.prototype.toString,l=0,f=-1,c=0,d=8;function p(e){if(!(this instanceof p))return new p(e);this.options=o.assign({level:f,method:d,chunkSize:16384,windowBits:15,memLevel:8,strategy:c,to:""},e||{});var t=this.options;t.raw&&0<t.windowBits?t.windowBits=-t.windowBits:t.gzip&&0<t.windowBits&&t.windowBits<16&&(t.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new s,this.strm.avail_out=0;var r=a.deflateInit2(this.strm,t.level,t.method,t.windowBits,t.memLevel,t.strategy);if(r!==l)throw new Error(i[r]);if(t.header&&a.deflateSetHeader(this.strm,t.header),t.dictionary){var n;if(n="string"==typeof t.dictionary?h.string2buf(t.dictionary):"[object ArrayBuffer]"===u.call(t.dictionary)?new Uint8Array(t.dictionary):t.dictionary,(r=a.deflateSetDictionary(this.strm,n))!==l)throw new Error(i[r]);this._dict_set=!0}}function n(e,t){var r=new p(t);if(r.push(e,!0),r.err)throw r.msg||i[r.err];return r.result}p.prototype.push=function(e,t){var r,n,i=this.strm,s=this.options.chunkSize;if(this.ended)return!1;n=t===~~t?t:!0===t?4:0,"string"==typeof e?i.input=h.string2buf(e):"[object ArrayBuffer]"===u.call(e)?i.input=new Uint8Array(e):i.input=e,i.next_in=0,i.avail_in=i.input.length;do{if(0===i.avail_out&&(i.output=new o.Buf8(s),i.next_out=0,i.avail_out=s),1!==(r=a.deflate(i,n))&&r!==l)return this.onEnd(r),!(this.ended=!0);0!==i.avail_out&&(0!==i.avail_in||4!==n&&2!==n)||("string"===this.options.to?this.onData(h.buf2binstring(o.shrinkBuf(i.output,i.next_out))):this.onData(o.shrinkBuf(i.output,i.next_out)))}while((0<i.avail_in||0===i.avail_out)&&1!==r);return 4===n?(r=a.deflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===l):2!==n||(this.onEnd(l),!(i.avail_out=0))},p.prototype.onData=function(e){this.chunks.push(e)},p.prototype.onEnd=function(e){e===l&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg},r.Deflate=p,r.deflate=n,r.deflateRaw=function(e,t){return(t=t||{}).raw=!0,n(e,t)},r.gzip=function(e,t){return(t=t||{}).gzip=!0,n(e,t)}},{"./utils/common":41,"./utils/strings":42,"./zlib/deflate":46,"./zlib/messages":51,"./zlib/zstream":53}],40:[function(e,t,r){"use strict";var c=e("./zlib/inflate"),d=e("./utils/common"),p=e("./utils/strings"),m=e("./zlib/constants"),n=e("./zlib/messages"),i=e("./zlib/zstream"),s=e("./zlib/gzheader"),_=Object.prototype.toString;function a(e){if(!(this instanceof a))return new a(e);this.options=d.assign({chunkSize:16384,windowBits:0,to:""},e||{});var t=this.options;t.raw&&0<=t.windowBits&&t.windowBits<16&&(t.windowBits=-t.windowBits,0===t.windowBits&&(t.windowBits=-15)),!(0<=t.windowBits&&t.windowBits<16)||e&&e.windowBits||(t.windowBits+=32),15<t.windowBits&&t.windowBits<48&&0==(15&t.windowBits)&&(t.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new i,this.strm.avail_out=0;var r=c.inflateInit2(this.strm,t.windowBits);if(r!==m.Z_OK)throw new Error(n[r]);this.header=new s,c.inflateGetHeader(this.strm,this.header)}function o(e,t){var r=new a(t);if(r.push(e,!0),r.err)throw r.msg||n[r.err];return r.result}a.prototype.push=function(e,t){var r,n,i,s,a,o,h=this.strm,u=this.options.chunkSize,l=this.options.dictionary,f=!1;if(this.ended)return!1;n=t===~~t?t:!0===t?m.Z_FINISH:m.Z_NO_FLUSH,"string"==typeof e?h.input=p.binstring2buf(e):"[object ArrayBuffer]"===_.call(e)?h.input=new Uint8Array(e):h.input=e,h.next_in=0,h.avail_in=h.input.length;do{if(0===h.avail_out&&(h.output=new d.Buf8(u),h.next_out=0,h.avail_out=u),(r=c.inflate(h,m.Z_NO_FLUSH))===m.Z_NEED_DICT&&l&&(o="string"==typeof l?p.string2buf(l):"[object ArrayBuffer]"===_.call(l)?new Uint8Array(l):l,r=c.inflateSetDictionary(this.strm,o)),r===m.Z_BUF_ERROR&&!0===f&&(r=m.Z_OK,f=!1),r!==m.Z_STREAM_END&&r!==m.Z_OK)return this.onEnd(r),!(this.ended=!0);h.next_out&&(0!==h.avail_out&&r!==m.Z_STREAM_END&&(0!==h.avail_in||n!==m.Z_FINISH&&n!==m.Z_SYNC_FLUSH)||("string"===this.options.to?(i=p.utf8border(h.output,h.next_out),s=h.next_out-i,a=p.buf2string(h.output,i),h.next_out=s,h.avail_out=u-s,s&&d.arraySet(h.output,h.output,i,s,0),this.onData(a)):this.onData(d.shrinkBuf(h.output,h.next_out)))),0===h.avail_in&&0===h.avail_out&&(f=!0)}while((0<h.avail_in||0===h.avail_out)&&r!==m.Z_STREAM_END);return r===m.Z_STREAM_END&&(n=m.Z_FINISH),n===m.Z_FINISH?(r=c.inflateEnd(this.strm),this.onEnd(r),this.ended=!0,r===m.Z_OK):n!==m.Z_SYNC_FLUSH||(this.onEnd(m.Z_OK),!(h.avail_out=0))},a.prototype.onData=function(e){this.chunks.push(e)},a.prototype.onEnd=function(e){e===m.Z_OK&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=d.flattenChunks(this.chunks)),this.chunks=[],this.err=e,this.msg=this.strm.msg},r.Inflate=a,r.inflate=o,r.inflateRaw=function(e,t){return(t=t||{}).raw=!0,o(e,t)},r.ungzip=o},{"./utils/common":41,"./utils/strings":42,"./zlib/constants":44,"./zlib/gzheader":47,"./zlib/inflate":49,"./zlib/messages":51,"./zlib/zstream":53}],41:[function(e,t,r){"use strict";var n="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Int32Array;r.assign=function(e){for(var t=Array.prototype.slice.call(arguments,1);t.length;){var r=t.shift();if(r){if("object"!=typeof r)throw new TypeError(r+"must be non-object");for(var n in r)r.hasOwnProperty(n)&&(e[n]=r[n])}}return e},r.shrinkBuf=function(e,t){return e.length===t?e:e.subarray?e.subarray(0,t):(e.length=t,e)};var i={arraySet:function(e,t,r,n,i){if(t.subarray&&e.subarray)e.set(t.subarray(r,r+n),i);else for(var s=0;s<n;s++)e[i+s]=t[r+s]},flattenChunks:function(e){var t,r,n,i,s,a;for(t=n=0,r=e.length;t<r;t++)n+=e[t].length;for(a=new Uint8Array(n),t=i=0,r=e.length;t<r;t++)s=e[t],a.set(s,i),i+=s.length;return a}},s={arraySet:function(e,t,r,n,i){for(var s=0;s<n;s++)e[i+s]=t[r+s]},flattenChunks:function(e){return[].concat.apply([],e)}};r.setTyped=function(e){e?(r.Buf8=Uint8Array,r.Buf16=Uint16Array,r.Buf32=Int32Array,r.assign(r,i)):(r.Buf8=Array,r.Buf16=Array,r.Buf32=Array,r.assign(r,s))},r.setTyped(n)},{}],42:[function(e,t,r){"use strict";var h=e("./common"),i=!0,s=!0;try{String.fromCharCode.apply(null,[0])}catch(e){i=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(e){s=!1}for(var u=new h.Buf8(256),n=0;n<256;n++)u[n]=252<=n?6:248<=n?5:240<=n?4:224<=n?3:192<=n?2:1;function l(e,t){if(t<65537&&(e.subarray&&s||!e.subarray&&i))return String.fromCharCode.apply(null,h.shrinkBuf(e,t));for(var r="",n=0;n<t;n++)r+=String.fromCharCode(e[n]);return r}u[254]=u[254]=1,r.string2buf=function(e){var t,r,n,i,s,a=e.length,o=0;for(i=0;i<a;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),o+=r<128?1:r<2048?2:r<65536?3:4;for(t=new h.Buf8(o),i=s=0;s<o;i++)55296==(64512&(r=e.charCodeAt(i)))&&i+1<a&&56320==(64512&(n=e.charCodeAt(i+1)))&&(r=65536+(r-55296<<10)+(n-56320),i++),r<128?t[s++]=r:(r<2048?t[s++]=192|r>>>6:(r<65536?t[s++]=224|r>>>12:(t[s++]=240|r>>>18,t[s++]=128|r>>>12&63),t[s++]=128|r>>>6&63),t[s++]=128|63&r);return t},r.buf2binstring=function(e){return l(e,e.length)},r.binstring2buf=function(e){for(var t=new h.Buf8(e.length),r=0,n=t.length;r<n;r++)t[r]=e.charCodeAt(r);return t},r.buf2string=function(e,t){var r,n,i,s,a=t||e.length,o=new Array(2*a);for(r=n=0;r<a;)if((i=e[r++])<128)o[n++]=i;else if(4<(s=u[i]))o[n++]=65533,r+=s-1;else{for(i&=2===s?31:3===s?15:7;1<s&&r<a;)i=i<<6|63&e[r++],s--;1<s?o[n++]=65533:i<65536?o[n++]=i:(i-=65536,o[n++]=55296|i>>10&1023,o[n++]=56320|1023&i)}return l(o,n)},r.utf8border=function(e,t){var r;for((t=t||e.length)>e.length&&(t=e.length),r=t-1;0<=r&&128==(192&e[r]);)r--;return r<0?t:0===r?t:r+u[e[r]]>t?r:t}},{"./common":41}],43:[function(e,t,r){"use strict";t.exports=function(e,t,r,n){for(var i=65535&e|0,s=e>>>16&65535|0,a=0;0!==r;){for(r-=a=2e3<r?2e3:r;s=s+(i=i+t[n++]|0)|0,--a;);i%=65521,s%=65521}return i|s<<16|0}},{}],44:[function(e,t,r){"use strict";t.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],45:[function(e,t,r){"use strict";var o=function(){for(var e,t=[],r=0;r<256;r++){e=r;for(var n=0;n<8;n++)e=1&e?3988292384^e>>>1:e>>>1;t[r]=e}return t}();t.exports=function(e,t,r,n){var i=o,s=n+r;e^=-1;for(var a=n;a<s;a++)e=e>>>8^i[255&(e^t[a])];return-1^e}},{}],46:[function(e,t,r){"use strict";var h,c=e("../utils/common"),u=e("./trees"),d=e("./adler32"),p=e("./crc32"),n=e("./messages"),l=0,f=4,m=0,_=-2,g=-1,b=4,i=2,v=8,y=9,s=286,a=30,o=19,w=2*s+1,k=15,x=3,S=258,z=S+x+1,C=42,E=113,A=1,I=2,O=3,B=4;function R(e,t){return e.msg=n[t],t}function T(e){return(e<<1)-(4<e?9:0)}function D(e){for(var t=e.length;0<=--t;)e[t]=0}function F(e){var t=e.state,r=t.pending;r>e.avail_out&&(r=e.avail_out),0!==r&&(c.arraySet(e.output,t.pending_buf,t.pending_out,r,e.next_out),e.next_out+=r,t.pending_out+=r,e.total_out+=r,e.avail_out-=r,t.pending-=r,0===t.pending&&(t.pending_out=0))}function N(e,t){u._tr_flush_block(e,0<=e.block_start?e.block_start:-1,e.strstart-e.block_start,t),e.block_start=e.strstart,F(e.strm)}function U(e,t){e.pending_buf[e.pending++]=t}function P(e,t){e.pending_buf[e.pending++]=t>>>8&255,e.pending_buf[e.pending++]=255&t}function L(e,t){var r,n,i=e.max_chain_length,s=e.strstart,a=e.prev_length,o=e.nice_match,h=e.strstart>e.w_size-z?e.strstart-(e.w_size-z):0,u=e.window,l=e.w_mask,f=e.prev,c=e.strstart+S,d=u[s+a-1],p=u[s+a];e.prev_length>=e.good_match&&(i>>=2),o>e.lookahead&&(o=e.lookahead);do{if(u[(r=t)+a]===p&&u[r+a-1]===d&&u[r]===u[s]&&u[++r]===u[s+1]){s+=2,r++;do{}while(u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&u[++s]===u[++r]&&s<c);if(n=S-(c-s),s=c-S,a<n){if(e.match_start=t,o<=(a=n))break;d=u[s+a-1],p=u[s+a]}}}while((t=f[t&l])>h&&0!=--i);return a<=e.lookahead?a:e.lookahead}function j(e){var t,r,n,i,s,a,o,h,u,l,f=e.w_size;do{if(i=e.window_size-e.lookahead-e.strstart,e.strstart>=f+(f-z)){for(c.arraySet(e.window,e.window,f,f,0),e.match_start-=f,e.strstart-=f,e.block_start-=f,t=r=e.hash_size;n=e.head[--t],e.head[t]=f<=n?n-f:0,--r;);for(t=r=f;n=e.prev[--t],e.prev[t]=f<=n?n-f:0,--r;);i+=f}if(0===e.strm.avail_in)break;if(a=e.strm,o=e.window,h=e.strstart+e.lookahead,u=i,l=void 0,l=a.avail_in,u<l&&(l=u),r=0===l?0:(a.avail_in-=l,c.arraySet(o,a.input,a.next_in,l,h),1===a.state.wrap?a.adler=d(a.adler,o,l,h):2===a.state.wrap&&(a.adler=p(a.adler,o,l,h)),a.next_in+=l,a.total_in+=l,l),e.lookahead+=r,e.lookahead+e.insert>=x)for(s=e.strstart-e.insert,e.ins_h=e.window[s],e.ins_h=(e.ins_h<<e.hash_shift^e.window[s+1])&e.hash_mask;e.insert&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[s+x-1])&e.hash_mask,e.prev[s&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=s,s++,e.insert--,!(e.lookahead+e.insert<x)););}while(e.lookahead<z&&0!==e.strm.avail_in)}function Z(e,t){for(var r,n;;){if(e.lookahead<z){if(j(e),e.lookahead<z&&t===l)return A;if(0===e.lookahead)break}if(r=0,e.lookahead>=x&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart),0!==r&&e.strstart-r<=e.w_size-z&&(e.match_length=L(e,r)),e.match_length>=x)if(n=u._tr_tally(e,e.strstart-e.match_start,e.match_length-x),e.lookahead-=e.match_length,e.match_length<=e.max_lazy_match&&e.lookahead>=x){for(e.match_length--;e.strstart++,e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart,0!=--e.match_length;);e.strstart++}else e.strstart+=e.match_length,e.match_length=0,e.ins_h=e.window[e.strstart],e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+1])&e.hash_mask;else n=u._tr_tally(e,0,e.window[e.strstart]),e.lookahead--,e.strstart++;if(n&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=e.strstart<x-1?e.strstart:x-1,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}function W(e,t){for(var r,n,i;;){if(e.lookahead<z){if(j(e),e.lookahead<z&&t===l)return A;if(0===e.lookahead)break}if(r=0,e.lookahead>=x&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart),e.prev_length=e.match_length,e.prev_match=e.match_start,e.match_length=x-1,0!==r&&e.prev_length<e.max_lazy_match&&e.strstart-r<=e.w_size-z&&(e.match_length=L(e,r),e.match_length<=5&&(1===e.strategy||e.match_length===x&&4096<e.strstart-e.match_start)&&(e.match_length=x-1)),e.prev_length>=x&&e.match_length<=e.prev_length){for(i=e.strstart+e.lookahead-x,n=u._tr_tally(e,e.strstart-1-e.prev_match,e.prev_length-x),e.lookahead-=e.prev_length-1,e.prev_length-=2;++e.strstart<=i&&(e.ins_h=(e.ins_h<<e.hash_shift^e.window[e.strstart+x-1])&e.hash_mask,r=e.prev[e.strstart&e.w_mask]=e.head[e.ins_h],e.head[e.ins_h]=e.strstart),0!=--e.prev_length;);if(e.match_available=0,e.match_length=x-1,e.strstart++,n&&(N(e,!1),0===e.strm.avail_out))return A}else if(e.match_available){if((n=u._tr_tally(e,0,e.window[e.strstart-1]))&&N(e,!1),e.strstart++,e.lookahead--,0===e.strm.avail_out)return A}else e.match_available=1,e.strstart++,e.lookahead--}return e.match_available&&(n=u._tr_tally(e,0,e.window[e.strstart-1]),e.match_available=0),e.insert=e.strstart<x-1?e.strstart:x-1,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}function M(e,t,r,n,i){this.good_length=e,this.max_lazy=t,this.nice_length=r,this.max_chain=n,this.func=i}function H(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=v,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new c.Buf16(2*w),this.dyn_dtree=new c.Buf16(2*(2*a+1)),this.bl_tree=new c.Buf16(2*(2*o+1)),D(this.dyn_ltree),D(this.dyn_dtree),D(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new c.Buf16(k+1),this.heap=new c.Buf16(2*s+1),D(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new c.Buf16(2*s+1),D(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function G(e){var t;return e&&e.state?(e.total_in=e.total_out=0,e.data_type=i,(t=e.state).pending=0,t.pending_out=0,t.wrap<0&&(t.wrap=-t.wrap),t.status=t.wrap?C:E,e.adler=2===t.wrap?0:1,t.last_flush=l,u._tr_init(t),m):R(e,_)}function K(e){var t=G(e);return t===m&&function(e){e.window_size=2*e.w_size,D(e.head),e.max_lazy_match=h[e.level].max_lazy,e.good_match=h[e.level].good_length,e.nice_match=h[e.level].nice_length,e.max_chain_length=h[e.level].max_chain,e.strstart=0,e.block_start=0,e.lookahead=0,e.insert=0,e.match_length=e.prev_length=x-1,e.match_available=0,e.ins_h=0}(e.state),t}function Y(e,t,r,n,i,s){if(!e)return _;var a=1;if(t===g&&(t=6),n<0?(a=0,n=-n):15<n&&(a=2,n-=16),i<1||y<i||r!==v||n<8||15<n||t<0||9<t||s<0||b<s)return R(e,_);8===n&&(n=9);var o=new H;return(e.state=o).strm=e,o.wrap=a,o.gzhead=null,o.w_bits=n,o.w_size=1<<o.w_bits,o.w_mask=o.w_size-1,o.hash_bits=i+7,o.hash_size=1<<o.hash_bits,o.hash_mask=o.hash_size-1,o.hash_shift=~~((o.hash_bits+x-1)/x),o.window=new c.Buf8(2*o.w_size),o.head=new c.Buf16(o.hash_size),o.prev=new c.Buf16(o.w_size),o.lit_bufsize=1<<i+6,o.pending_buf_size=4*o.lit_bufsize,o.pending_buf=new c.Buf8(o.pending_buf_size),o.d_buf=1*o.lit_bufsize,o.l_buf=3*o.lit_bufsize,o.level=t,o.strategy=s,o.method=r,K(e)}h=[new M(0,0,0,0,function(e,t){var r=65535;for(r>e.pending_buf_size-5&&(r=e.pending_buf_size-5);;){if(e.lookahead<=1){if(j(e),0===e.lookahead&&t===l)return A;if(0===e.lookahead)break}e.strstart+=e.lookahead,e.lookahead=0;var n=e.block_start+r;if((0===e.strstart||e.strstart>=n)&&(e.lookahead=e.strstart-n,e.strstart=n,N(e,!1),0===e.strm.avail_out))return A;if(e.strstart-e.block_start>=e.w_size-z&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=0,t===f?(N(e,!0),0===e.strm.avail_out?O:B):(e.strstart>e.block_start&&(N(e,!1),e.strm.avail_out),A)}),new M(4,4,8,4,Z),new M(4,5,16,8,Z),new M(4,6,32,32,Z),new M(4,4,16,16,W),new M(8,16,32,32,W),new M(8,16,128,128,W),new M(8,32,128,256,W),new M(32,128,258,1024,W),new M(32,258,258,4096,W)],r.deflateInit=function(e,t){return Y(e,t,v,15,8,0)},r.deflateInit2=Y,r.deflateReset=K,r.deflateResetKeep=G,r.deflateSetHeader=function(e,t){return e&&e.state?2!==e.state.wrap?_:(e.state.gzhead=t,m):_},r.deflate=function(e,t){var r,n,i,s;if(!e||!e.state||5<t||t<0)return e?R(e,_):_;if(n=e.state,!e.output||!e.input&&0!==e.avail_in||666===n.status&&t!==f)return R(e,0===e.avail_out?-5:_);if(n.strm=e,r=n.last_flush,n.last_flush=t,n.status===C)if(2===n.wrap)e.adler=0,U(n,31),U(n,139),U(n,8),n.gzhead?(U(n,(n.gzhead.text?1:0)+(n.gzhead.hcrc?2:0)+(n.gzhead.extra?4:0)+(n.gzhead.name?8:0)+(n.gzhead.comment?16:0)),U(n,255&n.gzhead.time),U(n,n.gzhead.time>>8&255),U(n,n.gzhead.time>>16&255),U(n,n.gzhead.time>>24&255),U(n,9===n.level?2:2<=n.strategy||n.level<2?4:0),U(n,255&n.gzhead.os),n.gzhead.extra&&n.gzhead.extra.length&&(U(n,255&n.gzhead.extra.length),U(n,n.gzhead.extra.length>>8&255)),n.gzhead.hcrc&&(e.adler=p(e.adler,n.pending_buf,n.pending,0)),n.gzindex=0,n.status=69):(U(n,0),U(n,0),U(n,0),U(n,0),U(n,0),U(n,9===n.level?2:2<=n.strategy||n.level<2?4:0),U(n,3),n.status=E);else{var a=v+(n.w_bits-8<<4)<<8;a|=(2<=n.strategy||n.level<2?0:n.level<6?1:6===n.level?2:3)<<6,0!==n.strstart&&(a|=32),a+=31-a%31,n.status=E,P(n,a),0!==n.strstart&&(P(n,e.adler>>>16),P(n,65535&e.adler)),e.adler=1}if(69===n.status)if(n.gzhead.extra){for(i=n.pending;n.gzindex<(65535&n.gzhead.extra.length)&&(n.pending!==n.pending_buf_size||(n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),F(e),i=n.pending,n.pending!==n.pending_buf_size));)U(n,255&n.gzhead.extra[n.gzindex]),n.gzindex++;n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),n.gzindex===n.gzhead.extra.length&&(n.gzindex=0,n.status=73)}else n.status=73;if(73===n.status)if(n.gzhead.name){i=n.pending;do{if(n.pending===n.pending_buf_size&&(n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),F(e),i=n.pending,n.pending===n.pending_buf_size)){s=1;break}s=n.gzindex<n.gzhead.name.length?255&n.gzhead.name.charCodeAt(n.gzindex++):0,U(n,s)}while(0!==s);n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),0===s&&(n.gzindex=0,n.status=91)}else n.status=91;if(91===n.status)if(n.gzhead.comment){i=n.pending;do{if(n.pending===n.pending_buf_size&&(n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),F(e),i=n.pending,n.pending===n.pending_buf_size)){s=1;break}s=n.gzindex<n.gzhead.comment.length?255&n.gzhead.comment.charCodeAt(n.gzindex++):0,U(n,s)}while(0!==s);n.gzhead.hcrc&&n.pending>i&&(e.adler=p(e.adler,n.pending_buf,n.pending-i,i)),0===s&&(n.status=103)}else n.status=103;if(103===n.status&&(n.gzhead.hcrc?(n.pending+2>n.pending_buf_size&&F(e),n.pending+2<=n.pending_buf_size&&(U(n,255&e.adler),U(n,e.adler>>8&255),e.adler=0,n.status=E)):n.status=E),0!==n.pending){if(F(e),0===e.avail_out)return n.last_flush=-1,m}else if(0===e.avail_in&&T(t)<=T(r)&&t!==f)return R(e,-5);if(666===n.status&&0!==e.avail_in)return R(e,-5);if(0!==e.avail_in||0!==n.lookahead||t!==l&&666!==n.status){var o=2===n.strategy?function(e,t){for(var r;;){if(0===e.lookahead&&(j(e),0===e.lookahead)){if(t===l)return A;break}if(e.match_length=0,r=u._tr_tally(e,0,e.window[e.strstart]),e.lookahead--,e.strstart++,r&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=0,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}(n,t):3===n.strategy?function(e,t){for(var r,n,i,s,a=e.window;;){if(e.lookahead<=S){if(j(e),e.lookahead<=S&&t===l)return A;if(0===e.lookahead)break}if(e.match_length=0,e.lookahead>=x&&0<e.strstart&&(n=a[i=e.strstart-1])===a[++i]&&n===a[++i]&&n===a[++i]){s=e.strstart+S;do{}while(n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&n===a[++i]&&i<s);e.match_length=S-(s-i),e.match_length>e.lookahead&&(e.match_length=e.lookahead)}if(e.match_length>=x?(r=u._tr_tally(e,1,e.match_length-x),e.lookahead-=e.match_length,e.strstart+=e.match_length,e.match_length=0):(r=u._tr_tally(e,0,e.window[e.strstart]),e.lookahead--,e.strstart++),r&&(N(e,!1),0===e.strm.avail_out))return A}return e.insert=0,t===f?(N(e,!0),0===e.strm.avail_out?O:B):e.last_lit&&(N(e,!1),0===e.strm.avail_out)?A:I}(n,t):h[n.level].func(n,t);if(o!==O&&o!==B||(n.status=666),o===A||o===O)return 0===e.avail_out&&(n.last_flush=-1),m;if(o===I&&(1===t?u._tr_align(n):5!==t&&(u._tr_stored_block(n,0,0,!1),3===t&&(D(n.head),0===n.lookahead&&(n.strstart=0,n.block_start=0,n.insert=0))),F(e),0===e.avail_out))return n.last_flush=-1,m}return t!==f?m:n.wrap<=0?1:(2===n.wrap?(U(n,255&e.adler),U(n,e.adler>>8&255),U(n,e.adler>>16&255),U(n,e.adler>>24&255),U(n,255&e.total_in),U(n,e.total_in>>8&255),U(n,e.total_in>>16&255),U(n,e.total_in>>24&255)):(P(n,e.adler>>>16),P(n,65535&e.adler)),F(e),0<n.wrap&&(n.wrap=-n.wrap),0!==n.pending?m:1)},r.deflateEnd=function(e){var t;return e&&e.state?(t=e.state.status)!==C&&69!==t&&73!==t&&91!==t&&103!==t&&t!==E&&666!==t?R(e,_):(e.state=null,t===E?R(e,-3):m):_},r.deflateSetDictionary=function(e,t){var r,n,i,s,a,o,h,u,l=t.length;if(!e||!e.state)return _;if(2===(s=(r=e.state).wrap)||1===s&&r.status!==C||r.lookahead)return _;for(1===s&&(e.adler=d(e.adler,t,l,0)),r.wrap=0,l>=r.w_size&&(0===s&&(D(r.head),r.strstart=0,r.block_start=0,r.insert=0),u=new c.Buf8(r.w_size),c.arraySet(u,t,l-r.w_size,r.w_size,0),t=u,l=r.w_size),a=e.avail_in,o=e.next_in,h=e.input,e.avail_in=l,e.next_in=0,e.input=t,j(r);r.lookahead>=x;){for(n=r.strstart,i=r.lookahead-(x-1);r.ins_h=(r.ins_h<<r.hash_shift^r.window[n+x-1])&r.hash_mask,r.prev[n&r.w_mask]=r.head[r.ins_h],r.head[r.ins_h]=n,n++,--i;);r.strstart=n,r.lookahead=x-1,j(r)}return r.strstart+=r.lookahead,r.block_start=r.strstart,r.insert=r.lookahead,r.lookahead=0,r.match_length=r.prev_length=x-1,r.match_available=0,e.next_in=o,e.input=h,e.avail_in=a,r.wrap=s,m},r.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./messages":51,"./trees":52}],47:[function(e,t,r){"use strict";t.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],48:[function(e,t,r){"use strict";t.exports=function(e,t){var r,n,i,s,a,o,h,u,l,f,c,d,p,m,_,g,b,v,y,w,k,x,S,z,C;r=e.state,n=e.next_in,z=e.input,i=n+(e.avail_in-5),s=e.next_out,C=e.output,a=s-(t-e.avail_out),o=s+(e.avail_out-257),h=r.dmax,u=r.wsize,l=r.whave,f=r.wnext,c=r.window,d=r.hold,p=r.bits,m=r.lencode,_=r.distcode,g=(1<<r.lenbits)-1,b=(1<<r.distbits)-1;e:do{p<15&&(d+=z[n++]<<p,p+=8,d+=z[n++]<<p,p+=8),v=m[d&g];t:for(;;){if(d>>>=y=v>>>24,p-=y,0===(y=v>>>16&255))C[s++]=65535&v;else{if(!(16&y)){if(0==(64&y)){v=m[(65535&v)+(d&(1<<y)-1)];continue t}if(32&y){r.mode=12;break e}e.msg="invalid literal/length code",r.mode=30;break e}w=65535&v,(y&=15)&&(p<y&&(d+=z[n++]<<p,p+=8),w+=d&(1<<y)-1,d>>>=y,p-=y),p<15&&(d+=z[n++]<<p,p+=8,d+=z[n++]<<p,p+=8),v=_[d&b];r:for(;;){if(d>>>=y=v>>>24,p-=y,!(16&(y=v>>>16&255))){if(0==(64&y)){v=_[(65535&v)+(d&(1<<y)-1)];continue r}e.msg="invalid distance code",r.mode=30;break e}if(k=65535&v,p<(y&=15)&&(d+=z[n++]<<p,(p+=8)<y&&(d+=z[n++]<<p,p+=8)),h<(k+=d&(1<<y)-1)){e.msg="invalid distance too far back",r.mode=30;break e}if(d>>>=y,p-=y,(y=s-a)<k){if(l<(y=k-y)&&r.sane){e.msg="invalid distance too far back",r.mode=30;break e}if(S=c,(x=0)===f){if(x+=u-y,y<w){for(w-=y;C[s++]=c[x++],--y;);x=s-k,S=C}}else if(f<y){if(x+=u+f-y,(y-=f)<w){for(w-=y;C[s++]=c[x++],--y;);if(x=0,f<w){for(w-=y=f;C[s++]=c[x++],--y;);x=s-k,S=C}}}else if(x+=f-y,y<w){for(w-=y;C[s++]=c[x++],--y;);x=s-k,S=C}for(;2<w;)C[s++]=S[x++],C[s++]=S[x++],C[s++]=S[x++],w-=3;w&&(C[s++]=S[x++],1<w&&(C[s++]=S[x++]))}else{for(x=s-k;C[s++]=C[x++],C[s++]=C[x++],C[s++]=C[x++],2<(w-=3););w&&(C[s++]=C[x++],1<w&&(C[s++]=C[x++]))}break}}break}}while(n<i&&s<o);n-=w=p>>3,d&=(1<<(p-=w<<3))-1,e.next_in=n,e.next_out=s,e.avail_in=n<i?i-n+5:5-(n-i),e.avail_out=s<o?o-s+257:257-(s-o),r.hold=d,r.bits=p}},{}],49:[function(e,t,r){"use strict";var I=e("../utils/common"),O=e("./adler32"),B=e("./crc32"),R=e("./inffast"),T=e("./inftrees"),D=1,F=2,N=0,U=-2,P=1,n=852,i=592;function L(e){return(e>>>24&255)+(e>>>8&65280)+((65280&e)<<8)+((255&e)<<24)}function s(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new I.Buf16(320),this.work=new I.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function a(e){var t;return e&&e.state?(t=e.state,e.total_in=e.total_out=t.total=0,e.msg="",t.wrap&&(e.adler=1&t.wrap),t.mode=P,t.last=0,t.havedict=0,t.dmax=32768,t.head=null,t.hold=0,t.bits=0,t.lencode=t.lendyn=new I.Buf32(n),t.distcode=t.distdyn=new I.Buf32(i),t.sane=1,t.back=-1,N):U}function o(e){var t;return e&&e.state?((t=e.state).wsize=0,t.whave=0,t.wnext=0,a(e)):U}function h(e,t){var r,n;return e&&e.state?(n=e.state,t<0?(r=0,t=-t):(r=1+(t>>4),t<48&&(t&=15)),t&&(t<8||15<t)?U:(null!==n.window&&n.wbits!==t&&(n.window=null),n.wrap=r,n.wbits=t,o(e))):U}function u(e,t){var r,n;return e?(n=new s,(e.state=n).window=null,(r=h(e,t))!==N&&(e.state=null),r):U}var l,f,c=!0;function j(e){if(c){var t;for(l=new I.Buf32(512),f=new I.Buf32(32),t=0;t<144;)e.lens[t++]=8;for(;t<256;)e.lens[t++]=9;for(;t<280;)e.lens[t++]=7;for(;t<288;)e.lens[t++]=8;for(T(D,e.lens,0,288,l,0,e.work,{bits:9}),t=0;t<32;)e.lens[t++]=5;T(F,e.lens,0,32,f,0,e.work,{bits:5}),c=!1}e.lencode=l,e.lenbits=9,e.distcode=f,e.distbits=5}function Z(e,t,r,n){var i,s=e.state;return null===s.window&&(s.wsize=1<<s.wbits,s.wnext=0,s.whave=0,s.window=new I.Buf8(s.wsize)),n>=s.wsize?(I.arraySet(s.window,t,r-s.wsize,s.wsize,0),s.wnext=0,s.whave=s.wsize):(n<(i=s.wsize-s.wnext)&&(i=n),I.arraySet(s.window,t,r-n,i,s.wnext),(n-=i)?(I.arraySet(s.window,t,r-n,n,0),s.wnext=n,s.whave=s.wsize):(s.wnext+=i,s.wnext===s.wsize&&(s.wnext=0),s.whave<s.wsize&&(s.whave+=i))),0}r.inflateReset=o,r.inflateReset2=h,r.inflateResetKeep=a,r.inflateInit=function(e){return u(e,15)},r.inflateInit2=u,r.inflate=function(e,t){var r,n,i,s,a,o,h,u,l,f,c,d,p,m,_,g,b,v,y,w,k,x,S,z,C=0,E=new I.Buf8(4),A=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!e||!e.state||!e.output||!e.input&&0!==e.avail_in)return U;12===(r=e.state).mode&&(r.mode=13),a=e.next_out,i=e.output,h=e.avail_out,s=e.next_in,n=e.input,o=e.avail_in,u=r.hold,l=r.bits,f=o,c=h,x=N;e:for(;;)switch(r.mode){case P:if(0===r.wrap){r.mode=13;break}for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(2&r.wrap&&35615===u){E[r.check=0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0),l=u=0,r.mode=2;break}if(r.flags=0,r.head&&(r.head.done=!1),!(1&r.wrap)||(((255&u)<<8)+(u>>8))%31){e.msg="incorrect header check",r.mode=30;break}if(8!=(15&u)){e.msg="unknown compression method",r.mode=30;break}if(l-=4,k=8+(15&(u>>>=4)),0===r.wbits)r.wbits=k;else if(k>r.wbits){e.msg="invalid window size",r.mode=30;break}r.dmax=1<<k,e.adler=r.check=1,r.mode=512&u?10:12,l=u=0;break;case 2:for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(r.flags=u,8!=(255&r.flags)){e.msg="unknown compression method",r.mode=30;break}if(57344&r.flags){e.msg="unknown header flags set",r.mode=30;break}r.head&&(r.head.text=u>>8&1),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0)),l=u=0,r.mode=3;case 3:for(;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.head&&(r.head.time=u),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,E[2]=u>>>16&255,E[3]=u>>>24&255,r.check=B(r.check,E,4,0)),l=u=0,r.mode=4;case 4:for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.head&&(r.head.xflags=255&u,r.head.os=u>>8),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0)),l=u=0,r.mode=5;case 5:if(1024&r.flags){for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.length=u,r.head&&(r.head.extra_len=u),512&r.flags&&(E[0]=255&u,E[1]=u>>>8&255,r.check=B(r.check,E,2,0)),l=u=0}else r.head&&(r.head.extra=null);r.mode=6;case 6:if(1024&r.flags&&(o<(d=r.length)&&(d=o),d&&(r.head&&(k=r.head.extra_len-r.length,r.head.extra||(r.head.extra=new Array(r.head.extra_len)),I.arraySet(r.head.extra,n,s,d,k)),512&r.flags&&(r.check=B(r.check,n,d,s)),o-=d,s+=d,r.length-=d),r.length))break e;r.length=0,r.mode=7;case 7:if(2048&r.flags){if(0===o)break e;for(d=0;k=n[s+d++],r.head&&k&&r.length<65536&&(r.head.name+=String.fromCharCode(k)),k&&d<o;);if(512&r.flags&&(r.check=B(r.check,n,d,s)),o-=d,s+=d,k)break e}else r.head&&(r.head.name=null);r.length=0,r.mode=8;case 8:if(4096&r.flags){if(0===o)break e;for(d=0;k=n[s+d++],r.head&&k&&r.length<65536&&(r.head.comment+=String.fromCharCode(k)),k&&d<o;);if(512&r.flags&&(r.check=B(r.check,n,d,s)),o-=d,s+=d,k)break e}else r.head&&(r.head.comment=null);r.mode=9;case 9:if(512&r.flags){for(;l<16;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(u!==(65535&r.check)){e.msg="header crc mismatch",r.mode=30;break}l=u=0}r.head&&(r.head.hcrc=r.flags>>9&1,r.head.done=!0),e.adler=r.check=0,r.mode=12;break;case 10:for(;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}e.adler=r.check=L(u),l=u=0,r.mode=11;case 11:if(0===r.havedict)return e.next_out=a,e.avail_out=h,e.next_in=s,e.avail_in=o,r.hold=u,r.bits=l,2;e.adler=r.check=1,r.mode=12;case 12:if(5===t||6===t)break e;case 13:if(r.last){u>>>=7&l,l-=7&l,r.mode=27;break}for(;l<3;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}switch(r.last=1&u,l-=1,3&(u>>>=1)){case 0:r.mode=14;break;case 1:if(j(r),r.mode=20,6!==t)break;u>>>=2,l-=2;break e;case 2:r.mode=17;break;case 3:e.msg="invalid block type",r.mode=30}u>>>=2,l-=2;break;case 14:for(u>>>=7&l,l-=7&l;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if((65535&u)!=(u>>>16^65535)){e.msg="invalid stored block lengths",r.mode=30;break}if(r.length=65535&u,l=u=0,r.mode=15,6===t)break e;case 15:r.mode=16;case 16:if(d=r.length){if(o<d&&(d=o),h<d&&(d=h),0===d)break e;I.arraySet(i,n,s,d,a),o-=d,s+=d,h-=d,a+=d,r.length-=d;break}r.mode=12;break;case 17:for(;l<14;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(r.nlen=257+(31&u),u>>>=5,l-=5,r.ndist=1+(31&u),u>>>=5,l-=5,r.ncode=4+(15&u),u>>>=4,l-=4,286<r.nlen||30<r.ndist){e.msg="too many length or distance symbols",r.mode=30;break}r.have=0,r.mode=18;case 18:for(;r.have<r.ncode;){for(;l<3;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.lens[A[r.have++]]=7&u,u>>>=3,l-=3}for(;r.have<19;)r.lens[A[r.have++]]=0;if(r.lencode=r.lendyn,r.lenbits=7,S={bits:r.lenbits},x=T(0,r.lens,0,19,r.lencode,0,r.work,S),r.lenbits=S.bits,x){e.msg="invalid code lengths set",r.mode=30;break}r.have=0,r.mode=19;case 19:for(;r.have<r.nlen+r.ndist;){for(;g=(C=r.lencode[u&(1<<r.lenbits)-1])>>>16&255,b=65535&C,!((_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(b<16)u>>>=_,l-=_,r.lens[r.have++]=b;else{if(16===b){for(z=_+2;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(u>>>=_,l-=_,0===r.have){e.msg="invalid bit length repeat",r.mode=30;break}k=r.lens[r.have-1],d=3+(3&u),u>>>=2,l-=2}else if(17===b){for(z=_+3;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}l-=_,k=0,d=3+(7&(u>>>=_)),u>>>=3,l-=3}else{for(z=_+7;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}l-=_,k=0,d=11+(127&(u>>>=_)),u>>>=7,l-=7}if(r.have+d>r.nlen+r.ndist){e.msg="invalid bit length repeat",r.mode=30;break}for(;d--;)r.lens[r.have++]=k}}if(30===r.mode)break;if(0===r.lens[256]){e.msg="invalid code -- missing end-of-block",r.mode=30;break}if(r.lenbits=9,S={bits:r.lenbits},x=T(D,r.lens,0,r.nlen,r.lencode,0,r.work,S),r.lenbits=S.bits,x){e.msg="invalid literal/lengths set",r.mode=30;break}if(r.distbits=6,r.distcode=r.distdyn,S={bits:r.distbits},x=T(F,r.lens,r.nlen,r.ndist,r.distcode,0,r.work,S),r.distbits=S.bits,x){e.msg="invalid distances set",r.mode=30;break}if(r.mode=20,6===t)break e;case 20:r.mode=21;case 21:if(6<=o&&258<=h){e.next_out=a,e.avail_out=h,e.next_in=s,e.avail_in=o,r.hold=u,r.bits=l,R(e,c),a=e.next_out,i=e.output,h=e.avail_out,s=e.next_in,n=e.input,o=e.avail_in,u=r.hold,l=r.bits,12===r.mode&&(r.back=-1);break}for(r.back=0;g=(C=r.lencode[u&(1<<r.lenbits)-1])>>>16&255,b=65535&C,!((_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(g&&0==(240&g)){for(v=_,y=g,w=b;g=(C=r.lencode[w+((u&(1<<v+y)-1)>>v)])>>>16&255,b=65535&C,!(v+(_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}u>>>=v,l-=v,r.back+=v}if(u>>>=_,l-=_,r.back+=_,r.length=b,0===g){r.mode=26;break}if(32&g){r.back=-1,r.mode=12;break}if(64&g){e.msg="invalid literal/length code",r.mode=30;break}r.extra=15&g,r.mode=22;case 22:if(r.extra){for(z=r.extra;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.length+=u&(1<<r.extra)-1,u>>>=r.extra,l-=r.extra,r.back+=r.extra}r.was=r.length,r.mode=23;case 23:for(;g=(C=r.distcode[u&(1<<r.distbits)-1])>>>16&255,b=65535&C,!((_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(0==(240&g)){for(v=_,y=g,w=b;g=(C=r.distcode[w+((u&(1<<v+y)-1)>>v)])>>>16&255,b=65535&C,!(v+(_=C>>>24)<=l);){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}u>>>=v,l-=v,r.back+=v}if(u>>>=_,l-=_,r.back+=_,64&g){e.msg="invalid distance code",r.mode=30;break}r.offset=b,r.extra=15&g,r.mode=24;case 24:if(r.extra){for(z=r.extra;l<z;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}r.offset+=u&(1<<r.extra)-1,u>>>=r.extra,l-=r.extra,r.back+=r.extra}if(r.offset>r.dmax){e.msg="invalid distance too far back",r.mode=30;break}r.mode=25;case 25:if(0===h)break e;if(d=c-h,r.offset>d){if((d=r.offset-d)>r.whave&&r.sane){e.msg="invalid distance too far back",r.mode=30;break}p=d>r.wnext?(d-=r.wnext,r.wsize-d):r.wnext-d,d>r.length&&(d=r.length),m=r.window}else m=i,p=a-r.offset,d=r.length;for(h<d&&(d=h),h-=d,r.length-=d;i[a++]=m[p++],--d;);0===r.length&&(r.mode=21);break;case 26:if(0===h)break e;i[a++]=r.length,h--,r.mode=21;break;case 27:if(r.wrap){for(;l<32;){if(0===o)break e;o--,u|=n[s++]<<l,l+=8}if(c-=h,e.total_out+=c,r.total+=c,c&&(e.adler=r.check=r.flags?B(r.check,i,c,a-c):O(r.check,i,c,a-c)),c=h,(r.flags?u:L(u))!==r.check){e.msg="incorrect data check",r.mode=30;break}l=u=0}r.mode=28;case 28:if(r.wrap&&r.flags){for(;l<32;){if(0===o)break e;o--,u+=n[s++]<<l,l+=8}if(u!==(4294967295&r.total)){e.msg="incorrect length check",r.mode=30;break}l=u=0}r.mode=29;case 29:x=1;break e;case 30:x=-3;break e;case 31:return-4;case 32:default:return U}return e.next_out=a,e.avail_out=h,e.next_in=s,e.avail_in=o,r.hold=u,r.bits=l,(r.wsize||c!==e.avail_out&&r.mode<30&&(r.mode<27||4!==t))&&Z(e,e.output,e.next_out,c-e.avail_out)?(r.mode=31,-4):(f-=e.avail_in,c-=e.avail_out,e.total_in+=f,e.total_out+=c,r.total+=c,r.wrap&&c&&(e.adler=r.check=r.flags?B(r.check,i,c,e.next_out-c):O(r.check,i,c,e.next_out-c)),e.data_type=r.bits+(r.last?64:0)+(12===r.mode?128:0)+(20===r.mode||15===r.mode?256:0),(0==f&&0===c||4===t)&&x===N&&(x=-5),x)},r.inflateEnd=function(e){if(!e||!e.state)return U;var t=e.state;return t.window&&(t.window=null),e.state=null,N},r.inflateGetHeader=function(e,t){var r;return e&&e.state?0==(2&(r=e.state).wrap)?U:((r.head=t).done=!1,N):U},r.inflateSetDictionary=function(e,t){var r,n=t.length;return e&&e.state?0!==(r=e.state).wrap&&11!==r.mode?U:11===r.mode&&O(1,t,n,0)!==r.check?-3:Z(e,t,n,n)?(r.mode=31,-4):(r.havedict=1,N):U},r.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./inffast":48,"./inftrees":50}],50:[function(e,t,r){"use strict";var D=e("../utils/common"),F=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],N=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],U=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],P=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];t.exports=function(e,t,r,n,i,s,a,o){var h,u,l,f,c,d,p,m,_,g=o.bits,b=0,v=0,y=0,w=0,k=0,x=0,S=0,z=0,C=0,E=0,A=null,I=0,O=new D.Buf16(16),B=new D.Buf16(16),R=null,T=0;for(b=0;b<=15;b++)O[b]=0;for(v=0;v<n;v++)O[t[r+v]]++;for(k=g,w=15;1<=w&&0===O[w];w--);if(w<k&&(k=w),0===w)return i[s++]=20971520,i[s++]=20971520,o.bits=1,0;for(y=1;y<w&&0===O[y];y++);for(k<y&&(k=y),b=z=1;b<=15;b++)if(z<<=1,(z-=O[b])<0)return-1;if(0<z&&(0===e||1!==w))return-1;for(B[1]=0,b=1;b<15;b++)B[b+1]=B[b]+O[b];for(v=0;v<n;v++)0!==t[r+v]&&(a[B[t[r+v]]++]=v);if(d=0===e?(A=R=a,19):1===e?(A=F,I-=257,R=N,T-=257,256):(A=U,R=P,-1),b=y,c=s,S=v=E=0,l=-1,f=(C=1<<(x=k))-1,1===e&&852<C||2===e&&592<C)return 1;for(;;){for(p=b-S,_=a[v]<d?(m=0,a[v]):a[v]>d?(m=R[T+a[v]],A[I+a[v]]):(m=96,0),h=1<<b-S,y=u=1<<x;i[c+(E>>S)+(u-=h)]=p<<24|m<<16|_|0,0!==u;);for(h=1<<b-1;E&h;)h>>=1;if(0!==h?(E&=h-1,E+=h):E=0,v++,0==--O[b]){if(b===w)break;b=t[r+a[v]]}if(k<b&&(E&f)!==l){for(0===S&&(S=k),c+=y,z=1<<(x=b-S);x+S<w&&!((z-=O[x+S])<=0);)x++,z<<=1;if(C+=1<<x,1===e&&852<C||2===e&&592<C)return 1;i[l=E&f]=k<<24|x<<16|c-s|0}}return 0!==E&&(i[c+E]=b-S<<24|64<<16|0),o.bits=k,0}},{"../utils/common":41}],51:[function(e,t,r){"use strict";t.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],52:[function(e,t,r){"use strict";var i=e("../utils/common"),o=0,h=1;function n(e){for(var t=e.length;0<=--t;)e[t]=0}var s=0,a=29,u=256,l=u+1+a,f=30,c=19,_=2*l+1,g=15,d=16,p=7,m=256,b=16,v=17,y=18,w=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],k=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],x=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],S=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],z=new Array(2*(l+2));n(z);var C=new Array(2*f);n(C);var E=new Array(512);n(E);var A=new Array(256);n(A);var I=new Array(a);n(I);var O,B,R,T=new Array(f);function D(e,t,r,n,i){this.static_tree=e,this.extra_bits=t,this.extra_base=r,this.elems=n,this.max_length=i,this.has_stree=e&&e.length}function F(e,t){this.dyn_tree=e,this.max_code=0,this.stat_desc=t}function N(e){return e<256?E[e]:E[256+(e>>>7)]}function U(e,t){e.pending_buf[e.pending++]=255&t,e.pending_buf[e.pending++]=t>>>8&255}function P(e,t,r){e.bi_valid>d-r?(e.bi_buf|=t<<e.bi_valid&65535,U(e,e.bi_buf),e.bi_buf=t>>d-e.bi_valid,e.bi_valid+=r-d):(e.bi_buf|=t<<e.bi_valid&65535,e.bi_valid+=r)}function L(e,t,r){P(e,r[2*t],r[2*t+1])}function j(e,t){for(var r=0;r|=1&e,e>>>=1,r<<=1,0<--t;);return r>>>1}function Z(e,t,r){var n,i,s=new Array(g+1),a=0;for(n=1;n<=g;n++)s[n]=a=a+r[n-1]<<1;for(i=0;i<=t;i++){var o=e[2*i+1];0!==o&&(e[2*i]=j(s[o]++,o))}}function W(e){var t;for(t=0;t<l;t++)e.dyn_ltree[2*t]=0;for(t=0;t<f;t++)e.dyn_dtree[2*t]=0;for(t=0;t<c;t++)e.bl_tree[2*t]=0;e.dyn_ltree[2*m]=1,e.opt_len=e.static_len=0,e.last_lit=e.matches=0}function M(e){8<e.bi_valid?U(e,e.bi_buf):0<e.bi_valid&&(e.pending_buf[e.pending++]=e.bi_buf),e.bi_buf=0,e.bi_valid=0}function H(e,t,r,n){var i=2*t,s=2*r;return e[i]<e[s]||e[i]===e[s]&&n[t]<=n[r]}function G(e,t,r){for(var n=e.heap[r],i=r<<1;i<=e.heap_len&&(i<e.heap_len&&H(t,e.heap[i+1],e.heap[i],e.depth)&&i++,!H(t,n,e.heap[i],e.depth));)e.heap[r]=e.heap[i],r=i,i<<=1;e.heap[r]=n}function K(e,t,r){var n,i,s,a,o=0;if(0!==e.last_lit)for(;n=e.pending_buf[e.d_buf+2*o]<<8|e.pending_buf[e.d_buf+2*o+1],i=e.pending_buf[e.l_buf+o],o++,0===n?L(e,i,t):(L(e,(s=A[i])+u+1,t),0!==(a=w[s])&&P(e,i-=I[s],a),L(e,s=N(--n),r),0!==(a=k[s])&&P(e,n-=T[s],a)),o<e.last_lit;);L(e,m,t)}function Y(e,t){var r,n,i,s=t.dyn_tree,a=t.stat_desc.static_tree,o=t.stat_desc.has_stree,h=t.stat_desc.elems,u=-1;for(e.heap_len=0,e.heap_max=_,r=0;r<h;r++)0!==s[2*r]?(e.heap[++e.heap_len]=u=r,e.depth[r]=0):s[2*r+1]=0;for(;e.heap_len<2;)s[2*(i=e.heap[++e.heap_len]=u<2?++u:0)]=1,e.depth[i]=0,e.opt_len--,o&&(e.static_len-=a[2*i+1]);for(t.max_code=u,r=e.heap_len>>1;1<=r;r--)G(e,s,r);for(i=h;r=e.heap[1],e.heap[1]=e.heap[e.heap_len--],G(e,s,1),n=e.heap[1],e.heap[--e.heap_max]=r,e.heap[--e.heap_max]=n,s[2*i]=s[2*r]+s[2*n],e.depth[i]=(e.depth[r]>=e.depth[n]?e.depth[r]:e.depth[n])+1,s[2*r+1]=s[2*n+1]=i,e.heap[1]=i++,G(e,s,1),2<=e.heap_len;);e.heap[--e.heap_max]=e.heap[1],function(e,t){var r,n,i,s,a,o,h=t.dyn_tree,u=t.max_code,l=t.stat_desc.static_tree,f=t.stat_desc.has_stree,c=t.stat_desc.extra_bits,d=t.stat_desc.extra_base,p=t.stat_desc.max_length,m=0;for(s=0;s<=g;s++)e.bl_count[s]=0;for(h[2*e.heap[e.heap_max]+1]=0,r=e.heap_max+1;r<_;r++)p<(s=h[2*h[2*(n=e.heap[r])+1]+1]+1)&&(s=p,m++),h[2*n+1]=s,u<n||(e.bl_count[s]++,a=0,d<=n&&(a=c[n-d]),o=h[2*n],e.opt_len+=o*(s+a),f&&(e.static_len+=o*(l[2*n+1]+a)));if(0!==m){do{for(s=p-1;0===e.bl_count[s];)s--;e.bl_count[s]--,e.bl_count[s+1]+=2,e.bl_count[p]--,m-=2}while(0<m);for(s=p;0!==s;s--)for(n=e.bl_count[s];0!==n;)u<(i=e.heap[--r])||(h[2*i+1]!==s&&(e.opt_len+=(s-h[2*i+1])*h[2*i],h[2*i+1]=s),n--)}}(e,t),Z(s,u,e.bl_count)}function X(e,t,r){var n,i,s=-1,a=t[1],o=0,h=7,u=4;for(0===a&&(h=138,u=3),t[2*(r+1)+1]=65535,n=0;n<=r;n++)i=a,a=t[2*(n+1)+1],++o<h&&i===a||(o<u?e.bl_tree[2*i]+=o:0!==i?(i!==s&&e.bl_tree[2*i]++,e.bl_tree[2*b]++):o<=10?e.bl_tree[2*v]++:e.bl_tree[2*y]++,s=i,u=(o=0)===a?(h=138,3):i===a?(h=6,3):(h=7,4))}function V(e,t,r){var n,i,s=-1,a=t[1],o=0,h=7,u=4;for(0===a&&(h=138,u=3),n=0;n<=r;n++)if(i=a,a=t[2*(n+1)+1],!(++o<h&&i===a)){if(o<u)for(;L(e,i,e.bl_tree),0!=--o;);else 0!==i?(i!==s&&(L(e,i,e.bl_tree),o--),L(e,b,e.bl_tree),P(e,o-3,2)):o<=10?(L(e,v,e.bl_tree),P(e,o-3,3)):(L(e,y,e.bl_tree),P(e,o-11,7));s=i,u=(o=0)===a?(h=138,3):i===a?(h=6,3):(h=7,4)}}n(T);var q=!1;function J(e,t,r,n){P(e,(s<<1)+(n?1:0),3),function(e,t,r,n){M(e),n&&(U(e,r),U(e,~r)),i.arraySet(e.pending_buf,e.window,t,r,e.pending),e.pending+=r}(e,t,r,!0)}r._tr_init=function(e){q||(function(){var e,t,r,n,i,s=new Array(g+1);for(n=r=0;n<a-1;n++)for(I[n]=r,e=0;e<1<<w[n];e++)A[r++]=n;for(A[r-1]=n,n=i=0;n<16;n++)for(T[n]=i,e=0;e<1<<k[n];e++)E[i++]=n;for(i>>=7;n<f;n++)for(T[n]=i<<7,e=0;e<1<<k[n]-7;e++)E[256+i++]=n;for(t=0;t<=g;t++)s[t]=0;for(e=0;e<=143;)z[2*e+1]=8,e++,s[8]++;for(;e<=255;)z[2*e+1]=9,e++,s[9]++;for(;e<=279;)z[2*e+1]=7,e++,s[7]++;for(;e<=287;)z[2*e+1]=8,e++,s[8]++;for(Z(z,l+1,s),e=0;e<f;e++)C[2*e+1]=5,C[2*e]=j(e,5);O=new D(z,w,u+1,l,g),B=new D(C,k,0,f,g),R=new D(new Array(0),x,0,c,p)}(),q=!0),e.l_desc=new F(e.dyn_ltree,O),e.d_desc=new F(e.dyn_dtree,B),e.bl_desc=new F(e.bl_tree,R),e.bi_buf=0,e.bi_valid=0,W(e)},r._tr_stored_block=J,r._tr_flush_block=function(e,t,r,n){var i,s,a=0;0<e.level?(2===e.strm.data_type&&(e.strm.data_type=function(e){var t,r=4093624447;for(t=0;t<=31;t++,r>>>=1)if(1&r&&0!==e.dyn_ltree[2*t])return o;if(0!==e.dyn_ltree[18]||0!==e.dyn_ltree[20]||0!==e.dyn_ltree[26])return h;for(t=32;t<u;t++)if(0!==e.dyn_ltree[2*t])return h;return o}(e)),Y(e,e.l_desc),Y(e,e.d_desc),a=function(e){var t;for(X(e,e.dyn_ltree,e.l_desc.max_code),X(e,e.dyn_dtree,e.d_desc.max_code),Y(e,e.bl_desc),t=c-1;3<=t&&0===e.bl_tree[2*S[t]+1];t--);return e.opt_len+=3*(t+1)+5+5+4,t}(e),i=e.opt_len+3+7>>>3,(s=e.static_len+3+7>>>3)<=i&&(i=s)):i=s=r+5,r+4<=i&&-1!==t?J(e,t,r,n):4===e.strategy||s===i?(P(e,2+(n?1:0),3),K(e,z,C)):(P(e,4+(n?1:0),3),function(e,t,r,n){var i;for(P(e,t-257,5),P(e,r-1,5),P(e,n-4,4),i=0;i<n;i++)P(e,e.bl_tree[2*S[i]+1],3);V(e,e.dyn_ltree,t-1),V(e,e.dyn_dtree,r-1)}(e,e.l_desc.max_code+1,e.d_desc.max_code+1,a+1),K(e,e.dyn_ltree,e.dyn_dtree)),W(e),n&&M(e)},r._tr_tally=function(e,t,r){return e.pending_buf[e.d_buf+2*e.last_lit]=t>>>8&255,e.pending_buf[e.d_buf+2*e.last_lit+1]=255&t,e.pending_buf[e.l_buf+e.last_lit]=255&r,e.last_lit++,0===t?e.dyn_ltree[2*r]++:(e.matches++,t--,e.dyn_ltree[2*(A[r]+u+1)]++,e.dyn_dtree[2*N(t)]++),e.last_lit===e.lit_bufsize-1},r._tr_align=function(e){P(e,2,3),L(e,m,z),function(e){16===e.bi_valid?(U(e,e.bi_buf),e.bi_buf=0,e.bi_valid=0):8<=e.bi_valid&&(e.pending_buf[e.pending++]=255&e.bi_buf,e.bi_buf>>=8,e.bi_valid-=8)}(e)}},{"../utils/common":41}],53:[function(e,t,r){"use strict";t.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],54:[function(e,t,r){(function(e){!function(r,n){"use strict";if(!r.setImmediate){var i,s,t,a,o=1,h={},u=!1,l=r.document,e=Object.getPrototypeOf&&Object.getPrototypeOf(r);e=e&&e.setTimeout?e:r,i="[object process]"==={}.toString.call(r.process)?function(e){process.nextTick(function(){c(e)})}:function(){if(r.postMessage&&!r.importScripts){var e=!0,t=r.onmessage;return r.onmessage=function(){e=!1},r.postMessage("","*"),r.onmessage=t,e}}()?(a="setImmediate$"+Math.random()+"$",r.addEventListener?r.addEventListener("message",d,!1):r.attachEvent("onmessage",d),function(e){r.postMessage(a+e,"*")}):r.MessageChannel?((t=new MessageChannel).port1.onmessage=function(e){c(e.data)},function(e){t.port2.postMessage(e)}):l&&"onreadystatechange"in l.createElement("script")?(s=l.documentElement,function(e){var t=l.createElement("script");t.onreadystatechange=function(){c(e),t.onreadystatechange=null,s.removeChild(t),t=null},s.appendChild(t)}):function(e){setTimeout(c,0,e)},e.setImmediate=function(e){"function"!=typeof e&&(e=new Function(""+e));for(var t=new Array(arguments.length-1),r=0;r<t.length;r++)t[r]=arguments[r+1];var n={callback:e,args:t};return h[o]=n,i(o),o++},e.clearImmediate=f}function f(e){delete h[e]}function c(e){if(u)setTimeout(c,0,e);else{var t=h[e];if(t){u=!0;try{!function(e){var t=e.callback,r=e.args;switch(r.length){case 0:t();break;case 1:t(r[0]);break;case 2:t(r[0],r[1]);break;case 3:t(r[0],r[1],r[2]);break;default:t.apply(n,r)}}(t)}finally{f(e),u=!1}}}}function d(e){e.source===r&&"string"==typeof e.data&&0===e.data.indexOf(a)&&c(+e.data.slice(a.length))}}("undefined"==typeof self?void 0===e?this:e:self)}).call(this,"undefined"!=typeof global?global:"undefined"!=typeof self?self:"undefined"!=typeof window?window:{})},{}]},{},[10])(10)});
</script>
<script>
/* EA.util – kleine Helfer ohne Abhängigkeiten */
(function (EA) {
  'use strict';

  const HTML_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => HTML_ESC[c]);

  const pad = (n) => String(n).padStart(2, '0');

  /** ISO (YYYY-MM-DD) → DD.MM.YYYY */
  function isoToDe(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
  }
  /** DD.MM.YYYY → ISO */
  function deToIso(de) {
    const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec((de || '').trim());
    return m ? `${m[3]}-${pad(m[2])}-${pad(m[1])}` : '';
  }
  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function stamp(d) {
    d = d || new Date();
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())} Uhr`;
  }
  function stampCompact(d) {
    d = d || new Date();
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  const EMAIL_RE = /^[^\s@<>(),;:"\[\]]+@[^\s@<>(),;:"\[\]]+\.[A-Za-z]{2,}$/;
  const isEmail = (s) => EMAIL_RE.test(String(s || '').trim());

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function formatBytes(n) {
    if (!n && n !== 0) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0).replace('.', ',')} KB`;
    return `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
  }

  /* ---------- Base64 ---------- */
  function bytesToBase64(bytes) {
    if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
    let bin = '';
    const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(bin);
  }
  function base64ToBytes(b64) {
    const bin = atob(String(b64 || '').replace(/\s+/g, ''));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  const utf8 = (s) => new TextEncoder().encode(String(s));
  const utf8ToBase64 = (s) => bytesToBase64(utf8(s));

  /* ---------- SHA-256 (WebCrypto mit JS-Fallback) ---------- */
  async function sha256(text) {
    const data = utf8(text);
    if (window.crypto && crypto.subtle && window.isSecureContext !== false) {
      try {
        const buf = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      } catch (e) { /* Fallback unten */ }
    }
    return sha256Js(data);
  }
  function sha256Js(bytes) {
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const l = bytes.length;
    const withPad = new Uint8Array(((l + 9 + 63) >> 6) << 6);
    withPad.set(bytes);
    withPad[l] = 0x80;
    const dv = new DataView(withPad.buffer);
    dv.setUint32(withPad.length - 4, (l * 8) >>> 0);
    dv.setUint32(withPad.length - 8, Math.floor((l * 8) / 0x100000000));
    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < withPad.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((x) => x.toString(16).padStart(8, '0')).join('');
  }

  /* ---------- Dateien ---------- */
  function download(data, fileName, mime) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' });
    if (window.navigator && window.navigator.msSaveOrOpenBlob) { window.navigator.msSaveOrOpenBlob(blob, fileName); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const readFileAsArrayBuffer = (file) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(file);
  });
  /** Dateiname nur aus ASCII: Browser verwerfen sonst teils den Namen im download-Attribut */
  const UML = { ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss', ı: 'i', ł: 'l', Ł: 'L', ø: 'o', Ø: 'O', đ: 'd', '–': '-', '—': '-' };
  const safeFileName = (s, fallback) => (String(s || '')
    .replace(/[äöüÄÖÜßıłŁøØđ–—]/g, (c) => UML[c])
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^\x20-\x7E]/g, '_')
    .replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 120)) || fallback || 'datei';

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* Fallback */ }
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  /* ---------- UI-Helfer ---------- */
  function toast(message, kind) {
    let host = document.getElementById('toasts');
    if (!host) { host = document.createElement('div'); host.id = 'toasts'; host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    const t = document.createElement('div');
    t.className = 'toast toast-' + (kind || 'info');
    t.textContent = message;
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, kind === 'error' ? 6500 : 3200);
  }

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function debounce(fn, ms) {
    let t;
    return function () { const args = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, args), ms); };
  }

  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  /** HTML → schlichter Text (für text/plain-Teil und TXT-Protokoll) */
  function htmlToText(html) {
    const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html');
    const root = doc.body.firstChild;
    const out = [];
    (function walk(node, ctx) {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) { out.push(n.nodeValue.replace(/\s+/g, ' ')); return; }
        if (n.nodeType !== 1) return;
        const tag = n.tagName.toLowerCase();
        if (tag === 'br') { out.push('\n'); return; }
        if (tag === 'li') { out.push('\n' + (ctx === 'ol' ? '- ' : '• ')); walk(n, ctx); return; }
        if (tag === 'a') { walk(n, ctx); const href = n.getAttribute('href'); if (href && href !== n.textContent.trim()) out.push(` <${href}>`); return; }
        if (tag === 'td' || tag === 'th') { walk(n, ctx); out.push('\t'); return; }
        const block = /^(p|div|h[1-6]|ul|ol|tr|table|blockquote)$/.test(tag);
        if (block) out.push('\n');
        walk(n, tag === 'ol' || tag === 'ul' ? tag : ctx);
        if (block) out.push('\n');
      });
    })(root, null);
    return out.join('').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /** Erlaubte Tags/Attribute für E-Mail-HTML aus Editor und Templates */
  const ALLOWED = { p: 1, br: 1, b: 1, strong: 1, i: 1, em: 1, u: 1, ul: 1, ol: 1, li: 1, a: 1, h2: 1, h3: 1, h4: 1, div: 1, span: 1, blockquote: 1, table: 1, thead: 1, tbody: 1, tr: 1, td: 1, th: 1, hr: 1 };
  function sanitizeHtml(html) {
    const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html');
    const root = doc.body.firstChild;
    (function clean(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 8) { n.remove(); return; }
        if (n.nodeType !== 1) return;
        const tag = n.tagName.toLowerCase();
        if (!ALLOWED[tag]) {
          if (/^(script|style|iframe|object|embed|link|meta|svg|math|template)$/.test(tag)) { n.remove(); return; }
          clean(n);
          n.replaceWith.apply(n, Array.from(n.childNodes));
          return;
        }
        Array.from(n.attributes).forEach((a) => {
          const name = a.name.toLowerCase();
          if (tag === 'a' && name === 'href') {
            if (!/^(https?:|mailto:|tel:|\{\{)/i.test(a.value.trim())) n.removeAttribute(a.name);
            return;
          }
          if ((tag === 'td' || tag === 'th') && (name === 'colspan' || name === 'rowspan')) return;
          n.removeAttribute(a.name);
        });
        if (tag === 'a') { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener'); }
        clean(n);
      });
    })(root);
    return root.innerHTML;
  }

  EA.util = {
    escapeHtml, isoToDe, deToIso, todayIso, stamp, stampCompact, isEmail, uuid, formatBytes,
    bytesToBase64, base64ToBytes, utf8, utf8ToBase64, sha256, sha256Js,
    download, readFileAsArrayBuffer, safeFileName, copyText, toast, $, $$, debounce, clone,
    htmlToText, sanitizeHtml,
  };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.ph – Platzhalter {{Name}} in Betreff, Text, Empfängern und URLs ersetzen */
(function (EA) {
  'use strict';
  const U = EA.util;

  /** Katalog für Admin-Chips und README */
  const CATALOG = [
    { key: 'Kundennummer', desc: 'Kundennummer aus Schritt 3' },
    { key: 'Produkt', desc: 'Produkt' },
    { key: 'Datum', desc: 'Datum im Format TT.MM.JJJJ' },
    { key: 'Gespraechspartner', desc: 'Name des Gesprächspartners (Serie: Vor- + Nachname aus CSV)' },
    { key: 'Gespraechspartnertyp', desc: 'Kunde, Partner, EU, Intern …' },
    { key: 'Email', desc: 'E-Mail-Adresse des Empfängers' },
    { key: 'Briefanrede', desc: 'z. B. „Sehr geehrte Frau Dr. Müller“' },
    { key: 'Anrede', desc: 'Frau / Herr (CSV)' },
    { key: 'Titel', desc: 'Titel, z. B. Dr. (CSV)' },
    { key: 'Vorname', desc: 'Vorname (CSV)' },
    { key: 'Nachname', desc: 'Nachname (CSV)' },
    { key: 'Textbaustein', desc: 'Baustein passend zum Gesprächspartnertyp (nur Ansprechpartner-Templates)', html: true },
    { key: 'Name_2', desc: '2. Name (EU-Paar 1); weitere: Name_3, Name_4 …' },
    { key: 'Email_2', desc: '2. E-Mail (EU-Paar 1); weitere: Email_3, Email_4 …' },
    { key: 'EU_Liste', desc: 'Liste aller zusätzlichen EU-Empfänger', html: true },
    { key: 'Vorlage', desc: 'Name des gewählten Templates' },
    { key: 'Heute', desc: 'Heutiges Datum' },
    { key: 'Zeitstempel', desc: 'Datum und Uhrzeit der Erstellung' },
    { key: 'VorgangsID', desc: 'Eindeutige Vorgangsnummer' },
  ];
  const HTML_KEYS = new Set(CATALOG.filter((c) => c.html).map((c) => c.key));
  const TOKEN_RE = /\{\{\s*([A-Za-zÄÖÜäöüß0-9_]+)\s*\}\}/g;

  /** Normalisiert Schlüssel, damit {{E-Mail}} / {{email}} / {{Gesprächspartner}} ebenfalls greifen */
  const norm = (k) => String(k).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9_]/g, '');

  function lookup(ctx) {
    const map = {};
    Object.keys(ctx).forEach((k) => { map[norm(k)] = { key: k, value: ctx[k] }; });
    return map;
  }

  /**
   * mode: 'html'  → Werte werden escaped (außer HTML-Bausteine)
   *       'text'  → Werte roh, HTML-Bausteine als Text
   *       'url'   → Werte URL-kodiert
   * Unbekannte Platzhalter bleiben sichtbar stehen, damit sie auffallen.
   */
  function fill(template, ctx, mode) {
    const map = lookup(ctx || {});
    const missing = [];
    const out = String(template == null ? '' : template).replace(TOKEN_RE, (all, name) => {
      const hit = map[norm(name)];
      if (!hit) { missing.push(name); return all; }
      let v = hit.value == null ? '' : String(hit.value);
      if (mode === 'url') return encodeURIComponent(HTML_KEYS.has(hit.key) ? U.htmlToText(v) : v);
      if (mode === 'text') return HTML_KEYS.has(hit.key) ? U.htmlToText(v) : v;
      return HTML_KEYS.has(hit.key) ? v : U.escapeHtml(v);
    });
    fill.lastMissing = missing;
    return out;
  }

  function tokens(str) {
    const found = [];
    String(str || '').replace(TOKEN_RE, (_, n) => { found.push(n); return _; });
    return found;
  }

  /** „Sehr geehrte Frau Dr. Müller“ */
  function briefanrede(p) {
    const anrede = String(p.anrede || '').trim().toLowerCase();
    const titel = String(p.titel || '').trim();
    const nach = String(p.nachname || '').trim();
    const vor = String(p.vorname || '').trim();
    const t = titel ? titel + ' ' : '';
    if (/^(frau|fr\.?|ms\.?|mrs\.?)$/.test(anrede) && nach) return `Sehr geehrte Frau ${t}${nach}`;
    if (/^(herr|hr\.?|mr\.?)$/.test(anrede) && nach) return `Sehr geehrter Herr ${t}${nach}`;
    const full = [titel, vor, nach].filter(Boolean).join(' ');
    return full ? `Guten Tag ${full}` : 'Guten Tag';
  }

  /** Name aus Freitext grob in Vor-/Nachname teilen (Einzelmodus) */
  function splitName(full) {
    const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
    const titles = [];
    while (parts.length > 1 && /^(dr\.?|prof\.?|dipl\.?-?\w*\.?|mag\.?|ing\.?)$/i.test(parts[0])) titles.push(parts.shift());
    return { titel: titles.join(' '), vorname: parts.slice(0, -1).join(' '), nachname: parts.slice(-1)[0] || '' };
  }

  /**
   * Kontext für einen Empfänger aufbauen.
   * v: Vorgang (EA.state.v), tpl: Template, row: optionale CSV-Zeile
   */
  function buildContext(v, tpl, row) {
    const f = v.fields;
    const typ = f.typ || '';
    const pairs = (typ === 'EU' ? v.euPairs : []).filter((p) => p.name || p.email);
    const ctx = {
      Kundennummer: f.kundennummer || '',
      Produkt: f.produkt || '',
      Datum: U.isoToDe(f.datumIso),
      Gespraechspartnertyp: typ,
      Vorlage: tpl ? tpl.name : '',
      Heute: U.isoToDe(U.todayIso()),
      Zeitstempel: U.stamp(),
      VorgangsID: v.id,
    };
    if (row) {
      ctx.Vorname = row.Vorname || '';
      ctx.Nachname = row.Nachname || '';
      ctx.Anrede = row.Anrede || '';
      ctx.Titel = row.Titel || '';
      ctx.Email = row.Email || '';
      ctx.Gespraechspartner = [row.Titel, row.Vorname, row.Nachname].filter(Boolean).join(' ');
      ctx.Briefanrede = briefanrede({ anrede: row.Anrede, titel: row.Titel, vorname: row.Vorname, nachname: row.Nachname });
    } else {
      const sp = splitName(f.gespraechspartner);
      ctx.Vorname = sp.vorname;
      ctx.Nachname = sp.nachname;
      ctx.Titel = sp.titel;
      ctx.Anrede = f.anrede || '';
      ctx.Email = f.email || '';
      ctx.Gespraechspartner = f.gespraechspartner || '';
      ctx.Briefanrede = briefanrede({ anrede: f.anrede, titel: sp.titel, vorname: sp.vorname, nachname: sp.nachname });
    }
    // Textbaustein nur bei Ansprechpartner-Templates
    let block = '';
    if (tpl && tpl.category === 'ansprechpartner' && tpl.textBlocks) block = tpl.textBlocks[typ] || '';
    ctx.Textbaustein = block;
    // EU-Paare: Name_2/Email_2 … (Paar 1 = Index 2, weil der Hauptkontakt „1“ ist)
    for (let i = 0; i < Math.max(pairs.length, 1); i++) {
      ctx['Name_' + (i + 2)] = pairs[i] ? pairs[i].name : '';
      ctx['Email_' + (i + 2)] = pairs[i] ? pairs[i].email : '';
    }
    ctx.EU_Liste = pairs.length
      ? '<ul>' + pairs.map((p) => `<li>${U.escapeHtml(p.name)}${p.email ? ' &lt;' + U.escapeHtml(p.email) + '&gt;' : ''}</li>`).join('') + '</ul>'
      : '';
    // Textbausteine dürfen selbst Platzhalter enthalten
    if (block) ctx.Textbaustein = fill(block, Object.assign({}, ctx, { Textbaustein: '' }), 'html');
    return ctx;
  }

  EA.ph = { CATALOG, fill, tokens, briefanrede, splitName, buildContext };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.csv – CSV einlesen, Spalten zuordnen, prüfen (max. 50 Empfänger) */
(function (EA) {
  'use strict';
  const U = EA.util;
  const MAX_ROWS = 50;
  const COLUMNS = ['Vorname', 'Nachname', 'Anrede', 'Email', 'Titel'];
  const ALIASES = {
    vorname: 'Vorname', firstname: 'Vorname', first_name: 'Vorname', givenname: 'Vorname',
    nachname: 'Nachname', name: 'Nachname', lastname: 'Nachname', last_name: 'Nachname', familienname: 'Nachname', surname: 'Nachname',
    anrede: 'Anrede', salutation: 'Anrede', geschlecht: 'Anrede',
    email: 'Email', emailadresse: 'Email', mail: 'Email', emailaddress: 'Email', mailadresse: 'Email',
    titel: 'Titel', title: 'Titel', akademischertitel: 'Titel',
  };
  const keyOf = (h) => String(h || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z_]/g, '');

  /** Bytes → Text: UTF-8 (mit/ohne BOM), sonst Windows-1252 (Excel-Export) */
  function decode(buffer) {
    const bytes = new Uint8Array(buffer);
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^﻿/, '');
    } catch (e) {
      return new TextDecoder('windows-1252').decode(bytes);
    }
  }

  function detectDelimiter(text) {
    const first = (text.split(/\r?\n/).find((l) => l.trim()) || '');
    const counts = [';', ',', '\t', '|'].map((d) => ({ d, n: first.split(d).length - 1 }));
    counts.sort((a, b) => b.n - a.n);
    return counts[0].n > 0 ? counts[0].d : ';';
  }

  /** RFC-4180-Parser mit Quotes, doppelten Quotes und Zeilenumbrüchen in Feldern */
  function parse(text, delimiter) {
    const d = delimiter || detectDelimiter(text);
    const rows = [];
    let row = [], field = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"' && field === '') q = true;
      else if (c === d) { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return { delimiter: d, rows: rows.filter((r) => r.some((v) => String(v).trim() !== '')) };
  }

  /**
   * Ergebnis: { headerError, mapping, records:[{line, data, errors, warnings, valid}], validCount, invalidCount, truncated }
   */
  function analyse(text) {
    const parsed = parse(text);
    if (!parsed.rows.length) return { headerError: 'Die Datei enthält keine Daten.', records: [], validCount: 0, invalidCount: 0 };
    const header = parsed.rows[0].map((h) => h.trim());
    const mapping = {};
    header.forEach((h, i) => { const target = ALIASES[keyOf(h)]; if (target && mapping[target] == null) mapping[target] = i; });
    if (mapping.Email == null) {
      return { headerError: `Spalte „Email“ nicht gefunden. Erwartete Kopfzeile: ${COLUMNS.join(parsed.delimiter)}`, records: [], validCount: 0, invalidCount: 0, header };
    }
    const missingCols = COLUMNS.filter((c) => mapping[c] == null);
    const body = parsed.rows.slice(1);
    const seen = new Map();
    const records = body.map((cells, idx) => {
      const data = {};
      COLUMNS.forEach((c) => { data[c] = mapping[c] != null ? String(cells[mapping[c]] || '').trim() : ''; });
      const errors = [];
      const warnings = [];
      if (!data.Email) errors.push('E-Mail fehlt');
      else if (!U.isEmail(data.Email)) errors.push('E-Mail ungültig');
      if (!data.Nachname && !data.Vorname) errors.push('Name fehlt');
      if (data.Anrede && !/^(frau|herr|divers|fr\.?|hr\.?)$/i.test(data.Anrede)) warnings.push('Anrede unbekannt → neutrale Anrede');
      const k = data.Email.toLowerCase();
      if (k && seen.has(k)) errors.push(`doppelt (Zeile ${seen.get(k)})`);
      else if (k) seen.set(k, idx + 2);
      if (idx >= MAX_ROWS) errors.push(`über Limit von ${MAX_ROWS}`);
      return { line: idx + 2, data, errors, warnings, valid: errors.length === 0 };
    });
    const validCount = records.filter((r) => r.valid).length;
    return {
      header, mapping, missingCols, delimiter: parsed.delimiter, records,
      validCount, invalidCount: records.length - validCount, truncated: body.length > MAX_ROWS,
    };
  }

  function sampleCsv() {
    return '﻿Vorname;Nachname;Anrede;Email;Titel\r\nAnna;Schmidt;Frau;anna.schmidt@example.com;Dr.\r\nJonas;Weber;Herr;jonas.weber@example.com;\r\n';
  }

  EA.csv = { MAX_ROWS, COLUMNS, decode, parse, analyse, detectDelimiter, sampleCsv };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.eml – MIME-konforme .eml-Entwürfe (X-Unsent: 1) mit HTML-Text und PDF-Anhängen */
(function (EA) {
  'use strict';
  const U = EA.util;
  const CRLF = '\r\n';

  const isAscii = (s) => /^[\x20-\x7E]*$/.test(s);

  /** RFC 2047: Header-Wert als UTF-8 B-Encoded-Words, je Wort max. 45 Byte Nutzlast */
  function encodeWord(text) {
    text = String(text || '');
    if (isAscii(text)) return text;
    const words = [];
    let chunk = '';
    let bytes = 0;
    for (const ch of text) {
      const n = U.utf8(ch).length;
      if (bytes + n > 45) { words.push(chunk); chunk = ''; bytes = 0; }
      chunk += ch; bytes += n;
    }
    if (chunk) words.push(chunk);
    return words.map((w) => `=?UTF-8?B?${U.utf8ToBase64(w)}?=`).join(CRLF + ' ');
  }

  /** "Max Müller <max@x.de>; b@y.de" → Liste von {name, email} */
  function parseAddressList(input) {
    if (Array.isArray(input)) input = input.join(';');
    return String(input || '')
      .split(/[;,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        const m = /^(.*?)\s*<([^>]+)>$/.exec(s);
        if (m) return { name: m[1].replace(/^"|"$/g, '').trim(), email: m[2].trim() };
        return { name: '', email: s };
      });
  }

  function formatAddress(a) {
    if (!a.name) return a.email;
    const name = isAscii(a.name) ? (/[(),.:;<>@\[\]"\\]/.test(a.name) ? `"${a.name.replace(/["\\]/g, '\\$&')}"` : a.name) : encodeWord(a.name);
    return `${name} <${a.email}>`;
  }
  const formatAddressList = (list) => list.map(formatAddress).join(',' + CRLF + ' ');

  function wrap76(b64) {
    const lines = [];
    for (let i = 0; i < b64.length; i += 76) lines.push(b64.slice(i, i + 76));
    return lines.join(CRLF);
  }

  /** Dateiname für Content-Disposition: ASCII-Fallback + RFC 2231 */
  function fileNameParams(fileName) {
    const ascii = fileName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '_').replace(/"/g, "'");
    if (isAscii(fileName)) return { ct: `name="${ascii}"`, cd: `filename="${ascii}"` };
    const enc = encodeURIComponent(fileName).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
    return { ct: `name="${ascii}"`, cd: `filename="${ascii}";${CRLF} filename*=UTF-8''${enc}` };
  }

  function boundary(tag) {
    return `----=_EA_${tag}_${U.uuid().replace(/-/g, '')}`;
  }

  /** Vollständiges HTML-Dokument für den E-Mail-Text */
  function htmlDocument(bodyHtml) {
    return '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8">' +
      '<style>body{font-family:Aptos,Calibri,Arial,sans-serif;font-size:11pt;color:#1f2328;line-height:1.45}' +
      'p{margin:0 0 10pt}ul,ol{margin:0 0 10pt}table{border-collapse:collapse}td,th{border:1px solid #d0d7de;padding:4px 8px;text-align:left;vertical-align:top}</style>' +
      `</head><body>${bodyHtml}</body></html>`;
  }

  /**
   * mail: { to, cc, bcc, subject, html, attachments:[{fileName, mime, bytes:Uint8Array}] }
   * Rückgabe: String mit CRLF-Zeilenenden
   */
  function build(mail) {
    const to = parseAddressList(mail.to);
    const cc = parseAddressList(mail.cc);
    const bcc = parseAddressList(mail.bcc);
    const atts = (mail.attachments || []).filter((a) => a && a.bytes && a.bytes.length);
    const html = htmlDocument(mail.html || '');
    const text = U.htmlToText(mail.html || '');

    const h = [];
    h.push('X-Unsent: 1');
    if (to.length) h.push('To: ' + formatAddressList(to));
    if (cc.length) h.push('Cc: ' + formatAddressList(cc));
    if (bcc.length) h.push('Bcc: ' + formatAddressList(bcc));
    h.push('Subject: ' + encodeWord(mail.subject || ''));
    h.push('MIME-Version: 1.0');
    h.push('X-Mailer: E-Mail-Assistent');

    const altB = boundary('alt');
    const alt = [
      `--${altB}`,
      'Content-Type: text/plain; charset="utf-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrap76(U.utf8ToBase64(text)),
      `--${altB}`,
      'Content-Type: text/html; charset="utf-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrap76(U.utf8ToBase64(html)),
      `--${altB}--`,
      '',
    ].join(CRLF);

    if (!atts.length) {
      h.push(`Content-Type: multipart/alternative; boundary="${altB}"`);
      return h.join(CRLF) + CRLF + CRLF + alt;
    }

    const mixB = boundary('mix');
    h.push(`Content-Type: multipart/mixed; boundary="${mixB}"`);
    const parts = [
      'Dies ist eine Nachricht im MIME-Format.',
      `--${mixB}`,
      `Content-Type: multipart/alternative; boundary="${altB}"`,
      '',
      alt,
    ];
    atts.forEach((a) => {
      const p = fileNameParams(a.fileName || 'anhang.pdf');
      parts.push(`--${mixB}`);
      parts.push(`Content-Type: ${a.mime || 'application/pdf'}; ${p.ct}`);
      parts.push('Content-Transfer-Encoding: base64');
      parts.push(`Content-Disposition: attachment; ${p.cd}`);
      parts.push('');
      parts.push(wrap76(U.bytesToBase64(a.bytes)));
    });
    parts.push(`--${mixB}--`);
    parts.push('');
    return h.join(CRLF) + CRLF + CRLF + parts.join(CRLF);
  }

  const toBlob = (emlString) => new Blob([emlString], { type: 'message/rfc822' });

  function fileName(parts) {
    return U.safeFileName(parts.filter(Boolean).join('_'), 'email') + '.eml';
  }

  EA.eml = { build, toBlob, fileName, parseAddressList, encodeWord, formatAddress };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.sp – schlanker Client für die SharePoint-REST-API (gleiche Herkunft, Cookie-Anmeldung) */
(function (EA) {
  'use strict';

  const ACCEPT = 'application/json;odata=nometadata';
  let siteUrl = '';
  let digest = { value: '', expires: 0 };
  const entityTypes = {};

  const isSharePointHost = () => /\.sharepoint(-df)?\.(com|de|cn|us)$/i.test(location.hostname);

  /** Web-URL der Site bestimmen: Konfiguration → _spPageContextInfo → aus dem Pfad ableiten */
  function detectSiteUrl(configured) {
    if (configured) return configured.replace(/\/+$/, '');
    const ctx = window._spPageContextInfo;
    if (ctx && ctx.webAbsoluteUrl) return ctx.webAbsoluteUrl;
    const path = decodeURIComponent(location.pathname);
    const cut = path.search(/\/(SiteAssets|SitePages|Shared Documents|Freigegebene Dokumente|Lists|Forms|Style Library|_layouts)(\/|$)/i);
    if (cut >= 0) return location.origin + path.slice(0, cut);
    const m = /^\/(sites|teams)\/[^/]+/i.exec(path);
    return location.origin + (m ? m[0] : '');
  }

  function setSite(url) { siteUrl = url; digest = { value: '', expires: 0 }; }
  const getSite = () => siteUrl;
  const listPath = (title) => `/_api/web/lists/getbytitle('${String(title).replace(/'/g, "''")}')`;

  async function getDigest() {
    if (digest.value && Date.now() < digest.expires) return digest.value;
    const res = await fetch(siteUrl + '/_api/contextinfo', {
      method: 'POST', credentials: 'include', headers: { Accept: ACCEPT },
    });
    if (!res.ok) throw new Error(`Anmeldetoken (contextinfo) nicht erhalten: HTTP ${res.status}`);
    const json = await res.json();
    const info = json.d ? json.d.GetContextWebInformation : json;
    digest = {
      value: info.FormDigestValue,
      expires: Date.now() + Math.max(60, (info.FormDigestTimeoutSeconds || 1800) - 60) * 1000,
    };
    return digest.value;
  }

  /**
   * Allgemeiner Aufruf. opts: { method, body, json, headers, raw }
   * raw:true → Response zurück (für Binärdaten)
   */
  async function request(path, opts) {
    opts = opts || {};
    const method = opts.method || 'GET';
    const headers = Object.assign({ Accept: ACCEPT }, opts.headers || {});
    let body = opts.body;
    if (opts.json !== undefined) { body = JSON.stringify(opts.json); headers['Content-Type'] = ACCEPT; }
    if (method !== 'GET') headers['X-RequestDigest'] = await getDigest();
    const url = /^https?:/i.test(path) ? path : siteUrl + path;
    let res = await fetch(url, { method, headers, body, credentials: 'include' });
    if (res.status === 403 && method !== 'GET' && !opts._retried) {
      // abgelaufenes Digest → einmal erneuern
      digest = { value: '', expires: 0 };
      return request(path, Object.assign({}, opts, { _retried: true }));
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try { const j = await res.json(); msg += ': ' + ((j['odata.error'] && j['odata.error'].message.value) || (j.error && j.error.message && (j.error.message.value || j.error.message)) || ''); } catch (e) { /* kein JSON */ }
      const err = new Error(msg); err.status = res.status; throw err;
    }
    if (opts.raw) return res;
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function ping() {
    const r = await request('/_api/web?$select=Title,Url');
    return r;
  }

  async function entityType(list) {
    if (entityTypes[list]) return entityTypes[list];
    const r = await request(listPath(list) + '?$select=ListItemEntityTypeFullName');
    entityTypes[list] = r.ListItemEntityTypeFullName;
    return entityTypes[list];
  }

  async function getItems(list, query) {
    let url = listPath(list) + '/items' + (query ? '?' + query : '');
    let all = [];
    while (url) {
      const r = await request(url);
      all = all.concat(r.value || []);
      url = r['odata.nextLink'] || r['@odata.nextLink'] || null;
    }
    return all;
  }

  /** JSON-Light (odata=nometadata) braucht in SharePoint Online kein __metadata.type */
  async function addItem(list, fields) {
    return request(listPath(list) + '/items', { method: 'POST', json: fields });
  }

  async function updateItem(list, id, fields) {
    return request(`${listPath(list)}/items(${id})`, {
      method: 'POST', json: fields, headers: { 'X-HTTP-Method': 'MERGE', 'IF-MATCH': '*' },
    });
  }

  async function deleteItem(list, id) {
    return request(`${listPath(list)}/items(${id})`, { method: 'POST', headers: { 'X-HTTP-Method': 'DELETE', 'IF-MATCH': '*' } });
  }

  async function listAttachments(list, id) {
    const r = await request(`${listPath(list)}/items(${id})/AttachmentFiles`);
    return r.value || [];
  }

  async function addAttachment(list, id, fileName, arrayBuffer) {
    const name = encodeURIComponent(String(fileName).replace(/'/g, "''"));
    return request(`${listPath(list)}/items(${id})/AttachmentFiles/add(FileName='${name}')`, {
      method: 'POST', body: arrayBuffer, headers: { 'Content-Type': 'application/octet-stream' },
    });
  }

  async function deleteAttachment(list, id, fileName) {
    const name = encodeURIComponent(String(fileName).replace(/'/g, "''"));
    return request(`${listPath(list)}/items(${id})/AttachmentFiles('${name}')`, {
      method: 'POST', headers: { 'X-HTTP-Method': 'DELETE', 'IF-MATCH': '*' },
    });
  }

  async function getAttachmentBytes(list, id, fileName) {
    const name = encodeURIComponent(String(fileName).replace(/'/g, "''"));
    const res = await request(`${listPath(list)}/items(${id})/AttachmentFiles('${name}')/$value`, { raw: true, headers: { Accept: '*/*' } });
    return new Uint8Array(await res.arrayBuffer());
  }

  /** Datei aus einer Dokumentbibliothek (absolute oder serverrelative URL) laden */
  async function getFileBytes(url) {
    let u = String(url || '').trim();
    if (!u) throw new Error('Keine URL angegeben');
    if (u.startsWith('/')) u = location.origin + u;
    const target = new URL(u, location.href);
    let res;
    if (isSharePointHost() && target.origin === location.origin && !/[?&](web=1|e=)/.test(target.search) && !/\/:[a-z]:\//i.test(target.pathname)) {
      // serverrelativer Pfad über REST → zuverlässig auch bei Sonderzeichen
      const rel = decodeURIComponent(target.pathname).replace(/'/g, "''");
      res = await request(`/_api/web/GetFileByServerRelativePath(decodedurl='${encodeURIComponent(rel)}')/$value`, { raw: true, headers: { Accept: '*/*' } });
    } else {
      res = await fetch(target.href, { credentials: 'include' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    }
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) throw new Error('Die URL liefert eine Webseite statt einer Datei (Freigabelink?). Bitte den direkten Pfad zur PDF angeben.');
    return new Uint8Array(await res.arrayBuffer());
  }

  EA.sp = {
    isSharePointHost, detectSiteUrl, setSite, getSite, getDigest, request, ping, entityType,
    getItems, addItem, updateItem, deleteItem, listAttachments, addAttachment, deleteAttachment,
    getAttachmentBytes, getFileBytes,
  };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.seed – Beispieldaten für den ersten Start (lokal) oder zum Übernehmen nach SharePoint (Admin → Daten) */
(function (EA) {
  'use strict';

  const PDF_AVB = { source: 'upload', fileName: 'AVB_Muster_Rahmenvertrag.pdf', size: 1575, uploadedAt: '2026-12-01T09:00:00.000Z', dataBase64: 'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiAvRjIgNSAwIFIgPj4gPj4gL0NvbnRlbnRzIDYgMCBSID4+CmVuZG9iago0IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNiAwIG9iago8PCAvTGVuZ3RoIDc3NCA+PgpzdHJlYW0KQlQKL0YyIDIwIFRmCjU2IDc3MCBUZAooQWxsZ2VtZWluZSBWZXJ0cmFnc2JlZGluZ3VuZ2VuKSBUagovRjEgMTEgVGYKMCAtMjIgVGQKKE11c3RlciBcMjI2IFJhaG1lbnZlcnRyYWcpIFRqCjAgLTE0IFRkCkVUCjAuMTMgMC40NSAwLjU1IFJHIDIgdyA1NiA3MjggbSA1MzkgNzI4IGwgUwpCVAovRjEgMTEgVGYKNTYgNzAwIFRkCjE2IFRMCi9GMiAxMSBUZiAoMS4gR2VsdHVuZ3NiZXJlaWNoKSBUaiBUKiAvRjEgMTEgVGYKKERpZXNlIEJlZGluZ3VuZ2VuIGdlbHRlbiBmXDM3NHIgYWxsZSBMZWlzdHVuZ2VuIGF1cyBkZW0gUmFobWVudmVydHJhZy4pIFRqIFQqClQqCi9GMiAxMSBUZiAoMi4gTGF1ZnplaXQgdW5kIEtcMzc0bmRpZ3VuZykgVGogVCogL0YxIDExIFRmCihNaW5kZXN0bGF1ZnplaXQgMjQgTW9uYXRlLCBLXDM3NG5kaWd1bmdzZnJpc3QgMyBNb25hdGUgenVtIExhdWZ6ZWl0ZW5kZS4pIFRqIFQqClQqCi9GMiAxMSBUZiAoMy4gVmVyZ1wzNzR0dW5nKSBUaiBUKiAvRjEgMTEgVGYKKEFicmVjaG51bmcgbW9uYXRsaWNoIGltIFZvcmF1cywgWmFobHVuZ3N6aWVsIDE0IFRhZ2UgbmV0dG8uKSBUaiBUKgpUKgovRjIgMTEgVGYgKDQuIERhdGVuc2NodXR6KSBUaiBUKiAvRjEgMTEgVGYKKERpZSBWZXJhcmJlaXR1bmcgcGVyc29uZW5iZXpvZ2VuZXIgRGF0ZW4gZXJmb2xndCBnZW1cMzQ0XDMzNyBEU0dWTy4pIFRqIFQqClQqCihEaWVzZXMgRG9rdW1lbnQgaXN0IGVpbiBCZWlzcGllbCBmXDM3NHIgZGVuIEUtTWFpbC1Bc3Npc3RlbnRlbi4pIFRqIFQqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDcKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjQgMDAwMDAgbiAKMDAwMDAwMDEyMSAwMDAwMCBuIAowMDAwMDAwMjU3IDAwMDAwIG4gCjAwMDAwMDAzNTQgMDAwMDAgbiAKMDAwMDAwMDQ1NiAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDcgL1Jvb3QgMSAwIFIgL0luZm8gPDwgL1RpdGxlIChBbGxnZW1laW5lIFZlcnRyYWdzYmVkaW5ndW5nZW4pIC9Qcm9kdWNlciAoRS1NYWlsLUFzc2lzdGVudCBCZWlzcGllbCkgPj4gPj4Kc3RhcnR4cmVmCjEyODEKJSVFT0YK' };
  const PDF_EU = { source: 'upload', fileName: 'EU_Datenschutzanhang_Muster.pdf', size: 1447, uploadedAt: '2026-12-01T09:00:00.000Z', dataBase64: 'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiAvRjIgNSAwIFIgPj4gPj4gL0NvbnRlbnRzIDYgMCBSID4+CmVuZG9iago0IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNiAwIG9iago8PCAvTGVuZ3RoIDY1MSA+PgpzdHJlYW0KQlQKL0YyIDIwIFRmCjU2IDc3MCBUZAooQW5oYW5nIERhdGVuc2NodXR6IFwoRVVcKSkgVGoKL0YxIDExIFRmCjAgLTIyIFRkCihNdXN0ZXIgXDIyNiBBdWZ0cmFnc3ZlcmFyYmVpdHVuZyBuYWNoIEFydC4gMjggRFNHVk8pIFRqCjAgLTE0IFRkCkVUCjAuMTMgMC40NSAwLjU1IFJHIDIgdyA1NiA3MjggbSA1MzkgNzI4IGwgUwpCVAovRjEgMTEgVGYKNTYgNzAwIFRkCjE2IFRMCi9GMiAxMSBUZiAoMS4gR2VnZW5zdGFuZCkgVGogVCogL0YxIDExIFRmCihWZXJhcmJlaXR1bmcgdm9uIEtvbnRha3RkYXRlbiB6dXIgVmVydHJhZ3NhYndpY2tsdW5nLikgVGogVCoKVCoKL0YyIDExIFRmICgyLiBUZWNobmlzY2hlIHVuZCBvcmdhbmlzYXRvcmlzY2hlIE1hXDMzN25haG1lbikgVGogVCogL0YxIDExIFRmCihWZXJzY2hsXDM3NHNzZWx1bmcsIFp1Z3JpZmZza29udHJvbGxlLCBQcm90b2tvbGxpZXJ1bmcuKSBUaiBUKgpUKgovRjIgMTEgVGYgKDMuIFVudGVyYXVmdHJhZ3N2ZXJhcmJlaXRlcikgVGogVCogL0YxIDExIFRmCihOdXIgbmFjaCB2b3JoZXJpZ2VyIHNjaHJpZnRsaWNoZXIgWnVzdGltbXVuZy4pIFRqIFQqClQqCihEaWVzZXMgRG9rdW1lbnQgaXN0IGVpbiBCZWlzcGllbCBmXDM3NHIgZGVuIEUtTWFpbC1Bc3Npc3RlbnRlbi4pIFRqIFQqCkVUCmVuZHN0cmVhbQplbmRvYmoKeHJlZgowIDcKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjQgMDAwMDAgbiAKMDAwMDAwMDEyMSAwMDAwMCBuIAowMDAwMDAwMjU3IDAwMDAwIG4gCjAwMDAwMDAzNTQgMDAwMDAgbiAKMDAwMDAwMDQ1NiAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDcgL1Jvb3QgMSAwIFIgL0luZm8gPDwgL1RpdGxlIChBbmhhbmcgRGF0ZW5zY2h1dHogXChFVVwpKSAvUHJvZHVjZXIgKEUtTWFpbC1Bc3Npc3RlbnQgQmVpc3BpZWwpID4+ID4+CnN0YXJ0eHJlZgoxMTU4CiUlRU9GCg==' };

  const SIGNATUR = '<p>Mit freundlichen Grüßen<br>Ihr Vertragsteam</p>';

  const BLOCKS_STANDARD = {
    Kunde: '<p>Als Kunde profitieren Sie von unserem persönlichen Ansprechpartner im Kundenservice. Bei Fragen zum Vertrag erreichen Sie uns werktags von 8 bis 18 Uhr.</p>',
    Partner: '<p>Als Vertriebspartner erhalten Sie zusätzlich unsere aktuellen Partnerkonditionen. Provisionen werden quartalsweise abgerechnet.</p>',
    EU: '<p>Da Ihr Unternehmen seinen Sitz in einem anderen EU-Mitgliedstaat hat, gilt das Reverse-Charge-Verfahren. Bitte teilen Sie uns Ihre USt-IdNr. mit, falls noch nicht geschehen. Die weiteren Ansprechpartner haben wir in Kopie gesetzt:</p>{{EU_Liste}}',
    Intern: '<p>Interner Hinweis: Bitte die Kostenstelle im Feld „Produkt“ ergänzen und die Freigabe durch die Bereichsleitung dokumentieren.</p>',
  };

  EA.seed = {
    settings: {
      adminPasswordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
      partnerTypes: ['Kunde', 'Partner', 'EU', 'Intern'],
      crmLinks: [
        { label: 'Kundenakte öffnen', url: 'https://crm.example.com/kunden/{{Kundennummer}}' },
        { label: 'Neue Aktivität anlegen', url: 'https://crm.example.com/aktivitaet/neu?kunde={{Kundennummer}}&betreff={{Vorlage}}&datum={{Datum}}' },
        { label: 'Vertragsübersicht', url: 'https://crm.example.com/vertraege?kunde={{Kundennummer}}&produkt={{Produkt}}' },
      ],
      crmSummaryTemplate: [
        'Vorgang {{VorgangsID}}',
        'Vorlage: {{Vorlage}}',
        'Kundennummer: {{Kundennummer}}',
        'Produkt: {{Produkt}}',
        'Datum: {{Datum}}',
        'Gesprächspartner: {{Gespraechspartner}} ({{Gespraechspartnertyp}})',
        'Empfänger: {{Empfaenger}}',
        'Versandart: {{Modus}}',
        'Anhang: {{Anhang}}',
        'Erstellt: {{Zeitstempel}}',
      ].join('\n'),
      adminMail: {
        to: 'vertragsadministration@example.com',
        cc: '',
        subject: 'Neuer Vorgang {{Kundennummer}} – {{Vorlage}} ({{Datum}})',
        intro: '<p>Hallo Vertragsadministration,</p><p>bitte folgenden Vorgang im System anlegen. Die Kunden-E-Mail wurde mit dem unten genannten Anhang erstellt.</p>',
      },
    },

    templates: [
      {
        id: 'std_angebot', name: 'Vertragsunterlagen versenden', category: 'standard', partnerType: null, active: true, sortOrder: 10,
        contractNotes: [
          'Nur die aktuell gültige AVB-Version (Stand 12/2026) versenden.',
          'Preise und Rabatte müssen mit dem Angebot im CRM übereinstimmen.',
          'Bei Vertragswert über 50.000 € ist das Vier-Augen-Prinzip Pflicht.',
        ],
        processDescription: 'Der Kunde erhält die Vertragsunterlagen mit den AVB als PDF.\nNach Rücklauf der unterschriebenen Unterlagen wird der Vertrag im CRM aktiviert.\nDie Vertragsadministration legt den Vertrag im Abrechnungssystem an.',
        checklist: [
          { id: 'c1', text: 'Angebot ist im CRM freigegeben' },
          { id: 'c2', text: 'Bonität des Kunden wurde geprüft' },
          { id: 'c3', text: 'Ansprechpartner und E-Mail-Adresse sind verifiziert' },
          { id: 'c4', text: 'Vertragswert und Laufzeit stimmen mit dem Angebot überein' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Ihre Vertragsunterlagen zu {{Produkt}} – Kundennr. {{Kundennummer}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>vielen Dank für das Gespräch am {{Datum}}. Wie besprochen erhalten Sie anbei die Vertragsunterlagen für <b>{{Produkt}}</b> sowie unsere Allgemeinen Vertragsbedingungen.</p><p>Bitte senden Sie uns die unterschriebenen Unterlagen innerhalb von 14 Tagen zurück. Ihre Kundennummer für Rückfragen lautet <b>{{Kundennummer}}</b>.</p>' + SIGNATUR,
        },
        textBlocks: {}, euPairsAs: 'cc', pdf: PDF_AVB,
      },
      {
        id: 'std_kuendigung', name: 'Kündigungsbestätigung', category: 'standard', partnerType: null, active: true, sortOrder: 20,
        contractNotes: [
          'Kündigungsfrist im Vertrag prüfen – verspätete Kündigungen nur zum nächsten Termin bestätigen.',
          'Keine Rückgewinnungsangebote in diese E-Mail aufnehmen.',
        ],
        processDescription: 'Die Kündigung wird schriftlich bestätigt.\nDas Vertragsende wird im CRM eingetragen.\nDie Abrechnung erhält automatisch eine Kopie über die Administrations-E-Mail.',
        checklist: [
          { id: 'c1', text: 'Kündigung liegt schriftlich vor' },
          { id: 'c2', text: 'Kündigungsberechtigung der Person ist geprüft' },
          { id: 'c3', text: 'Vertragsende wurde berechnet' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Bestätigung Ihrer Kündigung – {{Produkt}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>hiermit bestätigen wir den Eingang Ihrer Kündigung für <b>{{Produkt}}</b> (Kundennr. {{Kundennummer}}). Der Vertrag endet zum {{Datum}}.</p><p>Wir bedauern Ihre Entscheidung und danken für die bisherige Zusammenarbeit.</p>' + SIGNATUR,
        },
        textBlocks: {}, euPairsAs: 'cc', pdf: { source: 'none' },
      },
      {
        id: 'ap_kunde', name: 'Rahmenvertrag Kunde', category: 'ansprechpartner', partnerType: 'Kunde', active: true, sortOrder: 30,
        contractNotes: [
          'Rahmenvertrag nur mit gültiger Kundennummer versenden.',
          'Mindestlaufzeit 24 Monate – abweichende Laufzeiten benötigen Freigabe.',
          'Sonderkonditionen ausschließlich über das Angebot, nicht in der E-Mail.',
        ],
        processDescription: 'Versand des Rahmenvertrags inklusive AVB.\nTextbaustein passend zum Gesprächspartnertyp wird automatisch eingefügt.\nNach Unterschrift: Vertrag im CRM auf „aktiv“ setzen und archivieren.',
        checklist: [
          { id: 'c1', text: 'Kundenstammdaten sind vollständig' },
          { id: 'c2', text: 'Rahmenvertrags-Nummer wurde im CRM vergeben' },
          { id: 'c3', text: 'Gesprächsnotiz ist im CRM hinterlegt' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Rahmenvertrag {{Produkt}} – Kundennr. {{Kundennummer}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>anbei erhalten Sie den Rahmenvertrag für <b>{{Produkt}}</b> auf Grundlage unseres Gesprächs vom {{Datum}}.</p>{{Textbaustein}}<p>Für Rückfragen stehen wir Ihnen jederzeit zur Verfügung.</p>' + SIGNATUR,
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: PDF_AVB,
      },
      {
        id: 'ap_partner', name: 'Kooperationsvereinbarung Partner', category: 'ansprechpartner', partnerType: 'Partner', active: true, sortOrder: 40,
        contractNotes: [
          'Partnerstatus muss im Partnerportal bestätigt sein.',
          'Provisionsmodell (Standard / Premium) vor Versand festlegen.',
        ],
        processDescription: 'Der Partner erhält die Kooperationsvereinbarung.\nNach Rücklauf wird der Partner im Partnerportal freigeschaltet.\nDie Administration legt die Provisionsstufe an.',
        checklist: [
          { id: 'c1', text: 'Partnerantrag liegt vollständig vor' },
          { id: 'c2', text: 'Provisionsmodell ist mit der Partnerbetreuung abgestimmt' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Ihre Kooperationsvereinbarung – {{Produkt}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>wir freuen uns auf die Zusammenarbeit. Anbei erhalten Sie die Kooperationsvereinbarung für <b>{{Produkt}}</b>.</p>{{Textbaustein}}' + SIGNATUR,
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: { source: 'none' },
      },
      {
        id: 'ap_eu', name: 'Vertrag EU-Geschäftskunde', category: 'ansprechpartner', partnerType: 'EU', active: true, sortOrder: 50,
        contractNotes: [
          'USt-IdNr. des Kunden muss qualifiziert bestätigt sein (BZSt).',
          'Alle weiteren Ansprechpartner des Kunden erhalten die E-Mail in Kopie.',
          'Der Datenschutzanhang (Art. 28 DSGVO) ist zwingend beizufügen.',
        ],
        processDescription: 'Versand an den Hauptansprechpartner, weitere Ansprechpartner automatisch in CC.\nDie Rechnung wird im Reverse-Charge-Verfahren gestellt.\nDie Administration prüft die USt-IdNr. vor Vertragsaktivierung.',
        checklist: [
          { id: 'c1', text: 'USt-IdNr. wurde qualifiziert bestätigt' },
          { id: 'c2', text: 'Alle Ansprechpartner des Kunden sind bekannt' },
          { id: 'c3', text: 'Vertragssprache ist mit dem Kunden abgestimmt' },
          { id: 'c4', text: 'Datenschutzanhang ist aktuell' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Vertrag {{Produkt}} – Kundennr. {{Kundennummer}}',
          bodyHtml: '<p>{{Briefanrede}},</p><p>wie am {{Datum}} besprochen, erhalten Sie anbei die Vertragsunterlagen für <b>{{Produkt}}</b> einschließlich des Datenschutzanhangs.</p>{{Textbaustein}}' + SIGNATUR,
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: PDF_EU,
      },
      {
        id: 'ap_intern', name: 'Interne Vertragsfreigabe', category: 'ansprechpartner', partnerType: 'Intern', active: true, sortOrder: 60,
        contractNotes: [
          'Nur für interne Empfänger – keine externen Adressen eintragen.',
          'Kostenstelle und Budgetverantwortung müssen benannt sein.',
        ],
        processDescription: 'Die Fachabteilung erhält die Unterlagen zur Freigabe.\nNach Freigabe wird der Vertrag von der Vertragsadministration angelegt.',
        checklist: [
          { id: 'c1', text: 'Kostenstelle ist bekannt' },
          { id: 'c2', text: 'Budgetfreigabe liegt vor' },
        ],
        mail: {
          to: '{{Email}}', cc: '',
          subject: 'Bitte um Freigabe: {{Produkt}} (Kundennr. {{Kundennummer}})',
          bodyHtml: '<p>Hallo {{Gespraechspartner}},</p><p>bitte gib den Vertrag für <b>{{Produkt}}</b> bis zum {{Datum}} frei.</p>{{Textbaustein}}<p>Danke und viele Grüße</p>',
        },
        textBlocks: BLOCKS_STANDARD, euPairsAs: 'cc', pdf: { source: 'none' },
      },
    ],
  };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.storage – eine API, zwei Backends: SharePoint-Listen (zentral) oder localStorage (lokale Tests) */
(function (EA) {
  'use strict';
  const U = EA.util;
  const SP = EA.sp;

  const CFG = Object.assign({ siteUrl: '', templatesList: 'EmailTemplates', archiveList: 'EmailArchiv', forceLocal: false }, window.EA_CONFIG || {});
  const LS = { templates: 'ea.v1.templates', settings: 'ea.v1.settings', archive: 'ea.v1.archive' };
  const SETTINGS_KEY = '__settings';

  const state = {
    mode: 'local',          // 'sharepoint' | 'local'
    message: '',            // Hinweis für die Statusanzeige
    needsSetup: false,      // SharePoint-Liste leer → Admin soll Daten anlegen
    spIds: new Map(),       // TemplateKey → Listen-Element-ID
    settingsSpId: null,
    pdfCache: new Map(),
  };

  /* ---------- localStorage mit Fallback auf Speicher im RAM ---------- */
  const mem = {};
  const ls = {
    get(k) { try { const v = localStorage.getItem(k); return v == null ? mem[k] : JSON.parse(v); } catch (e) { return mem[k]; } },
    set(k, v) {
      mem[k] = v;
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch (e) {
        if (e && (e.name === 'QuotaExceededError' || e.code === 22)) throw new Error('Browserspeicher voll – PDFs bitte kleiner halten oder auf SharePoint arbeiten.');
      }
    },
  };

  /** Template ohne Binärdaten (für ConfigJson) */
  function stripForList(tpl) {
    const c = U.clone(tpl);
    if (c.pdf) delete c.pdf.dataBase64;
    return c;
  }

  function normalizeTemplate(t) {
    const d = {
      id: '', name: 'Neues Template', category: 'standard', partnerType: null, active: true, sortOrder: 100,
      contractNotes: [], processDescription: '', checklist: [],
      mail: { to: '{{Email}}', cc: '', subject: '', bodyHtml: '' },
      textBlocks: {}, euPairsAs: 'cc', pdf: { source: 'none' },
    };
    const o = Object.assign(d, t || {});
    o.mail = Object.assign({ to: '', cc: '', subject: '', bodyHtml: '' }, o.mail || {});
    o.pdf = Object.assign({ source: 'none' }, o.pdf || {});
    o.checklist = (o.checklist || []).map((c) => (typeof c === 'string' ? { id: U.uuid().slice(0, 8), text: c } : c));
    return o;
  }

  function normalizeSettings(s) {
    const seed = (EA.seed && EA.seed.settings) || {};
    const o = Object.assign({}, U.clone(seed), s || {});
    if (!Array.isArray(o.crmLinks)) o.crmLinks = [];
    while (o.crmLinks.length < 3) o.crmLinks.push({ label: '', url: '' });
    if (!Array.isArray(o.partnerTypes) || !o.partnerTypes.length) o.partnerTypes = ['Kunde', 'Partner', 'EU', 'Intern'];
    o.adminMail = Object.assign({ to: '', cc: '', subject: '', intro: '' }, o.adminMail || {});
    return o;
  }

  const sortTemplates = (list) => list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, 'de'));

  /* ---------- Initialisierung ---------- */
  async function init() {
    if (!CFG.forceLocal && SP.isSharePointHost()) {
      try {
        SP.setSite(SP.detectSiteUrl(CFG.siteUrl));
        await SP.ping();
        await SP.request(`/_api/web/lists/getbytitle('${CFG.templatesList}')?$select=Id`);
        state.mode = 'sharepoint';
        state.message = 'Zentrale Daten aus SharePoint: ' + SP.getSite();
      } catch (e) {
        state.mode = 'local';
        state.message = `SharePoint erkannt, aber Liste „${CFG.templatesList}“ nicht erreichbar (${e.message}). Lokaler Modus aktiv.`;
      }
    } else {
      state.mode = 'local';
      state.message = 'Lokaler Testmodus: Daten liegen nur in diesem Browser.';
    }
    return loadAll();
  }

  async function loadAll() {
    if (state.mode === 'sharepoint') return loadSp();
    let templates = ls.get(LS.templates);
    let settings = ls.get(LS.settings);
    if (!templates || !settings) {
      templates = U.clone((EA.seed && EA.seed.templates) || []);
      settings = U.clone((EA.seed && EA.seed.settings) || {});
      ls.set(LS.templates, templates);
      ls.set(LS.settings, settings);
    }
    return { templates: sortTemplates(templates.map(normalizeTemplate)), settings: normalizeSettings(settings) };
  }

  async function loadSp() {
    const items = await SP.getItems(CFG.templatesList, '$select=Id,Title,TemplateKey,Category,PartnerType,SortOrder,IsActive,ConfigJson,PdfFileName,PdfUrl&$top=500');
    state.spIds.clear();
    state.settingsSpId = null;
    let settings = null;
    const templates = [];
    items.forEach((it) => {
      let cfg = {};
      try { cfg = it.ConfigJson ? JSON.parse(it.ConfigJson) : {}; } catch (e) { console.warn('ConfigJson ungültig in Element', it.Id); }
      if (it.TemplateKey === SETTINGS_KEY || it.Category === SETTINGS_KEY) { settings = cfg; state.settingsSpId = it.Id; return; }
      const t = normalizeTemplate(Object.assign({
        id: it.TemplateKey || 'tpl_' + it.Id,
        name: it.Title,
        category: it.Category || 'standard',
        partnerType: it.PartnerType || null,
        sortOrder: it.SortOrder,
        active: it.IsActive !== false,
      }, cfg));
      if (it.PdfUrl && (!t.pdf || t.pdf.source === 'none')) t.pdf = { source: 'url', url: it.PdfUrl, fileName: it.PdfFileName || it.PdfUrl.split('/').pop() };
      state.spIds.set(t.id, it.Id);
      templates.push(t);
    });
    state.needsSetup = !settings && !templates.length;
    return { templates: sortTemplates(templates), settings: normalizeSettings(settings) };
  }

  /* ---------- Templates ---------- */
  async function saveTemplate(tpl) {
    tpl = normalizeTemplate(tpl);
    if (!tpl.id) tpl.id = 'tpl_' + U.uuid().slice(0, 8);
    if (state.mode === 'sharepoint') {
      const configJson = JSON.stringify(stripForList(tpl));
      if (configJson.length > MAX_NOTE) throw new Error(`Template zu groß für die Listenspalte (${configJson.length} Zeichen, max. ${MAX_NOTE}). Bitte Texte kürzen.`);
      const fields = {
        Title: tpl.name, TemplateKey: tpl.id, Category: tpl.category, PartnerType: tpl.partnerType || '',
        SortOrder: Number(tpl.sortOrder) || 0, IsActive: !!tpl.active,
        ConfigJson: configJson,
        PdfFileName: tpl.pdf.source !== 'none' ? (tpl.pdf.fileName || '') : '',
        PdfUrl: tpl.pdf.source === 'url' ? (tpl.pdf.url || '') : '',
      };
      const spId = state.spIds.get(tpl.id);
      if (spId) await SP.updateItem(CFG.templatesList, spId, fields);
      else { const r = await SP.addItem(CFG.templatesList, fields); state.spIds.set(tpl.id, r.Id || r.ID); }
      state.needsSetup = false;
      return tpl;
    }
    const list = (ls.get(LS.templates) || []).filter((t) => t.id !== tpl.id);
    list.push(tpl);
    ls.set(LS.templates, list);
    return tpl;
  }

  async function deleteTemplate(id) {
    if (state.mode === 'sharepoint') {
      const spId = state.spIds.get(id);
      if (spId) await SP.deleteItem(CFG.templatesList, spId);
      state.spIds.delete(id);
      return;
    }
    ls.set(LS.templates, (ls.get(LS.templates) || []).filter((t) => t.id !== id));
  }

  async function saveSettings(settings) {
    if (state.mode === 'sharepoint') {
      const fields = { Title: 'Einstellungen (nicht löschen)', TemplateKey: SETTINGS_KEY, Category: SETTINGS_KEY, ConfigJson: JSON.stringify(settings), IsActive: false };
      if (state.settingsSpId) await SP.updateItem(CFG.templatesList, state.settingsSpId, fields);
      else { const r = await SP.addItem(CFG.templatesList, fields); state.settingsSpId = r.Id || r.ID; }
      state.needsSetup = false;
      return settings;
    }
    ls.set(LS.settings, settings);
    return settings;
  }

  /* ---------- PDFs ---------- */
  /** file: { name, bytes:Uint8Array } – ersetzt ein vorhandenes PDF */
  async function setPdfUpload(tpl, file) {
    tpl = normalizeTemplate(tpl);
    state.pdfCache.delete(tpl.id);
    if (state.mode === 'sharepoint') {
      if (!state.spIds.get(tpl.id)) tpl = await saveTemplate(tpl);
      const spId = state.spIds.get(tpl.id);
      const existing = await SP.listAttachments(CFG.templatesList, spId);
      for (const a of existing) await SP.deleteAttachment(CFG.templatesList, spId, a.FileName);
      await SP.addAttachment(CFG.templatesList, spId, file.name, file.bytes.buffer.slice(file.bytes.byteOffset, file.bytes.byteOffset + file.bytes.byteLength));
      tpl.pdf = { source: 'upload', fileName: file.name, size: file.bytes.length, uploadedAt: new Date().toISOString() };
    } else {
      tpl.pdf = { source: 'upload', fileName: file.name, size: file.bytes.length, uploadedAt: new Date().toISOString(), dataBase64: U.bytesToBase64(file.bytes) };
    }
    return saveTemplate(tpl);
  }

  async function setPdfUrl(tpl, url) {
    tpl = normalizeTemplate(tpl);
    state.pdfCache.delete(tpl.id);
    if (state.mode === 'sharepoint' && tpl.pdf.source === 'upload' && state.spIds.get(tpl.id)) {
      const spId = state.spIds.get(tpl.id);
      const existing = await SP.listAttachments(CFG.templatesList, spId);
      for (const a of existing) await SP.deleteAttachment(CFG.templatesList, spId, a.FileName);
    }
    const name = decodeURIComponent(String(url).split('?')[0].split('/').pop() || 'dokument.pdf');
    tpl.pdf = { source: 'url', url: url.trim(), fileName: name };
    return saveTemplate(tpl);
  }

  async function removePdf(tpl) {
    tpl = normalizeTemplate(tpl);
    state.pdfCache.delete(tpl.id);
    if (state.mode === 'sharepoint' && state.spIds.get(tpl.id) && tpl.pdf.source === 'upload') {
      const spId = state.spIds.get(tpl.id);
      const existing = await SP.listAttachments(CFG.templatesList, spId);
      for (const a of existing) await SP.deleteAttachment(CFG.templatesList, spId, a.FileName);
    }
    tpl.pdf = { source: 'none' };
    return saveTemplate(tpl);
  }

  /** Liefert die PDF-Bytes des Templates oder null */
  async function getPdfBytes(tpl) {
    if (!tpl || !tpl.pdf || tpl.pdf.source === 'none') return null;
    const cacheKey = tpl.id + '|' + (tpl.pdf.fileName || '') + '|' + (tpl.pdf.url || '') + '|' + (tpl.pdf.uploadedAt || '');
    if (state.pdfCache.has(cacheKey)) return state.pdfCache.get(cacheKey);
    let bytes = null;
    if (tpl.pdf.source === 'upload') {
      if (tpl.pdf.dataBase64) bytes = U.base64ToBytes(tpl.pdf.dataBase64);
      else if (state.mode === 'sharepoint') bytes = await SP.getAttachmentBytes(CFG.templatesList, state.spIds.get(tpl.id), tpl.pdf.fileName);
      else throw new Error('PDF-Daten fehlen');
    } else if (tpl.pdf.source === 'url') {
      if (/^data:application\/pdf;base64,/i.test(tpl.pdf.url)) bytes = U.base64ToBytes(tpl.pdf.url.split(',')[1]);
      else bytes = await SP.getFileBytes(tpl.pdf.url);
    }
    if (bytes) state.pdfCache.set(cacheKey, bytes);
    return bytes;
  }

  /* ---------- Archiv ---------- */
  const MAX_NOTE = 60000; // mehrzeilige Textspalten fassen ca. 64.000 Zeichen

  /** Protokoll-JSON so kürzen, dass es in eine Textspalte passt */
  function compactProtocol(record) {
    let json = JSON.stringify(record);
    if (json.length <= MAX_NOTE) return json;
    const r = U.clone(record);
    r.mails.forEach((m, i) => { if (i > 0 && m.kind !== 'admin') delete m.text; });
    r.mails = r.mails.map((m) => Object.assign({}, m, { text: m.text ? m.text.slice(0, 4000) : undefined }));
    json = JSON.stringify(r);
    if (json.length <= MAX_NOTE) return json;
    r.mails = r.mails.slice(0, 1).concat(r.mails.filter((m) => m.kind === 'admin'));
    r.truncated = true;
    return JSON.stringify(r).slice(0, MAX_NOTE);
  }

  async function archive(record) {
    if (state.mode === 'sharepoint') {
      const r = await SP.addItem(CFG.archiveList, {
        Title: record.id,
        Kundennummer: record.fields.kundennummer || '',
        Produkt: record.fields.produkt || '',
        Vorgangsdatum: record.fields.datumIso ? record.fields.datumIso + 'T12:00:00Z' : null,
        Gespraechspartner: record.mode === 'series' ? `${record.recipients.length} Empfänger (Serie)` : (record.fields.gespraechspartner || ''),
        Gespraechspartnertyp: record.fields.typ || '',
        Vorlage: record.template.name,
        Modus: record.mode === 'series' ? 'Serie' : 'Einzel',
        Empfaengeranzahl: record.recipients.length,
        AdminMailErstellt: !!record.adminMail,
        Protokoll: compactProtocol(record),
      });
      return { where: 'SharePoint-Liste „' + CFG.archiveList + '“', itemId: r && (r.Id || r.ID) };
    }
    const list = ls.get(LS.archive) || [];
    list.unshift(record);
    ls.set(LS.archive, list.slice(0, 200));
    return { where: 'Browserspeicher (lokal)', itemId: null };
  }

  async function listArchive() {
    if (state.mode === 'sharepoint') {
      const items = await SP.getItems(CFG.archiveList, '$select=Id,Title,Kundennummer,Produkt,Vorgangsdatum,Gespraechspartner,Gespraechspartnertyp,Vorlage,Modus,Empfaengeranzahl,Created,Author/Title&$expand=Author&$orderby=Created desc&$top=100');
      return items.map((it) => ({
        id: it.Title, kundennummer: it.Kundennummer, produkt: it.Produkt, datum: it.Vorgangsdatum ? U.isoToDe(it.Vorgangsdatum) : '',
        partner: it.Gespraechspartner, typ: it.Gespraechspartnertyp, vorlage: it.Vorlage, modus: it.Modus,
        anzahl: it.Empfaengeranzahl, erstellt: it.Created ? U.stamp(new Date(it.Created)) : '', von: it.Author ? it.Author.Title : '', spId: it.Id,
      }));
    }
    return (ls.get(LS.archive) || []).map((r) => ({
      id: r.id, kundennummer: r.fields.kundennummer, produkt: r.fields.produkt, datum: U.isoToDe(r.fields.datumIso),
      partner: r.mode === 'series' ? `${r.recipients.length} Empfänger (Serie)` : r.fields.gespraechspartner, typ: r.fields.typ,
      vorlage: r.template.name, modus: r.mode === 'series' ? 'Serie' : 'Einzel', anzahl: r.recipients.length,
      erstellt: U.stamp(new Date(r.createdAt)), von: '', record: r,
    }));
  }

  async function getArchiveRecord(entry) {
    if (entry.record) return entry.record;
    const it = await SP.request(`/_api/web/lists/getbytitle('${CFG.archiveList}')/items(${entry.spId})?$select=Protokoll`);
    return JSON.parse(it.Protokoll);
  }

  /* ---------- Export / Import ---------- */
  async function exportJson(data) {
    const templates = [];
    for (const t of data.templates) {
      const c = U.clone(t);
      if (c.pdf && c.pdf.source === 'upload' && !c.pdf.dataBase64) {
        try { const b = await getPdfBytes(t); if (b) c.pdf.dataBase64 = U.bytesToBase64(b); } catch (e) { console.warn('PDF nicht exportiert', t.id, e); }
      }
      templates.push(c);
    }
    return { format: 'email-assistent-export', version: 1, exportedAt: new Date().toISOString(), source: state.mode, settings: data.settings, templates };
  }

  /** replace:true → vorhandene Templates, die nicht im Import sind, werden gelöscht */
  async function importJson(obj, opts) {
    if (!obj || !Array.isArray(obj.templates)) throw new Error('Keine gültige Exportdatei (templates fehlt).');
    opts = opts || {};
    if (opts.replace) {
      const current = await loadAll();
      const keep = new Set(obj.templates.map((t) => t.id));
      for (const t of current.templates) if (!keep.has(t.id)) await deleteTemplate(t.id);
    }
    for (const raw of obj.templates) {
      const t = normalizeTemplate(raw);
      const b64 = t.pdf && t.pdf.dataBase64;
      if (t.pdf.source === 'upload' && b64) {
        if (state.mode === 'sharepoint') {
          const pdfMeta = t.pdf; t.pdf = { source: 'none' };
          const saved = await saveTemplate(t);
          await setPdfUpload(saved, { name: pdfMeta.fileName || 'dokument.pdf', bytes: U.base64ToBytes(b64) });
          continue;
        }
      }
      await saveTemplate(t);
    }
    if (obj.settings) await saveSettings(normalizeSettings(obj.settings));
    return loadAll();
  }

  EA.storage = {
    CFG, init, loadAll, saveTemplate, deleteTemplate, saveSettings, setPdfUpload, setPdfUrl, removePdf, getPdfBytes,
    archive, listArchive, getArchiveRecord, exportJson, importJson, normalizeTemplate, normalizeSettings,
    get mode() { return state.mode; },
    get message() { return state.message; },
    get needsSetup() { return state.needsSetup; },
  };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.state – Zustand des aktuellen Vorgangs, Freischaltregeln, kleine UI-Bausteine (Icon, Modal) */
(function (EA) {
  'use strict';
  const U = EA.util;

  function newVorgang() {
    return {
      id: 'VG-' + U.stampCompact() + '-' + U.uuid().slice(0, 4).toUpperCase(),
      createdAt: new Date().toISOString(),
      category: 'standard',
      typeFilter: '',
      search: '',
      templateId: null,
      checks: {},
      checksConfirmedAt: null,
      mode: 'single',
      fields: { kundennummer: '', produkt: '', datumIso: U.todayIso(), gespraechspartner: '', anrede: '', typ: '', email: '' },
      euPairs: [{ name: '', email: '' }],
      csv: null,            // { fileName, analysis }
      mails: null,          // { main:[Mail], admin:Mail|null }
      mailsSig: '',
      adminEnabled: false,
      seriesIdx: 0,
      opened: {},           // Mail-ID → Zeitstempel „in Outlook geöffnet“
      archived: null,
      crmText: null,
    };
  }

  const listeners = {};
  const S = {
    data: { templates: [], settings: {} },
    v: newVorgang(),
    step: 1,
    view: 'vorgang',
    admin: { loggedIn: false },

    on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); },
    emit(evt, payload) { (listeners[evt] || []).forEach((fn) => fn(payload)); },

    reset() { S.v = newVorgang(); S.step = 1; S.emit('reset'); S.emit('change'); },

    template() { return S.data.templates.find((t) => t.id === S.v.templateId) || null; },
    activeTemplates() { return S.data.templates.filter((t) => t.active); },

    /* ---------- Freischaltregeln ---------- */
    checklistDone() {
      const t = S.template();
      if (!t) return false;
      return t.checklist.every((c) => S.v.checks[c.id]);
    },
    validateData() {
      const v = S.v, f = v.fields, errors = {};
      if (!f.kundennummer.trim()) errors.kundennummer = 'Bitte die Kundennummer angeben.';
      if (!f.produkt.trim()) errors.produkt = 'Bitte das Produkt angeben.';
      if (!f.datumIso) errors.datumIso = 'Bitte ein Datum wählen.';
      if (!f.typ) errors.typ = 'Bitte den Gesprächspartnertyp wählen.';
      if (v.mode === 'single') {
        if (!f.gespraechspartner.trim()) errors.gespraechspartner = 'Bitte den Namen angeben.';
        if (!f.email.trim()) errors.email = 'Bitte die E-Mail-Adresse angeben.';
        else if (!U.isEmail(f.email)) errors.email = 'Das ist keine gültige E-Mail-Adresse.';
      } else {
        const a = v.csv && v.csv.analysis;
        if (!a || a.headerError || !a.validCount) errors.csv = 'Bitte eine CSV-Datei mit mindestens einem gültigen Empfänger laden.';
      }
      if (f.typ === 'EU') {
        v.euPairs.forEach((p, i) => {
          const any = p.name.trim() || p.email.trim();
          if (!any) return;
          if (!p.name.trim()) errors['eu_name_' + i] = 'Name fehlt.';
          if (!U.isEmail(p.email)) errors['eu_email_' + i] = p.email.trim() ? 'Ungültige E-Mail.' : 'E-Mail fehlt.';
        });
      }
      return errors;
    },
    dataValid() { return Object.keys(S.validateData()).length === 0; },
    canEnter(step) {
      if (step <= 1) return true;
      if (step === 2) return !!S.template();
      if (step === 3) return S.canEnter(2) && S.checklistDone();
      if (step === 4) return S.canEnter(3) && S.dataValid();
      if (step === 5) return S.canEnter(4) && !!S.v.mails;
      return false;
    },
    isDone(step) {
      if (step === 1) return !!S.template();
      if (step === 2) return S.checklistDone();
      if (step === 3) return S.canEnter(4);
      if (step === 4) return Object.keys(S.v.opened).length > 0;
      if (step === 5) return !!S.v.archived;
      return false;
    },
    /** Signatur der Eingaben – ändert sie sich, werden E-Mails neu erzeugt */
    dataSignature() {
      const v = S.v;
      return JSON.stringify([v.templateId, v.mode, v.fields, v.fields.typ === 'EU' ? v.euPairs : [], v.csv && v.csv.analysis && v.csv.analysis.records.filter((r) => r.valid).map((r) => r.data)]);
    },
    validRecipients() {
      const v = S.v;
      if (v.mode === 'single') return [{ name: v.fields.gespraechspartner, email: v.fields.email }];
      const a = v.csv && v.csv.analysis;
      return a ? a.records.filter((r) => r.valid).map((r) => ({ name: [r.data.Titel, r.data.Vorname, r.data.Nachname].filter(Boolean).join(' '), email: r.data.Email, row: r.data })) : [];
    },
    euPairsFilled() {
      return S.v.fields.typ === 'EU' ? S.v.euPairs.filter((p) => p.name.trim() && U.isEmail(p.email)) : [];
    },
  };

  /* ---------- UI-Bausteine ---------- */
  const icon = (name, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /** Einfache Modalbox. Rückgabe: Promise mit dem Wert des geklickten Buttons */
  function modal(opts) {
    return new Promise((resolve) => {
      const host = document.getElementById('modal');
      const box = host.querySelector('.modal');
      box.className = 'modal' + (opts.wide ? ' modal-wide' : '');
      box.innerHTML = `
        <header class="modal-head"><h2 id="modal-title">${U.escapeHtml(opts.title || '')}</h2>
          <button class="btn btn-ghost btn-icon" data-close aria-label="Schließen">${icon('x')}</button></header>
        <div class="modal-body">${opts.html || ''}</div>
        <footer class="modal-foot">${(opts.buttons || [{ label: 'OK', value: true, primary: true }]).map((b, i) =>
          `<button class="btn ${b.primary ? 'btn-primary' : ''} ${b.danger ? 'btn-danger' : ''}" data-idx="${i}" type="${b.submit ? 'submit' : 'button'}">${U.escapeHtml(b.label)}</button>`).join('')}</footer>`;
      host.hidden = false;
      const prevFocus = document.activeElement;
      const close = (val) => {
        host.hidden = true; box.innerHTML = ''; document.removeEventListener('keydown', onKey);
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(val);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') close(undefined);
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
          const p = (opts.buttons || []).findIndex((b) => b.primary);
          if (p >= 0) { e.preventDefault(); click(p); }
        }
      };
      const click = (i) => {
        const b = (opts.buttons || [{ value: true }])[i];
        if (b.onClick) {
          const r = b.onClick(box);
          if (r === false) return;
          if (r && r.then) { r.then((ok) => { if (ok !== false) close(b.value); }); return; }
        }
        close(b.value);
      };
      box.querySelectorAll('[data-idx]').forEach((btn) => btn.addEventListener('click', () => click(Number(btn.dataset.idx))));
      box.querySelector('[data-close]').addEventListener('click', () => close(undefined));
      host.onclick = (e) => { if (e.target === host) close(undefined); };
      document.addEventListener('keydown', onKey);
      if (opts.onOpen) opts.onOpen(box);
      const first = box.querySelector('input, textarea, select') || box.querySelector('.modal-foot .btn-primary');
      if (first) setTimeout(() => first.focus(), 30);
    });
  }

  function confirmBox(title, text, okLabel, danger) {
    return modal({ title, html: `<p>${U.escapeHtml(text)}</p>`, buttons: [{ label: 'Abbrechen', value: false }, { label: okLabel || 'OK', value: true, primary: !danger, danger: !!danger }] });
  }

  /** Kopf eines Schritts */
  function stepHead(n, title, lead) {
    return `<header class="step-head"><p class="eyebrow">Schritt ${n} von 5</p><h1>${U.escapeHtml(title)}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</header>`;
  }

  /** Fußleiste mit Zurück/Weiter */
  function stepNav(n, nextLabel, nextEnabled, hint) {
    return `<footer class="step-nav">
      ${n > 1 ? `<button class="btn" type="button" data-go="${n - 1}">${icon('left')}Zurück</button>` : '<span></span>'}
      <div class="step-nav-end">${hint ? `<span class="step-nav-hint">${hint}</span>` : ''}
      ${n < 5 ? `<button class="btn btn-primary btn-lg" type="button" data-go="${n + 1}" ${nextEnabled ? '' : 'disabled'}>${U.escapeHtml(nextLabel)}${icon('right')}</button>` : ''}</div>
    </footer>`;
  }

  EA.state = S;
  EA.ui = { icon, modal, confirmBox, stepHead, stepNav, newVorgang };
})(window.EA = window.EA || {});

</script>
<script>
/* EA.editor – kleiner Rich-Text-Editor (contenteditable) mit Platzhalter-Einfügen und HTML-Ansicht */
(function (EA) {
  'use strict';
  const U = EA.util;
  const icon = EA.ui.icon;

  const BTN = [
    { cmd: 'bold', label: '<b>F</b>', title: 'Fett (Strg+B)' },
    { cmd: 'italic', label: '<i>K</i>', title: 'Kursiv (Strg+I)' },
    { cmd: 'underline', label: '<u>U</u>', title: 'Unterstrichen (Strg+U)' },
    { sep: true },
    { cmd: 'insertUnorderedList', label: '•&thinsp;≡', title: 'Aufzählung' },
    { cmd: 'insertOrderedList', label: '1.&thinsp;≡', title: 'Nummerierung' },
    { cmd: 'createLink', label: icon('link'), title: 'Link einfügen' },
    { cmd: 'removeFormat', label: 'T<sub>x</sub>', title: 'Formatierung entfernen' },
  ];

  /**
   * opts: { html, onChange(html), placeholders: bool|array, minHeight, label }
   */
  function create(host, opts) {
    opts = opts || {};
    const phList = opts.placeholders === false ? [] : (Array.isArray(opts.placeholders) ? opts.placeholders : EA.ph.CATALOG.map((c) => c.key));
    host.classList.add('rte');
    host.innerHTML = `
      <div class="rte-bar" role="toolbar" aria-label="Formatierung">
        ${BTN.map((b) => b.sep ? '<span class="rte-sep"></span>' : `<button type="button" class="rte-btn" data-cmd="${b.cmd}" title="${b.title}" aria-label="${b.title}">${b.label}</button>`).join('')}
        ${phList.length ? `<span class="rte-sep"></span><select class="rte-ph" aria-label="Platzhalter einfügen"><option value="">{{ }} Platzhalter einfügen …</option>${phList.map((k) => `<option value="${k}">{{${k}}}</option>`).join('')}</select>` : ''}
        <span class="rte-grow"></span>
        <button type="button" class="rte-btn rte-src" data-src title="HTML-Quelltext anzeigen" aria-pressed="false">&lt;/&gt;</button>
      </div>
      <div class="rte-area" contenteditable="true" role="textbox" aria-multiline="true" ${opts.label ? `aria-label="${U.escapeHtml(opts.label)}"` : ''} style="min-height:${opts.minHeight || 180}px"></div>
      <textarea class="textarea mono rte-code" hidden spellcheck="false" style="min-height:${opts.minHeight || 180}px"></textarea>`;
    const area = host.querySelector('.rte-area');
    const code = host.querySelector('.rte-code');
    const srcBtn = host.querySelector('[data-src]');
    area.innerHTML = U.sanitizeHtml(opts.html || '');
    let savedRange = null;
    let srcMode = false;

    const changed = () => { if (opts.onChange) opts.onChange(api.getHtml()); };
    const saveRange = () => {
      const sel = window.getSelection();
      if (sel.rangeCount && area.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
    };
    const restoreRange = () => {
      area.focus();
      if (savedRange) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange); }
    };

    host.querySelectorAll('.rte-btn[data-cmd]').forEach((b) => {
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => {
        if (srcMode) return;
        const cmd = b.dataset.cmd;
        if (cmd === 'createLink') {
          saveRange();
          const url = window.prompt('Adresse des Links (https://…, mailto:…):', 'https://');
          restoreRange();
          if (url && /^(https?:|mailto:|tel:|\{\{)/i.test(url.trim())) document.execCommand('createLink', false, url.trim());
        } else {
          document.execCommand(cmd, false, null);
        }
        changed();
      });
    });

    const phSel = host.querySelector('.rte-ph');
    if (phSel) {
      phSel.addEventListener('mousedown', saveRange);
      phSel.addEventListener('focus', saveRange);
      phSel.addEventListener('change', () => {
        const k = phSel.value;
        phSel.value = '';
        if (!k) return;
        api.insertText(`{{${k}}}`);
      });
    }

    area.addEventListener('input', changed);
    area.addEventListener('keyup', saveRange);
    area.addEventListener('mouseup', saveRange);
    area.addEventListener('blur', saveRange);
    area.addEventListener('paste', (e) => {
      const cd = e.clipboardData;
      if (!cd) return;
      e.preventDefault();
      const html = cd.getData('text/html');
      if (html) document.execCommand('insertHTML', false, U.sanitizeHtml(html.replace(/<\!--[\s\S]*?-->/g, '')));
      else document.execCommand('insertText', false, cd.getData('text/plain'));
      changed();
    });

    srcBtn.addEventListener('click', () => {
      srcMode = !srcMode;
      srcBtn.setAttribute('aria-pressed', String(srcMode));
      if (srcMode) { code.value = area.innerHTML; area.hidden = true; code.hidden = false; code.focus(); }
      else { area.innerHTML = U.sanitizeHtml(code.value); code.hidden = true; area.hidden = false; changed(); }
      host.querySelectorAll('.rte-btn[data-cmd], .rte-ph').forEach((b) => { b.disabled = srcMode; });
    });
    code.addEventListener('input', () => { if (opts.onChange) opts.onChange(U.sanitizeHtml(code.value)); });

    const api = {
      el: area,
      getHtml() { return U.sanitizeHtml(srcMode ? code.value : area.innerHTML); },
      setHtml(h) { area.innerHTML = U.sanitizeHtml(h || ''); code.value = area.innerHTML; },
      insertText(text) {
        if (srcMode) {
          const s = code.selectionStart, e = code.selectionEnd;
          code.value = code.value.slice(0, s) + text + code.value.slice(e);
          code.selectionStart = code.selectionEnd = s + text.length;
          code.dispatchEvent(new Event('input'));
          return;
        }
        restoreRange();
        if (!savedRange) { const r = document.createRange(); r.selectNodeContents(area); r.collapse(false); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        document.execCommand('insertText', false, text);
        saveRange();
        changed();
      },
      focus() { area.focus(); },
    };
    return api;
  }

  /** Platzhalter-Chips, die in ein Input/Textarea (am Cursor) einfügen */
  function chipBar(keys, target) {
    const wrap = document.createElement('div');
    wrap.className = 'ph-chips';
    wrap.innerHTML = keys.map((k) => `<button type="button" class="ph-chip" data-k="${k}">{{${k}}}</button>`).join('');
    wrap.addEventListener('mousedown', (e) => { if (e.target.closest('.ph-chip')) e.preventDefault(); });
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('.ph-chip');
      if (!b) return;
      const el = typeof target === 'function' ? target() : target;
      if (!el) return;
      const t = `{{${b.dataset.k}}}`;
      const s = el.selectionStart != null ? el.selectionStart : el.value.length;
      const en = el.selectionEnd != null ? el.selectionEnd : el.value.length;
      el.value = el.value.slice(0, s) + t + el.value.slice(en);
      el.focus();
      el.selectionStart = el.selectionEnd = s + t.length;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    return wrap;
  }

  EA.editor = { create, chipBar };
})(window.EA = window.EA || {});

</script>
<script>
/* Schritt 1 – Vorlage wählen, Vertragshinweise und Prozessbeschreibung anzeigen */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;

  function pdfBadge(t, big) {
    if (!t.pdf || t.pdf.source === 'none') return '';
    const name = t.pdf.fileName || 'PDF';
    return `<span class="badge badge-pdf${big ? ' badge-lg' : ''}" title="Standard-PDF: ${U.escapeHtml(name)}">${icon('file')}${big ? U.escapeHtml(name) + (t.pdf.size ? ' · ' + U.formatBytes(t.pdf.size) : '') : 'PDF'}</span>`;
  }

  function render(el) {
    const v = S.v;
    const all = S.activeTemplates();
    const nStd = all.filter((t) => t.category === 'standard').length;
    const nAp = all.length - nStd;
    el.innerHTML = `
      ${ui.stepHead(1, 'Vorlage wählen', 'Standard-Vorlagen gelten für jeden Ansprechpartner. Ansprechpartner-Vorlagen enthalten Textbausteine je nach Typ.')}
      <div class="toolbar">
        <div class="segmented" role="tablist" aria-label="Art der Vorlage">
          <button type="button" role="tab" data-cat="standard" aria-selected="${v.category === 'standard'}">Standard-Templates <span class="count">${nStd}</span></button>
          <button type="button" role="tab" data-cat="ansprechpartner" aria-selected="${v.category === 'ansprechpartner'}">Ansprechpartner-Templates <span class="count">${nAp}</span></button>
        </div>
        <div class="chips" id="s1-types" ${v.category === 'ansprechpartner' ? '' : 'hidden'}>
          <button type="button" class="chip" data-type="" aria-pressed="${!v.typeFilter}">Alle</button>
          ${S.data.settings.partnerTypes.map((p) => `<button type="button" class="chip" data-type="${U.escapeHtml(p)}" aria-pressed="${v.typeFilter === p}">${U.escapeHtml(p)}</button>`).join('')}
        </div>
        <label class="search">${icon('search')}<input class="input" type="search" id="s1-search" placeholder="Vorlage suchen" value="${U.escapeHtml(v.search)}" aria-label="Vorlage suchen"></label>
      </div>
      <div class="tpl-grid" id="s1-grid" role="radiogroup" aria-label="Vorlagen"></div>
      <div id="s1-info"></div>
      ${ui.stepNav(1, 'Weiter zur Vorabprüfung', S.canEnter(2))}`;

    el.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      v.category = b.dataset.cat; v.typeFilter = ''; render(el);
    }));
    el.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => {
      v.typeFilter = b.dataset.type;
      el.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderGrid(el);
    }));
    el.querySelector('#s1-search').addEventListener('input', (e) => { v.search = e.target.value; renderGrid(el); });
    renderGrid(el);
    renderInfo(el);
  }

  function renderGrid(el) {
    const v = S.v;
    const q = v.search.trim().toLowerCase();
    const list = S.activeTemplates().filter((t) => t.category === v.category &&
      (!v.typeFilter || t.partnerType === v.typeFilter) &&
      (!q || (t.name + ' ' + (t.partnerType || '')).toLowerCase().includes(q)));
    const grid = el.querySelector('#s1-grid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty">${icon('info')}<p>${S.data.templates.length ? 'Keine Vorlage passt zum Filter.' : 'Noch keine Vorlagen vorhanden. Ein Administrator kann sie unter „Administration“ anlegen.'}</p></div>`;
      return;
    }
    grid.innerHTML = list.map((t) => {
      const sel = t.id === v.templateId;
      return `<button type="button" class="tpl-card${sel ? ' is-selected' : ''}" role="radio" aria-checked="${sel}" data-id="${U.escapeHtml(t.id)}">
        <span class="tpl-card-top">
          ${t.category === 'ansprechpartner' ? `<span class="badge badge-type" data-t="${U.escapeHtml(t.partnerType || '')}">${U.escapeHtml(t.partnerType || '–')}</span>` : '<span class="badge">Standard</span>'}
          ${pdfBadge(t)}
          <span class="tpl-check">${icon('check')}</span>
        </span>
        <span class="tpl-name">${U.escapeHtml(t.name)}</span>
        <span class="tpl-meta">${t.checklist.length} Prüfpunkt${t.checklist.length === 1 ? '' : 'e'} · ${t.contractNotes.length} Hinweis${t.contractNotes.length === 1 ? '' : 'e'}</span>
      </button>`;
    }).join('');
    grid.querySelectorAll('.tpl-card').forEach((b) => b.addEventListener('click', () => select(b.dataset.id, el)));
  }

  function select(id, el) {
    const v = S.v;
    if (v.templateId === id) return;
    const prev = S.template();
    v.templateId = id;
    v.checks = {};
    v.checksConfirmedAt = null;
    v.mails = null;
    const t = S.template();
    // Typ aus Ansprechpartner-Template vorbelegen (überschreibt nur leere oder automatisch gesetzte Werte)
    if (t.category === 'ansprechpartner' && t.partnerType && (!v.fields.typ || (prev && prev.partnerType === v.fields.typ))) v.fields.typ = t.partnerType;
    renderGrid(el);
    renderInfo(el, true);
    const next = el.querySelector('.step-nav [data-go="2"]');
    if (next) next.disabled = false;
    S.emit('change');
  }

  function renderInfo(el, animate) {
    const t = S.template();
    const box = el.querySelector('#s1-info');
    if (!t) { box.innerHTML = ''; return; }
    const steps = String(t.processDescription || '').split(/\n+/).map((s) => s.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean);
    box.innerHTML = `
      <div class="info-row${animate ? ' reveal' : ''}">
        <section class="infobox infobox-warn" aria-labelledby="s1-notes-h">
          <h3 id="s1-notes-h">${icon('alert')}Hinweise zum Vertrag</h3>
          ${t.contractNotes.length ? `<ul>${t.contractNotes.map((n) => `<li>${U.escapeHtml(n)}</li>`).join('')}</ul>` : '<p class="muted">Keine besonderen Hinweise hinterlegt.</p>'}
        </section>
        <section class="infobox infobox-info" aria-labelledby="s1-proc-h">
          <h3 id="s1-proc-h">${icon('info')}So läuft der Prozess</h3>
          ${steps.length ? `<ol class="proc">${steps.map((s) => `<li>${U.escapeHtml(s)}</li>`).join('')}</ol>` : '<p class="muted">Keine Prozessbeschreibung hinterlegt.</p>'}
        </section>
      </div>
      <div class="selected-line">
        <span>Gewählt: <strong>${U.escapeHtml(t.name)}</strong></span>
        ${t.pdf && t.pdf.source !== 'none' ? `<span class="muted">Wird automatisch angehängt:</span>${pdfBadge(t, true)}` : '<span class="muted">Kein Standard-PDF hinterlegt.</span>'}
      </div>`;
  }

  EA.steps = EA.steps || {};
  EA.steps[1] = { render, pdfBadge };
})(window.EA = window.EA || {});

</script>
<script>
/* Schritt 2 – Template-spezifische Pflicht-Checkliste */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;

  function render(el) {
    const t = S.template();
    if (!t) { el.innerHTML = ''; return; }
    const items = t.checklist;
    el.innerHTML = `
      ${ui.stepHead(2, 'Voraussetzungen prüfen', `Für <strong>${U.escapeHtml(t.name)}</strong> müssen alle Punkte erfüllt sein, bevor die Datenerfassung freigeschaltet wird.`)}
      <div class="card">
        <div class="progress-head">
          <span id="s2-count"></span>
        </div>
        <div class="progress" aria-hidden="true"><span id="s2-bar"></span></div>
        ${items.length ? `<ul class="checklist" id="s2-list">${items.map((c, i) => `
          <li><label class="check-row">
            <input type="checkbox" data-id="${U.escapeHtml(c.id)}" ${S.v.checks[c.id] ? 'checked' : ''}>
            <span class="box">${icon('check')}</span>
            <span class="txt"><span class="num">${i + 1}</span>${U.escapeHtml(c.text)}</span>
          </label></li>`).join('')}</ul>`
        : '<p class="muted pad">Für diese Vorlage sind keine Voraussetzungen hinterlegt.</p>'}
      </div>
      <p class="fineprint">${icon('info')}Mit dem Abhaken bestätigst du die Prüfung. Datum und Uhrzeit werden im Vorgangsprotokoll festgehalten.</p>
      ${ui.stepNav(2, 'Weiter zur Datenerfassung', S.checklistDone())}`;

    const update = () => {
      const done = items.filter((c) => S.v.checks[c.id]).length;
      el.querySelector('#s2-count').innerHTML = `<strong>${done} von ${items.length}</strong> Punkten erfüllt`;
      el.querySelector('#s2-bar').style.width = (items.length ? (done / items.length) * 100 : 100) + '%';
      el.querySelector('.step-nav [data-go="3"]').disabled = !S.checklistDone();
      S.v.checksConfirmedAt = S.checklistDone() ? (S.v.checksConfirmedAt || new Date().toISOString()) : null;
      S.emit('change');
    };
    el.querySelectorAll('input[type=checkbox]').forEach((cb) => cb.addEventListener('change', () => {
      S.v.checks[cb.dataset.id] = cb.checked;
      update();
    }));
    update();
  }

  EA.steps[2] = { render };
})(window.EA = window.EA || {});

</script>
<script>
/* Schritt 3 – Datenerfassung: Einzelmodus (inkl. EU-Paare) oder CSV-Serienmodus */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;
  let touched = {};
  let showAll = false;

  const field = (id, label, inner, opts) => `
    <div class="field ${opts && opts.cls ? opts.cls : ''}" data-field="${id}">
      <label for="f-${id}">${label}${opts && opts.optional ? ' <span class="opt">optional</span>' : '<span class="req" aria-hidden="true">*</span>'}</label>
      ${inner}
      ${opts && opts.hint ? `<span class="hint">${opts.hint}</span>` : ''}
      <span class="err" id="err-${id}" role="alert"></span>
    </div>`;

  function render(el) {
    const v = S.v, f = v.fields, t = S.template();
    if (!t) { el.innerHTML = ''; return; }
    touched = {};
    showAll = false;
    const types = S.data.settings.partnerTypes;
    el.innerHTML = `
      ${ui.stepHead(3, 'Daten erfassen', 'Die Angaben füllen die Platzhalter der Vorlage. Pflichtfelder sind mit * markiert.')}
      <div class="segmented segmented-lg" role="tablist" aria-label="Versandart">
        <button type="button" role="tab" data-mode="single" aria-selected="${v.mode === 'single'}">${icon('mail')}Einzelne E-Mail</button>
        <button type="button" role="tab" data-mode="series" aria-selected="${v.mode === 'series'}">${icon('users')}Serie per CSV <span class="count">bis ${EA.csv.MAX_ROWS}</span></button>
      </div>

      <section class="card">
        <h2 class="card-title">Vorgangsdaten</h2>
        <div class="form-grid">
          ${field('kundennummer', 'Kundennummer', `<input class="input" id="f-kundennummer" autocomplete="off" value="${U.escapeHtml(f.kundennummer)}" placeholder="z. B. 100245">`, { hint: 'Gilt für den gesamten Vorgang, auch im Serienversand.' })}
          ${field('produkt', 'Produkt', `<input class="input" id="f-produkt" value="${U.escapeHtml(f.produkt)}" placeholder="z. B. Cloud Business M">`)}
          ${field('datumIso', 'Datum', `<div class="date-wrap">
              <input class="input" id="f-datumIso" inputmode="numeric" placeholder="TT.MM.JJJJ" value="${U.isoToDe(f.datumIso)}" autocomplete="off">
              <button type="button" class="btn btn-icon btn-ghost date-btn" aria-label="Kalender öffnen">${icon('cal')}</button>
              <input type="date" class="date-native" tabindex="-1" aria-hidden="true" value="${f.datumIso}">
            </div>`, { hint: 'Format TT.MM.JJJJ' })}
          ${field('typ', 'Gesprächspartnertyp', `<select class="select" id="f-typ">
              <option value="">Bitte wählen …</option>
              ${types.map((p) => `<option ${f.typ === p ? 'selected' : ''}>${U.escapeHtml(p)}</option>`).join('')}
            </select>`, { hint: t.category === 'standard' ? 'Bei Standard-Vorlagen ohne Einfluss auf Textbausteine.' : 'Steuert den Textbaustein in der E-Mail.' })}
        </div>
      </section>

      <section class="card" id="s3-single" ${v.mode === 'single' ? '' : 'hidden'}>
        <h2 class="card-title">Gesprächspartner</h2>
        <div class="form-grid form-grid-3">
          ${field('anrede', 'Anrede', `<select class="select" id="f-anrede">
              <option value="">neutral</option><option ${f.anrede === 'Frau' ? 'selected' : ''}>Frau</option><option ${f.anrede === 'Herr' ? 'selected' : ''}>Herr</option>
            </select>`, { optional: true, hint: 'Für die Briefanrede' })}
          ${field('gespraechspartner', 'Name', `<input class="input" id="f-gespraechspartner" value="${U.escapeHtml(f.gespraechspartner)}" placeholder="z. B. Dr. Anna Schmidt" autocomplete="off">`)}
          ${field('email', 'E-Mail-Adresse', `<input class="input" type="email" id="f-email" value="${U.escapeHtml(f.email)}" placeholder="name@firma.de" autocomplete="off">`)}
        </div>
      </section>

      <section class="card" id="s3-series" ${v.mode === 'series' ? '' : 'hidden'}></section>

      <section class="card card-eu reveal" id="s3-eu" ${f.typ === 'EU' ? '' : 'hidden'}></section>

      <footer class="step-nav">
        <button class="btn" type="button" data-go="2">${icon('left')}Zurück</button>
        <div class="step-nav-end"><span class="step-nav-hint" id="s3-hint"></span>
        <button class="btn btn-primary btn-lg" type="button" id="s3-next">Weiter zur E-Mail-Vorschau${icon('right')}</button></div>
      </footer>`;

    // Moduswechsel
    el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      v.mode = b.dataset.mode;
      el.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      el.querySelector('#s3-single').hidden = v.mode !== 'single';
      el.querySelector('#s3-series').hidden = v.mode !== 'series';
      validate(el);
    }));

    // Einfache Felder
    ['kundennummer', 'produkt', 'gespraechspartner', 'email'].forEach((k) => {
      const inp = el.querySelector('#f-' + k);
      inp.addEventListener('input', () => { f[k] = inp.value; validate(el); });
      inp.addEventListener('blur', () => { f[k] = inp.value.trim(); inp.value = f[k]; touched[k] = true; validate(el); });
    });
    el.querySelector('#f-anrede').addEventListener('change', (e) => { f.anrede = e.target.value; S.emit('change'); });
    el.querySelector('#f-typ').addEventListener('change', (e) => {
      f.typ = e.target.value; touched.typ = true;
      const eu = el.querySelector('#s3-eu');
      eu.hidden = f.typ !== 'EU';
      if (f.typ === 'EU') renderEu(el);
      validate(el);
    });

    // Datum: Texteingabe TT.MM.JJJJ + nativer Kalender
    const dText = el.querySelector('#f-datumIso');
    const dNative = el.querySelector('.date-native');
    const parseDe = (s) => {
      const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(s.trim());
      if (!m) return '';
      const y = m[3].length === 2 ? '20' + m[3] : m[3];
      const iso = `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      const d = new Date(iso + 'T12:00:00');
      return !isNaN(d) && d.getDate() === Number(m[1]) ? iso : '';
    };
    dText.addEventListener('input', () => { f.datumIso = parseDe(dText.value); validate(el); });
    dText.addEventListener('blur', () => { touched.datumIso = true; if (f.datumIso) dText.value = U.isoToDe(f.datumIso); dNative.value = f.datumIso; validate(el); });
    el.querySelector('.date-btn').addEventListener('click', () => {
      dNative.value = f.datumIso || U.todayIso();
      try { dNative.showPicker(); } catch (e) { dNative.focus(); dNative.click(); }
    });
    dNative.addEventListener('change', () => { f.datumIso = dNative.value; dText.value = U.isoToDe(dNative.value); touched.datumIso = true; validate(el); });

    el.querySelector('#s3-next').addEventListener('click', () => {
      if (S.dataValid()) { EA.app.go(4); return; }
      showAll = true;
      validate(el);
      const first = el.querySelector('[aria-invalid="true"], .dropzone.is-invalid');
      if (first) { first.focus && first.focus(); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });

    renderSeries(el);
    if (f.typ === 'EU') renderEu(el);
    validate(el);
  }

  /* ---------- EU: zusätzliche Paare Name + E-Mail ---------- */
  function renderEu(el) {
    const v = S.v;
    const box = el.querySelector('#s3-eu');
    const t = S.template();
    const how = { cc: 'werden in CC gesetzt', to: 'werden zusätzlich ins An-Feld gesetzt', none: 'stehen nur über Platzhalter zur Verfügung' }[t.euPairsAs || 'cc'];
    box.innerHTML = `
      <div class="card-title-row"><h2 class="card-title">${icon('users')}Weitere EU-Ansprechpartner</h2><span class="badge badge-type" data-t="EU">EU</span></div>
      <p class="muted">Jedes Paar aus Name und E-Mail gehört zusammen. Die Adressen ${how} und sind als <code>{{Name_2}}</code>/<code>{{Email_2}}</code>, <code>{{Name_3}}</code>/<code>{{Email_3}}</code> … sowie <code>{{EU_Liste}}</code> verfügbar.</p>
      <div class="pairs" id="s3-pairs">
        ${v.euPairs.map((p, i) => `
          <div class="pair" data-i="${i}">
            <span class="pair-no">${i + 2}.</span>
            <div class="field"><label for="eu-n-${i}" class="sr-only">${i + 2}. Name</label><input class="input" id="eu-n-${i}" data-k="name" placeholder="${i + 2}. Name" value="${U.escapeHtml(p.name)}"><span class="err" id="err-eu_name_${i}"></span></div>
            <div class="field"><label for="eu-e-${i}" class="sr-only">${i + 2}. E-Mail-Adresse</label><input class="input" type="email" id="eu-e-${i}" data-k="email" placeholder="${i + 2}. E-Mail-Adresse" value="${U.escapeHtml(p.email)}"><span class="err" id="err-eu_email_${i}"></span></div>
            <button type="button" class="btn btn-ghost btn-icon" data-del="${i}" aria-label="Paar ${i + 2} entfernen" ${v.euPairs.length === 1 && !p.name && !p.email ? 'disabled' : ''}>${icon('x')}</button>
          </div>`).join('')}
      </div>
      <button type="button" class="btn btn-sm" id="s3-addpair" ${v.euPairs.length >= 10 ? 'disabled' : ''}>${icon('plus')}weiteres Paar hinzufügen</button>`;
    box.querySelectorAll('.pair input').forEach((inp) => {
      const i = Number(inp.closest('.pair').dataset.i);
      inp.addEventListener('input', () => { v.euPairs[i][inp.dataset.k] = inp.value; validate(el); });
      inp.addEventListener('blur', () => { v.euPairs[i][inp.dataset.k] = inp.value.trim(); touched['eu_' + inp.dataset.k + '_' + i] = true; validate(el); });
    });
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.del);
      v.euPairs.splice(i, 1);
      if (!v.euPairs.length) v.euPairs.push({ name: '', email: '' });
      renderEu(el); validate(el);
    }));
    box.querySelector('#s3-addpair').addEventListener('click', () => {
      v.euPairs.push({ name: '', email: '' });
      renderEu(el);
      const last = box.querySelector(`#eu-n-${v.euPairs.length - 1}`);
      if (last) last.focus();
    });
  }

  /* ---------- Serie: CSV laden und prüfen ---------- */
  function renderSeries(el) {
    const v = S.v;
    const box = el.querySelector('#s3-series');
    const a = v.csv && v.csv.analysis;
    box.innerHTML = `
      <div class="card-title-row"><h2 class="card-title">Empfänger aus CSV</h2>
        <button type="button" class="btn btn-sm btn-ghost" id="s3-sample">${icon('download')}Beispiel-CSV</button></div>
      <p class="muted">Spalten: <code>Vorname</code>, <code>Nachname</code>, <code>Anrede</code>, <code>Email</code>, <code>Titel</code> · Trennzeichen <code>;</code> oder <code>,</code> · höchstens ${EA.csv.MAX_ROWS} Empfänger. Jede gültige Zeile erhält eine eigene, persönlich angesprochene E-Mail.</p>
      <label class="dropzone" id="s3-drop" tabindex="0">
        <input type="file" accept=".csv,text/csv,text/plain" id="s3-file" hidden>
        ${icon('upload')}
        <span>${v.csv ? `<strong>${U.escapeHtml(v.csv.fileName)}</strong> · andere Datei wählen oder hierher ziehen` : '<strong>CSV-Datei wählen</strong> oder hierher ziehen'}</span>
      </label>
      ${a && a.headerError ? `<div class="alert alert-error">${icon('alert')}${U.escapeHtml(a.headerError)}</div>` : ''}
      ${a && !a.headerError ? `
        <div class="csv-summary">
          <span class="pill pill-ok">${icon('check')}${a.validCount} gültig</span>
          ${a.invalidCount ? `<span class="pill pill-err">${icon('x')}${a.invalidCount} fehlerhaft – werden übersprungen</span>` : ''}
          ${a.truncated ? `<span class="pill pill-warn">${icon('alert')}Mehr als ${EA.csv.MAX_ROWS} Zeilen – nur die ersten ${EA.csv.MAX_ROWS} werden verwendet</span>` : ''}
          ${a.missingCols && a.missingCols.length ? `<span class="pill">Fehlende Spalten: ${a.missingCols.join(', ')}</span>` : ''}
          <button type="button" class="btn btn-sm btn-ghost" id="s3-clear">${icon('trash')}Liste entfernen</button>
        </div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th class="num">Zeile</th><th>Anrede</th><th>Titel</th><th>Vorname</th><th>Nachname</th><th>E-Mail</th><th>Prüfung</th></tr></thead>
          <tbody>${a.records.map((r) => `<tr class="${r.valid ? '' : 'row-invalid'}">
            <td class="num">${r.line}</td><td>${U.escapeHtml(r.data.Anrede)}</td><td>${U.escapeHtml(r.data.Titel)}</td><td>${U.escapeHtml(r.data.Vorname)}</td><td>${U.escapeHtml(r.data.Nachname)}</td><td>${U.escapeHtml(r.data.Email)}</td>
            <td>${r.valid ? `<span class="status status-ok">${icon('check')}OK</span>${r.warnings.length ? `<span class="status-note">${U.escapeHtml(r.warnings.join(', '))}</span>` : ''}` : `<span class="status status-err">${icon('x')}${U.escapeHtml(r.errors.join(', '))}</span>`}</td>
          </tr>`).join('')}</tbody></table></div>` : ''}
      <span class="err" id="err-csv" role="alert"></span>`;

    const fileInput = box.querySelector('#s3-file');
    const drop = box.querySelector('#s3-drop');
    const load = async (file) => {
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { U.toast('Die CSV-Datei ist größer als 2 MB.', 'error'); return; }
      const text = EA.csv.decode(await U.readFileAsArrayBuffer(file));
      v.csv = { fileName: file.name, analysis: EA.csv.analyse(text) };
      touched.csv = true;
      renderSeries(el); validate(el);
    };
    fileInput.addEventListener('change', () => load(fileInput.files[0]));
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
    box.querySelector('#s3-sample').addEventListener('click', () => U.download(EA.csv.sampleCsv(), 'empfaenger-vorlage.csv', 'text/csv;charset=utf-8'));
    const clr = box.querySelector('#s3-clear');
    if (clr) clr.addEventListener('click', () => { v.csv = null; renderSeries(el); validate(el); });
  }

  /* ---------- Validierung anzeigen ---------- */
  function validate(el) {
    const errors = S.validateData();
    const show = (k) => showAll || touched[k];
    ['kundennummer', 'produkt', 'datumIso', 'typ', 'gespraechspartner', 'email'].forEach((k) => {
      const inp = el.querySelector('#f-' + k);
      const err = el.querySelector('#err-' + k);
      const msg = show(k) ? errors[k] : '';
      if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    });
    S.v.euPairs.forEach((p, i) => {
      ['name', 'email'].forEach((k) => {
        const key = `eu_${k}_${i}`;
        const msg = show(key) ? errors[key] : '';
        const inp = el.querySelector(`#eu-${k === 'name' ? 'n' : 'e'}-${i}`);
        const err = el.querySelector('#err-' + key);
        if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (err) err.textContent = msg || '';
      });
    });
    const csvErr = el.querySelector('#err-csv');
    const drop = el.querySelector('#s3-drop');
    const csvMsg = S.v.mode === 'series' && show('csv') ? errors.csv : '';
    if (csvErr) csvErr.textContent = csvMsg || '';
    if (drop) drop.classList.toggle('is-invalid', !!csvMsg);
    const n = Object.keys(errors).length;
    const hint = el.querySelector('#s3-hint');
    if (hint) hint.textContent = n ? `${n} Angabe${n === 1 ? '' : 'n'} fehlen oder sind ungültig` : (S.v.mode === 'series' ? `${S.validRecipients().length} E-Mails werden erzeugt` : '');
    S.emit('change');
  }

  EA.steps[3] = { render };
})(window.EA = window.EA || {});

</script>
<script>
/* Schritt 4 – E-Mail-Vorschau, Bearbeiten, .eml für Outlook, ZIP im Serienmodus, Administrations-E-Mail */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon, PH = EA.ph;
  const editors = {};          // Mail-ID → { draft, rte }
  let pdfPromise = null;

  /* ---------- Erzeugen ---------- */
  function joinAddr(a, b) { return [a, b].map((s) => String(s || '').trim()).filter(Boolean).join('; '); }
  const pairAddr = (p) => `${p.name} <${p.email}>`;

  function fillTracked(str, ctx, mode, missing) {
    const out = PH.fill(str, ctx, mode);
    (PH.fill.lastMissing || []).forEach((m) => { if (!missing.includes(m)) missing.push(m); });
    return out;
  }

  function buildMail(t, v, row) {
    const ctx = PH.buildContext(v, t, row);
    const missing = [];
    let to = fillTracked(t.mail.to || '{{Email}}', ctx, 'text', missing);
    let cc = fillTracked(t.mail.cc || '', ctx, 'text', missing);
    const eu = S.euPairsFilled();
    if (eu.length && (t.euPairsAs || 'cc') === 'cc') cc = joinAddr(cc, eu.map(pairAddr).join('; '));
    if (eu.length && t.euPairsAs === 'to') to = joinAddr(to, eu.map(pairAddr).join('; '));
    const name = row ? ctx.Gespraechspartner : v.fields.gespraechspartner;
    return {
      id: U.uuid(),
      kind: 'main',
      label: name || ctx.Email,
      email: ctx.Email,
      fileBase: row ? [row.Nachname, row.Vorname].filter(Boolean).join('_') : name,
      to: name && ctx.Email && to.trim() === ctx.Email ? `${name} <${ctx.Email}>` : to,
      cc,
      subject: fillTracked(t.mail.subject || '', ctx, 'text', missing),
      html: U.sanitizeHtml(fillTracked(t.mail.bodyHtml || '', ctx, 'html', missing)),
      attachments: templateAttachment(t),
      missing,
      edited: false,
    };
  }

  function templateAttachment(t) {
    if (!t.pdf || t.pdf.source === 'none') return [];
    return [{ id: U.uuid(), source: 'template', fileName: t.pdf.fileName || 'dokument.pdf', size: t.pdf.size || null, bytes: null, status: 'loading', error: '' }];
  }

  function adminContext() {
    const v = S.v, t = S.template();
    return PH.buildContext(v, t, null);
  }

  function buildAdminMail() {
    const v = S.v, t = S.template(), st = S.data.settings, f = v.fields;
    const ctx = adminContext();
    const missing = [];
    const recips = S.validRecipients();
    const eu = S.euPairsFilled();
    const rowsHtml = (rows) => rows.filter(Boolean).map(([k, val]) => `<tr><th>${U.escapeHtml(k)}</th><td>${val}</td></tr>`).join('');
    const firstMail = v.mails && v.mails.main[0];
    const atts = firstMail ? firstMail.attachments.map((a) => a.fileName) : [];
    const table = `<table>${rowsHtml([
      ['Vorgangs-ID', U.escapeHtml(v.id)],
      ['Vorlage', U.escapeHtml(t.name) + ' (' + (t.category === 'standard' ? 'Standard' : 'Ansprechpartner: ' + U.escapeHtml(t.partnerType || '')) + ')'],
      ['Kundennummer', U.escapeHtml(f.kundennummer)],
      ['Produkt', U.escapeHtml(f.produkt)],
      ['Datum', U.escapeHtml(U.isoToDe(f.datumIso))],
      ['Gesprächspartnertyp', U.escapeHtml(f.typ)],
      v.mode === 'single'
        ? ['Gesprächspartner', `${U.escapeHtml([f.anrede, f.gespraechspartner].filter(Boolean).join(' '))}<br>${U.escapeHtml(f.email)}`]
        : ['Empfänger (Serie)', `${recips.length} Empfänger aus ${U.escapeHtml(v.csv.fileName)}<br>` + recips.map((r) => `${U.escapeHtml(r.name)} &lt;${U.escapeHtml(r.email)}&gt;`).join('<br>')],
      eu.length ? ['Weitere EU-Ansprechpartner', eu.map((p) => `${U.escapeHtml(p.name)} &lt;${U.escapeHtml(p.email)}&gt;`).join('<br>')] : null,
      ['Betreff Kunden-E-Mail', U.escapeHtml(firstMail ? firstMail.subject : '')],
      ['Anhang', atts.length ? U.escapeHtml(atts.join(', ')) : 'ohne'],
      ['Vorabprüfung', t.checklist.length ? `${t.checklist.map((c) => '✓ ' + U.escapeHtml(c.text)).join('<br>')}<br><small>bestätigt am ${U.escapeHtml(U.stamp(new Date(v.checksConfirmedAt || Date.now())))}</small>` : 'keine Prüfpunkte'],
      ['Erstellt', U.escapeHtml(U.stamp())],
    ])}</table>`;
    return {
      id: U.uuid(),
      kind: 'admin',
      label: 'Administration',
      fileBase: 'Administration',
      to: fillTracked(st.adminMail.to || '', ctx, 'text', missing),
      cc: fillTracked(st.adminMail.cc || '', ctx, 'text', missing),
      subject: fillTracked(st.adminMail.subject || 'Vorgang {{Kundennummer}}', ctx, 'text', missing),
      html: U.sanitizeHtml(fillTracked(st.adminMail.intro || '', ctx, 'html', missing) + table + '<p>Diese E-Mail wurde mit dem E-Mail-Assistenten erstellt.</p>'),
      attachments: [],
      missing,
      edited: false,
    };
  }

  function generate() {
    const v = S.v, t = S.template();
    const hadEdits = v.mails && v.mails.main.concat(v.mails.admin || []).some((m) => m.edited);
    const rows = v.mode === 'single' ? [null] : S.validRecipients().map((r) => r.row);
    v.mails = { main: rows.map((row) => buildMail(t, v, row)), admin: null };
    if (v.adminEnabled) v.mails.admin = buildAdminMail();
    v.mailsSig = S.dataSignature();
    v.seriesIdx = 0;
    v.opened = {};
    v.archived = null;
    v.crmText = null;
    Object.keys(editors).forEach((k) => delete editors[k]);
    if (hadEdits) U.toast('Die Eingaben haben sich geändert. Die E-Mails wurden neu erzeugt, frühere Bearbeitungen verworfen.', 'warn');
    loadTemplatePdf();
  }

  function loadTemplatePdf() {
    const t = S.template();
    const v = S.v;
    pdfPromise = (async () => {
      const targets = () => v.mails.main.flatMap((m) => m.attachments.filter((a) => a.source === 'template'));
      if (!targets().length) return;
      try {
        const bytes = await EA.storage.getPdfBytes(t);
        targets().forEach((a) => { a.bytes = bytes; a.size = bytes.length; a.status = 'ok'; });
      } catch (e) {
        targets().forEach((a) => { a.status = 'error'; a.error = e.message || String(e); });
      }
      refreshAttachments();
    })();
    return pdfPromise;
  }

  /* ---------- Darstellung ---------- */
  let root = null;

  function render(el) {
    root = el;
    const v = S.v;
    if (!v.mails || v.mailsSig !== S.dataSignature()) generate();
    const series = v.mode === 'series';
    const n = v.mails.main.length;
    el.innerHTML = `
      ${ui.stepHead(4, series ? `${n} E-Mails prüfen` : 'E-Mail prüfen', 'So kommt die E-Mail beim Empfänger an. Mit „Bearbeiten“ änderst du Empfänger, Betreff, Text und Anhänge. „In Outlook öffnen“ lädt einen fertigen Entwurf (.eml) herunter, den Outlook beim Öffnen direkt als neue E-Mail anzeigt.')}
      ${series ? `
        <div class="series">
          <aside class="series-list card">
            <div class="series-list-head">
              <strong>${n} Empfänger</strong>
              <button type="button" class="btn btn-primary btn-sm" data-action="zip">${icon('zip')}Alle als ZIP</button>
            </div>
            <ol id="s4-list"></ol>
          </aside>
          <div id="s4-main"></div>
        </div>` : '<div id="s4-main"></div>'}
      <section class="card admin-toggle">
        <label class="check"><input type="checkbox" id="s4-admin" ${v.adminEnabled ? 'checked' : ''}> <span><strong>Zusätzliche E-Mail für Administration erstellen</strong><br><span class="muted">Interne E-Mail mit allen erfassten Vorgangsdaten an ${U.escapeHtml(S.data.settings.adminMail.to || 'die Administration')}.</span></span></label>
      </section>
      <div id="s4-admin-mail"></div>
      ${ui.stepNav(4, 'Weiter zu CRM & Archiv', true, '')}`;

    el.querySelector('#s4-admin').addEventListener('change', (e) => {
      v.adminEnabled = e.target.checked;
      if (v.adminEnabled && !v.mails.admin) v.mails.admin = buildAdminMail();
      renderAdmin();
      S.emit('change');
    });
    if (!el.dataset.bound) { el.addEventListener('click', onClick); el.dataset.bound = '1'; }
    renderMain();
    renderAdmin();
  }

  function currentMain() { const v = S.v; return v.mails.main[Math.min(v.seriesIdx, v.mails.main.length - 1)]; }

  function renderList() {
    const list = root && root.querySelector('#s4-list');
    if (!list) return;
    const v = S.v;
    list.innerHTML = v.mails.main.map((m, i) => `
      <li class="${i === v.seriesIdx ? 'is-active' : ''}">
        <button type="button" data-action="pick" data-i="${i}">
          <span class="sl-name">${U.escapeHtml(m.label)}</span>
          <span class="sl-mail">${U.escapeHtml(m.email)}</span>
        </button>
        <span class="sl-state">${m.edited ? `<span class="tag" title="bearbeitet">${icon('edit')}</span>` : ''}${v.opened[m.id] ? `<span class="tag tag-ok" title="Entwurf erstellt ${U.escapeHtml(v.opened[m.id])}">${icon('check')}</span>` : ''}</span>
        <button type="button" class="btn btn-ghost btn-icon" data-action="open" data-id="${m.id}" title="In Outlook öffnen" aria-label="E-Mail an ${U.escapeHtml(m.label)} in Outlook öffnen">${icon('open')}</button>
      </li>`).join('');
  }

  function renderMain() {
    renderList();
    const host = root.querySelector('#s4-main');
    const m = currentMain();
    host.innerHTML = '';
    host.appendChild(mailCard(m, S.v.mode === 'series' ? `E-Mail ${S.v.seriesIdx + 1} von ${S.v.mails.main.length}` : 'E-Mail an den Gesprächspartner'));
  }

  function renderAdmin() {
    const host = root.querySelector('#s4-admin-mail');
    host.innerHTML = '';
    if (S.v.adminEnabled && S.v.mails.admin) host.appendChild(mailCard(S.v.mails.admin, 'Administrations-E-Mail (intern)'));
  }

  function refreshAttachments() {
    if (!root || !root.isConnected) return;
    root.querySelectorAll('.mail').forEach((card) => {
      const m = findMail(card.dataset.id);
      if (!m) return;
      const holder = card.querySelector('.mail-atts');
      if (holder) holder.outerHTML = attachmentsHtml(m, !!editors[m.id]);
    });
  }

  function findMail(id) {
    const v = S.v;
    if (!v.mails) return null;
    return v.mails.main.find((m) => m.id === id) || (v.mails.admin && v.mails.admin.id === id ? v.mails.admin : null);
  }

  const addrChips = (str) => {
    const list = EA.eml.parseAddressList(str);
    if (!list.length) return '<span class="muted">–</span>';
    return list.map((a) => `<span class="addr ${U.isEmail(a.email) ? '' : 'addr-bad'}" title="${U.escapeHtml(a.email)}">${a.name ? `${U.escapeHtml(a.name)} <small>${U.escapeHtml(a.email)}</small>` : U.escapeHtml(a.email)}</span>`).join('');
  };

  function attachmentsHtml(m, editing) {
    const atts = (editing ? editors[m.id].draft.attachments : m.attachments);
    return `<div class="mail-atts">
      ${atts.map((a) => `
        <div class="att ${a.status === 'error' ? 'att-error' : ''}">
          <span class="att-icon">PDF</span>
          <span class="att-meta"><span class="att-name">${U.escapeHtml(a.fileName)}</span>
            <span class="att-size">${a.status === 'loading' ? '<span class="spinner"></span>wird geladen …' : a.status === 'error' ? 'nicht geladen: ' + U.escapeHtml(a.error) : U.formatBytes(a.size)}${a.source === 'template' && a.status !== 'error' ? ' · Vorlage' : ''}</span></span>
          ${a.status === 'ok' && a.bytes ? `<button type="button" class="btn btn-ghost btn-icon" data-action="view-att" data-mail="${m.id}" data-att="${a.id}" title="PDF ansehen" aria-label="PDF ${U.escapeHtml(a.fileName)} ansehen">${icon('eye')}</button>` : ''}
          ${editing ? `<button type="button" class="btn btn-ghost btn-icon" data-action="rm-att" data-mail="${m.id}" data-att="${a.id}" aria-label="Anhang ${U.escapeHtml(a.fileName)} entfernen">${icon('x')}</button>` : ''}
        </div>`).join('')}
      ${editing ? `<label class="att att-add"><input type="file" accept="application/pdf,.pdf" multiple hidden data-action="add-att" data-mail="${m.id}">${icon('plus')}<span>PDF hinzufügen</span></label>` : ''}
      ${!atts.length && !editing ? '<span class="muted small">Kein Anhang</span>' : ''}
    </div>`;
  }

  function mailCard(m, title) {
    const ed = editors[m.id];
    const card = document.createElement('article');
    card.className = 'mail' + (ed ? ' is-editing' : '') + (m.kind === 'admin' ? ' mail-admin' : '');
    card.dataset.id = m.id;
    const opened = S.v.opened[m.id];
    card.innerHTML = `
      <header class="mail-bar">
        <div class="mail-bar-title">${icon(m.kind === 'admin' ? 'archive' : 'mail')}<strong>${U.escapeHtml(title)}</strong>${m.edited ? '<span class="tag">bearbeitet</span>' : ''}${opened ? `<span class="tag tag-ok">${icon('check')}Entwurf erstellt</span>` : ''}</div>
        <div class="mail-bar-actions">
          ${ed ? `
            <button type="button" class="btn" data-action="cancel" data-id="${m.id}">Verwerfen</button>
            <button type="button" class="btn btn-primary" data-action="apply" data-id="${m.id}">${icon('check')}Übernehmen</button>`
          : `
            <button type="button" class="btn" data-action="edit" data-id="${m.id}">${icon('edit')}Bearbeiten</button>
            <button type="button" class="btn btn-primary" data-action="open" data-id="${m.id}">${icon('open')}In Outlook öffnen</button>`}
        </div>
      </header>
      ${m.missing && m.missing.length ? `<div class="alert alert-warn">${icon('alert')}Nicht ersetzte Platzhalter: ${m.missing.map((x) => `<code>{{${U.escapeHtml(x)}}}</code>`).join(' ')} – bitte im Bearbeiten-Modus prüfen.</div>` : ''}
      <div class="mail-head">
        ${ed ? `
          <label class="mh-row"><span class="mh-k">An</span><input class="input" data-f="to" value="${U.escapeHtml(ed.draft.to)}"></label>
          <label class="mh-row"><span class="mh-k">CC</span><input class="input" data-f="cc" value="${U.escapeHtml(ed.draft.cc)}" placeholder="optional, mehrere mit ; trennen"></label>
          <label class="mh-row"><span class="mh-k">Betreff</span><input class="input" data-f="subject" value="${U.escapeHtml(ed.draft.subject)}"></label>
          <span class="err mh-err" role="alert"></span>`
        : `
          <div class="mh-row"><span class="mh-k">An</span><span class="mh-v">${addrChips(m.to)}</span></div>
          ${m.cc ? `<div class="mh-row"><span class="mh-k">CC</span><span class="mh-v">${addrChips(m.cc)}</span></div>` : ''}
          <div class="mh-row mh-subject"><span class="mh-k">Betreff</span><span class="mh-v">${U.escapeHtml(m.subject) || '<span class="muted">(kein Betreff)</span>'}</span></div>`}
      </div>
      ${ed ? '<div class="mail-editor"></div>' : `<div class="mail-body">${m.html}</div>`}
      ${attachmentsHtml(m, !!ed)}`;
    if (ed) {
      ed.rte = EA.editor.create(card.querySelector('.mail-editor'), { html: ed.draft.html, minHeight: 260, label: 'E-Mail-Text', onChange: (h) => { ed.draft.html = h; } });
      card.querySelectorAll('[data-f]').forEach((inp) => inp.addEventListener('input', () => { ed.draft[inp.dataset.f] = inp.value; }));
      const fileInput = card.querySelector('[data-action="add-att"]');
      fileInput.addEventListener('change', () => addAttachments(m, fileInput.files));
    }
    return card;
  }

  function rerenderCard(m) {
    const old = root.querySelector(`.mail[data-id="${m.id}"]`);
    if (!old) return;
    const title = old.querySelector('.mail-bar-title strong').textContent;
    old.replaceWith(mailCard(m, title));
    renderList();
  }

  async function addAttachments(m, files) {
    const ed = editors[m.id];
    for (const file of Array.from(files || [])) {
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { U.toast(`${file.name} ist keine PDF-Datei.`, 'error'); continue; }
      if (file.size > 20 * 1024 * 1024) { U.toast(`${file.name} ist größer als 20 MB.`, 'error'); continue; }
      const bytes = new Uint8Array(await U.readFileAsArrayBuffer(file));
      ed.draft.attachments.push({ id: U.uuid(), source: 'user', fileName: file.name, size: bytes.length, bytes, status: 'ok' });
    }
    const card = root.querySelector(`.mail[data-id="${m.id}"]`);
    card.querySelector('.mail-atts').outerHTML = attachmentsHtml(m, true);
    card.querySelector('[data-action="add-att"]').addEventListener('change', (e) => addAttachments(m, e.target.files));
  }

  function validateDraft(d) {
    const to = EA.eml.parseAddressList(d.to);
    const cc = EA.eml.parseAddressList(d.cc);
    if (!to.length) return 'Bitte mindestens einen Empfänger im Feld „An“ angeben.';
    const bad = to.concat(cc).filter((a) => !U.isEmail(a.email));
    if (bad.length) return 'Ungültige Adresse: ' + bad.map((a) => a.email).join(', ');
    return '';
  }

  /* ---------- Outlook / ZIP ---------- */
  async function ensureAttachments(mails) {
    if (pdfPromise) await pdfPromise;
    const failed = mails.flatMap((m) => m.attachments.filter((a) => a.status === 'error' || !a.bytes));
    if (!failed.length) return true;
    return ui.confirmBox('Anhang fehlt', `Folgende Anhänge konnten nicht geladen werden: ${Array.from(new Set(failed.map((a) => a.fileName))).join(', ')}. Ohne diese Anhänge fortfahren?`, 'Ohne Anhang fortfahren');
  }

  function emlFor(m) {
    return EA.eml.build({ to: m.to, cc: m.cc, subject: m.subject, html: m.html, attachments: m.attachments.filter((a) => a.bytes).map((a) => ({ fileName: a.fileName, mime: 'application/pdf', bytes: a.bytes })) });
  }
  function emlName(m, idx) {
    const f = S.v.fields;
    return EA.eml.fileName([idx != null ? String(idx + 1).padStart(2, '0') : null, f.kundennummer, m.kind === 'admin' ? 'Administration' : S.template().name, m.kind === 'admin' ? null : m.fileBase]);
  }

  async function openInOutlook(m) {
    if (editors[m.id]) { U.toast('Bitte zuerst die Bearbeitung übernehmen oder verwerfen.', 'warn'); return; }
    const err = validateDraft(m);
    if (err) { U.toast(err, 'error'); return; }
    if (!(await ensureAttachments([m]))) return;
    const idx = m.kind === 'main' && S.v.mode === 'series' ? S.v.mails.main.indexOf(m) : null;
    U.download(EA.eml.toBlob(emlFor(m)), emlName(m, idx));
    S.v.opened[m.id] = U.stamp();
    U.toast('Entwurf heruntergeladen. Öffne die .eml-Datei – Outlook zeigt sie als neue, versandfertige E-Mail.', 'ok');
    rerenderCard(m);
    S.emit('change');
  }

  async function downloadZip() {
    const v = S.v;
    if (Object.keys(editors).length) { U.toast('Bitte zuerst alle Bearbeitungen übernehmen oder verwerfen.', 'warn'); return; }
    if (typeof window.JSZip !== 'function') { U.toast('JSZip wurde nicht geladen.', 'error'); return; }
    const mails = v.mails.main.slice();
    const bad = mails.map((m) => ({ m, e: validateDraft(m) })).filter((x) => x.e);
    if (bad.length) { U.toast(`${bad.length} E-Mail(s) haben ungültige Empfänger, z. B. ${bad[0].m.label}: ${bad[0].e}`, 'error'); return; }
    if (!(await ensureAttachments(mails))) return;
    const zip = new window.JSZip();
    const used = new Set();
    mails.forEach((m, i) => {
      let name = emlName(m, i);
      while (used.has(name)) name = name.replace(/\.eml$/, '_2.eml');
      used.add(name);
      zip.file(name, emlFor(m));
    });
    if (v.adminEnabled && v.mails.admin && !validateDraft(v.mails.admin)) zip.file('00_' + emlName(v.mails.admin), emlFor(v.mails.admin));
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    U.download(blob, U.safeFileName(`Serie_${v.fields.kundennummer}_${S.template().name}_${U.stampCompact()}`) + '.zip');
    const stamp = U.stamp();
    mails.forEach((m) => { v.opened[m.id] = stamp; });
    U.toast(`${mails.length} Entwürfe als ZIP heruntergeladen. Nach dem Entpacken lässt sich jede .eml einzeln in Outlook öffnen.`, 'ok');
    renderMain();
    S.emit('change');
  }

  function viewAttachment(m, attId) {
    const atts = editors[m.id] ? editors[m.id].draft.attachments : m.attachments;
    const a = atts.find((x) => x.id === attId);
    if (!a || !a.bytes) return;
    const url = URL.createObjectURL(new Blob([a.bytes], { type: 'application/pdf' }));
    ui.modal({ title: a.fileName, wide: true, html: `<iframe class="pdf-frame" src="${url}" title="${U.escapeHtml(a.fileName)}"></iframe>`, buttons: [{ label: 'Schließen', value: true, primary: true }] })
      .then(() => URL.revokeObjectURL(url));
  }

  /* ---------- Klicks ---------- */
  function onClick(e) {
    const b = e.target.closest('[data-action]');
    if (!b || !root.contains(b) || b.tagName === 'INPUT') return;
    const a = b.dataset.action;
    const v = S.v;
    if (a === 'pick') { v.seriesIdx = Number(b.dataset.i); renderMain(); return; }
    if (a === 'zip') { downloadZip(); return; }
    const m = findMail(b.dataset.id || b.dataset.mail);
    if (!m) return;
    if (a === 'open') openInOutlook(m);
    else if (a === 'edit') {
      editors[m.id] = { draft: { to: m.to, cc: m.cc, subject: m.subject, html: m.html, attachments: m.attachments.slice() } };
      rerenderCard(m);
    } else if (a === 'cancel') { delete editors[m.id]; rerenderCard(m); }
    else if (a === 'apply') {
      const d = editors[m.id].draft;
      d.to = d.to.trim(); d.cc = d.cc.trim();
      const err = validateDraft(d);
      if (err) { const box = root.querySelector(`.mail[data-id="${m.id}"] .mh-err`); if (box) box.textContent = err; return; }
      Object.assign(m, { to: d.to, cc: d.cc, subject: d.subject, html: U.sanitizeHtml(d.html), attachments: d.attachments, edited: true, missing: PH.tokens(d.subject + d.html + d.to + d.cc) });
      delete editors[m.id];
      delete v.opened[m.id];
      rerenderCard(m);
      U.toast('Änderungen übernommen.', 'ok');
    } else if (a === 'rm-att') {
      const ed = editors[m.id];
      ed.draft.attachments = ed.draft.attachments.filter((x) => x.id !== b.dataset.att);
      const card = root.querySelector(`.mail[data-id="${m.id}"]`);
      card.querySelector('.mail-atts').outerHTML = attachmentsHtml(m, true);
      card.querySelector('[data-action="add-att"]').addEventListener('change', (ev) => addAttachments(m, ev.target.files));
    } else if (a === 'view-att') viewAttachment(m, b.dataset.att);
  }

  /** Für Schritt 5: Liste aller (ggf. bearbeiteten) E-Mails */
  function allMails() {
    const v = S.v;
    if (!v.mails) return [];
    return v.mails.main.concat(v.adminEnabled && v.mails.admin ? [v.mails.admin] : []);
  }

  EA.steps[4] = { render, generate, allMails, isEditing: () => Object.keys(editors).length > 0 };
})(window.EA = window.EA || {});

</script>
<script>
/* Schritt 5 – CRM-Links, CRM-Mustertext, Archivierung und Vorgangsprotokoll */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon, PH = EA.ph;

  function crmContext() {
    const v = S.v, t = S.template();
    const ctx = PH.buildContext(v, t, null);
    const recips = S.validRecipients();
    const mails = EA.steps[4].allMails().filter((m) => m.kind === 'main');
    ctx.Empfaenger = v.mode === 'single'
      ? `${v.fields.gespraechspartner} <${v.fields.email}>` + (S.euPairsFilled().length ? ' + ' + S.euPairsFilled().map((p) => p.name).join(', ') : '')
      : `${recips.length} Empfänger (CSV: ${v.csv.fileName})`;
    ctx.Modus = v.mode === 'single' ? 'Einzel-E-Mail' : 'Serie';
    const att = mails[0] ? mails[0].attachments.map((a) => a.fileName) : [];
    ctx.Anhang = att.length ? att.join(', ') : 'ohne';
    if (v.mode === 'series') { ctx.Gespraechspartner = ctx.Empfaenger; }
    return ctx;
  }

  function buildRecord() {
    const v = S.v, t = S.template();
    return {
      format: 'email-assistent-vorgang', version: 1,
      id: v.id, createdAt: v.createdAt, archivedAt: v.archived ? v.archived.at : null,
      user: S.user || null,
      template: { id: t.id, name: t.name, category: t.category, partnerType: t.partnerType || null },
      checklist: t.checklist.map((c) => ({ text: c.text, bestaetigt: !!v.checks[c.id] })),
      checklistConfirmedAt: v.checksConfirmedAt,
      mode: v.mode,
      fields: U.clone(v.fields),
      euPairs: S.euPairsFilled(),
      csvFile: v.mode === 'series' && v.csv ? v.csv.fileName : null,
      recipients: S.validRecipients().map((r) => ({ name: r.name, email: r.email })),
      mails: EA.steps[4].allMails().map((m, i) => ({
        kind: m.kind, to: m.to, cc: m.cc, subject: m.subject,
        attachments: m.attachments.map((a) => ({ fileName: a.fileName, size: a.size || null })),
        edited: !!m.edited, outlookDraftAt: v.opened[m.id] || null, text: i === 0 || m.kind === 'admin' ? U.htmlToText(m.html) : undefined,
      })),
      adminMail: !!(v.adminEnabled && v.mails && v.mails.admin),
      crmText: v.crmText,
    };
  }

  function recordToText(r) {
    const f = r.fields;
    const line = '─'.repeat(60);
    const out = [
      'VORGANGSPROTOKOLL – E-Mail-Assistent', line,
      `Vorgangs-ID:        ${r.id}`,
      `Angelegt:           ${U.stamp(new Date(r.createdAt))}`,
      r.archivedAt ? `Archiviert:         ${U.stamp(new Date(r.archivedAt))}` : null,
      r.user && r.user.name ? `Bearbeiter:         ${r.user.name}${r.user.email ? ' <' + r.user.email + '>' : ''}` : null,
      `Vorlage:            ${r.template.name} (${r.template.category === 'standard' ? 'Standard' : 'Ansprechpartner: ' + r.template.partnerType})`,
      '', 'DATEN', line,
      `Kundennummer:       ${f.kundennummer}`,
      `Produkt:            ${f.produkt}`,
      `Datum:              ${U.isoToDe(f.datumIso)}`,
      `Gesprächspartnertyp:${' '}${f.typ}`,
      r.mode === 'single' ? `Gesprächspartner:   ${[f.anrede, f.gespraechspartner].filter(Boolean).join(' ')} <${f.email}>` : `Serie aus CSV:      ${r.csvFile} (${r.recipients.length} Empfänger)`,
      ...(r.euPairs.length ? ['Weitere EU-Ansprechpartner:'].concat(r.euPairs.map((p, i) => `  ${i + 2}. ${p.name} <${p.email}>`)) : []),
      '', 'VORABPRÜFUNG', line,
      ...r.checklist.map((c) => `[${c.bestaetigt ? 'x' : ' '}] ${c.text}`),
      r.checklistConfirmedAt ? `bestätigt am ${U.stamp(new Date(r.checklistConfirmedAt))}` : null,
      '', `E-MAILS (${r.mails.length})`, line,
    ];
    r.mails.forEach((m, i) => {
      out.push(`#${i + 1} ${m.kind === 'admin' ? '(Administration) ' : ''}An: ${m.to}`);
      if (m.cc) out.push(`   CC: ${m.cc}`);
      out.push(`   Betreff: ${m.subject}`);
      out.push(`   Anhänge: ${m.attachments.length ? m.attachments.map((a) => a.fileName).join(', ') : 'keine'}`);
      out.push(`   Outlook-Entwurf: ${m.outlookDraftAt || 'nicht erstellt'}${m.edited ? ' · manuell bearbeitet' : ''}`);
    });
    if (r.recipients.length && r.mode === 'series') {
      out.push('', 'EMPFÄNGERLISTE', line);
      r.recipients.forEach((p, i) => out.push(`${String(i + 1).padStart(2, ' ')}. ${p.name} <${p.email}>`));
    }
    if (r.crmText) out.push('', 'CRM-TEXT', line, r.crmText);
    if (r.mails[0]) out.push('', 'TEXT DER ERSTEN E-MAIL', line, r.mails[0].text);
    return out.filter((x) => x !== null).join('\r\n');
  }

  function recordToPrintHtml(r) {
    const f = r.fields;
    const row = (k, v) => `<tr><th>${U.escapeHtml(k)}</th><td>${v}</td></tr>`;
    return `<div class="print-doc">
      <h1>Vorgangsprotokoll</h1>
      <p class="print-sub">${U.escapeHtml(r.id)} · erstellt ${U.escapeHtml(U.stamp(new Date(r.createdAt)))}${r.user && r.user.name ? ' · ' + U.escapeHtml(r.user.name) : ''}</p>
      <h2>Vorgang</h2>
      <table>${row('Vorlage', U.escapeHtml(r.template.name))}${row('Kundennummer', U.escapeHtml(f.kundennummer))}${row('Produkt', U.escapeHtml(f.produkt))}${row('Datum', U.escapeHtml(U.isoToDe(f.datumIso)))}${row('Gesprächspartnertyp', U.escapeHtml(f.typ))}
        ${r.mode === 'single' ? row('Gesprächspartner', U.escapeHtml([f.anrede, f.gespraechspartner].filter(Boolean).join(' ')) + ' &lt;' + U.escapeHtml(f.email) + '&gt;') : row('Serie', U.escapeHtml(r.csvFile) + ' – ' + r.recipients.length + ' Empfänger')}
        ${r.euPairs.length ? row('Weitere EU-Ansprechpartner', r.euPairs.map((p) => U.escapeHtml(p.name) + ' &lt;' + U.escapeHtml(p.email) + '&gt;').join('<br>')) : ''}
        ${row('Archiviert', r.archivedAt ? U.escapeHtml(U.stamp(new Date(r.archivedAt))) : 'nein')}</table>
      <h2>Vorabprüfung</h2>
      <ul>${r.checklist.map((c) => `<li>${c.bestaetigt ? '☑' : '☐'} ${U.escapeHtml(c.text)}</li>`).join('')}</ul>
      <h2>E-Mails</h2>
      <table><thead><tr><th>#</th><th>An / CC</th><th>Betreff</th><th>Anhänge</th><th>Entwurf</th></tr></thead><tbody>
      ${r.mails.map((m, i) => `<tr><td>${i + 1}${m.kind === 'admin' ? ' (Admin)' : ''}</td><td>${U.escapeHtml(m.to)}${m.cc ? '<br><small>CC: ' + U.escapeHtml(m.cc) + '</small>' : ''}</td><td>${U.escapeHtml(m.subject)}</td><td>${U.escapeHtml(m.attachments.map((a) => a.fileName).join(', ') || '–')}</td><td>${U.escapeHtml(m.outlookDraftAt || '–')}</td></tr>`).join('')}
      </tbody></table>
      ${r.crmText ? `<h2>CRM-Text</h2><pre>${U.escapeHtml(r.crmText)}</pre>` : ''}
    </div>`;
  }

  function printRecord(r) {
    const area = document.getElementById('print-area');
    area.innerHTML = recordToPrintHtml(r);
    document.body.classList.add('is-printing');
    const done = () => { document.body.classList.remove('is-printing'); area.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); setTimeout(done, 500); }, 50);
  }

  function downloads(r) {
    const base = U.safeFileName(`Vorgang_${r.fields.kundennummer}_${r.id}`);
    return {
      json: () => U.download(JSON.stringify(r, null, 2), base + '.json', 'application/json'),
      txt: () => U.download('﻿' + recordToText(r), base + '.txt', 'text/plain;charset=utf-8'),
      print: () => printRecord(r),
    };
  }

  function render(el) {
    const v = S.v, st = S.data.settings;
    const ctx = crmContext();
    if (v.crmText == null) v.crmText = PH.fill(st.crmSummaryTemplate || '', ctx, 'text');
    const links = (st.crmLinks || []).filter((l) => l.label && l.url);
    const openedCount = Object.keys(v.opened).length;
    const total = EA.steps[4].allMails().length;
    el.innerHTML = `
      ${ui.stepHead(5, 'CRM & Archiv', 'Vorgang im CRM dokumentieren und zentral archivieren.')}
      ${openedCount < total ? `<div class="alert alert-info">${icon('info')}${openedCount ? `${openedCount} von ${total} Entwürfen` : 'Noch kein Entwurf'} in Outlook erstellt. <button type="button" class="link-btn" data-go="4">Zurück zur E-Mail</button></div>` : ''}
      <section class="card">
        <h2 class="card-title">CRM-Links</h2>
        ${links.length ? `<div class="crm-grid">${links.map((l) => {
          const url = PH.fill(l.url, ctx, 'url');
          const safe = /^https?:\/\//i.test(url);
          return `<a class="crm-tile${safe ? '' : ' is-disabled'}" ${safe ? `href="${U.escapeHtml(url)}" target="_blank" rel="noopener"` : 'aria-disabled="true"'}>
            <span class="crm-ic">${icon('link')}</span>
            <span class="crm-txt"><strong>${U.escapeHtml(PH.fill(l.label, ctx, 'text'))}</strong><small>${U.escapeHtml(url.replace(/^https?:\/\//, ''))}</small></span>
            ${icon('open', 'crm-go')}</a>`;
        }).join('')}</div>` : '<p class="muted">Keine CRM-Links konfiguriert (Administration → CRM).</p>'}
      </section>
      <section class="card">
        <div class="card-title-row"><h2 class="card-title">CRM-Mustertext</h2>
          <div class="row-gap"><button type="button" class="btn btn-sm btn-ghost" id="s5-reset">${icon('refresh')}Neu erzeugen</button>
          <button type="button" class="btn btn-primary" id="s5-copy">${icon('copy')}Kopieren</button></div></div>
        <textarea class="textarea crm-text" id="s5-text" rows="${Math.min(14, v.crmText.split('\n').length + 1)}" aria-label="CRM-Mustertext">${U.escapeHtml(v.crmText)}</textarea>
      </section>
      <section class="card">
        <div class="card-title-row"><h2 class="card-title">Archivierung & Protokoll</h2>
          <span class="mode-chip">${EA.storage.mode === 'sharepoint' ? 'SharePoint-Liste „' + U.escapeHtml(EA.storage.CFG.archiveList) + '“' : 'Lokaler Browserspeicher'}</span></div>
        <div id="s5-archive-state"></div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-lg" id="s5-archive" ${v.archived ? 'disabled' : ''}>${icon('archive')}${v.archived ? 'Archiviert' : 'Vorgang archivieren'}</button>
          <span class="btn-row-sep"></span>
          <button type="button" class="btn" data-dl="json">${icon('download')}JSON</button>
          <button type="button" class="btn" data-dl="txt">${icon('download')}TXT</button>
          <button type="button" class="btn" data-dl="print">${icon('print')}Druckansicht</button>
        </div>
      </section>
      <footer class="step-nav">
        <button class="btn" type="button" data-go="4">${icon('left')}Zurück</button>
        <div class="step-nav-end"><button class="btn btn-lg" type="button" id="s5-new">${icon('refresh')}Neuen Vorgang starten</button></div>
      </footer>`;

    const ta = el.querySelector('#s5-text');
    ta.addEventListener('input', () => { v.crmText = ta.value; });
    el.querySelector('#s5-reset').addEventListener('click', () => { v.crmText = PH.fill(st.crmSummaryTemplate || '', crmContext(), 'text'); ta.value = v.crmText; });
    el.querySelector('#s5-copy').addEventListener('click', async (e) => {
      const ok = await U.copyText(ta.value);
      const b = e.currentTarget;
      if (ok) { b.innerHTML = icon('check') + 'Kopiert'; b.classList.add('is-ok'); setTimeout(() => { b.innerHTML = icon('copy') + 'Kopieren'; b.classList.remove('is-ok'); }, 2000); }
      else { ta.select(); U.toast('Kopieren nicht möglich – Text ist markiert, bitte Strg+C drücken.', 'warn'); }
    });
    el.querySelectorAll('[data-dl]').forEach((b) => b.addEventListener('click', () => downloads(buildRecord())[b.dataset.dl]()));
    el.querySelector('#s5-new').addEventListener('click', () => EA.app.newVorgang());
    el.querySelector('#s5-archive').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.innerHTML = '<span class="spinner"></span>Wird archiviert …';
      try {
        v.archived = { at: new Date().toISOString() };
        const rec = buildRecord();
        const res = await EA.storage.archive(rec);
        v.archived.where = res.where;
        U.toast('Vorgang archiviert.', 'ok');
        S.emit('change');
      } catch (err) {
        v.archived = null;
        U.toast('Archivieren fehlgeschlagen: ' + err.message, 'error');
      }
      b.disabled = !!v.archived;
      b.innerHTML = icon('archive') + (v.archived ? 'Archiviert' : 'Vorgang archivieren');
      renderArchiveState(el);
    });
    renderArchiveState(el);
  }

  function renderArchiveState(el) {
    const v = S.v;
    el.querySelector('#s5-archive-state').innerHTML = v.archived
      ? `<div class="alert alert-ok">${icon('check')}Archiviert am ${U.escapeHtml(U.stamp(new Date(v.archived.at)))} in ${U.escapeHtml(v.archived.where || '')}. Vorgangs-ID <code>${U.escapeHtml(v.id)}</code></div>`
      : `<p class="muted">Speichert Vorgangsdaten, Empfänger, Betreffzeilen, Anhangsnamen, Prüfbestätigung und CRM-Text. Vorgangs-ID <code>${U.escapeHtml(v.id)}</code></p>`;
  }

  EA.steps[5] = { render, buildRecord, recordToText, printRecord, downloads };
})(window.EA = window.EA || {});

</script>
<script>
/* Archiv-Ansicht: archivierte Vorgänge auflisten, Protokolle herunterladen */
(function (EA) {
  'use strict';
  const U = EA.util, ui = EA.ui, icon = ui.icon;
  let entries = [];

  async function render(el) {
    el.innerHTML = `
      <div class="page">
        <header class="page-head">
          <div><h1>Archiv</h1><p class="lead">${EA.storage.mode === 'sharepoint' ? `Die letzten 100 Vorgänge aus der SharePoint-Liste „${U.escapeHtml(EA.storage.CFG.archiveList)}“.` : 'Lokal archivierte Vorgänge in diesem Browser.'}</p></div>
          <div class="row-gap">
            <label class="search">${icon('search')}<input class="input" type="search" id="ar-q" placeholder="Kundennummer, Produkt, Name …" aria-label="Archiv durchsuchen"></label>
            <button type="button" class="btn" id="ar-reload">${icon('refresh')}Aktualisieren</button>
          </div>
        </header>
        <div class="card card-flush" id="ar-table"><p class="pad muted"><span class="spinner"></span>Lädt …</p></div>
      </div>`;
    el.querySelector('#ar-reload').addEventListener('click', () => render(el));
    el.querySelector('#ar-q').addEventListener('input', U.debounce(() => table(el), 150));
    try {
      entries = await EA.storage.listArchive();
    } catch (e) {
      el.querySelector('#ar-table').innerHTML = `<div class="alert alert-error">${icon('alert')}Archiv konnte nicht geladen werden: ${U.escapeHtml(e.message)}</div>`;
      return;
    }
    table(el);
  }

  function table(el) {
    const q = (el.querySelector('#ar-q').value || '').toLowerCase().trim();
    const list = entries.filter((e) => !q || [e.id, e.kundennummer, e.produkt, e.partner, e.vorlage, e.typ].join(' ').toLowerCase().includes(q));
    const host = el.querySelector('#ar-table');
    if (!list.length) { host.innerHTML = `<div class="empty">${icon('archive')}<p>${entries.length ? 'Kein Vorgang passt zur Suche.' : 'Noch keine archivierten Vorgänge.'}</p></div>`; return; }
    host.innerHTML = `<div class="table-wrap table-tall"><table class="table">
      <thead><tr><th>Erstellt</th><th>Kundennr.</th><th>Produkt</th><th>Datum</th><th>Gesprächspartner</th><th>Typ</th><th>Vorlage</th><th>Modus</th><th class="num">Empf.</th><th>Protokoll</th></tr></thead>
      <tbody>${list.map((e, i) => `<tr>
        <td>${U.escapeHtml(e.erstellt)}${e.von ? `<br><small class="muted">${U.escapeHtml(e.von)}</small>` : ''}</td>
        <td><strong>${U.escapeHtml(e.kundennummer)}</strong></td><td>${U.escapeHtml(e.produkt)}</td><td>${U.escapeHtml(e.datum)}</td>
        <td>${U.escapeHtml(e.partner)}</td><td>${U.escapeHtml(e.typ)}</td><td>${U.escapeHtml(e.vorlage)}</td><td>${U.escapeHtml(e.modus)}</td><td class="num">${e.anzahl || ''}</td>
        <td class="nowrap"><button type="button" class="btn btn-sm" data-i="${entries.indexOf(e)}" data-dl="txt">TXT</button>
          <button type="button" class="btn btn-sm" data-i="${entries.indexOf(e)}" data-dl="json">JSON</button>
          <button type="button" class="btn btn-sm btn-icon" data-i="${entries.indexOf(e)}" data-dl="print" aria-label="Drucken">${icon('print')}</button></td>
      </tr>`).join('')}</tbody></table></div>`;
    host.querySelectorAll('[data-dl]').forEach((b) => b.addEventListener('click', async () => {
      try {
        const rec = await EA.storage.getArchiveRecord(entries[Number(b.dataset.i)]);
        EA.steps[5].downloads(rec)[b.dataset.dl]();
      } catch (err) { U.toast('Protokoll nicht lesbar: ' + err.message, 'error'); }
    }));
  }

  EA.archiv = { render };
})(window.EA = window.EA || {});

</script>
<script>
/* Administration: Login (SHA-256), Templates, PDFs, CRM-Links, Admin-E-Mail, Einstellungen, Export/Import */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon, ST = EA.storage;
  const DEFAULT_HASH = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';
  const SESSION_KEY = 'ea.admin.session';

  let root = null;
  let section = 'templates';
  let selId = null;
  let draft = null;
  let dirty = false;
  let tab = 'allgemein';

  const PH_MAIL = EA.ph.CATALOG.map((c) => c.key);
  const PH_SHORT = ['Kundennummer', 'Produkt', 'Datum', 'Gespraechspartner', 'Gespraechspartnertyp', 'Email', 'Vorlage', 'VorgangsID'];
  const PH_CRM = PH_SHORT.concat(['Empfaenger', 'Modus', 'Anhang', 'Zeitstempel']);

  function isLoggedIn() {
    if (S.admin.loggedIn) return true;
    try { if (sessionStorage.getItem(SESSION_KEY) === S.data.settings.adminPasswordHash) S.admin.loggedIn = true; } catch (e) { /* ohne sessionStorage */ }
    return S.admin.loggedIn;
  }

  function render(el) {
    root = el;
    if (!isLoggedIn()) return renderLogin(el);
    const sections = [
      ['templates', 'Templates & PDFs'], ['crm', 'CRM-Links & Mustertext'], ['adminmail', 'Administrations-E-Mail'], ['settings', 'Einstellungen'], ['data', 'Daten & Export'],
    ];
    el.innerHTML = `
      <div class="page page-wide">
        <header class="page-head">
          <div><h1>Administration</h1><p class="lead">${ST.mode === 'sharepoint' ? `Änderungen gelten sofort für alle Mitarbeitenden (SharePoint-Liste „${U.escapeHtml(ST.CFG.templatesList)}“).` : 'Lokaler Testmodus – Änderungen gelten nur in diesem Browser. Für den zentralen Betrieb siehe sharepoint-setup.md.'}</p></div>
          <button type="button" class="btn" id="ad-logout">${icon('lock')}Abmelden</button>
        </header>
        ${S.data.settings.adminPasswordHash === DEFAULT_HASH ? `<div class="alert alert-warn">${icon('alert')}Das Startpasswort ist noch aktiv. Bitte unter <button type="button" class="link-btn" data-sec="settings">Einstellungen</button> ändern.</div>` : ''}
        ${ST.needsSetup ? `<div class="alert alert-info">${icon('info')}Die SharePoint-Liste ist noch leer. <button type="button" class="link-btn" id="ad-seed">Beispieldaten übernehmen</button> oder unter „Daten &amp; Export“ eine Exportdatei importieren.</div>` : ''}
        <div class="admin">
          <nav class="admin-nav" aria-label="Administrationsbereiche">
            ${sections.map(([k, l]) => `<button type="button" data-sec="${k}" aria-current="${section === k ? 'page' : 'false'}">${l}</button>`).join('')}
          </nav>
          <div class="admin-body" id="ad-body"></div>
        </div>
      </div>`;
    el.querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      section = b.dataset.sec; render(el);
    }));
    el.querySelector('#ad-logout').addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      S.admin.loggedIn = false; try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* egal */ }
      render(el);
    });
    const seedBtn = el.querySelector('#ad-seed');
    if (seedBtn) seedBtn.addEventListener('click', importSeed);
    const body = el.querySelector('#ad-body');
    ({ templates: renderTemplates, crm: renderCrm, adminmail: renderAdminMail, settings: renderSettings, data: renderData })[section](body);
  }

  async function leaveOk() {
    if (!dirty) return true;
    const ok = await ui.confirmBox('Ungespeicherte Änderungen', 'Das Template hat ungespeicherte Änderungen. Verwerfen?', 'Verwerfen', true);
    if (ok) { dirty = false; draft = null; }
    return ok;
  }

  /* ---------- Login ---------- */
  function renderLogin(el) {
    el.innerHTML = `
      <div class="login">
        <form class="card login-card" id="ad-login" autocomplete="off">
          <div class="login-icon">${icon('lock')}</div>
          <h1>Administration</h1>
          <p class="muted">Vorlagen, PDFs und CRM-Links werden zentral gepflegt. Bitte mit dem Administrationspasswort anmelden.</p>
          <div class="field"><label for="ad-pw">Passwort</label><input class="input" type="password" id="ad-pw" autocomplete="current-password" required><span class="err" id="ad-pw-err" role="alert"></span></div>
          <button class="btn btn-primary btn-lg" type="submit">Anmelden</button>
        </form>
      </div>`;
    const pw = el.querySelector('#ad-pw');
    el.querySelector('#ad-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const hash = await U.sha256(pw.value);
      if (hash === S.data.settings.adminPasswordHash) {
        S.admin.loggedIn = true;
        try { sessionStorage.setItem(SESSION_KEY, hash); } catch (err) { /* egal */ }
        render(el);
      } else {
        el.querySelector('#ad-pw-err').textContent = 'Passwort falsch.';
        pw.setAttribute('aria-invalid', 'true'); pw.select();
      }
    });
    setTimeout(() => pw.focus(), 30);
  }

  /* ---------- Templates ---------- */
  function renderTemplates(body) {
    const list = S.data.templates;
    if (!selId && list.length) selId = list[0].id;
    if (!draft || draft.id !== selId) { const t = list.find((x) => x.id === selId); draft = t ? U.clone(t) : null; dirty = false; }
    body.innerHTML = `
      <div class="tpl-admin">
        <aside class="tpl-list card card-flush">
          <div class="tpl-list-head"><strong>${list.length} Templates</strong><button type="button" class="btn btn-sm btn-primary" id="ad-new">${icon('plus')}Neu</button></div>
          ${['standard', 'ansprechpartner'].map((cat) => {
            const items = list.filter((t) => t.category === cat);
            return `<h3 class="tpl-list-group">${cat === 'standard' ? 'Standard' : 'Ansprechpartner'}</h3>
              <ul>${items.map((t) => `<li><button type="button" data-id="${U.escapeHtml(t.id)}" aria-current="${t.id === selId}" class="${t.active ? '' : 'is-inactive'}">
                <span class="tl-name">${U.escapeHtml(t.name)}</span>
                <span class="tl-meta">${t.partnerType ? `<span class="badge badge-type badge-xs" data-t="${U.escapeHtml(t.partnerType)}">${U.escapeHtml(t.partnerType)}</span>` : ''}${t.pdf && t.pdf.source !== 'none' ? `<span class="badge badge-pdf badge-xs">${icon('file')}PDF</span>` : ''}${t.active ? '' : '<span class="badge badge-xs">inaktiv</span>'}</span>
              </button></li>`).join('') || '<li class="muted small pad-x">keine</li>'}</ul>`;
          }).join('')}
        </aside>
        <section class="tpl-editor card card-flush" id="ad-editor"></section>
      </div>`;
    body.querySelectorAll('.tpl-list [data-id]').forEach((b) => b.addEventListener('click', async () => {
      if (b.dataset.id === selId || !(await leaveOk())) return;
      selId = b.dataset.id; draft = null; renderTemplates(body);
    }));
    body.querySelector('#ad-new').addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      draft = ST.normalizeTemplate({ id: '', name: 'Neues Template', sortOrder: (list.length + 1) * 10, checklist: [{ id: 'c1', text: '' }], mail: { to: '{{Email}}', cc: '', subject: '', bodyHtml: '<p>{{Briefanrede}},</p><p></p>' } });
      draft._new = true; selId = null; dirty = true; tab = 'allgemein';
      renderEditor(body.querySelector('#ad-editor'));
    });
    renderEditor(body.querySelector('#ad-editor'));
  }

  function markDirty() {
    dirty = true;
    const b = root.querySelector('#ad-save');
    if (b) b.disabled = false;
    const s = root.querySelector('#ad-dirty');
    if (s) s.hidden = false;
  }

  function renderEditor(host) {
    if (!draft) { host.innerHTML = `<div class="empty">${icon('file')}<p>Kein Template ausgewählt.</p></div>`; return; }
    const tabs = [['allgemein', 'Allgemein'], ['hinweise', 'Hinweise & Prozess'], ['checkliste', `Checkliste (${draft.checklist.length})`], ['mail', 'E-Mail'], ['bausteine', 'Textbausteine'], ['pdf', 'PDF']];
    host.innerHTML = `
      <header class="ed-head">
        <div><h2>${U.escapeHtml(draft.name || 'Ohne Namen')}</h2><span class="muted small">${draft._new ? 'Neu – noch nicht gespeichert' : 'Schlüssel: ' + U.escapeHtml(draft.id)}</span> <span class="tag tag-warn" id="ad-dirty" ${dirty ? '' : 'hidden'}>ungespeichert</span></div>
        <div class="row-gap">
          ${draft._new ? '' : `<button type="button" class="btn btn-ghost" id="ad-dup">${icon('copy')}Duplizieren</button><button type="button" class="btn btn-ghost btn-danger" id="ad-del">${icon('trash')}Löschen</button>`}
          <button type="button" class="btn btn-primary" id="ad-save" ${dirty ? '' : 'disabled'}>${icon('save')}Speichern</button>
        </div>
      </header>
      <nav class="subtabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${tab === k}" ${k === 'bausteine' && draft.category !== 'ansprechpartner' ? 'class="is-muted"' : ''}>${l}</button>`).join('')}</nav>
      <div class="ed-body" id="ad-tab"></div>`;
    host.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      tab = b.dataset.tab;
      host.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      renderTab(host.querySelector('#ad-tab'));
    }));
    host.querySelector('#ad-save').addEventListener('click', () => saveDraft());
    const dup = host.querySelector('#ad-dup');
    if (dup) dup.addEventListener('click', async () => {
      if (!(await leaveOk())) return;
      const c = U.clone(draft);
      c.id = ''; c.name = draft.name + ' (Kopie)'; c._new = true;
      if (c.pdf && c.pdf.source === 'upload') {
        try { const b = await ST.getPdfBytes(draft); c._pendingPdf = { name: draft.pdf.fileName, bytes: b }; } catch (e) { /* ohne PDF */ }
        c.pdf = { source: 'none' };
      }
      draft = c; selId = null; dirty = true; renderEditor(host);
    });
    const del = host.querySelector('#ad-del');
    if (del) del.addEventListener('click', async () => {
      if (!(await ui.confirmBox('Template löschen', `„${draft.name}“ wirklich löschen? Das hinterlegte PDF wird ebenfalls entfernt.`, 'Löschen', true))) return;
      try {
        await ST.deleteTemplate(draft.id);
        if (S.v.templateId === draft.id) S.v.templateId = null;
        draft = null; selId = null; dirty = false;
        await EA.app.reloadData();
        U.toast('Template gelöscht.', 'ok');
        render(root);
      } catch (e) { U.toast('Löschen fehlgeschlagen: ' + e.message, 'error'); }
    });
    renderTab(host.querySelector('#ad-tab'));
  }

  async function saveDraft() {
    if (!draft.name.trim()) { U.toast('Bitte einen Namen vergeben.', 'error'); tab = 'allgemein'; return false; }
    if (draft.category === 'ansprechpartner' && !draft.partnerType) { U.toast('Bitte den Ansprechpartnertyp wählen.', 'error'); return false; }
    if (draft._new) {
      let key = (draft.id || '').trim() || 'tpl_' + draft.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30);
      while (S.data.templates.some((t) => t.id === key)) key += '_2';
      draft.id = key;
    }
    draft.checklist = draft.checklist.filter((c) => c.text.trim());
    draft.contractNotes = draft.contractNotes.map((s) => s.trim()).filter(Boolean);
    const btn = root.querySelector('#ad-save');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Speichert …'; }
    try {
      const pending = draft._pendingPdf;
      const clean = U.clone(draft); delete clean._new; delete clean._pendingPdf;
      let saved = await ST.saveTemplate(clean);
      if (pending && pending.bytes) saved = await ST.setPdfUpload(saved, pending);
      selId = saved.id; dirty = false; draft = null;
      await EA.app.reloadData();
      U.toast('Template gespeichert.', 'ok');
      render(root);
      return true;
    } catch (e) {
      U.toast('Speichern fehlgeschlagen: ' + e.message, 'error');
      if (btn) { btn.disabled = false; btn.innerHTML = icon('save') + 'Speichern'; }
      return false;
    }
  }

  function bind(host, sel, prop, transform) {
    const el = host.querySelector(sel);
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      const val = el.type === 'checkbox' ? el.checked : el.value;
      const path = prop.split('.');
      let o = draft;
      while (path.length > 1) o = o[path.shift()];
      o[path[0]] = transform ? transform(val) : val;
      markDirty();
    });
    return el;
  }

  function renderTab(h) {
    const types = S.data.settings.partnerTypes;
    if (tab === 'allgemein') {
      h.innerHTML = `
        <div class="form-grid">
          <div class="field"><label for="t-name">Name</label><input class="input" id="t-name" value="${U.escapeHtml(draft.name)}"></div>
          <div class="field"><label for="t-id">Schlüssel (TemplateKey)</label><input class="input mono" id="t-id" value="${U.escapeHtml(draft.id)}" ${draft._new ? 'placeholder="wird aus dem Namen erzeugt"' : 'readonly'}><span class="hint">Eindeutig, nach dem Speichern nicht mehr änderbar.</span></div>
          <div class="field"><label for="t-cat">Art</label><select class="select" id="t-cat"><option value="standard" ${draft.category === 'standard' ? 'selected' : ''}>Standard-Template</option><option value="ansprechpartner" ${draft.category === 'ansprechpartner' ? 'selected' : ''}>Ansprechpartner-Template</option></select></div>
          <div class="field" ${draft.category === 'ansprechpartner' ? '' : 'hidden'} id="t-type-f"><label for="t-type">Ansprechpartnertyp</label><select class="select" id="t-type"><option value="">Bitte wählen …</option>${types.map((p) => `<option ${draft.partnerType === p ? 'selected' : ''}>${U.escapeHtml(p)}</option>`).join('')}</select></div>
          <div class="field"><label for="t-sort">Reihenfolge</label><input class="input" type="number" id="t-sort" value="${Number(draft.sortOrder) || 0}" step="10"></div>
          <div class="field"><label for="t-eu">EU-Ansprechpartner (Typ „EU“)</label><select class="select" id="t-eu">
            <option value="cc" ${draft.euPairsAs === 'cc' ? 'selected' : ''}>in CC setzen</option>
            <option value="to" ${draft.euPairsAs === 'to' ? 'selected' : ''}>zusätzlich ins An-Feld</option>
            <option value="none" ${draft.euPairsAs === 'none' ? 'selected' : ''}>nur über Platzhalter {{Name_2}} …</option></select></div>
          <div class="field field-span"><label class="check"><input type="checkbox" id="t-active" ${draft.active ? 'checked' : ''}> Aktiv – in der Vorlagenauswahl sichtbar</label></div>
        </div>`;
      bind(h, '#t-name', 'name');
      if (draft._new) bind(h, '#t-id', 'id', (v) => v.trim().replace(/[^A-Za-z0-9_-]/g, '_'));
      bind(h, '#t-cat', 'category').addEventListener('change', () => {
        h.querySelector('#t-type-f').hidden = draft.category !== 'ansprechpartner';
        if (draft.category === 'standard') draft.partnerType = null;
        root.querySelector('[data-tab="bausteine"]').classList.toggle('is-muted', draft.category !== 'ansprechpartner');
      });
      bind(h, '#t-type', 'partnerType', (v) => v || null);
      bind(h, '#t-sort', 'sortOrder', (v) => Number(v) || 0);
      bind(h, '#t-eu', 'euPairsAs');
      bind(h, '#t-active', 'active');
    } else if (tab === 'hinweise') {
      h.innerHTML = `
        <div class="field"><label for="t-notes">Hinweise zum Vertrag</label><textarea class="textarea" id="t-notes" rows="6">${U.escapeHtml(draft.contractNotes.join('\n'))}</textarea><span class="hint">Ein Hinweis pro Zeile. Erscheint als gelbe Hinweisbox in Schritt 1.</span></div>
        <div class="field"><label for="t-proc">Kurzbeschreibung des Prozesses</label><textarea class="textarea" id="t-proc" rows="6">${U.escapeHtml(draft.processDescription)}</textarea><span class="hint">Ein Prozessschritt pro Zeile – wird nummeriert angezeigt.</span></div>`;
      bind(h, '#t-notes', 'contractNotes', (v) => v.split('\n'));
      bind(h, '#t-proc', 'processDescription');
    } else if (tab === 'checkliste') {
      const draw = () => {
        h.innerHTML = `
          <p class="muted">Alle Punkte sind Pflicht: Erst wenn jeder abgehakt ist, wird die Datenerfassung freigeschaltet.</p>
          <ol class="edit-list">${draft.checklist.map((c, i) => `
            <li><span class="num">${i + 1}</span><input class="input" data-i="${i}" value="${U.escapeHtml(c.text)}" placeholder="Prüfpunkt">
              <button type="button" class="btn btn-ghost btn-icon" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="nach oben">${icon('up')}</button>
              <button type="button" class="btn btn-ghost btn-icon" data-down="${i}" ${i === draft.checklist.length - 1 ? 'disabled' : ''} aria-label="nach unten">${icon('down')}</button>
              <button type="button" class="btn btn-ghost btn-icon btn-danger" data-rm="${i}" aria-label="entfernen">${icon('trash')}</button></li>`).join('')}</ol>
          <button type="button" class="btn btn-sm" id="cl-add">${icon('plus')}Prüfpunkt hinzufügen</button>`;
        h.querySelectorAll('input[data-i]').forEach((inp) => inp.addEventListener('input', () => { draft.checklist[Number(inp.dataset.i)].text = inp.value; markDirty(); }));
        const move = (i, d) => { const a = draft.checklist; [a[i], a[i + d]] = [a[i + d], a[i]]; markDirty(); draw(); };
        h.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.up), -1)));
        h.querySelectorAll('[data-down]').forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.down), 1)));
        h.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { draft.checklist.splice(Number(b.dataset.rm), 1); markDirty(); draw(); }));
        h.querySelector('#cl-add').addEventListener('click', () => {
          draft.checklist.push({ id: 'c' + U.uuid().slice(0, 6), text: '' }); markDirty(); draw();
          const inputs = h.querySelectorAll('input[data-i]'); inputs[inputs.length - 1].focus();
        });
        const tb = root.querySelector('[data-tab="checkliste"]'); if (tb) tb.textContent = `Checkliste (${draft.checklist.length})`;
      };
      draw();
    } else if (tab === 'mail') {
      h.innerHTML = `
        <div class="form-grid">
          <div class="field"><label for="t-to">An</label><input class="input" id="t-to" value="${U.escapeHtml(draft.mail.to)}"><span class="hint">Standard: <code>{{Email}}</code>. Mehrere Adressen mit ; trennen.</span></div>
          <div class="field"><label for="t-cc">CC</label><input class="input" id="t-cc" value="${U.escapeHtml(draft.mail.cc)}" placeholder="optional"></div>
          <div class="field field-span"><label for="t-subj">Betreff</label><input class="input" id="t-subj" value="${U.escapeHtml(draft.mail.subject)}"><div id="t-subj-chips"></div></div>
          <div class="field field-span"><span class="label">E-Mail-Text</span><div id="t-body"></div>
            <span class="hint">${draft.category === 'ansprechpartner' ? '<code>{{Textbaustein}}</code> fügt den Baustein des gewählten Gesprächspartnertyps ein.' : 'Standard-Template: <code>{{Textbaustein}}</code> bleibt leer.'}</span></div>
        </div>`;
      bind(h, '#t-to', 'mail.to'); bind(h, '#t-cc', 'mail.cc');
      const subj = bind(h, '#t-subj', 'mail.subject');
      h.querySelector('#t-subj-chips').appendChild(EA.editor.chipBar(PH_SHORT, subj));
      EA.editor.create(h.querySelector('#t-body'), { html: draft.mail.bodyHtml, minHeight: 280, label: 'E-Mail-Text', placeholders: PH_MAIL, onChange: (x) => { draft.mail.bodyHtml = x; markDirty(); } });
    } else if (tab === 'bausteine') {
      if (draft.category !== 'ansprechpartner') {
        h.innerHTML = `<div class="alert alert-info">${icon('info')}Textbausteine gelten nur für Ansprechpartner-Templates. Bei Standard-Templates hat der Gesprächspartnertyp keinen Einfluss auf den Text.</div>`;
        return;
      }
      h.innerHTML = `<p class="muted">Je Gesprächspartnertyp ein Baustein. Er ersetzt <code>{{Textbaustein}}</code> im E-Mail-Text und darf selbst Platzhalter enthalten (z. B. <code>{{EU_Liste}}</code>).</p>
        ${types.map((p, i) => `<div class="field block-field"><span class="label"><span class="badge badge-type" data-t="${U.escapeHtml(p)}">${U.escapeHtml(p)}</span> Textbaustein</span><div id="tb-${i}"></div></div>`).join('')}`;
      draft.textBlocks = draft.textBlocks || {};
      types.forEach((p, i) => EA.editor.create(h.querySelector('#tb-' + i), { html: draft.textBlocks[p] || '', minHeight: 90, label: 'Textbaustein ' + p, placeholders: PH_MAIL.filter((k) => k !== 'Textbaustein'), onChange: (x) => { draft.textBlocks[p] = x; markDirty(); } }));
    } else if (tab === 'pdf') renderPdfTab(h);
  }

  /* ---------- PDF je Template ---------- */
  function renderPdfTab(h) {
    const p = draft.pdf || { source: 'none' };
    h.innerHTML = `
      <p class="muted">Das PDF wird beim Erstellen der E-Mail automatisch geladen und an die .eml angehängt. ${ST.mode === 'sharepoint' ? 'Hochgeladene Dateien werden als Anhang des Listenelements gespeichert.' : 'Lokal wird das PDF als Base64 im Browser gespeichert (empfohlen: unter 2 MB).'}</p>
      <div class="pdf-current">
        ${p.source === 'none' ? `<div class="empty empty-sm">${icon('file')}<p>Kein PDF hinterlegt.</p></div>` : `
          <div class="att att-lg"><span class="att-icon">PDF</span><span class="att-meta"><span class="att-name">${U.escapeHtml(p.fileName || '')}</span>
            <span class="att-size">${p.source === 'url' ? 'SharePoint-Dokument: ' + U.escapeHtml(p.url) : 'Hochgeladen' + (p.size ? ' · ' + U.formatBytes(p.size) : '') + (p.uploadedAt ? ' · ' + U.stamp(new Date(p.uploadedAt)) : '')}</span></span>
            <button type="button" class="btn btn-sm" id="pdf-view">${icon('eye')}Vorschau</button>
            <button type="button" class="btn btn-sm btn-danger" id="pdf-rm">${icon('trash')}Entfernen</button></div>`}
      </div>
      <h3 class="sub-h">PDF hochladen ${p.source !== 'none' ? '(ersetzt das aktuelle)' : ''}</h3>
      <label class="dropzone" id="pdf-drop" tabindex="0"><input type="file" accept="application/pdf,.pdf" id="pdf-file" hidden>${icon('upload')}<span><strong>PDF wählen</strong> oder hierher ziehen · max. 10 MB</span></label>
      <h3 class="sub-h">… oder SharePoint-Dokument verknüpfen</h3>
      <div class="url-row">
        <input class="input" id="pdf-url" placeholder="https://firma.sharepoint.com/sites/vertrieb/Freigegebene Dokumente/AGB.pdf" value="${p.source === 'url' ? U.escapeHtml(p.url) : ''}">
        <button type="button" class="btn" id="pdf-test">Testen</button>
        <button type="button" class="btn btn-primary" id="pdf-url-save">Verknüpfen</button>
      </div>
      <span class="hint">Direkter Pfad zur Datei (kein „Link kopieren“-Freigabelink). Die Datei wird bei jeder E-Mail aktuell aus der Bibliothek geladen.</span>
      <div id="pdf-msg"></div>`;

    const msg = (html, kind) => { h.querySelector('#pdf-msg').innerHTML = `<div class="alert alert-${kind || 'info'}">${html}</div>`; };
    const ensureSaved = async () => {
      if (!dirty && !draft._new) return true;
      const ok = await ui.confirmBox('Template zuerst speichern', 'Für die PDF-Verwaltung muss das Template gespeichert sein. Jetzt speichern?', 'Speichern');
      if (!ok) return false;
      const keepTab = tab;
      const res = await saveDraft();
      tab = keepTab;
      return res;
    };
    const current = () => S.data.templates.find((t) => t.id === (draft ? draft.id : selId));

    const upload = async (file) => {
      if (!file) return;
      if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { U.toast('Bitte eine PDF-Datei wählen.', 'error'); return; }
      if (file.size > 10 * 1024 * 1024) { U.toast('Das PDF ist größer als 10 MB.', 'error'); return; }
      if (!(await ensureSaved())) return;
      const bytes = new Uint8Array(await U.readFileAsArrayBuffer(file));
      const head = String.fromCharCode.apply(null, bytes.subarray(0, 5));
      if (head !== '%PDF-') { U.toast('Die Datei ist kein gültiges PDF.', 'error'); return; }
      try {
        const saved = await ST.setPdfUpload(current(), { name: file.name, bytes });
        selId = saved.id; draft = null;
        await EA.app.reloadData();
        U.toast('PDF gespeichert.', 'ok');
        tab = 'pdf'; render(root);
      } catch (e) { U.toast('PDF-Upload fehlgeschlagen: ' + e.message, 'error'); }
    };
    const fi = h.querySelector('#pdf-file');
    const drop = h.querySelector('#pdf-drop');
    fi.addEventListener('change', () => upload(fi.files[0]));
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } });
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => upload(e.dataTransfer.files[0]));

    const view = h.querySelector('#pdf-view');
    if (view) view.addEventListener('click', async () => {
      try {
        const bytes = await ST.getPdfBytes(current() || draft);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        await ui.modal({ title: p.fileName || 'PDF', wide: true, html: `<iframe class="pdf-frame" src="${url}" title="PDF-Vorschau"></iframe>`, buttons: [{ label: 'Schließen', value: true, primary: true }] });
        URL.revokeObjectURL(url);
      } catch (e) { msg(`${icon('alert')}PDF konnte nicht geladen werden: ${U.escapeHtml(e.message)}`, 'error'); }
    });
    const rm = h.querySelector('#pdf-rm');
    if (rm) rm.addEventListener('click', async () => {
      if (!(await ui.confirmBox('PDF entfernen', `„${p.fileName}“ von diesem Template entfernen?`, 'Entfernen', true))) return;
      if (!(await ensureSaved())) return;
      try {
        await ST.removePdf(current());
        draft = null; await EA.app.reloadData(); U.toast('PDF entfernt.', 'ok'); tab = 'pdf'; render(root);
      } catch (e) { U.toast('Entfernen fehlgeschlagen: ' + e.message, 'error'); }
    });
    h.querySelector('#pdf-test').addEventListener('click', async () => {
      const url = h.querySelector('#pdf-url').value.trim();
      if (!url) return;
      msg('<span class="spinner"></span>Lade Datei …');
      try {
        const b = await EA.sp.getFileBytes(url);
        const ok = String.fromCharCode.apply(null, b.subarray(0, 5)) === '%PDF-';
        msg(ok ? `${icon('check')}Datei erreichbar: ${U.formatBytes(b.length)}` : `${icon('alert')}Datei geladen (${U.formatBytes(b.length)}), aber sie sieht nicht wie ein PDF aus.`, ok ? 'ok' : 'warn');
      } catch (e) { msg(`${icon('alert')}Nicht erreichbar: ${U.escapeHtml(e.message)}${ST.mode === 'local' ? ' – im lokalen Modus blockiert der Browser meist den Zugriff auf SharePoint (CORS). Auf SharePoint funktioniert der Abruf.' : ''}`, 'error'); }
    });
    h.querySelector('#pdf-url-save').addEventListener('click', async () => {
      const url = h.querySelector('#pdf-url').value.trim();
      if (!/^(https?:\/\/|\/)/i.test(url)) { msg(`${icon('alert')}Bitte eine vollständige URL (https://…) oder einen serverrelativen Pfad (/sites/…) angeben.`, 'error'); return; }
      if (!(await ensureSaved())) return;
      try {
        await ST.setPdfUrl(current(), url);
        draft = null; await EA.app.reloadData(); U.toast('SharePoint-Dokument verknüpft.', 'ok'); tab = 'pdf'; render(root);
      } catch (e) { U.toast('Speichern fehlgeschlagen: ' + e.message, 'error'); }
    });
  }

  /* ---------- CRM ---------- */
  function renderCrm(body) {
    const s = U.clone(S.data.settings);
    const draw = () => {
      body.innerHTML = `
        <section class="card">
          <h2 class="card-title">CRM-Links</h2>
          <p class="muted">Erscheinen in Schritt 5 als Kacheln. Platzhalter in der URL werden URL-kodiert ersetzt, z. B. <code>https://crm.firma.de/kunde?id={{Kundennummer}}</code>.</p>
          <div class="crm-edit">${s.crmLinks.map((l, i) => `
            <div class="crm-edit-row">
              <span class="num">${i + 1}</span>
              <input class="input" data-i="${i}" data-k="label" value="${U.escapeHtml(l.label)}" placeholder="Bezeichnung" aria-label="Bezeichnung Link ${i + 1}">
              <input class="input mono" data-i="${i}" data-k="url" value="${U.escapeHtml(l.url)}" placeholder="https://…" aria-label="URL Link ${i + 1}">
              <button type="button" class="btn btn-ghost btn-icon btn-danger" data-rm="${i}" ${s.crmLinks.length <= 3 ? 'disabled' : ''} aria-label="Link ${i + 1} entfernen">${icon('trash')}</button>
            </div>`).join('')}</div>
          <div id="crm-chips"></div>
          <button type="button" class="btn btn-sm" id="crm-add">${icon('plus')}Link hinzufügen</button>
        </section>
        <section class="card">
          <h2 class="card-title">CRM-Mustertext</h2>
          <p class="muted">Vorlage für die Zusammenfassung in Schritt 5. Zusätzlich verfügbar: <code>{{Empfaenger}}</code>, <code>{{Modus}}</code>, <code>{{Anhang}}</code>.</p>
          <textarea class="textarea mono" id="crm-text" rows="12">${U.escapeHtml(s.crmSummaryTemplate)}</textarea>
          <div id="crm-text-chips"></div>
        </section>
        <div class="btn-row"><button type="button" class="btn btn-primary btn-lg" id="crm-save">${icon('save')}Speichern</button></div>`;
      let lastUrl = null;
      body.querySelectorAll('[data-k]').forEach((inp) => {
        inp.addEventListener('input', () => { s.crmLinks[Number(inp.dataset.i)][inp.dataset.k] = inp.value; });
        if (inp.dataset.k === 'url') inp.addEventListener('focus', () => { lastUrl = inp; });
      });
      body.querySelector('#crm-chips').appendChild(EA.editor.chipBar(['Kundennummer', 'Produkt', 'Datum', 'Gespraechspartnertyp', 'Email', 'Vorlage', 'VorgangsID'], () => lastUrl || body.querySelector('[data-k="url"]')));
      const ta = body.querySelector('#crm-text');
      ta.addEventListener('input', () => { s.crmSummaryTemplate = ta.value; });
      body.querySelector('#crm-text-chips').appendChild(EA.editor.chipBar(PH_CRM, ta));
      body.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { s.crmLinks.splice(Number(b.dataset.rm), 1); draw(); }));
      body.querySelector('#crm-add').addEventListener('click', () => { s.crmLinks.push({ label: '', url: '' }); draw(); });
      body.querySelector('#crm-save').addEventListener('click', async () => {
        const bad = s.crmLinks.filter((l) => l.url && !/^https?:\/\//i.test(l.url));
        if (bad.length) { U.toast('CRM-URLs müssen mit https:// oder http:// beginnen.', 'error'); return; }
        await saveSettings(s);
      });
    };
    draw();
  }

  async function saveSettings(s) {
    try {
      await ST.saveSettings(s);
      await EA.app.reloadData();
      U.toast('Gespeichert.', 'ok');
      render(root);
    } catch (e) { U.toast('Speichern fehlgeschlagen: ' + e.message, 'error'); }
  }

  /* ---------- Administrations-E-Mail ---------- */
  function renderAdminMail(body) {
    const s = U.clone(S.data.settings);
    body.innerHTML = `
      <section class="card">
        <h2 class="card-title">Administrations-E-Mail</h2>
        <p class="muted">Wird in Schritt 4 optional erzeugt. Unter dem Einleitungstext folgt automatisch eine Tabelle mit allen Vorgangsdaten.</p>
        <div class="form-grid">
          <div class="field"><label for="am-to">An</label><input class="input" id="am-to" value="${U.escapeHtml(s.adminMail.to)}" placeholder="vertragsadmin@firma.de"></div>
          <div class="field"><label for="am-cc">CC</label><input class="input" id="am-cc" value="${U.escapeHtml(s.adminMail.cc || '')}" placeholder="optional"></div>
          <div class="field field-span"><label for="am-subj">Betreff</label><input class="input" id="am-subj" value="${U.escapeHtml(s.adminMail.subject)}"><div id="am-chips"></div></div>
          <div class="field field-span"><span class="label">Einleitungstext</span><div id="am-intro"></div></div>
        </div>
      </section>
      <div class="btn-row"><button type="button" class="btn btn-primary btn-lg" id="am-save">${icon('save')}Speichern</button></div>`;
    ['to', 'cc', 'subject'].forEach((k) => {
      const inp = body.querySelector('#am-' + (k === 'subject' ? 'subj' : k));
      inp.addEventListener('input', () => { s.adminMail[k] = inp.value; });
    });
    body.querySelector('#am-chips').appendChild(EA.editor.chipBar(PH_SHORT, body.querySelector('#am-subj')));
    EA.editor.create(body.querySelector('#am-intro'), { html: s.adminMail.intro, minHeight: 140, placeholders: PH_SHORT, onChange: (x) => { s.adminMail.intro = x; } });
    body.querySelector('#am-save').addEventListener('click', () => {
      const bad = EA.eml.parseAddressList(s.adminMail.to + ';' + (s.adminMail.cc || '')).filter((a) => !U.isEmail(a.email) && !/\{\{/.test(a.email));
      if (bad.length) { U.toast('Ungültige Adresse: ' + bad.map((a) => a.email).join(', '), 'error'); return; }
      saveSettings(s);
    });
  }

  /* ---------- Einstellungen ---------- */
  function renderSettings(body) {
    const s = U.clone(S.data.settings);
    const cfg = ST.CFG;
    body.innerHTML = `
      <section class="card">
        <h2 class="card-title">Gesprächspartnertypen</h2>
        <p class="muted">Ein Typ pro Zeile. „EU“ schaltet in Schritt 3 die zusätzlichen Paare aus Name und E-Mail frei.</p>
        <textarea class="textarea" id="st-types" rows="5">${U.escapeHtml(s.partnerTypes.join('\n'))}</textarea>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="st-types-save">${icon('save')}Typen speichern</button></div>
      </section>
      <section class="card">
        <h2 class="card-title">Administrationspasswort ändern</h2>
        <div class="form-grid">
          <div class="field"><label for="st-pw1">Neues Passwort</label><input class="input" type="password" id="st-pw1" autocomplete="new-password" minlength="8"><span class="hint">Mindestens 8 Zeichen. Gespeichert wird nur der SHA-256-Hash.</span></div>
          <div class="field"><label for="st-pw2">Wiederholen</label><input class="input" type="password" id="st-pw2" autocomplete="new-password"><span class="err" id="st-pw-err"></span></div>
        </div>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="st-pw-save">${icon('lock')}Passwort ändern</button></div>
      </section>
      <section class="card">
        <h2 class="card-title">Datenquelle</h2>
        <dl class="kv">
          <dt>Modus</dt><dd>${ST.mode === 'sharepoint' ? '<span class="pill pill-ok">SharePoint</span>' : '<span class="pill">Lokal</span>'} ${U.escapeHtml(ST.message)}</dd>
          <dt>Site</dt><dd><code>${U.escapeHtml(EA.sp.getSite() || '–')}</code></dd>
          <dt>Template-Liste</dt><dd><code>${U.escapeHtml(cfg.templatesList)}</code></dd>
          <dt>Archiv-Liste</dt><dd><code>${U.escapeHtml(cfg.archiveList)}</code></dd>
        </dl>
        <p class="hint">Site-URL und Listennamen stehen im Block <code>window.EA_CONFIG</code> am Anfang der HTML-/ASPX-Datei.</p>
      </section>`;
    body.querySelector('#st-types-save').addEventListener('click', () => {
      const types = Array.from(new Set(body.querySelector('#st-types').value.split('\n').map((x) => x.trim()).filter(Boolean)));
      if (!types.length) { U.toast('Mindestens ein Typ ist nötig.', 'error'); return; }
      s.partnerTypes = types;
      saveSettings(s);
    });
    body.querySelector('#st-pw-save').addEventListener('click', async () => {
      const a = body.querySelector('#st-pw1').value, b = body.querySelector('#st-pw2').value;
      const err = body.querySelector('#st-pw-err');
      if (a.length < 8) { err.textContent = 'Mindestens 8 Zeichen.'; return; }
      if (a !== b) { err.textContent = 'Die Passwörter stimmen nicht überein.'; return; }
      s.adminPasswordHash = await U.sha256(a);
      try { sessionStorage.setItem(SESSION_KEY, s.adminPasswordHash); } catch (e) { /* egal */ }
      saveSettings(s);
    });
  }

  /* ---------- Daten ---------- */
  function renderData(body) {
    body.innerHTML = `
      <section class="card">
        <h2 class="card-title">Export</h2>
        <p class="muted">Sichert alle Templates (inkl. hochgeladener PDFs als Base64), CRM-Links und Einstellungen in einer JSON-Datei – zum Sichern oder zum Übertragen von der lokalen Testversion nach SharePoint.</p>
        <button type="button" class="btn btn-primary" id="dt-export">${icon('download')}Export herunterladen</button>
      </section>
      <section class="card">
        <h2 class="card-title">Import</h2>
        <p class="muted">Templates mit gleichem Schlüssel werden überschrieben, neue hinzugefügt.</p>
        <label class="check"><input type="checkbox" id="dt-replace"> Templates, die nicht in der Datei stehen, löschen</label>
        <label class="dropzone dropzone-sm" tabindex="0"><input type="file" accept=".json,application/json" id="dt-file" hidden>${icon('upload')}<span><strong>JSON-Datei wählen</strong></span></label>
      </section>
      <section class="card">
        <h2 class="card-title">Beispieldaten</h2>
        <p class="muted">Legt die 6 mitgelieferten Beispiel-Templates mit Muster-PDFs, 3 CRM-Links und die Administrations-E-Mail an (vorhandene Templates mit gleichem Schlüssel werden überschrieben). Das Passwort bleibt unverändert.</p>
        <button type="button" class="btn" id="dt-seed">${icon('plus')}Beispieldaten übernehmen</button>
        ${ST.mode === 'local' ? `<button type="button" class="btn btn-danger" id="dt-reset">${icon('trash')}Lokale Daten zurücksetzen</button>` : ''}
      </section>`;
    body.querySelector('#dt-export').addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true;
      try {
        const data = await ST.exportJson(S.data);
        U.download(JSON.stringify(data, null, 2), `email-assistent-export_${U.stampCompact()}.json`, 'application/json');
      } catch (err) { U.toast('Export fehlgeschlagen: ' + err.message, 'error'); }
      b.disabled = false;
    });
    const fi = body.querySelector('#dt-file');
    fi.addEventListener('change', async () => {
      const f = fi.files[0]; if (!f) return;
      try {
        const obj = JSON.parse(new TextDecoder().decode(await U.readFileAsArrayBuffer(f)));
        const replace = body.querySelector('#dt-replace').checked;
        if (!(await ui.confirmBox('Import starten', `${(obj.templates || []).length} Templates importieren${replace ? ' und fehlende löschen' : ''}?`, 'Importieren', replace))) return;
        await ST.importJson(obj, { replace });
        await EA.app.reloadData();
        U.toast('Import abgeschlossen.', 'ok');
        draft = null; selId = null; section = 'templates'; render(root);
      } catch (err) { U.toast('Import fehlgeschlagen: ' + err.message, 'error'); }
      fi.value = '';
    });
    body.querySelector('#dt-seed').addEventListener('click', importSeed);
    const rs = body.querySelector('#dt-reset');
    if (rs) rs.addEventListener('click', async () => {
      if (!(await ui.confirmBox('Zurücksetzen', 'Alle lokalen Templates, Einstellungen und das lokale Archiv löschen und die Beispieldaten neu laden?', 'Zurücksetzen', true))) return;
      ['ea.v1.templates', 'ea.v1.settings', 'ea.v1.archive'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* egal */ } });
      S.admin.loggedIn = false; try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* egal */ }
      location.reload();
    });
  }

  async function importSeed() {
    try {
      const seed = U.clone(EA.seed);
      seed.settings.adminPasswordHash = S.data.settings.adminPasswordHash;
      await ST.importJson(seed, { replace: false });
      await EA.app.reloadData();
      U.toast('Beispieldaten übernommen.', 'ok');
      draft = null; selId = null; section = 'templates'; render(root);
    } catch (e) { U.toast('Übernahme fehlgeschlagen: ' + e.message, 'error'); }
  }

  EA.admin = { render, hasUnsaved: () => dirty };
})(window.EA = window.EA || {});

</script>
<script>
/* Start, Navigation zwischen Bereichen und Schritten, Stepper und Zusammenfassung */
(function (EA) {
  'use strict';
  const U = EA.util, S = EA.state, ui = EA.ui, icon = ui.icon;

  function setView(view) {
    S.view = view;
    U.$$('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.view === view)));
    ['vorgang', 'archiv', 'admin'].forEach((v) => { U.$('#view-' + v).hidden = v !== view; });
    if (view === 'archiv') EA.archiv.render(U.$('#view-archiv'));
    if (view === 'admin') EA.admin.render(U.$('#view-admin'));
    if (view === 'vorgang') go(S.step, true);
    window.scrollTo(0, 0);
  }

  function go(step, force) {
    step = Math.max(1, Math.min(5, Number(step)));
    if (!S.canEnter(step)) {
      // auf den höchsten erreichbaren Schritt zurückfallen
      while (step > 1 && !S.canEnter(step)) step--;
    }
    if (S.step === 4 && step !== 4 && EA.steps[4].isEditing() && !force) {
      U.toast('Bitte die Bearbeitung der E-Mail zuerst übernehmen oder verwerfen.', 'warn');
      return;
    }
    S.step = step;
    U.$$('.step').forEach((s) => { s.hidden = Number(s.dataset.step) !== step; });
    EA.steps[step].render(U.$('#step-' + step));
    updateChrome();
    const stage = U.$('#step-' + step);
    const h = stage.querySelector('h1');
    if (h && !force) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: force ? 'auto' : 'smooth' });
  }

  function updateChrome() {
    U.$$('#stepper li').forEach((li) => {
      const n = Number(li.dataset.step);
      const btn = li.querySelector('button');
      const can = S.canEnter(n);
      li.classList.toggle('is-current', n === S.step);
      li.classList.toggle('is-done', S.isDone(n) && n !== S.step);
      li.classList.toggle('is-locked', !can);
      btn.disabled = !can;
      btn.setAttribute('aria-current', n === S.step ? 'step' : 'false');
      li.querySelector('.dot').innerHTML = S.isDone(n) && n !== S.step ? icon('check') : !can ? icon('lock') : String(n);
    });
    renderSummary();
  }

  function renderSummary() {
    const v = S.v, t = S.template(), f = v.fields;
    const rows = [];
    rows.push(['Vorgang', `<code>${U.escapeHtml(v.id)}</code>`]);
    rows.push(['Vorlage', t ? U.escapeHtml(t.name) : '<span class="muted">–</span>']);
    if (t && t.pdf && t.pdf.source !== 'none') rows.push(['Anhang', EA.steps[1].pdfBadge(t)]);
    if (t) {
      const done = t.checklist.filter((c) => v.checks[c.id]).length;
      rows.push(['Prüfung', `${done}/${t.checklist.length}${S.checklistDone() ? ' ' + icon('check', 'ic-ok') : ''}`]);
    }
    if (f.kundennummer) rows.push(['Kundennr.', U.escapeHtml(f.kundennummer)]);
    if (f.produkt) rows.push(['Produkt', U.escapeHtml(f.produkt)]);
    if (f.typ) rows.push(['Typ', U.escapeHtml(f.typ)]);
    if (v.mode === 'series') {
      const n = S.validRecipients().length;
      rows.push(['Serie', n ? `${n} Empfänger` : '<span class="muted">keine CSV</span>']);
    } else if (f.gespraechspartner) rows.push(['Partner', U.escapeHtml(f.gespraechspartner)]);
    const eu = S.euPairsFilled().length;
    if (eu) rows.push(['EU-Paare', String(eu)]);
    if (v.mails) {
      const total = EA.steps[4].allMails().length;
      rows.push(['Entwürfe', `${Object.keys(v.opened).length}/${total}`]);
    }
    if (v.archived) rows.push(['Archiv', icon('check', 'ic-ok') + ' archiviert']);
    U.$('#summary').innerHTML = `<h2>Zusammenfassung</h2><dl>${rows.map(([k, val]) => `<dt>${k}</dt><dd>${val}</dd>`).join('')}</dl>`;
  }

  async function reloadData() {
    S.data = await EA.storage.loadAll();
    if (S.v.templateId && !S.template()) S.v.templateId = null;
    updateChrome();
  }

  async function newVorgang() {
    const dirty = S.v.templateId && !S.v.archived;
    if (dirty && !(await ui.confirmBox('Neuer Vorgang', 'Der aktuelle Vorgang ist noch nicht archiviert. Trotzdem neu beginnen?', 'Neu beginnen', true))) return;
    S.reset();
    if (S.view !== 'vorgang') setView('vorgang'); else go(1, true);
  }

  function showModeBadge() {
    const b = U.$('#mode-badge');
    const sp = EA.storage.mode === 'sharepoint';
    b.className = 'mode-badge ' + (sp ? 'is-sp' : 'is-local');
    b.innerHTML = `<span class="dot-live"></span>${sp ? 'SharePoint' : 'Lokal'}`;
    b.title = EA.storage.message;
    const banner = U.$('#banner');
    if (!sp && EA.sp.isSharePointHost()) {
      banner.hidden = false;
      banner.innerHTML = `${icon('alert')}<span>${U.escapeHtml(EA.storage.message)} Hinweise in <code>sharepoint-setup.md</code>.</span>`;
    }
  }

  async function loadUser() {
    if (EA.storage.mode !== 'sharepoint') return;
    try {
      const u = await EA.sp.request('/_api/web/currentuser?$select=Title,Email,LoginName');
      S.user = { name: u.Title, email: u.Email };
    } catch (e) { /* ohne Benutzerinfo weiter */ }
  }

  async function start() {
    document.body.classList.add('is-loading');
    try {
      S.data = await EA.storage.init();
    } catch (e) {
      console.error(e);
      U.toast('Daten konnten nicht geladen werden: ' + e.message, 'error');
    }
    showModeBadge();
    loadUser();

    U.$$('.tab').forEach((t) => t.addEventListener('click', () => {
      if (S.view === 'admin' && EA.admin.hasUnsaved() && t.dataset.view !== 'admin') {
        ui.confirmBox('Ungespeicherte Änderungen', 'Im Template-Editor gibt es ungespeicherte Änderungen. Bereich trotzdem verlassen?', 'Verlassen', true).then((ok) => { if (ok) setView(t.dataset.view); });
        return;
      }
      setView(t.dataset.view);
    }));
    U.$$('#stepper button').forEach((b) => b.addEventListener('click', () => go(b.closest('li').dataset.step)));
    U.$('#btn-new').addEventListener('click', newVorgang);
    // Zurück/Weiter-Buttons in allen Schritten
    U.$('#view-vorgang').addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (b && !b.disabled) go(b.dataset.go);
    });
    S.on('change', updateChrome);
    window.addEventListener('beforeunload', (e) => {
      if ((S.v.mails && !S.v.archived) || EA.admin.hasUnsaved()) { e.preventDefault(); e.returnValue = ''; }
    });

    document.body.classList.remove('is-loading');
    go(1, true);
  }

  EA.app = { go, setView, reloadData, newVorgang, updateChrome };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.EA = window.EA || {});

</script>
</body>
</html>
