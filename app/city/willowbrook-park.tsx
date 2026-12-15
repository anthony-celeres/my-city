import { Block, Gable, Round, material } from './architecture';

const stone = '#d8d0be';
const stoneLight = '#e7e0cf';
const stoneDark = '#b8afa0';
const warmWhite = '#faf6ec';
const lawn = '#749a58';
const hedge = '#4c7542';
const cedar = '#8d6546';
const timberDark = '#5c4331';
const slate = '#2f424b';
const waterDeep = '#2e8ea6';
const waterLight = '#5ac4d4';
const glass = '#5b929c';
const warmGlow = '#f7d894';

/** Multi-cluster organic park tree (lush green, golden autumn, or cherry blossom). */
function ParkTree({
  x,
  z,
  s = 0.84,
  tone = 'green',
}: {
  x: number;
  z: number;
  s?: number;
  tone?: 'green' | 'blossom' | 'gold';
}) {
  const main =
    tone === 'blossom' ? '#df99aa' : tone === 'gold' ? '#d8a652' : '#558549';
  const alt =
    tone === 'blossom' ? '#eeb8c6' : tone === 'gold' ? '#e7be6e' : '#6b9a58';
  return (
    <group position={[x, 0.25, z]}>
      <Round y={0.03} r={0.28 * s} h={0.05} c={stoneDark} s={10} />
      <Round y={0.4 * s} r={0.055 * s} r2={0.085 * s} h={0.76 * s} c="#6d533e" s={6} />
      <mesh position={[0, 0.96 * s, 0]} material={material(main)} castShadow>
        <icosahedronGeometry args={[0.44 * s, 1]} />
      </mesh>
      <mesh position={[0.22 * s, 0.84 * s, 0.15 * s]} material={material(alt)} castShadow>
        <icosahedronGeometry args={[0.29 * s, 1]} />
      </mesh>
      <mesh position={[-0.2 * s, 0.86 * s, -0.14 * s]} material={material(alt)} castShadow>
        <icosahedronGeometry args={[0.26 * s, 1]} />
      </mesh>
    </group>
  );
}

/** Wrought-iron park lamp with warm lantern globe. */
function ParkLamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.27, z]}>
      <Round y={0.08} r={0.085} h={0.16} c={slate} s={8} />
      <Round y={0.66} r={0.032} h={1.12} c={slate} s={6} />
      <Round y={1.3} r={0.095} h={0.17} c={warmGlow} s={8} />
      <Round y={1.42} r={0.03} r2={0.125} h={0.08} c={slate} s={8} />
    </group>
  );
}

/** Wooden park bench with iron armrests. */
function ParkBench({ x, z, ry = 0 }: { x: number; z: number; ry?: number }) {
  return (
    <group position={[x, 0.28, z]} rotation={[0, ry, 0]}>
      <Block y={0.14} w={1.1} h={0.08} d={0.36} c={cedar} />
      <Block y={0.27} z={-0.14} w={1.1} h={0.17} d={0.07} c={cedar} />
      <Block x={-0.44} y={0.08} w={0.07} h={0.18} d={0.32} c={slate} />
      <Block x={0.44} y={0.08} w={0.07} h={0.18} d={0.32} c={slate} />
    </group>
  );
}

/** Stone-edged botanical flowerbed with colorful blooms. */
function FlowerPlot({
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
  const count = Math.max(3, Math.round(Math.max(w, d) * 2.2));
  const horizontal = w >= d;
  return (
    <group position={[x, 0.26, z]}>
      <Block y={0.06} w={w} h={0.12} d={d} c={stone} shadow={false} />
      <Block y={0.13} w={w - 0.14} h={0.08} d={d - 0.14} c={hedge} shadow={false} />
      {Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1) - 0.5;
        const bx = horizontal ? t * (w - 0.34) : ((i % 2) - 0.5) * (w - 0.3) * 0.4;
        const bz = horizontal ? ((i % 2) - 0.5) * (d - 0.3) * 0.4 : t * (d - 0.34);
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

/**
 * Willowbrook Park (11.4w × 21.2d, centered at [-92.5, -50.96]):
 * Upper-half botanical neighborhood park directly north of the expanded Westside Academy:
 *  - North Cherry Blossom Entry & Botanical Pergola
 *  - Central Willow Koi Pond with Arched Cedar Footbridge & Lily Pads
 *  - South Glass Botanical Conservatory Pavilion & Radial Flower Gardens
 */
export function WillowbrookPark() {
  return (
    <>
      {/* === MANICURED PARK PLINTH & TURF BASE (11.4 × 21.2) === */}
      <Block y={0.11} w={11.4} h={0.22} d={21.2} c="#cfc7b4" />
      <Block y={0.24} w={11.0} h={0.05} d={20.8} c={lawn} shadow={false} />

      {/* Low Clipped Perimeter Hedges with Open Entryways */}
      {[-10.1, 10.1].map((hz) => (
        <group key={'nh' + hz}>
          <Block x={-3.55} y={0.38} z={hz} w={3.45} h={0.28} d={0.26} c={hedge} />
          <Block x={3.55} y={0.38} z={hz} w={3.45} h={0.28} d={0.26} c={hedge} />
        </group>
      ))}
      {[-5.25, 5.25].map((hx) => (
        <group key={'sh' + hx}>
          <Block x={hx} y={0.38} z={-5.4} w={0.26} h={0.28} d={7.8} c={hedge} />
          <Block x={hx} y={0.38} z={5.4} w={0.26} h={0.28} d={7.8} c={hedge} />
        </group>
      ))}

      {/* === STONE PROMENADE & CROSS PATHS === */}
      <Block y={0.275} w={1.85} h={0.05} d={20.6} c={stoneLight} shadow={false} />
      <Block y={0.275} z={0} w={10.8} h={0.05} d={1.55} c={stoneLight} shadow={false} />

      {/* ================================================================= */}
      {/* NORTH ZONE: CHERRY BLOSSOM ENTRY & BOTANICAL PERGOLA (z = -6.8)   */}
      {/* ================================================================= */}
      <group position={[0, 0.28, -6.8]}>
        <Round y={0.03} r={2.35} h={0.06} c={stone} s={22} />
        <Round y={0.06} r={2.0} h={0.04} c={stoneLight} s={22} />
        {[-1.15, -0.58, 0, 0.58, 1.15].map((pz) => (
          <Block key={'np' + pz} y={1.78} z={pz} w={3.2} h={0.1} d={0.12} c={cedar} />
        ))}
        {[-1.38, 1.38].flatMap((px) =>
          [-1.05, 1.05].map((pz) => (
            <group key={px + ':' + pz} position={[px, 0, pz]}>
              <Block y={0.26} w={0.32} h={0.42} d={0.32} c={stone} />
              <Round y={1.1} r={0.075} h={1.34} c={warmWhite} s={8} />
            </group>
          )),
        )}
        <Block y={1.88} w={2.85} h={0.12} d={2.0} c="#5e8f4e" />
      </group>

      <FlowerPlot x={-3.55} z={-6.8} w={1.6} d={2.5} />
      <FlowerPlot x={3.55} z={-6.8} w={1.6} d={2.5} palette={['#9d8ec4', '#e8b95b', '#df8a9a']} />

      {/* ================================================================= */}
      {/* CENTER ZONE: WILLOW KOI POND & ARCHED CEDAR FOOTBRIDGE (z = 0)    */}
      {/* ================================================================= */}
      <group position={[0, 0.26, 0]}>
        <Round x={0} z={-1.15} y={0.05} r={3.1} h={0.12} c={stone} s={24} />
        <Round x={0} z={1.15} y={0.05} r={3.1} h={0.12} c={stone} s={24} />
        <Round x={0} z={-1.15} y={0.11} r={2.75} h={0.06} c={waterDeep} s={24} />
        <Round x={0} z={1.15} y={0.11} r={2.75} h={0.06} c={waterDeep} s={24} />
        <Round x={0} z={-1.15} y={0.145} r={2.48} h={0.02} c={waterLight} s={24} />
        <Round x={0} z={1.15} y={0.145} r={2.48} h={0.02} c={waterLight} s={24} />

        {[
          [-1.2, -1.95],
          [1.35, -1.55],
          [-1.1, 1.85],
          [1.25, 1.65],
        ].map(([lx, lz], i) => (
          <group key={'lp' + i} position={[lx, 0.165, lz]}>
            <Round r={0.26} h={0.02} c="#568c48" s={10} />
            {i % 2 === 0 && <Round y={0.05} r={0.09} h={0.07} c="#ebb5c2" s={6} />}
          </group>
        ))}

        {/* Arched Cedar & White-Rail Footbridge */}
        <group position={[0, 0.16, 0]}>
          <Block y={0.18} w={7.0} h={0.12} d={1.55} c={cedar} />
          <Block y={0.28} w={4.0} h={0.14} d={1.52} c={cedar} />
          {[-0.72, 0.72].map((rz) => (
            <group key={'br' + rz}>
              <Block y={0.6} z={rz} w={6.6} h={0.08} d={0.08} c={warmWhite} />
              <Block y={0.42} z={rz} w={6.6} h={0.05} d={0.05} c={timberDark} />
              {[-3.1, -1.55, 0, 1.55, 3.1].map((px) => (
                <Block key={px} x={px} y={0.44} z={rz} w={0.09} h={0.44} d={0.09} c={warmWhite} />
              ))}
            </group>
          ))}
        </group>
      </group>

      {/* ================================================================= */}
      {/* SOUTH ZONE: GLASS BOTANICAL CONSERVATORY & GARDENS (z = +6.5)     */}
      {/* ================================================================= */}
      <group position={[0, 0.28, 6.5]}>
        <Round y={0.03} r={2.85} h={0.06} c={stone} s={24} />
        <Round y={0.06} r={2.5} h={0.04} c={stoneLight} s={24} />

        <group position={[0, 0.08, 0]}>
          <Block y={0.16} w={3.8} h={0.3} d={2.8} c={stone} />
          <Block y={1.04} w={3.5} h={1.5} d={2.5} c={glass} shadow={false} />
          <Block y={1.04} w={3.15} h={1.22} d={2.15} c={warmGlow} shadow={false} />
          {[-1.7, -0.85, 0, 0.85, 1.7].map((mx) => (
            <group key={'cm' + mx}>
              <Block x={mx} y={1.04} z={1.26} w={0.09} h={1.52} d={0.09} c={warmWhite} />
              <Block x={mx} y={1.04} z={-1.26} w={0.09} h={1.52} d={0.09} c={warmWhite} />
            </group>
          ))}
          <Block y={1.84} w={3.72} h={0.12} d={2.72} c={warmWhite} />
          <group rotation={[0, Math.PI / 2, 0]}>
            <Gable y={1.9} w={2.68} d={3.68} h={0.94} c="#6da8b2" ends={warmWhite} />
          </group>
          <Block y={2.9} w={0.98} h={0.24} d={0.82} c={warmWhite} />
          <Round y={3.12} r={0.05} r2={0.42} h={0.3} c="#42616e" s={8} />
        </group>
      </group>

      <FlowerPlot x={-3.65} z={6.5} w={1.45} d={2.4} palette={['#e8b95b', '#df8a9a', '#9d8ec4']} />
      <FlowerPlot x={3.65} z={6.5} w={1.45} d={2.4} />

      {/* North & South Entry Stone Piers */}
      {[-9.95, 9.95].map((gz) =>
        [-1.35, 1.35].map((gx) => (
          <group key={gz + ':' + gx} position={[gx, 0.28, gz]}>
            <Block y={0.5} w={0.52} h={0.96} d={0.52} c={stone} />
            <Block y={1.02} w={0.62} h={0.1} d={0.62} c={warmWhite} />
            <Round y={1.18} r={0.13} h={0.2} c={warmGlow} s={8} />
          </group>
        )),
      )}

      {/* Benches & Park Lamps */}
      <ParkBench x={-3.9} z={-3.6} ry={Math.PI / 2} />
      <ParkBench x={3.9} z={3.6} ry={-Math.PI / 2} />
      {[
        [-1.4, -8.8],
        [1.4, -4.4],
        [-3.7, -1.4],
        [3.7, 1.4],
        [-1.4, 4.2],
        [1.4, 8.8],
      ].map(([lx, lz], i) => (
        <ParkLamp key={'pl' + i} x={lx} z={lz} />
      ))}

      {/* Multi-Tone Park Trees */}
      {[
        [-4.1, -9.0, 0.86, 'blossom'],
        [4.1, -9.0, 0.86, 'blossom'],
        [-4.15, -2.5, 0.9, 'green'],
        [4.15, -2.5, 0.86, 'gold'],
        [-4.15, 2.5, 0.86, 'gold'],
        [4.15, 2.5, 0.9, 'green'],
        [-4.1, 9.0, 0.88, 'green'],
        [4.1, 9.0, 0.88, 'blossom'],
      ].map(([tx, tz, ts, tone], i) => (
        <ParkTree
          key={'wpt' + i}
          x={tx as number}
          z={tz as number}
          s={ts as number}
          tone={tone as 'green' | 'blossom' | 'gold'}
        />
      ))}
    </>
  );
}
