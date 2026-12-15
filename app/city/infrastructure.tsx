import clipping, { type Polygon } from 'polygon-clipping';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, Group, MathUtils, SRGBColorSpace } from 'three';
import { Block, Gable, material, Round } from './architecture';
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
      {/* Golden sandy beach terrace along the western/central waterfront */}
      <Block x={-26} z={41.45} y={-0.58} w={88} d={3.4} h={0.14} c="#dfd0a7" shadow={false}/>
      <Block x={-26} z={43.25} y={-0.615} w={86} d={1.4} h={0.08} c="#c7bc95" shadow={false}/>
      {/* Beach umbrellas & coastal boulders */}
      {[-62,-54,-45,-25,-16,-6,4,14].map((x,i)=><group key={x} position={[x,-0.48,41.6+(i%2)*0.45]}>
        <Round y={0.55} r={0.035} h={1.05} c="#7a6852" s={6}/>
        <Round y={1.08} r={0.1} r2={0.85} h={0.28} c={['#c65a4e','#4a8594','#d8a94e','#679678'][i%4]} s={8}/>
        <Block x={0.72} y={0.1} w={0.45} h={0.09} d={0.95} c="#efe6cf"/>
      </group>)}
      {/* Wooden scenic waterfront pier */}
      <Boardwalk x={-34} z={44.6} w={2.35} d={8.2} y={-0.24}/>
      <Round x={-34} z={48.6} y={-0.05} r={1.85} h={0.18} c="#9e8061" s={10}/>
      <Round x={-34} z={48.6} y={0.95} r={0.14} r2={1.65} h={0.72} c="#557985" s={8}/>
      {[-0.95,0.95].flatMap(px=>[-0.95,0.95].map(pz=><Round key={px+':'+pz} x={-34+px} z={48.6+pz} y={0.35} r={0.07} h={1.1} c="#d9cfb8" s={6}/>))}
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
  useFrame(({clock})=>{if(shimmer.current&&motion)shimmer.current.position.x=Math.sin(clock.elapsedTime*0.59)*0.19;});
  return <>
    <PlanSurface polygons={lakeBank} color="#a7aa7b" y={0.023}/>
    <PlanSurface polygons={lakePath} color="#bfb38c" y={0.044}/>
    <PlanSurface polygons={[[lakeOutline]]} color={water} y={0.007}/>
    <StaticGeometry>
      <Boardwalk x={lake.dock[0]-Math.sin(lake.dockAngle)*1.55} z={lake.dock[1]-Math.cos(lake.dockAngle)*1.55} w={1.2} d={3.45} y={0.17} angle={lake.dockAngle}/>
      {lake.boats.map(([x,z],i)=><Rowboat key={x} x={x} z={z} heading={i*1.06+0.43} color={i?'#b97e61':'#e2c295'}/>)}
      {streetFurniture.lakesideTables.map(([x,z])=><group key={x} position={[x,0,z]}>
        <Block y={0.51} w={1.16} h={0.11} d={0.65} c="#aa8460"/>
        <Block y={0.26} w={0.18} h={0.53} d={0.17} c="#685a47"/>
        {[-1,1].map(side=><Block key={side} z={side*0.58} y={0.31} w={1.16} h={0.11} d={0.26} c="#bf976a"/>)}
      </group>)}
      {publicSpaces.lakeShelters.map(([x,z],i)=><group key={x} position={[x,0.055,z]}>
        <Round y={0.16} r={1.38} h={0.23} c="#c8ad8d" s={8}/>
        {Array.from({length:6},(_,j)=>{
          const angle=j*Math.PI/3;
          return <Round key={j} x={Math.cos(angle)*1.01} z={Math.sin(angle)*1.01} y={0.94} r={0.067} h={1.51} c="#a98f69" s={7}/>;
        })}
        <Round y={1.88} r={0.15} r2={1.51} h={0.76} c={i===0?'#a16958':'#7e947a'} s={8}/>
      </group>)}
    </StaticGeometry>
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

/** Modern international terminal: glass hall, white departures deck, triple-vault wave roof, central concourse pier. */
function Terminal() {
  const [w,d]=airport.terminal.size,glass='#5f8d96',white='#ece8dc',steel='#c8ccc4';
  const vaults=42,vaultSpan=w/3;
  const roofY=(x:number)=>3.25+0.85*Math.abs(Math.sin(Math.PI*(x+w/2)/vaultSpan));
  return <>
    <Block y={0.12} w={w+0.6} h={0.22} d={d+0.6} c="#cfcabb"/>
    {/* Arrivals hall (glass) & departures level (white cladding + ribbon glazing) */}
    <Block y={1.12} w={w-0.6} h={1.85} d={d-0.4} c={glass}/>
    <Block y={2.48} w={w-1.2} h={0.92} d={d-0.7} c={white}/>
    <Block y={2.48} z={d/2-0.33} w={w-2.4} h={0.5} d={0.06} c="#76a0a3" shadow={false}/>
    <Block y={2.48} z={-d/2+0.33} w={w-2.4} h={0.5} d={0.06} c="#76a0a3" shadow={false}/>
    {Array.from({length:28},(_,i)=><group key={'m'+i}>
      <Block x={-w/2+1.3+i*((w-2.6)/27)} y={1.12} z={d/2-0.18} w={0.09} h={1.85} d={0.07} c={steel}/>
      <Block x={-w/2+1.3+i*((w-2.6)/27)} y={1.12} z={-d/2+0.18} w={0.09} h={1.85} d={0.07} c={steel}/>
      <Block x={-w/2+1.3+i*((w-2.6)/27)+0.95} y={1.0} z={d/2-0.16} w={1.2} h={0.75} d={0.05} c={i%4===1?'#cbb882':'#76a0a3'} shadow={false}/>
    </group>)}
    {/* Signature triple-vault wave roof with deep overhanging eaves */}
    {Array.from({length:vaults},(_,i)=>{
      const x0=-w/2-0.6+i*(w+1.2)/vaults,x1=x0+(w+1.2)/vaults;
      const y0=roofY(Math.max(-w/2,Math.min(w/2,x0))),y1=roofY(Math.max(-w/2,Math.min(w/2,x1)));
      const len=Math.hypot(x1-x0,y1-y0);
      return <Block key={'r'+i} x={(x0+x1)/2} y={(y0+y1)/2} w={len+0.04} h={0.2} d={d+2.2} rz={Math.atan2(y1-y0,x1-x0)} c={i%2?'#f2efe6':'#e8e4d8'}/>;
    })}
    {/* Tree-like steel roof columns along the landside */}
    {[-24,-15,-6,6,15,24].map(x=><group key={'col'+x} position={[x,0,d/2+0.75]}>
      <Round y={1.6} r={0.12} h={3.1} c={steel} s={8}/>
      {[-1,1].map(s=><Block key={s} x={s*0.38} y={3.0} w={0.08} h={0.9} d={0.08} rz={-s*0.55} c={steel}/>)}
    </group>)}
    {/* Departures curbside canopy & elevated departures roadway */}
    <Block y={2.05} z={d/2+1.0} w={42} h={0.12} d={1.9} c="#f2efe6"/>
    <Block y={1.62} z={d/2+2.75} w={44} h={0.26} d={2.3} c="#7a817f"/>
    <Block y={1.79} z={d/2+1.68} w={44} h={0.12} d={0.07} c="#d8d3c4"/>
    <Block y={1.79} z={d/2+3.86} w={44} h={0.12} d={0.07} c="#d8d3c4"/>
    {Array.from({length:12},(_,i)=><Block key={'dash'+i} x={-20+i*3.65} y={1.76} z={d/2+2.75} w={1.2} h={0.02} d={0.07} c="#e6dfc4" shadow={false}/>)}
    {[-20,-12,-4,4,12,20].map(x=><Round key={'pier'+x} x={x} y={0.75} z={d/2+2.75} r={0.22} h={1.5} c="#bdb8aa" s={8}/>)}
    {/* Ramps down to ground level at both ends */}
    {[-1,1].map(s=><Block key={'ramp'+s} x={s*25.3} y={0.82} z={d/2+2.75} w={6.8} h={0.2} d={2.3} rz={s*0.24} c="#7a817f"/>)}
    {/* Central concourse pier with glass gate lounges & rotunda */}
    <Block y={1.25} z={-d/2-3.6} w={3.0} h={1.9} d={7.4} c={glass}/>
    <Block y={2.28} z={-d/2-3.6} w={3.3} h={0.18} d={7.7} c="#f2efe6"/>
    <Round y={1.25} z={-d/2-7.2} r={1.7} h={1.9} c={glass} s={20}/>
    <Round y={2.3} z={-d/2-7.2} r={1.85} r2={1.9} h={0.2} c="#f2efe6" s={20}/>
    <Round y={2.6} z={-d/2-7.2} r={0.5} r2={1.4} h={0.45} c="#e8e4d8" s={16}/>
    {/* Rooftop skylights */}
    {[-18,0,18].map(x=><Block key={'sky'+x} x={x} y={roofY(x)+0.16} w={4.5} h={0.08} d={2.2} c="#8fb8bb" shadow={false}/>)}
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
    <Block y={0.6} w={3.2} h={1.2} d={3.2} c="#c9c6b6"/>
    <Round y={6.6} r={0.62} r2={0.86} h={11} c="#e4e0d2" s={14}/>
    {[3,5.5,8].map(y=><Round key={y} y={y} r={0.8} h={0.08} c="#9fb4b6" s={14}/>)}
    <Round y={12.35} r={1.55} r2={0.8} h={0.6} c="#d8d5c8" s={12}/>
    <Round y={13.1} r={1.6} r2={1.45} h={0.9} c="#4c7484" s={12}/>
    <Round y={13.65} r={1.78} h={0.2} c="#ece8dc" s={12}/>
    <Round y={13.95} r={0.9} r2={1.3} h={0.4} c="#d8d5c8" s={12}/>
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

export function RegionalAirport({night,motion}:{night:boolean;motion:boolean}) {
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
      <Block y={3.0} z={airport.terminal.size[1]/2+0.12} w={14} h={0.6} d={0.13} c="#36576a"/>
      <InfrastructureSign text="CELERES INTERNATIONAL AIRPORT" y={3.02} z={airport.terminal.size[1]/2+0.2} width={13.4} height={0.66}/>
    </group>
    <group ref={taxiA} scale={planeScale}><Plane color="#e7ebdf" tail="#3b5e7c" night={night} taxiing/></group>
    <group ref={taxiB} scale={planeScale}><Plane color="#f3eee2" tail="#c4453c" night={night} taxiing/></group>
    {night&&<group>
      {/* Control tower beacon, apron floodlights & parked aircraft nav lights */}
      <mesh position={[airport.tower.at[0],15.4,airport.tower.at[1]]}><sphereGeometry args={[0.14,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
      {parkedPlanes.map((p,i)=><group key={'nl'+i} position={[p.x,0.14,p.z]} rotation={[0,p.angle,0]} scale={planeScale}>
        <mesh position={[2.22,0.56,-0.55]}><sphereGeometry args={[0.07,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
        <mesh position={[-2.22,0.56,-0.55]}><sphereGeometry args={[0.07,8,8]}/><meshBasicMaterial color="#32d74b"/></mesh>
        <mesh position={[0,1.5,-1.58]}><sphereGeometry args={[0.065,8,8]}/><meshBasicMaterial color="#fffbe6"/></mesh>
      </group>)}
      {runways.map((r,i)=><pointLight key={i} position={[r.at[0],3,r.at[1]]} color="#ffe09e" intensity={18} distance={26} decay={2}/>)}
      <pointLight position={[tx,5,tz+5]} color="#ffd98a" intensity={30} distance={24} decay={2}/>
      <pointLight position={[ax-20,4,az]} color="#cfe8f5" intensity={22} distance={20} decay={2}/>
      <pointLight position={[ax+20,4,az]} color="#cfe8f5" intensity={22} distance={20} decay={2}/>
    </group>}
  </>;
}
