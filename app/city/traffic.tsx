import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BoxGeometry, CanvasTexture, Color, CurvePath, CylinderGeometry, Group, InstancedMesh, LineCurve3, MeshStandardMaterial, Object3D, PlaneGeometry, QuadraticBezierCurve3, SRGBColorSpace, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { coast, lake, nodes, roads, roadWidths, sampleRoad, trafficLoops, walks, type Point } from './master-plan';
import { Block, material } from './architecture';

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
  [[-25,-65],[38,-65],[38,-45],[-25,-45]],
  [[-2,-45],[38,-45],[38,-26],[-2,-26]],
  [[38,-65],[84,-65],[84,-45],[38,-45]],
  // Far-North outer avenues (-99 & -65, west of Celeres Stadium)
  [[-84,-99],[-25,-99],[-25,-65],[-84,-65]],
  // West side avenues & boulevards (routes cleanly around Westside Academy L-campus, Willowbrook Park & Sports Complex)
  [[-118,-99],[-84,-99],[-84,31.5],[-118,31.5]],
  [[-101,-65],[-84,-65],[-84,-38],[-101,-38]],
  [[-101,-11.5],[-84,-11.5],[-84,31.5],[-101,31.5]],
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

const walkerColors = ['#ae765b','#517a88','#c2a366'].map(c=>new Color(c));
const busColor = new Color('#b69368');
const carColorObjects = carColors.map(c=>new Color(c));

export function Traffic({motion,night=false,mobile=false}:{motion:boolean;night?:boolean;mobile?:boolean}) {
  const carCount=mobile?22:carColors.length;
  const walkerCount=mobile?10:18;
  const carBodyRef=useRef<InstancedMesh>(null);
  const carCabinRef=useRef<InstancedMesh>(null);
  const carWheelsRef=useRef<InstancedMesh>(null);
  const carLightsRef=useRef<InstancedMesh>(null);
  const carTailsRef=useRef<InstancedMesh>(null);
  const carBeamsRef=useRef<InstancedMesh>(null);
  const walkerBodyRef=useRef<InstancedMesh>(null);
  const walkerHeadRef=useRef<InstancedMesh>(null);
  const birds=useRef<Group>(null);
  const initialized=useRef(false);

  const paths=useMemo(()=>[...trafficLoops.map(circuit),...outerTrafficLoops.map(loop=>pointCircuit(loop))],[]);
  const pathLengths=useMemo(()=>paths.map(p=>p.getLength()),[paths]);
  const pedestrianPaths=useMemo(()=>[pedestrianPath(lake.path,true),pedestrianPath(coast.promenade),...walks.map(path=>pedestrianPath(path))],[]);
  const pedestrianLengths=useMemo(()=>pedestrianPaths.map(p=>p.getLength()),[pedestrianPaths]);
  const beam=useMemo(()=>night?headlightBeamTexture():null,[night]);

  const geos=useMemo(()=>{
    const lower=new BoxGeometry(0.73,0.29,1.46).toNonIndexed();
    lower.translate(0,0.22,0);
    const roof=new BoxGeometry(0.58,0.064,0.58).toNonIndexed();
    roof.translate(0,0.57,-0.08);
    const bodyGeo=mergeGeometries([lower,roof])!;
    lower.dispose();roof.dispose();

    const cabinGeo=new BoxGeometry(0.62,0.31,0.74);
    cabinGeo.translate(0,0.43,-0.08);

    const wheelParts=[-1,1].flatMap(s=>[-1,1].map(a=>{
      const w=new BoxGeometry(0.115,0.21,0.24).toNonIndexed();
      w.translate(s*0.37,0.12,a*0.46);
      return w;
    }));
    const wheelsGeo=mergeGeometries(wheelParts)!;
    wheelParts.forEach(p=>p.dispose());

    const headParts=[-1,1].map(s=>{
      const h=new BoxGeometry(0.16,0.1,0.06).toNonIndexed();
      h.translate(s*0.23,0.27,0.75);
      return h;
    });
    const headlightsGeo=mergeGeometries(headParts)!;
    headParts.forEach(p=>p.dispose());

    const tailParts=[-1,1].map(s=>{
      const t=new BoxGeometry(0.16,0.09,0.06).toNonIndexed();
      t.translate(s*0.23,0.26,-0.75);
      return t;
    });
    const taillightsGeo=mergeGeometries(tailParts)!;
    tailParts.forEach(p=>p.dispose());

    const beamGeo=new PlaneGeometry(1.65,2.75);
    beamGeo.rotateX(-Math.PI/2);
    beamGeo.translate(0,0.09,2.15);

    const walkerBodyGeo=new CylinderGeometry(0.12,0.12,0.41,6);
    walkerBodyGeo.translate(0,0.26,0);
    const walkerHeadGeo=new CylinderGeometry(0.095,0.095,0.15,6);
    walkerHeadGeo.translate(0,0.52,0);

    return {bodyGeo,cabinGeo,wheelsGeo,headlightsGeo,taillightsGeo,beamGeo,walkerBodyGeo,walkerHeadGeo};
  },[]);

  const mats=useMemo(()=>({
    carBody:new MeshStandardMaterial({color:'#ffffff',roughness:0.78}),
    walkerBody:new MeshStandardMaterial({color:'#ffffff',roughness:0.78}),
  }),[]);

  useEffect(()=>()=>{
    Object.values(geos).forEach(g=>g.dispose());
    mats.carBody.dispose();
    mats.walkerBody.dispose();
  },[geos,mats]);

  useLayoutEffect(()=>{
    const bodies=carBodyRef.current;
    if(bodies){
      for(let i=0;i<carCount;i++){
        bodies.setColorAt(i,i===0||i===17?busColor:carColorObjects[i]);
      }
      if(bodies.instanceColor)bodies.instanceColor.needsUpdate=true;
    }
    const walkers=walkerBodyRef.current;
    if(walkers){
      for(let i=0;i<walkerCount;i++){
        walkers.setColorAt(i,walkerColors[i%walkerColors.length]);
      }
      if(walkers.instanceColor)walkers.instanceColor.needsUpdate=true;
    }
    initialized.current=false;
  },[carCount,walkerCount,night,motion]);

  const scratch=useMemo(()=>({dummy:new Object3D(),pos:new Vector3(),next:new Vector3()}),[]);

  useFrame(({clock})=>{
    if(!motion&&initialized.current)return;
    const time=motion?clock.elapsedTime:0;
    const {dummy,pos,next}=scratch;

    const carMeshes=[carBodyRef.current,carCabinRef.current,carWheelsRef.current,carLightsRef.current,carTailsRef.current,carBeamsRef.current];
    for(let i=0;i<carCount;i++){
      const pathIndex=i%paths.length;
      const path=paths[pathIndex];
      const progress=(time*(2.05+i%3*0.22)/pathLengths[pathIndex]+i*0.141)%1;
      path.getPoint(progress,pos);
      path.getPoint((progress+0.001)%1,next);
      dummy.position.copy(pos);
      dummy.rotation.set(0,Math.atan2(next.x-pos.x,next.z-pos.z),0);
      if(i===0||i===17)dummy.scale.set(1.24,1.38,1.72);
      else dummy.scale.set(1,1,1);
      dummy.updateMatrix();
      for(const mesh of carMeshes)mesh?.setMatrixAt(i,dummy.matrix);
    }
    for(const mesh of carMeshes)if(mesh)mesh.instanceMatrix.needsUpdate=true;

    const walkerMeshes=[walkerBodyRef.current,walkerHeadRef.current];
    dummy.rotation.set(0,0,0);
    dummy.scale.set(1,1,1);
    for(let i=0;i<walkerCount;i++){
      const pathIndex=i%pedestrianPaths.length;
      const path=pedestrianPaths[pathIndex];
      const t=(time*0.65/pedestrianLengths[pathIndex]+i*0.137)%2;
      path.getPoint(t<1?t:2-t,pos);
      if(motion)pos.y+=Math.sin(time*8+i)*0.022;
      dummy.position.copy(pos);
      dummy.updateMatrix();
      for(const mesh of walkerMeshes)mesh?.setMatrixAt(i,dummy.matrix);
    }
    for(const mesh of walkerMeshes)if(mesh)mesh.instanceMatrix.needsUpdate=true;

    if(birds.current){
      birds.current.position.set(Math.sin(time*0.1)*24,9+Math.sin(time*0.55)*0.4,-21+Math.cos(time*0.1)*4);
      birds.current.visible=motion&&time%32<16;
    }
    initialized.current=true;
  });

  return <>
    <instancedMesh ref={carBodyRef} args={[geos.bodyGeo,mats.carBody,carCount]} frustumCulled={false}/>
    <instancedMesh ref={carCabinRef} args={[geos.cabinGeo,material('#395863'),carCount]} frustumCulled={false}/>
    <instancedMesh ref={carWheelsRef} args={[geos.wheelsGeo,material('#303b3c'),carCount]} frustumCulled={false}/>
    <instancedMesh ref={carLightsRef} args={[geos.headlightsGeo,undefined,carCount]} frustumCulled={false}>
      <meshBasicMaterial color={night?'#fff8d6':'#f2ddaf'}/>
    </instancedMesh>
    {night&&<>
      <instancedMesh ref={carTailsRef} args={[geos.taillightsGeo,undefined,carCount]} frustumCulled={false}>
        <meshBasicMaterial color="#ff3b30"/>
      </instancedMesh>
      {beam&&<instancedMesh ref={carBeamsRef} args={[geos.beamGeo,undefined,carCount]} frustumCulled={false} raycast={()=>null}>
        <meshBasicMaterial map={beam} transparent opacity={0.42} blending={AdditiveBlending} depthWrite={false}/>
      </instancedMesh>}
    </>}
    <instancedMesh ref={walkerBodyRef} args={[geos.walkerBodyGeo,mats.walkerBody,walkerCount]} frustumCulled={false}/>
    <instancedMesh ref={walkerHeadRef} args={[geos.walkerHeadGeo,material('#d9b289'),walkerCount]} frustumCulled={false}/>
    <group ref={birds}>{[0,1,2].map(i=><group key={i} position={[i*1.19,i*0.2,i*0.7]}>{[-1,1].map(s=><Block key={s} x={s*0.16} w={0.36} h={0.035} d={0.08} c="#e0e8ce" rz={s*0.32}/>)}</group>)}</group>
  </>;
}
