import { Block, Round, material } from './architecture';

const white = '#f4f6f3';
const stucco = '#e7eae5';
const concrete = '#d3d8d2';
const slate = '#32454e';
const glass = '#477c8a';
const skylight = '#79c0cc';
const solar = '#294c60';
const ecoGreen = '#4ca672';
const livingWall = '#5c8c50';
const lawn = '#749a5a';
const timber = '#947052';
const water = '#48bdd0';

function EcoTree({ x, y = 0.24, z, s = 0.78 }: { x: number; y?: number; z: number; s?: number }) {
  return (
    <group position={[x, y, z]}>
      <Round y={0.38 * s} r={0.07 * s} h={0.72 * s} c="#6d533e" s={6} />
      <mesh position={[0, 0.94 * s, 0]} material={material('#5c8b50')} castShadow>
        <icosahedronGeometry args={[0.42 * s, 1]} />
      </mesh>
    </group>
  );
}

/** Sleek Zero-Emission Electric Delivery Truck parked at the Clean Loading Bay. */
function ElectricTruck({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.28, z]}>
      {/* White cargo box with green EV stripe */}
      <Block y={0.62} z={-0.35} w={1.12} h={0.96} d={2.15} c={white} />
      <Block y={0.62} z={-0.35} w={1.15} h={0.18} d={1.85} c={ecoGreen} shadow={false} />
      {/* Aerodynamic electric cab */}
      <Block y={0.48} z={1.08} w={1.02} h={0.72} d={0.78} c={white} />
      <Block y={0.62} z={1.48} w={0.86} h={0.3} d={0.06} c={glass} shadow={false} />
      {/* Wheels */}
      {[-0.56, 0.56].flatMap((wx) =>
        [-1.05, 0.25, 1.15].map((wz) => (
          <Block key={wx + ':' + wz} x={wx} y={0.18} z={wz} w={0.14} h={0.32} d={0.34} c="#2c373b" />
        )),
      )}
    </group>
  );
}

/**
 * Verdant CleanTech Manufacturing (11.4w × 23.8d, [92.5, 3.85]):
 * - North Zone: Sawtooth-Roof Solar-Clad Clean Manufacturing Hall with clerestory skylights,
 *   living botanical facade wall & zero-emission air/vapor filtration scrubbers
 * - Center Zone: 2-Story Glazed Sustainable R&D & Assembly Atrium topped by a Living Green Roof
 * - South Zone: Clean Electric Logistics Loading Bays (2 EV delivery trucks), Solar EV Charging Canopy & Bioswale Pond
 */
export function EcoFactory() {
  return (
    <>
      {/* === UNIFIED GREEN-CAMPUS INDUSTRIAL PLINTH (11.4 × 23.8) === */}
      <Block y={0.11} w={11.4} h={0.22} d={23.8} c="#cbd1ca" />
      <Block y={0.24} w={10.95} h={0.05} d={23.35} c={lawn} shadow={false} />
      <Block y={0.27} w={10.2} h={0.06} d={22.5} c={concrete} shadow={false} />

      {/* ===================================================================== */}
      {/* NORTH ZONE: SAWTOOTH SOLAR-CLAD CLEAN MANUFACTURING HALL (z = -5.4)   */}
      {/* ===================================================================== */}
      <group position={[0, 0, -5.4]}>
        {/* Main clean white & mass-timber factory body */}
        <Block y={1.85} w={9.4} h={3.15} d={10.4} c={white} />
        {/* Crisp eco-green horizontal brand stripe */}
        <Block y={3.18} w={9.5} h={0.22} d={10.5} c={ecoGreen} shadow={false} />
        {/* Panoramic daylight ribbon windows along East & North walls */}
        <Block x={4.74} y={1.95} w={0.08} h={1.25} d={8.6} c={glass} shadow={false} />
        <Block y={1.95} z={-5.24} w={7.6} h={1.25} d={0.08} c={glass} shadow={false} />
        {/* Vertical mass-timber structural louvers on East facade */}
        {[-3.6, -1.8, 0, 1.8, 3.6].map((lz) => (
          <Block key={'tl' + lz} x={4.78} y={1.85} z={lz} w={0.14} h={3.1} d={0.18} c={timber} />
        ))}
        {/* Living Botanical Green Wall along West Facade */}
        <Block x={-4.74} y={1.82} w={0.14} h={2.55} d={8.4} c={livingWall} />
        {[-3.0, -1.0, 1.0, 3.0].map((gz) => (
          <Block key={'gw' + gz} x={-4.8} y={1.82} z={gz} w={0.08} h={2.6} d={0.12} c={timber} />
        ))}

        {/* === 4 ICONIC TILTED SAWTOOTH SOLAR ROOF BAYS === */}
        {[-3.75, -1.25, 1.25, 3.75].map((sz, i) => (
          <group key={'st' + i} position={[0, 3.45, sz]}>
            {/* Tilted roof deck facing South (+Z) */}
            <Block y={0.58} z={0.15} w={9.35} h={0.14} d={2.55} rx={0.42} c={stucco} />
            {/* Dark-blue Photovoltaic Solar Panel Array covering the tilted roof! */}
            <Block y={0.68} z={0.15} w={8.6} h={0.06} d={2.18} rx={0.42} c={solar} />
            {/* Solar cell silver grid lines */}
            {[-2.8, 0, 2.8].map((gx) => (
              <Block key={gx} x={gx} y={0.72} z={0.15} w={0.06} h={0.02} d={2.15} rx={0.42} c="#95b0bc" shadow={false} />
            ))}
            {/* Vertical North-facing Clerestory Daylight Skylight Glass */}
            <Block y={0.55} z={-1.02} w={9.1} h={1.02} d={0.1} c={skylight} shadow={false} />
            {/* Side gable end caps */}
            {[-4.62, 4.62].map((ex) => (
              <Block key={ex} x={ex} y={0.45} z={-0.1} w={0.14} h={0.85} d={2.1} c={white} />
            ))}
          </group>
        ))}

        {/* Twin Clean Zero-Emission Vapor Recovery / Air Filtration Towers (North-West Corner) */}
        {[-3.5, -2.05].map((fx, fi) => (
          <group key={'vf' + fi} position={[fx, 3.45, -4.35]}>
            <Round y={1.15} r={0.46} h={2.25} c={white} s={14} />
            <Round y={1.75} r={0.5} h={0.22} c={ecoGreen} s={14} />
            <Round y={2.32} r={0.36} h={0.18} c={slate} s={14} />
          </group>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* CENTER ZONE: 2-STORY GLAZED R&D & LIVING-ROOF ATRIUM (z = +2.85)      */}
      {/* ===================================================================== */}
      <group position={[0, 0, 2.85]}>
        <Block y={1.55} w={9.2} h={2.55} d={5.6} c={white} />
        <Block y={1.55} w={9.3} h={1.95} d={4.8} c={glass} shadow={false} />
        <Block y={1.55} z={2.84} w={7.8} h={1.85} d={0.08} c={glass} shadow={false} />
        {/* Vertical timber sun-shading fins */}
        {[-3.4, -1.7, 0, 1.7, 3.4].map((fx) => (
          <Block key={'af' + fx} x={fx} y={1.55} z={2.88} w={0.14} h={2.5} d={0.18} c={timber} />
        ))}
        {/* Crisp cantilevered roof fascia with eco-green trim */}
        <Block y={2.92} w={9.65} h={0.18} d={6.05} c={white} />
        <Block y={3.04} w={9.75} h={0.08} d={6.15} c={ecoGreen} />
        {/* Lush Living Green Roof Garden with Cedar Walkways & Skylight */}
        <Block y={3.1} w={8.8} h={0.1} d={5.2} c={lawn} shadow={false} />
        <Block y={3.14} w={2.4} h={0.12} d={2.2} c={skylight} shadow={false} />
        <EcoTree x={-3.1} y={3.14} z={-1.1} s={0.55} />
        <EcoTree x={3.1} y={3.14} z={1.1} s={0.55} />

        {/* 3 Clean Electric Loading Dock Doors along South Wall */}
        {[-2.6, 0, 2.6].map((dx) => (
          <group key={'ld' + dx} position={[dx, 0, 2.84]}>
            <Block y={0.95} w={1.55} h={1.35} d={0.12} c={slate} />
            <Block y={1.68} w={1.72} h={0.12} d={0.18} c={ecoGreen} />
          </group>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* SOUTH ZONE: EV LOGISTICS APRON, SOLAR CHARGING CANOPY & BIOSWALE POND */}
      {/* ===================================================================== */}
      <Block y={0.31} z={8.55} w={9.8} h={0.04} d={5.2} c="#5a656a" shadow={false} />
      {/* 2 Zero-Emission Electric Delivery Trucks at Loading Docks */}
      <ElectricTruck x={-2.6} z={7.35} />
      <ElectricTruck x={0.0} z={7.35} />

      {/* Solar-Canopy EV Charging Station (South-West Corner) */}
      <group position={[-2.6, 0.32, 10.2]}>
        {[-1.5, 1.5].map((cx) => (
          <Round key={cx} x={cx} y={0.78} r={0.08} h={1.52} c={slate} s={6} />
        ))}
        <Block y={1.58} w={3.8} h={0.1} d={1.85} rx={0.18} c={white} />
        <Block y={1.64} w={3.55} h={0.06} d={1.65} rx={0.18} c={solar} />
      </group>

      {/* Rainwater Harvesting Bioswale Pond & Eco Trees (South-East Corner) */}
      <group position={[3.15, 0.32, 8.95]}>
        <Block y={0.08} w={3.2} h={0.14} d={3.6} c={stucco} />
        <Block y={0.16} w={2.6} h={0.06} d={3.0} c={water} shadow={false} />
      </group>

      {/* Perimeter Corner Eco Trees */}
      <EcoTree x={-4.65} z={-11.15} s={0.74} />
      <EcoTree x={4.65} z={-11.15} s={0.74} />
      <EcoTree x={4.65} z={11.15} s={0.74} />
    </>
  );
}
