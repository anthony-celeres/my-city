import clipping from 'polygon-clipping';
import type { MultiPolygon, Polygon, Ring } from 'polygon-clipping';
import { Block } from './architecture';
import { airport, backgroundRoads, harbor, landmarks, mall, nodes, roads, roadWidths, sampleRoad, walks, type Point, type Site } from './master-plan';
import { distance, PlanSurface, strip } from './plan-surface';
import { StaticGeometry } from './static-geometry';

const sampled=roads.map(road=>({road,points:sampleRoad(road)}));
const incident=Object.fromEntries(Object.keys(nodes).map(id=>[id,roads.filter(r=>r.from===id||r.to===id)]));
const ring=(points:Point[]):Ring=>points.map(([x,z])=>[x,z]);
function mergeStreets(walk:boolean):MultiPolygon {
  const surfaces=[...sampled.map(({road,points})=>({kind:road.kind,points})),...backgroundRoads];
  const polygons:Polygon[]=surfaces.map(({kind,points})=>{
    const settings=roadWidths[kind],w=settings.surface+(walk?2*settings.walk:0);
    return [ring(strip(points,w))];
  });
  for(const [id,p] of Object.entries(nodes)){
    const radius=Math.max(...incident[id].map(r=>roadWidths[r.kind].surface/2+(walk?roadWidths[r.kind].walk:0)));
    polygons.push([ring(Array.from({length:20},(_,i)=>{
      const a=i*Math.PI/10;
      return [p[0]+Math.cos(a)*radius,p[1]+Math.sin(a)*radius];
    }))]);
  }
  return clipping.union(polygons[0],...polygons.slice(1));
}
const curbs=mergeStreets(true);
const streetAsphalt=mergeStreets(false);
const driveways:Polygon[]=mall.drives.map(points=>[ring(strip(points,1.53))]);
const asphalt=clipping.union(streetAsphalt,...driveways);
// Test the final paved surface, including junctions, curves and mall driveways.
export function clearsRoadway(x:number,z:number,radius:number) {
  for(const polygon of asphalt){
    let paved=false;
    for(const ring of polygon){
      let inside=false;
      for(let i=1;i<ring.length;i++){
        const [ax,az]=ring[i-1],[bx,bz]=ring[i];
        if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
        const dx=bx-ax,dz=bz-az;
        const along=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
        if((x-ax-along*dx)**2+(z-az-along*dz)**2<radius**2)return false;
      }
      if(inside)paved=!paved;
    }
    if(paved)return false;
  }
  return true;
}

const sidewalks=clipping.difference(curbs,asphalt);
const connections=[...walks];
const accessSites:Site[]=[...Object.values(landmarks),airport.terminal,harbor.warehouse,harbor.service];
for(const site of accessSites){
  if(!site.access)continue;
  const start:Point=[site.at[0]+Math.sin(site.angle)*site.size[1]*0.35,site.at[1]+Math.cos(site.angle)*site.size[1]*0.35];
  connections.push([start,site.access]);
}
const paths=connections.map(points=>[strip(points,0.85)]);

function positionAt(points:Point[],t:number) {
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],segment=distance(a,b);
    if(t>segment&&i<points.length-1){t-=segment;continue;}
    const p=Math.min(1,t/segment);
    return {x:a[0]+(b[0]-a[0])*p,z:a[1]+(b[1]-a[1])*p,angle:Math.atan2(a[1]-b[1],b[0]-a[0])};
  }
  throw new Error('Street requires at least two points');
}

export function Streets() {
  return <>
    <PlanSurface polygons={paths} color="#d5c3a0" y={0.039} depth={0.065}/>
    <PlanSurface polygons={sidewalks} color="#ccc3ad" y={0.029} depth={0.118}/>
    <PlanSurface polygons={asphalt} color="#505b60" y={0.024} depth={0.053}/>
    <StaticGeometry>
      {backgroundRoads.flatMap(({kind,points},roadIndex)=>{
        if(kind==='local')return [];
        const length=distance(...points);
        return Array.from({length:Math.max(0,Math.floor((length-6)/2.2))},(_,i)=>{
          const p=positionAt(points,3.3+i*2.2);
          const atJunction=backgroundRoads.some(({points:[a,b]},index)=>index!==roadIndex&&
            (a[0]===b[0]?Math.abs(p.x-a[0])<2.4&&p.z>=Math.min(a[1],b[1])-0.15&&p.z<=Math.max(a[1],b[1])+0.15:
              Math.abs(p.z-a[1])<2.4&&p.x>=Math.min(a[0],b[0])-0.15&&p.x<=Math.max(a[0],b[0])+0.15));
          return atJunction?null:<Block key={roadIndex+':'+i} x={p.x} z={p.z} y={0.091} w={0.82} h={0.012} d={0.067} ry={p.angle} c="#c8b687" shadow={false}/>;
        });
      })}
      {sampled.map(({road,points})=>{
        const length=points.slice(1).reduce((sum,p,i)=>sum+distance(p,points[i]),0);
        const ends=[{id:road.from,t:4},{id:road.to,t:length-4}];
        return <group key={road.from+road.to}>
          {road.kind!=='local'&&Array.from({length:Math.max(0,Math.floor((length-8)/1.88))},(_,i)=>{
            const p=positionAt(points,4.8+i*1.88);
            return <Block key={i} x={p.x} z={p.z} y={0.096} w={0.81} h={0.014} d={0.071} ry={p.angle} c="#d6bc7d" shadow={false}/>;
          })}
          {length>9&&ends.filter(({id})=>incident[id].length>=3).map(({id,t})=>{
            const p=positionAt(points,t),width=roadWidths[road.kind].surface;
            return <group key={id} position={[p.x,0,p.z]} rotation={[0,p.angle,0]}>
              {Array.from({length:7},(_,i)=><Block key={i} z={(i-3)*width/8.7} y={0.099} w={0.55} h={0.014} d={0.16} c="#e2deca" shadow={false}/>)}
            </group>;
          })}
        </group>;
      })}
    </StaticGeometry>
  </>;
}
