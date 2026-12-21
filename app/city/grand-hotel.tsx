import { Block, BriseSoleil, CapizWindow, HipRoof, PH, Round, material } from './architecture';

const ivory = PH.ivory;
const travertine = PH.plaster;
const stone = PH.coral;
const bronze = PH.gold;
const darkBronze = PH.kamagong;
const glass = PH.glassTeal;
const slate = PH.manilaGreenDark;
const warmGlow = PH.capiz;
const cedar = PH.narra;
const lawn = PH.lawn;
const water = PH.water;
const waterDeep = PH.waterDeep;

function PalmTree({ x, y = 0.25, z, s = 0.85 }: { x: number; y?: number; z: number; s?: number }) {
  return (
    <group position={[x, y, z]}>
      <Round y={0.55 * s} r={0.075 * s} r2={0.11 * s} h={1.05 * s} c="#7a5e44" s={7} />
      <mesh position={[0, 1.25 * s, 0]} material={material('#5c8b50')} castShadow>
        <icosahedronGeometry args={[0.48 * s, 1]} />
      </mesh>
    </group>
  );
}

/**
 * The Crestview Grand Hotel (11.4w × 32.0d, merged mega-plot east of St. Claire Medical Center & FreshStop 24/7):
 * - North Zone: Grand Valet Porte-Cochère, Tiered Arrival Fountain & 2-Story Ballroom Pavilion
 * - Center Zone: Iconic 10-Story Stepped Travertine & Bronze Luxury Hotel Tower with Sky-Lounge Crown
 * - South Zone: Resort Infinity Swimming Pool, 3 Private Cabanas & Poolside Spa Pavilion
 */
export function GrandHotel() {
  return (
    <>
      {/* === UNIFIED RESORT TRAVERTINE PLINTH & LANDSCAPED GROUNDS (11.4 × 32.0) === */}
      <Block y={0.11} w={11.4} h={0.22} d={32.0} c="#cfc6b2" />
      <Block y={0.24} w={11.0} h={0.05} d={31.6} c={lawn} shadow={false} />
      <Block y={0.27} w={10.3} h={0.06} d={30.8} c={stone} shadow={false} />

      {/* ===================================================================== */}
      {/* NORTH ZONE: ARRIVAL MOTOR COURT, FOUNTAIN & GRAND BALLROOM PAVILION   */}
      {/* ===================================================================== */}
      <group position={[0, 0, -10.8]}>
        {/* Circular Valet Arrival Forecourt & Tiered Marble Fountain (North-West) */}
        <Block y={0.31} z={-1.85} w={9.6} h={0.05} d={5.8} c="#e6dec9" shadow={false} />
        <group position={[0, 0.34, -2.55]}>
          <Round y={0.14} r={1.68} h={0.26} c={ivory} s={24} />
          <Round y={0.28} r={1.42} h={0.06} c={water} s={24} />
          <Round y={0.48} r={0.38} r2={0.55} h={0.42} c={travertine} s={14} />
          <Round y={0.72} r={0.82} r2={0.42} h={0.14} c={ivory} s={18} />
          <Round y={0.82} r={0.68} h={0.04} c="#76d8e6" s={18} />
          <Round y={1.08} r={0.12} h={0.48} c="#b8ecec" s={10} />
        </group>

        {/* Grand Manila Hotel Porte-Cochère with Green Hipped Canopy */}
        <group position={[0, 0, 0.55]}>
          <Block y={2.05} w={6.4} h={0.08} d={2.45} c={cedar} />
          <Block y={2.15} w={6.6} h={0.2} d={2.6} c={ivory} />
          <HipRoof y={2.26} w={6.4} d={2.5} h={0.68} c={PH.manilaGreen} eave={0.55} trim={PH.manilaGreenDark} ridge={bronze} soffit={cedar} rafters={false} />
          {[-2.8, 0, 2.8].map((cx) => (
            <Round key={cx} x={cx} z={-1.05} y={1.15} r={0.11} h={1.88} c={ivory} s={8} />
          ))}
          <Block y={2.02} w={5.2} h={0.05} d={1.6} c={warmGlow} shadow={false} />
        </group>

        {/* 2-Story Glazed Grand Lobby & Ballroom Wing connecting to the Main Tower */}
        <group position={[0, 0, 3.25]}>
          <Block y={1.45} w={9.2} h={2.4} d={4.4} c={travertine} />
          <Block y={1.45} w={9.3} h={1.9} d={3.7} c={glass} shadow={false} />
          <Block y={1.45} z={-2.22} w={7.6} h={1.75} d={0.08} c={warmGlow} shadow={false} />
          <Block y={1.45} x={-4.64} w={0.06} h={1.65} d={3.0} c={warmGlow} shadow={false} />
          <Block y={1.45} x={4.64} w={0.06} h={1.65} d={3.0} c={warmGlow} shadow={false} />
          {[-3.6, -1.8, 0, 1.8, 3.6].map((bx) => (
            <Block key={'bf' + bx} x={bx} y={1.45} z={-2.25} w={0.16} h={2.38} d={0.18} c={bronze} />
          ))}
          <Block y={2.72} w={9.55} h={0.2} d={4.75} c={ivory} />
          {/* Iconic Manila Hotel Heritage Green Hipped Ballroom Roof */}
          <HipRoof y={2.84} w={9.1} d={4.3} h={1.15} c={PH.manilaGreen} eave={0.72} trim={PH.manilaGreenDark} ridge={bronze} soffit={cedar} />
          <Block y={3.8} w={4.4} h={0.32} d={1.6} c={warmGlow} shadow={false} />
          <HipRoof y={3.96} w={4.4} d={1.6} h={0.42} c={PH.manilaGreenDark} eave={0.4} trim={bronze} soffit={cedar} rafters={false} />
        </group>

        <PalmTree x={-4.6} z={-4.35} s={0.82} />
        <PalmTree x={4.6} z={-4.35} s={0.82} />
      </group>

      {/* ===================================================================== */}
      {/* CENTER ZONE: ICONIC 10-STORY STEPPED LUXURY HOTEL TOWER (z = 0.2)     */}
      {/* ===================================================================== */}
      <group position={[0, 0, 0.2]}>
        {/* 2-Story Colonnaded Resort Podium Base */}
        <Block y={1.45} w={9.4} h={2.4} d={11.4} c={travertine} />
        <Block y={1.45} w={9.5} h={1.85} d={10.4} c={glass} shadow={false} />
        <Block y={1.45} x={-4.76} w={0.06} h={1.55} d={9.2} c={warmGlow} shadow={false} />
        <Block y={1.45} x={4.76} w={0.06} h={1.55} d={9.2} c={warmGlow} shadow={false} />
        <Block y={2.72} w={9.75} h={0.22} d={11.75} c={ivory} />

        {/* Main 7-Story Luxury Guestroom Tower Shaft (Floors 3–9, y = 2.83..9.35) */}
        <Block y={6.08} w={7.6} h={6.52} d={9.8} c={ivory} />
        <Block y={6.08} w={7.7} h={6.15} d={9.0} c={glass} shadow={false} />

        {/* Rhythmic Horizontal Cantilevered Balcony Slabs & Illuminated Suite Windows */}
        {Array.from({ length: 6 }, (_, fi) => {
          const fy = 3.35 + fi * 1.02;
          return (
            <group key={'fl' + fi}>
              {/* Cantilevered ivory floor slab + bronze balcony edge */}
              <Block y={fy + 0.52} w={8.15} h={0.14} d={10.35} c={ivory} />
              <Block y={fy + 0.62} w={8.2} h={0.05} d={10.4} c={bronze} shadow={false} />
              {/* West & East Facade Luxury Suites */}
              {[-3.4, -1.7, 0, 1.7, 3.4].map((wz, wi) => (
                <group key={'we' + wi}>
                  {[-1, 1].map((side) => (
                    <Block
                      key={side}
                      x={side * 3.88}
                      y={fy}
                      z={wz}
                      w={0.07}
                      h={0.68}
                      d={1.18}
                      c={(fi + wi + (side > 0 ? 1 : 0)) % 3 === 0 ? warmGlow : PH.mallGlassLight}
                      shadow={false}
                    />
                  ))}
                </group>
              ))}
              {/* North & South Facade Corner Suites */}
              {[-2.2, 0, 2.2].map((wx, wi) => (
                <group key={'ns' + wi}>
                  {[-1, 1].map((side) => (
                    <Block
                      key={side}
                      x={wx}
                      y={fy}
                      z={side * 4.94}
                      w={1.45}
                      h={0.68}
                      d={0.07}
                      c={(fi + wi) % 2 === 0 ? warmGlow : PH.mallGlassLight}
                      shadow={false}
                    />
                  ))}
                </group>
              ))}
            </group>
          );
        })}

        {/* Vertical Champagne-Bronze Architectural Ribs framing all 4 Tower Faces */}
        {[-3.6, 3.6].map((rx) => (
          <group key={'tr' + rx}>
            <Block x={rx} y={6.08} z={5.02} w={0.28} h={6.65} d={0.22} c={bronze} />
            <Block x={rx} y={6.08} z={-5.02} w={0.28} h={6.65} d={0.22} c={bronze} />
          </group>
        ))}

        {/* === STEPPED PENTHOUSE & ILLUMINATED ROOFTOP SKY-LOUNGE CROWN (Floors 9–10) === */}
        <Block y={9.52} w={8.05} h={0.24} d={10.25} c={ivory} />
        <Block y={10.35} w={5.8} h={1.45} d={7.2} c={travertine} />
        <Block y={10.35} w={5.92} h={1.08} d={6.5} c={glass} shadow={false} />
        {/* Warm glowing Sky-Lounge panoramic windows */}
        <Block y={10.35} x={-2.98} w={0.05} h={0.86} d={5.6} c={warmGlow} shadow={false} />
        <Block y={10.35} x={2.98} w={0.05} h={0.86} d={5.6} c={warmGlow} shadow={false} />
        <Block y={10.35} z={-3.62} w={4.6} h={0.86} d={0.05} c={warmGlow} shadow={false} />
        <Block y={10.35} z={3.62} w={4.6} h={0.86} d={0.05} c={warmGlow} shadow={false} />
        {/* Iconic Manila Hotel Heritage Green Pitched Roof Crown & Gold Finials */}
        <Block y={11.18} w={6.35} h={0.22} d={7.75} c={ivory} />
        <HipRoof y={11.3} w={6.2} d={7.5} h={1.65} c={PH.manilaGreen} eave={0.78} trim={PH.manilaGreenDark} ridge={bronze} soffit={cedar} />
        <Round y={13.15} z={-1.8} r={0.1} h={0.65} c={bronze} s={8} />
        <Round y={13.15} z={1.8} r={0.1} h={0.65} c={bronze} s={8} />
      </group>

      {/* ===================================================================== */}
      {/* SOUTH ZONE: RESORT INFINITY POOL, CABANAS & SPA PAVILION (z = +10.8)  */}
      {/* ===================================================================== */}
      <group position={[0, 0, 10.8]}>
        {/* Sunlit travertine resort pool deck */}
        <Block y={0.31} w={9.8} h={0.06} d={9.4} c="#e7dfc9" shadow={false} />

        {/* Sparkling Turquoise Resort Pool (East-Center of South Deck) */}
        <Block x={1.15} y={0.35} z={-0.65} w={5.4} h={0.12} d={6.9} c={ivory} />
        <Block x={1.15} y={0.39} z={-0.65} w={4.92} h={0.09} d={6.42} c={waterDeep} shadow={false} />
        <Block x={1.15} y={0.44} z={-0.65} w={4.74} h={0.02} d={6.24} c={water} shadow={false} />
        {/* Shallow resort sun-shelf & spa jacuzzi inset */}
        <Block x={1.15} y={0.455} z={-3.2} w={4.7} h={0.02} d={1.05} c="#76d7e4" shadow={false} />

        {/* 3 Private Poolside Cabanas along the West Deck Edge */}
        {[-2.85, -0.65, 1.55].map((cz, i) => (
          <group key={'cab' + i} position={[-3.25, 0.34, cz]}>
            <Block y={0.06} w={1.95} h={0.1} d={1.8} c={cedar} />
            {[-0.82, 0.82].flatMap((px) =>
              [-0.75, 0.75].map((pz) => (
                <Round key={px + ':' + pz} x={px} z={pz} y={0.68} r={0.045} h={1.24} c={darkBronze} s={6} />
              )),
            )}
            <HipRoof y={1.32} w={1.9} d={1.75} h={0.62} c={PH.nipa} eave={0.5} trim={PH.nipaDark} soffit={cedar} rafters={false} />
            {/* Resort daybed */}
            <Block x={0.15} y={0.22} w={1.15} h={0.2} d={1.1} c={ivory} />
          </group>
        ))}

        {/* Poolside Bar & Spa Pavilion at the South End */}
        <group position={[0, 0.34, 3.85]}>
          <Block y={0.92} w={7.6} h={1.76} d={1.65} c={travertine} />
          <Block y={0.92} z={-0.84} w={6.4} h={1.25} d={0.08} c={warmGlow} shadow={false} />
          <Block y={1.88} w={8.1} h={0.18} d={2.15} c={ivory} />
          <HipRoof y={1.98} w={7.8} d={1.9} h={0.85} c={PH.manilaGreen} eave={0.58} trim={PH.manilaGreenDark} ridge={bronze} soffit={cedar} rafters={false} />
        </group>

        {/* Tropical Resort Corner Palm Trees */}
        <PalmTree x={-4.55} z={4.15} s={0.82} />
        <PalmTree x={4.55} z={4.15} s={0.82} />
        <PalmTree x={4.55} z={-3.95} s={0.78} />
      </group>
    </>
  );
}
