import { Block, Round } from './architecture';
import { StaticGeometry } from './static-geometry';

const pearl = '#f7f4ec';
const concrete = '#dfd8c7';
const asphalt = '#4f5a60';
const slate = '#2d4452';
const bronze = '#c89b5d';
const goldLine = '#d9be7a';
const cableWhite = '#f2eee4';

const BRIDGE_X = 46.5;
const DECK_Y = 6.8;
const RAMP_START_Z = 32.5;
const PYLON_1_Z = 54.0;
const PYLON_2_Z = 90.0;
const BRIDGE_END_Z = 116.0;

/** Exact 3D strut between two points A and B (used for taut stay cables). */
function StayCable({ a, b }: { a: [number, number, number]; b: [number, number, number] }) {
  const vx = b[0] - a[0];
  const vy = b[1] - a[1];
  const vz = b[2] - a[2];
  const len = Math.hypot(vx, vy, vz);
  const horiz = Math.hypot(vx, vz);
  const yaw = Math.atan2(vx, vz);
  const tilt = Math.atan2(horiz, vy);
  return (
    <group position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[0, yaw, 0]}>
      <Block w={0.075} h={len} d={0.075} rx={tilt} c={cableWhite} shadow={false} />
    </group>
  );
}

/** Monumental white diamond/A-frame cable-stayed bridge pylon with stay cable fan arrays. */
function BridgePylon({ z, spanNorth = true, spanSouth = true }: { z: number; spanNorth?: boolean; spanSouth?: boolean }) {
  const cableOffsets = [3.6, 6.4, 9.2, 12.0, 14.8, 17.4];
  return (
    <group position={[0, 0, z]}>
      {/* Marine concrete caisson pile cap & protective fender */}
      <Block y={-0.1} w={9.4} h={1.15} d={3.2} c="#c4bba6" />
      <Block y={0.52} w={8.9} h={0.18} d={2.85} c={concrete} />

      {/* Lower twin piers rising from caisson to bridge deck */}
      {[-3.45, 3.45].map((px) => (
        <Block key={'lp' + px} x={px} y={3.65} w={0.95} h={6.3} d={1.45} c={pearl} />
      ))}
      {/* Under-deck structural box cross-beam */}
      <Block y={6.25} w={7.6} h={0.68} d={1.35} c={concrete} />

      {/* Upper sculpted inward-leaning diamond tower legs (y = 6.8 to y = 18.8) */}
      {[-1, 1].map((side) => (
        <group key={'ul' + side}>
          <Block
            x={side * 2.15}
            y={12.8}
            w={0.82}
            h={12.3}
            d={1.25}
            rz={side * 0.215}
            c={pearl}
          />
          {/* Subtle bronze vertical accent strip */}
          <Block
            x={side * 2.15}
            y={12.8}
            z={0.64}
            w={0.14}
            h={11.8}
            d={0.06}
            rz={side * 0.215}
            c={bronze}
            shadow={false}
          />
        </group>
      ))}

      {/* Upper horizontal architectural portal cross-beams & champagne-gold crown */}
      <Block y={14.6} w={3.8} h={0.55} d={1.1} c={pearl} />
      <Block y={18.85} w={2.45} h={0.65} d={1.35} c={pearl} />
      <Block y={19.24} w={2.6} h={0.18} d={1.48} c={bronze} />
      <Round y={19.65} r={0.08} h={0.72} c={slate} s={6} />

      {/* Sweeping Fan Arrays of Taut White Stay Cables */}
      {[-1, 1].map((side) =>
        cableOffsets.map((dist, idx) => {
          const anchorY = 18.3 - idx * 0.72;
          const anchorX = side * (0.95 + idx * 0.16);
          const deckX = side * 3.1;
          // North-side cables attach to ramp on Pylon 1, or horizontal deck on Pylon 2
          const northY =
            z === PYLON_1_Z
              ? Math.max(1.2, DECK_Y - (dist / (PYLON_1_Z - RAMP_START_Z)) * (DECK_Y - 0.08))
              : DECK_Y;
          return (
            <group key={side + ':' + idx}>
              {spanNorth && <StayCable a={[anchorX, anchorY, 0]} b={[deckX, northY, -dist]} />}
              {spanSouth && <StayCable a={[anchorX, anchorY, 0]} b={[deckX, DECK_Y, dist]} />}
            </group>
          );
        }),
      )}
    </group>
  );
}

/**
 * Celeres Bay Bridge (x = 46.5, z = 31.5..116.0):
 * Monumental twin-pylon cable-stayed bay bridge soaring at y = 6.8 over the shipping channel
 * so luxury cruise ships and superyachts sail cleanly underneath the central span.
 */
export function BayBridge({ night = false }: { night?: boolean }) {
  const rampDz = PYLON_1_Z - RAMP_START_Z;
  const rampDy = DECK_Y - 0.08;
  const rampLen = Math.hypot(rampDz, rampDy);
  const rampRx = -Math.atan2(rampDy, rampDz);
  const rampMidZ = (RAMP_START_Z + PYLON_1_Z) / 2;
  const rampMidY = (0.08 + DECK_Y) / 2;

  const mainLen = BRIDGE_END_Z - PYLON_1_Z;
  const mainMidZ = (PYLON_1_Z + BRIDGE_END_Z) / 2;

  const lampZs = [38, 45.5, 53, 61, 69, 77, 85, 93, 101, 109];

  return (
    <group position={[BRIDGE_X, 0, 0]}>
      <StaticGeometry>
        {/* === HARBOR BLVD APPROACH APRON & GATEWAY PYLONS (z = 31.5..33.5) === */}
        <Block y={0.055} z={32.4} w={6.6} h={0.06} d={2.4} c={asphalt} shadow={false} />
        {[-3.0, 3.0].map((sx) => (
          <group key={'gw' + sx}>
            <Block x={sx} y={0.09} z={32.4} w={0.95} h={0.1} d={2.4} c={concrete} />
            <Block x={sx} y={1.15} z={33.2} w={0.62} h={2.15} d={0.62} c={pearl} />
            <Block x={sx} y={2.28} z={33.2} w={0.72} h={0.14} d={0.72} c={bronze} />
          </group>
        ))}

        {/* === RISING APPROACH RAMP (z = 32.5 -> 54.0, y = 0.08 -> 6.8) === */}
        <group position={[0, rampMidY, rampMidZ]} rotation={[rampRx, 0, 0]}>
          {/* Structural concrete box girder */}
          <Block y={-0.28} w={5.6} h={0.42} d={rampLen} c={concrete} />
          {/* Asphalt dual-lane roadway */}
          <Block y={0} w={4.8} h={0.14} d={rampLen} c={asphalt} />
          {/* Double-gold center divider & white edge stripes */}
          <Block y={0.085} w={0.14} h={0.02} d={rampLen - 0.8} c={goldLine} shadow={false} />
          {[-2.15, 2.15].map((ex) => (
            <Block key={'re' + ex} x={ex} y={0.085} w={0.08} h={0.02} d={rampLen - 0.6} c={pearl} shadow={false} />
          ))}
          {/* Raised pedestrian skywalks & steel-and-bronze guardrails */}
          {[-2.85, 2.85].map((wx) => (
            <group key={'rw' + wx}>
              <Block x={wx} y={0.08} w={0.95} h={0.2} d={rampLen} c={concrete} />
              <Block x={wx + (wx > 0 ? 0.42 : -0.42)} y={0.44} w={0.08} h={0.54} d={rampLen} c={pearl} />
              <Block x={wx + (wx > 0 ? 0.42 : -0.42)} y={0.73} w={0.11} h={0.07} d={rampLen} c={bronze} />
            </group>
          ))}
        </group>

        {/* Supporting Twin Concrete Piers along the Approach Ramp */}
        {[39.8, 46.8].map((pz) => {
          const deckH = 0.08 + ((pz - RAMP_START_Z) / rampDz) * rampDy;
          return (
            <group key={'ap' + pz} position={[0, 0, pz]}>
              <Block y={-0.25} w={6.2} h={0.6} d={1.6} c="#c4bba6" />
              {[-2.2, 2.2].map((px) => (
                <Block key={px} x={px} y={deckH / 2 - 0.2} w={0.68} h={deckH} d={0.95} c={pearl} />
              ))}
              <Block y={deckH - 0.45} w={5.6} h={0.42} d={1.0} c={concrete} />
            </group>
          );
        })}

        {/* === ELEVATED MAIN CABLE-STAYED DECK (z = 54.0 -> 116.0, y = 6.8) === */}
        <group position={[0, DECK_Y, mainMidZ]}>
          {/* Aerodynamic tapered steel-and-concrete box girder */}
          <Block y={-0.3} w={5.8} h={0.48} d={mainLen} c={concrete} />
          <Block y={0} w={4.8} h={0.14} d={mainLen} c={asphalt} />
          {/* Dashed center markings & white lane edges */}
          <Block y={0.085} w={0.14} h={0.02} d={mainLen} c={goldLine} shadow={false} />
          {[-2.15, 2.15].map((ex) => (
            <Block key={'me' + ex} x={ex} y={0.085} w={0.08} h={0.02} d={mainLen} c={pearl} shadow={false} />
          ))}
          {/* Raised pedestrian skywalks & bronze-topped guardrails */}
          {[-2.85, 2.85].map((wx) => (
            <group key={'mw' + wx}>
              <Block x={wx} y={0.08} w={0.95} h={0.2} d={mainLen} c={concrete} />
              <Block x={wx + (wx > 0 ? 0.42 : -0.42)} y={0.44} w={0.08} h={0.54} d={mainLen} c={pearl} />
              <Block x={wx + (wx > 0 ? 0.42 : -0.42)} y={0.73} w={0.11} h={0.07} d={mainLen} c={bronze} />
            </group>
          ))}
        </group>

        {/* Southern Support Pier beyond Pylon 2 */}
        <group position={[0, 0, 108]}>
          <Block y={-0.25} w={6.6} h={0.75} d={1.8} c="#c4bba6" />
          {[-2.35, 2.35].map((px) => (
            <Block key={px} x={px} y={DECK_Y / 2 - 0.15} w={0.76} h={DECK_Y} d={1.05} c={pearl} />
          ))}
          <Block y={DECK_Y - 0.5} w={6.0} h={0.46} d={1.15} c={concrete} />
        </group>

        {/* === TWO MONUMENTAL WHITE DIAMOND CABLE-STAYED PYLONS === */}
        <BridgePylon z={PYLON_1_Z} />
        <BridgePylon z={PYLON_2_Z} />

        {/* === BRIDGE DECK STREETLAMPS === */}
        {lampZs.map((lz) => {
          const ly = lz < PYLON_1_Z ? 0.08 + ((lz - RAMP_START_Z) / rampDz) * rampDy : DECK_Y;
          return (
            <group key={'bl' + lz} position={[0, ly + 0.16, lz]}>
              {[-2.95, 2.95].map((lx) => (
                <group key={lx} position={[lx, 0, 0]}>
                  <Round y={0.92} r={0.045} h={1.82} c={slate} s={6} />
                  <Block x={lx > 0 ? -0.24 : 0.24} y={1.8} w={0.52} h={0.06} d={0.08} c={slate} />
                  <Block x={lx > 0 ? -0.42 : 0.42} y={1.76} w={0.22} h={0.06} d={0.14} c="#ffefc2" shadow={false} />
                </group>
              ))}
            </group>
          );
        })}
      </StaticGeometry>

      {/* Nighttime Aviation Warning Beacons & Deck Glow */}
      {night && (
        <>
          {[PYLON_1_Z, PYLON_2_Z].map((pz) => (
            <mesh key={'av' + pz} position={[0, 20.05, pz]}>
              <sphereGeometry args={[0.26, 8, 8]} />
              <meshBasicMaterial color="#ff453a" />
            </mesh>
          ))}
          {lampZs.map((lz) => {
            const ly = lz < PYLON_1_Z ? 0.08 + ((lz - RAMP_START_Z) / rampDz) * rampDy : DECK_Y;
            return [-2.52, 2.52].map((lx) => (
              <mesh key={lz + ':' + lx} position={[lx, ly + 1.9, lz]}>
                <sphereGeometry args={[0.14, 6, 6]} />
                <meshBasicMaterial color="#ffdf9e" />
              </mesh>
            ));
          })}
        </>
      )}
    </group>
  );
}
