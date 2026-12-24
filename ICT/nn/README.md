# OSINT Toolkit — Project Report & Presentation

**BSCYS-1 · ICT Lab Project · 23 December 2026**

Group: **Saad Ahmad (Group Leader)**, Soban Ali, Saadullah Malik, M. Umar, M. Ali

This folder contains the original **OSINT Toolkit** web app together with the report (HTML and editable Word formats) and presentation, all built around its exact source code:

| Deliverable | Files | What it is |
| --- | --- | --- |
| **Project report (HTML / PDF)** | `report.html`, `report.css`, `report.js` | 6-page A4 report: cover, abstract, introduction, architecture, front-end, JavaScript/API walkthrough, testing, limitations, future work and references. Prints to a 6-page A4 PDF. |
| **Project report (Word)** | `report.docx` | Editable 6-page A4 Word version of the report: native text, tables and syntax-highlighted code blocks, Word headers/footers, and high-resolution artwork, architecture diagram and screenshots. |
| **Presentation** | `slides.html`, `slides.css`, `slides.js` | 19-slide 1280×720 animated presentation with fragments, speaker notes, overview grid, keyboard control and a print-to-PDF handout. |

The five original project files — `index.html`, `ip.html`, `password.html`, `style.css`, `script.js` — are **unchanged** and remain the working web app.

---

## Open it

Double-click either file, or serve the folder locally:

```powershell
python -m http.server 8123 --bind 127.0.0.1
```

- Report: <http://localhost:8123/report.html>
- Slides: <http://localhost:8123/slides.html>

Opening via `file://` also works. Both pages link to each other (toolbar button on the report; **Report** button on the slides). For the editable report, just open `report.docx` in Microsoft Word (uses Segoe UI and Consolas, standard on Windows).

## Presenting the slides

| Action | Keys / control |
| --- | --- |
| Next step / slide | `→` `↓` `Space` `PgDn` `Enter` |
| Previous step / slide | `←` `↑` `PgUp` `Backspace` |
| First / last slide | `Home` / `End` |
| Slide overview grid | `O` (arrows move, `Enter` opens, click jumps) |
| Speaker notes drawer | `N` |
| Fullscreen | `F` |
| Keyboard help | `?` |
| Close overlay / drawer | `Esc` |
| Print 19-page handout | `P` or `Ctrl+P` |
| Touch | swipe left / right |
| Deep link | `slides.html#slide-14` |

Fragments advance first; once a slide's fragments are exhausted the next key moves on. Going back restores the previous slide's fragments. The URL hash stays in sync with the current slide.

The deck has three interactive tools: `O` overview, `N` speaker notes and `?` help. All 19 slides include speaker notes with timings (about 17 minutes in total).

## Printing / saving as PDF

- **Report:** open `report.html` → **Print / Save as PDF**. Paper A4, margins **None**, scale 100%, background graphics **on**. Result: exactly **6 A4 pages**.
- **Word report:** open `report.docx` in Word → **File → Save As → PDF** (or Export). Result: exactly **6 A4 pages**; headers, footers and page numbers update automatically.
- **Slides handout:** open `slides.html` → `P` (or `Ctrl+P`). Paper size follows the slide page size (1280×720 px = 13.33×7.5 in), margins **None**, background graphics **on**. Result: exactly **19 landscape pages**, one per slide, with every fragment and entrance animation forced visible.

Both web deliverables were verified by printing to PDF in headless Chrome (report = 6 pages at 595×842 pt; slides = 19 pages at 960×540 pt). `report.docx` was verified by exporting it from Word to PDF: 6 A4 pages at 595×842 pt.

## What is in the deliverables

- **Editable Word report:** `report.docx` contains native editable text, tables and syntax-highlighted code blocks with Word headers/footers and page fields; only the cover background, architecture diagram and the three live-results screenshots are embedded as high-resolution images.
- **Exact code excerpts** from `index.html`, `style.css` and `script.js`, syntax-highlighted with the original line numbers.
- **Diagrams** for the system architecture, request lifecycle, file dependencies, password hashing flow and k-anonymity range query.
- **Real screenshots** of the running toolkit: `assets/shots/home.jpg`, `ip-scan.jpg`, `password-breached.jpg`, `password-safe.jpg` (plus cropped `*-card.jpg` versions). Sources use port `8123`.
- **Test results:** 7 of 7 checks passed in Chrome on 23 December 2026 — navigation, valid IP (`8.8.8.8`), blank IP (own connection), invalid IP (`not-an-ip`), breached password (`password`), unique password and empty password.
- **Privacy:** k-anonymity explained with the real hash `SHA-1("password") = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8` — only prefix `5BAA6` is sent; HIBP returns 1,978 suffixes and the browser finds the match locally (count 52,373,976).
- **Honest limitations:** ipwho.is returned HTTP 429 during rapid testing; `fetch()` calls have no `try/catch` retry; the layout is fixed-width using a remote background image; lookups are one at a time. Each limitation is paired with a concrete next step.

## Assets & visual approach

- Every illustration, diagram and icon is hand-built **SVG/CSS** inside the report and slide templates (no external chart or icon libraries).
- Screenshots in `assets/shots/` are real captures of the toolkit; `assets/osint-bg.jpg` is the toolkit's own background image, downloaded locally so the deck and report do not depend on the remote host.
- `assets/favicon.svg` is a small hand-built favicon for the report and slides.
- Image-generation tooling was unavailable (API balance), so all artwork was produced as native vector graphics, CSS and real captures instead.

## Folder map

```
index.html  ip.html  password.html  style.css  script.js   ← original app (untouched)
report.html report.css report.js                            ← 6-page report
report.docx                                                 ← editable Word version of the 6-page report
slides.html slides.css slides.js                            ← 19-slide presentation
assets/
  osint-bg.jpg
  favicon.svg
  shots/  home.jpg  ip-scan.jpg  password-breached.jpg  password-safe.jpg       ← 1920×1200 captures
          home-card.jpg  ip-card.jpg  pw-breached-card.jpg  pw-safe-card.jpg   ← crops used in the slides
          home.png  ip-scan.png  password-breached.png  password-safe.png      ← lossless raw captures
README.md
```

## Notes for the live demo

1. Open `index.html`, then `ip.html` — try `8.8.8.8`, leave the box blank, then try `not-an-ip`.
2. Open `password.html` — try `password`, then `Xy9#vQ2!mN7$kL4@`, then submit an empty box.
3. ipwho.is is a free keyless API; if it answers **HTTP 429**, wait a few seconds before retrying. The current `script.js` does not yet handle that case — slide 16 and slide 18 call it out.
