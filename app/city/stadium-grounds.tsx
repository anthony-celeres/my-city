import { Block, PH, Round, material } from './architecture';

const limestone = PH.limestone;
const paving = PH.plinth;
const stone = PH.coral;
const navy = PH.roofDark;
const maize = PH.gold;
const brick = PH.teja;
const slate = PH.kamagong;
const asphalt = '#556065';
const lawn = PH.lawn;
const warmGlow = PH.capiz;

function PlazaTree({ x, z, s = 0.82 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0.14, z]}>
      <Round y={0.44 * s} r={0.08 * s} h={0.82 * s} c="#6d533e" s={6} />
      <mesh position={[0, 1.06 * s, 0]} material={material('#5d8a50')} castShadow>
        <icosahedronGeometry args={[0.48 * s, 1]} />
      </mesh>
    </group>
  );
}

function FloodlightTower({ x, z }: { x: number; z: number }) {
  // Aim inward toward centerfield (0, 0)
  const yaw = Math.atan2(-x, -z);
  return (
    <group position={[x, 0.14, z]} rotation={[0, yaw, 0]}>
      {/* Concrete pedestal base */}
      <Round y={0.28} r={0.55} h={0.56} c={stone} s={8} />
      {/* Tall tapered steel floodlight mast */}
      <Round y={4.4} r={0.14} r2={0.26} h={8.2} c={slate} s={8} />
      {/* Structural horizontal bracing rings */}
      {[2.6, 5.2, 7.6].map((by) => (
        <Round key={by} y={by} r={0.3} h={0.12} c="#64757c" s={8} />
      ))}
      {/* Angled LED Stadium Floodlight Bank */}
      <group position={[0, 8.55, 0.25]} rotation={[0.36, 0, 0]}>
        <Block w={2.15} h={1.08} d={0.22} c={navy} />
        <Block y={0.02} z={0.13} w={1.92} h={0.84} d={0.06} c={warmGlow} shadow={false} />
        {/* Crisp horizontal divider bars across the lamp bank */}
        <Block y={0.02} z={0.16} w={1.94} h={0.06} d={0.04} c={slate} shadow={false} />
      </group>
    </group>
  );
}

function TicketPavilion({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.16, z]}>
      <Block y={0.78} w={2.2} h={1.45} d={3.2} c={limestone} />
      <Block y={0.78} w={2.28} h={0.95} d={2.55} c="#457582" shadow={false} />
      <Block y={0.78} x={x < 0 ? -1.16 : 1.16} w={0.06} h={0.78} d={2.15} c={PH.capiz} shadow={false} />
      <Block y={1.58} w={2.65} h={0.18} d={3.65} c={navy} />
      <Block y={1.71} w={2.55} h={0.08} d={3.55} c={maize} />
    </group>
  );
}

function CornerParkingLot({ x, z, colors }: { x: number; z: number; colors: [string, string] }) {
  return (
    <group position={[x, 0.14, z]}>
      <Block y={0.03} w={5.8} h={0.06} d={4.4} c={asphalt} shadow={false} />
      {[-1.7, 0, 1.7].map((px) => (
        <Block key={px} x={px} y={0.065} z={0} w={0.07} h={0.015} d={3.5} c="#f0ece0" shadow={false} />
      ))}
      {[-0.85, 0.85].map((cx, i) => (
        <group key={i} position={[cx, 0.08, i === 0 ? -0.35 : 0.35]}>
          <Block y={0.2} w={0.72} h={0.28} d={1.42} c={colors[i]} />
          <Block y={0.41} z={-0.06} w={0.6} h={0.28} d={0.74} c="#395863" />
        </group>
      ))}
    </group>
  );
}

/**
 * Championship Stadium Grounds & Surroundings (local 43.6 × 27.6, mounted inside Stadium):
 * Note: Stadium is mounted at angle = Math.PI / 2, so local -X = World South (North Pkwy),
 * local +X = World North, local -Z = World West, local +Z = World East (Airport side).
 */
export function StadiumSurroundings() {
  return (
    <>
      {/* === UNIFIED STADIUM COMPLEX PLINTH & LANDSCAPED GROUNDS (59.0 × 27.6, extending north beyond screen limit) === */}
      <Block x={7.7} y={0.05} w={59.0} h={0.1} d={27.6} c={stone} shadow={false} />
      <Block x={7.7} y={0.11} w={58.3} h={0.04} d={26.9} c={lawn} shadow={false} />

      {/* Broad Radial Sandstone Concourse Promenades leading to all 4 Stadium Gates & extending North */}
      <Block x={7.7} y={0.14} w={58.2} h={0.05} d={8.8} c={paving} shadow={false} />
      <Block y={0.14} w={11.0} h={0.05} d={26.8} c={paving} shadow={false} />
      {/* Inner Travertine Perimeter Ring hugging the Stadium Oval */}
      <group scale={[1.48, 1, 1]}>
        <Round y={0.145} r={12.4} h={0.05} c={limestone} s={44} />
      </group>
      {/* Crisp decorative accent stripes along the Main South & North Fan Promenades */}
      <Block x={-19.4} y={0.175} w={4.4} h={0.02} d={13.4} c={limestone} shadow={false} />
      <Block x={19.4} y={0.175} w={4.4} h={0.02} d={13.4} c={limestone} shadow={false} />

      {/* === 4 TOWERING CORNER STADIUM FLOODLIGHT MASTS === */}
      {[
        [-14.2, -11.2],
        [-14.2, 11.2],
        [14.2, -11.2],
        [14.2, 11.2],
      ].map(([fx, fz], i) => (
        <FloodlightTower key={'fl' + i} x={fx} z={fz} />
      ))}

      {/* === SOUTH MAIN FAN ESPLANADE (local -X, facing North Pkwy) === */}
      {/* Central Monumental Trophy Fountain Plaza */}
      <group position={[-19.5, 0.16, 0]}>
        <Round y={0.14} r={1.85} h={0.26} c={limestone} s={24} />
        <Round y={0.28} r={1.55} h={0.06} c="#45bfd4" s={24} />
        <Round y={0.54} r={0.34} r2={0.5} h={0.48} c={navy} s={12} />
        <Round y={0.92} r={0.24} h={0.34} c={maize} s={12} />
      </group>
      {/* Flanking Team Store & Box Office Pavilions */}
      <TicketPavilion x={-19.5} z={-5.3} />
      <TicketPavilion x={-19.5} z={5.3} />
      {/* Ceremonial Flagpoles flying Navy & Gold Stadium Banners */}
      {[-8.4, -2.5, 2.5, 8.4].map((fz, i) => (
        <group key={'fp' + i} position={[-21.1, 0.15, fz]}>
          <Round y={1.75} r={0.045} h={3.4} c="#d4d8da" s={6} />
          <Block y={3.12} z={0.35} w={0.04} h={0.48} d={0.66} c={i % 2 === 0 ? navy : maize} />
        </group>
      ))}

      {/* === NORTH GATE FAN PLAZA (local +X, facing z = -116) === */}
      <TicketPavilion x={19.5} z={-5.2} />
      <TicketPavilion x={19.5} z={5.2} />
      {/* Central Landscaped Welcome Planter Island */}
      <group position={[19.5, 0.16, 0]}>
        <Block y={0.14} w={2.2} h={0.24} d={4.6} c={limestone} />
        <Block y={0.28} w={1.85} h={0.06} d={4.2} c={lawn} shadow={false} />
        <Block y={0.32} w={0.55} h={0.18} d={2.6} c={brick} />
      </group>

      {/* === 4 CORNER VIP / TAILGATE PARKING BAYS + NORTH EXTENDED LOT BAYS === */}
      <CornerParkingLot x={-18.1} z={-10.9} colors={['#d9cba9', '#5a828f']} />
      <CornerParkingLot x={-18.1} z={10.9} colors={['#c66b53', '#84a9ac']} />
      <CornerParkingLot x={18.1} z={-10.9} colors={['#e1b96a', '#6596a1']} />
      <CornerParkingLot x={18.1} z={10.9} colors={['#b9b6a4', '#aa6d5a']} />
      <CornerParkingLot x={25.4} z={-10.9} colors={['#6596a1', '#d9cba9']} />
      <CornerParkingLot x={25.4} z={10.9} colors={['#84a9ac', '#c66b53']} />
      <CornerParkingLot x={32.4} z={-10.9} colors={['#aa6d5a', '#e1b96a']} />
      <CornerParkingLot x={32.4} z={10.9} colors={['#5a828f', '#b9b6a4']} />

      {/* === LUSH PERIMETER SHADE TREES ALONG EAST & WEST PROMENADES === */}
      {[-9.6, -6.4, 6.4, 9.6].flatMap((tx) =>
        [-12.2, 12.2].map((tz) => <PlazaTree key={tx + ':' + tz} x={tx} z={tz} s={0.86} />),
      )}
      {[-15.2, 15.2, 22.8, 29.0, 35.2].flatMap((tx) =>
        [-7.6, 7.6].map((tz) => <PlazaTree key={'c' + tx + ':' + tz} x={tx} z={tz} s={0.76} />),
      )}
    </>
  );
}
