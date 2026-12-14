import clipping, { type Polygon } from 'polygon-clipping';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Group, MathUtils, SRGBColorSpace } from 'three';
import { Block, Gable, Round } from './architecture';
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
const runwayOutline=airportRectangle(airport.runway);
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

function Plane({color='#f3eddb'}:{color?:string}) {
  return <>
    <Round y={0.65} r={0.41} r2={0.35} h={3.46} rx={Math.PI/2} s={10} c={color}/>
    <mesh position={[0,0.65,1.78]} rotation={[Math.PI/2,0,0]} castShadow><coneGeometry args={[0.419,0.68,10]}/><meshStandardMaterial color={color}/></mesh>
    <Block y={0.78} z={1.62} w={0.64} h={0.14} d={0.33} c="#496c7b"/>
    {[-1,1].map(side=><group key={side}>
      <Block x={side*1.26} z={-0.12} y={0.51} w={2.12} h={0.12} d={0.69} ry={side*0.43} c={color}/>
      <Block x={side*0.75} z={0.08} y={0.42} w={0.35} h={0.33} d={0.63} c="#bcc7c0"/>
      <Block x={side*0.53} z={-1.35} y={0.76} w={0.95} h={0.085} d={0.4} ry={side*0.35} c="#a7c4bf"/>
      {Array.from({length:6},(_,i)=><Block key={i} x={side*0.39} y={0.72} z={1-i*0.34} w={0.05} h={0.13} d={0.13} c="#527382" shadow={false}/>)}
      <Round x={side*0.55} y={0.24} z={-0.16} r={0.12} h={0.14} rx={Math.PI/2} s={8} c="#485454"/>
    </group>)}
    <Block y={1.04} z={-1.37} w={0.13} h={0.89} d={0.56} rx={-0.38} c="#668e91"/>
  </>;
}

const loop=[...airport.taxiLoop,airport.taxiLoop[0]];
const legs=loop.slice(1).map((p,i)=>distance(loop[i],p));
const circumference=legs.reduce((sum,v)=>sum+v,0);
export function RegionalAirport({night,motion}:{night:boolean;motion:boolean}) {
  const plane=useRef<Group>(null);
  useFrame(({clock})=>{
    if(!plane.current)return;
    let along=((motion?clock.elapsedTime*1.02:0)+8)%circumference;
    let leg=0;
    while(along>legs[leg]){along-=legs[leg];leg++;}
    const a=loop[leg],b=loop[leg+1],t=along/legs[leg];
    plane.current.position.set(MathUtils.lerp(a[0],b[0],t),0.13,MathUtils.lerp(a[1],b[1],t));
    plane.current.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  });
  const runway=airport.runway;
  const runwayWest=runway.at[0]-runway.size[0]/2, runwayEast=runway.at[0]+runway.size[0]/2;
  const edge=runway.size[1]/2;
  const park=airport.parking;
  return <>
    <PlanSurface polygons={airportGround} color={turf} y={0.037}/>
    <PlanSurface polygons={apronSurface} color="#a4a89b" y={0.075}/>
    <PlanSurface polygons={taxiSurfaces} color="#656e6d" y={0.075}/>
    <PlanSurface polygons={taxiMarkings} color="#dac183" y={0.109}/>
    <InfrastructureSign text="09" x={runwayWest+4.12} y={0.133} z={runway.at[1]} width={1.45} height={0.99} ground angle={Math.PI/2}/>
    <InfrastructureSign text="27" x={runwayEast-4.12} y={0.133} z={runway.at[1]} width={1.45} height={0.99} ground angle={-Math.PI/2}/>
    <StaticGeometry>
      <Block x={runway.at[0]} z={runway.at[1]} y={0.094} w={runway.size[0]} d={runway.size[1]} h={0.02} c="#485354" shadow={false}/>
      <Block x={airport.parking.at[0]} z={airport.parking.at[1]} y={0.057} w={airport.parking.size[0]} d={airport.parking.size[1]} h={0.042} c="#717a76" shadow={false}/>
      {Array.from({length:Math.floor((runway.size[0]-12)/2.31)},(_,i)=><Block key={i} x={runwayWest+6.7+i*2.31} z={runway.at[1]} y={0.112} w={0.9} h={0.014} d={0.093} c="#ece5cc" shadow={false}/>)}
      {[-1,1].flatMap(s=>Array.from({length:8},(_,i)=><Block key={s+':'+i} x={runway.at[0]+s*(runway.size[0]/2-1.15)} z={runway.at[1]+(i-3.5)*0.45} y={0.117} w={1.34} h={0.018} d={0.13} c="#efe8ce" shadow={false}/>))}
      {[-1,1].map(s=><Block key={s} x={runway.at[0]} z={runway.at[1]+s*(edge-0.15)} y={0.112} w={runway.size[0]-0.32} h={0.013} d={0.079} c="#c7c5ad" shadow={false}/>)}
      {[-1,1].flatMap(s=>Array.from({length:Math.floor(runway.size[0]/1.61)},(_,i)=><Block key={s+':'+i} x={runwayWest+0.82+i*1.61} z={runway.at[1]+s*(edge+0.11)} y={0.142} w={0.077} h={0.083} d={0.085} c="#e8d29c" shadow={false}/>))}
      {airport.taxiway.flatMap(([a,b],i)=>Array.from({length:Math.max(1,Math.floor(distance(a,b)/1.5))},(_,j)=>{
        const t=(j+0.25)/Math.max(1,Math.floor(distance(a,b)/1.5));
        return <Block key={i+':'+j} x={MathUtils.lerp(a[0],b[0],t)+(a[0]===b[0]?0.9:0)} z={MathUtils.lerp(a[1],b[1],t)+(a[1]===b[1]?0.9:0)}
          y={0.122} w={0.074} h={0.066} d={0.075} c="#6ca6b5" shadow={false}/>;
      }))}
      <group position={[airport.terminal.at[0],0,airport.terminal.at[1]]}>
        <Block y={1.04} w={25.3} h={1.91} d={6.12} c="#c4c8b9"/>
        <Block y={2.06} w={25.65} h={0.21} d={6.45} c="#ebe1c8"/>
        <Block y={2.07} w={12.1} h={2.04} d={5.14} c="#61898f"/>
        <Block y={3.17} w={13.28} h={0.24} d={5.8} c="#e4ddcb"/>
        <Gable y={3.27} w={12.5} d={5.37} h={0.56} c="#8ba6a1" ends="#9eb0a4"/>
        <Block y={1.34} z={3.14} w={11.25} h={1.54} d={0.16} c="#477883"/>
        <Block y={2.28} z={3.37} w={11.8} h={0.145} d={0.92} c="#f0e2c4"/>
        {Array.from({length:14},(_,i)=><Block key={i} x={(i-6.5)*1.77} y={1.05} z={3.091} w={1.39} h={0.86} d={0.072} c={i%5===1?'#cbb882':'#76a0a3'} shadow={false}/>)}
        {Array.from({length:9},(_,i)=><Block key={i} x={(i-4)*1.28} y={1.45} z={3.26} w={0.096} h={1.58} d={0.074} c="#d5ddcd"/>)}
        {[-1,1].map(s=><Block key={s} x={s*8.65} y={1.74} z={-3.52} w={0.93} h={0.53} d={1.42} c="#aebbb1"/>)}
      </group>
      <group position={[airport.tower.at[0],0,airport.tower.at[1]]}>
        <Block y={1.9} w={1.1} h={3.62} d={1.12} c="#c8c4ab"/>
        <Round y={3.84} r={0.89} r2={0.55} h={0.39} c="#b4b9aa" s={8}/>
        <Round y={4.29} r={0.84} h={0.57} c="#4c7484" s={8}/>
        <Round y={4.64} r={0.93} h={0.16} c="#e4dbc2" s={8}/>
        <Round y={4.98} r={0.04} h={0.63} c="#6d7772" s={6}/>
      </group>
      {airport.hangars.map(({at,size})=><group key={at[0]} position={[at[0],0,at[1]]}>
        <Block y={0.98} w={size[0]-0.3} h={1.9} d={size[1]-0.3} c="#aeb3a5"/>
        <Gable y={1.94} w={size[0]-0.24} d={size[1]-0.24} h={0.83} c="#728a8b" ends="#aeb3a5"/>
        <Block z={-size[1]/2+0.1} y={0.86} w={3.63} h={1.42} d={0.11} c="#596a6b"/>
      </group>)}
      {Array.from({length:9},(_,i)=><Block key={i} x={park.at[0]-4.8+i*1.19} z={park.at[1]} y={0.102} w={0.049} h={0.015} d={1.89} c="#e0d6bb" shadow={false}/>)}
      {[0,1,2,3].map(i=><group key={i} position={[park.at[0]-4.17+i*2.37,0,park.at[1]]}>
        <Block y={0.25} w={0.71} h={0.31} d={1.36} c={['#537980','#d5b679','#a47458','#b9c2b2'][i]}/>
        <Block y={0.45} w={0.62} h={0.19} d={0.7} c="#587780"/>
      </group>)}
      <group position={[airport.parkedPlane[0],0.14,airport.parkedPlane[1]]} rotation={[0,Math.PI/8,0]}><Plane/></group>
      <Block x={airport.apron.at[0]+7.7} z={airport.apron.at[1]-0.43} y={0.3} w={1.21} h={0.48} d={0.67} c="#e4bd71"/>
      <Block x={airport.apron.at[0]+8.12} z={airport.apron.at[1]-0.43} y={0.61} w={0.41} h={0.27} d={0.61} c="#759494"/>
    </StaticGeometry>
    <group position={[airport.terminal.at[0],0,airport.terminal.at[1]]}>
      <Block y={2.65} z={2.64} w={9.1} h={0.51} d={0.13} c="#4d7580"/>
      <InfrastructureSign text="CELERES REGIONAL" y={2.67} z={2.73} width={8.65} height={0.61}/>
    </group>
    <group ref={plane}><Plane color="#e7ebdf"/></group>
    {night&&<group>
      <pointLight position={[runway.at[0],2,runway.at[1]]} color="#d4d3ae" intensity={12} distance={12} decay={2}/>
      <pointLight position={[airport.terminal.at[0],3,airport.terminal.at[1]+4]} color="#f6d893" intensity={16} distance={11} decay={2}/>
      <pointLight position={[airport.apron.at[0],1,airport.apron.at[1]]} color="#6db9e2" intensity={10} distance={8} decay={2}/>
    </group>}
  </>;
}
