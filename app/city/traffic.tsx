import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, CurvePath, Group, LineCurve3, QuadraticBezierCurve3, SRGBColorSpace, Vector3 } from 'three';
import { coast, lake, nodes, roads, roadWidths, sampleRoad, trafficLoops, walks, type Point } from './master-plan';
import { Block, Round } from './architecture';

function lane(from:string,to:string) {
  const road=roads.find(r=>r.from===from&&r.to===to||r.to===from&&r.from===to)!;
  const sampled=sampleRoad(road,road.via?24:12);
  const points=road.from===from?sampled:sampled.reverse();
  const shift=roadWidths[road.kind].surface*0.22;
  return points.slice(1,-1).map((p,i)=>{
    const a=points[i],b=points[i+2],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
    return new Vector3(p[0]-dz/n*shift,0.085,p[1]+dx/n*shift);
  });
}

function circuit(loop:string[]) {
  const lanes=loop.map((from,i)=>lane(from,loop[(i+1)%loop.length]));
  const path=new CurvePath<Vector3>();
  lanes.forEach((points,i)=>{
    points.slice(1).forEach((p,j)=>path.add(new LineCurve3(points[j],p)));
    const node=nodes[loop[(i+1)%loop.length]];
    path.add(new QuadraticBezierCurve3(points[points.length-1],new Vector3(node[0],0.085,node[1]),lanes[(i+1)%lanes.length][0]));
  });
  return path;
}

function pointCircuit(loop:readonly Point[],shift=0.82) {
  const lanes=loop.map((a,i)=>{
    const b=loop[(i+1)%loop.length],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
    const ox=-dz/n*shift,oz=dx/n*shift,inset=Math.min(2.2,n*0.25);
    return [
      new Vector3(a[0]+dx/n*inset+ox,0.085,a[1]+dz/n*inset+oz),
      new Vector3(b[0]-dx/n*inset+ox,0.085,b[1]-dz/n*inset+oz),
    ];
  });
  const path=new CurvePath<Vector3>();
  lanes.forEach(([start,end],i)=>{
    path.add(new LineCurve3(start,end));
    const corner=loop[(i+1)%loop.length];
    path.add(new QuadraticBezierCurve3(end,new Vector3(corner[0],0.085,corner[1]),lanes[(i+1)%lanes.length][0]));
  });
  return path;
}

const outerTrafficLoops:readonly (readonly Point[])[] = [
  // New Uptown Skyline & North Pkwy inner loops
  [[-25,-65],[70,-65],[70,-45],[-25,-45]],
  [[-2,-45],[38,-45],[38,-26],[-2,-26]],
  [[38,-65],[70,-65],[70,-45],[38,-45]],
  // Far-North outer avenues (-99 & -116, west of Airport) + Airport Ave (-82 & -65)
  [[-101,-99],[9,-99],[9,-116],[-101,-116]],
  [[9,-82],[118,-82],[118,-65],[9,-65]],
  // West side avenues & boulevards (routes cleanly around University mega-plot)
  [[-101,-99],[-84,-99],[-84,31.5],[-101,31.5]],
  [[-101,-65],[-84,-65],[-84,-11.5],[-101,-11.5]],
  [[-101,15],[-84,15],[-84,31.5],[-101,31.5]],
  // East side avenues & boulevards (kept south of the eastern Airport reserve)
  [[84,-65],[101,-65],[101,31.5],[84,31.5]],
  [[66,-11.5],[84,-11.5],[84,31.5],[66,31.5]],
  [[84,-65],[101,-65],[101,-26],[84,-26]],
];

const carColors=[
  '#c66b53','#e1b96a','#84a9ac','#b9b6a4','#6596a1','#d9cba9','#9f6b60','#71898d','#a59b7d',
  '#7a8783','#aa6d5a','#a8bdb8','#cbbc93','#8493a3','#ad9c82','#b27e68','#697c82','#b7b7a9',
  '#d4a857','#5a828f','#b86958','#8c9f8e','#c9b58b','#6f8a96','#a87860','#9eb0a5','#d6c496',
  '#5e7b84','#bf7c5e','#8fa49a','#cbb88a','#6a8691','#b3715c','#95a89d','#d2be90','#627d87',
  '#ba765b','#8ca196','#c7b387','#708b95','#ae6e5a','#98aba0',
];

function pedestrianPath(points:readonly Point[],closed=false) {
  const route=closed?[...points,points[0]]:points;
  const path=new CurvePath<Vector3>();
  route.slice(1).forEach((b,i)=>{
    const a=route[i];
    path.add(new LineCurve3(new Vector3(a[0],0.09,a[1]),new Vector3(b[0],0.09,b[1])));
  });
  return path;
}

let sharedHeadlightBeam:CanvasTexture|null=null;
function headlightBeamTexture() {
  if(sharedHeadlightBeam||typeof document==='undefined')return sharedHeadlightBeam;
  const canvas=document.createElement('canvas');
  canvas.width=64;canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(ctx){
    const grad=ctx.createLinearGradient(32,128,32,0);
    grad.addColorStop(0,'rgba(255,244,196,0.9)');
    grad.addColorStop(0.55,'rgba(255,232,160,0.32)');
    grad.addColorStop(1,'rgba(255,220,130,0)');
    ctx.fillStyle=grad;
    ctx.beginPath();
    ctx.moveTo(22,128);ctx.lineTo(42,128);ctx.lineTo(62,0);ctx.lineTo(2,0);ctx.closePath();
    ctx.fill();
  }
  sharedHeadlightBeam=new CanvasTexture(canvas);
  sharedHeadlightBeam.colorSpace=SRGBColorSpace;
  return sharedHeadlightBeam;
}

export function Car({color,night=false}:{color:string;night?:boolean}) {
  const beam=useMemo(()=>night?headlightBeamTexture():null,[night]);
  return <>
    <Block y={0.22} w={0.73} h={0.29} d={1.46} c={color}/>
    <Block y={0.43} z={-0.08} w={0.62} h={0.31} d={0.74} c="#395863"/>
    <Block y={0.57} z={-0.08} w={0.58} h={0.064} d={0.58} c={color}/>
    {[-1,1].flatMap(s=>[-1,1].map(a=><Block key={s+':'+a} x={s*0.37} y={0.12} z={a*0.46} w={0.115} h={0.21} d={0.24} c="#303b3c"/>))}
    {[-1,1].map(s=>night?<group key={s}>
      <mesh position={[s*0.23,0.27,0.75]}><boxGeometry args={[0.16,0.1,0.06]}/><meshBasicMaterial color="#fff8d6"/></mesh>
      <mesh position={[s*0.23,0.26,-0.75]}><boxGeometry args={[0.16,0.09,0.06]}/><meshBasicMaterial color="#ff3b30"/></mesh>
    </group>:<Block key={s} x={s*0.23} y={0.27} z={0.747} w={0.14} h={0.09} d={0.044} c="#f2ddaf"/>)}
    {night&&beam&&<mesh position={[0,0.09,2.15]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}>
      <planeGeometry args={[1.65,2.75]}/>
      <meshBasicMaterial map={beam} transparent opacity={0.42} blending={AdditiveBlending} depthWrite={false}/>
    </mesh>}
  </>;
}

export function Traffic({motion,night=false}:{motion:boolean;night?:boolean}) {
  const cars=useRef<Group>(null);
  const walkers=useRef<Group>(null);
  const birds=useRef<Group>(null);
  const paths=useMemo(()=>[...trafficLoops.map(circuit),...outerTrafficLoops.map(loop=>pointCircuit(loop))],[]);
  const pedestrianPaths=useMemo(()=>[pedestrianPath(lake.path,true),pedestrianPath(coast.promenade),...walks.map(path=>pedestrianPath(path))],[]);
  const next=useMemo(()=>new Vector3(),[]);
  useFrame(({clock})=>{
    const time=motion?clock.elapsedTime:0;
    cars.current?.children.forEach((car,i)=>{
      const path=paths[i%paths.length];
      const progress=(time*(2.05+i%3*0.22)/path.getLength()+i*0.141)%1;
      path.getPoint(progress,car.position);
      path.getPoint((progress+0.001)%1,next);
      car.rotation.y=Math.atan2(next.x-car.position.x,next.z-car.position.z);
    });
    walkers.current?.children.forEach((person,i)=>{
      const path=pedestrianPaths[i%pedestrianPaths.length];
      const t=(time*0.65/path.getLength()+i*0.137)%2;
      path.getPoint(t<1?t:2-t,person.position);
      person.position.y+=motion?Math.sin(time*8+i)*0.022:0;
    });
    if(birds.current){
      birds.current.position.set(Math.sin(time*0.1)*24,9+Math.sin(time*0.55)*0.4,-21+Math.cos(time*0.1)*4);
      birds.current.visible=motion&&time%32<16;
    }
  });
  return <>
    <group ref={cars}>{carColors.map((color,i)=><group key={i}>
      {i===0||i===17?<group scale={[1.24,1.38,1.72]}><Car color="#b69368" night={night}/><Block y={0.52} z={-0.2} w={0.71} h={0.48} d={0.95} c="#648483"/>
        {[-1,1].map(side=><Block key={side} x={side*0.361} y={0.635} z={-0.18} w={0.034} h={0.19} d={0.83} c={night?'#ffdf9e':'#b8c5b9'}/>)}</group>:<Car color={color} night={night}/>}
    </group>)}</group>
    <group ref={walkers}>{Array.from({length:18},(_,i)=><group key={i}><Round y={0.26} r={0.12} h={0.41} c={['#ae765b','#517a88','#c2a366'][i%3]} s={6}/><Round y={0.52} r={0.095} h={0.15} c="#d9b289" s={6}/></group>)}</group>
    <group ref={birds}>{[0,1,2].map(i=><group key={i} position={[i*1.19,i*0.2,i*0.7]}>{[-1,1].map(s=><Block key={s} x={s*0.16} w={0.36} h={0.035} d={0.08} c="#e0e8ce" rz={s*0.32}/>)}</group>)}</group>
  </>;
}
