import { Block, PH, Round, material } from './architecture';

const limestone = PH.limestone;
const stone = PH.coral;
const trimLight = PH.ivory;
const brick = PH.adobe;
const slateRoof = PH.roofBronze;
const slateDark = PH.kamagong;
const glassWall = PH.mallGlass;
const warmGlow = PH.capiz;
const lawn = PH.lawn;
const cedar = PH.narra;

function OrnamentalTree({ x, z, s = 0.82 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0.25, z]}>
      <Round y={0.42 * s} r={0.08 * s} h={0.78 * s} c="#6d533e" s={6} />
      <mesh position={[0, 1.02 * s, 0]} material={material('#618c52')} castShadow>
        <icosahedronGeometry args={[0.48 * s, 1]} />
      </mesh>
    </group>
  );
}

/**
 * Merged West Campus Mega-Plot (11.4w × 36.6d, west of University & Dormitories):
 * - North Zone: Grand Barrel-Vaulted Collegiate Gymnasium & Indoor Fieldhouse
 * - Center Zone: Outdoor 50m Olympic-Size Swimming Pool, Diving Tower & Aquatics Grandstand
 * - South Zone: Multi-Sport Outdoor Complex (Basketball Court, Tennis Court, Bleachers & Floodlights)
 */
export function AthleticComplex() {
  // 8 swimming lanes across X inside the 6.2w pool centered at x = +0.9
  const poolX = 0.9;
  const poolZ = 0.4;
  const laneWidth = 0.72;
  const laneCenters = Array.from({ length: 8 }, (_, i) => poolX + (i - 3.5) * laneWidth);
  const ropePositions = Array.from({ length: 7 }, (_, i) => poolX + (i - 3) * laneWidth);

  return (
    <>
      {/* === UNIFIED LANDSCAPED CAMPUS ATHLETIC PLINTH (11.4 × 36.6) === */}
      <Block y={0.11} w={11.4} h={0.22} d={36.6} c="#cfc7b4" />
      {/* Perimeter manicured lawn strips */}
      <Block y={0.24} w={11.0} h={0.05} d={36.2} c={lawn} shadow={false} />
      {/* Main travertine & sandstone athletic promenade deck */}
      <Block y={0.27} w={10.4} h={0.06} d={35.4} c={stone} shadow={false} />
      {/* Crisp eastern University-facing promenade strip */}
      <Block x={4.85} y={0.285} w={0.9} h={0.05} d={35.2} c="#e7dec9" shadow={false} />

      {/* ===================================================================== */}
      {/* NORTH ZONE: GRAND BARREL-VAULTED COLLEGIATE GYMNASIUM (z = -12.0)     */}
      {/* ===================================================================== */}
      <group position={[-0.35, 0, -12.0]}>
        {/* Raised limestone foundation terrace */}
        <Block y={0.42} w={9.4} h={0.26} d={10.8} c={limestone} />

        {/* Ground-floor recessed glazed concourse & heritage brick piers */}
        <Block y={1.32} w={8.5} h={1.55} d={9.9} c={brick} />
        <Block y={1.32} w={8.6} h={1.2} d={8.9} c={glassWall} shadow={false} />
        {/* Warm glowing gym concourse windows (North, South, East & West) */}
        <Block y={1.32} x={4.32} w={0.08} h={1.08} d={7.8} c={warmGlow} shadow={false} />
        <Block y={1.32} x={-4.32} w={0.08} h={1.08} d={7.4} c={warmGlow} shadow={false} />
        <Block y={1.32} z={4.98} w={6.8} h={1.05} d={0.08} c={warmGlow} shadow={false} />
        <Block y={1.32} z={-4.98} w={6.8} h={1.05} d={0.08} c={warmGlow} shadow={false} />

        {/* Upper double-height gymnasium arena volume (limestone & vertical pilasters) */}
        <Block y={3.05} w={8.65} h={1.95} d={10.05} c={limestone} />
        {/* Upper clerestory glass ribbon wrapping all 4 facades */}
        <Block y={3.35} w={8.76} h={0.78} d={9.3} c={glassWall} shadow={false} />
        <Block y={3.35} z={5.05} w={7.6} h={0.78} d={0.08} c={glassWall} shadow={false} />
        <Block y={3.35} z={-5.05} w={7.6} h={0.78} d={0.08} c={glassWall} shadow={false} />

        {/* Architectural horizontal cornice bands */}
        <Block y={2.12} w={8.95} h={0.18} d={10.35} c={trimLight} />
        <Block y={4.06} w={9.05} h={0.2} d={10.45} c={trimLight} />

        {/* Rhythmic vertical structural pilasters along East & West facades */}
        {[-4.4, -2.9, -1.45, 0, 1.45, 2.9, 4.4].map((pz) => (
          <group key={'gp' + pz}>
            <Block x={4.4} y={2.35} z={pz} w={0.22} h={3.55} d={0.24} c={trimLight} />
            <Block x={-4.4} y={2.35} z={pz} w={0.22} h={3.55} d={0.24} c={trimLight} />
          </group>
        ))}

        {/* === ICONIC BARREL-VAULTED ARENA ROOF & EXPOSED STRUCTURAL ARCH RIBS === */}
        {/* Main curved barrel-vault shell */}
        <mesh
          position={[0, 4.12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[1.0, 1.0, 0.36]}
          material={material(slateRoof)}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[4.45, 4.45, 10.3, 24, 1, false, -Math.PI / 2, Math.PI]} />
        </mesh>
        {/* Flat dark-slate eaves trim */}
        <Block y={4.16} w={8.95} h={0.12} d={10.35} c={slateDark} />

        {/* 7 Exposed Warm Molave Timber Arch Ribs crowning the tropical arena vault */}
        {[-4.65, -3.1, -1.55, 0, 1.55, 3.1, 4.65].map((rz) => (
          <mesh
            key={'rib' + rz}
            position={[0, 4.14, rz]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1.0, 1.0, 0.375]}
            material={material(PH.bamboo)}
            castShadow
          >
            <cylinderGeometry args={[4.52, 4.52, 0.24, 24, 1, false, -Math.PI / 2, Math.PI]} />
          </mesh>
        ))}

        {/* Longitudinal Glazed Skylight Lantern along the top ridge of the Gymnasium */}
        <Block y={5.72} w={1.65} h={0.32} d={8.8} c={slateDark} />
        <Block y={5.82} w={1.38} h={0.18} d={8.4} c={warmGlow} shadow={false} />
        <Block y={5.93} w={1.75} h={0.08} d={8.9} c={trimLight} />

        {/* North & South Gable End Glazed Lunette Accent Bars */}
        {[-5.12, 5.12].map((ez) => (
          <group key={'end' + ez} position={[0, 0, ez]}>
            <Block y={4.75} w={5.2} h={0.95} d={0.12} c={glassWall} shadow={false} />
            <Block y={4.75} w={4.4} h={0.62} d={0.16} c={warmGlow} shadow={false} />
          </group>
        ))}

        {/* Grand East Entrance Canopy & Lobby Pavilion (facing University across West Blvd) */}
        <group position={[4.7, 0, 0]}>
          <Block y={1.18} w={0.95} h={1.82} d={4.6} c={glassWall} shadow={false} />
          <Block y={1.18} x={0.48} w={0.06} h={1.45} d={3.6} c={warmGlow} shadow={false} />
          <Block y={2.2} x={0.28} w={1.55} h={0.16} d={5.1} c={trimLight} />
          <Block y={2.3} x={0.28} w={1.45} h={0.08} d={4.95} c={cedar} />
          {[-2.2, 0, 2.2].map((cz) => (
            <Round key={cz} x={0.9} z={cz} y={1.2} r={0.08} h={1.92} c={slateDark} s={8} />
          ))}
        </group>
      </group>

      {/* Landscaped Plaza Divider 1 (between Gymnasium & Olympic Pool) */}
      <Block y={0.295} z={-5.95} w={9.8} h={0.05} d={1.1} c="#e7dec9" shadow={false} />
      <OrnamentalTree x={-4.6} z={-6.0} s={0.78} />
      <OrnamentalTree x={4.5} z={-6.0} s={0.78} />
      <OrnamentalTree x={-4.7} z={-17.5} s={0.76} />
      <OrnamentalTree x={4.6} z={-17.5} s={0.76} />

      {/* ===================================================================== */}
      {/* CENTER ZONE: 50M OLYMPIC-SIZE SWIMMING POOL & AQUATICS CENTER         */}
      {/* ===================================================================== */}
      <group>
        {/* Crisp light-travertine aquatics deck */}
        <Block y={0.3} z={poolZ} w={10.2} h={0.06} d={11.4} c="#e6decb" shadow={false} />

        {/* === 50m OLYMPIC SWIMMING POOL (8 Lanes, North-South Orientation) === */}
        {/* Raised white marble pool coping border */}
        <Block x={poolX} y={0.34} z={poolZ} w={6.6} h={0.14} d={10.0} c={trimLight} />
        {/* Deep Olympic azure water basin */}
        <Block x={poolX} y={0.38} z={poolZ} w={6.12} h={0.1} d={9.52} c="#2796b2" shadow={false} />
        {/* Bright turquoise water surface sheen */}
        <Block x={poolX} y={0.435} z={poolZ} w={5.96} h={0.02} d={9.36} c="#45bfd6" shadow={false} />

        {/* 8 Submerged Dark-Navy Lane Centerlines & T-Marks */}
        {laneCenters.map((lx, i) => (
          <group key={'lc' + i}>
            <Block x={lx} y={0.448} z={poolZ} w={0.07} h={0.01} d={8.3} c="#1a5e78" shadow={false} />
            <Block x={lx} y={0.448} z={poolZ - 4.18} w={0.34} h={0.01} d={0.08} c="#1a5e78" shadow={false} />
            <Block x={lx} y={0.448} z={poolZ + 4.18} w={0.34} h={0.01} d={0.08} c="#1a5e78" shadow={false} />
          </group>
        ))}

        {/* 7 Floating Olympic Lane Ropes (red 5m end-zone buoys + white/gold/blue floats) */}
        {ropePositions.map((rx, i) => (
          <group key={'rope' + i}>
            {/* Main floating line */}
            <Block x={rx} y={0.46} z={poolZ} w={0.065} h={0.04} d={9.32} c="#f4f0e4" shadow={false} />
            {/* Red 5-meter end-zone markers */}
            <Block x={rx} y={0.466} z={poolZ - 3.95} w={0.075} h={0.042} d={1.35} c="#d85b4a" shadow={false} />
            <Block x={rx} y={0.466} z={poolZ + 3.95} w={0.075} h={0.042} d={1.35} c="#d85b4a" shadow={false} />
            {/* Gold center-lane highlight buoys for championship lanes 4 & 5 */}
            {(i === 2 || i === 3 || i === 4) && (
              <Block x={rx} y={0.466} z={poolZ} w={0.075} h={0.042} d={4.6} c="#e6bc55" shadow={false} />
            )}
          </group>
        ))}

        {/* 8 Olympic Starting Blocks at both North & South Ends */}
        {laneCenters.map((lx, i) => (
          <group key={'sb' + i}>
            {[-4.96, 4.96].map((dz) => (
              <group key={dz} position={[lx, 0.42, poolZ + dz]}>
                <Block y={0.14} w={0.28} h={0.26} d={0.24} c={slateDark} />
                <Block y={0.3} w={0.36} h={0.06} d={0.34} rx={dz < 0 ? 0.14 : -0.14} c={trimLight} />
              </group>
            ))}
          </group>
        ))}

        {/* === SCULPTURAL OLYMPIC DIVING TOWER (North-West Pool Corner) === */}
        <group position={[-3.55, 0.33, -3.55]}>
          {/* Concrete pedestal & vertical twin support spine */}
          <Block y={0.12} w={1.6} h={0.22} d={1.7} c={stone} />
          <Block x={-0.38} y={1.42} w={0.34} h={2.55} d={0.55} c={limestone} />
          {/* 3m Springboard Platform (mid-level cantilever toward pool) */}
          <Block x={0.28} y={1.25} w={1.45} h={0.14} d={0.62} c={trimLight} />
          <Block x={0.78} y={1.34} w={0.62} h={0.04} d={0.38} c="#3e788a" shadow={false} />
          {/* 10m High-Dive Platform (top cantilever toward pool) */}
          <Block x={0.22} y={2.58} w={1.65} h={0.16} d={0.92} c={trimLight} />
          {/* Safety rails on 10m platform */}
          {[-0.42, 0.42].map((rz) => (
            <Block key={rz} x={-0.12} y={2.86} z={rz} w={0.92} h={0.05} d={0.05} c={slateDark} />
          ))}
        </group>

        {/* === COVERED AQUATICS SPECTATOR GRANDSTAND (West Side of Pool) === */}
        <group position={[-3.72, 0.33, 1.55]}>
          {/* 3 Stepped Seating Tiers facing East over the Olympic Pool */}
          {[0, 1, 2].map((tier) => (
            <Block
              key={tier}
              x={0.58 - tier * 0.46}
              y={0.2 + tier * 0.24}
              w={0.44}
              h={0.36 + tier * 0.44}
              d={7.2}
              c={tier === 1 ? '#4d7a87' : tier === 2 ? '#c28c6e' : limestone}
            />
          ))}
          {/* Back parapet wall */}
          <Block x={-0.62} y={1.08} w={0.16} h={2.1} d={7.3} c={limestone} />
          {/* Sleek cantilevered shade canopy on slender steel columns */}
          {[-3.1, -1.05, 1.05, 3.1].map((cz) => (
            <Round key={cz} x={-0.54} z={cz} y={1.35} r={0.065} h={2.65} c={slateDark} s={7} />
          ))}
          <Block x={0.15} y={2.68} w={2.15} h={0.1} d={7.6} rz={-0.12} c={trimLight} />
          <Block x={0.15} y={2.74} w={2.0} h={0.05} d={7.4} rz={-0.12} c="#537d87" shadow={false} />
        </group>

        {/* === AQUATICS DIGITAL SCOREBOARD (North-East Pool End) === */}
        <group position={[4.15, 0.33, -4.65]}>
          {[-0.42, 0.42].map((sx) => (
            <Round key={sx} x={sx} y={0.95} r={0.06} h={1.85} c={slateDark} s={6} />
          ))}
          <Block y={1.85} w={1.35} h={0.85} d={0.18} c={slateDark} />
          <Block y={1.86} z={0.1} w={1.16} h={0.62} d={0.04} c="#7ae6d8" shadow={false} />
          <Block y={2.02} z={0.13} w={0.85} h={0.12} d={0.02} c="#f2c45a" shadow={false} />
        </group>

        {/* Lifeguard Chair & Poolside Benches on the East Deck */}
        <group position={[4.55, 0.33, 0.4]}>
          <Block y={0.55} w={0.42} h={1.05} d={0.42} c={slateDark} />
          <Block y={1.12} w={0.48} h={0.08} d={0.46} c={trimLight} />
          <Block x={0.2} y={1.34} w={0.07} h={0.42} d={0.46} c={trimLight} />
        </group>
        {[-2.2, 3.0].map((bz) => (
          <Block key={'pb' + bz} x={4.65} y={0.48} z={bz} w={0.42} h={0.24} d={1.4} c={cedar} />
        ))}
      </group>

      {/* Landscaped Plaza Divider 2 (between Olympic Pool & Outdoor Sports Complex) */}
      <Block y={0.295} z={6.65} w={9.8} h={0.05} d={1.1} c="#e7dec9" shadow={false} />
      <OrnamentalTree x={-4.6} z={6.65} s={0.78} />
      <OrnamentalTree x={4.5} z={6.65} s={0.78} />

      {/* ===================================================================== */}
      {/* SOUTH ZONE: MULTI-SPORT OUTDOOR COMPLEX (Basketball & Tennis Courts)  */}
      {/* ===================================================================== */}
      <group>
        {/* === REGULATION OUTDOOR BASKETBALL COURT (z = +9.85) === */}
        <group position={[0.45, 0.31, 9.85]}>
          {/* Terracotta-clay court apron */}
          <Block y={0.03} w={8.5} h={0.06} d={4.75} c="#b86f56" shadow={false} />
          {/* Collegiate teal-sage playing surface */}
          <Block y={0.07} w={7.5} h={0.04} d={3.9} c="#4b7d75" shadow={false} />
          {/* Crisp white court boundary lines */}
          <Block y={0.095} z={-1.92} w={7.5} h={0.015} d={0.07} c={trimLight} shadow={false} />
          <Block y={0.095} z={1.92} w={7.5} h={0.015} d={0.07} c={trimLight} shadow={false} />
          <Block y={0.095} x={-3.72} w={0.07} h={0.015} d={3.9} c={trimLight} shadow={false} />
          <Block y={0.095} x={3.72} w={0.07} h={0.015} d={3.9} c={trimLight} shadow={false} />
          <Block y={0.095} w={0.07} h={0.015} d={3.9} c={trimLight} shadow={false} />
          {/* Center jump circle */}
          <Round y={0.094} r={0.62} h={0.015} c={trimLight} s={18} />
          <Round y={0.099} r={0.54} h={0.015} c="#c47c5e" s={18} />
          {/* Painted key / free-throw lanes at West & East ends */}
          {[-2.95, 2.95].map((kx) => (
            <group key={'key' + kx}>
              <Block x={kx} y={0.092} w={1.48} h={0.016} d={1.42} c="#c47c5e" shadow={false} />
              <Round x={kx > 0 ? kx - 0.74 : kx + 0.74} y={0.094} r={0.48} h={0.015} c={trimLight} s={14} />
              <Round x={kx > 0 ? kx - 0.74 : kx + 0.74} y={0.099} r={0.41} h={0.015} c="#4b7d75" s={14} />
            </group>
          ))}
          {/* West & East Basketball Hoop Stanchions & Backboards */}
          {[-1, 1].map((side) => (
            <group key={'hoop' + side} position={[side * 3.92, 0, 0]}>
              <Round y={0.78} r={0.055} h={1.52} c={slateDark} s={6} />
              <Block x={-side * 0.22} y={1.44} w={0.44} h={0.07} d={0.07} c={slateDark} />
              <Block x={-side * 0.42} y={1.46} w={0.06} h={0.56} d={0.86} c={trimLight} />
              <Block x={-side * 0.46} y={1.44} w={0.03} h={0.28} d={0.4} c="#d86843" shadow={false} />
              <Round x={-side * 0.56} y={1.28} r={0.12} h={0.04} c="#e0673a" s={10} />
            </group>
          ))}
        </group>

        {/* === CHAMPIONSHIP TENNIS COURT (z = +15.15) === */}
        <group position={[0.45, 0.31, 15.15]}>
          {/* Lush tournament green outer surround */}
          <Block y={0.03} w={8.5} h={0.06} d={4.6} c="#5a8758" shadow={false} />
          {/* Championship blue-teal inner playing court */}
          <Block y={0.07} w={7.1} h={0.04} d={3.45} c="#3b788c" shadow={false} />
          {/* Crisp white baselines, doubles & singles sidelines, service boxes */}
          <Block y={0.095} z={-1.7} w={7.1} h={0.015} d={0.06} c={trimLight} shadow={false} />
          <Block y={0.095} z={1.7} w={7.1} h={0.015} d={0.06} c={trimLight} shadow={false} />
          <Block y={0.095} z={-1.26} w={7.1} h={0.015} d={0.05} c={trimLight} shadow={false} />
          <Block y={0.095} z={1.26} w={7.1} h={0.015} d={0.05} c={trimLight} shadow={false} />
          <Block y={0.095} x={-3.52} w={0.06} h={0.015} d={3.45} c={trimLight} shadow={false} />
          <Block y={0.095} x={3.52} w={0.06} h={0.015} d={3.45} c={trimLight} shadow={false} />
          <Block y={0.095} x={-1.85} w={0.05} h={0.015} d={2.55} c={trimLight} shadow={false} />
          <Block y={0.095} x={1.85} w={0.05} h={0.015} d={2.55} c={trimLight} shadow={false} />
          <Block y={0.095} w={3.7} h={0.015} d={0.05} c={trimLight} shadow={false} />
          {/* Taut Tennis Net & Posts */}
          {[-1.85, 1.85].map((nz) => (
            <Round key={nz} z={nz} y={0.34} r={0.045} h={0.56} c={slateDark} s={6} />
          ))}
          <Block y={0.32} w={0.04} h={0.42} d={3.7} c="#7a8d8e" shadow={false} />
          <Block y={0.54} w={0.055} h={0.065} d={3.7} c={trimLight} shadow={false} />
        </group>

        {/* === COURTSIDE SPECTATOR BLEACHERS (West Edge of Outdoor Courts) === */}
        <group position={[-4.52, 0.31, 12.5]}>
          {[0, 1, 2].map((step) => (
            <Block
              key={step}
              x={0.36 - step * 0.34}
              y={0.18 + step * 0.2}
              w={0.32}
              h={0.3 + step * 0.38}
              d={8.6}
              c={step === 1 ? '#b86f56' : limestone}
            />
          ))}
        </group>

        {/* === 4 TALL SPORTS FLOODLIGHT MASTS === */}
        {[
          [-4.85, 7.35],
          [4.85, 7.35],
          [-4.85, 17.55],
          [4.85, 17.55],
        ].map(([fx, fz], i) => (
          <group key={'fl' + i} position={[fx, 0.3, fz]}>
            <Round y={1.85} r={0.065} h={3.65} c={slateDark} s={7} />
            <Block y={3.72} w={0.54} h={0.22} d={0.28} c={slateRoof} />
            <Block y={3.72} x={fx < 0 ? 0.16 : -0.16} w={0.28} h={0.16} d={0.22} c={PH.capiz} shadow={false} />
          </group>
        ))}

        {/* Southern Corner Ornamental Trees */}
        <OrnamentalTree x={-4.7} z={17.75} s={0.74} />
        <OrnamentalTree x={4.6} z={17.75} s={0.74} />
      </group>
    </>
  );
}
