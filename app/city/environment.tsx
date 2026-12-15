import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, Group, Object3D, Color, SRGBColorSpace } from 'three';
import { Block, Round, material } from './architecture';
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

const trees=[...groves,...backgroundGroves].flatMap(({at,span,count},group)=>Array.from({length:count},(_,i)=>({
  x:at[0]+((i/(count-1||1))-0.5)*span[0],
  z:at[1]+(Math.sin(i*2.4+group)*0.42)*span[1],
  s:0.75+(i*11+group*7)%9*0.071,type:(i+group)%3,
}))).concat(museumTrees,workshopTrees).filter(({x,z,s})=>clearsRoadway(x,z,s*1.12+0.06));

function Grove({motion}:{motion:boolean}) {
  const grove=useRef<Group>(null);
  useFrame(({clock})=>{if(grove.current&&motion)grove.current.rotation.z=Math.sin(clock.elapsedTime*0.76)*0.002;});
  const object=useMemo(()=>new Object3D(),[]);
  const canopy=trees.flatMap(t=>[
    {x:t.x,y:t.s*1.69,z:t.z,s:t.s,shade:t.type},
    {x:t.x-0.33*t.s,y:t.s*1.33,z:t.z+0.25*t.s,s:t.s*0.64,shade:(t.type+1)%3},
    {x:t.x+0.39*t.s,y:t.s*1.51,z:t.z-0.16*t.s,s:t.s*0.7,shade:(t.type+2)%3},
  ]);
  return <>
    <instancedMesh args={[undefined,material('#765a40'),trees.length]} castShadow receiveShadow onUpdate={mesh=>{
      trees.forEach((t,i)=>{object.position.set(t.x,t.s*0.52,t.z);object.scale.set(t.s,t.s,t.s);object.rotation.set(0,0,0);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);});mesh.instanceMatrix.needsUpdate=true;
    }}><cylinderGeometry args={[0.1,0.175,1.03,6]}/></instancedMesh>
    <group ref={grove}><instancedMesh args={[undefined,material('#ffffff'),canopy.length]} castShadow receiveShadow onUpdate={mesh=>{
      canopy.forEach((t,i)=>{object.position.set(t.x,t.y,t.z);object.scale.set(t.s,t.s*1.22,t.s);object.rotation.set(i*0.12,i*1.7,i*0.26);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);mesh.setColorAt(i,new Color(['#527e52','#809b55','#a5ad5c'][t.shade]));});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }}><icosahedronGeometry args={[0.79,1]}/></instancedMesh></group>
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

export function Lamp({x,z,night}:{x:number;z:number;night:boolean}) {
  const glow=useMemo(()=>night?lampGlowTexture():null,[night]);
  return <group position={[x,0,z]}>
    <Round y={0.165} r={0.15} h={0.24} c="#445558"/>
    <Round y={0.88} r={0.053} h={1.52} c="#394f51" s={7}/>
    <Block y={1.58} z={0.16} w={0.095} h={0.071} d={0.35} c="#394f51"/>
    <mesh position={[0,1.58,0.36]}>
      <boxGeometry args={[0.25,0.13,0.31]}/>
      <meshStandardMaterial color="#ffdf9e" emissive="#ffbe5c" emissiveIntensity={night?3.4:0.08}/>
    </mesh>
    {night&&glow&&<>
      <mesh position={[0,1.58,0.36]} raycast={()=>null}>
        <sphereGeometry args={[0.38,8,8]}/>
        <meshBasicMaterial color="#ffd584" transparent opacity={0.35} blending={AdditiveBlending} depthWrite={false}/>
      </mesh>
      <mesh position={[0,0.145,0.36]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}>
        <planeGeometry args={[6.4,6.4]}/>
        <meshBasicMaterial map={glow} transparent opacity={0.44} blending={AdditiveBlending} depthWrite={false}/>
      </mesh>
    </>}
  </group>;
}

export function Bench({x=0,z=0,angle=0}:{x?:number;z?:number;angle?:number}) {
  return <group position={[x,0,z]} rotation={[0,angle,0]}>
    <Block y={0.37} w={1.26} h={0.1} d={0.42} c="#b38150"/>
    <Block y={0.61} z={-0.19} w={1.26} h={0.22} d={0.07} c="#a66f46"/>
    {[-0.44,0.44].map(a=><Block key={a} x={a} y={0.19} w={0.075} h={0.39} d={0.32} c="#405251"/>)}
  </group>;
}

export function Park({motion,night=false}:{motion:boolean;night?:boolean}) {
  const jets=useRef<Group>(null);
  useFrame(({clock})=>{if(jets.current&&motion){jets.current.rotation.y=clock.elapsedTime*0.65;jets.current.scale.y=1+Math.sin(clock.elapsedTime*2.6)*0.15;}});
  const flowerColors=['#e38ca0','#f2c15a','#a98bd4','#ea8c68'];
  return <>
    {/* Expansive Symmetric Oval Central Park Turf & Perimeter Promenade */}
    <group scale={[1.63,1,1]}>
      <Round y={0.015} r={10.45} h={0.05} c="#88a466" s={48}/>
      <Round y={0.032} r={9.8} h={0.04} c="#d9c6a3" s={48}/>
      <Round y={0.048} r={8.95} h={0.04} c="#7c9c5a" s={48}/>
    </group>
    {/* Grand Sandstone Cross Promenade Walkways (East-West & North-South axes) */}
    <Block y={0.068} w={31.0} h={0.08} d={1.65} c="#d9c6a3"/>
    <Block y={0.068} w={1.65} h={0.08} d={18.4} c="#d4be9b"/>
    {/* Central Circular Monumental Fountain Plaza */}
    <Round y={0.075} r={4.35} h={0.08} c="#e4d6ba" s={32}/>
    <Round y={0.088} r={3.45} h={0.07} c="#d0bd98" s={28}/>

    {/* === WEST OVAL QUADRANT: Bandstand Gazebo & Colorful Flower Parterres === */}
    <group position={[-8.6,0,-3.4]}>
      <Round y={0.18} r={2.15} h={0.28} c="#dcd0b6" s={12}/>
      <Round y={0.34} r={1.85} h={0.08} c="#c9b896" s={12}/>
      {Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return <Round key={i} x={Math.cos(a)*1.62} z={Math.sin(a)*1.62} y={1.32} r={0.08} h={1.95} c="#f2ead4" s={7}/>;
      })}
      <Round y={2.32} r={2.02} h={0.16} c="#f2ead4" s={12}/>
      <Round y={2.92} r={0.24} r2={2.12} h={1.02} c="#53827c" s={12}/>
      <Round y={3.58} r={0.07} h={0.42} c="#e0b960" s={6}/>
    </group>
    {/* Symmetrical Botanical Flower Beds tucked inside the Oval */}
    {[[-9.2,3.4],[-4.6,-4.4],[4.6,-4.4],[-4.6,4.4],[4.6,4.4]].map(([bx,bz],bi)=><group key={bi} position={[bx,0,bz]}>
      <Block y={0.065} w={2.8} h={0.1} d={3.6} c="#c4b592"/>
      <Block y={0.125} w={2.45} h={0.1} d={3.25} c={bi%2===0?'#8ea868':'#829f61'}/>
      {[-1.0,0,1.0].map((fz,fi)=><group key={fi} position={[0,0.2,fz]}>
        <Block w={1.85} h={0.14} d={0.52} c="#678650"/>
        {[-0.58,0,0.58].map((fx,ci)=><Round key={ci} x={fx} y={0.11} r={0.18} h={0.14} c={flowerColors[(bi+fi+ci)%flowerColors.length]} s={7}/>)}
      </group>)}
    </group>)}

    {/* === CENTER ZONE (x = 0): Grand Two-Tier Marble Fountain & Pergolas === */}
    <Round y={0.28} r={2.85} h={0.36} c="#dfd3ba" s={32}/>
    <Round y={0.48} r={2.5} h={0.14} c="#4cb8c7" s={32}/>
    <Round y={0.76} r={0.48} r2={0.78} h={0.62} c="#e8dec6" s={16}/>
    <Round y={1.14} r={1.25} r2={0.62} h={0.22} c="#f0e7d1" s={24}/>
    <Round y={1.28} r={1.06} h={0.06} c="#65cddb" s={24}/>
    <Round y={1.6} r={0.24} r2={0.38} h={0.58} c="#e8dec6" s={12}/>
    <Round y={1.95} r={0.55} r2={0.24} h={0.16} c="#f0e7d1" s={14}/>
    <group ref={jets} position={[0,0.75,0]}>
      {Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return <group key={i} rotation={[0,a,0]}><Block z={1.32} y={0.62} w={0.05} h={1.05} d={0.05} c="#a8e6e2" rx={0.54} shadow={false}/><Round z={0.94} y={1.15} r={0.085} h={0.18} c="#d6f2e8"/></group>;
      })}
      <Round y={1.52} r={0.09} h={1.02} c="#c5ece6"/>
    </group>
    {/* Vine-draped wooden pergolas on north & south central walkways */}
    {[-6.2,6.2].map(pz=><group key={pz} position={[0,0,pz]}>
      {[-1.15,1.15].map(px=><Block key={px} x={px} y={1.15} w={0.15} h={2.05} d={0.15} c="#9e7652"/>)}
      <Block y={2.2} w={2.7} h={0.15} d={0.28} c="#b38860"/>
      {[-0.85,0,0.85].map(px=><Block key={'v'+px} x={px} y={2.32} w={0.5} h={0.15} d={0.38} c="#6d9258"/>)}
    </group>)}

    {/* === EAST OVAL QUADRANT: Glass Botanical Conservatory Dome + Duck Pond & Bridge === */}
    <group position={[8.8,0,-3.4]}>
      <Block y={0.22} w={5.6} h={0.32} d={3.9} c="#dcd0b6"/>
      <Block y={1.35} w={4.9} h={1.95} d={3.1} c="#76a0a3"/>
      {[-1.8,-0.9,0,0.9,1.8].map(gx=><Block key={gx} x={gx} y={1.35} z={1.58} w={0.1} h={1.95} d={0.1} c="#f0e7d1"/>)}
      <Block y={2.38} w={5.1} h={0.16} d={3.3} c="#f0e7d1"/>
      <mesh position={[0,2.42,0]} scale={[1.25,0.9,0.88]} material={material('#8de9d8')} castShadow>
        <sphereGeometry args={[1.55,20,12,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={3.92} r={0.12} r2={0.3} h={0.3} c="#e0b960" s={10}/>
    </group>
    {/* Scenic Park Duck Pond with Arched Wooden Footbridge */}
    <group position={[8.8,0,3.5]}>
      <group scale={[1.32,1,0.85]}>
        <Round y={0.07} r={3.15} h={0.12} c="#c7bb9a" s={24}/>
        <Round y={0.11} r={2.8} h={0.08} c="#4ba8b8" s={24}/>
      </group>
      {/* Arched wooden footbridge spanning the pond */}
      <Block y={0.46} w={5.2} h={0.14} d={1.2} c="#a87c54"/>
      {[-0.55,0.55].map(bz=><Block key={bz} y={0.8} z={bz} w={5.2} h={0.1} d={0.09} c="#8c6340"/>)}
      {[-2.1,-1.05,0,1.05,2.1].flatMap(bx=>[-0.55,0.55].map(bz=><Block key={bx+':'+bz} x={bx} z={bz} y={0.62} w={0.09} h={0.42} d={0.09} c="#8c6340"/>))}
    </group>

    {/* Lush Cherry-Blossom & Shade Trees ringing the Oval Perimeter */}
    {Array.from({length:16},(_,i)=>{
      const a=(i+0.5)*Math.PI/8;
      return [Math.cos(a)*14.2,Math.sin(a)*8.2];
    }).map(([tx,tz],ti)=><group key={ti} position={[tx,0,tz]}>
      <Round y={0.72} r={0.11} h={1.28} c="#725842" s={7}/>
      <mesh position={[0,1.62,0]} material={material(ti%3===0?'#de98aa':ti%3===1?'#5f8c50':'#7ca159')} castShadow><icosahedronGeometry args={[0.82,1]}/></mesh>
    </group>)}
    {/* Ornamental Park Lamps ringing the Oval Promenade & Central Plaza */}
    {[[-11.8,-3.5],[-11.8,3.5],[-3.4,-3.4],[3.4,-3.4],[-3.4,3.4],[3.4,3.4],[11.8,-3.5],[11.8,3.5]].map(([lx,lz],i)=><Lamp key={i} x={lx} z={lz} night={night}/>)}
    {[-1,1].flatMap(x=>[-1,1].map(z=><Bench key={x+':'+z} x={x*3.2} z={z*2.8} angle={z===1?Math.PI:0}/>))}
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

export function Kiosk() {
  return <>
    <Block y={0.08} w={7.65} h={0.14} d={6.2} c="#c5b495"/>
    <Block y={1.22} z={-0.45} w={3.65} h={2.27} d={1.92} c="#547c72"/>
    <Block y={2.46} z={-0.34} w={4.23} h={0.27} d={2.53} c="#e7d4a4"/>
    <Block y={1.6} z={0.53} w={2.7} h={0.86} d={0.11} c="#b4d9c4"/>
    <Block y={1.14} z={0.68} w={2.9} h={0.11} d={0.42} c="#dec292"/>
    <Bench x={0.1} z={1.84}/>
    <Block x={2.42} z={0.39} y={0.78} w={0.84} h={1.47} d={0.16} c="#3b5757"/>
    <Block x={2.42} z={0.49} y={0.91} w={0.66} h={0.92} d={0.06} c="#e9d8a9"/>
    <Block z={3.98} y={1.64} w={5.54} h={1.01} d={0.22} c="#49695f"/>
    <WelcomeSign/>
    {[-2.59,2.59].map(x=><Block key={x} x={x} z={3.98} y={0.86} w={0.14} h={1.58} d={0.18} c="#e1c497"/>)}
  </>;
}

export function Construction() {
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

export const Environment=memo(function Environment({night,motion}:{night:boolean;motion:boolean}) {
  useEffect(()=>{
    const lights=[['#e8d29c','#fee0a0'],['#6ca6b5','#6db9e2']];
    for(const [color,glow] of lights){const instance=material(color);instance.emissive.set(glow);instance.emissiveIntensity=night?2.6:0.035;}
  },[night]);
  return <>
    <FlatTerrain/><NeighborhoodSurfaces/><Streets/><InlandLake motion={motion}/><RegionalAirport motion={motion} night={night}/>
    <ShoppingMall/><DockPort motion={motion} night={night}/>
    <StaticGeometry><Coast/><SurroundingBlocks/><StreetFurniture/></StaticGeometry>
    <WindTurbineRotors motion={motion}/>
    <Grove motion={motion}/><Traffic motion={motion} night={night}/>
    {lamps.map(([x,z])=><Lamp key={x+':'+z} x={x} z={z} night={night}/>)}
    {[-60,-43,-20,2,23,48,63].map(x=><Lamp key={x} x={x} z={shorelineZ(x)-1.37} night={night}/>)}
    <Lamp x={airport.terminal.at[0]-6.5} z={airport.terminal.at[1]+9.8} night={night}/><Lamp x={landmarks.park.at[0]+4.4} z={landmarks.park.at[1]+4.6} night={night}/>
  </>;
});
