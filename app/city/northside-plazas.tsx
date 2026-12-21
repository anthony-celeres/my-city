import { Block, BriseSoleil, Gable, HipRoof, PH, Round, material } from './architecture';

const limestone = PH.limestone;
const trimLight = PH.ivory;
const stone = PH.coral;
const stoneDark = PH.adobe;
const slateDark = PH.roofDark;
const slateRoof = PH.roofBronze;
const asphalt = '#5b6360';
const warmGlow = PH.capiz;
const glassWall = PH.mallGlass;
const cedar = PH.molave;
const timberDark = PH.kamagong;
const cyan = PH.cyan;
const lawn = PH.lawn;
const solarBlue = '#2e4f62';

/** Detailed parked or drive-thru vehicle with wheels, glass cabin, and roof. */
function PlazaCar({
  x = 0,
  y = 0.28,
  z = 0,
  ry = 0,
  color,
}: {
  x?: number;
  y?: number;
  z?: number;
  ry?: number;
  color: string;
}) {
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]}>
      <Block y={0.17} w={0.72} h={0.26} d={1.42} c={color} />
      <Block y={0.36} z={-0.06} w={0.58} h={0.22} d={0.74} c="#395761" />
      <Block y={0.48} z={-0.06} w={0.54} h={0.05} d={0.58} c={color} />
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Block
            key={sx + ':' + sz}
            x={sx * 0.36}
            y={0.1}
            z={sz * 0.44}
            w={0.1}
            h={0.18}
            d={0.22}
            c="#2b3638"
          />
        )),
      )}
    </group>
  );
}

/** Multi-cluster ornamental plaza tree inside a stone planter box. */
function PlanterTree({
  x,
  y = 0.26,
  z,
  s = 0.78,
  blossom = false,
}: {
  x: number;
  y?: number;
  z: number;
  s?: number;
  blossom?: boolean;
}) {
  const leafMain = blossom ? '#de98aa' : '#5b8a4e';
  const leafAlt = blossom ? '#ecb6c4' : '#6f9c5d';
  return (
    <group position={[x, y, z]}>
      <Block y={0.12} w={0.95} h={0.22} d={0.95} c={limestone} />
      <Block y={0.24} w={0.78} h={0.05} d={0.78} c="#5a493c" shadow={false} />
      <Round y={0.52 * s + 0.14} r={0.055 * s} r2={0.08 * s} h={0.72 * s} c="#6d5440" s={6} />
      <mesh position={[0, 1.02 * s + 0.14, 0]} material={material(leafMain)} castShadow>
        <icosahedronGeometry args={[0.42 * s, 1]} />
      </mesh>
      <mesh position={[0.2 * s, 0.9 * s + 0.14, 0.14 * s]} material={material(leafAlt)} castShadow>
        <icosahedronGeometry args={[0.27 * s, 1]} />
      </mesh>
      <mesh position={[-0.18 * s, 0.92 * s + 0.14, -0.14 * s]} material={material(leafAlt)} castShadow>
        <icosahedronGeometry args={[0.25 * s, 1]} />
      </mesh>
    </group>
  );
}

/** Outdoor café table with two chairs and an optional patio umbrella. */
function PatioTable({
  x,
  y = 0.14,
  z,
  umbrellaColor,
  stripeColor,
}: {
  x: number;
  y?: number;
  z: number;
  umbrellaColor?: string;
  stripeColor?: string;
}) {
  return (
    <group position={[x, y, z]}>
      {/* Table base & top */}
      <Round y={0.22} r={0.045} h={0.44} c={slateDark} s={6} />
      <Round y={0.46} r={0.34} h={0.06} c={trimLight} s={12} />
      {/* Flanking chairs */}
      {[-0.46, 0.46].map((cx) => (
        <group key={cx} position={[cx, 0, 0]}>
          <Block y={0.24} w={0.22} h={0.06} d={0.22} c={cedar} />
          <Block y={0.12} w={0.18} h={0.22} d={0.18} c={slateDark} />
        </group>
      ))}
      {umbrellaColor && (
        <>
          <Round y={0.88} r={0.032} h={0.84} c={slateDark} s={6} />
          <Round y={1.32} r={0.08} r2={0.68} h={0.22} c={umbrellaColor} s={8} />
          {stripeColor && <Round y={1.42} r={0.05} r2={0.36} h={0.1} c={stripeColor} s={8} />}
        </>
      )}
    </group>
  );
}

/**
 * Four distinct, richly detailed Northside commercial plazas (~14.0w × 10.4d):
 * 0 — Flagship Modern Drive-Thru Burger Pavilion
 * 1 — 24/7 Neighborhood Market & Solar EV Super-Hub
 * 2 — Artisan Coffee Roastery & Courtyard Bakery
 * 3 — Brick Pizza & Ramen House + Modern 24/7 Konbini Courtyard
 */
export function FastFoodPlaza({ variant }: { variant: number }) {
  if (variant === 0) {
    // === VARIANT 0: FLAGSHIP MODERN DRIVE-THRU BURGER PAVILION ===
    const coral = '#c94c3e';
    const gold = '#e8b339';
    const brick = '#a95c44';
    return (
      <>
        {/* Base Plinth & Perimeter Greenery */}
        <Block y={0.11} w={14.0} h={0.22} d={10.4} c="#cfc6b2" />
        <Block y={0.24} w={13.6} h={0.05} d={10.0} c={lawn} shadow={false} />
        <Block y={0.26} w={13.1} h={0.05} d={9.5} c={stone} shadow={false} />

        {/* Wrap-around Drive-Thru Asphalt Loop & Front Parking */}
        <Block y={0.285} z={3.05} w={12.9} h={0.04} d={3.55} c={asphalt} shadow={false} />
        <Block x={-5.05} y={0.285} z={-1.15} w={2.8} h={0.04} d={7.2} c={asphalt} shadow={false} />

        {/* Painted Drive-Thru Lane Markings */}
        {[-3.4, -1.6, 0.2].map((dz) => (
          <Block key={'dt' + dz} x={-5.05} y={0.31} z={dz} w={0.12} h={0.015} d={0.72} c={gold} shadow={false} />
        ))}
        {/* Car Queued at Drive-Thru Pickup Window */}
        <PlazaCar x={-5.05} y={0.3} z={-1.1} ry={0} color="#4e7482" />

        {/* Front Parking Bays, Wheel Stops & Parked Cars */}
        {[-1.9, -0.1, 1.7, 3.5, 5.3].map((px) => (
          <Block key={'p0l' + px} x={px} y={0.31} z={3.55} w={0.07} h={0.015} d={1.95} c={trimLight} shadow={false} />
        ))}
        {[-1.0, 0.8, 2.6, 4.4].map((wx, wi) => (
          <group key={'p0b' + wi} position={[wx, 0.3, 3.55]}>
            <Block y={0.05} z={-0.82} w={1.1} h={0.08} d={0.16} c={limestone} />
            {wi === 0 && <PlazaCar y={0} z={0.06} color="#dfd6be" />}
            {wi === 2 && <PlazaCar y={0} z={0.06} color="#c25245" ry={Math.PI} />}
          </group>
        ))}

        {/* Standalone Modern Cantilevered Burger Pavilion (Center-East) */}
        <group position={[1.35, 0.26, -1.35]}>
          {/* Main Limestone Body & Brick Wainscot */}
          <Block y={1.44} w={8.5} h={2.76} d={5.6} c={limestone} />
          <Block y={0.44} w={8.6} h={0.78} d={5.7} c={brick} />

          {/* Wrap-around Floor-to-Ceiling Dining Glass + Dark Mullions */}
          <Block y={1.5} z={2.82} w={7.5} h={2.05} d={0.1} c={glassWall} shadow={false} />
          <Block y={1.5} z={2.87} w={6.9} h={1.72} d={0.05} c={warmGlow} shadow={false} />
          {[-2.4, -0.8, 0.8, 2.4].map((mx) => (
            <Block key={'bm' + mx} x={mx} y={1.5} z={2.9} w={0.09} h={2.06} d={0.09} c={slateDark} />
          ))}
          {/* West Drive-Thru Service Window & East Corner Glazing */}
          <Block x={-4.27} y={1.42} z={-0.25} w={0.1} h={1.85} d={4.2} c={glassWall} shadow={false} />
          <Block x={-4.3} y={1.42} z={-0.25} w={0.05} h={1.52} d={3.6} c={warmGlow} shadow={false} />
          {/* Vertical Cedar Architectural Slats on East Corner */}
          {[2.85, 3.25, 3.65, 4.05].map((sx) => (
            <Block key={sx} x={sx} y={1.48} z={2.9} w={0.14} h={2.62} d={0.16} c={cedar} />
          ))}

          {/* Sweeping Cantilevered Roof with Layered Fascia & Parapet */}
          <group position={[0, 2.98, 0]} rotation={[0, 0, -0.045]}>
            <Block w={9.85} h={0.22} d={6.85} c={trimLight} />
            <Block y={-0.12} w={9.65} h={0.07} d={6.65} c={cedar} />
            <Block y={0.18} w={9.95} h={0.2} d={6.95} c={coral} />
            <Block y={0.32} w={9.98} h={0.08} d={6.98} c={gold} />
            <Block y={0.39} w={9.15} h={0.12} d={6.15} c={slateRoof} />
          </group>

          {/* Raised Clerestory Glass Monitor Skylight (gives great top-down & 3D depth) */}
          <group position={[-0.95, 3.55, -0.2]}>
            <Block y={0.22} w={4.4} h={0.44} d={2.45} c={trimLight} />
            <Block y={0.24} z={1.24} w={3.9} h={0.28} d={0.06} c={warmGlow} shadow={false} />
            <Block y={0.24} z={-1.24} w={3.9} h={0.28} d={0.06} c={glassWall} shadow={false} />
            <Block y={0.48} w={4.6} h={0.1} d={2.65} c={slateDark} />
            {/* Skylight glass panes & mullions on top */}
            <Block y={0.54} w={4.1} h={0.04} d={2.15} c={glassWall} shadow={false} />
            {[-1.1, 0, 1.1].map((rx) => (
              <Block key={'sr' + rx} x={rx} y={0.56} w={0.09} h={0.05} d={2.25} c={trimLight} />
            ))}
          </group>

          {/* Screened Rooftop HVAC & Kitchen Exhaust + Solar Panels (East Roof) */}
          <group position={[2.65, 3.36, -0.8]}>
            <Block y={0.22} w={1.95} h={0.44} d={2.1} c="#929c9a" />
            <Round x={0.42} z={-0.42} y={0.5} r={0.28} h={0.2} c={slateDark} s={10} />
            <Block x={-0.4} z={0.45} y={0.48} w={0.75} h={0.14} d={0.75} c="#768180" />
          </group>
          {[1.85, 2.95].map((sx) => (
            <Block key={'bs' + sx} x={sx} y={3.46} z={1.45} w={0.92} h={0.06} d={1.35} rx={0.18} c={solarBlue} />
          ))}

          {/* Geometric Flame/Burger Fascia Sign on South Front */}
          <group position={[-0.1, 3.16, 3.5]}>
            <Block w={2.1} h={0.62} d={0.14} c={coral} />
            <Block y={0.1} z={0.09} w={1.65} h={0.14} d={0.05} c={gold} shadow={false} />
            <Block y={-0.08} z={0.09} w={1.45} h={0.12} d={0.05} c={trimLight} shadow={false} />
          </group>

          {/* Drive-Thru Pickup Canopy, Order-Point Canopy & Glowing Menu Totem */}
          <Block x={-4.88} y={1.88} z={-0.25} w={1.45} h={0.14} d={3.35} c={coral} />
          <Block x={-4.88} y={1.98} z={-0.25} w={1.5} h={0.06} d={3.4} c={gold} />
          <group position={[-5.95, 0, -2.25]}>
            <Block y={0.96} w={0.24} h={1.42} d={1.25} c={slateDark} />
            <Block x={0.13} y={1.04} w={0.05} h={0.95} d={0.95} c={cyan} shadow={false} />
            <Block x={0.35} y={1.76} w={1.15} h={0.1} d={1.45} c={coral} />
          </group>
          {/* Yellow Safety Bollards along Drive-Thru */}
          {[-1.85, -0.45, 0.95].map((bz) => (
            <Round key={'db' + bz} x={-4.42} z={bz} y={0.28} r={0.06} h={0.5} c={gold} s={6} />
          ))}

          {/* Sunny Outdoor Dining Patio with Planter Borders, Tables & Layered Umbrellas */}
          <Block y={0.09} z={3.52} w={8.1} h={0.14} d={1.68} c={cedar} />
          <Block x={-3.95} y={0.28} z={3.52} w={0.24} h={0.32} d={1.65} c={limestone} />
          <Block x={3.95} y={0.28} z={3.52} w={0.24} h={0.32} d={1.65} c={limestone} />
          {[-2.45, 0, 2.45].map((ux, ui) => (
            <PatioTable
              key={'bu' + ui}
              x={ux}
              y={0.16}
              z={3.52}
              umbrellaColor={ui === 1 ? gold : coral}
              stripeColor={trimLight}
            />
          ))}
        </group>

        {/* Tall Illuminated Monument Pylon Sign (South-West Corner) */}
        <group position={[-5.85, 0.26, 4.15]}>
          <Block y={0.22} w={0.85} h={0.42} d={0.75} c={limestone} />
          <Round y={2.45} r={0.13} h={4.6} c={slateDark} s={8} />
          <Block y={4.25} w={1.78} h={1.32} d={0.34} c={coral} />
          <Block y={4.95} w={1.82} h={0.1} d={0.38} c={gold} />
          <Block y={3.55} w={1.82} h={0.1} d={0.38} c={gold} />
          <Block y={4.36} z={0.19} w={1.32} h={0.42} d={0.05} c={gold} shadow={false} />
          <Block y={3.96} z={0.19} w={1.12} h={0.22} d={0.05} c={trimLight} shadow={false} />
          <Block y={4.36} z={-0.19} w={1.32} h={0.42} d={0.05} c={gold} shadow={false} />
        </group>

        {/* Corner Ornamental Planter Trees */}
        <PlanterTree x={6.05} z={-4.15} s={0.72} />
        <PlanterTree x={6.05} z={4.15} s={0.68} blossom />
      </>
    );
  }

  if (variant === 1) {
    // === VARIANT 1: 24/7 CONVENIENCE MARKET & SOLAR EV SUPER-HUB ===
    const emerald = '#3a7d52';
    const amber = '#e49a38';
    const red = '#c94c3e';
    return (
      <>
        {/* Base Plinth & Perimeter Landscaping */}
        <Block y={0.11} w={14.0} h={0.22} d={10.4} c="#cfc6b2" />
        <Block y={0.24} w={13.6} h={0.05} d={10.0} c={lawn} shadow={false} />
        <Block y={0.27} z={1.55} w={13.0} h={0.05} d={6.7} c={asphalt} shadow={false} />

        {/* Pedestrian Zebra Crosswalk connecting EV Canopy to 24/7 Market */}
        {[-1.2, -0.6, 0, 0.6, 1.2].map((cx) => (
          <Block key={'zc' + cx} x={cx} y={0.3} z={-0.25} w={0.32} h={0.015} d={1.1} c={trimLight} shadow={false} />
        ))}

        {/* === 24/7 TRI-STRIPE CONVENIENCE MARKET (North Half) === */}
        <group position={[0, 0.25, -2.95]}>
          {/* Storefront Concrete Sidewalk & Safety Bollards */}
          <Block y={0.06} z={2.25} w={12.8} h={0.1} d={0.95} c={stone} shadow={false} />
          {[-4.4, -2.6, -1.15, 1.15, 2.6, 4.4].map((bx) => (
            <Round key={'mb' + bx} x={bx} z={2.62} y={0.32} r={0.065} h={0.44} c={emerald} s={8} />
          ))}

          {/* Main Market Body + Dark Stone Wainscot */}
          <Block y={1.42} w={12.2} h={2.68} d={3.75} c={trimLight} />
          <Block y={0.44} w={12.32} h={0.74} d={3.86} c={stoneDark} />

          {/* Wide Illuminated 24/7 Glass Storefront + Sliding Double Doors */}
          <Block y={1.36} z={1.9} w={10.8} h={1.88} d={0.1} c={glassWall} shadow={false} />
          <Block y={1.36} z={1.95} w={10.2} h={1.58} d={0.05} c={warmGlow} shadow={false} />
          <Block y={1.24} z={1.98} w={1.8} h={1.74} d={0.07} c={slateDark} />
          <Block y={1.24} z={2.01} w={1.56} h={1.58} d={0.05} c="#a8dce0" shadow={false} />
          <Block y={1.24} z={2.03} w={0.06} h={1.6} d={0.04} c={trimLight} shadow={false} />
          {[-3.6, -1.9, 1.9, 3.6].map((mx) => (
            <Block key={'mm' + mx} x={mx} y={1.36} z={1.99} w={0.09} h={1.88} d={0.09} c={emerald} />
          ))}

          {/* Exterior Ice Cooler & Vending Alcove (West & East Flanks) */}
          <Block x={-5.3} y={0.56} z={2.06} w={1.1} h={0.82} d={0.42} c={trimLight} />
          <Block x={-5.3} y={0.72} z={2.28} w={0.95} h={0.22} d={0.04} c={cyan} shadow={false} />
          <Block x={5.3} y={0.62} z={2.06} w={0.72} h={0.96} d={0.4} c={red} />
          <Block x={5.3} y={0.76} z={2.27} w={0.54} h={0.42} d={0.04} c={warmGlow} shadow={false} />

          {/* Crisp Cantilevered Tri-Stripe Market Fascia */}
          <Block y={2.76} z={0.15} w={12.8} h={0.22} d={4.4} c={emerald} />
          <Block y={2.96} z={0.15} w={12.84} h={0.14} d={4.44} c={amber} />
          <Block y={3.12} z={0.15} w={12.8} h={0.14} d={4.4} c={red} />
          {/* Illuminated Front Market Emblem */}
          <Block y={2.98} z={2.42} w={2.5} h={0.56} d={0.14} c={emerald} />
          <Block y={2.98} z={2.51} w={2.1} h={0.28} d={0.04} c={trimLight} shadow={false} />

          {/* Detailed Flat Roof: Parapet Coping, Linear Skylights, HVAC & Solar */}
          <Block y={3.24} z={0.15} w={12.2} h={0.1} d={3.85} c="#d4d8d2" />
          {/* Raised Clerestory Lightbox Spine */}
          <Block y={3.48} w={7.2} h={0.38} d={1.65} c={limestone} />
          <Block y={3.7} w={6.7} h={0.06} d={1.22} c={glassWall} shadow={false} />
          {[-2.2, 0, 2.2].map((rx) => (
            <Block key={'mr' + rx} x={rx} y={3.73} w={0.09} h={0.06} d={1.32} c={trimLight} />
          ))}
          {/* Rooftop Mechanical HVAC Units */}
          <Block x={-4.7} y={3.5} z={-0.1} w={1.45} h={0.42} d={1.25} c="#959f9d" />
          <Block x={4.7} y={3.46} z={-0.1} w={1.25} h={0.34} d={1.1} c="#889290" />
        </group>

        {/* === SCULPTED SOLAR EV FAST-CHARGE CANOPY (South Forecourt) === */}
        <group position={[0.45, 0.26, 2.25]}>
          {/* Painted EV Charging Bay Lines */}
          {[-4.8, -2.4, 0, 2.4, 4.8].map((bx) => (
            <Block key={'evb' + bx} x={bx} y={0.05} w={0.09} h={0.015} d={3.4} c={cyan} shadow={false} />
          ))}

          {/* Architectural Winged Canopy Roof + Photovoltaic Solar Array */}
          <Block y={2.5} w={11.0} h={0.2} d={4.35} c={trimLight} />
          <Block y={2.66} w={11.15} h={0.16} d={4.5} c={emerald} />
          <Block y={2.54} w={11.2} h={0.06} d={4.55} c={cyan} shadow={false} />
          <Block y={2.36} w={10.1} h={0.06} d={3.5} c={warmGlow} shadow={false} />

          {/* Top-side Architectural Solar Panel Array & Central Skylight Spine */}
          <Block y={2.76} w={10.4} h={0.06} d={3.9} c="#d4d9d4" />
          <Block y={2.82} w={9.8} h={0.08} d={0.58} c="#a8dce0" shadow={false} />
          {[-3.4, -1.15, 1.15, 3.4].map((sx) => (
            <group key={'evsp' + sx}>
              <Block x={sx} y={2.86} z={-1.15} w={1.92} h={0.07} d={1.28} rx={0.12} c={solarBlue} />
              <Block x={sx} y={2.86} z={1.15} w={1.92} h={0.07} d={1.28} rx={-0.12} c={solarBlue} />
            </group>
          ))}

          {/* Structural Clad Columns + 3 Glowing EV Fast-Charger Islands */}
          {[-3.6, 3.6].flatMap((cx) =>
            [-1.3, 1.3].map((cz) => (
              <group key={cx + ':' + cz} position={[cx, 0, cz]}>
                <Block y={0.28} w={0.44} h={0.48} d={0.44} c={slateDark} />
                <Round y={1.42} r={0.14} h={2.02} c={trimLight} s={10} />
              </group>
            )),
          )}
          {[-3.6, 0, 3.6].map((ix, ii) => (
            <group key={'ev' + ii} position={[ix, 0.08, 0]}>
              <Block w={1.18} h={0.16} d={3.0} c={limestone} />
              <Block y={0.62} w={0.44} h={1.02} d={0.58} c={slateDark} />
              <Block y={0.78} z={0.31} w={0.32} h={0.46} d={0.05} c={cyan} shadow={false} />
              <Block y={0.78} z={-0.31} w={0.32} h={0.46} d={0.05} c={cyan} shadow={false} />
              <Block y={1.15} w={0.46} h={0.08} d={0.6} c={emerald} />
            </group>
          ))}

          {/* Two Detailed EVs Charging Under the Canopy */}
          <PlazaCar x={-1.8} y={0.04} z={0.1} color="#477783" />
          <PlazaCar x={1.8} y={0.04} z={-0.1} ry={Math.PI} color="#ece5d4" />
        </group>

        {/* Corner EV / 24-7 Illuminated Monument Pylon Sign (South-West Corner) */}
        <group position={[-5.95, 0.26, 4.15]}>
          <Block y={0.2} w={0.78} h={0.38} d={0.78} c={limestone} />
          <Round y={2.15} r={0.11} h={4.1} c={slateDark} s={8} />
          <Block y={3.85} w={1.55} h={1.45} d={0.3} c={emerald} />
          <Block y={4.62} w={1.6} h={0.1} d={0.34} c={amber} />
          <Block y={3.08} w={1.6} h={0.1} d={0.34} c={cyan} />
          <Block y={4.08} z={0.17} w={1.15} h={0.36} d={0.04} c={trimLight} shadow={false} />
          <Block y={3.58} z={0.17} w={1.15} h={0.32} d={0.04} c={cyan} shadow={false} />
        </group>

        {/* Corner Landscaping Trees */}
        <PlanterTree x={-6.05} z={-0.25} s={0.62} />
        <PlanterTree x={6.1} z={-0.25} s={0.62} blossom />
      </>
    );
  }

  if (variant === 2) {
    // === VARIANT 2: ARTISAN COFFEE ROASTERY & COURTYARD BAKERY ===
    const emerald = '#2d5747';
    const copper = '#b97349';
    const creamAwning = '#f3ead6';
    return (
      <>
        {/* Base Plinth, Warm Paving Courtyard & Perimeter Lawn */}
        <Block y={0.11} w={14.0} h={0.22} d={10.4} c="#cfc6b2" />
        <Block y={0.24} w={13.5} h={0.05} d={9.9} c={lawn} shadow={false} />
        <Block y={0.26} w={12.9} h={0.05} d={9.3} c="#dfd6c3" shadow={false} />

        {/* West Drive-Thru Lane with Stone Curb, Menu Totem & Queued Car */}
        <Block x={-4.95} y={0.285} w={2.8} h={0.04} d={9.15} c={asphalt} shadow={false} />
        <Block x={-3.48} y={0.31} w={0.16} h={0.08} d={9.15} c={stone} />
        <PlazaCar x={-4.95} y={0.3} z={-1.4} ry={0} color="#5e7c73" />
        <group position={[-6.05, 0.28, -3.2]}>
          <Block y={0.86} w={0.22} h={1.32} d={1.12} c={emerald} />
          <Block x={0.12} y={0.94} w={0.05} h={0.88} d={0.86} c={warmGlow} shadow={false} />
        </group>

        {/* === ARTISAN TIMBER & LIMESTONE ROASTERY BUILDING (North-East) === */}
        <group position={[1.45, 0.26, -1.65]}>
          {/* Main Limestone Body & Warm Brick Wainscot */}
          <Block y={1.44} w={8.9} h={2.76} d={5.15} c={limestone} />
          <Block y={0.44} w={9.0} h={0.76} d={5.25} c="#9e6248" />

          {/* Wide Floor-to-Ceiling Bakery Display Glass + Dark Mullions */}
          <Block y={1.45} z={2.6} w={7.8} h={2.02} d={0.1} c={glassWall} shadow={false} />
          <Block y={1.45} z={2.65} w={7.1} h={1.68} d={0.05} c={warmGlow} shadow={false} />
          {[-2.5, -0.85, 0.85, 2.5].map((mx) => (
            <Block key={'cm' + mx} x={mx} y={1.45} z={2.68} w={0.09} h={2.04} d={0.09} c={timberDark} />
          ))}

          {/* Projecting Front Bakery Entrance Portico & Coffee Emblem */}
          <group position={[0, 0, 2.86]}>
            <Block y={2.12} w={2.85} h={0.16} d={0.95} c={cedar} />
            <Block y={2.24} w={2.95} h={0.08} d={1.02} c={emerald} />
            {[-1.25, 1.25].map((px) => (
              <Block key={'ep' + px} x={px} y={1.08} z={0.35} w={0.12} h={2.04} d={0.12} c={timberDark} />
            ))}
            {/* Warm Gold Coffee Bean / Cup Geometric Emblem */}
            <Round y={2.56} z={0.42} r={0.34} h={0.1} rx={Math.PI / 2} c={emerald} s={14} />
            <Round y={2.56} z={0.48} r={0.2} h={0.06} rx={Math.PI / 2} c="#e8b339" s={12} />
          </group>

          {/* Vertical Cedar Timber Cladding Upper Band */}
          <Block y={2.64} w={9.15} h={0.32} d={5.4} c={cedar} />

          {/* Architectural Pitched Terracotta Kapehan Hip Roof */}
          <HipRoof y={2.8} w={8.9} d={5.1} h={1.55} c={PH.teja} eave={0.78} trim={PH.tejaDark} ridge={timberDark} soffit={PH.narra} />
          <BriseSoleil x={-2.8} y={1.55} z={2.64} w={1.8} h={1.8} d={0.14} count={6} c={cedar} />

          {/* Glass Rooftop Ridge Monitor / Clerestory Skylight */}
          <group position={[-0.4, 4.18, 0]}>
            <Block y={0.22} w={4.4} h={0.38} d={1.25} c={timberDark} />
            <Block y={0.22} z={0.64} w={3.9} h={0.24} d={0.05} c={warmGlow} shadow={false} />
            <Block y={0.22} z={-0.64} w={3.9} h={0.24} d={0.05} c={glassWall} shadow={false} />
            <Block y={0.46} w={4.65} h={0.1} d={1.45} c={emerald} />
          </group>

          {/* Signature Copper Coffee-Roaster Chimney Stack */}
          <group position={[2.85, 3.85, -1.1]}>
            <Block y={0.15} w={0.68} h={0.45} d={0.68} c="#9e6248" />
            <Round y={0.78} r={0.18} h={1.15} c={copper} s={12} />
            <Round y={1.4} r={0.28} r2={0.2} h={0.14} c={slateDark} s={12} />
          </group>

          {/* West Drive-Thru Pickup Window Canopy */}
          <Block x={-4.95} y={1.86} w={1.32} h={0.16} d={3.1} c={emerald} />
          <Block x={-4.95} y={1.76} w={1.26} h={0.06} d={3.0} c={cedar} />
        </group>

        {/* === LUSH LANDSCAPED COFFEE COURTYARD, CEDAR PERGOLA & CAFÉ SEATING (South-East) === */}
        <group position={[1.55, 0.26, 2.75]}>
          {/* Raised Cedar Terrace Deck with Stone Trim */}
          <Block y={0.08} w={8.65} h={0.14} d={3.45} c={stone} />
          <Block y={0.14} w={8.35} h={0.08} d={3.15} c={cedar} />

          {/* Architectural Cedar & Slate Pergola */}
          {[-3.4, -2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55, 3.4].map((px) => (
            <Block key={'cp' + px} x={px} y={1.92} w={0.09} h={0.1} d={2.85} c={timberDark} />
          ))}
          {[-1.25, 1.25].map((pz) => (
            <Block key={'cb' + pz} y={1.82} z={pz} w={7.6} h={0.12} d={0.14} c={slateDark} />
          ))}
          {[-3.65, 0, 3.65].flatMap((px) =>
            [-1.25, 1.25].map((pz) => (
              <group key={px + ':' + pz} position={[px, 0, pz]}>
                <Block y={0.34} w={0.28} h={0.34} d={0.28} c={limestone} />
                <Round y={1.14} r={0.075} h={1.34} c={trimLight} s={8} />
              </group>
            )),
          )}

          {/* 3 Café Tables with Chairs & Cream Umbrellas */}
          <PatioTable x={-2.35} y={0.18} z={0.05} umbrellaColor={creamAwning} stripeColor={emerald} />
          <PatioTable x={0.0} y={0.18} z={0.05} />
          <PatioTable x={2.35} y={0.18} z={0.05} umbrellaColor={creamAwning} stripeColor={copper} />

          {/* Built-in Stone Planter Benches along South Edge */}
          {[-2.2, 2.2].map((bx) => (
            <group key={'spb' + bx} position={[bx, 0.16, 1.56]}>
              <Block y={0.16} w={2.45} h={0.3} d={0.42} c={limestone} />
              <Block y={0.34} w={2.25} h={0.12} d={0.28} c="#537c48" shadow={false} />
            </group>
          ))}
        </group>

        {/* Framed Multi-Cluster Courtyard & Corner Trees */}
        <PlanterTree x={-2.95} z={3.55} s={0.72} />
        <PlanterTree x={6.05} z={3.55} s={0.76} blossom />
        <PlanterTree x={6.05} z={-3.95} s={0.68} />
      </>
    );
  }

  // === VARIANT 3: BRICK PIZZA & RAMEN HOUSE + MODERN 24/7 KONBINI COURTYARD ===
  const brick = '#b55d42';
  const cobalt = '#2c6296';
  const creamAwning = '#f5eedc';
  return (
    <>
      {/* Base Plinth & Travertine Plaza */}
      <Block y={0.11} w={14.0} h={0.22} d={10.4} c="#cfc6b2" />
      <Block y={0.24} w={13.5} h={0.05} d={9.9} c={lawn} shadow={false} />
      <Block y={0.26} w={13.0} h={0.05} d={9.4} c="#e2d9c5" shadow={false} />

      {/* Front Compact Parking Strip with Painted Bays, Wheel Stops & Detailed Cars */}
      <Block y={0.285} z={3.55} w={12.8} h={0.04} d={2.35} c={asphalt} shadow={false} />
      {[-4.8, -2.4, 0, 2.4, 4.8].map((px) => (
        <Block key={'p3l' + px} x={px} y={0.31} z={3.55} w={0.07} h={0.015} d={2.05} c={trimLight} shadow={false} />
      ))}
      {[-3.6, -1.2, 1.2, 3.6].map((px, pi) => (
        <group key={'p3' + pi} position={[px, 0.3, 3.65]} rotation={[0, Math.PI / 2, 0]}>
          {pi !== 2 && (
            <PlazaCar y={0} color={['#c4473e', '#ece5d4', '#435c67', '#537b82'][pi]} />
          )}
        </group>
      ))}
      {/* Front Pedestrian Sidewalk Bollards */}
      {[-5.2, -2.6, 0, 2.6, 5.2].map((bx) => (
        <Round key={'p3b' + bx} x={bx} z={2.3} y={0.48} r={0.06} h={0.38} c={slateDark} s={6} />
      ))}

      {/* === WEST PAVILION: WOOD-FIRED PIZZA & RAMEN HOUSE === */}
      <group position={[-3.95, 0.26, -1.25]}>
        <Block y={1.36} w={5.25} h={2.6} d={6.25} c={brick} />
        <Block y={0.34} w={5.36} h={0.56} d={6.36} c={stoneDark} />

        {/* Glowing Front & Courtyard Bistro Windows */}
        <Block y={1.22} z={3.14} w={4.35} h={1.68} d={0.1} c={glassWall} shadow={false} />
        <Block y={1.22} z={3.19} w={3.95} h={1.42} d={0.05} c={warmGlow} shadow={false} />
        <Block x={2.64} y={1.22} w={0.1} h={1.68} d={4.6} c={glassWall} shadow={false} />
        <Block x={2.69} y={1.22} w={0.05} h={1.42} d={4.2} c={warmGlow} shadow={false} />

        {/* Striped Terracotta & Cream Café Awning over Front Storefront */}
        <group position={[0, 2.08, 3.45]} rotation={[0.28, 0, 0]}>
          <Block w={4.65} h={0.1} d={0.88} c={creamAwning} />
          {[-1.75, -0.58, 0.58, 1.75].map((sx) => (
            <Block key={'as' + sx} x={sx} y={0.04} w={0.56} h={0.06} d={0.9} c="#c94c3e" />
          ))}
        </group>

        {/* Warm Hanging Capiz Lanterns along Courtyard Eaves */}
        {[-1.55, -0.55, 0.55, 1.55].map((lz) => (
          <Round key={'ln' + lz} x={2.88} z={lz} y={2.02} r={0.15} h={0.28} c={PH.capiz} s={8} />
        ))}

        {/* Wooden Restaurant Fascia Board */}
        <Block y={2.48} z={3.22} w={3.6} h={0.36} d={0.12} c={timberDark} />
        <Block y={2.48} z={3.3} w={2.8} h={0.16} d={0.04} c={warmGlow} shadow={false} />

        {/* Filipino Kusina Terracotta Hip Roof + Oven Chimney */}
        <HipRoof y={2.66} w={5.2} d={6.2} h={1.42} c={PH.teja} eave={0.62} trim={PH.tejaDark} ridge={timberDark} soffit={PH.narra} rafters={false} />
        <group position={[-1.45, 3.62, -1.45]}>
          <Block y={0.32} w={0.72} h={1.15} d={0.72} c={brick} />
          <Block y={0.92} w={0.84} h={0.12} d={0.84} c={stone} />
          <Round y={1.08} r={0.14} h={0.24} c={slateDark} s={8} />
        </group>
      </group>

      {/* === EAST PAVILION: MODERN 24/7 KONBINI STORE === */}
      <group position={[3.95, 0.26, -1.25]}>
        <Block y={1.36} w={5.25} h={2.6} d={6.25} c={trimLight} />
        <Block y={0.34} w={5.36} h={0.56} d={6.36} c={stone} />

        {/* Crisp Cobalt-Blue & Glowing Mint-Cyan Konbini Fascia Bands */}
        <Block y={2.74} w={5.55} h={0.36} d={6.55} c={cobalt} />
        <Block y={2.98} w={5.6} h={0.14} d={6.6} c={cyan} shadow={false} />
        <Block y={2.52} w={5.52} h={0.08} d={6.52} c={trimLight} />

        {/* Illuminated Konbini Front Badge */}
        <Block y={2.78} z={3.35} w={2.35} h={0.44} d={0.12} c={trimLight} />
        <Block x={-0.62} y={2.78} z={3.43} w={0.75} h={0.24} d={0.04} c={cobalt} shadow={false} />
        <Block x={0.48} y={2.78} z={3.43} w={0.92} h={0.24} d={0.04} c={cyan} shadow={false} />

        {/* Glowing Storefront Windows & Sliding Automatic Doors */}
        <Block y={1.24} z={3.14} w={4.4} h={1.74} d={0.1} c={glassWall} shadow={false} />
        <Block y={1.24} z={3.19} w={4.0} h={1.48} d={0.05} c={warmGlow} shadow={false} />
        <Block y={1.18} z={3.22} w={1.45} h={1.6} d={0.06} c={slateDark} />
        <Block y={1.18} z={3.25} w={1.24} h={1.46} d={0.04} c="#a8dce0" shadow={false} />
        <Block x={-2.64} y={1.24} z={0.45} w={0.1} h={1.74} d={3.4} c={glassWall} shadow={false} />
        <Block x={-2.69} y={1.24} z={0.45} w={0.05} h={1.48} d={3.0} c={warmGlow} shadow={false} />

        {/* Classic Japanese Beverage Vending Machines (Courtyard Wall) */}
        <group position={[-2.78, 0.56, -2.05]}>
          <Block w={0.34} h={0.96} d={0.62} c="#c94c3e" />
          <Block x={-0.18} y={0.12} w={0.04} h={0.44} d={0.48} c={warmGlow} shadow={false} />
        </group>
        <group position={[-2.78, 0.56, -1.3]}>
          <Block w={0.34} h={0.96} d={0.62} c={cobalt} />
          <Block x={-0.18} y={0.12} w={0.04} h={0.44} d={0.48} c={cyan} shadow={false} />
        </group>

        {/* Detailed Flat Roof: Parapet, Raised Lightbox, HVAC & Solar Panels */}
        <Block y={3.1} w={5.05} h={0.08} d={6.05} c="#d4d8d2" />
        <Block y={3.3} z={0.6} w={3.4} h={0.34} d={2.8} c={limestone} />
        <Block y={3.5} z={0.6} w={2.95} h={0.06} d={2.35} c={slateRoof} />
        <Block x={-0.85} y={3.3} z={-1.75} w={1.25} h={0.36} d={1.15} c="#929c9a" />
        <Block x={0.95} y={3.26} z={-1.75} w={1.45} h={0.07} d={1.25} rx={0.16} c={solarBlue} />
      </group>

      {/* === CENTRAL SAKURA DINING COURTYARD === */}
      <group position={[0, 0.26, -1.2]}>
        {/* Cedar Boardwalk & Stepping Stones */}
        <Block y={0.08} w={2.55} h={0.12} d={6.1} c={cedar} />
        {[-2.2, -0.2, 1.8].map((sz) => (
          <Block key={'ss' + sz} y={0.15} z={sz} w={1.15} h={0.03} d={0.65} c={stone} shadow={false} />
        ))}

        {/* Lush Multi-Cluster Cherry Blossom (Sakura) Tree in Raised Planter */}
        <PlanterTree x={0} y={0.12} z={-1.65} s={0.95} blossom />

        {/* Traditional Stone Garden Lantern (Toro) */}
        <group position={[0, 0.14, -0.15]}>
          <Block y={0.22} w={0.26} h={0.42} d={0.26} c={stone} />
          <Block y={0.5} w={0.22} h={0.18} d={0.22} c={warmGlow} shadow={false} />
          <Round y={0.66} r={0.06} r2={0.28} h={0.16} c={stoneDark} s={4} />
        </group>

        {/* Two Courtyard Dining Tables with Benches */}
        {[0.85, 2.15].map((tz, ti) => (
          <group key={'ctb' + ti} position={[0, 0.14, tz]}>
            <Block y={0.32} w={1.28} h={0.08} d={0.62} c={trimLight} />
            <Block y={0.16} w={0.96} h={0.28} d={0.1} c={slateDark} />
            <Block y={0.2} z={-0.46} w={1.15} h={0.07} d={0.22} c={cedar} />
            <Block y={0.2} z={0.46} w={1.15} h={0.07} d={0.22} c={cedar} />
          </group>
        ))}

        {/* Overhead Festoon String-Light Crossbeams linking both Pavilions */}
        {[-1.6, 0.2, 1.9].map((fz) => (
          <group key={'fl' + fz} position={[0, 2.48, fz]}>
            <Block w={2.65} h={0.04} d={0.04} c={slateDark} />
            {[-0.85, 0, 0.85].map((bx) => (
              <Round key={bx} x={bx} y={-0.08} r={0.07} h={0.1} c={warmGlow} s={6} />
            ))}
          </group>
        ))}
      </group>
    </>
  );
}
