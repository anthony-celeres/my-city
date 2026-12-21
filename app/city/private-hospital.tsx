import { Block, BriseSoleil, HipRoof, PH, Round, material } from './architecture';

const pearl = PH.ivory;
const alabaster = PH.plaster;
const stone = PH.coral;
const trim = PH.limestone;
const roofLight = '#d6dbd6';
const glass = PH.glassTeal;
const tealDark = PH.roofDark;
const bronze = PH.gold;
const warmGlow = PH.capiz;
const red = '#c94c45';
const lawn = PH.lawn;
const cedar = PH.narra;

function HealingTree({ x, y = 0.25, z, s = 0.78 }: { x: number; y?: number; z: number; s?: number }) {
  return (
    <group position={[x, y, z]}>
      <Round y={0.38 * s} r={0.07 * s} h={0.72 * s} c="#6d533e" s={6} />
      <mesh position={[0, 0.94 * s, 0]} material={material('#618d54')} castShadow>
        <icosahedronGeometry args={[0.44 * s, 1]} />
      </mesh>
    </group>
  );
}

/**
 * Boutique Private Hospital & Medical Pavilion (11.4w × 13.6d, east of Uptown Galleria):
 * - 2-Story Glazed Diagnostics & Concierge Podium with Bronze Fin Colonnade
 * - 6-Story Stepped Pearl-White Inpatient Suite Tower with Private Balconies
 * - Rooftop Healing Sky-Garden Terrace on East Podium Roof
 * - Circular Valet Porte-Cochère + Dedicated 2-Bay Private Ambulance Entrance
 * - Elevated Rooftop Helipad & Crisp Illuminated Medical Cross
 */
export function PrivateHospital() {
  return (
    <>
      {/* === UNIFIED TRAVERTINE PLINTH & LANDSCAPED HEALING GROUNDS (11.4 × 13.6) === */}
      <Block y={0.11} w={11.4} h={0.22} d={13.6} c="#cfc7b4" />
      <Block y={0.24} w={10.95} h={0.05} d={13.15} c={lawn} shadow={false} />
      <Block y={0.27} w={10.35} h={0.06} d={12.4} c={stone} shadow={false} />

      {/* ===================================================================== */}
      {/* 2-STORY GLAZED DIAGNOSTICS & CONCIERGE PODIUM (z = -1.25)             */}
      {/* ===================================================================== */}
      <group position={[0, 0, -1.25]}>
        <Block y={1.25} w={9.6} h={2.0} d={8.8} c={alabaster} />
        {/* Floor-to-ceiling sea-glass podium curtain wall */}
        <Block y={1.25} w={9.7} h={1.55} d={8.0} c={glass} shadow={false} />
        <Block y={1.25} z={4.42} w={8.6} h={1.48} d={0.08} c={glass} shadow={false} />
        <Block y={1.25} z={-4.42} w={8.6} h={1.48} d={0.08} c={glass} shadow={false} />
        {/* Warm illuminated lobby & outpatient suite interiors */}
        <Block y={1.2} z={4.46} w={7.2} h={1.18} d={0.05} c={warmGlow} shadow={false} />
        <Block y={1.2} x={-4.86} w={0.05} h={1.18} d={6.6} c={warmGlow} shadow={false} />
        <Block y={1.2} x={4.86} w={0.05} h={1.18} d={6.6} c={warmGlow} shadow={false} />
        {/* Crisp horizontal podium cornice & mid-floor band */}
        <Block y={1.24} w={9.85} h={0.12} d={9.05} c={pearl} />
        <Block y={2.3} w={9.95} h={0.2} d={9.15} c={pearl} />
        <Block y={2.43} w={9.4} h={0.09} d={8.6} c={roofLight} />

        {/* Vertical molave tropical brise-soleil fins */}
        <BriseSoleil y={1.25} z={4.5} w={8.4} h={1.95} d={0.18} count={9} c={PH.molave} />
        <BriseSoleil y={1.25} z={-4.5} w={8.4} h={1.95} d={0.18} count={9} c={PH.molave} />

        {/* === ROOFTOP HEALING SKY-GARDEN TERRACE (East Podium Setback, x = +3.35) === */}
        <group position={[3.35, 2.48, 0.2]}>
          <Block y={0.04} w={2.35} h={0.08} d={7.4} c={lawn} shadow={false} />
          <Block y={0.06} x={-0.35} w={1.15} h={0.08} d={6.8} c={cedar} shadow={false} />
          {/* Cedar shade pergola over recovery seating */}
          {[-2.4, -1.2, 0, 1.2, 2.4].map((pz) => (
            <Block key={'pg' + pz} x={-0.35} y={0.96} z={pz} w={1.35} h={0.06} d={0.09} c={cedar} />
          ))}
          {[-2.4, 2.4].flatMap((pz) =>
            [-0.95, 0.25].map((px) => (
              <Round key={px + ':' + pz} x={px} z={pz} y={0.48} r={0.045} h={0.94} c={tealDark} s={6} />
            )),
          )}
          <HealingTree x={0.62} y={0.06} z={-2.5} s={0.58} />
          <HealingTree x={0.62} y={0.06} z={2.5} s={0.58} />
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 6-STORY STEPPED PEARL-WHITE PRIVATE INPATIENT TOWER (x=-1.1, z=-1.45) */}
      {/* ===================================================================== */}
      <group position={[-1.1, 0, -1.45]}>
        {/* Main sleek pearl-white tower volume (4 upper floors above 2-story podium → 6 stories total) */}
        <Block y={4.82} w={6.9} h={4.82} d={7.4} c={pearl} />
        {/* Clean horizontal cantilevered tropical eaves & sun-shading fins */}
        {[3.55, 4.75, 5.95, 7.18].map((fy) => (
          <group key={fy}>
            <Block y={fy - 0.08} w={7.1} h={0.05} d={7.6} c={cedar} shadow={false} />
            <Block y={fy} w={7.42} h={0.14} d={7.92} c={trim} />
          </group>
        ))}
        {/* Crown parapet & clean light-grey mechanical roof */}
        <Block y={7.36} w={7.05} h={0.22} d={7.55} c={pearl} />
        <Block y={7.48} w={6.65} h={0.09} d={7.15} c={roofLight} />

        {/* Rhythmic Private Patient Suite Windows & Glass-Rail Balconies (South, North, West & East) */}
        {[2.96, 4.16, 5.36, 6.56].map((wy, fi) => (
          <group key={'fl' + fi}>
            {/* South & North Facade Ribbon Suites */}
            {[-2.25, -0.75, 0.75, 2.25].map((wx, wi) => (
              <group key={wi}>
                {[1, -1].map((fz) => (
                  <group key={fz}>
                    <Block
                      x={wx}
                      y={wy}
                      z={fz * 3.73}
                      w={1.08}
                      h={0.76}
                      d={0.07}
                      c={(fi + wi) % 3 === 0 ? warmGlow : glass}
                      shadow={false}
                    />
                    {/* Private suite Juliet balcony with bronze rail */}
                    {(fi + wi) % 2 === 0 && (
                      <group position={[wx, wy - 0.3, fz * 3.9]}>
                        <Block w={1.24} h={0.07} d={0.32} c={pearl} />
                        <Block y={0.18} z={fz * 0.13} w={1.22} h={0.24} d={0.04} c={bronze} shadow={false} />
                      </group>
                    )}
                  </group>
                ))}
              </group>
            ))}
            {/* West & East Facade Patient Suite Windows */}
            {[-2.4, -0.8, 0.8, 2.4].map((wz, wi) => (
              <group key={'side' + wi}>
                {[-1, 1].map((fx) => (
                  <Block
                    key={fx}
                    x={fx * 3.48}
                    y={wy}
                    z={wz}
                    w={0.07}
                    h={0.74}
                    d={1.12}
                    c={(fi + wi + (fx > 0 ? 1 : 0)) % 3 === 0 ? warmGlow : glass}
                    shadow={false}
                  />
                ))}
              </group>
            ))}
          </group>
        ))}

        {/* Vertical champagne-bronze spine accent & Medical Cross emblem on South Tower Facade */}
        <Block y={4.82} z={3.76} w={0.22} h={4.75} d={0.14} c={bronze} />
        <group position={[0, 6.72, 3.84]}>
          <Block w={1.05} h={0.3} d={0.1} c={red} shadow={false} />
          <Block w={0.3} h={1.05} d={0.1} c={red} shadow={false} />
        </group>

        {/* === ELEVATED ROOFTOP HELIPAD (South-East Tower Roof) === */}
        <group position={[1.45, 7.56, 1.55]}>
          <Round y={0.08} r={1.58} h={0.14} c="#5d6b6e" s={24} />
          <Round y={0.16} r={1.36} h={0.03} c={pearl} s={24} />
          <Round y={0.175} r={1.2} h={0.03} c="#5d6b6e" s={24} />
          {/* Crisp White 'H' Helipad Marking */}
          <Block x={-0.36} y={0.195} w={0.15} h={0.025} d={0.96} c={pearl} shadow={false} />
          <Block x={0.36} y={0.195} w={0.15} h={0.025} d={0.96} c={pearl} shadow={false} />
          <Block y={0.195} w={0.76} h={0.025} d={0.15} c={pearl} shadow={false} />
        </group>

        {/* === CRISP ROOFTOP MEDICAL CROSS (North-West Tower Roof) === */}
        <group position={[-1.55, 7.6, -1.65]}>
          <Block w={2.05} h={0.16} d={0.62} c={red} />
          <Block w={0.62} h={0.16} d={2.05} c={red} />
        </group>

        {/* Sleek Rooftop Mechanical & Elevator Penthouse */}
        <Block x={1.65} y={7.82} z={-2.15} w={2.1} h={0.58} d={1.85} c={alabaster} />
        <Block x={1.65} y={8.14} z={-2.15} w={2.2} h={0.1} d={1.95} c={tealDark} />
      </group>

      {/* ===================================================================== */}
      {/* SOUTH ARRIVAL FORECOURT: VALET PORTE-COCHÈRE + AMBULANCE BAY          */}
      {/* ===================================================================== */}
      {/* Main Valet Drop-Off Canopy & Glazed Concierge Vestibule (South-West) */}
      <group position={[-2.05, 0, 4.35]}>
        <Block y={0.31} w={5.2} h={0.05} d={3.2} c="#e7dfc9" shadow={false} />
        {/* Glazed entry vestibule */}
        <Block y={1.15} z={-0.95} w={3.8} h={1.65} d={1.2} c={glass} shadow={false} />
        <Block y={1.15} z={-0.32} w={2.9} h={1.38} d={0.06} c={warmGlow} shadow={false} />
        {/* Sweeping narra-soffit porte-cochère canopy */}
        <Block y={1.98} z={0.35} w={4.65} h={0.07} d={2.3} c={cedar} shadow={false} />
        <Block y={2.08} z={0.35} w={4.8} h={0.18} d={2.45} c={pearl} />
        <Block y={2.19} z={0.35} w={4.92} h={0.08} d={2.55} c={bronze} />
        {[-2.05, 0, 2.05].map((cx) => (
          <Round key={cx} x={cx} z={1.35} y={1.14} r={0.085} h={1.82} c={pearl} s={8} />
        ))}
        {/* Tranquil Circular Arrival Fountain */}
        <Round y={0.4} z={1.75} r={0.78} h={0.22} c={alabaster} s={18} />
        <Round y={0.52} z={1.75} r={0.62} h={0.06} c="#5cc0cf" s={18} />
      </group>

      {/* Dedicated Private Emergency Ambulance Bay (South-East) */}
      <group position={[2.85, 0, 4.45]}>
        <Block y={0.31} w={3.9} h={0.05} d={3.1} c="#d2cab8" shadow={false} />
        {/* Crimson Emergency Canopy */}
        <Block y={1.58} z={-0.25} w={3.65} h={0.2} d={2.2} c={red} />
        <Block y={1.7} z={-0.25} w={3.75} h={0.07} d={2.3} c={pearl} />
        {[-1.55, 0, 1.55].map((ax) => (
          <Round key={ax} x={ax} z={0.68} y={0.92} r={0.075} h={1.28} c={pearl} s={6} />
        ))}
        {/* Two Parked Private Ambulances */}
        {[-0.82, 0.82].map((ax) => (
          <group key={'amb' + ax} position={[ax, 0.34, 0.05]}>
            <Block y={0.22} w={0.72} h={0.42} d={1.24} c={pearl} />
            <Block y={0.28} z={-0.06} w={0.75} h={0.09} d={0.78} c={red} />
            <Block y={0.46} z={0.28} w={0.26} h={0.08} d={0.16} c={red} />
          </group>
        ))}
      </group>

      {/* Perimeter Corner Healing Trees */}
      <HealingTree x={-4.85} z={5.95} s={0.76} />
      <HealingTree x={4.85} z={5.95} s={0.76} />
      <HealingTree x={-4.85} z={-6.05} s={0.78} />
      <HealingTree x={4.85} z={-6.05} s={0.78} />
    </>
  );
}
