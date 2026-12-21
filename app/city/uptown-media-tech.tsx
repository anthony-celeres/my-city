import { Block, BriseSoleil, PH, Round, material } from './architecture';

const white = PH.ivory;
const stone = PH.limestone;
const slate = PH.roofDark;
const slateMid = PH.roofBronze;
const glass = PH.glassTeal;
const cyan = PH.cyan;
const screenGlow = PH.cyan;
const red = '#d9443c';
const lawn = PH.lawn;
const cedar = PH.narra;

function CampusTree({ x, y = 0.24, z, s = 0.78 }: { x: number; y?: number; z: number; s?: number }) {
  return (
    <group position={[x, y, z]}>
      <Round y={0.38 * s} r={0.07 * s} h={0.72 * s} c="#6d533e" s={6} />
      <mesh position={[0, 0.94 * s, 0]} material={material('#5d8a50')} castShadow>
        <icosahedronGeometry args={[0.42 * s, 1]} />
      </mesh>
    </group>
  );
}

/** Sculpted Parabolic Satellite Uplink Dish aimed skyward. */
function SatelliteDish({ x, y, z, ry = 0, s = 1 }: { x: number; y: number; z: number; ry?: number; s?: number }) {
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]} scale={[s, s, s]}>
      <Round y={0.22} r={0.16} h={0.44} c={slateMid} s={8} />
      <group position={[0, 0.56, 0]} rotation={[0.58, 0, 0]}>
        <Round y={0} r={0.82} r2={0.22} h={0.34} c={white} s={16} />
        <Round y={0.16} r={0.74} h={0.04} c="#dce3e6" s={16} />
        <Round y={0.44} r={0.045} h={0.54} c={slate} s={6} />
        <Round y={0.72} r={0.1} h={0.12} c={red} s={8} />
      </group>
    </group>
  );
}

/** Live OB Broadcast Satellite News Van. */
function BroadcastVan({ x, z, ry = 0 }: { x: number; z: number; ry?: number }) {
  return (
    <group position={[x, 0.28, z]} rotation={[0, ry, 0]}>
      <Block y={0.32} w={0.86} h={0.56} d={1.85} c={white} />
      <Block y={0.36} z={-0.08} w={0.89} h={0.11} d={1.45} c={red} shadow={false} />
      <Block y={0.46} z={0.62} w={0.78} h={0.22} d={0.42} c={glass} shadow={false} />
      <Round y={0.72} z={-0.32} r={0.26} h={0.12} rx={0.45} c="#dce3e6" s={10} />
    </group>
  );
}

/**
 * CBN Broadcast Center — Television & Media Network HQ (16.4w × 12.8d, [-13.5, -54.7]):
 * - 2-Story Glazed Live Newsroom & Studio Podium with glowing LED Broadcast Media Screens & Red ON-AIR accents
 * - Acoustic Soundstage Production Wing (West) with 3 rooftop parabolic satellite uplink dishes & 2 OB news vans
 * - 7-Story Sleek Broadcast Tower (East) crowned by a monumental red-and-white lattice TV Transmission Spire
 */
export function BroadcastCenter() {
  return (
    <>
      {/* === UNIFIED BROADCAST PLAZA PLINTH (16.4 × 12.8) === */}
      <Block y={0.11} w={16.4} h={0.22} d={12.8} c="#cfd5d8" />
      <Block y={0.24} w={15.9} h={0.05} d={12.3} c={lawn} shadow={false} />
      <Block y={0.27} w={15.2} h={0.06} d={11.6} c={stone} shadow={false} />

      {/* ===================================================================== */}
      {/* WEST WING: ACOUSTIC TV SOUNDSTAGE STUDIO & SATELLITE FARM (x = -4.2)  */}
      {/* ===================================================================== */}
      <group position={[-4.1, 0, -0.6]}>
        {/* Acoustic Locsin-inspired soundstage hall with narra soffit */}
        <Block y={1.95} w={6.6} h={3.4} d={8.6} c={PH.coral} />
        <Block y={3.62} w={6.85} h={0.12} d={8.85} c={cedar} shadow={false} />
        {/* Crisp vertical architectural acoustic ribs along West & North facades */}
        {[-3.4, -2.0, -0.6, 0.8, 2.2, 3.4].map((rz) => (
          <Block key={'sr' + rz} x={-3.34} y={1.95} z={rz} w={0.12} h={3.1} d={0.24} c={white} />
        ))}
        {/* Studio roof parapet & rooftop satellite uplink farm */}
        <Block y={3.72} w={6.9} h={0.18} d={8.9} c={white} />
        <Block y={3.84} w={6.4} h={0.08} d={8.4} c="#bcc5ca" />
        {/* 3 Parabolic Satellite Uplink Dishes aimed skyward */}
        <SatelliteDish x={-1.6} y={3.88} z={-2.2} ry={0.5} s={1.15} />
        <SatelliteDish x={1.4} y={3.88} z={-1.6} ry={-0.35} s={1.0} />
        <SatelliteDish x={-0.6} y={3.88} z={2.1} ry={0.25} s={1.25} />
        {/* Crisp Red ON-AIR Studio Signage Bar on North & South Walls */}
        <Block y={3.15} z={4.36} w={3.8} h={0.34} d={0.1} c={red} shadow={false} />
        <Block y={3.15} z={-4.36} w={3.8} h={0.34} d={0.1} c={red} shadow={false} />
      </group>

      {/* Studio Loading Apron with 2 Parked OB Satellite News Vans (South-West) */}
      <Block x={-4.1} y={0.31} z={4.65} w={6.4} h={0.04} d={2.1} c="#536068" shadow={false} />
      <BroadcastVan x={-5.3} z={4.65} ry={Math.PI / 2} />
      <BroadcastVan x={-2.6} z={4.65} ry={-Math.PI / 2} />

      {/* ===================================================================== */}
      {/* EAST WING: 7-STORY BROADCAST TOWER & TRANSMISSION SPIRE (x = +3.6)    */}
      {/* ===================================================================== */}
      <group position={[3.6, 0, -0.2]}>
        {/* 2-Story Glazed Live Newsroom Lobby Podium */}
        <Block y={1.4} w={7.6} h={2.3} d={9.8} c={white} />
        <Block y={1.4} w={7.7} h={1.75} d={8.9} c={glass} shadow={false} />
        {/* Giant Glowing Broadcast LED News Ticker Screens (South & North) */}
        <Block y={1.5} z={4.95} w={6.4} h={1.35} d={0.12} c={slate} />
        <Block y={1.5} z={5.02} w={5.9} h={1.04} d={0.05} c={screenGlow} shadow={false} />
        <Block y={1.9} z={5.05} w={5.9} h={0.18} d={0.03} c={red} shadow={false} />
        <Block y={1.5} z={-4.95} w={6.4} h={1.35} d={0.12} c={slate} />
        <Block y={1.5} z={-5.02} w={5.9} h={1.04} d={0.05} c={screenGlow} shadow={false} />
        <Block y={1.9} z={-5.05} w={5.9} h={0.18} d={0.03} c={red} shadow={false} />
        <Block y={2.62} w={7.95} h={0.2} d={10.15} c={white} />

        {/* 5 Upper Media Executive & Broadcast Control Floors (y = 2.72..8.65) */}
        <Block y={5.68} w={6.2} h={5.92} d={7.8} c={white} />
        <Block y={5.68} w={6.3} h={5.55} d={7.1} c={glass} shadow={false} />
        <BriseSoleil x={3.22} y={5.68} w={6.8} h={5.4} d={0.16} ry={Math.PI/2} count={9} c={PH.molave} />
        <BriseSoleil y={5.68} z={3.96} w={5.6} h={5.4} d={0.16} count={8} c={PH.molave} />
        {[3.75, 4.95, 6.15, 7.35, 8.62].map((fy) => (
          <Block key={'bf' + fy} y={fy} w={6.55} h={0.15} d={8.15} c={white} />
        ))}
        {/* Sleek Red Vertical Network Brand Fin on East & South Facades */}
        <Block x={3.2} y={5.68} z={0} w={0.18} h={5.85} d={0.42} c={red} />
        <Block x={0} y={5.68} z={3.96} w={0.42} h={5.85} d={0.18} c={red} />

        {/* === MONUMENTAL RED-AND-WHITE TV BROADCAST TRANSMISSION SPIRE === */}
        <Block y={9.12} w={3.4} h={0.92} d={3.8} c={slate} />
        <Block y={9.64} w={3.6} h={0.14} d={4.0} c={white} />
        {/* Tapered Red & White Broadcast Mast rising to y = 16.8 */}
        <Round y={10.55} r={0.34} r2={0.54} h={1.7} c={white} s={8} />
        <Round y={12.05} r={0.24} r2={0.34} h={1.35} c={red} s={8} />
        <Round y={13.35} r={0.18} r2={0.24} h={1.25} c={white} s={8} />
        <Round y={14.55} r={0.12} r2={0.18} h={1.15} c={red} s={8} />
        <Round y={15.75} r={0.06} r2={0.12} h={1.3} c={white} s={8} />
        {/* Microwave Transmission Dish Rings */}
        {[11.2, 12.8].map((my) => (
          <Round key={'mr' + my} y={my} r={0.78} h={0.12} c={slateMid} s={12} />
        ))}
        <Round y={16.55} r={0.16} h={0.26} c={red} s={8} />
      </group>

      {/* Perimeter Corner Landscaping Trees */}
      <CampusTree x={-7.2} z={-5.3} s={0.74} />
      <CampusTree x={7.2} z={-5.3} s={0.74} />
      <CampusTree x={7.2} z={5.3} s={0.74} />
    </>
  );
}

/**
 * NexaTech Systems — Global IT & Software Engineering HQ (14.2w × 12.8d, [8.3, -54.7]):
 * - Futuristic Twin-Wing Glass & Titanium Campus linked by an elevated 3rd-Floor Glass Skybridge
 * - 7-Story Main Engineering Tower (West) with diagonal steel exoskeletal bracing & rooftop solar canopy
 * - 4-Story Cloud Data Center & AI Lab Wing (East) with vertical cooling fins & precision rooftop HVAC
 * - Central Landscaped Tech Courtyard with reflecting pool, timber seating & ornamental trees
 */
export function ITCompanyHQ() {
  return (
    <>
      {/* === UNIFIED MODERN TECH CAMPUS PLINTH (14.2 × 12.8) === */}
      <Block y={0.11} w={14.2} h={0.22} d={12.8} c="#cfd5d8" />
      <Block y={0.24} w={13.7} h={0.05} d={12.3} c={lawn} shadow={false} />
      <Block y={0.27} w={13.0} h={0.06} d={11.6} c={stone} shadow={false} />

      {/* ===================================================================== */}
      {/* CENTRAL TECH COURTYARD & REFLECTING POOL (underneath Skybridge)       */}
      {/* ===================================================================== */}
      <Block x={0.4} y={0.32} z={0} w={2.5} h={0.08} d={8.8} c={white} />
      <Block x={0.4} y={0.37} z={0} w={1.9} h={0.05} d={8.0} c="#45bfd4" shadow={false} />
      {[-3.2, 3.2].map((bz) => (
        <Block key={'tb' + bz} x={0.4} y={0.44} z={bz} w={2.2} h={0.14} d={0.55} c={cedar} />
      ))}

      {/* ===================================================================== */}
      {/* WEST WING: 7-STORY SOFTWARE ENGINEERING TOWER (x = -3.6)              */}
      {/* ===================================================================== */}
      <group position={[-3.55, 0, -0.1]}>
        {/* Main glass & titanium engineering tower */}
        <Block y={4.4} w={5.6} h={8.2} d={10.2} c={white} />
        <Block y={4.4} w={5.72} h={7.7} d={9.4} c={glass} shadow={false} />
        <BriseSoleil x={-2.92} y={4.4} w={9.0} h={7.6} d={0.16} ry={Math.PI/2} count={11} c={PH.molave} />
        {/* Rhythmic cantilevered white floor plates with warm narra soffits */}
        {[1.45, 2.65, 3.85, 5.05, 6.25, 7.45, 8.58].map((fy) => (
          <Block key={'ef' + fy} y={fy} w={5.96} h={0.14} d={10.52} c={white} />
        ))}
        {/* Signature Glowing Cyan Tech Accent Ribbons (North & South) */}
        <Block y={7.95} z={5.28} w={4.8} h={0.22} d={0.08} c={cyan} shadow={false} />
        <Block y={7.95} z={-5.28} w={4.8} h={0.22} d={0.08} c={cyan} shadow={false} />
        {/* Sleek Diagonal Architectural Steel Exoskeletal Bracing on West Facade */}
        {[-2.4, 2.4].map((dz) => (
          <group key={'xb' + dz} position={[-2.92, 4.4, dz]}>
            <Block w={0.14} h={8.6} d={0.22} rx={0.42} c={slate} />
            <Block w={0.14} h={8.6} d={0.22} rx={-0.42} c={slate} />
          </group>
        ))}
        {/* Rooftop Solar Canopy & Sky-Terrace Lounge */}
        <Block y={8.74} w={5.2} h={0.1} d={9.6} c="#c2cbd0" />
        <Block y={8.82} z={2.6} w={4.2} h={0.08} d={3.4} c={cedar} shadow={false} />
        {[-3.2, -1.6, 0].map((sz) => (
          <Block key={'ts' + sz} y={9.12} z={sz} w={4.2} h={0.08} d={1.15} rx={0.2} c="#2c4d5e" />
        ))}
        {[-2.0, 2.0].flatMap((px) =>
          [-3.6, 0.4].map((pz) => (
            <Round key={px + ':' + pz} x={px} z={pz} y={8.92} r={0.05} h={0.45} c={slate} s={6} />
          )),
        )}
      </group>

      {/* ===================================================================== */}
      {/* EAST WING: 4-STORY CLOUD DATA CENTER & AI LAB (x = +3.9)              */}
      {/* ===================================================================== */}
      <group position={[3.9, 0, -0.1]}>
        <Block y={2.65} w={4.6} h={4.75} d={10.2} c={slate} />
        <Block y={2.65} w={4.7} h={4.1} d={9.2} c={glass} shadow={false} />
        {/* Molave Brise-Soleil Cooling-Fin Louvers (East Facade) */}
        <BriseSoleil x={2.38} y={2.65} w={8.8} h={4.55} d={0.18} ry={Math.PI/2} count={11} c={PH.molave} />
        {/* Glowing Cyan Server-Core Accent Strips */}
        <Block y={4.45} z={5.14} w={3.6} h={0.18} d={0.08} c={cyan} shadow={false} />
        <Block y={4.45} z={-5.14} w={3.6} h={0.18} d={0.08} c={cyan} shadow={false} />
        <Block y={5.1} w={4.92} h={0.18} d={10.52} c={white} />
        {/* Precision Data-Center Rooftop Cooling Arrays */}
        {[-3.0, -1.0, 1.0, 3.0].map((cz) => (
          <group key={'dc' + cz} position={[0, 5.45, cz]}>
            <Block w={3.2} h={0.55} d={1.35} c="#b8c2c7" />
            {[-0.85, 0.85].map((fx) => (
              <Round key={fx} x={fx} y={0.32} r={0.42} h={0.08} c={slate} s={12} />
            ))}
          </group>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* ELEVATED 3RD-FLOOR GLASS SKYBRIDGE CONNECTING BOTH TECH WINGS         */}
      {/* ===================================================================== */}
      <group position={[0.4, 3.85, 0]}>
        <Block y={-0.62} w={3.1} h={0.08} d={2.7} c={cedar} shadow={false} />
        <Block y={-0.55} w={3.2} h={0.22} d={2.8} c={white} />
        <Block y={0.15} w={3.0} h={1.25} d={2.55} c={glass} shadow={false} />
        <Block y={0.15} z={1.3} w={2.8} h={0.22} d={0.06} c={cyan} shadow={false} />
        <Block y={0.15} z={-1.3} w={2.8} h={0.22} d={0.06} c={cyan} shadow={false} />
        <Block y={0.86} w={3.2} h={0.18} d={2.85} c={white} />
      </group>

      {/* Corner Ornamental Trees */}
      <CampusTree x={0.4} z={-5.25} s={0.78} />
      <CampusTree x={0.4} z={5.25} s={0.78} />
    </>
  );
}
