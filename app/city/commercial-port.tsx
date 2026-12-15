import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Group, Shape } from 'three';
import { Block, Gable, material, Round } from './architecture';
import { BayBridge } from './bay-bridge';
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
    <mesh geometry={hull} material={material(large?'#f7f4ec':'#f2efe6')} castShadow receiveShadow/>
    {/* Crisp navy waterline hull stripe */}
    <Block y={large?0.26:0.16} z={0.02} w={beam*0.98} d={length*0.72} h={0.055} c="#26475c" shadow={false}/>
    {/* Warm teak aft deck */}
    <Block y={large?0.368:0.228} z={-length*0.22} w={beam*0.76} d={length*0.44} h={0.035} c="#b88d62"/>
    {sail?<>
      <Round y={1.22} r={0.034} h={2.12} c="#d6d8d4" s={7}/>
      <mesh geometry={sailGeometry} material={material('#faf7ef')} position={[0.01,0.36,0.03]} rotation={[0,Math.PI/2,0]} castShadow/>
      <Block y={0.34} z={-0.18} w={beam*0.58} h={0.14} d={length*0.28} c="#f6f3eb"/>
    </>:<>
      <Block y={large?0.59:0.39} z={0.03} w={beam*0.82} d={length*0.44} h={large?0.52:0.32} c="#faf7f0"/>
      <Block y={large?0.71:0.51} z={0.1} w={beam*0.86} d={length*0.46} h={0.16} c="#244d5c" shadow={false}/>
      <Block y={large?0.87:0.61} z={0.065} w={beam*0.94} d={length*0.54} h={0.14} c="#f5f0e2"/>
      {large&&<>
        <Block y={1.015} z={-0.18} w={beam*0.72} d={length*0.26} h={0.2} c="#f7f4ec"/>
        <Block y={1.15} z={-0.2} w={beam*0.68} d={length*0.24} h={0.075} c="#2e5c6b"/>
        {/* Swept-back radar arch & satellite dome */}
        <Block y={1.28} z={-0.28} w={beam*0.62} h={0.08} d={0.14} c="#faf7f0"/>
        <Round y={1.38} z={-0.28} r={0.12} h={0.16} c="#fdfbf5" s={8}/>
        <Round y={1.28} z={0.28} r={0.032} h={0.55} c="#c89b5d" s={6}/>
        {[-1,1].map(s=><Block key={s} x={s*beam*0.44} y={0.56} z={-length*.24} w={0.045} h={0.045} d={length*.41} c="#e6dec9"/>)}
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
        <Block y={0.44} w={0.085} h={0.56} d={0.088} c="#364c56"/>
        <Block x={w/2} y={0.69} w={w} h={0.048} d={0.062} c="#f0e8d4"/>
        <Block x={w/2} y={0.44} w={w} h={0.028} d={0.036} c="#c89b5d" shadow={false}/>
      </group>;
    });
  });
}

function ServiceBuilding({warehouse=false}:{warehouse?:boolean}) {
  // Modern International Yacht Club Terminal (warehouse=true, 9.15×4.25) & Marina Concierge Pavilion (5.5×4.05)
  const w=warehouse?8.8:5.2;
  const pearl='#f5efe2', glassWall='#376775', bronze='#c89b5d', warmGlow='#fae0a2', cedar='#9a7250', navy='#2b4657';
  return <>
    {/* Raised travertine waterfront terrace */}
    <Block y={0.14} w={w+0.35} h={0.24} d={3.85} c="#dfd6c3"/>
    {/* Ground floor glazed maritime lounge & terminal hall */}
    <Block y={1.08} w={w} h={1.68} d={3.45} c={pearl}/>
    <Block y={1.08} w={w+0.08} h={1.32} d={2.85} c={glassWall} shadow={false}/>
    <Block y={1.08} z={1.74} w={w-0.6} h={1.24} d={0.08} c={glassWall} shadow={false}/>
    <Block y={1.08} z={-1.74} w={w-0.6} h={1.24} d={0.08} c={glassWall} shadow={false}/>
    {/* Warm illuminated waterfront interiors */}
    <Block y={1.05} z={-1.77} w={w-1.2} h={1.02} d={0.05} c={warmGlow} shadow={false}/>
    <Block y={1.05} z={1.77} w={w-1.4} h={1.02} d={0.05} c={warmGlow} shadow={false}/>
    {/* Vertical champagne-bronze facade mullions */}
    {(warehouse?[-3.6,-1.8,0,1.8,3.6]:[-1.8,0,1.8]).map(fx=><group key={'mf'+fx}>
      <Block x={fx} y={1.08} z={-1.78} w={0.12} h={1.68} d={0.16} c={bronze}/>
      <Block x={fx} y={1.08} z={1.78} w={0.12} h={1.68} d={0.16} c={bronze}/>
    </group>)}
    {/* Sweeping cantilevered architectural roof canopy with cedar soffit */}
    <Block y={1.96} w={w+0.62} h={0.16} d={4.15} c={pearl}/>
    <Block y={1.86} w={w+0.48} h={0.08} d={3.98} c={cedar}/>
    <Block y={2.08} w={w+0.68} h={0.09} d={4.22} c={bronze}/>
    {warehouse?<>
      {/* 2nd-Story Yacht Club Sky-Lounge & Panoramic Observation Pavilion */}
      <Block y={2.78} z={0.15} w={5.6} h={1.32} d={2.65} c={pearl}/>
      <Block y={2.78} z={0.15} w={5.7} h={0.96} d={2.15} c={glassWall} shadow={false}/>
      <Block y={2.78} z={-1.2} w={4.6} h={0.86} d={0.06} c={warmGlow} shadow={false}/>
      <Block y={2.78} z={1.5} w={4.6} h={0.86} d={0.06} c={warmGlow} shadow={false}/>
      {/* Sculptural curved-feel maritime wing roof & glowing clerestory crown */}
      <Block y={3.52} z={0.15} w={6.45} h={0.18} d={3.25} c={pearl}/>
      <Block y={3.64} z={0.15} w={6.25} h={0.1} d={3.05} c={navy}/>
      <Block y={3.72} z={0.15} w={3.6} h={0.1} d={1.15} c={warmGlow} shadow={false}/>
      {/* Open-air east & west observation decks with glass-and-bronze railings */}
      {[-3.65,3.65].map(dx=><group key={'od'+dx} position={[dx,2.14,0]}>
        <Block y={0.04} w={1.45} h={0.06} d={3.45} c={cedar} shadow={false}/>
        <Block y={0.28} z={-1.68} w={1.45} h={0.05} d={0.06} c={bronze}/>
      </group>)}
    </>:<>
      {/* Waterfront Concierge & Marina Café Rooftop Terrace with Pergola */}
      <Block y={2.18} w={4.6} h={0.07} d={3.2} c={cedar} shadow={false}/>
      {[-1.4,-0.45,0.45,1.4].map(px=><Block key={'pg'+px} x={px} y={2.92} w={0.1} h={0.08} d={2.5} c={cedar}/>)}
      {[-1.4,1.4].flatMap(px=>[-1.1,1.1].map(pz=><Round key={px+':'+pz} x={px} z={pz} y={2.54} r={0.045} h={0.76} c={navy} s={6}/>))}
    </>}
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
    <PlanSurface polygons={portGround} color="#d6ceb8" y={0.033}/>
    <PlanSurface polygons={portArms} color="#c2b89f" y={waterline} depth={0.75}/>
    <PlanSurface polygons={portArms} color="#dfd7c4" y={0.135} depth={0.026}/>
    <StaticGeometry>
      <group position={[harbor.warehouse.at[0],0,harbor.warehouse.at[1]]} rotation={[0,harbor.warehouse.angle,0]}><ServiceBuilding warehouse/></group>
      <group position={[harbor.service.at[0],0,harbor.service.at[1]]} rotation={[0,harbor.service.angle,0]}><ServiceBuilding/></group>
      {/* Modern Glazed Harbor Control Pavilion & Sculptural Coastal Lighthouse Beacon */}
      <group position={[office.at[0],0.16,office.at[1]]}>
        <Block y={0.82} x={0.45} w={5.05} h={1.58} d={2.02} c="#f4efe2"/>
        <Block y={0.86} x={0.45} w={5.14} h={1.06} d={1.62} c="#336270" shadow={false}/>
        <Block y={0.86} x={0.45} z={1.04} w={4.1} h={0.96} d={0.06} c="#fae0a2" shadow={false}/>
        <Block y={0.86} x={0.45} z={-1.04} w={4.1} h={0.96} d={0.06} c="#fae0a2" shadow={false}/>
        <Block y={1.68} x={0.45} w={5.45} h={0.16} d={2.38} c="#faf7f0"/>
        <Block y={1.8} x={0.45} w={5.3} h={0.09} d={2.24} c="#c89b5d"/>
        {/* Sculptural Coastal Beacon Lighthouse on West End facing Harbor Entrance */}
        <group position={[-2.35,0,0]}>
          <Round y={1.85} r={0.46} r2={0.62} h={3.65} c="#faf7f0" s={16}/>
          <Round y={2.85} r={0.52} h={0.28} c="#2b4657" s={16}/>
          <Round y={3.72} r={0.64} h={0.12} c="#c89b5d" s={16}/>
          <Round y={4.08} r={0.42} h={0.62} c="#fff1be" s={14}/>
          <Round y={4.52} r={0.1} r2={0.54} h={0.34} c="#2b4657" s={14}/>
          <Round y={4.86} r={0.04} h={0.45} c="#c89b5d" s={6}/>
        </group>
      </group>
      {/* West Breakwater Arm Entrance Beacon Pillar */}
      <group position={[-8.3,0.16,59.3]}>
        <Round y={0.95} r={0.24} r2={0.34} h={1.85} c="#f4efe2" s={12}/>
        <Round y={1.96} r={0.28} h={0.1} c="#2b4657" s={12}/>
        <Round y={2.18} r={0.18} h={0.34} c="#79d696" s={10}/>
        <Round y={2.42} r={0.06} r2={0.24} h={0.16} c="#2b4657" s={10}/>
      </group>
      {/* Premium Teak-Decked Floating Yacht Pontoons with Composite Edges & Shore-Power Pedestals */}
      {harbor.pontoons.map(({at,size},i)=><group key={i} position={[at[0],-0.43,at[1]]}>
        <Block w={size[0]} h={0.26} d={size[1]} c="#e8e2d2"/>
        <Block y={0.155} h={0.075} w={size[0]-0.1} d={size[1]-0.1} c="#b88e60"/>
        {Array.from({length:7},(_,j)=><Block key={j} x={size[0]>size[1]?(j-3)*size[0]/7:0} z={size[1]>size[0]?(j-3)*size[1]/7:0}
          y={0.198} w={size[0]>size[1]?0.022:size[0]-0.12} d={size[1]>size[0]?0.022:size[1]-0.12} h={0.014} c="#926f48" shadow={false}/>)}
        {[-1,1].map(s=><group key={s} position={[size[0]>size[1]?s*(size[0]/2-0.16):0,0.18,size[1]>size[0]?s*(size[1]/2-0.22):0]}>
          <Round y={0.26} r={0.072} h={0.54} c="#2e4959" s={8}/>
          <Round y={0.56} r={0.068} h={0.1} c="#ffeaad" s={8}/>
        </group>)}
      </group>)}
      <QuayFence points={[[-28.1,40.4],[-28.1,55.0],[-22.7,60.2],[-8.0,60.2]]}/>
      <QuayFence points={[[8.0,60.2],[22.7,60.2],[28.1,55.0],[28.1,40.4]]}/>
      {harbor.buoys.map(([x,z],i)=><group key={x} position={[x,-0.51,z]}>
        <Round r={0.22} h={0.13} c="#f0ece0" s={10}/>
        <Round y={0.22} r={0.11} r2={0.16} h={0.4} c={i===0?'#48a868':'#d1584d'} s={10}/>
        <Round y={0.46} r={0.095} h={0.11} c="#fff0bd" s={10}/>
      </group>)}
      {/* Modern Navy-and-Gold Marine Yacht Hoist / Port Gantry */}
      <group position={[harbor.cargoAt[0],0,harbor.cargoAt[1]]}>
        <Block y={0.08} w={4.4} h={0.14} d={2.5} c="#cbc3b0"/>
        {[-1,1].flatMap(s=>[-1,1].map(t=><Block key={s+':'+t} x={s*1.38} z={t*0.72} y={1.65} w={0.16} h={3.18} d={0.16} c="#2c495c"/>))}
        <Block y={3.24} w={4.75} h={0.28} d={1.58} c="#2c495c"/>
        <Block y={3.4} w={4.82} h={0.09} d={1.64} c="#d4a759"/>
        <Block y={3.52} w={3.6} h={0.12} d={0.68} c="#f4efe2"/>
        <Block x={0.85} z={0.18} y={2.55} w={0.04} h={1.22} d={0.045} c="#c89b5d"/>
        {/* Crisp maritime supply containers */}
        <Block x={-0.55} z={-0.96} y={0.5} w={1.88} h={0.78} d={0.68} c="#2e5e6e"/>
        <Block x={-0.32} z={-0.97} y={1.0} w={1.52} h={0.46} d={0.64} c="#c97254"/>
      </group>
      {/* === WORLD-CLASS MARINA WATERFRONT ESPLANADE (x = -28.2..+28.2, z = 34.1..39.5) === */}
      {/* Continuous Teak Quay Boardwalk & Nautical Mooring Bollards */}
      <Block x={0} y={0.075} z={38.9} w={56.0} h={0.05} d={1.32} c="#b88e60" shadow={false}/>
      <Block x={0} y={0.09} z={39.52} w={56.2} h={0.07} d={0.22} c="#f0e8d4" shadow={false}/>
      {Array.from({length:11},(_,i)=>{
        const bx=-26+i*5.2;
        return <Round key={'qb'+i} x={bx} z={39.32} y={0.24} r={0.08} h={0.32} c="#2c4657" s={8}/>;
      })}

      {/* West Gap (x = -15.4..-5.7): Nautical Compass Plaza & Waterfront Café Terrace */}
      <group position={[-10.55,0.06,36.2]}>
        <Block y={0.02} w={8.8} h={0.04} d={3.9} c="#e4dcc8" shadow={false}/>
        <Round y={0.045} r={1.55} h={0.03} c="#f5efe2" s={24}/>
        <Round y={0.058} r={1.25} h={0.025} c="#2c495c" s={24}/>
        <Round y={0.07} r={0.95} h={0.025} c="#e6dec9" s={24}/>
        <Block y={0.08} w={2.1} h={0.02} d={0.14} c="#c89b5d" shadow={false}/>
        <Block y={0.08} w={0.14} h={0.02} d={2.1} c="#c89b5d" shadow={false}/>
        {/* 3 Chic Coastal Café Umbrella Tables */}
        {[-3.1,0,3.1].map((ux,ui)=><group key={'cu'+ui} position={[ux,0.04,ui===1?1.35:0.35]}>
          <Round y={0.32} r={0.05} h={0.6} c="#2e4552" s={6}/>
          <Round y={0.62} r={0.44} h={0.07} c="#faf7f0" s={12}/>
          <Round y={1.12} r={0.035} h={0.96} c="#2e4552" s={6}/>
          <Round y={1.64} r={0.09} r2={0.82} h={0.28} c={ui===1?'#2c495c':'#f2ead8'} s={8}/>
        </group>)}
      </group>

      {/* East Gap (x = +5.7..+17.6): Yacht Club Viewing Pergola & VIP Valet Drop-Off */}
      <group position={[11.4,0.06,36.5]}>
        <Block y={0.02} w={9.8} h={0.04} d={4.1} c="#e4dcc8" shadow={false}/>
        {/* Shaded Glass-and-Cedar Marina Viewing Pergola */}
        <group position={[0,0.04,0.45]}>
          <Block y={0.06} w={6.6} h={0.1} d={2.3} c="#b88e60"/>
          {[-2.9,-1.45,0,1.45,2.9].map(px=><Block key={'vp'+px} x={px} y={1.72} w={0.12} h={0.09} d={2.25} c="#9a6d48"/>)}
          <Block y={1.82} w={6.8} h={0.12} d={2.45} c="#f5efe2"/>
          <Block y={1.9} w={6.9} h={0.06} d={2.52} c="#c89b5d"/>
          {[-3.1,0,3.1].flatMap(px=>[-0.95,0.95].map(pz=><Round key={px+':'+pz} x={px} z={pz} y={0.92} r={0.065} h={1.76} c="#2c4657" s={6}/>))}
          {/* Warm lounge seating beneath pergola */}
          {[-1.5,1.5].map(sx=><Block key={'ls'+sx} x={sx} y={0.32} w={2.1} h={0.36} d={0.78} c="#f5efe2"/>)}
        </group>
        {/* VIP Valet Drop-Off Bay along Harbor Blvd with 2 Luxury Cars */}
        {[-2.1,2.1].map((vx,vi)=><group key={'vc'+vi} position={[vx,0.05,-1.55]} rotation={[0,Math.PI/2,0]}>
          <Block y={0.2} w={0.78} h={0.28} d={1.58} c={vi===0?'#2b4352':'#f2ead8'}/>
          <Block y={0.4} z={-0.08} w={0.64} h={0.26} d={0.78} c="#3b5a64"/>
        </group>)}
      </group>

      {/* Ornamental Coastal Trees Framing the Entire Marina Esplanade */}
      {[-25.2,-14.9,-6.3,6.3,16.4,25.2].map((tx,ti)=><group key={'mt'+ti} position={[tx,0.06,36.2]}>
        <Block y={0.14} w={1.35} h={0.24} d={1.35} c="#e4dcc8"/>
        <Round y={0.68} r={0.09} h={0.98} c="#6d533e" s={6}/>
        <mesh position={[0,1.42,0]} material={material(ti%2===0?'#5c8a50':'#729958')} castShadow>
          <icosahedronGeometry args={[0.56,1]}/>
        </mesh>
      </group>)}

      {/* Breakwater Waterfront Benches & Coastal Planters */}
      {[[-27.1,44.5,Math.PI/2],[-27.1,51.0,Math.PI/2],[27.1,44.5,-Math.PI/2],[27.1,51.0,-Math.PI/2]].map(([bx,bz,ry],i)=><group key={'mb'+i} position={[bx,0.16,bz]} rotation={[0,ry,0]}>
        <Block y={0.26} w={1.6} h={0.1} d={0.46} c="#a87c52"/>
        <Block y={0.48} z={-0.2} w={1.6} h={0.22} d={0.08} c="#966c46"/>
      </group>)}
      {[-24.2,-14.0,-7.6,7.6,14.5,24.8].map(x=><Hedge key={x} x={x} z={38.05} w={1.65}/>)}
    </StaticGeometry>
    {/* Moored International Luxury Yacht & Sailboat Fleet in Outer West & East Slips */}
    {([
      [-15.2,41.9,Math.PI/2,5.1,1.82,'yacht'],[-15.2,46.1,Math.PI/2,3.9,1.34,'motor'],
      [-15.2,50.3,Math.PI/2,3.3,1.08,'sail'],[-15.2,54.4,Math.PI/2,4.8,1.72,'yacht'],
      [-22.3,44.6,0,5.4,1.88,'yacht'],[-22.3,51.0,0,3.8,1.32,'motor'],
      [15.2,41.9,-Math.PI/2,4.9,1.78,'yacht'],[15.2,46.1,-Math.PI/2,3.4,1.1,'sail'],
      [15.2,50.3,-Math.PI/2,5.1,1.82,'yacht'],[15.2,54.4,-Math.PI/2,4.0,1.38,'motor'],
      [22.3,44.6,0,5.2,1.84,'yacht'],[22.3,51.0,0,3.6,1.18,'sail'],
    ] as const).map(([mx,mz,rot,len,bm,k],i)=><group key={'mv'+i} position={[mx,navigationY,mz]} rotation={[0,rot,0]}>
      <Boat length={len} beam={bm} kind={k} night={night}/>
    </group>)}
    {night&&<>
      {/* Glowing Lighthouse & Breakwater Entrance Beacons at night */}
      <mesh position={[office.at[0]-2.35,4.24,office.at[1]]}><sphereGeometry args={[0.38,10,10]}/><meshBasicMaterial color="#fff3c4"/></mesh>
      <mesh position={[-8.3,2.34,59.3]}><sphereGeometry args={[0.2,8,8]}/><meshBasicMaterial color="#4de07e"/></mesh>
    </>}
    <InfrastructureSign text="CELERES INT'L MARINA" x={harbor.warehouse.at[0]} y={2.26} z={harbor.warehouse.at[1]+2.22} width={5.8} height={0.44}/>
    <InfrastructureSign text="HARBOR CONTROL" x={office.at[0]+0.45} y={1.72} z={office.at[1]+1.22} width={3.6} height={0.34}/>
    {berthRoutes.map((_,i)=><MovingHarborBoat key={i} index={i} motion={motion} night={night}/>)}
    {/* Monumental Cable-Stayed Bay Bridge where the former Harbor stood */}
    <BayBridge night={night}/>
    {/* Well-separated offshore sea lanes (south of expanded harbor mouth & buoys, sailing cleanly under Celeres Bay Bridge) */}
    <Superyacht startX={-48} z={68.5} speed={2.2} motion={motion} night={night} withHeli/>
    <LuxuryCruiseShip startX={8} z={75.0} speed={-1.5} motion={motion} night={night}/>
    <Superyacht startX={46} z={81.5} speed={2.0} motion={motion} night={night}/>
  </>;
}
