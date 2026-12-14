import { useEffect, useMemo } from 'react';
import { ExtrudeGeometry, Path, Shape, ShapeGeometry } from 'three';
import { material } from './architecture';
import type { Bounds, Point } from './master-plan';

export const rectangle=(b:Bounds):Point[]=>[[b.west,b.north],[b.east,b.north],[b.east,b.south],[b.west,b.south]];
export const distance=(a:Point,b:Point)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

function trace(path:Path,points:readonly Point[],round:boolean) {
  if(!round){
    path.moveTo(points[0][0],-points[0][1]);
    points.slice(1).forEach(([x,z])=>path.lineTo(x,-z));
  }else{
    const last=points[points.length-1],first=points[0];
    path.moveTo((last[0]+first[0])/2,-(last[1]+first[1])/2);
    points.forEach(([x,z],i)=>{
      const next=points[(i+1)%points.length];
      path.quadraticCurveTo(x,-z,(x+next[0])/2,-(z+next[1])/2);
    });
  }
  path.closePath();
}

export function surfaces(polygons:readonly (readonly (readonly Point[])[])[],round=false) {
  return polygons.map(([outer,...holes])=>{
    const shape=new Shape();
    trace(shape,outer,round);
    for(const ring of holes){const hole=new Path();trace(hole,ring,round);shape.holes.push(hole);}
    return shape;
  });
}

export function PlanSurface({polygons,color,y=0,round=false,depth=0}:{polygons:readonly (readonly (readonly Point[])[])[];color:string;y?:number;round?:boolean;depth?:number}) {
  const geometry=useMemo(()=>{
    const shapes=surfaces(polygons,round);
    return (depth>0?new ExtrudeGeometry(shapes,{depth,bevelEnabled:false,curveSegments:16}):new ShapeGeometry(shapes,16)).rotateX(-Math.PI/2);
  },[polygons,round,depth]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} material={material(color)} position-y={y} receiveShadow/>;
}

export function strip(points:readonly Point[],width:number):Point[] {
  const offsets=points.map((p,i)=>{
    const a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)];
    const d=distance(a,b);
    return d?[width*(a[1]-b[1])/(2*d),width*(b[0]-a[0])/(2*d)]:[0,0];
  });
  const plus=points.map(([x,z],i):Point=>[x+offsets[i][0],z+offsets[i][1]]);
  const minus=points.map(([x,z],i):Point=>[x-offsets[i][0],z-offsets[i][1]]).reverse();
  return [...plus,...minus];
}
