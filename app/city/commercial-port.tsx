import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Group, Shape } from 'three';
import { Block, Gable, material, Round } from './architecture';
import { InfrastructureSign } from './infrastructure';
import { harbor, mall, type Point } from './master-plan';
import { distance, PlanSurface, rectangle } from './plan-surface';
import { StaticGeometry } from './static-geometry';
import { Car } from './traffic';

const paving='#c6bca4', cream='#ece2c8', teal='#477783', slate='#526668';
const parking=mall.parking;
const mallGround=[[rectangle(mall.grounds)]];
const portGround=[[rectangle(harbor.apron)]];
const portArms=[[harbor.westArm],[harbor.eastArm]];
const parkingColors=['#b37662','#7e9fa0','#d4b875','#adbac0','#76938a'];

function Hedge({x,z,w=1.24}:{x:number;z:number;w?:number}) {
  return <group position={[x,0,z]}>
    <Block y={0.12} w={w} h={0.22} d={0.55} c={paving}/>
    <Block y={0.28} w={w*0.91} h={0.21} d={0.44} c="#829b6b"/>
    <Round y={0.48} r={0.19} r2={0.25} h={0.31} c="#75905c" s={7}/>
  </group>;
}

function MallAtrium() {
  const dome=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(-2.48,0);
    shape.lineTo(2.48,0);
    shape.quadraticCurveTo(2.26,1.14,0,1.39);
    shape.quadraticCurveTo(-2.26,1.14,-2.48,0);
    return new ExtrudeGeometry(shape,{depth:0.63,bevelEnabled:false,curveSegments:12});
  },[]);
  useEffect(()=>()=>dome.dispose(),[dome]);
  return <>
    <mesh geometry={dome} material={material('#c9b89b')} position={[0,2.65,2.64]} castShadow receiveShadow/>
    <mesh geometry={dome} material={material(teal)} position={[0,2.51,2.96]} scale={[0.88,0.90,1]} />
    {[-1.52,-0.76,0,0.76,1.52].map(x=><Block key={x} x={x} y={2.88} z={3.603} w={0.064} h={0.76-0.15*Math.abs(x)} d={0.06} c="#c1cac0"/>)}
    <Block y={1.48} z={3.02} w={4.58} h={2.47} d={1.25} c={cream}/>
    <Block y={0.94} z={3.66} w={2.46} h={1.35} d={0.12} c="#467b85"/>
    {[-0.82,0,0.82].map(x=><Block key={x} x={x} y={1.0} z={3.74} w={0.056} h={1.3} d={0.068} c="#aec1b7"/>)}
    <Block y={1.74} z={3.73} w={3.35} h={0.15} d={0.43} c="#ded3ba"/>
    <Block y={0.17} z={3.38} w={4.95} h={0.22} d={1.34} c={paving}/>
  </>;
}

export function ShoppingMall() {
  const center=mall.building.at;
  return <>
    <PlanSurface polygons={mallGround} color="#b6ad92" y={0.035}/>
    <StaticGeometry>
      <group position={[center[0],0,center[1]]}>
        <Block y={1.2} w={15.92} h={2.36} d={5.95} c="#cfc2a6"/>
        <Block y={2.45} w={16.12} h={0.18} d={6.13} c={cream}/>
        <Block y={2.74} w={10.91} h={0.53} d={4.13} c="#9daca2"/>
        <Block y={3.04} w={11.06} h={0.15} d={4.35} c="#e6ddd0"/>
        <Block y={3.13} z={-0.59} w={6.04} h={0.12} d={2.08} c="#79a0a4"/>
        {[-2.46,-1.23,0,1.23,2.46].map(x=><Block key={x} x={x} y={3.21} z={-0.59} w={0.06} h={0.05} d={2.08} c={cream}/>)}
        {[-1,1].flatMap(side=>[3.2,5.11,7.04].map((x,i)=><group key={side+':'+x} position={[side*x,0,2.98]}>
          <Block y={1.01} w={1.45} h={1.41} d={0.12} c={i===1?'#759ba2':teal}/>
          <Block y={1.89} w={1.62} h={0.3} d={0.17} c={['#a87962','#819a7e','#597f85'][i]}/>
          <Block y={1.75} z={0.14} w={1.68} h={0.068} d={0.6} c={cream} rx={0.18}/>
          <Block y={0.99} z={0.077} w={0.07} h={1.35} d={0.078} c="#b5beb0"/>
        </group>))}
        <MallAtrium/>
        {[-1,1].map(s=><group key={s} position={[s*6.55,0,-1.85]}>
          <Block y={2.62} w={1.68} h={0.31} d={1.55} c="#949e91"/>
          <Round y={2.82} r={0.38} h={0.12} c="#637371" s={12}/>
        </group>)}
      </group>
      <Block x={parking.at[0]} z={parking.at[1]} y={0.075} w={parking.size[0]} h={0.055} d={parking.size[1]} c="#777d76"/>
      <Block x={parking.at[0]} z={parking.at[1]} y={0.127} w={0.89} h={0.064} d={parking.size[1]+0.13} c="#d4c4a4"/>
      {[-1,1].flatMap(s=>Array.from({length:6},(_,i)=><group key={s+':'+i} position={[parking.at[0]+s*(1.1+i*1.17),0.113,parking.at[1]]}>
        <Block x={-0.57} w={0.054} h={0.019} d={2.28} c="#e2d9bc" shadow={false}/>
        {(i+s+5)%3!==0&&<group rotation={[0,s<0?Math.PI:0,0]}><Car color={parkingColors[(i+2)%5]}/></group>}
      </group>))}
      {[-1,1].flatMap(s=>[2.25,6.56].map(x=><Hedge key={s+':'+x} x={center[0]+s*x} z={center[1]+4.02}/>))}
    </StaticGeometry>
    <InfrastructureSign text="CELERES MALL" x={center[0]} y={2.18} z={center[1]+3.66} width={3.86} height={0.54}/>
  </>;
}

const navigationY=-0.52;
const waterline=-0.62;
const route=harbor.berths[1];
const voyage:Point[]=[route.at,route.turn,[route.turn[0],harbor.fairway[1]],harbor.fairway,harbor.entrance,harbor.sea];
const legs=voyage.slice(1).map((p,i)=>distance(voyage[i],p));
const voyageLength=legs.reduce((a,b)=>a+b,0);

function Boat({beam,length,kind}:{beam:number;length:number;kind:string}) {
  const large=kind==='yacht', sail=kind==='sail';
  const hull=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(-0.47*beam,-0.5*length);
    shape.lineTo(0.47*beam,-0.5*length);
    shape.lineTo(0.5*beam,0.12*length);
    shape.quadraticCurveTo(0.5*beam,0.30*length,0,0.5*length);
    shape.quadraticCurveTo(-0.5*beam,0.30*length,-0.5*beam,0.12*length);
    shape.closePath();
    return new ExtrudeGeometry(shape,{depth:large?0.36:0.22,bevelEnabled:false,curveSegments:10}).scale(1,-1,1).rotateX(-Math.PI/2);
  },[beam,length,large]);
  useEffect(()=>()=>hull.dispose(),[hull]);
  const sailGeometry=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(0,0);shape.lineTo(0,1.86);shape.lineTo(length*0.44,0.17);shape.closePath();
    return new ExtrudeGeometry(shape,{depth:.014,bevelEnabled:false});
  },[length]);
  useEffect(()=>()=>sailGeometry.dispose(),[sailGeometry]);
  return <>
    <mesh geometry={hull} material={material(large?'#eee6d2':'#deded0')} castShadow receiveShadow/>
    <Block y={large?0.368:0.228} z={-length*0.22} w={beam*0.75} d={length*0.44} h={0.035} c="#b9a27b"/>
    {sail?<>
      <Round y={1.18} r={0.035} h={2.03} c="#8e8f78" s={7}/>
      <mesh geometry={sailGeometry} material={material('#eee7d1')} position={[0.01,0.36,0.03]} rotation={[0,Math.PI/2,0]} castShadow/>
    </>:<>
      <Block y={large?0.59:0.39} z={0.03} w={beam*0.82} d={length*0.43} h={large?0.52:0.31} c={cream}/>
      <Block y={large?0.71:0.51} z={0.095} w={beam*0.85} d={length*0.45} h={0.16} c={teal}/>
      <Block y={large?0.87:0.61} z={0.065} w={beam*0.94} d={length*0.53} h={0.147} c="#eee6d1"/>
      {large&&<>
        <Block y={1.015} z={-0.20} w={beam*0.7} d={length*0.23} h={0.19} c="#d9d9c4"/>
        <Block y={1.15} z={-0.22} w={beam*0.66} d={length*0.23} h={0.075} c="#77999a"/>
        <Round y={1.22} z={0.27} r={0.037} h={0.51} c={teal} s={6}/>
        {[-1,1].map(s=><Block key={s} x={s*beam*0.44} y={0.56} z={-length*.24} w={0.045} h={0.045} d={length*.41} c={cream}/>)}
      </>}
    </>}
  </>;
}

function MovingBoat({motion}:{motion:boolean}) {
  const model=useRef<Group>(null);
  useFrame(({clock})=>{
    if(!model.current)return;
    const cycle=motion?(clock.elapsedTime*0.62)%(2*voyageLength+13.5):0;
    let d=Math.min(voyageLength,Math.max(0,cycle-8));
    let reverse=false;
    if(cycle>voyageLength+11){reverse=true;d=Math.max(0,2*voyageLength+11-cycle);}
    let leg=0;
    while(leg<legs.length-1&&d>legs[leg]){d-=legs[leg];leg++;}
    const a=voyage[leg],b=voyage[leg+1],t=d/legs[leg];
    model.current.position.set(a[0]+(b[0]-a[0])*t,navigationY,b[1]===a[1]?a[1]:a[1]+(b[1]-a[1])*t);
    model.current.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])+(reverse?Math.PI:0);
  });
  return <group ref={model} position={[route.at[0],navigationY,route.at[1]]}><Boat {...route}/></group>;
}

function QuayFence({points}:{points:Point[]}) {
  return points.slice(1).flatMap((b,i)=>{
    const a=points[i],n=Math.max(1,Math.ceil(distance(a,b)/2.29));
    const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    return Array.from({length:n},(_,j)=>{
      const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
      const w=distance(a,b)/n;
      return <group key={i+':'+j} position={[x,0,z]} rotation={[0,yaw,0]}>
        <Block y={0.46} w={0.085} h={0.6} d={0.088} c={slate}/>
        <Block x={w/2} y={0.7} w={w} h={0.043} d={0.054} c={slate}/>
      </group>;
    });
  });
}

function ServiceBuilding({warehouse=false}:{warehouse?:boolean}) {
  const w=warehouse?8.8:5.2;
  return <>
    <Block y={0.86} w={w} h={1.62} d={3.53} c={warehouse?'#b6bcab':'#d7c3a5'}/>
    <Gable y={1.67} w={w+0.12} d={3.68} h={0.64} c={warehouse?'#78918e':'#5f8189'} ends="#d6d4be"/>
    {[-1,0,1].map(i=><group key={i} position={[i*w*0.255,0,1.79]}>
      <Block y={0.68} w={w*0.194} h={1.12} d={0.096} c={warehouse?slate:teal}/>
      <Block y={1.31} w={w*0.201} h={0.12} d={0.128} c={cream}/>
    </group>)}
  </>;
}

export function DockPort({motion}:{motion:boolean}) {
  const office=harbor.office;
  return <>
    <PlanSurface polygons={portGround} color="#a8a895" y={0.033}/>
    <PlanSurface polygons={portArms} color="#aca38b" y={waterline} depth={0.75}/>
    <PlanSurface polygons={portArms} color={paving} y={0.135} depth={0.026}/>
    <StaticGeometry>
      <group position={[harbor.warehouse.at[0],0,harbor.warehouse.at[1]]} rotation={[0,harbor.warehouse.angle,0]}><ServiceBuilding warehouse/></group>
      <group position={[harbor.service.at[0],0,harbor.service.at[1]]} rotation={[0,harbor.service.angle,0]}><ServiceBuilding/></group>
      <group position={[office.at[0],0.16,office.at[1]]}>
        <Block y={0.7} w={5.97} h={1.38} d={2.02} c="#e6d6b4"/>
        <Gable y={1.42} w={6.08} d={2.08} h={0.82} c="#557c89" ends="#d7d7bf"/>
        <Block y={0.72} z={1.04} w={1.08} h={1.13} d={0.1} c={teal}/>
        {[-1,1].map(s=><Block key={s} x={s*1.75} z={1.068} y={0.81} w={1.3} h={0.72} d={0.095} c="#63868a"/>)}
      </group>
      {harbor.pontoons.map(({at,size},i)=><group key={i} position={[at[0],-0.43,at[1]]}>
        <Block w={size[0]} h={0.27} d={size[1]} c="#9d8969"/>
        <Block y={0.157} h={0.076} w={size[0]+0.02} d={size[1]} c="#beaa84"/>
        {Array.from({length:7},(_,j)=><Block key={j} x={size[0]>size[1]?(j-3)*size[0]/7:0} z={size[1]>size[0]?(j-3)*size[1]/7:0}
          y={0.2} w={size[0]>size[1]?0.021:size[0]} d={size[1]>size[0]?0.022:size[1]} h={0.015} c="#968269" shadow={false}/>)}
        {[-1,1].map(s=><Round key={s} x={size[0]>size[1]?s*(size[0]/2-0.13):0} z={size[1]>size[0]?s*(size[1]/2-0.18):0}
          y={0.133} r={0.075} h={0.65} c="#6e6c58" s={7}/>)}
      </group>)}
      <QuayFence points={[[26.3,40.4],[26.3,51.6],[30.25,55.85],[39.93,55.85]]}/>
      <QuayFence points={[[53.08,55.82],[63.02,55.82],[67.48,52.22],[67.48,40.32]]}/>
      {harbor.buoys.map(([x,z],i)=><group key={x} position={[x,-0.51,z]}>
        <Round r={0.21} h={0.12} c="#d9d9bf" s={8}/>
        <Round y={0.21} r={0.11} r2={0.157} h={0.39} c={i===0?'#7c9b72':'#b96c60'} s={8}/>
        <Round y={0.445} r={0.091} h={0.1} c="#f0ddb2" s={8}/>
      </group>)}
      <group position={[harbor.cargoAt[0],0,harbor.cargoAt[1]]}>
        {[-1,1].flatMap(s=>[-1,1].map(t=><Block key={s+':'+t} x={s*1.31} z={t*0.69} y={1.57} w={0.13} h={3.03} d={0.124} c="#c09a54"/>))}
        <Block y={3.11} w={4.56} h={0.27} d={1.45} c="#c4a157"/>
        <Block y={3.31} w={3.95} h={0.1} d={0.62} c="#d0af66"/>
        <Block x={0.89} z={0.19} y={2.47} w={0.036} h={1.2} d={0.046} c={slate}/>
        <Block x={-0.54} z={-0.96} y={0.44} w={1.84} h={0.77} d={0.65} c="#7f9b8f"/>
        <Block x={-0.34} z={-0.97} y={0.94} w={1.5} h={0.44} d={0.62} c="#b78364"/>
      </group>
      {harbor.berths.filter(b=>b!==route).map(berth=><group key={berth.at[0]+':'+berth.at[1]} position={[berth.at[0],navigationY,berth.at[1]]} rotation={[0,berth.heading,0]}>
        <Boat {...berth}/>
      </group>)}
      {[29.96,36.36,50.48,64.23].map(x=><Hedge key={x} x={x} z={38.79} w={1.61}/>)}
    </StaticGeometry>
    <InfrastructureSign text="HARBOR OFFICE" x={office.at[0]} y={1.35} z={office.at[1]+1.12} width={3.63} height={0.35}/>
    <MovingBoat motion={motion}/>
  </>;
}
