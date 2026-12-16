# E-Tunes Experience Management — Appointment Letter Generator

This is a static HR-only website for GitHub Pages. It generates a two-page A4 PDF directly in the browser and does not open the print dialog.

## Important: add your actual letterhead artwork
The Python reference you supplied refers to `letterhead.png` and `continuation_page.png`, but those image files were not included with the code. This replacement therefore provides upload fields for the two original images. Upload them once in the browser; the website saves them in that browser's local storage and uses them as full-page A4 backgrounds. It does not invent or substitute a company letterhead.

- Page 1: upload your official `letterhead.png`.
- Page 2: upload your official `continuation_page.png`.
- The authorised signatory is text only: Aqeeb Shariff, Human Resources. No signature image is used.

## Run
1. Extract the ZIP.
2. Open `index.html` in Chrome or Edge.
3. Fill in employee information.
4. Upload both official stationery images.
5. Click **Download appointment letter PDF**.

## GitHub Pages
Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the root of a GitHub repository. In Settings → Pages, choose Deploy from a branch, `main`, `/ (root)`.

## Notes
- A4 portrait, fixed two-page document, consistent Helvetica body font; headings are bold.
- jsPDF is loaded from a CDN, so internet access is required to generate the PDF.
- Artwork is stored locally in the current browser. It is not uploaded to GitHub by the generator.
- The supplied appointment-letter text is retained. Check all employee details and terms before issuing.
- Because each company's stationery has a different clear-text area, confirm that the text-safe space on your supplied letterhead begins around 62 mm from the top of page 1 and that page 2 has sufficient writing space. Adjust `let y = 62` in `app.js` if your letterhead has a taller header.
