import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Block, HipRoof, PH, Round, material } from './architecture';
import { StaticGeometry } from './static-geometry';
import { Car, Traffic } from './traffic';
import { airport, backgroundGroves, backgroundRoads, groves, landmarks, nodes, roads, roadWidths, shorelineZ, streetFurniture } from './master-plan';
import { clearsRoadway, Streets } from './streets';
import { Coast, NeighborhoodSurfaces, SurroundingBlocks, WindTurbineRotors } from './urban-district';
import { FlatTerrain, InlandLake, RegionalAirport } from './infrastructure';
import { DockPort, ShoppingMall } from './commercial-port';

// The two lawns taper to the midpoint of the museum's curved frontage.
const museumTrees=[-1,1].flatMap(side=>[
  {x:-3.67,z:1.75+side*8.97,s:0.82,type:0},
  {x:-2.16,z:1.75+side*8.59,s:0.71,type:1},
  {x:-3.51,z:1.75+side*7.35,s:0.91,type:1},
  {x:-3.91,z:1.75+side*5.86,s:0.61,type:0},
]);

const workshopTrees=[
  {x:39.82,z:-7.12,s:0.88,type:1},
  {x:38.31,z:-6.82,s:0.74,type:0},
  {x:39.46,z:-5.51,s:0.88,type:2},
  {x:39.96,z:-4.02,s:0.69,type:0},
  {x:40.34,z:-2.73,s:0.52,type:1},
];

const innovationTrees=[
  {x:24,z:18.55,s:0.92,type:1},
  {x:25.72,z:17.8,s:0.59,type:0},
  {x:27.37,z:17.19,s:0.51,type:2},
  {x:29.04,z:16.77,s:0.68,type:1},
  {x:30.89,z:16.23,s:0.98,type:0},
  {x:32.85,z:16.34,s:1.05,type:1},
  {x:34.02,z:18.18,s:0.91,type:0},
  {x:31.98,z:17.62,s:0.5,type:2},
];

const culturalCenterTrees=[
  {x:40.3,z:7.35,s:0.52,type:1},
  {x:39.95,z:8.55,s:0.72,type:0},
  {x:39.55,z:9.85,s:0.86,type:2},
  {x:38.4,z:10.85,s:0.74,type:0},
  {x:39.85,z:11.15,s:0.9,type:1},
];

const bayfrontMallTrees=[
  {x:1.4,z:17.45,s:0.76,type:2},
  {x:2.6,z:16.85,s:0.84,type:0},
  {x:3.45,z:17.45,s:0.68,type:1},
  {x:4.35,z:16.35,s:0.96,type:1},
  {x:5.95,z:16.75,s:0.72,type:2},
  {x:7.65,z:16.95,s:0.88,type:0},
  {x:9.45,z:17.2,s:0.74,type:1},
  {x:11.25,z:17.5,s:0.55,type:2},
];

const trees=[...groves,...backgroundGroves].flatMap(({at,span,count},group)=>Array.from({length:count},(_,i)=>({
  x:at[0]+((i/(count-1||1))-0.5)*span[0],
  z:at[1]+(Math.sin(i*2.4+group)*0.42)*span[1],
  s:0.75+(i*11+group*7)%9*0.071,type:(i+group)%3,
}))).concat(museumTrees,workshopTrees,innovationTrees,culturalCenterTrees,bayfrontMallTrees).filter(({x,z,s})=>clearsRoadway(x,z,s*1.12+0.06));

const groveShades = ['#527e52','#809b55','#a5ad5c'].map(c=>new Color(c));
const groveCanopy=trees.flatMap(t=>[
  {x:t.x,y:t.s*1.69,z:t.z,s:t.s,shade:t.type},
  {x:t.x-0.33*t.s,y:t.s*1.33,z:t.z+0.25*t.s,s:t.s*0.64,shade:(t.type+1)%3},
  {x:t.x+0.39*t.s,y:t.s*1.51,z:t.z-0.16*t.s,s:t.s*0.7,shade:(t.type+2)%3},
]);

function Grove({motion,mobile=false}:{motion:boolean;mobile?:boolean}) {
  const grove=useRef<Group>(null);
  const trunksRef=useRef<InstancedMesh>(null);
  const canopyRef=useRef<InstancedMesh>(null);
  useFrame(({clock})=>{if(grove.current&&motion)grove.current.rotation.z=Math.sin(clock.elapsedTime*0.76)*0.002;});
  useLayoutEffect(()=>{
    const object=new Object3D();
    const trunks=trunksRef.current;
    if(trunks){
      trees.forEach((t,i)=>{
        object.position.set(t.x,t.s*0.52,t.z);
        object.scale.set(t.s,t.s,t.s);
        object.rotation.set(0,0,0);
        object.updateMatrix();
        trunks.setMatrixAt(i,object.matrix);
      });
      trunks.instanceMatrix.needsUpdate=true;
    }
    const canopies=canopyRef.current;
    if(canopies){
      groveCanopy.forEach((t,i)=>{
        object.position.set(t.x,t.y,t.z);
        object.scale.set(t.s,t.s*1.22,t.s);
        object.rotation.set(i*0.12,i*1.7,i*0.26);
        object.updateMatrix();
        canopies.setMatrixAt(i,object.matrix);
        canopies.setColorAt(i,groveShades[t.shade]);
      });
      canopies.instanceMatrix.needsUpdate=true;
      if(canopies.instanceColor)canopies.instanceColor.needsUpdate=true;
    }
  },[mobile]);
  return <>
    <instancedMesh ref={trunksRef} args={[undefined,material('#765a40'),trees.length]} castShadow receiveShadow frustumCulled={false}>
      <cylinderGeometry args={[0.1,0.175,1.03,6]}/>
    </instancedMesh>
    <group ref={grove}>
      <instancedMesh ref={canopyRef} args={[undefined,material('#ffffff'),groveCanopy.length]} castShadow receiveShadow frustumCulled={false}>
        <icosahedronGeometry args={[0.79,mobile?0:1]}/>
      </instancedMesh>
    </group>
  </>;
}

let sharedLampGlow:CanvasTexture|null=null;
function lampGlowTexture() {
  if(sharedLampGlow||typeof document==='undefined')return sharedLampGlow;
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(ctx){
    const grad=ctx.createRadialGradient(64,64,2,64,64,62);
    grad.addColorStop(0,'rgba(255,222,145,0.95)');
    grad.addColorStop(0.38,'rgba(255,184,82,0.48)');
    grad.addColorStop(0.75,'rgba(255,148,48,0.12)');
    grad.addColorStop(1,'rgba(255,148,48,0)');
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  }
  sharedLampGlow=new CanvasTexture(canvas);
  sharedLampGlow.colorSpace=SRGBColorSpace;
  return sharedLampGlow;
}

const lampBulbMaterial = new MeshStandardMaterial({ color: '#ffdf9e', emissive: '#ffbe5c', emissiveIntensity: 0.08, roughness: 0.78 });

export function StreetLamps({positions,night}:{positions:readonly (readonly [number,number])[];night:boolean}) {
  const baseRef=useRef<InstancedMesh>(null);
  const poleRef=useRef<InstancedMesh>(null);
  const bulbRef=useRef<InstancedMesh>(null);
  const haloRef=useRef<InstancedMesh>(null);
  const glowRef=useRef<InstancedMesh>(null);
  const glow=useMemo(()=>night?lampGlowTexture():null,[night]);

  const geos=useMemo(()=>{
    const base=new CylinderGeometry(0.15,0.15,0.24,10);
    base.translate(0,0.165,0);
    const pole=new CylinderGeometry(0.053,0.053,1.52,7).toNonIndexed();
    pole.translate(0,0.88,0);
    const arm=new BoxGeometry(0.095,0.071,0.35).toNonIndexed();
    arm.translate(0,1.58,0.16);
    const poleArm=mergeGeometries([pole,arm])!;
    pole.dispose();arm.dispose();
    const bulb=new BoxGeometry(0.25,0.13,0.31);
    bulb.translate(0,1.58,0.36);
    const halo=new SphereGeometry(0.38,8,8);
    halo.translate(0,1.58,0.36);
    const groundGlow=new PlaneGeometry(6.4,6.4);
    groundGlow.rotateX(-Math.PI/2);
    groundGlow.translate(0,0.145,0.36);
    return {base,poleArm,bulb,halo,groundGlow};
  },[]);

  useEffect(()=>()=>{
    geos.base.dispose();
    geos.poleArm.dispose();
    geos.bulb.dispose();
    geos.halo.dispose();
    geos.groundGlow.dispose();
  },[geos]);

  useEffect(()=>{
    lampBulbMaterial.emissiveIntensity=night?3.4:0.08;
  },[night]);

  useLayoutEffect(()=>{
    const dummy=new Object3D();
    const targets=[baseRef.current,poleRef.current,bulbRef.current,haloRef.current,glowRef.current];
    positions.forEach(([x,z],i)=>{
      dummy.position.set(x,0,z);
      dummy.updateMatrix();
      for(const mesh of targets)mesh?.setMatrixAt(i,dummy.matrix);
    });
    for(const mesh of targets)if(mesh)mesh.instanceMatrix.needsUpdate=true;
  },[positions,night]);

  return <>
    <instancedMesh ref={baseRef} args={[geos.base,material('#445558'),positions.length]} frustumCulled={false}/>
    <instancedMesh ref={poleRef} args={[geos.poleArm,material('#394f51'),positions.length]} frustumCulled={false}/>
    <instancedMesh ref={bulbRef} args={[geos.bulb,lampBulbMaterial,positions.length]} frustumCulled={false}/>
    {night&&glow&&<>
      <instancedMesh ref={haloRef} args={[geos.halo,undefined,positions.length]} frustumCulled={false} raycast={()=>null}>
        <meshBasicMaterial color="#ffd584" transparent opacity={0.35} blending={AdditiveBlending} depthWrite={false}/>
      </instancedMesh>
      <instancedMesh ref={glowRef} args={[geos.groundGlow,undefined,positions.length]} frustumCulled={false} raycast={()=>null}>
        <meshBasicMaterial map={glow} transparent opacity={0.44} blending={AdditiveBlending} depthWrite={false}/>
      </instancedMesh>
    </>}
  </>;
}

export function Bench({x=0,z=0,angle=0}:{x?:number;z?:number;angle?:number}) {
  return <group position={[x,0,z]} rotation={[0,angle,0]}>
    <Block y={0.37} w={1.26} h={0.1} d={0.42} c="#b38150"/>
    <Block y={0.61} z={-0.19} w={1.26} h={0.22} d={0.07} c="#a66f46"/>
    {[-0.44,0.44].map(a=><Block key={a} x={a} y={0.19} w={0.075} h={0.39} d={0.32} c="#405251"/>)}
  </group>;
}

const parkLampPositions:readonly (readonly [number,number])[]=[
  [-12.2,-3.2],[-12.2,3.2],[-3.6,-3.6],[3.6,-3.6],[-3.6,3.6],[3.6,3.6],[12.2,-3.2],[12.2,3.2],[0,-8.0],[0,8.0]
];

export function Park({motion,night=false}:{motion:boolean;night?:boolean}) {
  const jets=useRef<Group>(null);
  useFrame(({clock})=>{if(jets.current&&motion){jets.current.rotation.y=clock.elapsedTime*0.65;jets.current.scale.y=1+Math.sin(clock.elapsedTime*2.6)*0.15;}});
  const limestone=PH.limestone, trimLight=PH.ivory, stone=PH.coral, water=PH.water, waterLight='#65cddb';
  const slateRoof=PH.teja, domeTeal='#4b7a74', glassWall=PH.mallGlass, warmGlow=PH.capiz, gold=PH.gold;
  const cedar=PH.narra, hedge=PH.hedge;
  const flowerColors=[PH.bougainvillea,'#f2c15a','#de98aa',PH.gold];

  return <>
    <StaticGeometry>
    {/* === GRAND OVAL CENTRAL PARK TURF, TRAVERTINE PROMENADE & INNER LAWN === */}
    <group scale={[1.63,1,1]}>
      <Round y={0.015} r={10.45} h={0.05} c="#84a162" s={56}/>
      <Round y={0.032} r={9.88} h={0.04} c="#e4d8be" s={56}/>
      <Round y={0.046} r={9.05} h={0.04} c="#769856" s={56}/>
    </group>

    {/* Grand Axial Travertine Boulevards (East-West & North-South) */}
    <Block y={0.066} w={31.2} h={0.07} d={2.15} c="#e6dcc4"/>
    <Block y={0.066} w={2.15} h={0.07} d={18.6} c="#e6dcc4"/>
    {/* Grand Reflecting Water Canals flanking East & West Boulevards */}
    {[-8.4,8.4].map(cx=><group key={'rc'+cx} position={[cx,0,0]}>
      <Block y={0.11} w={6.2} h={0.12} d={0.95} c={limestone}/>
      <Block y={0.18} w={5.85} h={0.05} d={0.65} c={water} shadow={false}/>
      {/* Sleek center limestone pedestrian crossover */}
      <Block y={0.21} w={1.15} h={0.08} d={1.12} c={trimLight}/>
    </group>)}

    {/* Grand Central Monumental Circular Plaza */}
    <Round y={0.078} r={4.65} h={0.08} c={limestone} s={36}/>
    <Round y={0.092} r={3.85} h={0.07} c="#dfd3ba" s={32}/>

    {/* === CENTER MONUMENT: GRAND 3-TIER MARBLE FOUNTAIN & GOLDEN CELESTIAL GLOBE === */}
    <Round y={0.28} r={3.05} h={0.38} c={limestone} s={36}/>
    <Round y={0.49} r={2.7} h={0.14} c={water} s={36}/>
    <Round y={0.57} r={1.85} h={0.05} c={warmGlow} s={28}/>
    <Round y={0.59} r={1.68} h={0.05} c={water} s={28}/>
    <Round y={0.82} r={0.54} r2={0.86} h={0.68} c={trimLight} s={18}/>
    <Round y={1.24} r={1.42} r2={0.72} h={0.24} c={trimLight} s={24}/>
    <Round y={1.39} r={1.2} h={0.06} c={waterLight} s={24}/>
    <Round y={1.76} r={0.26} r2={0.44} h={0.68} c={limestone} s={14}/>
    <Round y={2.16} r={0.66} r2={0.3} h={0.18} c={trimLight} s={16}/>
    {/* Golden Celestial Sculpture crowning the Central Fountain */}
    <Round y={2.48} r={0.14} h={0.48} c={gold} s={10}/>
    <mesh position={[0,2.86,0]} material={material(gold)} castShadow>
      <icosahedronGeometry args={[0.36,1]}/>
    </mesh>

    {/* Four Classical Limestone & Cedar Pergola Arches framing the Cardinal Approaches */}
    {[-6.5,6.5].map(pz=><group key={'np'+pz} position={[0,0,pz]}>
      {[-1.45,1.45].map(px=><group key={px} position={[px,0,0]}>
        <Block y={0.42} w={0.46} h={0.72} d={0.46} c={limestone}/>
        <Round y={1.48} r={0.13} h={1.48} c={trimLight} s={10}/>
      </group>)}
      <Block y={2.32} w={3.45} h={0.2} d={0.46} c={trimLight}/>
      <Block y={2.46} w={3.2} h={0.12} d={0.38} c={slateRoof}/>
      {[-0.95,0,0.95].map(vx=><Block key={vx} x={vx} y={2.56} w={0.56} h={0.12} d={0.42} c="#6d9258"/>)}
    </group>)}

    {/* === NORTHWEST QUADRANT: OPEN-AIR SYMPHONY AMPHITHEATER & ACOUSTIC SHELL === */}
    <group position={[-8.6,0,-3.55]}>
      {/* Stepped Limestone Plaza Base & Semicircular Seating Tiers */}
      <Round y={0.16} r={2.85} h={0.22} c={stone} s={24}/>
      <Round y={0.3} r={2.15} h={0.16} c={limestone} s={20}/>
      <Round y={0.42} z={-0.35} r={1.55} h={0.16} c={cedar} s={16}/>
      {/* Sculptural Curved Modern-Classical Acoustic Shell Canopy */}
      <Round y={1.52} z={-0.65} r={1.75} h={2.05} c={trimLight} s={16}/>
      <Round y={1.52} z={-0.45} r={1.52} h={1.75} c={warmGlow} s={16}/>
      <mesh position={[0,2.45,-0.55]} scale={[1.15,0.72,0.92]} material={material(domeTeal)} castShadow>
        <sphereGeometry args={[1.72,18,10,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={3.82} z={-0.55} r={0.07} h={0.45} c={gold} s={8}/>
      {/* Flanking Classical Columns */}
      {[-1.55,1.55].map(cx=><Round key={cx} x={cx} y={1.38} z={0.35} r={0.11} h={2.1} c={trimLight} s={10}/>)}
    </group>

    {/* === NORTHEAST QUADRANT: CRYSTAL PALACE BOTANICAL CONSERVATORY === */}
    <group position={[8.6,0,-3.55]}>
      <Block y={0.2} w={6.6} h={0.3} d={4.4} c={stone}/>
      {/* Flanking Arched Glass Exhibition Wings */}
      <Block y={1.28} w={5.8} h={1.85} d={3.2} c={glassWall}/>
      <Block y={1.28} z={1.62} w={5.1} h={1.45} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={1.28} z={-1.62} w={5.1} h={1.45} d={0.08} c={warmGlow} shadow={false}/>
      {[-2.6,-1.3,0,1.3,2.6].map(gx=><group key={gx}>
        <Block x={gx} y={1.28} z={1.66} w={0.12} h={1.88} d={0.14} c={trimLight}/>
        <Block x={gx} y={1.28} z={-1.66} w={0.12} h={1.88} d={0.14} c={trimLight}/>
      </group>)}
      <Block y={2.26} w={6.1} h={0.18} d={3.5} c={trimLight}/>
      {/* Central Raised Ribbed Crystal Glass Dome & Clerestory */}
      <Round y={2.62} r={1.68} h={0.62} c={trimLight} s={20}/>
      <Round y={2.62} r={1.72} h={0.38} c={warmGlow} s={20}/>
      <mesh position={[0,2.92,0]} scale={[1.15,0.88,0.92]} material={material('#79a0a4')} castShadow>
        <sphereGeometry args={[1.64,22,12,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={4.52} r={0.12} r2={0.32} h={0.36} c={gold} s={10}/>
    </group>

    {/* === SOUTHEAST QUADRANT: BOTANICAL KOI LAGOON, ARCHED BRIDGE & VIEWING DECK === */}
    <group position={[8.6,0,3.65]}>
      <group scale={[1.42,1,0.88]}>
        <Round y={0.07} r={3.25} h={0.12} c={limestone} s={28}/>
        <Round y={0.11} r={2.92} h={0.08} c="#4ba8b8" s={28}/>
      </group>
      {/* Floating Botanical Lily Pads */}
      {[[-2.4,-1.2],[-1.8,1.3],[2.2,-1.1],[2.6,0.9],[0.4,-1.8]].map(([lx,lz],li)=>(
        <Round key={'lp'+li} x={lx} y={0.17} z={lz} r={0.34+(li%2)*0.12} h={0.04} c={li%2===0?'#659150':'#78a35c'} s={10}/>
      ))}
      {/* Stepped Arched Timber & Limestone Footbridge */}
      <Block x={-1.95} y={0.34} w={1.45} h={0.12} d={1.25} rz={0.22} c={cedar}/>
      <Block y={0.52} w={2.55} h={0.14} d={1.25} c={cedar}/>
      <Block x={1.95} y={0.34} w={1.45} h={0.12} d={1.25} rz={-0.22} c={cedar}/>
      {[-0.58,0.58].map(bz=><group key={bz}>
        <Block y={0.86} z={bz} w={2.6} h={0.09} d={0.09} c="#6d4e34"/>
        {[-1.2,0,1.2].map(bx=><Block key={bx} x={bx} z={bz} y={0.68} w={0.09} h={0.38} d={0.09} c={trimLight}/>)}
      </group>)}
      {/* Waterside Filipino Kubo Viewing Pavilion Deck */}
      <Block x={-3.55} y={0.22} z={1.35} w={1.9} h={0.16} d={1.8} c={cedar}/>
      <HipRoof x={-3.55} y={1.52} z={1.35} w={1.9} d={1.8} h={0.82} c={PH.nipa} eave={0.55} trim={PH.nipaDark} soffit={cedar} rafters={false}/>
      {[-0.78,0.78].flatMap(dx=>[-0.75,0.75].map(dz=><Round key={dx+':'+dz} x={-3.55+dx} y={0.88} z={1.35+dz} r={0.07} h={1.22} c={PH.kamagong} s={8}/>))}
    </group>

    {/* === SOUTHWEST QUADRANT: EUROPEAN FORMAL PARTERRE & GOLDEN SCULPTURE GARDEN === */}
    <group position={[-8.6,0,3.65]}>
      <Block y={0.08} w={6.6} h={0.12} d={4.6} c={limestone}/>
      <Block y={0.15} w={6.1} h={0.06} d={4.1} c="#e6dcc4" shadow={false}/>
      {/* Four Clipped Boxwood Hedge & Seasonal Flower Parterres */}
      {[-1.75,1.75].flatMap((px,pi)=>[-1.1,1.1].map((pz,zi)=><group key={pi+':'+zi} position={[px,0.2,pz]}>
        <Block w={2.15} h={0.22} d={1.35} c={hedge}/>
        <Block y={0.06} w={1.65} h={0.16} d={0.88} c="#769856"/>
        {[-0.52,0,0.52].map((fx,fi)=><Round key={fi} x={fx} y={0.16} r={0.19} h={0.14} c={flowerColors[(pi+zi+fi)%flowerColors.length]} s={7}/>)}
      </group>))}
      {/* Central Modernist Civic Golden Sculpture on Stepped Plinth */}
      <Round y={0.28} r={0.78} h={0.24} c={trimLight} s={16}/>
      <Block y={0.72} w={0.52} h={0.72} d={0.52} c={limestone}/>
      <Round y={1.36} r={0.34} h={0.48} c={gold} s={14}/>
    </group>

    {/* Formal Linear Hedge & Flower Borders flanking Central Plaza */}
    {[-4.7,4.7].flatMap((bx,bi)=>[-4.35,4.35].map((bz,zi)=><group key={'fl'+bi+':'+zi} position={[bx,0,bz]}>
      <Block y={0.1} w={2.5} h={0.14} d={1.65} c={limestone}/>
      <Block y={0.22} w={2.15} h={0.16} d={1.3} c={hedge}/>
      {[-0.65,0,0.65].map((fx,fi)=><Round key={fi} x={fx} y={0.32} r={0.19} h={0.14} c={flowerColors[(bi+zi+fi)%flowerColors.length]} s={7}/>)}
    </group>))}

    {/* === LUSH MULTI-LAYERED BOTANICAL TREE CANOPY RINGING THE OVAL === */}
    {Array.from({length:18},(_,i)=>{
      const a=(i+0.5)*Math.PI/9;
      return [Math.cos(a)*14.35,Math.sin(a)*8.25];
    }).map(([tx,tz],ti)=>{
      const mainColor=ti%4===0?'#de98aa':ti%4===1?'#55824a':ti%4===2?'#769c54':'#97a858';
      const subColor=ti%4===0?'#e8aebc':'#6a9456';
      const h=1.18+(ti%3)*0.22;
      return <group key={'tr'+ti} position={[tx,0,tz]}>
        <Round y={h*0.52} r={0.11} r2={0.14} h={h} c="#6d523d" s={7}/>
        <mesh position={[0,h+0.42,0]} material={material(mainColor)} castShadow><icosahedronGeometry args={[0.78,1]}/></mesh>
        <mesh position={[0.36,h+0.2,0.22]} material={material(subColor)} castShadow><icosahedronGeometry args={[0.48,1]}/></mesh>
        <mesh position={[-0.32,h+0.16,-0.2]} material={material(mainColor)} castShadow><icosahedronGeometry args={[0.44,1]}/></mesh>
      </group>;
    })}

    {/* Promenade Benches */}
    {[-1,1].flatMap(x=>[-1,1].map(z=><Bench key={x+':'+z} x={x*3.35} z={z*2.95} angle={z===1?Math.PI:0}/>))}
    </StaticGeometry>
    <group ref={jets} position={[0,0.8,0]}>
      {Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return <group key={i} rotation={[0,a,0]}>
          <Block z={1.52} y={0.66} w={0.055} h={1.15} d={0.055} c="#a8e6e2" rx={0.54} shadow={false}/>
          <Round z={1.08} y={1.22} r={0.09} h={0.18} c="#d6f2e8"/>
        </group>;
      })}
      <Round y={1.68} r={0.09} h={1.12} c="#c5ece6"/>
    </group>
    {/* Ornamental Park Lamps */}
    <StreetLamps positions={parkLampPositions} night={night}/>
  </>;
}

function WelcomeSign() {
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=128;
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    ctx.fillStyle='#365b4e';ctx.fillRect(0,0,768,128);
    ctx.strokeStyle='#c3d2a4';ctx.lineWidth=3;ctx.strokeRect(9,9,750,110);
    ctx.fillStyle='#f9eccc';ctx.textAlign='center';
    ctx.font='bold 32px Georgia';ctx.fillText('ANTHONY L. CELERES',384,55);
    ctx.font='19px sans-serif';ctx.fillText('COMPUTER SCIENCE STUDENT · DEVELOPER · RESEARCHER',384,92);
    const map=new CanvasTexture(canvas);
    map.colorSpace=SRGBColorSpace;
    map.anisotropy=4;
    return map;
  },[]);
  useEffect(()=>()=>texture?.dispose(),[texture]);
  if(!texture)return null;
  return <mesh position={[0,1.64,4.105]}>
    <planeGeometry args={[5.35,0.89]}/><meshBasicMaterial map={texture}/>
  </mesh>;
}

function Kiosk() {
  // Modern Filipino Kubo / Silong Park Pavilion with overhanging nipa roof & capiz lantern frieze
  return <>
    <Block y={0.08} w={7.65} h={0.14} d={6.2} c={PH.coral}/>
    <Block y={1.22} z={-0.45} w={3.65} h={2.2} d={1.92} c={PH.adobe}/>
    <Block y={1.6} z={0.53} w={2.7} h={0.86} d={0.11} c={PH.capiz} shadow={false}/>
    <Block y={1.14} z={0.68} w={2.9} h={0.12} d={0.44} c={PH.bamboo}/>
    {/* Narra timber posts framing the shaded pavilion */}
    {[-1.95,1.95].flatMap(px=>[-1.55,0.7].map(pz=><Round key={px+':'+pz} x={px} z={pz} y={1.18} r={0.09} h={2.2} c={PH.kamagong} s={8}/>))}
    {/* Steep overhanging nipa-thatch HipRoof with warm capiz skylight band */}
    <HipRoof y={2.36} z={-0.4} w={4.0} d={2.3} h={1.22} c={PH.nipa} eave={0.95} trim={PH.nipaDark} ridge={PH.kamagong} soffit={PH.narra} rafters={false}/>
    <Bench x={0.1} z={1.84}/>
    <Block x={2.42} z={0.39} y={0.78} w={0.84} h={1.47} d={0.16} c={PH.kamagong}/>
    <Block x={2.42} z={0.49} y={0.91} w={0.66} h={0.92} d={0.06} c={PH.capiz} shadow={false}/>
    <Block z={3.98} y={1.64} w={5.54} h={1.01} d={0.22} c={PH.narra}/>
    <WelcomeSign/>
    {[-2.59,2.59].map(x=><Block key={x} x={x} z={3.98} y={0.86} w={0.14} h={1.58} d={0.18} c={PH.gold}/>)}
  </>;
}

function Construction() {
  return <>
    <Block y={0.045} w={6.5} h={0.1} d={4.7} c="#a18967"/>
    <Block x={-0.85} y={0.25} w={3.6} h={0.3} d={3.05} c="#9a9990"/>
    {[-2.25,0.53].flatMap(x=>[-1.1,1.1].map(z=><Block key={x+':'+z} x={x} z={z} y={1.08} w={0.17} h={1.64} d={0.18} c="#bcb5a4"/>))}
    <Block x={2.12} y={1.75} w={0.25} h={3.46} d={0.25} c="#d8ad57"/>
    <Block x={1.31} y={3.42} w={3.64} h={0.21} d={0.19} c="#d8ad57"/>
    <Block x={-0.23} y={2.91} w={0.046} h={0.85} d={0.048} c="#455557"/>
    {Array.from({length:9},(_,i)=><Block key={i} x={(i-4)*0.68} y={0.42} z={2.33} w={0.62} h={0.59} d={0.15} c={i%2?'#c6ad7b':'#96784e'}/>)}
  </>;
}


const lamps=[
  ...roads.filter(r=>!r.via).flatMap(road=>{
    const a=nodes[road.from],b=nodes[road.to];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const count=Math.floor(length/8),width=roadWidths[road.kind].surface/2+roadWidths[road.kind].walk*0.68;
    return Array.from({length:count},(_,i)=>{
      const t=(i+0.5)/count,side=i%2===0?1:-1;
      return [a[0]+dx*t-dz/length*width*side,a[1]+dz*t+dx/length*width*side] as const;
    });
  }),
  ...backgroundRoads.filter(r=>r.kind!=='local').flatMap(({points:[a,b],kind})=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const count=Math.floor(length/18),width=roadWidths[kind].surface/2+roadWidths[kind].walk*0.65;
    return Array.from({length:count},(_,i)=>{
      const t=(i+0.5)/count,side=i%2===0?1:-1;
      return [a[0]+dx*t-dz/length*width*side,a[1]+dz*t+dx/length*width*side] as const;
    });
  }),
];

function StreetFurniture() {
  return <>
    {streetFurniture.seasideBenches.map((x,i)=><group key={x} position={[x,0,shorelineZ(x)-1.36]}>
      <Bench x={0.56} z={0.61} angle={Math.PI}/>
      <Round x={-0.4} y={0.26} r={0.14} h={0.39} c={i%2?'#646d62':'#617a6c'} s={8}/>
      <Round x={-0.4} y={0.47} r={0.159} h={0.075} c="#455850" s={8}/>
    </group>)}
    {streetFurniture.busStops.map(([x,z])=><group key={x} position={[x,0,z]}>
      <Block y={0.118} w={2.54} d={0.96} h={0.14} c="#b9ac92"/>
      <Block z={-0.37} y={0.86} w={2.15} h={1.37} d={0.082} c="#92aaa4"/>
      {[-1,1].map(side=><Block key={side} x={side*1.04} z={-0.33} y={0.94} w={0.08} h={1.62} d={0.082} c="#4e6863"/>)}
      <Block y={1.69} w={2.63} h={0.13} d={1.12} c="#587474"/>
      <Bench z={-0.009}/>
    </group>)}
    {streetFurniture.parkedCars.map(([x,z],i)=><group key={x} position={[x,0.085,z]} rotation={[0,Math.PI/2,0]}>
      <Car color={['#ab6f59','#81a1a4','#c5aa70','#b2b7a0'][i%4]}/>
    </group>)}
    {streetFurniture.signals.map(id=>{
      const [x,z]=nodes[id];
      return <group key={id} position={[x-2.9,0,z+2.57]}>
        <Round y={0.81} r={0.039} h={1.52} c="#425957" s={7}/>
        <Block y={1.46} w={0.18} h={0.45} d={0.19} c="#354949"/>
        {[0,1,2].map(i=><Round key={i} z={0.105} y={1.59-i*0.124} r={0.043} h={0.033} rx={Math.PI/2} c={i===0?'#b66956':i===1?'#bba863':'#80a46d'} s={7}/>)}
      </group>;
    })}
  </>;
}

const allStreetLamps:readonly (readonly [number,number])[]=[
  ...lamps,
  ...[-110,-94,-77,-60,-43,-20,2,23,48,63,78,94,110].map(x=>[x,shorelineZ(x)-1.37] as const),
  [airport.terminal.at[0]-6.5,airport.terminal.at[1]+9.8] as const,
  [landmarks.park.at[0]+4.4,landmarks.park.at[1]+4.6] as const,
];

export const Environment=memo(function Environment({night,motion,mobile=false}:{night:boolean;motion:boolean;mobile?:boolean}) {
  useEffect(()=>{
    const lights=[['#e8d29c','#fee0a0'],['#6ca6b5','#6db9e2']];
    for(const [color,glow] of lights){const instance=material(color);instance.emissive.set(glow);instance.emissiveIntensity=night?2.6:0.035;}
  },[night]);
  return <>
    <FlatTerrain/><NeighborhoodSurfaces/><Streets/><InlandLake motion={motion}/><RegionalAirport motion={motion} night={night} mobile={mobile}/>
    <ShoppingMall/><DockPort motion={motion} night={night}/>
    <StaticGeometry>
      <Coast/><SurroundingBlocks/><StreetFurniture/>
      <group position={[landmarks.kiosk.at[0],0.085,landmarks.kiosk.at[1]]} rotation={[0,landmarks.kiosk.angle,0]}>
        <Kiosk/>
      </group>
      <group position={[landmarks.construction.at[0],0.085,landmarks.construction.at[1]]} rotation={[0,landmarks.construction.angle,0]}>
        <Construction/>
      </group>
    </StaticGeometry>
    <WindTurbineRotors motion={motion}/>
    <Grove motion={motion} mobile={mobile}/><Traffic motion={motion} night={night} mobile={mobile}/>
    <StreetLamps positions={allStreetLamps} night={night}/>
  </>;
});
