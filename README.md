# Celeres City

An interactive personal portfolio built with Next.js, TypeScript, Three.js, React Three Fiber, and Drei. The city models are built from geometry and render live in WebGL. The portfolio landmarks sit among residential blocks, shops, public spaces, an inland lake, a regional airport, a shopping mall, and a working coastal harbor. Cloud banks mark the exploration boundary. The orthographic viewing footprint also has a world-space limit. The City Directory offers keyboard-accessible access to the same portfolio sections.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run typecheck` and `npm run build` to verify a production build.

## Explore

Drag with the primary mouse button to pan, drag with the secondary button to orbit, and scroll to zoom. On a touch screen, drag with one finger to orbit, drag with two fingers to pan, and pinch to zoom. The map controls also provide zoom, rotation, and reset buttons. Choose a building or use the City Directory to open its section.

## City master plan

Open the [top-down plan](public/celeres-city-master-plan.svg). The plan in `app/city/master-plan.ts` supplies the roads, parcels, landmarks, lake, airport, marina, minimap, and boundary extents.

With Node.js 22.18 or later, run `npm run plan:check` to validate the road graph, traffic routes, footprints, setbacks, and facility reserves. Run `npm run plan:draw` to regenerate the SVG or `npm run camera:check` to sweep the supported camera ranges.

## Update the portfolio

- Edit portfolio content in `app/city/content.ts` and landmark positions in `app/city/master-plan.ts`.
- Add building geometry in `app/city/architecture.tsx` and an icon in `app/city/icons.ts`. Road junctions and sidewalks are assembled in `app/city/streets.tsx`, the mall and dock port in `app/city/commercial-port.tsx`, the lake and airport in `app/city/infrastructure.tsx`, surrounding blocks and marina in `app/city/urban-district.tsx`, and camera limits in `app/city/camera-bounds.ts`.
- Add verified portfolio details to the location records. Update `resumePath` to point to the actual résumé PDF once it is available. The included download is a short profile based on the name and title supplied in the brief.
- Set `NEXT_PUBLIC_PORTFOLIO_EMAIL`, `NEXT_PUBLIC_PORTFOLIO_GITHUB`, `NEXT_PUBLIC_PORTFOLIO_LINKEDIN`, and optionally `NEXT_PUBLIC_PORTFOLIO_SOCIAL` in `.env.local`. The links appear when configured. The contact form opens a draft in the visitor’s email application when a public email address is configured.
