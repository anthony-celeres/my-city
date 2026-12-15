import { Block, Gable, Round, material } from './architecture';

const cream = '#f5f0e4';
const warmWhite = '#faf6ec';
const stone = '#d8d0be';
const stoneDark = '#b8afa0';
const laneStone = '#c8bfa9';
const brickAccent = '#a9624a';
const lawn = '#769b5a';
const lawnLight = '#84a866';
const hedge = '#4d7543';
const slate = '#2f424b';
const glass = '#477682';
const warmGlow = '#f7d894';
const cedar = '#8d6546';
const timberDark = '#5c4331';

const houseWalls = ['#f4efe2', '#ebe2d0', '#e8e0d2', '#f1e8d6', '#e4ddd0', '#efe7d8'];
const houseRoofs = ['#b56146', '#42616e', '#7e5f4b', '#4d6f5f', '#9f5742', '#52626d'];
const shutterTones = ['#42616e', '#4d6f5f', '#7e5f4b', '#9f5742', '#3a515c', '#6a5344'];

/** Multi-cluster organic village tree with layered foliage and soil ring. */
function VillageTree({
  x,
  z,
  s = 0.78,
  blossom = false,
}: {
  x: number;
  z: number;
  s?: number;
  blossom?: boolean;
}) {
  const mainLeaf = blossom ? '#df99aa' : '#58864b';
  const altLeaf = blossom ? '#ebb5c2' : '#6b9a58';
  return (
    <group position={[x, 0.25, z]}>
      <Round y={0.03} r={0.28 * s} h={0.05} c={stoneDark} s={10} />
      <Round y={0.38 * s} r={0.055 * s} r2={0.08 * s} h={0.72 * s} c="#6d533e" s={6} />
      <mesh position={[0, 0.94 * s, 0]} material={material(mainLeaf)} castShadow>
        <icosahedronGeometry args={[0.42 * s, 1]} />
      </mesh>
      <mesh position={[0.2 * s, 0.82 * s, 0.14 * s]} material={material(altLeaf)} castShadow>
        <icosahedronGeometry args={[0.28 * s, 1]} />
      </mesh>
      <mesh position={[-0.18 * s, 0.86 * s, -0.14 * s]} material={material(altLeaf)} castShadow>
        <icosahedronGeometry args={[0.26 * s, 1]} />
      </mesh>
    </group>
  );
}

/** Wrought-iron village streetlamp with warm glowing lantern globe. */
function VillageLamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.27, z]}>
      <Round y={0.08} r={0.09} h={0.16} c={slate} s={8} />
      <Round y={0.68} r={0.035} h={1.15} c={slate} s={6} />
      <Block y={1.24} w={0.18} h={0.05} d={0.18} c={slate} />
      <Round y={1.36} r={0.095} h={0.18} c={warmGlow} s={8} />
      <Round y={1.48} r={0.03} r2={0.13} h={0.08} c={slate} s={8} />
    </group>
  );
}

/** Detailed family car with wheels, cabin glass, and painted roof. */
function VillageCar({ x, z, ry = 0, color }: { x: number; z: number; ry?: number; color: string }) {
  return (
    <group position={[x, 0.28, z]} rotation={[0, ry, 0]}>
      <Block y={0.17} w={0.68} h={0.25} d={1.32} c={color} />
      <Block y={0.35} z={-0.06} w={0.56} h={0.22} d={0.7} c="#3b5a64" />
      <Block y={0.47} z={-0.06} w={0.52} h={0.05} d={0.56} c={color} />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Block
            key={sx + ':' + sz}
            x={sx * 0.34}
            y={0.1}
            z={sz * 0.4}
            w={0.1}
            h={0.18}
            d={0.22}
            c="#2d383a"
          />
        )),
      )}
    </group>
  );
}

/** Low stone-edged flowerbed with colorful garden blossoms. */
function FlowerBed({
  x,
  z,
  w,
  d,
  palette = ['#df8a9a', '#e8b95b', '#9d8ec4'],
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  palette?: string[];
}) {
  const count = Math.max(2, Math.round(Math.max(w, d) * 2.2));
  const horizontal = w >= d;
  return (
    <group position={[x, 0.26, z]}>
      <Block y={0.06} w={w} h={0.12} d={d} c={stone} shadow={false} />
      <Block y={0.13} w={w - 0.14} h={0.08} d={d - 0.14} c={hedge} shadow={false} />
      {Array.from({ length: count }, (_, i) => {
        const t = count === 1 ? 0 : i / (count - 1) - 0.5;
        const bx = horizontal ? t * (w - 0.34) : ((i % 2) - 0.5) * (w - 0.32) * 0.4;
        const bz = horizontal ? ((i % 2) - 0.5) * (d - 0.32) * 0.4 : t * (d - 0.34);
        return (
          <Round
            key={i}
            x={bx}
            z={bz}
            y={0.2}
            r={0.08}
            h={0.08}
            c={palette[i % palette.length]}
            s={6}
          />
        );
      })}
    </group>
  );
}

/** Framed residential window with trim, sill, mullions, and optional shutters. */
function FramedWindow({
  x = 0,
  y = 0,
  z = 0,
  w = 0.56,
  h = 0.56,
  c = glass,
  shutter,
  ry = 0,
}: {
  x?: number;
  y?: number;
  z?: number;
  w?: number;
  h?: number;
  c?: string;
  shutter?: string;
  ry?: number;
}) {
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]}>
      <Block w={w + 0.12} h={h + 0.12} d={0.06} c={warmWhite} shadow={false} />
      <Block z={0.03} w={w} h={h} d={0.04} c={c} shadow={false} />
      <Block z={0.055} w={w} h={0.035} d={0.02} c={warmWhite} shadow={false} />
      <Block z={0.055} w={0.035} h={h} d={0.02} c={warmWhite} shadow={false} />
      <Block y={-h / 2 - 0.05} z={0.04} w={w + 0.16} h={0.06} d={0.12} c={stone} shadow={false} />
      {shutter && (
        <>
          <Block x={-w / 2 - 0.14} z={0.02} w={0.16} h={h + 0.04} d={0.04} c={shutter} shadow={false} />
          <Block x={w / 2 + 0.14} z={0.02} w={0.16} h={h + 0.04} d={0.04} c={shutter} shadow={false} />
        </>
      )}
    </group>
  );
}

/**
 * Architectural Village Home with 3 distinct archetypes:
 * 0 — Craftsman Cottage (dormer, stone-base columns, wrap front porch, shutters, brick chimney)
 * 1 — L-Shaped Courtyard Home (cross-gable wing, recessed porch, bay window, skylight, rear terrace)
 * 2 — Modern Farmhouse / Tudor (brick wainscot, timber trim, projecting gable portico, flower boxes)
 */
function VillageHome({
  x,
  z,
  ry = 0,
  variant = 0,
  withCar = false,
}: {
  x: number;
  z: number;
  ry?: number;
  variant?: number;
  withCar?: boolean;
}) {
  const archetype = variant % 3;
  const wall = houseWalls[variant % houseWalls.length];
  const roof = houseRoofs[variant % houseRoofs.length];
  const shutter = shutterTones[variant % shutterTones.length];
  const carColor = ['#4b6e7b', '#e2d7bc', '#b8624b', '#56786a'][variant % 4];

  const w = archetype === 1 ? 3.2 : 3.15;
  const d = archetype === 2 ? 3.55 : 3.45;
  const h = archetype === 0 ? 1.92 : archetype === 1 ? 2.15 : 2.28;

  return (
    <group position={[x, 0.26, z]} rotation={[0, ry, 0]}>
      {/* Stone foundation plinth & front stepping walkway */}
      <Block y={0.1} w={w + 0.14} h={0.2} d={d + 0.14} c={stoneDark} />
      <Block y={0.03} z={d / 2 + 0.65} w={1.15} h={0.05} d={1.15} c={stone} shadow={false} />
      <Block y={0.06} z={d / 2 + 0.24} w={1.35} h={0.08} d={0.34} c={cream} shadow={false} />

      {/* Main house body */}
      <Block y={h / 2 + 0.18} w={w} h={h} d={d} c={wall} />

      {/* Ground-level masonry wainscot / belt course */}
      {archetype === 2 ? (
        <Block y={0.56} w={w + 0.08} h={0.72} d={d + 0.08} c={brickAccent} />
      ) : (
        <Block y={0.34} w={w + 0.06} h={0.3} d={d + 0.06} c={stone} />
      )}

      {/* Horizontal fascia / timber belt course for 2-story homes */}
      {h > 2.0 && <Block y={1.26} w={w + 0.1} h={0.08} d={d + 0.1} c={archetype === 2 ? timberDark : warmWhite} />}

      {/* Crisp eaves cornice */}
      <Block y={h + 0.2} w={w + 0.28} h={0.12} d={d + 0.28} c={warmWhite} />

      {/* Main Pitched Gabled Roof */}
      <Gable y={h + 0.26} w={w + 0.28} d={d + 0.3} h={archetype === 2 ? 1.08 : 0.94} c={roof} ends={wall} />

      {/* Archetype-specific architectural massing & roof details */}
      {archetype === 0 && (
        <>
          {/* Front Roof Dormer Window */}
          <group position={[0.45, h + 0.56, d / 2 - 0.58]}>
            <Block w={0.86} h={0.62} d={0.78} c={wall} />
            <Gable y={0.3} w={0.98} d={0.88} h={0.34} c={roof} ends={warmWhite} />
            <Block z={0.4} w={0.48} h={0.38} d={0.04} c={warmGlow} shadow={false} />
            <Block z={0.42} w={0.56} h={0.05} d={0.06} c={warmWhite} shadow={false} />
          </group>
          {/* Full-width Craftsman Front Porch with stone-base piers */}
          <Block y={0.12} z={d / 2 + 0.38} w={w - 0.15} h={0.18} d={0.78} c={stone} />
          <Block y={1.18} z={d / 2 + 0.38} w={w + 0.06} h={0.11} d={0.86} c={roof} />
          <Block y={1.12} z={d / 2 + 0.78} w={w + 0.04} h={0.07} d={0.08} c={warmWhite} />
          {[-1.25, -0.45, 0.45, 1.25].map((px) => (
            <group key={px} position={[px, 0, d / 2 + 0.68]}>
              <Block y={0.4} w={0.22} h={0.42} d={0.22} c={stoneDark} />
              <Block y={0.86} w={0.11} h={0.56} d={0.11} c={warmWhite} />
            </group>
          ))}
        </>
      )}

      {archetype === 1 && (
        <>
          {/* Projecting Cross-Gable Wing on Left Front */}
          <group position={[-0.78, 0, 0.55]}>
            <Block y={h / 2 + 0.18} w={1.58} h={h} d={2.5} c={wall} />
            <Block y={h + 0.2} w={1.74} h={0.11} d={2.66} c={warmWhite} />
            <Gable y={h + 0.25} w={1.76} d={2.68} h={0.78} c={roof} ends={wall} />
          </group>
          {/* Recessed Entry Pergola Canopy on Right Front */}
          <Block x={0.78} y={1.22} z={d / 2 + 0.32} w={1.36} h={0.1} d={0.68} c={cedar} />
          <Round x={1.32} z={d / 2 + 0.56} y={0.66} r={0.055} h={1.08} c={warmWhite} s={6} />
          {/* Roof Skylight on Rear Slope */}
          <Block x={0.75} y={h + 0.78} z={-0.35} w={0.68} h={0.08} d={0.82} rz={-0.52} c={glass} shadow={false} />
        </>
      )}

      {archetype === 2 && (
        <>
          {/* Projecting Gable Entry Portico */}
          <group position={[0, 0, d / 2 + 0.36]}>
            <Block y={0.12} w={1.55} h={0.18} d={0.72} c={stone} />
            <Block y={1.28} w={1.65} h={0.1} d={0.82} c={warmWhite} />
            <Gable y={1.32} w={1.72} d={0.86} h={0.54} c={roof} ends={warmWhite} />
            {[-0.68, 0.68].map((px) => (
              <Block key={px} x={px} y={0.74} z={0.28} w={0.12} h={1.08} d={0.12} c={timberDark} />
            ))}
          </group>
          {/* Decorative Tudor Timber Corner Trim */}
          {[-w / 2 + 0.06, w / 2 - 0.06].map((tx) => (
            <Block key={tx} x={tx} y={1.78} z={d / 2 + 0.02} w={0.09} h={0.96} d={0.05} c={timberDark} shadow={false} />
          ))}
        </>
      )}

      {/* Brick Chimney with Stone Cap & Flue */}
      <group position={[archetype === 1 ? 0.92 : -0.92, h + 0.64, -0.68]}>
        <Block w={0.44} h={0.88} d={0.44} c={brickAccent} />
        <Block y={0.48} w={0.54} h={0.1} d={0.54} c={stone} />
        <Round y={0.58} r={0.1} h={0.16} c={slate} s={8} />
      </group>

      {/* Front Door + Warm Porch Lantern */}
      <group position={[archetype === 1 ? 0.72 : 0, 0, d / 2 + 0.03]}>
        <Block y={0.68} w={0.64} h={1.06} d={0.08} c={warmWhite} shadow={false} />
        <Block y={0.65} z={0.03} w={0.5} h={0.96} d={0.06} c={cedar} />
        <Block x={0.42} y={0.96} z={0.06} w={0.09} h={0.14} d={0.08} c={warmGlow} shadow={false} />
      </group>

      {/* Framed Front Windows */}
      {archetype === 1 ? (
        <>
          <FramedWindow x={-0.78} y={0.82} z={1.82} w={0.74} h={0.58} c={warmGlow} />
          <FramedWindow x={-0.78} y={1.78} z={1.82} w={0.64} h={0.52} c={glass} />
          <FramedWindow x={0.78} y={1.78} z={d / 2 + 0.02} w={0.58} h={0.48} c={warmGlow} />
        </>
      ) : (
        <>
          <FramedWindow x={-0.96} y={0.8} z={d / 2 + 0.02} w={0.54} h={0.56} c={warmGlow} shutter={shutter} />
          <FramedWindow x={0.96} y={0.8} z={d / 2 + 0.02} w={0.54} h={0.56} c={variant % 2 === 0 ? warmGlow : glass} shutter={shutter} />
          {h > 2.0 && (
            <>
              <FramedWindow x={-0.92} y={1.78} z={d / 2 + 0.02} w={0.54} h={0.48} c={glass} />
              <FramedWindow x={0.92} y={1.78} z={d / 2 + 0.02} w={0.54} h={0.48} c={warmGlow} />
            </>
          )}
        </>
      )}

      {/* Side Windows */}
      {[-1, 1].map((side) => (
        <FramedWindow
          key={'sw' + side}
          x={side * (w / 2 + 0.02)}
          y={0.84}
          z={-0.25}
          w={0.62}
          h={0.54}
          c={side === 1 ? warmGlow : glass}
          ry={(side * Math.PI) / 2}
        />
      ))}

      {/* Rear Stone Patio & Garden Hedge */}
      <Block y={0.04} z={-d / 2 - 0.34} w={w - 0.5} h={0.06} d={0.62} c={stone} shadow={false} />
      <Block y={0.22} z={-d / 2 - 0.68} w={w + 0.25} h={0.38} d={0.24} c={hedge} />

      {/* Front Yard Hedge Accents */}
      <Block x={-w / 2 + 0.32} y={0.18} z={d / 2 + 0.92} w={0.68} h={0.28} d={0.22} c={hedge} />
      <Block x={w / 2 - 0.32} y={0.18} z={d / 2 + 0.92} w={0.68} h={0.28} d={0.22} c={hedge} />

      {/* Optional Driveway & Parked Family Car */}
      {withCar && (
        <group position={[w / 2 + 0.52, -0.24, 0.55]}>
          <Block y={0.27} w={0.95} h={0.04} d={2.35} c={laneStone} shadow={false} />
          <VillageCar x={0} z={0.18} color={carColor} />
        </group>
      )}
    </group>
  );
}

/**
 * Maple Grove Village — West Block (11.4w × 26.8d, [-92.5, -82.0]):
 * Charming village lane lined with 8 architecturally varied family cottages,
 * cobblestone crosswalks, streetlamps, central flowering roundabout park & lush gardens.
 */
export function VillageWest() {
  return (
    <>
      {/* Manicured Village Turf Base & Perimeter Curb */}
      <Block y={0.11} w={11.4} h={0.22} d={26.8} c="#cfc7b4" />
      <Block y={0.24} w={11.0} h={0.05} d={26.4} c={lawn} shadow={false} />

      {/* Perimeter Low Clipped Hedges along North & South Edges */}
      {[-12.85, 12.85].map((hz) => (
        <group key={'ph' + hz}>
          <Block x={-3.6} y={0.38} z={hz} w={3.4} h={0.28} d={0.26} c={hedge} />
          <Block x={3.6} y={0.38} z={hz} w={3.4} h={0.28} d={0.26} c={hedge} />
        </group>
      ))}

      {/* Central Cobblestone Village Lane with Stone Curbs & Brick Crosswalks */}
      <Block y={0.27} w={2.55} h={0.05} d={26.2} c={stone} shadow={false} />
      <Block y={0.285} w={2.25} h={0.04} d={26.2} c={laneStone} shadow={false} />
      {[-12.1, -6.9, 6.9, 12.1].map((cz) => (
        <Block key={'cw' + cz} y={0.302} z={cz} w={2.15} h={0.02} d={0.72} c="#b8846c" shadow={false} />
      ))}

      {/* Expanded Central Village Roundabout Pocket Park */}
      <group position={[0, 0, 0]}>
        <Round y={0.3} r={2.05} h={0.06} c="#e4dcc8" s={24} />
        <Round y={0.34} r={1.48} h={0.1} c={stone} s={20} />
        <Round y={0.39} r={1.25} h={0.08} c={lawnLight} s={20} />
        <VillageTree x={0} z={0} s={0.92} blossom />
        {/* Ring of blossoms & small benches */}
        {[-0.78, 0.78].map((bz, bi) => (
          <Block key={'rb' + bi} x={0} y={0.44} z={bz} w={0.72} h={0.18} d={0.26} c={cedar} />
        ))}
        {[-0.85, 0.85].map((fx, fi) => (
          <Round key={'rf' + fi} x={fx} z={0} y={0.44} r={0.14} h={0.1} c={fi === 0 ? '#e8b95b' : '#df8a9a'} s={8} />
        ))}
      </group>

      {/* 8 Varied Village Homes flanking the Central Lane (4 West, 4 East) */}
      {[-9.85, -4.35, 4.35, 9.85].map((hz, i) => (
        <group key={'vw' + i}>
          <VillageHome x={-3.48} z={hz} ry={Math.PI / 2} variant={i} withCar={i === 1} />
          <VillageHome x={3.48} z={hz} ry={-Math.PI / 2} variant={i + 2} withCar={i === 2} />
        </group>
      ))}

      {/* Streetlamps lining the Central Lane */}
      {[
        [-1.38, -10.4],
        [1.38, -4.6],
        [-1.38, 4.6],
        [1.38, 10.4],
      ].map(([lx, lz], i) => (
        <VillageLamp key={'vwl' + i} x={lx} z={lz} />
      ))}

      {/* Pocket Flowerbeds flanking the Central Roundabout */}
      <FlowerBed x={-3.65} z={0} w={1.85} d={0.95} />
      <FlowerBed x={3.65} z={0} w={1.85} d={0.95} palette={['#9d8ec4', '#df8a9a', '#f2cf78']} />

      {/* Ornamental Multi-Cluster Village Trees */}
      {[
        [-4.65, -12.35],
        [4.65, -12.35],
        [-4.65, 12.35],
        [4.65, 12.35],
        [-4.75, -1.05],
        [4.75, 1.05],
        [-4.75, -7.1],
        [4.75, 7.1],
      ].map(([tx, tz], i) => (
        <VillageTree key={'vt' + i} x={tx} z={tz} s={0.74} blossom={i % 3 === 1} />
      ))}
    </>
  );
}

/**
 * Maple Grove Village — East Block (14.8w × 26.8d, [-73.75, -82.0], directly north of Villa):
 * Gated residential village centered around a lush Village Green with a tiered octagonal
 * Community Gazebo & two-tier Fountain, varied Craftsman/Farmhouse homes, and a stone-and-timber Gatehouse.
 */
export function VillageEast() {
  return (
    <>
      {/* Manicured Village Turf Base */}
      <Block y={0.11} w={14.8} h={0.22} d={26.8} c="#cfc7b4" />
      <Block y={0.24} w={14.4} h={0.05} d={26.4} c={lawn} shadow={false} />

      {/* Stone-Curbed Residential Loop & Entry Drive from North Pkwy (+Z) */}
      <Block y={0.27} z={0} w={2.72} h={0.05} d={26.0} c={stone} shadow={false} />
      <Block y={0.285} z={0} w={2.4} h={0.04} d={26.0} c={laneStone} shadow={false} />
      <Block y={0.27} z={-7.1} w={12.8} h={0.05} d={2.35} c={stone} shadow={false} />
      <Block y={0.285} z={-7.1} w={12.6} h={0.04} d={2.08} c={laneStone} shadow={false} />
      <Block y={0.27} z={7.1} w={12.8} h={0.05} d={2.35} c={stone} shadow={false} />
      <Block y={0.285} z={7.1} w={12.6} h={0.04} d={2.08} c={laneStone} shadow={false} />

      {/* Brick Crosswalk Accents at Gate & Intersections */}
      {[-7.1, 7.1, 11.4].map((cz) => (
        <Block key={'ecw' + cz} y={0.302} z={cz} w={2.32} h={0.02} d={0.75} c="#b8846c" shadow={false} />
      ))}

      {/* === GRAND CENTRAL VILLAGE GREEN, TIERED GAZEBO & SCULPTED FOUNTAIN (z = 0) === */}
      <group position={[0, 0.28, 0]}>
        <Block y={0.03} w={12.6} h={0.06} d={7.2} c={lawnLight} shadow={false} />
        {/* Connected Radial Stone Plaza & Cross Paths */}
        <Block y={0.055} w={11.8} h={0.04} d={1.15} c="#e4dcc8" shadow={false} />
        <Block y={0.055} w={1.35} h={0.04} d={6.8} c="#e4dcc8" shadow={false} />
        <Round x={-2.85} y={0.06} r={2.45} h={0.05} c="#e4dcc8" s={24} />
        <Round x={2.85} y={0.06} r={2.25} h={0.05} c="#e4dcc8" s={24} />

        {/* Tiered Octagonal Community Gazebo (West Green) */}
        <group position={[-2.85, 0.08, 0]}>
          <Round y={0.08} r={1.88} h={0.14} c={stone} s={8} />
          <Round y={0.2} r={1.68} h={0.16} c={warmWhite} s={8} />
          {/* Decorative Corner Columns & Low Railing */}
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <Round
                key={i}
                x={Math.cos(a) * 1.4}
                z={Math.sin(a) * 1.4}
                y={1.04}
                r={0.06}
                h={1.56}
                c={warmWhite}
                s={6}
              />
            );
          })}
          {/* Warm Interior Pendant Lantern */}
          <Round y={1.58} r={0.16} h={0.22} c={warmGlow} s={8} />
          {/* Layered Eaves Fascia, Slate Octagonal Roof & Cupola Finial */}
          <Round y={1.84} r={1.88} h={0.14} c={warmWhite} s={8} />
          <Round y={1.96} r={1.94} h={0.08} c={slate} s={8} />
          <Round y={2.44} r={0.24} r2={1.92} h={0.9} c="#42616e" s={8} />
          <Round y={2.96} r={0.34} h={0.22} c={warmWhite} s={8} />
          <Round y={3.18} r={0.05} r2={0.38} h={0.24} c="#42616e" s={8} />
        </group>

        {/* Two-Tier Sculpted Village Fountain (East Green) */}
        <group position={[2.85, 0.08, 0]}>
          <Round y={0.12} r={1.52} h={0.22} c={stone} s={24} />
          <Round y={0.24} r={1.42} h={0.08} c={warmWhite} s={24} />
          <Round y={0.26} r={1.22} h={0.06} c="#3ca9bf" s={24} />
          <Round y={0.3} r={1.08} h={0.02} c="#6cd4e3" s={24} />
          {/* Central Pedestal, Upper Basin & Water Jet */}
          <Round y={0.48} r={0.24} r2={0.36} h={0.42} c={warmWhite} s={14} />
          <Round y={0.72} r={0.58} r2={0.32} h={0.16} c={stone} s={16} />
          <Round y={0.82} r={0.44} h={0.04} c="#6cd4e3" s={16} />
          <Round y={1.0} r={0.07} r2={0.14} h={0.34} c="#c9f3f7" s={10} />
        </group>

        {/* Park Benches & Clipped Garden Hedges */}
        {[
          [0, -2.55, 0],
          [0, 2.55, 0],
          [-5.45, 0, Math.PI / 2],
          [5.45, 0, Math.PI / 2],
        ].map(([bx, bz, bry], i) => (
          <group key={'vb' + i} position={[bx, 0.16, bz]} rotation={[0, bry, 0]}>
            <Block y={0.12} w={1.32} h={0.1} d={0.4} c={cedar} />
            <Block y={0.26} z={-0.16} w={1.32} h={0.2} d={0.08} c={cedar} />
            <Block x={-0.5} y={0.06} w={0.08} h={0.16} d={0.36} c={slate} />
            <Block x={0.5} y={0.06} w={0.08} h={0.16} d={0.36} c={slate} />
          </group>
        ))}

        {/* Village Green Flowerbeds */}
        <FlowerBed x={-2.85} z={-3.0} w={2.2} d={0.62} />
        <FlowerBed x={2.85} z={-3.0} w={2.2} d={0.62} palette={['#9d8ec4', '#f2cf78', '#df8a9a']} />
        <FlowerBed x={-2.85} z={3.0} w={2.2} d={0.62} palette={['#e8b95b', '#df8a9a', '#9d8ec4']} />
        <FlowerBed x={2.85} z={3.0} w={2.2} d={0.62} />
      </group>

      {/* === VARIED ARCHITECTURAL VILLAGE HOMES === */}
      {/* North Row facing South toward North Lane */}
      <VillageHome x={-4.75} z={-10.45} ry={0} variant={0} withCar />
      <VillageHome x={-0.65} z={-10.45} ry={0} variant={2} />
      <VillageHome x={3.85} z={-10.45} ry={0} variant={1} withCar />
      {/* West & East Mid-North Homes */}
      <VillageHome x={-4.85} z={-4.55} ry={Math.PI} variant={1} />
      <VillageHome x={4.85} z={-4.55} ry={Math.PI} variant={0} />

      {/* South Row facing North toward South Lane */}
      <VillageHome x={-4.75} z={10.15} ry={Math.PI} variant={2} withCar />
      <VillageHome x={4.75} z={10.35} ry={Math.PI} variant={0} />
      {/* West & East Mid-South Homes */}
      <VillageHome x={-4.85} z={4.55} ry={0} variant={0} />
      <VillageHome x={4.85} z={4.45} ry={0} variant={2} />

      {/* === GRAND SOUTH VILLAGE GATEHOUSE & PERIMETER WALL (z = +12.55) === */}
      <group position={[0, 0.28, 12.55]}>
        {/* Low Perimeter Stone-and-Iron Estate Fence flanking the Gatehouse */}
        {[-4.6, 4.6].map((fx) => (
          <group key={'gf' + fx} position={[fx, 0, 0]}>
            <Block y={0.28} w={4.6} h={0.52} d={0.3} c={stone} />
            <Block y={0.58} w={4.68} h={0.08} d={0.36} c={warmWhite} />
            <Block y={0.78} w={4.5} h={0.06} d={0.08} c={slate} />
          </group>
        ))}
        {/* Entry Stone-and-Brick Piers with Warm Lantern Globes */}
        {[-2.05, 2.05].map((gx) => (
          <group key={'vg' + gx} position={[gx, 0, 0]}>
            <Block y={0.82} w={0.74} h={1.58} d={0.74} c={cream} />
            <Block y={0.36} w={0.8} h={0.68} d={0.8} c={brickAccent} />
            <Block y={1.68} w={0.88} h={0.14} d={0.88} c={stone} />
            <Round y={1.88} r={0.16} h={0.24} c={warmGlow} s={10} />
          </group>
        ))}
        {/* Timber-Truss Welcome Archway with Pitched Tiled Mini-Roof */}
        <Block y={1.74} w={4.8} h={0.22} d={0.36} c={timberDark} />
        <Block y={1.92} w={5.0} h={0.1} d={0.48} c={warmWhite} />
        <group rotation={[0, Math.PI / 2, 0]}>
          <Gable y={1.96} w={0.74} d={5.1} h={0.36} c={brickAccent} ends={timberDark} />
        </group>
      </group>

      {/* Streetlamps along the Village Loop */}
      {[
        [-1.55, -8.5],
        [1.55, -5.6],
        [-1.55, 5.6],
        [1.55, 8.5],
        [-5.6, -7.1],
        [5.6, -7.1],
        [-5.6, 7.1],
        [5.6, 7.1],
      ].map(([lx, lz], i) => (
        <VillageLamp key={'vel' + i} x={lx} z={lz} />
      ))}

      {/* Lush Multi-Cluster Village Shade & Blossom Trees */}
      {[
        [-6.55, -12.35],
        [6.55, -12.35],
        [-6.55, -1.6],
        [6.55, -1.6],
        [-6.55, 1.6],
        [6.55, 1.6],
        [-6.55, 12.1],
        [6.55, 12.1],
        [0, -3.95],
        [0, 3.95],
      ].map(([tx, tz], i) => (
        <VillageTree key={'vet' + i} x={tx} z={tz} s={0.76} blossom={i % 3 === 0} />
      ))}
    </>
  );
}
