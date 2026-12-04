# HomePass

**A digital property footprint and handover passport for homeowners and landlords.**

HomePass records everything a new owner needs to know about a house: where to turn off the water, power and gas; every paint colour and code; every appliance's model, serial number and warranty; the full repair and renovation history room by room; and all certificates and recurring maintenance. It all fits in one portable `.homepass.json` file that you hand over on completion day.

The app runs entirely in the browser. There is no backend, and nothing is uploaded.

## Features

- **Property overview**: address, type, tenure, EPC badge, council tax band and the utility suppliers.
- **Two modes**: *Seller / Edit Mode* and a read-only *Buyer Handover View* with a welcome note from the seller.
- **Walk the House**: interactive multi-floor SVG plan. Drag rooms to move them, use the teal corner handle to resize, and add floors as needed.
- **Utility & emergency pins**: stopcock, consumer unit, boiler, gas and electric meters, alarm panel, each with an exact location and shut-off instructions. Amber pins are emergency isolation points; teal pins are utility points.
- **Room drawer**: finishes and specs (paint brand, colour, code and finish with swatch; flooring; windows), appliances with warranty status, and a dated work history with contractor contacts and costs.
- **Compliance timeline**: gas safety, EICR, FENSA, roof and gutters and more, with *Valid*, *Due Soon* (within 60 days) or *Action Needed* badges, plus one-click "log completed and roll forward".
- **Handover centre**: download a `.homepass.json` pack, load one, or print or save a structured PDF manual.
- **Autosave** to `localStorage`. A fully populated sample 3-bed semi loads on the first visit.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

Requires Node 20.19+ (Node 22 recommended).

## Deploy to GitHub Pages

1. Push this project to a GitHub repository on the `main` branch.
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` now runs `.github/workflows/deploy.yml`, which builds the site and publishes it to `https://<user>.github.io/<repo>/`.

`vite.config.ts` uses `base: './'`, so the build works under any repository name or custom domain without changes.

## Project structure

```
src/
  types/property.ts        All TypeScript interfaces (Property, Room, UtilityPin, ComplianceItem…)
  data/sampleProperty.ts   Sample 1930s 3-bed semi in Birmingham (dates relative to today)
  lib/                     dates/status helpers, constants, localStorage + import/export
  hooks/useProperty.ts     State store with debounced autosave
  components/              Header, PropertyOverview, EmergencyPanel, FloorPlanSection,
                           FloorPlanCanvas (SVG drag/resize), RoomDrawer, PinDrawer,
                           ComplianceSection, HandoverCenter, PrintManual
```

## Data & privacy

Data lives only in the browser where you enter it (`localStorage` key `homepass:property:v1`). Clearing site data deletes it, so download the handover pack to keep a backup. The import step validates and repairs any `.homepass.json` file before loading it.

> Information in a HomePass is supplied by the owner. Always use a Gas Safe registered engineer for gas work and a registered electrician for electrical work.
