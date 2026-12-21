import clipping, { type Polygon } from 'polygon-clipping';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, Group, MathUtils, SRGBColorSpace } from 'three';
import { Block, Gable, HipRoof, material, PH, Round } from './architecture';
import { airport, coast, lake, lakeOutline, limits, streetFurniture, publicSpaces, type Point } from './master-plan';
import { distance, PlanSurface, rectangle, strip } from './plan-surface';
import { StaticGeometry } from './static-geometry';

const ground:Point[][]=[
  [[limits.geometry.west,limits.geometry.north],[limits.geometry.east,limits.geometry.north],
    [limits.geometry.east,coast.z],...coast.shoreline.slice().reverse(),[limits.geometry.west,coast.z]],lakeOutline,
];
const seawall=coast.shoreline.slice(1).map((b,i)=>[strip([coast.shoreline[i],b],0.35)]);
const shoreRing=lakeOutline.map(([x,z]):Point=>[-47+(x+47)*1.055,-39.4+(z+39.4)*1.065]);
const lakeBank=[[shoreRing,lakeOutline]];
const lakeLoop=[...lake.path,lake.path[0],lake.path[1]];
const lakePath=lakeLoop.slice(0,-1).map((a,i)=>[strip([a,lakeLoop[i+1]],0.58)]);
const airportGround=[[rectangle(airport.grounds)]];
function airportRectangle({at:[x,z],size:[w,d]}:{at:Point;size:Point}):Polygon {
  return [rectangle({west:x-w/2,east:x+w/2,north:z-d/2,south:z+d/2}).map(([px,pz])=>[px,pz])];
}
function taxiStrips(width:number) {
  const [first,...rest]:Polygon[]=airport.taxiway.map(points=>[strip(points,width).map(([x,z])=>[x,z])]);
  return clipping.union(first,...rest);
}
const runwayOutline=clipping.union(airportRectangle(airport.runway),airportRectangle(airport.runway2));
const taxiSurfaces=clipping.difference(taxiStrips(1.69),runwayOutline);
const apronSurface=clipping.difference(airportRectangle(airport.apron),taxiSurfaces);
const taxiMarkings=clipping.difference(taxiStrips(0.055),runwayOutline);
const turf='#81986c',water='#589ba6';

export function FlatTerrain() {
  return <>
    <PlanSurface polygons={[ground]} color="#8d9b71" y={0}/>
    <Block x={(limits.geometry.west+limits.geometry.east)/2} z={(coast.z-4+limits.geometry.south)/2} y={-0.73}
      w={limits.geometry.east-limits.geometry.west} d={limits.geometry.south-coast.z+4} h={0.22} c="#4b858f" shadow={false}/>
    <PlanSurface polygons={seawall} color="#a4a18e" y={-0.593} depth={0.693}/>
    <StaticGeometry>
      {/* Golden sandy beach terrace along the western waterfront & east bridge coves */}
      <Block x={-73.75} z={41.45} y={-0.58} w={88.5} d={3.4} h={0.14} c="#dfd0a7" shadow={false}/>
      <Block x={-73.75} z={43.25} y={-0.615} w={86.5} d={1.4} h={0.08} c="#c7bc95" shadow={false}/>
      <Block x={35.25} z={41.45} y={-0.58} w={11.5} d={3.2} h={0.14} c="#dfd0a7" shadow={false}/>
      <Block x={87.5} z={41.45} y={-0.58} w={70} d={3.4} h={0.14} c="#dfd0a7" shadow={false}/>
      <Block x={87.5} z={43.25} y={-0.615} w={68} d={1.4} h={0.08} c="#c7bc95" shadow={false}/>
      {/* Beach umbrellas & coastal boulders */}
      {[-112,-102,-91,-81,-72,-62,-54,-45,35,56,64,74,83,92,102,112].map((x,i)=><group key={x} position={[x,-0.48,41.6+(i%2)*0.45]}>
        <Round y={0.55} r={0.035} h={1.05} c="#7a6852" s={6}/>
        <Round y={1.08} r={0.1} r2={0.85} h={0.28} c={['#c65a4e','#4a8594','#d8a94e','#679678'][i%4]} s={8}/>
        <Block x={0.72} y={0.1} w={0.45} h={0.09} d={0.95} c="#efe6cf"/>
      </group>)}
      {/* Wooden scenic waterfront piers (main pier at -34 & extended west pier at -96) */}
      {[-34,-96].map(px=><group key={'wp'+px}>
        <Boardwalk x={px} z={44.6} w={2.35} d={8.2} y={-0.24}/>
        <Round x={px} z={48.6} y={-0.05} r={1.85} h={0.18} c="#9e8061" s={10}/>
        <Round x={px} z={48.6} y={0.95} r={0.14} r2={1.65} h={0.72} c="#557985" s={8}/>
        {[-0.95,0.95].flatMap(dx=>[-0.95,0.95].map(dz=><Round key={dx+':'+dz} x={px+dx} z={48.6+dz} y={0.35} r={0.07} h={1.1} c="#d9cfb8" s={6}/>))}
      </group>)}
      {/* Rolling terraced green hills along expanded outer horizon edges */}
      {[[-126,-126,11,3.2],[-106,-128,12,3.6],[-82,-129,13,3.4],[-46,-129,15,4.0],[0,-130,16,3.8],[42,-129,14,3.8],[86,-129,13,3.5],[125,-126,11,3.3],
        [-127,-88,9,2.8],[-127,-45,8.5,2.5],[-127,12,8.5,2.6],[127,-88,9,2.8],[127,-42,8.5,2.5],[127,12,8.5,2.6]].map(([hx,hz,r,h],i)=><group key={i} position={[hx,0,hz]}>
        <Round y={h*0.32} r={r*0.62} r2={r} h={h*0.65} c={i%2===0?'#7c9164':'#84996a'} s={10}/>
        <Round x={r*0.18} z={-r*0.12} y={h*0.72} r={r*0.28} r2={r*0.58} h={h*0.48} c="#6d8458" s={9}/>
      </group>)}
      {/* Rocky lakeside outcrops */}
      {[[-61.5,-44.5,1.2],[-56.5,-50.2,1.5],[-36.5,-48.8,1.3],[-32.5,-42.5,1.1]].map(([rx,rz,s],i)=><group key={'r'+i} position={[rx,0,rz]}>
        <Round y={0.32*s} r={0.45*s} r2={0.92*s} h={0.68*s} c="#8e9185" s={7}/>
        <Round x={0.55*s} z={0.3*s} y={0.22*s} r={0.3*s} r2={0.62*s} h={0.45*s} c="#a2a498" s={6}/>
      </group>)}
    </StaticGeometry>
  </>;
}

function Boardwalk({x,z,w,d,y=0.2,angle=0}:{x:number;z:number;w:number;d:number;y?:number;angle?:number}) {
  return <group position={[x,y,z]} rotation={[0,angle,0]}>
    <Block w={w} h={0.16} d={d} c="#9e8061"/>
    {Array.from({length:Math.floor(d/0.42)},(_,i)=><Block key={i} z={-d/2+0.31+i*0.42} y={0.087} w={w-0.035} h={0.011} d={0.023} c="#75634e" shadow={false}/>)}
    {[-w/2+0.13,w/2-0.13].flatMap(px=>[-d/2+0.25,d/2-0.25].map(pz=><Round key={px+':'+pz} x={px} z={pz} y={-0.11} r={0.086} h={0.91} c="#665e4e" s={7}/>))}
  </group>;
}

function Rowboat({x,z,heading,color}:{x:number;z:number;heading:number;color:string}) {
  return <group position={[x,-0.081,z]} rotation={[0,heading,0]}>
    <Block w={0.69} h={0.15} d={1.05} c={color}/>
    {[-1,1].map(s=><group key={s}>
      <Block x={s*0.33} y={0.12} w={0.082} h={0.12} d={0.92} c="#f1d9ad"/>
      <Block x={s*0.17} z={0.55} y={0.07} w={0.085} h={0.14} d={0.51} ry={s*-0.68} c={color}/>
    </group>)}
    <Block z={-0.1} y={0.17} w={0.66} h={0.061} d={0.19} c="#9f7455"/>
  </group>;
}

const ripples:Point[]=[[-57,-38.7],[-54.3,-36],[-51.5,-45],[-51,-34.5],[-49.3,-41],[-47.3,-35.8],[-40.2,-37.8],[-44.5,-36.2]];
export function InlandLake({motion}:{motion:boolean}) {
  const shimmer=useRef<Group>(null);
  const fountain=useRef<Group>(null);
  useFrame(({clock})=>{
    if(shimmer.current&&motion)shimmer.current.position.x=Math.sin(clock.elapsedTime*0.59)*0.19;
    if(fountain.current&&motion){
      fountain.current.rotation.y=clock.elapsedTime*0.6;
      fountain.current.scale.y=1+Math.sin(clock.elapsedTime*2.4)*0.16;
    }
  });
  const limestone=PH.limestone, trimLight=PH.ivory, slateRoof=PH.teja, cedar=PH.narra;
  const glassWall=PH.glassTeal, warmGlow=PH.capiz, gold=PH.gold, waterLight='#a8e6e2';

  return <>
    <PlanSurface polygons={lakeBank} color="#a7aa7b" y={0.023}/>
    <PlanSurface polygons={lakePath} color="#bfb38c" y={0.044}/>
    <PlanSurface polygons={[[lakeOutline]]} color={water} y={0.007}/>
    <StaticGeometry>
      {/* === UPGRADED LAKESIDE BOATHOUSE & MARINA DECK (South-East Shore) === */}
      <group position={[lake.dock[0],0,lake.dock[1]]} rotation={[0,lake.dockAngle,0]}>
        <Boardwalk x={0} z={-1.85} w={2.45} d={4.6} y={0.18}/>
        {/* Modern Timber & Glass Lakeside Boathouse Pavilion */}
        <group position={[0,0.22,-0.15]}>
          <Block y={0.88} w={2.2} h={1.55} d={2.1} c={glassWall}/>
          <Block y={0.88} z={1.06} w={1.75} h={1.15} d={0.06} c={warmGlow} shadow={false}/>
          <Block y={0.88} z={-1.06} w={1.75} h={1.15} d={0.06} c={warmGlow} shadow={false}/>
          {[-1.02,1.02].flatMap(cx=>[-0.95,0.95].map(cz=><Block key={cx+':'+cz} x={cx} y={0.88} z={cz} w={0.12} h={1.6} d={0.12} c={cedar}/>))}
          <Block y={1.74} w={2.65} h={0.16} d={2.55} c={trimLight}/>
          <Block y={1.88} w={2.4} h={0.14} d={2.28} c={slateRoof}/>
        </group>
      </group>

      {/* === PRIVATE VILLA NORTHWEST LOOKOUT PIER (Facing Villa Estate) === */}
      <group position={[-57.6,0,-44.4]} rotation={[0,-0.62,0]}>
        <Boardwalk x={0} z={1.45} w={1.55} d={3.65} y={0.18}/>
        <Block y={0.28} z={3.05} w={2.25} h={0.12} d={1.65} c="#735844"/>
        {[-0.95,0.95].map(lx=><Round key={lx} x={lx} y={0.62} z={3.68} r={0.08} h={0.65} c={warmGlow} s={8}/>)}
      </group>

      {/* === CENTRAL LANDSCAPED LAKE ISLAND & ILLUMINATED WATERSIDE PAVILION === */}
      <group position={[-47.6,0,-39.2]}>
        <group scale={[1.28,1,0.92]}>
          <Round y={0.1} r={3.45} h={0.22} c={limestone} s={24}/>
          <Round y={0.22} r={3.02} h={0.12} c="#7c9d5e" s={24}/>
          <Round y={0.28} r={1.85} h={0.08} c="#e4d8be" s={20}/>
        </group>
        {/* Sculptural Modern-Japanese Cedar & Glass Lake Pavilion */}
        <Block y={0.42} w={2.55} h={0.22} d={2.55} c={limestone}/>
        <Block y={1.26} w={1.95} h={1.48} d={1.95} c={glassWall}/>
        <Block y={1.26} w={2.02} h={1.08} d={1.55} c={warmGlow} shadow={false}/>
        <Block y={1.26} w={1.55} h={1.08} d={2.02} c={warmGlow} shadow={false}/>
        {[-1.12,1.12].flatMap(px=>[-1.12,1.12].map(pz=><Round key={px+':'+pz} x={px} y={1.26} z={pz} r={0.08} h={1.62} c={cedar} s={8}/>))}
        <Block y={2.12} w={3.15} h={0.16} d={3.15} c={trimLight}/>
        <Round y={2.56} r={0.32} r2={2.25} h={0.78} c={slateRoof} s={4}/>
        <Round y={3.12} r={0.06} h={0.42} c={gold} s={8}/>
        {/* Island Cherry-Blossom & Emerald Weeping Trees */}
        {[[-2.65,-0.85,'#de98aa'],[2.65,0.65,'#648f52'],[-2.1,1.35,'#7ba15a']].map(([tx,tz,tc],ti)=>(
          <group key={'it'+ti} position={[tx as number,0.26,tz as number]}>
            <Round y={0.55} r={0.08} h={0.95} c="#6d523d" s={6}/>
            <mesh position={[0,1.25,0]} material={material(tc as string)} castShadow><icosahedronGeometry args={[0.64,1]}/></mesh>
          </group>
        ))}
      </group>

      {/* === GRACEFUL ARCHED FOOTBRIDGE (Connecting Central Island to South Shore) === */}
      <group position={[-46.2,0,-34.7]} rotation={[0,-0.28,0]}>
        <Block y={0.34} z={-2.25} w={1.38} h={0.14} d={1.95} rx={-0.18} c={cedar}/>
        <Block y={0.52} z={0} w={1.38} h={0.14} d={2.85} c={cedar}/>
        <Block y={0.34} z={2.25} w={1.38} h={0.14} d={1.95} rx={0.18} c={cedar}/>
        {/* Bridge Limestone Piers & Timber Railings */}
        {[-1.4,1.4].map(bz=><Block key={'bp'+bz} y={0.22} z={bz} w={1.55} h={0.44} d={0.32} c={limestone}/>)}
        {[-0.64,0.64].map(bx=><group key={'br'+bx}>
          <Block x={bx} y={0.86} w={0.08} h={0.09} d={3.1} c="#6d4e34"/>
          {[-1.35,0,1.35].map(bz=><Block key={bz} x={bx} z={bz} y={0.68} w={0.08} h={0.38} d={0.08} c={trimLight}/>)}
        </group>)}
      </group>

      {/* === FLOATING LAKE JET FOUNTAIN BASIN (West-North Cove) === */}
      <group position={[-53.2,0,-42.2]}>
        <Round y={0.08} r={1.28} h={0.14} c={limestone} s={20}/>
        <Round y={0.16} r={0.98} h={0.06} c={warmGlow} s={18}/>
        <Round y={0.18} r={0.78} h={0.06} c="#4cb8c7" s={16}/>
      </group>

      {/* === ROWBOATS, LAKESIDE SAILBOATS & BOTANICAL LILY-PAD CLUSTERS === */}
      {lake.boats.map(([x,z],i)=><Rowboat key={x} x={x} z={z} heading={i*1.06+0.43} color={i?'#b97e61':'#e2c295'}/>)}
      {[[-41.5,-41.8,0.45],[-51.8,-35.6,-0.75]].map(([sx,sz,rot],si)=><group key={'sb'+si} position={[sx,0.06,sz]} rotation={[0,rot,0]}>
        <Block y={0.12} w={0.58} h={0.22} d={1.55} c={si===0?'#f2ece0':'#435c67'}/>
        <Round y={0.95} r={0.03} h={1.65} c={cedar} s={6}/>
        <Block y={1.08} z={0.12} w={0.05} h={1.25} d={0.78} c="#faf5e8"/>
      </group>)}
      {[[-56.5,-36.5],[-55.4,-37.4],[-38.2,-40.8],[-37.6,-39.5],[-43.2,-46.4],[-44.5,-45.8]].map(([lx,lz],li)=>(
        <Round key={'ll'+li} x={lx} y={0.03} z={lz} r={0.42+(li%2)*0.16} h={0.03} c={li%2===0?'#659150':'#7ca159'} s={10}/>
      ))}

      {/* === LAKESIDE PICNIC TABLES & UPGRADED MODERN LIMESTONE-CEDAR PERGOLAS === */}
      {streetFurniture.lakesideTables.map(([x,z])=><group key={x} position={[x,0,z]}>
        <Block y={0.51} w={1.16} h={0.11} d={0.65} c="#aa8460"/>
        <Block y={0.26} w={0.18} h={0.53} d={0.17} c="#685a47"/>
        {[-1,1].map(side=><Block key={side} z={side*0.58} y={0.31} w={1.16} h={0.11} d={0.26} c="#bf976a"/>)}
      </group>)}
      {publicSpaces.lakeShelters.map(([x,z],i)=><group key={x} position={[x,0.055,z]}>
        <Block y={0.14} w={3.1} h={0.24} d={2.5} c={limestone}/>
        <Block y={0.28} w={2.6} h={0.06} d={2.05} c={cedar}/>
        {[-1.25,1.25].flatMap(px=>[-0.95,0.95].map(pz=><Round key={px+':'+pz} x={px} z={pz} y={1.12} r={0.08} h={1.72} c={trimLight} s={8}/>))}
        <Block y={2.02} w={3.4} h={0.16} d={2.8} c={i===0?slateRoof:'#4f636b'}/>
        <Block y={1.92} w={2.2} h={0.05} d={1.6} c={warmGlow} shadow={false}/>
      </group>)}

      {/* === NORTH SHORE LAKESIDE PROMENADE, CAFÉ & WELLNESS PAVILION (x = -61..-29, z = -60..-52) === */}
      <group position={[-45.5,0,-56.4]}>
        {/* Sweeping Travertine Lakeside Esplanade linking North Pkwy to the Lake */}
        <Block y={0.08} w={31.5} h={0.14} d={7.2} c="#dfd6c3"/>
        <Block y={0.16} z={2.6} w={29.6} h={0.06} d={1.45} c="#ece5d4" shadow={false}/>
        {/* Central Reflecting Water Channel & Connecting North-South Walkway to Lake */}
        <Block y={0.19} z={0.2} w={6.2} h={0.12} d={2.2} c={limestone}/>
        <Block y={0.26} z={0.2} w={5.7} h={0.05} d={1.7} c="#4cb8c7" shadow={false}/>
        <Block y={0.28} z={0.2} w={1.6} h={0.08} d={2.5} c={trimLight}/>
        <Block y={0.12} z={4.8} w={2.4} h={0.08} d={3.2} c="#dfd6c3"/>

        {/* West Pavilion: Lakeside Glass Bistro & Outdoor Dining Terrace */}
        <group position={[-8.8,0.14,-0.35]}>
          <Block y={0.1} w={10.2} h={0.18} d={5.2} c={limestone}/>
          <Block x={-1.1} y={1.25} w={6.6} h={2.15} d={3.8} c={glassWall}/>
          <Block x={-1.1} y={1.25} z={1.92} w={5.6} h={1.65} d={0.08} c={warmGlow} shadow={false}/>
          <Block x={-1.1} y={1.25} z={-1.92} w={5.6} h={1.65} d={0.08} c={warmGlow} shadow={false}/>
          {[-4.2,-2.1,0,2.1].map(px=><Block key={'bc'+px} x={px} y={1.25} z={1.96} w={0.14} h={2.15} d={0.16} c={trimLight}/>)}
          <Block x={-0.6} y={2.42} w={8.2} h={0.2} d={4.6} c={trimLight}/>
          <Block x={-0.6} y={2.58} w={7.6} h={0.16} d={4.1} c={slateRoof}/>
          {/* Outdoor Cedar Dining Deck with Umbrellas */}
          <Block x={3.4} y={0.22} w={2.8} h={0.08} d={4.4} c={cedar}/>
          {[-1.15,1.15].map(uz=><group key={'um'+uz} position={[3.4,0.26,uz]}>
            <Round y={0.55} r={0.05} h={1.05} c="#6d523d" s={6}/>
            <Round y={1.12} r={0.1} r2={0.78} h={0.26} c="#faf5e8" s={10}/>
          </group>)}
        </group>

        {/* East Pavilion: Lakeside Wellness & Botanical Conservatory */}
        <group position={[8.6,0.14,-0.35]}>
          <Block y={0.1} w={10.2} h={0.18} d={5.2} c={limestone}/>
          <Block y={1.25} w={7.8} h={2.15} d={3.8} c={glassWall}/>
          <Block y={1.25} z={1.92} w={6.8} h={1.65} d={0.08} c={warmGlow} shadow={false}/>
          <Block y={1.25} z={-1.92} w={6.8} h={1.65} d={0.08} c={warmGlow} shadow={false}/>
          {[-3.6,-1.2,1.2,3.6].map(px=><Block key={'wc'+px} x={px} y={1.25} z={1.96} w={0.16} h={2.15} d={0.18} c={trimLight}/>)}
          <Block y={2.42} w={8.4} h={0.2} d={4.4} c={trimLight}/>
          <Block y={2.64} w={6.2} h={0.34} d={3.1} c={slateRoof}/>
          <Block y={2.86} w={4.8} h={0.14} d={1.65} c={warmGlow} shadow={false}/>
        </group>

        {/* Ornamental Blossom & Shade Trees framing the North Esplanade */}
        {[[-15.0,-2.4],[-15.0,2.2],[15.0,-2.4],[15.0,2.2],[-3.6,-2.4],[3.6,-2.4]].map(([tx,tz],ti)=>(
          <group key={'nt'+ti} position={[tx,0.14,tz]}>
            <Round y={0.58} r={0.09} h={0.98} c="#6d523d" s={6}/>
            <mesh position={[0,1.3,0]} material={material(ti%2===0?'#de98aa':'#5f8c50')} castShadow>
              <icosahedronGeometry args={[0.68,1]}/>
            </mesh>
          </group>
        ))}
      </group>

      {/* === WEST MEADOW BOTANICAL ROSE & SCULPTURE GARDENS (South of Villa, x = -79..-66, z = -44..-19) === */}
      <group position={[-72.8,0,-32.5]}>
        {/* Formal Winding Stone Garden Walkways connecting Villa, Garden & Lake */}
        <Block y={0.07} z={-6.5} w={2.2} h={0.08} d={14.5} c="#dfd6c3"/>
        <Block y={0.07} x={4.8} z={-5.5} w={8.2} h={0.08} d={1.9} c="#dfd6c3"/>
        {/* Formal Sunken Botanical Parterre & Sculpture Plaza */}
        <Block y={0.1} w={11.8} h={0.16} d={12.6} c={limestone}/>
        <Block y={0.19} w={10.8} h={0.06} d={11.6} c="#e6dcc4" shadow={false}/>
        {/* Four Clipped Boxwood Hedge & Seasonal Flower Parterres */}
        {[-3.0,3.0].flatMap((px,pi)=>[-3.2,3.2].map((pz,zi)=><group key={'wg'+pi+':'+zi} position={[px,0.24,pz]}>
          <Block w={3.6} h={0.22} d={3.4} c="#4f763f"/>
          <Block y={0.06} w={2.9} h={0.16} d={2.7} c="#769856"/>
          {[-0.85,0,0.85].flatMap((fx,fi)=>[-0.75,0.75].map((fz,fzi)=>(
            <Round key={fi+':'+fzi} x={fx} z={fz} y={0.18} r={0.22} h={0.14} c={['#e38ca0','#f2c15a','#a98bd4','#ea8c68'][(pi+zi+fi+fzi)%4]} s={7}/>
          )))}
        </group>))}
        {/* Central Circular Marble Fountain & Pergola Rotunda */}
        <Round y={0.28} r={1.85} h={0.24} c={trimLight} s={20}/>
        <Round y={0.42} r={1.52} h={0.06} c="#4cb8c7" s={20}/>
        <Round y={0.78} r={0.32} r2={0.48} h={0.68} c={limestone} s={12}/>
        <Round y={1.24} r={0.26} h={0.28} c={gold} s={12}/>

        {/* South-West Meadow Overlook Pergola & Blossom Grove (z = +10.2 → world z = -22.3) */}
        <group position={[0.4,0,10.2]}>
          <Block y={0.1} w={9.6} h={0.16} d={4.6} c={limestone}/>
          <Block y={0.2} w={8.8} h={0.06} d={3.8} c={cedar}/>
          {[-3.6,-1.2,1.2,3.6].flatMap(px=>[-1.5,1.5].map(pz=><Round key={px+':'+pz} x={px} z={pz} y={1.15} r={0.08} h={1.82} c={trimLight} s={8}/>))}
          <Block y={2.12} w={9.2} h={0.16} d={4.1} c={slateRoof}/>
          <Block y={2.02} w={6.8} h={0.05} d={2.2} c={warmGlow} shadow={false}/>
        </group>

        {/* Lush Perimeter Blossom & Cypress Trees framing the West Gardens */}
        {[[-6.2,-6.8],[6.2,-6.8],[-6.2,0],[6.2,0],[-6.2,6.8],[6.2,6.8],[-5.8,12.2],[5.8,12.2]].map(([tx,tz],ti)=>(
          <group key={'wt'+ti} position={[tx,0.08,tz]}>
            <Round y={0.62} r={0.09} h={1.08} c="#6d523d" s={6}/>
            <mesh position={[0,1.4,0]} material={material(ti%3===0?'#de98aa':ti%3===1?'#55824a':'#769c54')} castShadow>
              <icosahedronGeometry args={[0.72,1]}/>
            </mesh>
          </group>
        ))}
      </group>
    </StaticGeometry>
    {/* Animated Lake Jet Fountain Plume */}
    <group ref={fountain} position={[-53.2,0.22,-42.2]}>
      <Round y={0.95} r={0.08} r2={0.14} h={1.85} c={waterLight} s={8}/>
      {Array.from({length:6},(_,i)=>{
        const a=i*Math.PI/3;
        return <group key={i} rotation={[0,a,0]}>
          <Block z={0.62} y={0.52} w={0.05} h={0.85} d={0.05} c={waterLight} rx={0.48} shadow={false}/>
        </group>;
      })}
    </group>
    <group ref={shimmer}>
      {ripples.map(([x,z],i)=><Block key={x} x={x} z={z} y={0.019} w={0.45+i%3*0.4} h={0.008} d={0.042} c="#83afb0" shadow={false}/>)}
    </group>
  </>;
}

export function InfrastructureSign({text,width,height,x=0,y,z,ground=false,angle=0}:{
  text:string;width:number;height:number;x?:number;y:number;z:number;ground?:boolean;angle?:number;
}) {
  const ink=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle=ground?'#eee8d2':'#f4edda';
      ctx.font=ground?'bold 105px sans-serif':'bold 59px sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(text,256,64,500);
    }
    const map=new CanvasTexture(canvas);
    map.colorSpace=SRGBColorSpace;
    return map;
  },[text,ground]);
  useEffect(()=>()=>ink.dispose(),[ink]);
  return <mesh position={[x,y,z]} rotation={[ground?-Math.PI/2:0,0,angle]} raycast={()=>null}>
    <planeGeometry args={[width,height]}/><meshBasicMaterial map={ink} transparent depthWrite={false}/>
  </mesh>;
}

let sharedLandingBeam:CanvasTexture|null=null;
function landingBeamTexture() {
  if(sharedLandingBeam||typeof document==='undefined')return sharedLandingBeam;
  const canvas=document.createElement('canvas');
  canvas.width=64;canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(ctx){
    const grad=ctx.createLinearGradient(32,128,32,0);
    grad.addColorStop(0,'rgba(255,244,200,0.85)');
    grad.addColorStop(0.5,'rgba(255,232,165,0.28)');
    grad.addColorStop(1,'rgba(255,220,130,0)');
    ctx.fillStyle=grad;
    ctx.beginPath();
    ctx.moveTo(26,128);ctx.lineTo(38,128);ctx.lineTo(60,0);ctx.lineTo(4,0);ctx.closePath();
    ctx.fill();
  }
  sharedLandingBeam=new CanvasTexture(canvas);
  sharedLandingBeam.colorSpace=SRGBColorSpace;
  return sharedLandingBeam;
}

function Plane({color='#f3eddb',tail='#668e91',night=false,taxiing=false}:{color?:string;tail?:string;night?:boolean;taxiing?:boolean}) {
  const beam=useMemo(()=>night&&taxiing?landingBeamTexture():null,[night,taxiing]);
  return <>
    <Round y={0.65} r={0.41} r2={0.35} h={3.46} rx={Math.PI/2} s={10} c={color}/>
    <mesh position={[0,0.65,1.78]} rotation={[Math.PI/2,0,0]} castShadow><coneGeometry args={[0.419,0.68,10]}/><meshStandardMaterial color={color}/></mesh>
    <Block y={0.78} z={1.62} w={0.64} h={0.14} d={0.33} c="#496c7b"/>
    {[-1,1].map(side=><group key={side}>
      <Block x={side*1.26} z={-0.12} y={0.51} w={2.12} h={0.12} d={0.69} ry={side*0.43} c={color}/>
      <Block x={side*0.75} z={0.08} y={0.42} w={0.35} h={0.33} d={0.63} c="#bcc7c0"/>
      <Block x={side*0.53} z={-1.35} y={0.76} w={0.95} h={0.085} d={0.4} ry={side*0.35} c="#a7c4bf"/>
      {Array.from({length:6},(_,i)=>night?<mesh key={i} position={[side*0.4,0.72,1-i*0.34]}><boxGeometry args={[0.05,0.12,0.12]}/><meshBasicMaterial color="#ffe49e"/></mesh>
        :<Block key={i} x={side*0.39} y={0.72} z={1-i*0.34} w={0.05} h={0.13} d={0.13} c="#527382" shadow={false}/>)}
      <Round x={side*0.55} y={0.24} z={-0.16} r={0.12} h={0.14} rx={Math.PI/2} s={8} c="#485454"/>
    </group>)}
    <Block y={1.04} z={-1.37} w={0.13} h={0.89} d={0.56} rx={-0.38} c={tail}/>
    {night&&<>
      {/* Subtle realistic wingtip nav lights (red port, green starboard), tail strobe & feathered landing beam */}
      <mesh position={[2.22,0.56,-0.55]}><sphereGeometry args={[0.08,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
      <mesh position={[-2.22,0.56,-0.55]}><sphereGeometry args={[0.08,8,8]}/><meshBasicMaterial color="#32d74b"/></mesh>
      <mesh position={[0,1.5,-1.58]}><sphereGeometry args={[0.075,8,8]}/><meshBasicMaterial color="#fffbe6"/></mesh>
      <mesh position={[0,0.42,2.08]}><sphereGeometry args={[0.085,8,8]}/><meshBasicMaterial color="#fff7d6"/></mesh>
      {taxiing&&beam&&<mesh position={[0,0.08,4.35]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}>
        <planeGeometry args={[2.5,4.6]}/>
        <meshBasicMaterial map={beam} transparent opacity={0.45} blending={AdditiveBlending} depthWrite={false}/>
      </mesh>}
    </>}
  </>;
}

const loop=[...airport.taxiLoop,airport.taxiLoop[0]];
const legs=loop.slice(1).map((p,i)=>distance(loop[i],p));
const circumference=legs.reduce((sum,v)=>sum+v,0);
function placeOnLoop(group:Group|null,along:number) {
  if(!group)return;
  along=((along%circumference)+circumference)%circumference;
  let leg=0;
  while(along>legs[leg]){along-=legs[leg];leg++;}
  const a=loop[leg],b=loop[leg+1],t=along/legs[leg];
  group.position.set(MathUtils.lerp(a[0],b[0],t),0.13,MathUtils.lerp(a[1],b[1],t));
  group.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
}

type RunwaySite={at:Point;size:Point};
function RunwayMarkings({runway}:{runway:RunwaySite}) {
  const [rx,rz]=runway.at,[rw,rd]=runway.size,west=rx-rw/2,edge=rd/2;
  return <>
    <Block x={rx} z={rz} y={0.094} w={rw} d={rd} h={0.02} c="#454f50" shadow={false}/>
    {/* Dashed centerline */}
    {Array.from({length:Math.floor((rw-14)/2.31)},(_,i)=><Block key={'c'+i} x={west+7.6+i*2.31} z={rz} y={0.112} w={0.9} h={0.014} d={0.093} c="#ece5cc" shadow={false}/>)}
    {/* Threshold piano keys & touchdown-zone bars at both ends */}
    {[-1,1].flatMap(s=>Array.from({length:8},(_,i)=><Block key={'t'+s+i} x={rx+s*(rw/2-1.05)} z={rz+(i-3.5)*0.5} y={0.117} w={1.3} h={0.018} d={0.18} c="#efe8ce" shadow={false}/>))}
    {[-1,1].flatMap(s=>[-1,1].map(side=><Block key={'tdz'+s+side} x={rx+s*(rw/2-7.2)} z={rz+side*1.15} y={0.117} w={2.6} h={0.018} d={0.42} c="#e6dfc4" shadow={false}/>))}
    {/* Edge stripes & runway edge lights */}
    {[-1,1].map(s=><Block key={'e'+s} x={rx} z={rz+s*(edge-0.15)} y={0.112} w={rw-0.32} h={0.013} d={0.079} c="#c7c5ad" shadow={false}/>)}
    {[-1,1].flatMap(s=>Array.from({length:Math.floor(rw/2.4)},(_,i)=><Block key={'l'+s+i} x={west+0.9+i*2.4} z={rz+s*(edge+0.14)} y={0.142} w={0.08} h={0.085} d={0.085} c="#e8d29c" shadow={false}/>))}
    {/* Approach light bars beyond each threshold */}
    {[-1,1].flatMap(s=>[1.2,2.3,3.4].map(d=><Block key={'a'+s+d} x={rx+s*(rw/2+d)} z={rz} y={0.13} w={0.1} h={0.08} d={1.6} c="#e8d29c" shadow={false}/>))}
  </>;
}

/** Mactan-Cebu Airport (MCIA)-inspired Tropical Wave Terminal:
 *  Sweeping bamboo/glulam-ribbed timber arch roofs, warm glazed concourse, deep tropical canopies,
 *  and glowing capiz-warm skylights — keeping runway, apron, pier & aircraft clearances untouched. */
function Terminal() {
  const [w,d]=airport.terminal.size;
  const glass=PH.mallGlass, white=PH.ivory, stone=PH.coral, roofBronze=PH.roofBronze, roofDark=PH.roofDark, warm=PH.capiz;
  const bamboo=PH.bamboo, molave=PH.molave, narra=PH.narra;
  return <>
    {/* Coral-Stone Terminal Terrace Plinth */}
    <Block y={0.12} w={w+0.8} h={0.24} d={d+0.8} c={PH.plinth}/>

    {/* === FLANKING EAST & WEST CONCOURSE WINGS (Bamboo-Ribbed Tropical Wave Roof) === */}
    {[-1,1].map(side=><group key={'wing'+side} position={[side*19.2,0,0]}>
      <Block y={1.38} w={17.4} h={2.35} d={d-0.5} c={stone}/>
      <Block y={1.35} z={(d-0.5)/2+0.04} w={16.2} h={1.82} d={0.1} c={glass} shadow={false}/>
      <Block y={1.35} z={-(d-0.5)/2-0.04} w={16.2} h={1.82} d={0.1} c={glass} shadow={false}/>
      {Array.from({length:8},(_,i)=><group key={i}>
        <Block x={-7.0+i*2.0} y={1.35} z={(d-0.5)/2+0.09} w={1.15} h={1.45} d={0.05} c={i%2===0?warm:PH.mallGlassLight} shadow={false}/>
        <Block x={-7.0+i*2.0} y={1.35} z={-(d-0.5)/2-0.09} w={1.15} h={1.45} d={0.05} c={i%2===1?warm:PH.mallGlassLight} shadow={false}/>
      </group>)}
      {/* Deep overhanging narra soffit & sculpted bamboo-ribbed curved roof waves */}
      <Block y={2.56} w={18.0} h={0.12} d={d+0.4} c={narra} shadow={false}/>
      <Block y={2.7} w={18.2} h={0.18} d={d+0.55} c={white}/>
      {/* 3 Gentle Mactan-Cebu Wave Arches along each concourse wing */}
      {[-5.6,0,5.6].map((wx,wi)=><group key={'wv'+wi} position={[wx,2.82,0]}>
        <mesh rotation={[Math.PI/2,0,0]} scale={[1.15,0.42,1]} material={material(roofBronze)} castShadow receiveShadow>
          <cylinderGeometry args={[2.75,2.75,d+0.25,18,1,false,Math.PI/2,Math.PI]}/>
        </mesh>
        {/* Warm Bamboo Glulam Arch Ribs framing each wave bay */}
        {[-2.8,0,2.8].map(rz=>(
          <mesh key={'br'+rz} position={[0,0.03,rz]} rotation={[0,0,0]} scale={[1.17,0.44,1]} material={material(bamboo)} castShadow>
            <torusGeometry args={[2.76,0.12,6,18,Math.PI]}/>
          </mesh>
        ))}
      </group>)}
      {/* Warm Skylight Spine down each concourse wing */}
      <Block y={3.85} w={14.6} h={0.12} d={1.4} c={warm} shadow={false}/>
      <Block y={3.96} w={14.8} h={0.07} d={1.55} c={roofDark}/>
      {/* Curbside tropical departures canopy */}
      <Block y={2.12} z={(d-0.5)/2+0.95} w={16.6} h={0.08} d={1.55} c={narra} shadow={false}/>
      <Block y={2.22} z={(d-0.5)/2+0.95} w={16.8} h={0.12} d={1.65} c={white}/>
      {[-6.5,0,6.5].map(cx=><Round key={cx} x={cx} y={1.12} z={(d-0.5)/2+1.55} r={0.1} h={2.05} c={molave} s={8}/>)}
    </group>)}

    {/* === GRAND CENTRAL MCIA-INSPIRED BAMBOO TIMBER ARCH ATRIUM === */}
    <Block y={1.95} w={21.6} h={3.55} d={d+0.55} c={white}/>
    <Block y={1.92} z={(d+0.55)/2+0.04} w={20.2} h={3.1} d={0.12} c={glass} shadow={false}/>
    <Block y={1.92} z={-(d+0.55)/2-0.04} w={20.2} h={3.1} d={0.12} c={glass} shadow={false}/>
    {Array.from({length:10},(_,i)=><group key={'cg'+i}>
      <Block x={-9.0+i*2.0} y={1.85} z={(d+0.55)/2+0.1} w={1.35} h={2.45} d={0.06} c={i%3===1?PH.mallGlassLight:warm} shadow={false}/>
      <Block x={-9.0+i*2.0} y={1.85} z={-(d+0.55)/2-0.1} w={1.35} h={2.45} d={0.06} c={i%3===0?PH.mallGlassLight:warm} shadow={false}/>
      <Block x={-10.0+i*2.0} y={1.92} z={(d+0.55)/2+0.12} w={0.12} h={3.1} d={0.1} c={molave}/>
    </group>)}
    {/* Grand Narra Soffit & 3 Sweeping Soaring Bamboo-Glulam Arches */}
    <Block y={3.76} w={22.4} h={0.14} d={d+1.2} c={narra} shadow={false}/>
    <Block y={3.9} w={22.8} h={0.22} d={d+1.35} c={white}/>
    {[-7.0,0,7.0].map((ax,ai)=><group key={'ma'+ai} position={[ax,4.0,0]}>
      <mesh rotation={[Math.PI/2,0,0]} scale={[1.08,0.62,1]} material={material(ai===1?narra:roofBronze)} castShadow receiveShadow>
        <cylinderGeometry args={[3.55,3.55,d+1.15,22,1,false,Math.PI/2,Math.PI]}/>
      </mesh>
      {[-3.4,-1.7,0,1.7,3.4].map(rz=>(
        <mesh key={'gr'+rz} position={[0,0.03,rz]} scale={[1.1,0.64,1]} material={material(bamboo)} castShadow>
          <torusGeometry args={[3.58,0.14,6,22,Math.PI]}/>
        </mesh>
      ))}
    </group>)}
    {/* Warm Glowing Atrium Ridge Skylight */}
    <Block y={4.82} w={17.4} h={0.16} d={2.55} c={warm} shadow={false}/>
    <Block y={4.96} w={17.8} h={0.08} d={2.75} c={PH.gold}/>

    {/* Grand Tropical Timber & White Entry Canopy Portico */}
    <Block y={2.55} z={(d+0.55)/2+1.35} w={13.4} h={0.1} d={2.35} c={narra} shadow={false}/>
    <Block y={2.66} z={(d+0.55)/2+1.35} w={13.6} h={0.16} d={2.45} c={white}/>
    <Block y={2.76} z={(d+0.55)/2+1.35} w={11.8} h={0.06} d={1.6} c={PH.mallGlassLight} shadow={false}/>
    {[-5.6,-2.2,2.2,5.6].map(cx=><Round key={'cp'+cx} x={cx} y={1.35} z={(d+0.55)/2+2.3} r={0.14} h={2.5} c={molave} s={8}/>)}

    {/* Clean Ground-Level Departures Drop-Off Boulevard */}
    <Block y={0.08} z={d/2+2.75} w={54} h={0.06} d={2.45} c="#6d7573" shadow={false}/>
    {Array.from({length:14},(_,i)=><Block key={'dash'+i} x={-23.5+i*3.6} y={0.115} z={d/2+2.75} w={1.35} h={0.015} d={0.08} c="#e6dfc4" shadow={false}/>)}
    {[-1.5,-0.9,-0.3,0.3,0.9,1.5].map(cx=><Block key={'cw'+cx} x={cx} y={0.118} z={d/2+2.75} w={0.28} h={0.015} d={2.1} c={white} shadow={false}/>)}

    {/* Central Concourse Pier */}
    <Block y={1.25} z={-d/2-3.6} w={3.2} h={1.95} d={7.4} c={glass}/>
    <Block y={1.3} z={-d/2-3.6} w={3.3} h={0.75} d={6.4} c={warm} shadow={false}/>
    <Block y={2.32} z={-d/2-3.6} w={3.55} h={0.2} d={7.7} c={white}/>
    <Block y={2.46} z={-d/2-3.6} w={1.55} h={0.1} d={6.2} c={roofBronze}/>
    <Round y={1.25} z={-d/2-7.2} r={1.8} h={1.95} c={glass} s={20}/>
    <Round y={1.3} z={-d/2-7.2} r={1.85} h={0.75} c={warm} s={20}/>
    <Round y={2.34} z={-d/2-7.2} r={2.0} h={0.2} c={white} s={20}/>
    <Round y={2.62} z={-d/2-7.2} r={0.55} r2={1.45} h={0.42} c={roofBronze} s={16}/>
  </>;
}

function JetBridge({length,angle=0}:{length:number;angle?:number}) {
  return <group rotation={[0,angle,0]}>
    <Block y={1.0} z={-length/2} w={0.55} h={0.52} d={length} c="#d9dad2"/>
    <Block y={1.0} z={-length/2} w={0.57} h={0.12} d={length} c="#7b9aa0" shadow={false}/>
    <Round y={0.5} z={-length+0.3} r={0.08} h={1.0} c="#6d7876" s={6}/>
    <Block y={1.0} z={-length-0.1} w={0.75} h={0.62} d={0.4} c="#c4c8bf"/>
  </group>;
}

function ControlTower() {
  return <>
    <Block y={0.6} w={3.2} h={1.2} d={3.2} c={PH.coral}/>
    <Round y={6.6} r={0.62} r2={0.86} h={11} c={PH.plaster} s={14}/>
    {[3,5.5,8].map(y=><Round key={y} y={y} r={0.8} h={0.08} c={PH.molave} s={14}/>)}
    <Round y={12.35} r={1.55} r2={0.8} h={0.6} c={PH.narra} s={12}/>
    <Round y={13.1} r={1.6} r2={1.45} h={0.9} c={PH.glassTeal} s={12}/>
    <Round y={13.65} r={1.78} h={0.2} c={PH.ivory} s={12}/>
    <Round y={13.95} r={0.9} r2={1.3} h={0.4} c={PH.roofBronze} s={12}/>
    <Round y={14.75} r={0.05} h={1.2} c="#6d7772" s={6}/>
    {/* Rotating-radar bar */}
    <Block x={-1.0} y={14.3} w={0.9} h={0.08} d={0.22} c="#6d7772"/>
  </>;
}

function Hangar({size}:{size:Point}) {
  const [w,d]=size,arches=12;
  return <>
    <Block y={1.35} w={w} h={2.7} d={d} c="#b9bdb2"/>
    {/* Barrel-vaulted roof */}
    {Array.from({length:arches},(_,i)=>{
      const a0=Math.PI*i/arches,a1=Math.PI*(i+1)/arches,r=d/2;
      const z0=-Math.cos(a0)*r,z1=-Math.cos(a1)*r,y0=2.7+Math.sin(a0)*r*0.38,y1=2.7+Math.sin(a1)*r*0.38;
      return <Block key={i} z={(z0+z1)/2} y={(y0+y1)/2} w={w+0.2} h={0.18} d={Math.hypot(z1-z0,y1-y0)+0.03} rx={-Math.atan2(y1-y0,z1-z0)} c={i%2?'#7d9496':'#728a8b'}/>;
    })}
    {/* Giant apron-facing doors (north) */}
    <Block y={1.25} z={-d/2-0.04} w={w-1.2} h={2.3} d={0.1} c="#5a6b6c"/>
    {Array.from({length:6},(_,i)=><Block key={'d'+i} x={-w/2+0.6+(i+0.5)*(w-1.2)/6} y={1.25} z={-d/2-0.1} w={0.06} h={2.3} d={0.05} c="#8a9798"/>)}
    <Block y={2.55} z={-d/2-0.08} w={w*0.45} h={0.3} d={0.05} c="#3b5e7c"/>
  </>;
}

function CargoTerminal({size}:{size:Point}) {
  const [w,d]=size;
  return <>
    <Block y={1.0} w={w} h={2.0} d={d} c="#c3c0b2"/>
    <Block y={2.06} w={w+0.2} h={0.12} d={d+0.2} c="#e0dccf"/>
    {Array.from({length:5},(_,i)=><Block key={i} x={-w/2+0.9+i*1.8} y={0.75} z={-d/2-0.04} w={1.2} h={1.3} d={0.08} c="#6b7778"/>)}
    <Block y={1.65} z={-d/2-0.06} w={w-1} h={0.22} d={0.05} c="#c45147"/>
    {[-2.5,0,2.5].map((x,i)=><Block key={'c'+x} x={x} y={0.5} z={-d/2-1.4} w={1.6} h={0.75} d={0.9} c={['#b56a52','#4b8387','#d4a048'][i]}/>)}
  </>;
}

function ParkingGarage({w,d}:{w:number;d:number}) {
  const colors=['#537980','#d5b679','#a47458','#b9c2b2','#c66b53','#71898d'];
  return <>
    {[0.08,0.82,1.56,2.3].map((y,level)=><group key={y}>
      <Block y={y} w={w} h={0.12} d={d} c={level===3?'#9fa59c':'#8e948b'}/>
      {level>0&&<Block y={y+0.22} z={d/2-0.05} w={w} h={0.26} d={0.08} c="#d8d3c4"/>}
      {level>0&&<Block y={y+0.22} z={-d/2+0.05} w={w} h={0.26} d={0.08} c="#d8d3c4"/>}
      {Array.from({length:Math.floor(w/1.6)},(_,i)=>(i+level)%3!==0&&<Block key={i} x={-w/2+0.8+i*1.6} y={y+0.22} z={(i%2?0.8:-0.8)} w={0.62} h={0.26} d={1.15} c={colors[(i+level)%colors.length]}/>)}
    </group>)}
    {[-w/2+0.3,0,w/2-0.3].flatMap(x=>[-d/2+0.3,d/2-0.3].map(z=><Block key={x+':'+z} x={x} y={1.2} z={z} w={0.22} h={2.3} d={0.22} c="#c9c4b4"/>))}
    <Block x={w/2-1} y={1.4} w={1.4} h={2.8} d={1.4} c="#d6d1c2"/>
  </>;
}

function GroundCrew({x,z,angle=0}:{x:number;z:number;angle?:number}) {
  return <group position={[x,0,z]} rotation={[0,angle,0]}>
    {/* Baggage tug + 2 carts */}
    <Block y={0.2} w={0.42} h={0.28} d={0.62} c="#e4bd71"/>
    {[0.75,1.45].map(cz=><Block key={cz} y={0.2} z={cz} w={0.46} h={0.24} d={0.56} c="#8d9a9b"/>)}
  </group>;
}

const parkedPlanes:{x:number;z:number;angle:number;tail:string;body:string;bridge:number}[]=(()=>{
  const [tx,tz]=airport.terminal.at,face=tz-airport.terminal.size[1]/2;
  const liveries=[['#3b5e7c','#f0efe6'],['#b84c42','#f4efe2'],['#4b8387','#eef1e8'],['#d4a048','#f2ede2'],['#5d4b7a','#f1efe8'],['#2f6f5a','#f3f0e6']];
  const front=[31,38,45,52,75,82,89,96].map((x,i)=>({x,z:face-3.75,angle:0,tail:liveries[i%6][0],body:liveries[i%6][1],bridge:x>tx-28&&x<tx+28?1.5:0}));
  const pier=[-1,1].map((s,i)=>({x:tx+s*4.65,z:face-4.55,angle:-s*Math.PI/2,tail:liveries[(i+3)%6][0],body:liveries[(i+3)%6][1],bridge:0.95}));
  return [...front,...pier];
})();
const planeScale=1.22;

export function RegionalAirport({night,motion,mobile=false}:{night:boolean;motion:boolean;mobile?:boolean}) {
  const taxiA=useRef<Group>(null),taxiB=useRef<Group>(null);
  useFrame(({clock})=>{
    const t=motion?clock.elapsedTime*1.02:0;
    placeOnLoop(taxiA.current,t+8);
    placeOnLoop(taxiB.current,t+8+circumference/2);
  });
  const runways=[airport.runway,airport.runway2];
  const park=airport.parking,[tx,tz]=airport.terminal.at,[ax,az]=airport.apron.at;
  const [hx,hz]=airport.hangars[0].at,[cx,cz]=airport.hangars[1].at;
  return <>
    <PlanSurface polygons={airportGround} color={turf} y={0.037}/>
    <PlanSurface polygons={apronSurface} color="#a9ac9f" y={0.075}/>
    <PlanSurface polygons={taxiSurfaces} color="#656e6d" y={0.075}/>
    <PlanSurface polygons={taxiMarkings} color="#dac183" y={0.109}/>
    {runways.map((r,i)=><group key={i}>
      <InfrastructureSign text={i?'09R':'09L'} x={r.at[0]-r.size[0]/2+4.0} y={0.133} z={r.at[1]} width={1.9} height={0.95} ground angle={Math.PI/2}/>
      <InfrastructureSign text={i?'27L':'27R'} x={r.at[0]+r.size[0]/2-4.0} y={0.133} z={r.at[1]} width={1.9} height={0.95} ground angle={-Math.PI/2}/>
    </group>)}
    <StaticGeometry>
      {runways.map((r,i)=><RunwayMarkings key={i} runway={r}/>)}
      {/* Taxiway centerline lights */}
      {airport.taxiway.flatMap(([a,b],i)=>Array.from({length:Math.max(1,Math.floor(distance(a,b)/1.8))},(_,j)=>{
        const t=(j+0.25)/Math.max(1,Math.floor(distance(a,b)/1.8));
        return <Block key={i+':'+j} x={MathUtils.lerp(a[0],b[0],t)+(a[0]===b[0]?0.9:0)} z={MathUtils.lerp(a[1],b[1],t)+(a[1]===b[1]?0.9:0)}
          y={0.122} w={0.074} h={0.066} d={0.075} c="#6ca6b5" shadow={false}/>;
      }))}
      {/* Apron gate stand markings */}
      {parkedPlanes.map((p,i)=><Block key={'stand'+i} x={p.x} z={p.z} y={0.112} w={p.angle?3.6:0.08} h={0.012} d={p.angle?0.08:3.6} c="#e3c770" shadow={false}/>)}
      <group position={[tx,0,tz]}><Terminal/></group>
      {/* Jet bridges from terminal face & concourse pier */}
      {parkedPlanes.filter(p=>p.bridge>0).map((p,i)=><group key={'jb'+i} position={p.angle?[tx+Math.sign(p.x-tx)*1.5,0,p.z+0.55]:[p.x-0.65,0,tz-airport.terminal.size[1]/2]}>
        <JetBridge length={p.bridge} angle={p.angle?(p.x<tx?Math.PI/2:-Math.PI/2):0}/>
      </group>)}
      {/* Parked commercial airliners */}
      {parkedPlanes.map((p,i)=><group key={'pl'+i} position={[p.x,0.14,p.z]} rotation={[0,p.angle,0]} scale={planeScale}>
        <Plane color={p.body} tail={p.tail}/>
      </group>)}
      {/* Ground service equipment on the apron */}
      {[[34.5,-88.8],[48.5,-88.8],[78.5,-88.8],[92.5,-88.8]].map(([gx,gz],i)=><GroundCrew key={i} x={gx} z={gz} angle={i%2?Math.PI/2:0}/>)}
      {[[41.5,-90.6],[85.5,-90.6]].map(([fx,fz],i)=><group key={'fuel'+i} position={[fx,0,fz]} rotation={[0,Math.PI/2,0]}>
        <Block y={0.32} w={0.6} h={0.5} d={1.6} c="#e8e4d6"/><Block y={0.32} z={0.95} w={0.58} h={0.42} d={0.4} c="#c45147"/>
      </group>)}
      <group position={[airport.tower.at[0],0,airport.tower.at[1]]}><ControlTower/></group>
      {/* ASR radar dome beside the tower */}
      <group position={[15.0,0,-86.5]}>
        <Block y={0.6} w={1.5} h={1.2} d={1.5} c="#b6baa9"/>
        <Round y={1.75} r={0.9} h={1.1} c="#eeeae0" s={14}/>
      </group>
      <group position={[hx,0,hz]}><Hangar size={airport.hangars[0].size}/></group>
      <group position={[cx,0,cz]}><CargoTerminal size={airport.hangars[1].size}/></group>
      {/* Aviation fuel farm */}
      <group position={[106.5,0,-71.4]}>
        <Block y={0.08} w={11} h={0.14} d={3.6} c="#9e9f91"/>
        {[-3.9,-1.3,1.3,3.9].map(fx=><group key={fx} position={[fx,0,0]}>
          <Round y={0.85} r={1.05} h={1.55} c="#e7e3d4" s={16}/>
          <Round y={1.2} r={1.07} h={0.14} c="#c45147" s={16}/>
          <Round y={1.66} r={1.0} h={0.1} c="#c4c7bc" s={16}/>
        </group>)}
      </group>
      {/* Landside: surface car park, multi-storey garage & forecourt plaza */}
      <Block x={park.at[0]} z={park.at[1]} y={0.057} w={park.size[0]} d={park.size[1]} h={0.042} c="#717a76" shadow={false}/>
      {Array.from({length:13},(_,i)=><Block key={'ps'+i} x={park.at[0]-7.2+i*1.2} z={park.at[1]} y={0.102} w={0.049} h={0.015} d={park.size[1]-0.4} c="#e0d6bb" shadow={false}/>)}
      {Array.from({length:12},(_,i)=>i%3!==1&&<group key={'pc'+i} position={[park.at[0]-6.6+i*1.2,0,park.at[1]+(i%2?0.85:-0.85)]}>
        <Block y={0.25} w={0.62} h={0.3} d={1.2} c={['#537980','#d5b679','#a47458','#b9c2b2','#c66b53'][i%5]}/>
        <Block y={0.44} w={0.55} h={0.18} d={0.62} c="#587780"/>
      </group>)}
      <group position={[84.5,0,-71.0]}><ParkingGarage w={18} d={3.8}/></group>
      <Block x={tx} z={-70.6} y={0.06} w={12.5} h={0.05} d={5.2} c="#d6ccb3" shadow={false}/>
      {[-5,-2.5,2.5,5].map((fx,i)=><group key={'flag'+fx} position={[tx+fx,0,-69.0]}>
        <Round y={1.5} r={0.04} h={3.0} c="#e8e4d8" s={6}/>
        <Block x={0.36} y={2.7} w={0.7} h={0.42} d={0.04} c={['#2f5fa8','#c4453c','#3f8f6a','#d4a048'][i]}/>
      </group>)}
      {/* Landscaped verges & boundary trees on the landside */}
      {[24,30,36,54,58,69,73,95,99].map((x,i)=><group key={'tree'+x} position={[x,0,-68.8+(i%2)*0.2]}>
        <Round y={0.6} r={0.1} h={1.1} c="#725842" s={6}/>
        <mesh position={[0,1.35,0]} material={material(i%2?'#6d9258':'#88a466')} castShadow><icosahedronGeometry args={[0.6,1]}/></mesh>
      </group>)}
    </StaticGeometry>
    <group position={[tx,0,tz]}>
      <Block y={3.92} z={airport.terminal.size[1]/2+0.92} w={15.2} h={0.68} d={0.14} c="#2c4959"/>
      <InfrastructureSign text="CELERES INTERNATIONAL AIRPORT" y={3.94} z={airport.terminal.size[1]/2+1.02} width={14.4} height={0.72}/>
    </group>
    <group ref={taxiA} scale={planeScale}><Plane color="#e7ebdf" tail="#3b5e7c" night={night} taxiing/></group>
    <group ref={taxiB} scale={planeScale}><Plane color="#f3eee2" tail="#c4453c" night={night} taxiing/></group>
    {night&&<group>
      {/* Control tower red aviation beacon & glowing ATC observation cab */}
      <mesh position={[airport.tower.at[0],15.4,airport.tower.at[1]]}><sphereGeometry args={[0.14,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
      <mesh position={[airport.tower.at[0],13.1,airport.tower.at[1]]}><cylinderGeometry args={[1.64,1.5,0.72,12]}/><meshBasicMaterial color="#ffe4a3" transparent opacity={0.55}/></mesh>
      {/* Full-length illuminated terminal skylight strips & architectural night uplighting */}
      <mesh position={[tx,4.96,tz]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[17.2,2.4]}/><meshBasicMaterial color="#ffe4a3" transparent opacity={0.8}/></mesh>
      {[-19.2,19.2].map(wx=><mesh key={'ws'+wx} position={[tx+wx,4.02,tz]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[14.2,1.25]}/><meshBasicMaterial color="#ffe4a3" transparent opacity={0.72}/></mesh>)}
      <mesh position={[tx,2.81,tz+airport.terminal.size[1]/2+1.62]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[11.8,1.55]}/><meshBasicMaterial color="#9ee3dc" transparent opacity={0.45}/></mesh>
      {parkedPlanes.map((p,i)=><group key={'nl'+i} position={[p.x,0.14,p.z]} rotation={[0,p.angle,0]} scale={planeScale}>
        <mesh position={[2.22,0.56,-0.55]}><sphereGeometry args={[0.07,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
        <mesh position={[-2.22,0.56,-0.55]}><sphereGeometry args={[0.07,8,8]}/><meshBasicMaterial color="#32d74b"/></mesh>
        <mesh position={[0,1.5,-1.58]}><sphereGeometry args={[0.065,8,8]}/><meshBasicMaterial color="#fffbe6"/></mesh>
      </group>)}
      {!mobile&&<>
        {runways.map((r,i)=><pointLight key={i} position={[r.at[0],3,r.at[1]]} color="#ffe09e" intensity={18} distance={26} decay={2}/>)}
        {/* 5 balanced warm lights illuminating the entire 56-unit terminal & drop-off forecourt */}
        {[-22,-11,0,11,22].map(dx=><pointLight key={'tl'+dx} position={[tx+dx,5.5,tz+4.5]} color="#ffdf96" intensity={28} distance={22} decay={2}/>)}
        <pointLight position={[ax-22,4.5,az]} color="#cfe8f5" intensity={24} distance={22} decay={2}/>
        <pointLight position={[ax,4.5,az]} color="#cfe8f5" intensity={24} distance={22} decay={2}/>
        <pointLight position={[ax+22,4.5,az]} color="#cfe8f5" intensity={24} distance={22} decay={2}/>
      </>}
    </group>}
  </>;
}
