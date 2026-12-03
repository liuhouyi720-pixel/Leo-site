# Green M&A thesis — website handoff

## Status and preview

The owner authorized production deployment on December 3, 2026. Publish through the existing `main` branch → Vercel integration for `leo-site-web`.

Production page: `https://leo-site-web.vercel.app/projects/green-ma-thesis/`

From the repository root, serve the existing static site:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory Web
```

- Collection: `http://127.0.0.1:8765/projects.html`
- Case study: `http://127.0.0.1:8765/projects/green-ma-thesis/`
- PDF: `http://127.0.0.1:8765/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf`

The page is an English editorial overview, not a complete translation. Original Chinese thesis retained unchanged. Author displayed as Houyi Liu; institution expanded to Southwestern University of Finance and Economics. March 2026 comes from the title page; no exact completion day is inferred.

## Local resources

| File | Purpose |
| --- | --- |
| `Web/projects/green-ma-thesis/index.html` | Standalone English article, navigation, accessible data table, source links, PDF download |
| `Web/projects/green-ma-thesis/thesis.css` | Scoped, responsive page styles; system fonts; CSS framework illustration |
| `Web/projects/green-ma-thesis/thesis.js` | Year selection using original amounts, shared chart scale, optional contents highlighting |
| `Web/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf` | Byte-for-byte original, 45 file pages |
| `Web/projects/green-ma-thesis/assets/abstract-preview.webp` | Preview rendered from original PDF file page 4 |
| `Web/projects/green-ma-thesis/assets/favicon.svg` | Local geometric monogram; no icon CDN |
| `Web/projects.json` | New entry with `detailUrl`, `dateLabel`, topics, summary, PDF link |
| `Web/projects-hub.js` | Optional internal case-study link and human-readable date label; existing demo links preserved |
| `docs/projects/green-ma-thesis-assets.json` | Asset provenance, byte counts, SHA-256 checksum |
| `.tmp/green-ma/` | Local extraction/rendering and verification intermediates; outside the deployed `Web` root |

No third-party fonts, image hosts, chart libraries, CDN scripts, analytics, or remote PDF services are needed by the thesis page. The diagram is an editorial explanation, not a quantitative causal model. The original source remains at the user-supplied path; no edits were made there. The existing Projects page retains its existing shared stylesheet.

## Data and citation map

Links use **PDF file page numbers**, not printed page numbers.

| Content | Source |
| --- | --- |
| Author, institution, month | File pp. 1–2 |
| English abstract preview | File p. 4 |
| Research design | §1.4, file p. 9 |
| 2023 acquisition, 100% equity | §3.2.2, file p. 16 |
| 2023–2025 commitments; 2023–2024 actuals | §3.3, file p. 17 |
| Policy support | §4.1, file pp. 18–19 |
| Asset stability; peer comparison and comparability constraint | §4.2, file pp. 20–21 |
| Synergies and mixed operating indicators | §4.3, file pp. 22–25 |
| Contracts and downside protections | §4.4, file pp. 25–26 |
| DuPont, EVA, market-adjusted CAR | Chapter 5, file pp. 27–34 |
| Limitations | §7.2, file p. 39 |

Original profit amounts, **RMB ten-thousands**:

| Year | Committed | Realized | Reported fulfillment |
| --- | ---: | ---: | ---: |
| 2023 | 36,930.21 | 52,551.62 | 142.30% |
| 2024 | 34,342.46 | 65,439.99 | 190.55% |

Website amounts in **RMB millions** divide the original figures by 100. The chart holds a common 0–700 million axis. Ratios and surpluses use unrounded original numbers. A static two-year data table remains available without JavaScript. No 2025 actual results are inferred.

## Editorial review notes for the owner

These are source-consistency observations, not corrections to the thesis. No independent review of issuer filings was performed for this website presentation.

1. **Compensation form:** §3.3.1 (file p. 17) describes shares first and cash as a supplement; §4.4.2 (file p. 26) describes cash compensation. The page refers generally to compensation provisions and impairment testing, without choosing one description.
2. **CAR figures:** file p. 32 states an event-day peak of 6.12%; file p. 33 gives 9.94% at T=0 and describes subsequent reversal. The overview retains only the qualitative initial positive reaction followed by retreat, with no numeric headline or reconstructed chart. It does not equate that event window with the March 2023 closing.
3. **ROE and asset turnover:** Table 3 (file p. 23) and Table 4 (file pp. 28–29) contain differing figures and series. The website explains the purpose of DuPont analysis without selecting a numeric ROE series.
4. **Policy table scope and units:** Table 1 (file p. 19) mixes unit labels and uses profit values distinct from §3.3's target-company actuals. The overview does not display a policy contribution percentage as a target-company headline or combine these series.
5. **Observation windows:** the text calls 2022–2024 a post-acquisition window despite the 2023 acquisition date. The page avoids that label and describes peer revenue comparisons as indirect evidence; it does not present peer or group variability as a measured target-company effect.
6. The original PDF title page includes a student identifier and the original declaration. It is preserved in full as requested; no new personal data is added to the webpage.

The public-facing article summarizes the supported findings, uses measured causal language, distinguishes target-company results from group measures, and links readers to the supplied source. It does not add financial recommendations or claim new empirical verification.

## Local verification (2026-11-10)

- Projects loads five entries; Green M&A filters to the thesis and its internal link opens the new page.
- 2024 switch produces 190.55%, RMB 343.42m committed, RMB 654.40m realized, and RMB 310.98m surplus. The default 2023 values agree with §3.3.2.
- Browser-served PDF returns HTTP 200 with `application/pdf`, 1,060,871 bytes, and the same SHA-256 as the original.
- Local link/asset targets and in-page anchors validated; PDF preview loads.
- Desktop, tablet, and phone widths checked (1440, 768, 390, 320px); no horizontal overflow on the thesis page.
- JavaScript syntax and `git diff --check` pass. Article text and both-year data table are present in the static HTML.
- No deployment, remote upload, Git commit, or Git push was performed.
