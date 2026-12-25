# Pavel Belousov — portfolio site (desktop)

Plain static site: HTML + CSS + a little vanilla JS. No build step, no dependencies.

    index.html   Home (header, hero, cases, extra work, CTA, footer)
    cv.html      CV page (PDF shown at max 794px, links clickable, Download PDF, To Portfolio)
    case.html    Case Details page, opened as case.html?case=<slug>
    css/ js/ fonts/ icons/ img/ cv/

Host the folder as-is on any static host over HTTPS (copy-to-clipboard needs a secure context).
To preview locally:  `python -m http.server 8000`  then open http://localhost:8000

## Swapping in missing images
- Case 2:  img/cases/case2-left.png + case2-right.png (placeholders in index.html)
- Case 3 (Republic): placeholders in index.html (.rp-*)
- Case logos: icons/logo-sber.svg, logo-republic.svg, logo-mindai.svg (neutral placeholders now)
- icons/linkedin.svg was drawn to match the other "Neo" icons (not exported from Figma)

## Updating the CV
Replace cv/Pavel_Belousov_Product_Designer.pdf, then re-render cv/cv-page.png and re-place the
.cv-link overlays in cv.html (they use % positions taken from the PDF link annotations).

## Not done yet (as agreed)
Mobile version, lower sections of the Case Details page.


## Update notes
- Real LinkedIn icon and case logos (Sber, Republic, Mind AI) are in `icons/`.
- Hover / active colours follow the Buttons Behavior frame (#1A96FF / #006EE6).
- `icons/download.svg` is drawn by me (no asset supplied) - replace with your own if you have one.
- Case Details: Industry / Role for cases 2-4 are provisional - edit them in `CASES` in `js/main.js`.
- Still missing: case 2 and case 3 images (placeholders), mobile, lower Case Details sections.


## Languages
- English is the main site (`/`), Russian lives in `/ru/` (same three pages, shared CSS/JS/assets from the parent folder).
- The footer flag button switches between them. It is temporary: delete the `@@SWITCH@@` line in the footer of the generator when it is no longer needed.

## Experiments you can roll back
- Arrow nudge on hover: block `EXPERIMENT: arrow nudge` at the end of `css/styles.css`.
- Hero photo flying into the header: `js/photo-fly.js`, its `<script>` tag, the `fx-photo-fly` body class, `data-scrolled-by` on the header and the `EXPERIMENT: photo fly` block in `css/styles.css`.
