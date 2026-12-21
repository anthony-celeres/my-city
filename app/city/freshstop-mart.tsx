import { Block, BriseSoleil, HipRoof, PH, Round, material } from './architecture';

const white = PH.ivory;
const stucco = PH.plaster;
const stone = PH.coral;
const asphalt = '#566166';
const slate = PH.kamagong;
const glass = PH.glassTeal;
const warmGlow = PH.capiz;
const teal = '#1d7a7c';
const amber = PH.brass;
const mint = '#63c4a4';
const lawn = PH.lawn;

/** Original geometric FreshStop 24/7 starburst-sun emblem (teal, amber & mint). */
function FreshStopBadge({ x = 0, y = 0, z = 0, s = 1, ry = 0 }: { x?: number; y?: number; z?: number; s?: number; ry?: number }) {
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]} scale={[s, s, s]}>
      {/* Rounded-feel deep teal sign housing */}
      <Block w={1.42} h={1.08} d={0.14} c={teal} />
      <Block y={0.5} w={1.46} h={0.08} d={0.16} c={amber} />
      <Block y={-0.5} w={1.46} h={0.08} d={0.16} c={mint} />
      {/* Sunburst diamond + warm amber core */}
      <Block x={-0.32} y={0.02} z={0.09} w={0.44} h={0.44} d={0.05} rz={Math.PI / 4} c={amber} shadow={false} />
      <Round x={-0.32} y={0.02} z={0.12} r={0.15} h={0.04} rx={Math.PI / 2} c={white} s={12} />
      {/* Stylized horizontal "24/7" bar motif */}
      <Block x={0.28} y={0.14} z={0.09} w={0.54} h={0.14} d={0.04} c={white} shadow={false} />
      <Block x={0.28} y={-0.12} z={0.09} w={0.54} h={0.12} d={0.04} c={mint} shadow={false} />
    </group>
  );
}

function ParkedCar({ x, z, color, ry = 0 }: { x: number; z: number; color: string; ry?: number }) {
  return (
    <group position={[x, 0.3, z]} rotation={[0, ry, 0]}>
      <Block y={0.22} w={0.76} h={0.3} d={1.48} c={color} />
      <Block y={0.44} z={-0.06} w={0.64} h={0.3} d={0.78} c="#3b5a64" />
      <Block y={0.58} z={-0.06} w={0.6} h={0.06} d={0.62} c={color} />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Block key={sx + ':' + sz} x={sx * 0.38} y={0.12} z={sz * 0.46} w={0.12} h={0.21} d={0.24} c="#2f3a3b" />
        )),
      )}
    </group>
  );
}

function Shrub({ x, z, s = 0.7 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0.25, z]}>
      <Round y={0.32 * s} r={0.07 * s} h={0.58 * s} c="#6d5440" s={6} />
      <mesh position={[0, 0.78 * s, 0]} material={material('#618c52')} castShadow>
        <icosahedronGeometry args={[0.42 * s, 1]} />
      </mesh>
    </group>
  );
}

/**
 * FreshStop 24/7 Neighborhood Market (11.2w × 12.6d, directly south / in front of St. Claire Medical Center):
 * - Original modern teal, amber & mint 24/7 convenience market design
 * - Faces North (-Z) toward St. Claire Medical Center across Uptown Blvd
 * - Front asphalt parking lot with painted bays, wheel stops & parked cars
 * - Bright illuminated 24/7 glass storefront, angled modern overhang canopy, corner pylon & outdoor patio
 */
export function FreshStopMart() {
  return (
    <>
      {/* === BASE PLINTH & PERIMETER LANDSCAPING (11.2 × 12.6) === */}
      <Block y={0.11} w={11.2} h={0.22} d={12.6} c="#cfc7b4" />
      <Block y={0.24} w={10.8} h={0.05} d={12.2} c={lawn} shadow={false} />
      <Block y={0.27} w={10.1} h={0.06} d={11.5} c={stone} shadow={false} />

      {/* ===================================================================== */}
      {/* NORTH FORECOURT PARKING LOT (facing St. Claire Medical Center)        */}
      {/* ===================================================================== */}
      <group position={[-0.75, 0, -3.15]}>
        <Block y={0.31} w={8.1} h={0.05} d={5.3} c={asphalt} shadow={false} />
        {[-3.4, -1.7, 0, 1.7, 3.4].map((px) => (
          <Block key={'bay' + px} x={px} y={0.342} z={1.35} w={0.08} h={0.015} d={2.15} c={white} shadow={false} />
        ))}
        {[-2.55, -0.85, 0.85, 2.55].map((wx) => (
          <Block key={'ws' + wx} x={wx} y={0.37} z={2.22} w={1.12} h={0.1} d={0.18} c={stucco} />
        ))}
        <ParkedCar x={-2.55} z={1.25} color="#dfd2b2" ry={0} />
        <ParkedCar x={0.85} z={1.25} color="#6b969e" ry={Math.PI} />
      </group>

      {/* Storefront Pedestrian Walkway & Teal Safety Bollards */}
      <Block y={0.32} z={0.15} w={9.7} h={0.08} d={1.45} c="#e6dfd0" shadow={false} />
      {[-3.6, -2.2, -0.95, 0.95, 2.2, 3.6].map((bx) => (
        <Round key={'bol' + bx} x={bx} z={-0.42} y={0.56} r={0.075} h={0.44} c={teal} s={8} />
      ))}

      {/* ===================================================================== */}
      {/* FRESHSTOP 24/7 STORE BUILDING (South Half, z = +3.1)                  */}
      {/* ===================================================================== */}
      <group position={[0, 0, 3.1]}>
        {/* Main modern market body (warm stucco + timber/stone wainscot) */}
        <Block y={1.58} w={9.0} h={2.52} d={4.6} c={stucco} />
        <Block y={0.62} w={9.12} h={0.64} d={4.72} c="#9e7a5a" />

        {/* Bright 24/7 Illuminated Glass Storefront (North Facade facing Hospital) */}
        <Block y={1.48} z={-2.32} w={8.1} h={1.85} d={0.08} c={glass} shadow={false} />
        <Block y={1.45} z={-2.35} w={7.65} h={1.62} d={0.04} c={warmGlow} shadow={false} />
        {/* Automatic sliding glass double doors */}
        <Block y={1.32} z={-2.38} w={1.65} h={1.78} d={0.07} c={slate} />
        <Block y={1.32} z={-2.4} w={1.42} h={1.62} d={0.05} c="#a8dce0" shadow={false} />
        <Block y={1.32} z={-2.42} w={0.06} h={1.64} d={0.04} c={white} shadow={false} />
        {/* Sleek teal window mullions */}
        {[-3.2, -1.9, 1.9, 3.2].map((mx) => (
          <Block key={'m' + mx} x={mx} y={1.48} z={-2.38} w={0.09} h={1.86} d={0.08} c={teal} />
        ))}
        {/* Side showcase windows */}
        {[-1, 1].map((sx) => (
          <group key={'sw' + sx}>
            <Block x={sx * 4.53} y={1.52} z={-0.65} w={0.08} h={1.42} d={2.2} c={glass} shadow={false} />
            <Block x={sx * 4.56} y={1.52} z={-0.65} w={0.04} h={1.18} d={1.85} c={warmGlow} shadow={false} />
          </group>
        ))}

        {/* === CONTEMPORARY FILIPINO TINDAHAN RAIN CANOPY & TIMBER SOFFIT === */}
        <Block y={2.68} z={-0.25} w={9.65} h={0.08} d={5.45} c={PH.narra} shadow={false} />
        <Block y={2.76} z={-0.25} w={9.8} h={0.14} d={5.6} c={white} />
        <Block y={3.14} z={-0.25} w={9.74} h={0.52} d={5.54} c={teal} />
        <Block y={3.46} z={-0.25} w={9.88} h={0.14} d={5.68} c={amber} />
        <Block y={2.87} z={-0.25} w={9.8} h={0.1} d={5.6} c={mint} />
        <BriseSoleil x={-3.6} y={1.58} z={-2.42} w={1.4} h={1.8} d={0.12} count={5} c={PH.molave} />
        <BriseSoleil x={3.6} y={1.58} z={-2.42} w={1.4} h={1.8} d={0.12} count={5} c={PH.molave} />

        {/* Original FreshStop 24/7 Emblem facing North & South */}
        <FreshStopBadge x={0} y={3.42} z={-3.08} s={1.08} ry={Math.PI} />
        <FreshStopBadge x={0} y={3.3} z={2.56} s={0.85} ry={0} />

        {/* Clean Flat Roof + Rooftop HVAC Units + Solar Panels */}
        <Block y={3.56} z={-0.25} w={9.35} h={0.08} d={5.15} c="#d4d8d2" />
        <Block x={-2.3} y={3.8} z={0.4} w={1.45} h={0.44} d={1.25} c="#9aa3a0" />
        <Block x={2.4} y={3.76} z={0.55} w={1.15} h={0.36} d={1.05} c="#8d9694" />
        {[-0.4, 0.8].map((sx) => (
          <Block key={'sp' + sx} x={sx} y={3.72} z={-1.1} w={1.05} h={0.06} d={1.5} rx={0.18} c="#355666" />
        ))}

        {/* Side Ice & Beverage Cooler (West Exterior) */}
        <Block x={-4.72} y={0.72} z={1.25} w={0.44} h={0.78} d={1.1} c={white} />
        <Block x={-4.74} y={0.86} z={1.25} w={0.46} h={0.16} d={0.95} c={teal} shadow={false} />
      </group>

      {/* ===================================================================== */}
      {/* TALL CORNER FRESHSTOP 24/7 PYLON SIGN (North-West Corner)             */}
      {/* ===================================================================== */}
      <group position={[-4.55, 0.28, -5.35]}>
        <Block y={0.14} w={0.75} h={0.28} d={0.75} c={stucco} />
        <Round y={2.35} r={0.11} h={4.4} c={slate} s={8} />
        <Block y={4.45} w={1.72} h={1.38} d={0.34} c={teal} />
        <Block y={5.18} w={1.76} h={0.12} d={0.38} c={amber} />
        <Block y={3.72} w={1.76} h={0.12} d={0.38} c={mint} />
        <FreshStopBadge x={0} y={4.46} z={-0.14} s={0.82} ry={Math.PI} />
        <FreshStopBadge x={0} y={4.46} z={0.14} s={0.82} ry={0} />
      </group>

      {/* ===================================================================== */}
      {/* OUTDOOR SNACK PATIO TABLES & CORNER SHRUBS                            */}
      {/* ===================================================================== */}
      {[-3.65, -1.65].map((tz, i) => (
        <group key={'patio' + i} position={[4.25, 0.32, tz]}>
          <Round y={0.32} r={0.05} h={0.62} c={slate} s={6} />
          <Round y={0.64} r={0.42} h={0.07} c={white} s={12} />
          <Round y={1.15} r={0.035} h={1.0} c={slate} s={6} />
          <Round y={1.72} r={0.08} r2={0.78} h={0.28} c={i === 0 ? teal : amber} s={8} />
        </group>
      ))}

      <Shrub x={4.65} z={-5.45} s={0.74} />
      <Shrub x={-4.75} z={5.45} s={0.74} />
      <Shrub x={4.75} z={5.45} s={0.74} />
    </>
  );
}
