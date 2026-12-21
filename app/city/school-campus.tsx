import { Block, CapizWindow, Gable, HipRoof, PH, Round, material } from './architecture';

const cream = PH.plaster;
const warmWhite = PH.ivory;
const limestone = PH.limestone;
const stone = PH.coral;
const stoneDark = PH.adobe;
const brick = PH.viganClay;
const brickDark = PH.adobe;
const slateRoof = PH.teja;
const slateDark = PH.tejaDark;
const glass = PH.glassTeal;
const warmGlow = PH.capiz;
const skylight = PH.mallGlassLight;
const lawn = PH.lawn;
const turf = '#5f8b4e';
const turfStripe = '#6d9959';
const trackClay = '#b96b50';
const gold = PH.gold;
const busYellow = '#e6b83e';
const cedar = PH.narra;

/** Multi-cluster collegiate oak or cherry-blossom campus tree. */
function CampusTree({
  x,
  z,
  s = 0.8,
  blossom = false,
}: {
  x: number;
  z: number;
  s?: number;
  blossom?: boolean;
}) {
  const main = blossom ? '#df99aa' : '#558449';
  const alt = blossom ? '#eeb8c6' : '#6c9a58';
  return (
    <group position={[x, 0.25, z]}>
      <Round y={0.03} r={0.26 * s} h={0.05} c={stoneDark} s={10} />
      <Round y={0.38 * s} r={0.055 * s} r2={0.08 * s} h={0.74 * s} c="#6d533e" s={6} />
      <mesh position={[0, 0.94 * s, 0]} material={material(main)} castShadow>
        <icosahedronGeometry args={[0.42 * s, 1]} />
      </mesh>
      <mesh position={[0.2 * s, 0.82 * s, 0.14 * s]} material={material(alt)} castShadow>
        <icosahedronGeometry args={[0.27 * s, 1]} />
      </mesh>
      <mesh position={[-0.18 * s, 0.84 * s, -0.14 * s]} material={material(alt)} castShadow>
        <icosahedronGeometry args={[0.25 * s, 1]} />
      </mesh>
    </group>
  );
}

/** Classic Yellow School Bus parked in the Academy drop-off bay. */
function SchoolBus({ x, z, ry = Math.PI / 2 }: { x: number; z: number; ry?: number }) {
  return (
    <group position={[x, 0.29, z]} rotation={[0, ry, 0]}>
      <Block y={0.44} w={0.86} h={0.72} d={2.25} c={busYellow} />
      <Block y={0.58} z={0.05} w={0.89} h={0.26} d={1.85} c={glass} shadow={false} />
      <Block y={0.34} z={1.24} w={0.78} h={0.42} d={0.36} c={busYellow} />
      <Block y={0.84} w={0.8} h={0.07} d={2.15} c={cream} />
      {[-0.43, 0.43].flatMap((wx) =>
        [-0.74, 0.8].map((wz) => (
          <Block key={wx + ':' + wz} x={wx} y={0.15} z={wz} w={0.11} h={0.26} d={0.3} c="#2c373b" />
        )),
      )}
    </group>
  );
}

/** Collegiate roof dormer window for pitched slate roofs. */
function RoofDormer({ x, y, z, ry = 0 }: { x: number; y: number; z: number; ry?: number }) {
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]}>
      <Block w={0.88} h={0.64} d={0.9} c={cream} />
      <Gable y={0.32} w={1.0} d={1.0} h={0.36} c={slateRoof} ends={cream} />
      <Block z={0.46} w={0.48} h={0.4} d={0.04} c={warmGlow} shadow={false} />
      <Block z={0.48} w={0.54} h={0.05} d={0.06} c={warmWhite} shadow={false} />
    </group>
  );
}

/**
 * Westside Academy — Grand L-Shaped Collegiate K–12 Campus (anchored at [-109.5, -38.25]):
 * Spans the full West column (x: -5.7..+5.7, z: -23.3..+23.3) PLUS the merged lower-east lot
 * formerly occupied by the south half of Willowbrook Park (x: +5.7..+22.7, z: +2.6..+23.3):
 *  - North-West: 3-Story Heritage-Brick Main Academic Hall, Classical Portico & Clock/Bell Tower
 *  - Mid-West: Formal Academic Quadrangle with diagonal walkways, compass-rose plaza & flagpole
 *  - South-West Corner Elbow: Octagonal Limestone & Glass Academy Library Rotunda
 *  - South-East Wing: 2.5-Story Performing Arts & Lower Academy Wing with skylight ridge & colonnade
 *  - East Campus Grounds: Horizontal Athletics Soccer Pitch with running track, bleachers & basketball court
 *  - South Forecourt: School Bus Drop-Off Loop with 2 Yellow School Buses & Brick-and-Iron Estate Wall
 */
export function SchoolCampus() {
  return (
    <>
      {/* === L-SHAPED CAMPUS PLINTH & MANICURED GROUNDS === */}
      {/* West Vertical Arm of L (11.4w × 46.6d, x: -5.7..+5.7, z: -23.3..+23.3) */}
      <Block x={0} y={0.11} z={0} w={11.4} h={0.22} d={46.6} c="#cfc7b4" />
      <Block x={0} y={0.24} z={0} w={11.0} h={0.05} d={46.2} c={lawn} shadow={false} />
      {/* East Horizontal Foot of L (17.2w × 20.8d, x: +5.5..+22.7, z: +2.5..+23.3) */}
      <Block x={14.1} y={0.11} z={12.9} w={17.2} h={0.22} d={20.8} c="#cfc7b4" />
      <Block x={14.1} y={0.24} z={12.9} w={17.0} h={0.05} d={20.4} c={lawn} shadow={false} />

      {/* Low Heritage Brick-and-Limestone Perimeter Walls tracing the L */}
      {/* West Edge */}
      <Block x={-5.35} y={0.42} z={0} w={0.24} h={0.38} d={45.6} c={brickDark} />
      <Block x={-5.35} y={0.63} z={0} w={0.3} h={0.07} d={45.66} c={limestone} />
      {/* North Edge of West Arm */}
      <Block x={0} y={0.42} z={-22.95} w={10.8} h={0.38} d={0.24} c={brickDark} />
      <Block x={0} y={0.63} z={-22.95} w={10.86} h={0.07} d={0.3} c={limestone} />
      {/* Inner East Edge of Upper West Arm (facing Willowbrook Park across x = -101) */}
      <Block x={5.35} y={0.42} z={-10.2} w={0.24} h={0.38} d={25.4} c={brickDark} />
      <Block x={5.35} y={0.63} z={-10.2} w={0.3} h={0.07} d={25.46} c={limestone} />
      {/* North Edge of East Foot (facing dividing street at z = -38) */}
      <Block x={14.0} y={0.42} z={2.85} w={17.2} h={0.38} d={0.24} c={brickDark} />
      <Block x={14.0} y={0.63} z={2.85} w={17.26} h={0.07} d={0.3} c={limestone} />
      {/* Far East Edge of East Foot */}
      <Block x={22.35} y={0.42} z={12.9} w={0.24} h={0.38} d={20.2} c={brickDark} />
      <Block x={22.35} y={0.63} z={12.9} w={0.3} h={0.07} d={20.26} c={limestone} />
      {/* South Edge (with wide Main Gate opening for Bus Drop-off) */}
      <Block x={-1.8} y={0.42} z={22.95} w={7.0} h={0.38} d={0.24} c={brickDark} />
      <Block x={-1.8} y={0.63} z={22.95} w={7.06} h={0.07} d={0.3} c={limestone} />
      <Block x={18.8} y={0.42} z={22.95} w={7.2} h={0.38} d={0.24} c={brickDark} />
      <Block x={18.8} y={0.63} z={22.95} w={7.26} h={0.07} d={0.3} c={limestone} />

      {/* ===================================================================== */}
      {/* 1. NORTH-WEST MAIN ACADEMIC HALL & ICONIC CLOCK TOWER (z = -17.2)     */}
      {/* ===================================================================== */}
      <group position={[0, 0.25, -17.2]}>
        {/* Limestone Plinth & 3-Story Heritage Brick Hall */}
        <Block y={0.28} w={9.35} h={0.56} d={6.45} c={limestone} />
        <Block y={1.96} w={9.1} h={3.12} d={6.2} c={brick} />
        <Block y={1.44} w={9.26} h={0.13} d={6.36} c={cream} />
        <Block y={2.5} w={9.26} h={0.13} d={6.36} c={cream} />
        <Block y={3.56} w={9.48} h={0.2} d={6.58} c={cream} />

        {/* Rhythmic Framed Collegiate Windows (North & South Facades) */}
        {[0.94, 1.96, 3.0].map((wy, ri) =>
          [-3.4, -2.05, -0.7, 0.7, 2.05, 3.4].map((wx, wi) => (
            <group key={'nw' + ri + ':' + wi}>
              <Block x={wx} y={wy} z={3.13} w={0.86} h={0.64} d={0.07} c={cream} shadow={false} />
              <Block x={wx} y={wy} z={3.16} w={0.7} h={0.52} d={0.05} c={(ri + wi) % 3 === 0 ? warmGlow : glass} shadow={false} />
              <Block x={wx} y={wy} z={-3.13} w={0.86} h={0.64} d={0.07} c={cream} shadow={false} />
              <Block x={wx} y={wy} z={-3.16} w={0.7} h={0.52} d={0.05} c={glass} shadow={false} />
            </group>
          )),
        )}

        {/* Grand Classical Entrance Portico facing South into the Academic Quad */}
        <group position={[0, 0, 3.45]}>
          <Block y={0.14} w={3.4} h={0.24} d={1.05} c={stone} />
          <Block y={1.24} z={-0.12} w={2.85} h={2.05} d={0.52} c={cream} />
          <Block y={1.08} z={0.16} w={1.32} h={1.55} d={0.08} c={slateDark} shadow={false} />
          {[-1.12, -0.42, 0.42, 1.12].map((cx) => (
            <Round key={cx} x={cx} z={0.34} y={1.2} r={0.085} h={1.86} c={warmWhite} s={8} />
          ))}
          <Block y={2.2} z={0.1} w={3.2} h={0.16} d={0.96} c={warmWhite} />
          <group rotation={[0, Math.PI / 2, 0]}>
            <Gable y={2.28} w={0.98} d={3.25} h={0.62} c={slateRoof} ends={cream} />
          </group>
        </group>

        {/* Gabaldon Heritage Terracotta Hip Roof + Raised Clerestory Vent Monitor */}
        <HipRoof y={3.62} w={9.1} d={6.2} h={1.55} c={PH.teja} eave={0.78} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra} />
        <Block y={4.88} w={4.8} h={0.38} d={1.45} c={PH.capiz} shadow={false} />
        <HipRoof y={5.1} w={4.8} d={1.45} h={0.42} c={PH.tejaDark} eave={0.36} trim={PH.kamagong} soffit={PH.narra} rafters={false} />

        {/* Iconic Central Academy Clock & Bell Tower */}
        <group position={[0, 4.95, 0]}>
          <Block y={0.92} w={2.45} h={1.85} d={2.45} c={cream} />
          <Block y={0.12} w={2.65} h={0.22} d={2.65} c={brick} />
          {[
            [0, 0, 1.25, 0],
            [0, 0, -1.25, Math.PI],
            [1.25, 0, 0, Math.PI / 2],
            [-1.25, 0, 0, -Math.PI / 2],
          ].map(([cx, cy, cz, cry], i) => (
            <group key={'cf' + i} position={[cx, 1.05 + cy, cz]} rotation={[0, cry, 0]}>
              <Round r={0.48} h={0.06} rx={Math.PI / 2} c={gold} s={16} />
              <Round z={0.02} r={0.4} h={0.05} rx={Math.PI / 2} c={warmWhite} s={16} />
              <Block y={0.08} z={0.06} w={0.05} h={0.24} d={0.02} c={slateDark} shadow={false} />
              <Block x={0.09} z={0.06} w={0.18} h={0.05} d={0.02} c={slateDark} shadow={false} />
            </group>
          ))}
          <Block y={1.9} w={2.68} h={0.16} d={2.68} c={warmWhite} />
          <Round y={2.68} r={0.08} r2={1.55} h={1.42} c={slateRoof} s={4} />
          <Round y={3.58} r={0.05} h={0.52} c={gold} s={8} />
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 2. MID-WEST FORMAL ACADEMIC QUADRANGLE & STEM CLOISTER (z = -6.0)     */}
      {/* ===================================================================== */}
      <group position={[0, 0.27, -6.2]}>
        {/* Axial & Diagonal Stone Quad Walkways */}
        <Block y={0.02} w={1.45} h={0.04} d={15.2} c={limestone} shadow={false} />
        <Block y={0.02} w={9.2} h={0.04} d={1.3} c={limestone} shadow={false} />
        <Block y={0.02} w={8.8} h={0.04} d={0.8} ry={0.78} c={limestone} shadow={false} />
        <Block y={0.02} w={8.8} h={0.04} d={0.8} ry={-0.78} c={limestone} shadow={false} />

        {/* Central Compass-Rose Plaza & Academy Flagpole */}
        <Round y={0.04} r={2.25} h={0.06} c={stone} s={24} />
        <Round y={0.07} r={1.85} h={0.04} c={cream} s={24} />
        <Round y={0.12} r={0.58} h={0.12} c={limestone} s={16} />
        <Round y={2.25} r={0.055} h={4.3} c="#e4e6e4" s={8} />
        <Block x={0.46} y={3.92} w={0.86} h={0.5} d={0.04} c="#2c5f8a" />
        <Block x={0.28} y={3.92} w={0.28} h={0.5} d={0.05} c={gold} shadow={false} />

        {/* Quad Benches */}
        {[-2.4, 2.4].map((bx, i) => (
          <Block key={'qb' + i} x={bx} y={0.18} z={0} w={0.36} h={0.16} d={1.1} c={cedar} />
        ))}
      </group>

      {/* ===================================================================== */}
      {/* 3. WEST CLASSROOM CLOISTER WING (Vertical Spine connecting into L)    */}
      {/* ===================================================================== */}
      <group position={[-1.4, 0.25, 7.6]}>
        <Block y={0.26} w={5.65} h={0.52} d={13.2} c={limestone} />
        <Block y={1.72} w={5.4} h={2.68} d={12.9} c={brick} />
        <Block y={1.42} w={5.56} h={0.12} d={13.06} c={cream} />
        <Block y={3.1} w={5.78} h={0.18} d={13.28} c={cream} />

        {/* Classroom Windows on West & East Facades */}
        {[0.94, 2.15].map((wy, ri) =>
          [-4.8, -3.0, -1.2, 0.6, 2.4, 4.2].map((wz, wi) => (
            <group key={'cw' + ri + ':' + wi}>
              <Block x={2.73} y={wy} z={wz} w={0.07} h={0.68} d={0.95} c={cream} shadow={false} />
              <Block x={2.76} y={wy} z={wz} w={0.05} h={0.54} d={0.78} c={(ri + wi) % 2 === 0 ? warmGlow : glass} shadow={false} />
              <Block x={-2.73} y={wy} z={wz} w={0.07} h={0.68} d={0.95} c={cream} shadow={false} />
              <Block x={-2.76} y={wy} z={wz} w={0.05} h={0.54} d={0.78} c={glass} shadow={false} />
            </group>
          )),
        )}

        {/* Gabaldon Heritage Terracotta Hip Roof running North–South */}
        <HipRoof y={3.16} w={5.4} d={12.9} h={1.42} c={PH.teja} eave={0.72} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra} />
        <Block y={4.3} w={1.35} h={0.34} d={6.4} c={PH.capiz} shadow={false} />
        <HipRoof y={4.5} w={1.35} d={6.4} h={0.38} c={PH.tejaDark} eave={0.36} trim={PH.kamagong} soffit={PH.narra} rafters={false} />
      </group>

      {/* ===================================================================== */}
      {/* 4. SOUTH-WEST CORNER LIBRARY ROTUNDA (Anchor Elbow of the L!)         */}
      {/* ===================================================================== */}
      <group position={[-1.4, 0.25, 16.5]}>
        <Round y={0.3} r={3.45} h={0.6} c={limestone} s={12} />
        <Round y={2.05} r={3.25} h={3.1} c={brick} s={12} />
        <Round y={2.05} r={3.32} h={1.45} c={glass} s={12} />
        <Round y={3.62} r={3.52} h={0.22} c={PH.narra} s={12} />
        {/* Octagonal Terracotta & Capiz Library Dome */}
        <Round y={4.42} r={1.35} r2={3.48} h={1.45} c={PH.teja} s={12} />
        <Round y={5.32} r={1.15} h={0.42} c={PH.capiz} s={12} />
        <Round y={5.66} r={0.08} r2={1.24} h={0.46} c={PH.tejaDark} s={12} />
        <Round y={6.05} r={0.05} h={0.35} c={gold} s={8} />
      </group>

      {/* ===================================================================== */}
      {/* 5. SOUTH-EAST HORIZONTAL WING — ARTS, STEM & LOWER ACADEMY (Foot of L)*/}
      {/* ===================================================================== */}
      <group position={[9.8, 0.25, 16.5]}>
        <Block y={0.26} w={19.6} h={0.52} d={5.65} c={limestone} />
        <Block y={1.72} w={19.3} h={2.68} d={5.4} c={brick} />
        <Block y={1.42} w={19.46} h={0.12} d={5.56} c={cream} />
        <Block y={3.1} w={19.68} h={0.18} d={5.78} c={cream} />

        {/* Rhythmic Framed Windows (North Athletics & South Street Facades) */}
        {[0.94, 2.15].map((wy, ri) =>
          [-7.2, -5.2, -3.2, -1.2, 0.8, 2.8, 4.8, 6.8].map((wx, wi) => (
            <group key={'sew' + ri + ':' + wi}>
              <Block x={wx} y={wy} z={-2.73} w={1.1} h={0.72} d={0.07} c={cream} shadow={false} />
              <Block x={wx} y={wy} z={-2.76} w={0.92} h={0.58} d={0.05} c={(ri + wi) % 2 === 0 ? warmGlow : glass} shadow={false} />
              <Block x={wx} y={wy} z={2.73} w={1.1} h={0.72} d={0.07} c={cream} shadow={false} />
              <Block x={wx} y={wy} z={2.76} w={0.92} h={0.58} d={0.05} c={glass} shadow={false} />
            </group>
          )),
        )}

        {/* Covered Limestone Colonnade Arcade overlooking Athletics Field */}
        <Block y={1.36} z={-3.12} w={16.8} h={0.14} d={0.95} c={cream} />
        {[-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2].map((cx) => (
          <Round key={'sec' + cx} x={cx} z={-3.48} y={0.7} r={0.08} h={1.26} c={warmWhite} s={8} />
        ))}

        {/* South Ceremonial Main Entrance Portico facing Maple Ave */}
        <group position={[0, 0, 3.05]}>
          <Block y={0.14} w={3.6} h={0.24} d={1.05} c={stone} />
          <Block y={1.2} z={-0.12} w={3.0} h={1.95} d={0.55} c={cream} />
          <Block y={1.05} z={0.18} w={1.38} h={1.52} d={0.08} c={slateDark} shadow={false} />
          {[-1.18, -0.45, 0.45, 1.18].map((cx) => (
            <Round key={cx} x={cx} z={0.34} y={1.18} r={0.085} h={1.82} c={warmWhite} s={8} />
          ))}
          <Block y={2.16} z={0.1} w={3.35} h={0.16} d={0.98} c={warmWhite} />
          <group rotation={[0, Math.PI / 2, 0]}>
            <Gable y={2.24} w={1.0} d={3.4} h={0.62} c={slateRoof} ends={cream} />
          </group>
        </group>

        {/* Gabaldon Heritage Terracotta Hip Roof + Raised Clerestory Ventilation Monitor */}
        <HipRoof y={3.16} w={19.3} d={5.4} h={1.48} c={PH.teja} eave={0.75} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra} />
        <group position={[0, 4.38, 0]}>
          <Block y={0.2} w={8.8} h={0.34} d={1.35} c={PH.kamagong} />
          <Block y={0.2} z={0.69} w={8.1} h={0.22} d={0.05} c={PH.capiz} shadow={false} />
          <Block y={0.2} z={-0.69} w={8.1} h={0.22} d={0.05} c={PH.capiz} shadow={false} />
          <HipRoof y={0.38} w={8.9} d={1.4} h={0.4} c={PH.tejaDark} eave={0.34} trim={PH.kamagong} soffit={PH.narra} rafters={false} />
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 6. EAST ATHLETICS FIELD, RUNNING TRACK & BASKETBALL COURT (Inside L!) */}
      {/* ===================================================================== */}
      {/* Horizontal Soccer/Football Pitch & Running Track (North half of East Foot) */}
      <group position={[15.0, 0.28, 8.2]}>
        <Block y={0.02} w={13.2} h={0.05} d={8.6} c={trackClay} shadow={false} />
        <Block y={0.05} z={-3.85} w={12.4} h={0.015} d={0.05} c={cream} shadow={false} />
        <Block y={0.05} z={3.85} w={12.4} h={0.015} d={0.05} c={cream} shadow={false} />
        {/* Striped Emerald Turf Pitch */}
        <Block y={0.05} w={11.0} h={0.05} d={6.4} c={turf} shadow={false} />
        {[-3.6, -1.8, 0, 1.8, 3.6].map((sx) => (
          <Block key={'ts' + sx} x={sx} y={0.08} w={0.9} h={0.015} d={6.2} c={turfStripe} shadow={false} />
        ))}
        {/* White Sidelines, Center Line & Center Circle */}
        <Block y={0.088} z={-2.95} w={10.3} h={0.015} d={0.07} c={cream} shadow={false} />
        <Block y={0.088} z={2.95} w={10.3} h={0.015} d={0.07} c={cream} shadow={false} />
        <Block y={0.088} x={-5.15} w={0.07} h={0.015} d={5.9} c={cream} shadow={false} />
        <Block y={0.088} x={5.15} w={0.07} h={0.015} d={5.9} c={cream} shadow={false} />
        <Block y={0.088} w={0.07} h={0.015} d={5.9} c={cream} shadow={false} />
        <Round y={0.088} r={0.82} h={0.015} c={cream} s={18} />
        <Round y={0.092} r={0.74} h={0.015} c={turfStripe} s={18} />
        {/* West & East Soccer Goals */}
        {[-5.24, 5.24].map((gx) => (
          <group key={'sg' + gx} position={[gx, 0.09, 0]}>
            <Block y={0.42} w={0.06} h={0.06} d={1.55} c={cream} />
            {[-0.75, 0.75].map((gz) => (
              <Round key={gz} z={gz} y={0.21} r={0.035} h={0.42} c={cream} s={6} />
            ))}
          </group>
        ))}
        {/* North Sideline Bleachers */}
        <group position={[0, 0.02, -4.65]}>
          {[0, 1, 2].map((step) => (
            <Block
              key={'ab' + step}
              z={0.26 - step * 0.24}
              y={0.14 + step * 0.16}
              w={9.2}
              h={0.24 + step * 0.28}
              d={0.24}
              c={step === 1 ? slateRoof : cream}
            />
          ))}
        </group>
      </group>

      {/* Multi-Sport Outdoor Basketball Court (between West Wing & Soccer Field) */}
      <group position={[4.8, 0.28, 8.2]}>
        <Block y={0.03} w={4.8} h={0.06} d={6.8} c="#477a72" shadow={false} />
        <Block y={0.065} z={-3.05} w={4.2} h={0.015} d={0.06} c={cream} shadow={false} />
        <Block y={0.065} z={3.05} w={4.2} h={0.015} d={0.06} c={cream} shadow={false} />
        <Block y={0.065} x={-2.1} w={0.06} h={0.015} d={6.1} c={cream} shadow={false} />
        <Block y={0.065} x={2.1} w={0.06} h={0.015} d={6.1} c={cream} shadow={false} />
        <Block y={0.065} w={4.2} h={0.015} d={0.06} c={cream} shadow={false} />
        <Round y={0.065} r={0.5} h={0.015} c={cream} s={14} />
        <Round y={0.07} r={0.43} h={0.015} c="#c47858" s={14} />
        {[-3.18, 3.18].map((hz) => (
          <group key={'bh' + hz} position={[0, 0, hz]}>
            <Round y={0.58} r={0.04} h={1.12} c={slateDark} s={6} />
            <Block z={hz > 0 ? -0.16 : 0.16} y={1.06} w={0.68} h={0.42} d={0.05} c={cream} />
          </group>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* 7. SOUTH SCHOOL BUS DROP-OFF LOOP (2 Yellow School Buses)             */}
      {/* ===================================================================== */}
      <Block x={9.8} y={0.28} z={21.15} w={11.8} h={0.04} d={2.1} c="#5a6468" shadow={false} />
      <SchoolBus x={6.8} z={21.15} ry={Math.PI / 2} />
      <SchoolBus x={12.8} z={21.15} ry={Math.PI / 2} />

      {/* ===================================================================== */}
      {/* 8. CAMPUS SHADE & BLOSSOM TREES                                       */}
      {/* ===================================================================== */}
      {[
        [-3.8, -21.6, 0.8, true],
        [3.8, -21.6, 0.8, false],
        [-3.8, -10.5, 0.84, false],
        [3.8, -10.5, 0.84, true],
        [-3.8, -1.8, 0.84, true],
        [3.8, -1.8, 0.84, false],
        [-4.2, 21.4, 0.78, false],
        [21.0, 16.5, 0.82, true],
        [21.0, 21.2, 0.78, false],
      ].map(([tx, tz, ts, bl], i) => (
        <CampusTree key={'ct' + i} x={tx as number} z={tz as number} s={ts as number} blossom={bl as boolean} />
      ))}
    </>
  );
}
