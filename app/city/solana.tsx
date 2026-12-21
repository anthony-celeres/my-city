import { Block, BriseSoleil, HipRoof, PH, Round, material } from './architecture';
import { supportSizes } from './master-plan';

const stone=PH.plaster, leaf=PH.lawn, amber=PH.capiz, bronze=PH.gold, ink=PH.kamagong;
const pool=PH.water, cedar=PH.molave, teal=PH.glassTeal;
const sides=[-1,1];
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

function Portico({z,w=2.6,c=bronze}:{z:number;w?:number;c?:string}) {
  return <group position={[0,0,z]}>
    <Block y={0.83} w={w*0.75} h={1.5} d={0.16} c={amber}/>
    <Block y={0.87} w={0.08} h={1.52} d={0.22} c={ink}/>
    <Block y={1.66} z={0.38} w={w} h={0.15} d={0.96} c={c}/>
    {sides.map(s=><Round key={s} x={s*(w/2-0.16)} z={0.68} y={0.82} r={0.068} h={1.6} c={c}/>)}
  </group>;
}

function OvalHotel() {
  // Sculptural Stepped Luxury Resort Hotel with bronze colonnade podium,
  // interlocking stone-and-cedar loggia towers, mid-level sky terrace & rooftop infinity lounge.
  return <>
    {/* 2-Story Bronze & Travertine Hotel Podium */}
    <Block y={1.05} w={9.0} h={2.1} d={5.3} c={stone}/>
    <Block y={1.05} w={9.08} h={1.55} d={4.8} c={ink}/>
    <Block y={1.05} z={2.66} w={7.6} h={1.38} d={0.1} c={amber} shadow={false}/>
    <Block y={1.05} z={-2.66} w={7.6} h={1.38} d={0.1} c={teal} shadow={false}/>
    {[-4.1,-2.7,-1.35,1.35,2.7,4.1].map(x=><group key={'pc'+x}>
      <Block x={x} y={1.05} z={2.7} w={0.18} h={2.05} d={0.22} c={bronze}/>
      <Block x={x} y={1.05} z={-2.7} w={0.18} h={2.05} d={0.22} c={bronze}/>
    </group>)}
    <Block y={2.15} w={9.35} h={0.18} d={5.62} c={stone}/>

    {/* Main West-Center 7-Story Travertine & Cedar Loggia Tower */}
    <group position={[-1.25,2.24,0]}>
      <Block y={3.15} w={6.2} h={6.3} d={4.6} c={stone}/>
      <Block y={3.15} w={6.26} h={5.95} d={4.05} c="#2c5061"/>
      {/* Rhythmic Horizontal Balcony Slabs & Recessed Warm Suite Windows */}
      {range(7).map(i=><group key={'mf'+i} position={[0,i*0.9,0]}>
        <Block y={0.86} w={6.46} h={0.13} d={4.92} c={stone}/>
        {[-2.1,-0.7,0.7,2.1].map((wx,wi)=><group key={wi}>
          <Block x={wx} y={0.44} z={2.34} w={0.98} h={0.62} d={0.08} c={(i+wi)%3===0?amber:teal} shadow={false}/>
          <Block x={wx} y={0.44} z={-2.34} w={0.98} h={0.62} d={0.08} c={(i+wi)%2===0?teal:amber} shadow={false}/>
        </group>)}
      </group>)}
      {/* Vertical Cedar & Bronze Architectural Louver Fins */}
      {[-2.85,-1.4,0,1.4,2.85].map(fx=><group key={'lf'+fx}>
        <Block x={fx} y={3.15} z={2.44} w={0.14} h={6.25} d={0.22} c={cedar}/>
        <Block x={fx} y={3.15} z={-2.44} w={0.14} h={6.25} d={0.22} c={cedar}/>
      </group>)}

      {/* Cantilevered Penthouse Sky-Lounge, Tropical Nipa-Bronze Hip Roof & Rooftop Infinity Pool */}
      <Block y={6.96} z={-0.35} w={4.9} h={1.22} d={3.35} c={ink}/>
      <Block y={6.96} z={1.34} w={4.2} h={0.92} d={0.08} c={amber} shadow={false}/>
      <Block y={6.96} z={-2.04} w={4.2} h={0.92} d={0.08} c={amber} shadow={false}/>
      <Block y={7.68} z={-0.25} w={5.85} h={0.18} d={4.15} c={stone}/>
      <HipRoof y={7.78} z={-0.25} w={5.5} d={3.8} h={1.05} c={PH.nipa} eave={0.72} trim={PH.nipaDark} ridge={bronze} soffit={PH.narra} rafters={false}/>
      {/* South Edge Rooftop Infinity Pool */}
      <Block y={6.42} z={1.82} w={5.2} h={0.16} d={0.92} c={stone}/>
      <Block y={6.52} z={1.82} w={4.86} h={0.06} d={0.68} c={pool} shadow={false}/>
    </group>

    {/* Offset East 4-Story Executive Wing with Mid-Level Sky Terrace & Pergola */}
    <group position={[2.75,2.24,0.18]}>
      <Block y={1.8} w={3.45} h={3.6} d={4.85} c={stone}/>
      <Block y={1.8} w={3.52} h={3.25} d={4.25} c={teal}/>
      {range(4).map(i=><group key={'ef'+i} position={[0,i*0.9,0]}>
        <Block y={0.86} w={3.72} h={0.13} d={5.15} c={stone}/>
        {[-0.85,0.85].map((wx,wi)=><group key={wi}>
          <Block x={wx} y={0.44} z={2.45} w={1.12} h={0.62} d={0.08} c={(i+wi)%2===0?amber:'#56848c'} shadow={false}/>
          <Block x={wx} y={0.44} z={-2.45} w={1.12} h={0.62} d={0.08} c={teal} shadow={false}/>
        </group>)}
      </group>)}
      {/* Mid-Level Cedar Sky-Terrace Deck & Bronze Pergola */}
      <Block y={3.69} w={3.25} h={0.08} d={4.55} c={cedar}/>
      {[-1.3,0,1.3].map(dz=><Block key={'ep'+dz} y={4.36} z={dz} w={2.8} h={0.07} d={0.1} c={ink}/>)}
      {[-1.25,1.25].flatMap(dx=>[-1.55,1.55].map(dz=><Block key={dx+':'+dz} x={dx} y={4.02} z={dz} w={0.08} h={0.68} d={0.08} c={bronze}/>))}
    </group>

    <Portico z={2.74} w={2.9} c={bronze}/>
  </>;
}

function WedgeOffices() {
  return <>
    <group position={[-1.4,0,0]}>
      <Block y={4.95} w={5.96} h={9.9} d={5.15} c="#295369"/>
      {range(12).map(i=><Block key={i} y={1.05+i*0.78} w={6.02} h={0.065} d={5.22} c={ink}/>)}
      {range(11).map(i=>{
        const h=11.75-i*0.18;
        return <group key={i} position={[(i-5)*0.54,0,0]}>
          <Block y={(9.85+h)/2} w={0.55} h={h-9.85} d={5.14} c="#406778"/>
          {sides.map(s=><Block key={s} z={s*2.62} y={h/2} w={0.095} h={h} d={0.16} c={i%5===0?bronze:'#719699'}/>)}
        </group>;
      })}
      <group position={[0,10.94,0]} rotation={[0,0,-Math.atan(1/3)]}>
        <Block w={6.5} h={0.18} d={5.5} c={stone}/>
        <Block y={0.12} w={5.44} h={0.1} d={3.82} c="#527f8c"/>
        {[-1.8,-0.6,0.6,1.8].map(x=><Block key={x} x={x} y={0.2} w={0.07} h={0.08} d={3.86} c={stone}/>)}
      </group>
      <Portico z={2.72} c={stone}/>
    </group>
    <Block x={3.14} y={2.29} w={3.1} h={4.58} d={4.4} c="#d6c6a9"/>
    {range(4).map(i=><Block key={i} x={3.14} y={0.89+i} w={3.14} h={0.58} d={4.46} c={teal}/>)}
    <Block x={3.14} y={4.64} w={3} h={0.16} d={4.26} c={leaf}/>
    <HipRoof x={3.14} y={4.74} w={2.7} d={3.9} h={0.85} c={PH.nipa} eave={0.55} trim={PH.nipaDark} soffit={PH.narra} rafters={false}/>
  </>;
}

function CourtyardHouse() {
  const clay='#b97355';
  return <>
    <Block z={-1.95} y={3.24} w={8.96} h={6.48} d={1.94} c={clay}/>
    {range(5).map(i=><Block key={i} z={-1.95} y={1.95+i} w={8.99} h={0.58} d={2} c={ink}/>)}
    <Block z={-1.95} y={6.54} w={9.14} h={0.16} d={2.11} c={stone}/>
    <Block y={0.76} z={-0.94} w={1.8} h={1.5} d={0.16} c={ink}/>
    {sides.map(s=><Block key={s} x={s*0.42} y={0.71} z={-0.83} w={0.71} h={1.34} d={0.08} c={amber}/>)}
    <Block y={0.19} z={0.91} w={2.38} h={0.2} d={2.8} c={stone}/>
    <Block y={0.31} z={0.91} w={2.1} h={0.06} d={2.52} c={pool}/>
    {sides.map(s=><group key={s} position={[s*3.27,0,0]}>
      <Block y={3.92} w={2.92} h={7.84} d={5.72} c={clay}/>
      {range(4).map(i=><group key={i} position={[0,i*1.96,0]}>
        <Block y={1} w={2.98} h={1.21} d={4.94} c={teal}/>
        <Block y={1.94} w={3.12} h={0.14} d={6.02} c={stone}/>
        {[-0.69,0.69].map(x=><group key={x} position={[x,0,2.86]}>
          <Block y={0.76} w={1.02} h={1.05} d={0.12} c={ink}/>
          <Round y={1.26} r={0.51} h={0.12} rx={Math.PI/2} c={ink} s={20}/>
          <Block y={0.72} w={0.06} h={0.98} z={0.08} d={0.06} c={bronze}/>
        </group>)}
      </group>)}
      <Block y={7.99} w={2.68} h={0.12} d={5.57} c={leaf}/>
      <HipRoof y={8.05} w={2.6} d={5.3} h={0.85} c={PH.nipa} eave={0.62} trim={PH.nipaDark} ridge={bronze} soffit={PH.narra} rafters={false}/>
    </group>)}
  </>;
}

function GardenSteps() {
  return <>
    {range(4).map(i=><group key={i} position={[i*0.93,1.69*i,0]}>
      <Block y={0.84} w={9.3-i*1.86} h={1.68} d={5.28} c="#29635e"/>
      <Block y={1.62} w={9.68-i*1.86} h={0.21} d={5.72} c={stone}/>
      {range(9-2*i).map(j=><Block key={j} x={j-4+i} y={0.79} z={2.66} w={0.08} d={0.1} h={1.48} c={bronze}/>)}
      {[-1.78,-0.6,0.6,1.78].map(z=><group key={z} position={[i*0.93-3.76,1.73,z]}>
        <Block y={0.13} w={1.25} h={0.25} d={1.04} c={leaf}/>
        <Round y={0.42} r={0.31} r2={0.52} h={0.52} c="#82a15c" s={8}/>
      </group>)}
    </group>)}
    <Portico z={2.74} c={cedar}/>
  </>;
}

function OctagonTower() {
  return <group scale={[1.48,1,1]}>
    {[[0,3.1,3.12],[3.1,8.22,2.35],[11.32,1.35,1.92]].map(([base,h,r])=>
      <group key={base} position={[0,base,0]} rotation={[0,Math.PI/8,0]}>
        <Round y={h/2} r={r} h={h} c="#22475e" s={8}/>
        {range(8).map(i=><group key={i} rotation={[0,i*Math.PI/4,0]}>
          <Block z={r} y={h/2} w={0.115} h={h} d={0.13} c={bronze}/>
        </group>)}
        {range(Math.floor(h/0.82)).map(i=><Round key={i} y={(i+1)*0.82} r={r+0.03} h={0.06} c="#54808b" s={8}/>)}
        <Round y={h} r={r+0.1} h={0.15} c={stone} s={8}/>
      </group>)}
    <group rotation={[0,Math.PI/8,0]}>
      <Round y={12.98} r={1.05} r2={2.15} h={0.95} c={PH.nipa} s={8}/>
      <Round y={13.52} r={0.22} r2={1.1} h={0.48} c={PH.nipaDark} s={8}/>
      <Round y={13.92} r={0.06} h={0.55} c={bronze} s={8}/>
    </group>
    <Portico z={3.01} w={1.76}/>
  </group>;
}

function LightwellGallery() {
  return <>
    <Block y={1.04} w={8.38} h={2.08} d={4.65} c={PH.coral}/>
    <Block y={3.68} w={9.58} h={3.34} d={5.74} c={PH.plaster}/>
    <BriseSoleil y={3.45} z={2.94} w={8.6} h={2.1} d={0.16} count={11} c={PH.molave}/>
    <Block y={3.42} x={4.8} w={0.08} h={1.9} d={4.55} c="#506881"/>
    <Block y={3.45} z={2.89} w={8.68} h={1.98} d={0.08} c="#506881"/>
    {range(4).map(i=><group key={i} position={[(i-1.5)*2.3,0,0]}>
      <Block y={5.92} w={2.54} h={0.17} d={5.84} rz={0.47} c="#617d85"/>
      <Block x={1.06} y={5.89} w={0.13} h={1.16} d={5.72} c="#96bcc0"/>
      {range(5).map(j=><Block key={j} x={0.45*j-0.9} y={5.39+0.115*j} w={0.46} h={0.12+0.23*j} d={5.64} c={stone}/>)}
    </group>)}
    {[-3.8,-3.3,-2.8,2.8,3.3,3.8].map(x=><Block key={x} x={x} z={2.99} y={3.66} w={0.14} h={3.27} d={0.28} c={cedar}/>)}
    <Portico z={2.37} w={3.7} c={stone}/>
  </>;
}

function SkyCourt() {
  return <>
    {sides.map(s=><group key={s} position={[s*3.15,0,0]}>
      <Block y={4.35} w={3.15} h={8.7} d={5.12} c="#355f6b"/>
      {range(9).map(i=><Block key={i} y={1.45+i*0.84} w={3.38} h={0.12} d={5.5} c={stone}/>)}
      <Block x={s*1.4} y={4.35} z={2.59} w={0.36} h={8.7} d={0.3} c={stone}/>
      <Portico z={2.62} w={2.08}/>
    </group>)}
    <Block y={0.04} w={2.16} h={0.08} d={6.12} c="#bca58c"/>
    {[-2,-1,0,1,2].map(z=><Block key={z} y={0.09} z={z} w={1.82} h={0.05} d={0.8} c={stone}/>)}
    <Block y={9.41} w={9.58} h={1.56} d={5.25} c={ink}/>
    {range(11).map(i=><Block key={i} x={(i-5)*0.84} y={9.4} z={2.65} w={0.73} h={1.17} d={0.09} c={i===5?amber:'#709496'}/>)}
    <Block y={10.22} w={9.88} h={0.21} d={5.57} c={stone}/>
    <Block y={10.38} w={9.4} h={0.13} d={5.1} c={leaf}/>
    <Block y={10.47} w={6.72} h={0.16} d={2.41} c={stone}/>
    <Block y={10.57} w={6.43} h={0.08} d={2.12} c={pool}/>
    <HipRoof y={10.5} z={-1.85} w={5.2} d={1.6} h={0.72} c={PH.nipa} eave={0.55} trim={PH.nipaDark} soffit={PH.narra} rafters={false}/>
  </>;
}

function PavilionSuites() {
  return <>
    {range(3).map(i=><group key={i} position={[0,i*2.27,0]}>
      <Block y={1.08} w={8.74-i*1.8} h={2.16} d={4.86-i*0.62} c="#35575a"/>
      {sides.map(s=><group key={s} position={[0,0,s*(2.48-i*0.31)]}>
        {range(9-i*2).map(j=><Block key={j} x={j-4+i} y={1.09} w={0.14} h={2.18} d={0.24} c={cedar}/>)}
        <Block y={0.52} w={8.82-i*1.8} h={0.17} d={0.23} c={stone}/>
      </group>)}
      <BriseSoleil y={1.09} z={2.52} w={8.4-i*1.8} h={1.9} d={0.16} count={Math.max(4,8-i*2)} c={PH.molave}/>
      <Block y={2.09} w={9.62-i*1.8} h={0.18} d={5.83-i*0.62} c={PH.narra}/>
      <group position={[0,2.28,0]} scale={[9.72-i*1.8,1,6.06-i*0.62]}>
        <group rotation={[0,Math.PI/4,0]}>
          <Round r={i===2?0.24:0.52} r2={Math.SQRT1_2} h={i===2?1.08:0.54} y={i===2?0.42:0.15} c={PH.nipa} s={4}/>
        </group>
      </group>
    </group>)}
    <Portico z={2.65} c={cedar}/>
  </>;
}

function BayResidences() {
  return <>{[5,8,11].map((floors,i)=><group key={i} position={[(i-1)*3.15,0,0]}>
    <Block y={floors*0.44} w={3.1} h={floors*0.88} d={4.1} c="#cfb698"/>
    {range(floors).map(j=><group key={j} position={[0,j*0.88,0]}>
      <Block y={0.43} w={3.15} h={0.58} d={3.78} c="#426778"/>
      <group position={[0,0,1.96]} scale={[1,1,0.75]}>
        <Round y={0.44} r={1.33} h={0.86} s={20} c="#497b86"/>
        <Round y={0.84} r={1.51} h={0.12} s={20} c={stone}/>
      </group>
      <Block y={0.44} z={-2.06} w={2.6} h={0.53} d={0.07} c={ink}/>
    </group>)}
    <Block y={floors*0.88+0.06} w={3.1} h={0.15} d={4.12} c={stone}/>
    <Block y={floors*0.88+0.22} w={2.52} h={0.19} d={3.5} c={leaf}/>
    <HipRoof y={floors*0.88+0.34} w={2.45} d={3.2} h={0.78} c={i===1?PH.roofBronze:PH.nipa} eave={0.48} trim={PH.roofDark} soffit={PH.narra} rafters={false}/>
    {i===1&&<Portico z={3.22} w={2.14}/>}
  </group>)}</>;
}

// Row-major order matches solanaColumn in the master plan.
const designs=[OvalHotel,WedgeOffices,CourtyardHouse,GardenSteps,OctagonTower,LightwellGallery,SkyCourt,PavilionSuites,BayResidences];

export function SolanaBlock({index}:{index:number}) {
  const Building=designs[index];
  const [w,d]=supportSizes.solana;
  return <>
    <Block y={0.04} w={w} h={0.1} d={d} c="#d3c6af"/>
    <group position={[0,0.09,-0.56]}><Building/></group>
    {sides.map(side=><group key={side}>
      <Block x={side*3.43} y={0.16} z={3.59} w={3.56} h={0.19} d={0.86} c={leaf}/>
      <Block x={side*2.9} y={0.34} z={3.19} w={1.33} h={0.19} d={0.41} c="#ad754e"/>
      {[-2.65,0.23,3.48].map(z=><group key={z} position={[side*(z>3?4.59:5.19),0,z]}>
        <Round y={0.78} r={0.088} h={1.48} c="#77553d" s={7}/>
        <mesh position={[0,1.76,0]} material={material(z>0?'#82a557':'#598355')} castShadow>
          <icosahedronGeometry args={[0.64,1]}/>
        </mesh>
      </group>)}
    </group>)}
  </>;
}
