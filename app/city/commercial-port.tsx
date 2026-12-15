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
  const vaultOuter=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(-4.15,0);
    shape.lineTo(4.15,0);
    shape.quadraticCurveTo(3.75,1.85,0,2.22);
    shape.quadraticCurveTo(-3.75,1.85,-4.15,0);
    return new ExtrudeGeometry(shape,{depth:6.8,bevelEnabled:false,curveSegments:18});
  },[]);
  const vaultGlass=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(-3.82,0);
    shape.lineTo(3.82,0);
    shape.quadraticCurveTo(3.45,1.65,0,1.98);
    shape.quadraticCurveTo(-3.45,1.65,-3.82,0);
    return new ExtrudeGeometry(shape,{depth:7.05,bevelEnabled:false,curveSegments:18});
  },[]);
  useEffect(()=>()=>{vaultOuter.dispose();vaultGlass.dispose();},[vaultOuter,vaultGlass]);

  const limestone='#ece5d4', trimLight='#faf5e8', slateDark='#33464f', slateRoof='#435c67';
  const warmGlow='#f7cf88', gold='#e0b960', water='#52b6c4';

  return <group>
    {/* Central 3-story Grand Glass Atrium Core */}
    <Block y={2.35} z={0.1} w={8.1} h={4.45} d={6.7} c={teal}/>
    <Block y={2.35} z={3.48} w={7.1} h={3.85} d={0.1} c={warmGlow} shadow={false}/>
    <Block y={2.35} z={-3.28} w={7.1} h={3.85} d={0.1} c={warmGlow} shadow={false}/>

    {/* Architectural Limestone Atrium Framing Piers & Horizontal Mullions */}
    {[-3.95,-2.0,2.0,3.95].map(px=><group key={'ap'+px}>
      <Block x={px} y={2.35} z={3.52} w={0.28} h={4.5} d={0.28} c={trimLight}/>
      <Block x={px} y={2.35} z={-3.32} w={0.28} h={4.5} d={0.28} c={trimLight}/>
    </group>)}
    {[-1.0,0,1.0].map(mx=><Block key={'am'+mx} x={mx} y={2.35} z={3.54} w={0.09} h={4.15} d={0.1} c={slateDark} shadow={false}/>)}
    <Block y={4.6} z={0.1} w={8.65} h={0.24} d={7.15} c={trimLight}/>

    {/* Soaring Curved Glass Barrel-Vault "Bayfront Wave" Roof */}
    <mesh geometry={vaultOuter} material={material(slateRoof)} position={[0,4.68,-3.3]} castShadow receiveShadow/>
    <mesh geometry={vaultGlass} material={material('#79a0a4')} position={[0,4.78,-3.42]} />
    {/* Sculptural Curved Vault Ribs & Illuminated Ridge Crown */}
    {[-3.2,-1.6,0,1.6,3.2].map(rz=><Block key={'vr'+rz} y={6.72} z={rz} w={2.45} h={0.14} d={0.16} c={trimLight}/>)}
    <Block y={6.78} z={0.1} w={1.35} h={0.16} d={6.75} c={warmGlow} shadow={false}/>
    <Block y={6.9} z={0.1} w={1.48} h={0.07} d={6.88} c={gold}/>

    {/* Grand Cantilevered Waterfront Entrance Canopy (hosts BAYFRONT MALL marquee) */}
    <Block y={2.52} z={4.08} w={7.65} h={0.34} d={1.42} c={trimLight}/>
    <Block y={2.74} z={4.08} w={7.8} h={0.1} d={1.5} c={slateDark}/>
    <Block y={2.34} z={4.02} w={6.6} h={0.06} d={0.95} c={warmGlow} shadow={false}/>
    {[-3.45,-1.85,1.85,3.45].map(cx=><Round key={'ec'+cx} x={cx} y={1.32} z={4.52} r={0.13} h={2.2} c={limestone} s={10}/>)}

    {/* Arrival Plaza Stepping Terrace & Flanking Waterfront Reflecting Basins */}
    <Block y={0.16} z={4.05} w={8.6} h={0.22} d={1.55} c="#dfd6c3"/>
    {[-5.55,5.55].map(bx=><group key={'fb'+bx} position={[bx,0,3.95]}>
      <Block y={0.22} w={2.15} h={0.24} d={0.95} c={limestone}/>
      <Block y={0.35} w={1.85} h={0.05} d={0.68} c={water} shadow={false}/>
      <Round y={0.44} r={0.14} h={0.16} c={warmGlow} s={10}/>
    </group>)}
  </group>;
}

export function ShoppingMall() {
  const center=mall.building.at;
  const limestone='#ece5d4', stone='#d9d0bc', trimLight='#faf5e8';
  const slateRoof='#435c67', slateDark='#33464f', warmGlow='#f7cf88', cedar='#8c6d52', lawn='#7c9d5e';

  return <>
    <PlanSurface polygons={mallGround} color="#bfb69d" y={0.035}/>
    <StaticGeometry>
      <group position={[center[0],0,center[1]]}>
        {/* === UNIFIED WATERFRONT LIMESTONE PLINTH === */}
        <Block y={0.14} w={30.8} h={0.26} d={7.4} c="#cfc6b2"/>

        {/* === 2-STORY TERRACED GLASS & LIMESTONE RETAIL GALLERIES (West & East Wings) === */}
        <Block y={2.05} w={29.6} h={3.65} d={6.1} c={stone}/>
        {/* Sweeping Cantilevered Horizontal Limestone Wave Slabs (1st, 2nd & Roof Cornices) */}
        <Block y={1.96} w={30.3} h={0.2} d={6.65} c={trimLight}/>
        <Block y={3.92} w={30.5} h={0.24} d={6.8} c={trimLight}/>
        <Block y={4.14} w={29.8} h={0.2} d={6.25} c={slateDark}/>

        {/* Upper Clerestory Skylight Gallery running along both wings */}
        <Block y={4.44} z={-0.35} w={21.4} h={0.44} d={3.25} c={slateRoof}/>
        <Block y={4.7} z={-0.35} w={19.6} h={0.16} d={2.15} c="#79a0a4"/>
        <Block y={4.8} z={-0.35} w={18.2} h={0.06} d={0.85} c={warmGlow} shadow={false}/>
        {[-8.4,-6.8,-5.2,5.2,6.8,8.4].map(rx=><Block key={'sr'+rx} x={rx} y={4.82} z={-0.35} w={0.1} h={0.12} d={2.25} c={trimLight}/>)}

        {/* Rhythmic Double-Height Luxury Flagship Storefronts & 2nd-Floor Dining Galleries */}
        {[-1,1].flatMap(side=>[5.25,7.3,9.35].map((x,i)=><group key={side+':'+x} position={[side*x,0,3.08]}>
          {/* Ground Floor Illuminated Boutique Glass */}
          <Block y={1.06} w={1.72} h={1.58} d={0.12} c={i%2===0?'#467b85':teal} shadow={false}/>
          <Block y={1.06} z={0.07} w={1.32} h={1.26} d={0.06} c={i%2===0?warmGlow:'#759ba2'} shadow={false}/>
          {/* 2nd Floor Panoramic Waterfront Dining & Lounge Glass */}
          <Block y={2.94} w={1.72} h={1.58} d={0.12} c={teal} shadow={false}/>
          <Block y={2.94} z={0.07} w={1.36} h={1.25} d={0.06} c={i%2===1?warmGlow:'#79a0a4'} shadow={false}/>
          {/* Vertical Dark-Slate Architectural Facade Fins */}
          <Block x={-0.96} y={2.05} z={0.14} w={0.13} h={3.72} d={0.22} c={slateDark}/>
        </group>))}

        {/* Rear (North) Facade Matching 2-Story Illuminated Glass Galleries (360-degree fidelity) */}
        {[-9.2,-6.8,-4.4,4.4,6.8,9.2].map((rx,i)=><group key={'rn'+rx} position={[rx,0,-3.08]}>
          <Block y={1.06} w={1.95} h={1.52} d={0.1} c="#63868a" shadow={false}/>
          <Block y={2.94} w={1.95} h={1.52} d={0.1} c={i%2===0?warmGlow:'#759ba2'} shadow={false}/>
          <Block x={-1.12} y={2.05} z={-0.1} w={0.12} h={3.65} d={0.18} c={slateDark}/>
        </group>)}

        {/* === FLANKING WEST & EAST 3-STORY ANCHOR DEPARTMENT PAVILIONS === */}
        {[-1,1].map(s=><group key={'anc'+s} position={[s*12.6,0,0.05]}>
          <Block y={2.55} w={5.4} h={4.75} d={6.65} c={limestone}/>
          {/* Horizontal Limestone Expressive Slab Bands */}
          {[1.96,3.92,4.96].map(ay=><Block key={ay} y={ay} w={5.75} h={0.2} d={7.0} c={trimLight}/>)}
          <Block y={5.16} w={5.52} h={0.22} d={6.75} c={slateDark}/>

          {/* Wrap-Around Illuminated Corner Glass Curtain Walls (Front, Rear & Outer Side) */}
          <Block y={2.55} z={3.36} w={4.15} h={4.1} d={0.12} c="#467b85" shadow={false}/>
          <Block y={2.55} z={3.43} w={3.45} h={3.45} d={0.06} c={warmGlow} shadow={false}/>
          <Block y={2.55} z={-3.36} w={4.15} h={4.1} d={0.12} c="#467b85" shadow={false}/>
          <Block x={s*2.72} y={2.55} w={0.12} h={4.1} d={4.65} c="#467b85" shadow={false}/>
          <Block x={s*2.78} y={2.55} w={0.06} h={3.35} d={3.65} c={warmGlow} shadow={false}/>

          {/* Warm Cedar & Slate Vertical Brise-Soleil Architectural Louvers */}
          {[-1.55,-0.52,0.52,1.55].map(lx=><Block key={'al'+lx} x={lx} y={2.55} z={3.49} w={0.11} h={4.25} d={0.16} c={slateDark}/>)}
          {/* Glowing Waterfront Digital Lifestyle Media Screen on Outer Corner */}
          <Block x={s*1.25} y={3.1} z={3.58} w={2.1} h={1.25} d={0.12} c={slateDark}/>
          <Block x={s*1.25} y={3.1} z={3.65} w={1.82} h={0.98} d={0.05} c={s<0?'#8de9d8':warmGlow} shadow={false}/>

          {/* Rooftop Waterfront Dining Deck, Cedar Pergola & Framed Planter */}
          <Block y={5.3} w={5.05} h={0.1} d={6.25} c="#cfc7b4" shadow={false}/>
          <Block y={5.35} z={0.85} w={4.1} h={0.08} d={3.4} c={cedar} shadow={false}/>
          {[-1.0,0,1.0].map(dz=><Block key={'apg'+dz} y={5.95} z={0.85+dz} w={3.8} h={0.07} d={0.09} c={slateDark}/>)}
          {[-1.7,1.7].flatMap(dx=>[-1.2,1.2].map(dz=><Block key={dx+':'+dz} x={dx} y={5.65} z={0.85+dz} w={0.08} h={0.58} d={0.08} c={slateDark}/>))}
          {/* Rooftop Corner Planter & Ornamental Tree */}
          <Block x={-s*1.35} y={5.38} z={-1.75} w={1.35} h={0.16} d={1.35} c={limestone}/>
          <Block x={-s*1.35} y={5.47} z={-1.75} w={1.1} h={0.04} d={1.1} c={lawn} shadow={false}/>
          <group position={[-s*1.35,5.46,-1.75]}>
            <Round y={0.32} r={0.06} h={0.5} c="#6d5440" s={6}/>
            <mesh position={[0,0.72,0]} material={material('#6a9456')} castShadow><icosahedronGeometry args={[0.36,1]}/></mesh>
          </group>
        </group>)}

        <MallAtrium/>
      </group>
      {/* Expanded Front Parking Lot */}
      <Block x={parking.at[0]} z={parking.at[1]} y={0.075} w={parking.size[0]} h={0.055} d={parking.size[1]} c="#777d76"/>
      <Block x={parking.at[0]} z={parking.at[1]} y={0.127} w={1.15} h={0.064} d={parking.size[1]+0.13} c="#d4c4a4"/>
      {[-1,1].flatMap(s=>Array.from({length:12},(_,i)=><group key={s+':'+i} position={[parking.at[0]+s*(1.25+i*1.16),0.113,parking.at[1]]}>
        <Block x={-0.57} w={0.054} h={0.019} d={2.28} c="#e2d9bc" shadow={false}/>
        {(i+s+5)%3!==0&&<group rotation={[0,s<0?Math.PI:0,0]}><Car color={parkingColors[(i+2)%5]}/></group>}
      </group>))}
      {[-1,1].flatMap(s=>[8.4,13.6].map(x=><Hedge key={s+':'+x} x={center[0]+s*x} z={center[1]+3.98} w={1.55}/>))}
    </StaticGeometry>
    <InfrastructureSign text="BAYFRONT MALL" x={center[0]} y={2.56} z={center[1]+4.84} width={5.2} height={0.58}/>
  </>;
}

const navigationY=-0.52;
const waterline=-0.62;
const berthRoutes=harbor.berths.map(berth=>{
  const path:Point[]=[berth.at,berth.turn,[berth.turn[0],harbor.fairway[1]],harbor.fairway,harbor.entrance,harbor.sea];
  const segs=path.slice(1).map((p,i)=>distance(path[i],p));
  return {berth,path,segs,total:segs.reduce((a,b)=>a+b,0)};
});
const harborSpeed=1.75;
const slotDuration=38;
const fullCycle=slotDuration*berthRoutes.length;

function Boat({beam,length,kind,night=false}:{beam:number;length:number;kind:string;night?:boolean}) {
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
    {night&&<>
      <mesh position={[beam*0.44,0.48,length*0.24]}><sphereGeometry args={[0.055,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
      <mesh position={[-beam*0.44,0.48,length*0.24]}><sphereGeometry args={[0.055,8,8]}/><meshBasicMaterial color="#32d74b"/></mesh>
      <mesh position={[0,sail?2.15:large?1.46:0.85,sail?0:0.25]}><sphereGeometry args={[0.065,8,8]}/><meshBasicMaterial color="#fff6d1"/></mesh>
    </>}
  </>;
}

function MovingHarborBoat({index,motion,night}:{index:number;motion:boolean;night:boolean}) {
  const {berth,path,segs,total}=berthRoutes[index];
  const model=useRef<Group>(null);
  useFrame(({clock})=>{
    if(!model.current)return;
    const t=clock.elapsedTime;
    const bob=motion?Math.sin(t*1.25+index*1.7)*0.025:0;
    const localTime=motion?((t+fullCycle-index*slotDuration)%fullCycle):0;
    const tripTime=(2*total)/harborSpeed;
    if(!motion||localTime>=tripTime){
      model.current.position.set(berth.at[0],navigationY+bob,berth.at[1]);
      model.current.rotation.y=berth.heading;
      return;
    }
    let dist=localTime*harborSpeed;
    let reverse=false;
    if(dist>total){reverse=true;dist=Math.max(0,2*total-dist);}
    let leg=0;
    while(leg<segs.length-1&&dist>segs[leg]){dist-=segs[leg];leg++;}
    const a=path[leg],b=path[leg+1],u=segs[leg]>0?dist/segs[leg]:0;
    model.current.position.set(a[0]+(b[0]-a[0])*u,navigationY+bob,a[1]+(b[1]-a[1])*u);
    model.current.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])+(reverse?Math.PI:0);
  });
  return <group ref={model} position={[berth.at[0],navigationY,berth.at[1]]} rotation={[0,berth.heading,0]}><Boat {...berth} night={night}/></group>;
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

function laneX(startX:number,speed:number,t:number,minX=-118,maxX=118) {
  const span=maxX-minX;
  return minX+((((startX-minX+t*speed)%span)+span)%span);
}

function LuxuryCruiseShip({startX,z,speed,motion,night}:{startX:number;z:number;speed:number;motion:boolean;night:boolean}) {
  const ship=useRef<Group>(null);
  const heading=speed>=0?Math.PI/2:-Math.PI/2;
  useFrame(({clock})=>{
    if(!ship.current||!motion)return;
    const t=clock.elapsedTime;
    ship.current.position.set(laneX(startX,speed,t),navigationY+Math.sin(t*0.75)*0.045,z);
    ship.current.rotation.y=heading;
  });
  const hull=useMemo(()=>{
    const s=new Shape(), b=3.85, l=19.2;
    s.moveTo(-0.42*b,-0.5*l);s.lineTo(0.42*b,-0.5*l);s.lineTo(0.5*b,0.22*l);
    s.quadraticCurveTo(0.47*b,0.41*l,0,0.5*l);
    s.quadraticCurveTo(-0.47*b,0.41*l,-0.5*b,0.22*l);
    s.closePath();
    return new ExtrudeGeometry(s,{depth:0.86,bevelEnabled:false,curveSegments:14}).scale(1,-1,1).rotateX(-Math.PI/2);
  },[]);
  const upperHull=useMemo(()=>{
    const s=new Shape(), b=3.95, l=19.5;
    s.moveTo(-0.43*b,-0.5*l);s.lineTo(0.43*b,-0.5*l);s.lineTo(0.5*b,0.22*l);
    s.quadraticCurveTo(0.47*b,0.41*l,0,0.5*l);
    s.quadraticCurveTo(-0.47*b,0.41*l,-0.5*b,0.22*l);
    s.closePath();
    return new ExtrudeGeometry(s,{depth:0.34,bevelEnabled:false,curveSegments:14}).scale(1,-1,1).rotateX(-Math.PI/2);
  },[]);
  useEffect(()=>()=>{hull.dispose();upperHull.dispose();},[hull,upperHull]);
  const white='#faf7f0', navy='#1d3549', gold='#e0be72', teak='#d4b886', pool='#46c6d4', glassDark='#23485c';
  return <group ref={ship} position={[startX,navigationY,z]} rotation={[0,heading,0]}>
    {/* Soft trailing wake foam */}
    <Block y={0.04} z={-10.9} w={2.45} h={0.03} d={3.2} c="#9cc9d1" shadow={false}/>
    <Block y={0.03} z={-12.6} w={1.65} h={0.02} d={2.2} c="#84b8c2" shadow={false}/>
    {/* Sculpted royal-navy hull + crisp white upper sheer + gold stripe */}
    <mesh geometry={hull} material={material(navy)} castShadow receiveShadow/>
    <mesh geometry={upperHull} material={material(white)} position={[0,0.86,0]} castShadow receiveShadow/>
    <Block y={0.86} z={-0.3} w={3.96} h={0.11} d={14.8} c={gold} shadow={false}/>
    {/* Foredeck teak promenade & bow hot tub */}
    <Block y={1.23} z={5.85} w={2.35} h={0.07} d={3.2} c={teak}/>
    <Round y={1.3} z={6.45} r={0.52} h={0.14} c={white} s={12}/>
    <Round y={1.36} z={6.45} r={0.39} h={0.06} c={pool} s={12}/>
    {/* Terraced aft stern decks */}
    <Block y={1.45} z={-7.8} w={3.15} h={0.5} d={2.2} c={white}/>
    <Block y={1.73} z={-8.1} w={2.85} h={0.08} d={1.6} c={teak}/>
    {/* 4 tiered passenger cabin decks with recessed balcony bays */}
    <Block y={1.62} z={-0.65} w={3.58} h={0.85} d={13.8} c={white}/>
    <Block y={2.35} z={-0.75} w={3.38} h={0.72} d={12.6} c="#fdfbf5"/>
    <Block y={3.02} z={-0.95} w={3.08} h={0.64} d={11.2} c={white}/>
    <Block y={3.56} z={-1.15} w={2.68} h={0.48} d={9.4} c="#fdfbf5"/>
    {/* Port & starboard balcony window rows with warm suite accents */}
    {[-1,1].flatMap(side=>[1.64,2.35,3.02].map((y,ri)=>Array.from({length:10-ri},(_,i)=>{
      const z=-6.2+ri*0.6+i*1.25;
      const lit=(i+ri)%4===1;
      return <Block key={side+':'+ri+':'+i} x={side*(1.81-ri*0.12)} y={y} z={z} w={0.08} h={0.34} d={0.92} c={lit?'#f0cf82':glassDark} shadow={false}/>;
    })))}
    {/* Lifeboats tucked along lower promenade */}
    {[-1,1].flatMap(side=>[-4.2,-2.2,-0.2,1.8,3.8].map((z,i)=><Block key={'lb'+side+':'+i} x={side*1.86} y={1.24} z={z} w={0.28} h={0.24} d={1.15} c="#e68a4e"/>))}
    {/* Projecting wrap-around navigation bridge wings */}
    <Block y={2.96} z={4.85} w={4.45} h={0.46} d={1.15} c={white}/>
    <Block y={3.02} z={5.36} w={4.15} h={0.24} d={0.14} c={glassDark} shadow={false}/>
    <Block y={3.22} z={4.85} w={4.52} h={0.09} d={1.22} c={gold}/>
    {/* Lido Resort Top Deck: teak deck, main pool, whirlpool, cabanas & glass sky-dome */}
    <Block y={3.83} z={-1.15} w={2.52} h={0.08} d={9.1} c={teak}/>
    <Block y={3.9} z={0.85} w={1.48} h={0.08} d={2.85} c={white}/>
    <Block y={3.93} z={0.85} w={1.28} h={0.05} d={2.55} c={pool} shadow={false}/>
    {/* Poolside umbrellas */}
    {[-0.95,0.95].flatMap(ux=>[0.15,1.55].map((uz,i)=><group key={ux+':'+uz} position={[ux,3.92,uz]}>
      <Round y={0.22} r={0.03} h={0.42} c={navy} s={6}/>
      <Round y={0.44} r={0.06} r2={0.36} h={0.14} c={i===0?'#d96254':'#e6bd64'} s={8}/>
    </group>))}
    {/* Circular glass sky-atrium dome at the stern */}
    <Round y={4.06} z={-4.65} r={1.02} h={0.42} c="#5da0ad" s={14}/>
    <Round y={4.28} z={-4.65} r={0.68} h={0.14} c={white} s={14}/>
    {/* Swept luxury cruise funnels with gold & crimson wings */}
    {[-1.55,-2.95].map((fz,i)=><group key={i} position={[0,4.35,fz]}>
      <Block y={0} w={1.08} h={1.05} d={1.05} rx={-0.22} c={navy}/>
      <Block y={0.45} z={-0.12} w={1.75} h={0.24} d={0.55} rx={-0.22} c="#c94b41"/>
      <Block y={0.6} z={-0.16} w={1.15} h={0.14} d={0.95} rx={-0.22} c={gold}/>
    </group>)}
    {/* Forward radar mast & twin satellite domes */}
    <Round y={4.42} z={3.45} r={0.08} h={1.35} c={white} s={6}/>
    <Block y={4.55} z={3.45} w={1.25} h={0.08} d={0.14} c={white}/>
    {[-0.55,0.55].map(dx=><Round key={dx} x={dx} z={3.45} y={4.72} r={0.22} h={0.36} c="#fdfbf5" s={10}/>)}
    {night&&<>
      {/* Subtle realistic maritime navigation lights + softly illuminated pool & sky-atrium */}
      <mesh position={[2.26,3.22,4.85]}><sphereGeometry args={[0.095,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
      <mesh position={[-2.26,3.22,4.85]}><sphereGeometry args={[0.095,8,8]}/><meshBasicMaterial color="#32d74b"/></mesh>
      <mesh position={[0,5.16,3.45]}><sphereGeometry args={[0.11,8,8]}/><meshBasicMaterial color="#fff8d6"/></mesh>
      <mesh position={[0,3.96,0.85]}><boxGeometry args={[1.28,0.05,2.55]}/><meshBasicMaterial color="#58dbe8"/></mesh>
      <mesh position={[0,4.18,-4.65]}><cylinderGeometry args={[0.88,0.94,0.28,14]}/><meshBasicMaterial color="#f5d996" transparent opacity={0.55}/></mesh>
    </>}
  </group>;
}

function Superyacht({startX,z,speed,motion,night,withHeli=false}:{
  startX:number;z:number;speed:number;motion:boolean;night:boolean;withHeli?:boolean;
}) {
  const yacht=useRef<Group>(null);
  const heading=speed>=0?Math.PI/2:-Math.PI/2;
  useFrame(({clock})=>{
    if(!yacht.current||!motion)return;
    const t=clock.elapsedTime;
    yacht.current.position.set(laneX(startX,speed,t),navigationY+Math.sin(t*0.95+startX)*0.038,z);
    yacht.current.rotation.y=heading;
  });
  const hull=useMemo(()=>{
    const s=new Shape(), b=2.65, l=11.4;
    s.moveTo(-0.43*b,-0.5*l);s.lineTo(0.43*b,-0.5*l);s.lineTo(0.5*b,0.16*l);
    s.quadraticCurveTo(0.46*b,0.37*l,0,0.5*l);
    s.quadraticCurveTo(-0.46*b,0.37*l,-0.5*b,0.16*l);
    s.closePath();
    return new ExtrudeGeometry(s,{depth:0.56,bevelEnabled:false,curveSegments:12}).scale(1,-1,1).rotateX(-Math.PI/2);
  },[]);
  useEffect(()=>()=>hull.dispose(),[hull]);
  const white='#faf8f2', teak='#cfb284', glassDark='#1f4354', gold='#dfc076', pool='#48c7d4';
  return <group ref={yacht} position={[startX,navigationY,z]} rotation={[0,heading,0]}>
    {/* Subtle stern wake */}
    <Block y={0.03} z={-6.45} w={1.65} h={0.025} d={1.8} c="#99c7cf" shadow={false}/>
    {/* Sleek glacier-white hull with dark hull window band & gold sheer line */}
    <mesh geometry={hull} material={material(white)} castShadow receiveShadow/>
    {[-1,1].map(s=><group key={s}>
      <Block x={s*1.29} y={0.32} z={-0.35} w={0.06} h={0.16} d={6.8} c={glassDark} shadow={false}/>
      <Block x={s*1.31} y={0.54} z={-0.25} w={0.05} h={0.06} d={7.6} c={gold} shadow={false}/>
    </group>)}
    {/* Teak full-length deck + stepped aft beach club swim platform */}
    <Block y={0.58} z={-0.45} w={2.25} h={0.07} d={8.6} c={teak}/>
    <Block y={0.28} z={-5.85} w={2.15} h={0.14} d={0.95} c={teak}/>
    {/* Glowing aft infinity pool on main deck */}
    <Block y={0.64} z={-4.45} w={1.45} h={0.1} d={1.35} c={white}/>
    <Block y={0.68} z={-4.45} w={1.25} h={0.05} d={1.15} c={pool} shadow={false}/>
    {/* Cascading 3-tier sculpted superstructure */}
    <Block y={0.96} z={-0.15} w={2.05} h={0.68} d={5.85} c={white}/>
    <Block y={1.02} z={0.05} w={2.12} h={0.28} d={5.15} c={glassDark} shadow={false}/>
    <Block y={1.52} z={-0.45} w={1.74} h={0.54} d={4.35} c="#fdfbf5"/>
    <Block y={1.56} z={-0.15} w={1.8} h={0.22} d={3.55} c={glassDark} shadow={false}/>
    <Block y={1.98} z={-0.65} w={1.42} h={0.42} d={2.95} c={white}/>
    <Block y={2.02} z={-0.35} w={1.46} h={0.16} d={2.15} c={glassDark} shadow={false}/>
    {/* Sky sundeck with circular jacuzzi & white sun loungers */}
    <Block y={2.22} z={-0.65} w={1.3} h={0.07} d={2.75} c={teak}/>
    <Round y={2.3} z={0.15} r={0.38} h={0.12} c={white} s={12}/>
    <Round y={2.35} z={0.15} r={0.28} h={0.05} c={pool} s={12}/>
    {/* Signature swept-back radar arch & dual white VSAT satellite domes */}
    <Block y={2.62} z={-1.05} w={1.45} h={0.14} d={0.34} c={white}/>
    {[-0.64,0.64].map(dx=><Block key={dx} x={dx} y={2.42} z={-1.02} w={0.14} h={0.44} d={0.32} rx={-0.25} c={white}/>)}
    {[-0.45,0.45].map(dx=><Round key={'d'+dx} x={dx} z={-1.05} y={2.86} r={0.22} h={0.34} c="#fdfbf5" s={10}/>)}
    <Round y={3.1} z={-1.05} r={0.038} h={0.95} c={slate} s={6}/>
    {/* Foredeck helipad (+ optional private helicopter!) */}
    <Round y={0.64} z={3.65} r={0.86} h={0.06} c="#6d787a" s={16}/>
    <Round y={0.68} z={3.65} r={0.68} h={0.03} c={gold} s={16}/>
    <Round y={0.695} z={3.65} r={0.58} h={0.03} c="#6d787a" s={16}/>
    {withHeli&&<group position={[0,0.78,3.65]} rotation={[0,0.45,0]}>
      <Block y={0.18} w={0.42} h={0.3} d={0.78} c="#1d3549"/>
      <Block y={0.22} z={0.18} w={0.38} h={0.18} d={0.34} c="#66b0bd" shadow={false}/>
      <Block y={0.18} z={-0.55} w={0.1} h={0.12} d={0.58} c="#f4f0e4"/>
      <Block y={0.38} w={1.25} h={0.03} d={0.08} c={slate}/>
      <Block y={0.38} w={0.08} h={0.03} d={1.25} c={slate}/>
    </group>}
    {night&&<>
      {/* Subtle maritime nav lights + softly illuminated aft pool */}
      <mesh position={[1.34,1.02,1.65]}><sphereGeometry args={[0.08,8,8]}/><meshBasicMaterial color="#ff453a"/></mesh>
      <mesh position={[-1.34,1.02,1.65]}><sphereGeometry args={[0.08,8,8]}/><meshBasicMaterial color="#32d74b"/></mesh>
      <mesh position={[0,3.6,-1.05]}><sphereGeometry args={[0.09,8,8]}/><meshBasicMaterial color="#fff8d6"/></mesh>
      <mesh position={[0,0.71,-4.45]}><boxGeometry args={[1.25,0.04,1.15]}/><meshBasicMaterial color="#58dbe8"/></mesh>
    </>}
  </group>;
}

export function DockPort({motion,night=false}:{motion:boolean;night?:boolean}) {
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
      {[29.96,36.36,50.48,64.23].map(x=><Hedge key={x} x={x} z={38.79} w={1.61}/>)}
    </StaticGeometry>
    <InfrastructureSign text="HARBOR OFFICE" x={office.at[0]} y={1.35} z={office.at[1]+1.12} width={3.63} height={0.35}/>
    {berthRoutes.map((_,i)=><MovingHarborBoat key={i} index={i} motion={motion} night={night}/>)}
    {/* Well-separated offshore sea lanes (south of harbor mouth & buoys, zero overlap) */}
    <Superyacht startX={-48} z={65.5} speed={2.2} motion={motion} night={night} withHeli/>
    <LuxuryCruiseShip startX={8} z={71.8} speed={-1.5} motion={motion} night={night}/>
    <Superyacht startX={46} z={78.0} speed={2.0} motion={motion} night={night}/>
  </>;
}
