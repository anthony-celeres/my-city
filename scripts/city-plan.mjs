import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { airport, backgroundBuildings, backgroundRoads, coast, harbor, lake, lakeOutline, landmarks, limits, mall, nodes, parcels, roads, roadWidths, sampleRoad, support, shorelineZ, supportSizes, trafficLoops, walks } from '../app/city/master-plan.ts';

const subtract=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const length=p=>Math.hypot(...p);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const segments=p=>p.slice(1).map((b,i)=>[p[i],b]);
const near=(a,b)=>length(subtract(a,b))<0.0001;
const inBounds=([x,z],b)=>x>=b.west&&x<=b.east&&z>=b.north&&z<=b.south;
const polyRect=b=>[[b.west,b.north],[b.east,b.north],[b.east,b.south],[b.west,b.south]];
function footprint({at,size,angle=0,name}) {
  if(name==='innovation')return Array.from({length:64},(_,i)=>{
    const a=i*Math.PI/32;
    return [at[0]+Math.cos(a)*size[0]/2,at[1]+Math.sin(a)*size[1]/2];
  });
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>{
    x*=size[0]/2;z*=size[1]/2;
    return [at[0]+x*c+z*s,at[1]-x*s+z*c];
  });
}
function overlaps(a,b) {
  return [a,b].every(poly=>segments([...poly,poly[0]]).every(([p,q])=>{
    const d=subtract(q,p), axis=[-d[1],d[0]];
    const x=a.map(v=>dot(v,axis)),y=b.map(v=>dot(v,axis));
    return Math.min(...x)<Math.max(...y)-0.0001&&Math.min(...y)<Math.max(...x)-0.0001;
  }));
}
function crossing(a,b,c,d) {
  const r=subtract(b,a),s=subtract(d,c),denom=cross(r,s),delta=subtract(c,a);
  if(Math.abs(denom)<1e-6){
    if(Math.abs(cross(delta,r))>1e-6)return false;
    const t=dot(delta,r)/dot(r,r),u=t+dot(s,r)/dot(r,r);
    return Math.max(Math.min(t,u),0)<Math.min(Math.max(t,u),1)-1e-5;
  }
  const t=cross(delta,s)/denom,u=cross(delta,r)/denom;
  return t>=-1e-6&&t<=1.000001&&u>=-1e-6&&u<=1.000001&&
    ![a,b].some(p=>[c,d].some(q=>near(p,q)));
}
const roadSegments=roads.map(road=>segments(sampleRoad(road)).map(([a,b])=>({a,b,road})));
const adjacency=new Map(Object.keys(nodes).map(node=>[node,new Set()]));
const failures=[];
for(const [i,r] of roads.entries()){
  const id=r.from+' to '+r.to;
  if(adjacency.get(r.from).has(r.to))failures.push('Duplicate: '+id);
  adjacency.get(r.from).add(r.to);adjacency.get(r.to).add(r.from);
  if(length(subtract(nodes[r.from],nodes[r.to]))<3)failures.push('Short section: '+id);
  for(const next of roadSegments.slice(i+1))for(const {a,b} of roadSegments[i])for(const {a:c,b:d,road} of next){
    if(crossing(a,b,c,d))failures.push('Unjoined road overlap: '+id+' / '+road.from+' to '+road.to);
  }
}
const visited=new Set();
function visit(node){if(visited.has(node))return;visited.add(node);adjacency.get(node).forEach(visit);}
visit('market');
if(visited.size!==Object.keys(nodes).length)failures.push('Disconnected road network');
for(const loop of trafficLoops)loop.forEach((node,i)=>{
  if(!adjacency.get(node)?.has(loop[(i+1)%loop.length]))failures.push('Invalid traffic route at '+node);
});
const sites=[
  ...Object.entries(landmarks).map(([name,site])=>({name,...site})),
  ...support.map((site,i)=>({name:site.kind+' #'+i,...site,size:supportSizes[site.kind]})),
  ...[airport.terminal,airport.tower,...airport.hangars].map((site,i)=>({name:'airport structure '+i,...site})),
  {name:'mall',...mall.building},{name:'harbor office',...harbor.office},
  {name:'port warehouse',...harbor.warehouse},{name:'port service building',...harbor.service},
].map(s=>({...s,poly:footprint(s)}));
const roadClearance=roadSegments.flat().map(({a,b,road})=>{
  const d=subtract(b,a),n=length(d),{surface,walk}=roadWidths[road.kind],r=(surface/2+walk)*0.96;
  const p=[-d[1]*r/n,d[0]*r/n];
  return {name:road.from+'–'+road.to,poly:[[a[0]+p[0],a[1]+p[1]],[b[0]+p[0],b[1]+p[1]],[b[0]-p[0],b[1]-p[1]],[a[0]-p[0],a[1]-p[1]]]};
});
for(const [i,s] of sites.entries()){
  if(!s.poly.every(p=>inBounds(p,s.name.startsWith('airport')||s.name.startsWith('stadium')?limits.view:limits.city)))failures.push('Outside city: '+s.name);
  for(const r of roadClearance)if(overlaps(s.poly,r.poly))failures.push('Street setback: '+s.name+' / '+r.name);
  for(const t of sites.slice(i+1))if(overlaps(s.poly,t.poly))failures.push('Building overlap: '+s.name+' / '+t.name);
}
for(const [id,s] of Object.entries({...landmarks,terminal:airport.terminal,mall:mall.building,harborService:harbor.service,warehouse:harbor.warehouse})){
  if(!s.access)continue;
  const dx=s.access[0]-s.at[0],dz=s.access[1]-s.at[1];
  const localFront=dx*Math.sin(s.angle)+dz*Math.cos(s.angle);
  if(localFront<s.size[1]*0.35)failures.push('Entrance does not face path: '+id);
  const minDistance=Math.min(...roadSegments.flat().map(({a,b})=>{
    const d=subtract(b,a), ratio=Math.max(0,Math.min(1,dot(subtract(s.access,a),d)/dot(d,d)));
    return length(subtract(s.access,[a[0]+d[0]*ratio,a[1]+d[1]*ratio]));
  }));
  if(minDistance>3.3&&!walks.some(walk=>near(walk[0],s.access)))failures.push('Missing road or sidewalk access: '+id);
}
const security=polyRect(airport.grounds);
for(const p of [...footprint(airport.runway),...footprint(airport.runway2),...footprint(airport.apron),...footprint(airport.parking),...airport.taxiway.flat()]){
  if(!inBounds(p,airport.grounds)||!inBounds(p,limits.view))failures.push('Airport infrastructure outside its grounds');
}
for(const r of roadClearance)if(overlaps(r.poly,security))failures.push('Street crosses airport grounds: '+r.name);
for(const s of sites.filter(s=>!s.name.startsWith('airport')))if(overlaps(s.poly,security))failures.push('Airport encroachment: '+s.name);
for(const [i,[a,b]] of segments([...lake.shore,lake.shore[0]]).entries()){
  if(!inBounds(a,limits.city)||a[1]>=coast.z||inBounds(a,airport.grounds))failures.push('Lake is outside its inland reserve');
  for(const s of sites)if(segments([...s.poly,s.poly[0]]).some(([c,d])=>crossing(a,b,c,d)))failures.push('Lake shoreline crosses '+s.name);
  for(const {a:c,b:d} of roadSegments.flat())if(crossing(a,b,c,d))failures.push('Road crosses lake shoreline at edge '+i);
}
for(const [inner,outer] of [['city','view'],['target','city'],['view','padding'],['padding','geometry']]){
  if(!polyRect(limits[inner]).every(p=>inBounds(p,limits[outer])))failures.push('Invalid boundary nesting: '+inner+' / '+outer);
}
const pointIn=(p,polygon)=>polygon.reduce((inside,a,i)=>{
  const b=polygon[(i+1)%polygon.length];
  return ((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])?!inside:inside;
},false);
const harborObstacles=[harbor.westArm,harbor.eastArm,...harbor.pontoons.map(footprint),
  ...harbor.buoys.map(at=>footprint({at,size:[0.47,0.47]}))];
const hullSamples=poly=>[
  ...poly,
  ...segments([...poly,poly[0]]).flatMap(([a,b])=>[0.25,.5,.75].map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])),
];
function water(p){return (pointIn(p,harbor.basin)||p[1]>56.5)&&!harborObstacles.some(poly=>pointIn(p,poly));}
const vessel=s=>footprint({at:s.at,size:[s.length,s.beam],angle:s.heading+Math.PI/2});
const navigation=[];
for(const [i,berth] of harbor.berths.entries()){
  const occupied=vessel(berth);
  if(!hullSamples(occupied).every(water))failures.push('Vessel outside water: berth '+i);
  const others=harbor.berths.filter(s=>s!==berth).map(vessel);
  if(others.some(s=>overlaps(s,occupied)))failures.push('Berth overlap: '+i);
  const route=[berth.at,berth.turn,[berth.turn[0],harbor.fairway[1]],harbor.fairway,harbor.entrance,harbor.sea];
  navigation.push(route);
  for(const [a,b] of segments(route)){
    const distance=length(subtract(b,a));
    for(let t=0;t<=1;t+=0.22/Math.max(distance,0.22)){
      const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
      // Check the full swept hull on straight legs, then the turning circle at changes of heading.
      const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const hull=footprint({at:p,size:[berth.beam+0.34,berth.length+0.34],angle:yaw});
      if(!hullSamples(hull).every(water)||others.some(s=>overlaps(s,hull)))failures.push('Blocked navigation from berth '+i);
    }
  }
  for(const at of route.slice(1,-1)){
    const radius=berth.length*0.53;
    if(!Array.from({length:20},(_,j)=>[at[0]+Math.cos(j*Math.PI/10)*radius,at[1]+Math.sin(j*Math.PI/10)*radius]).every(water)){
      failures.push('Insufficient vessel turning room: berth '+i);
    }
  }
}
const mallParking=footprint(mall.parking);
if(!mallParking.every(p=>inBounds(p,mall.grounds))||overlaps(mallParking,footprint(mall.building)))failures.push('Invalid mall parking');
if(harbor.basin[5][0]-harbor.basin[8][0]<harbor.yachtBeam*3)failures.push('Harbor entrance clearance is inadequate');
if(!harbor.basin.every(p=>inBounds(p,harbor.bounds)&&inBounds(p,limits.city)))failures.push('Harbor outside its shoreline reserve');
const solana=[...support,...backgroundBuildings].filter(site=>site.kind==='solana');
assert.ok(solana.length>=9);
assert.equal(new Set(solana.map(site=>site.at.join(','))).size,solana.length);
const backdropStreets=backgroundRoads.map(({points:[a,b],kind})=>{
  const [dx,dz]=subtract(b,a),{surface,walk}=roadWidths[kind];
  return footprint({at:[(a[0]+b[0])/2,(a[1]+b[1])/2],
    size:[Math.hypot(dx,dz),surface+2*walk],angle:-Math.atan2(dz,dx)});
});
for(const street of backdropStreets){
  if(street.some(p=>!inBounds(p,limits.padding)||p[1]>=shorelineZ(p[0])))failures.push('Background road leaves padded land');
}
for(const site of backgroundBuildings){
  const polygon=footprint({...site,size:supportSizes[site.kind]});
  if(overlaps(polygon,polyRect(limits.city))||polygon.some(p=>!inBounds(p,limits.padding)||p[1]>=shorelineZ(p[0]))){
    failures.push('Background footprint leaves the scenery area: '+site.at);
  }
  if(backdropStreets.some(road=>overlaps(polygon,road)))failures.push('Background footprint overlaps a street: '+site.at);
}
assert.equal([...new Set(failures)].join('\n'),'','Master plan validation failed');

const drawPoly=(p,fill,extra='')=>`<polygon points="${p.map(v=>v.join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
const line=(p,color,w,extra='')=>`<polyline points="${p.map(v=>v.join(',')).join(' ')}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const rect=(b,fill,extra='')=>drawPoly(polyRect(b),fill,extra);
const districtColors={residential:'#c2b386',academic:'#a2b7a5',commercial:'#c9a98d',technology:'#9eaeab',civic:'#c8b8a2',park:'#a8b78b'};
const labels={house:'01',university:'02',office:'03',workshop:'04',library:'05',hall:'06',innovation:'07',museum:'08',post:'09',park:'P',kiosk:'i',construction:'C'};
const names=['Villa','University','Office Tower','Workshop','Library','City Hall','Innovation Center','Museum','Post Office','Central Park','Information Kiosk','Construction Site'];
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-124 -119 299 230" width="1495" height="1150" font-family="system-ui, sans-serif">
<title>Celeres City top-down master plan</title>
<desc>Validated city plan showing public streets, building footprints, camera limits, lake, airport, waterfront and marina.</desc>
<rect x="-124" y="-119" width="299" height="230" fill="#f4efe2"/>
<text x="-116" y="-109" fill="#253a35" font-size="7" font-weight="700">Celeres City · 2D master plan</text>
<text x="-115" y="-104.8" fill="#52665c" font-size="3.3">North up · world units · X east / Z south</text>
${rect(limits.geometry,'#e8e5d5','stroke="#b5937b" stroke-width=".36" stroke-dasharray=".7 1.1"')}
${rect(limits.padding,'#dddcc5','stroke="#b09e81" stroke-width=".34"')}
${rect(limits.view,'#cfdbbe','stroke="#4c6762" stroke-width=".45" stroke-dasharray="2 2"')}
${drawPoly([...coast.shoreline,[limits.view.east,coast.z],[limits.view.east,limits.view.south],[limits.view.west,limits.view.south],[limits.view.west,coast.z]],'#8ab5bc')}
${rect(limits.city,'none','stroke="#42665e" stroke-width=".48"')}
${rect(limits.target,'none','stroke="#6a7e70" stroke-width=".35" stroke-dasharray="1 1"')}
${parcels.map(p=>drawPoly(p.outline,districtColors[p.type])).join('')}
${drawPoly(lakeOutline,'#669eaa')}${line([...lake.path,lake.path[0]],'#efe4cb',.55)}
${rect(airport.grounds,'#9aa88c')}${drawPoly(footprint(airport.runway),'#566465')}${drawPoly(footprint(airport.runway2),'#566465')}${drawPoly(footprint(airport.apron),'#aaa99d')}${drawPoly(footprint(airport.parking),'#767c76')}
${airport.taxiway.map(p=>line(p,'#666e66',1.6)).join('')}
${roads.map(r=>line(sampleRoad(r),'#f1ebd5',roadWidths[r.kind].surface+2*roadWidths[r.kind].walk)).join('')}
${roads.map(r=>line(sampleRoad(r),'#59645d',roadWidths[r.kind].surface)).join('')}
${backgroundBuildings.filter(s=>s.kind==='solana').map(s=>drawPoly(footprint({...s,size:supportSizes[s.kind]}),'#8c8371','stroke="#4e5f53" stroke-width=".24"')).join('')}
<text x="92.5" y="3.9" fill="#29453c" font-size="2.7" text-anchor="middle">Solana District</text>
${sites.map(s=>drawPoly(s.poly,s.name in landmarks?'#b57859':'#8c8371','stroke="#4e5f53" stroke-width=".24"')).join('')}
${Object.entries(landmarks).map(([id,s])=>`<circle cx="${s.at[0]}" cy="${s.at[1]}" r="1.85" fill="#29453c"/><text x="${s.at[0]}" y="${s.at[1]+.69}" font-size="1.9" text-anchor="middle" fill="#fff7e7">${labels[id]}</text>`).join('')}
${walks.map(p=>line(p,'#ede2c6',0.55)).join('')}
${drawPoly(footprint(mall.parking),'#83877a')}${mall.drives.map(p=>line(p,'#a19e8e',.85)).join('')}
${drawPoly(polyRect(harbor.apron),'#aaa58e')}
${drawPoly(harbor.westArm,'#c6b795')}${drawPoly(harbor.eastArm,'#c6b795')}
${drawPoly(harbor.office?footprint(harbor.office):[],'#8c8371')}
${harbor.pontoons.map(p=>drawPoly(footprint(p),'#bc9d73')).join('')}
${harbor.berths.map(p=>drawPoly(vessel(p),'#faf3db')).join('')}
${navigation.map(p=>line(p,'#eaf2dc',.35,'stroke-dasharray="1 0.85" opacity=".7"')).join('')}
${line(coast.promenade,'#e4d2ac',1.85)}
<text x="-53" y="-39" font-size="2.65" fill="#24474e">Inland lake</text>
<text x="31" y="-43.3" font-size="2.7" fill="#263c33">Regional airport</text>
<text x="-3.5" y="22.8" font-size="2.35" fill="#fff7e7">Bayfront Mall</text>
<text x="31.3" y="38.7" font-size="2.2" fill="#294745">Dock port</text>
<text x="40.9" y="60.2" font-size="1.8" fill="#224951">12.15-unit harbor entrance</text>
<text x="-41" y="45" font-size="2.7" fill="#224951">Coastal waterfront</text>
<text x="127" y="-66" font-size="4.4" fill="#253a35" font-weight="700">Landmarks</text>
${names.map((name,i)=>`<text x="127" y="${-59+i*4.5}" font-size="3" fill="#334d43">${Object.values(labels)[i]} · ${name}</text>`).join('')}
<path d="M130 25V14L127 19M130 14L133 19" fill="none" stroke="#405e51" stroke-width=".7"/><text x="129" y="12" font-size="3.2" fill="#405e51">N</text>
<text x="-115" y="103.8" font-size="3" fill="#405e51">Solid outline · explorable city   /   Dashed line · permitted ground view   /   Outer land · padding / Dotted outline · geometry limit</text>
</svg>`;
if(process.argv.includes('--write'))writeFileSync(new URL('../public/celeres-city-master-plan.svg',import.meta.url),svg);
console.log(`Validated ${roads.length} road sections, ${sites.length} building footprints, ${parcels.length} parcels, ${trafficLoops.length} traffic circuits, ${navigation.length} harbor routes, and ${backgroundBuildings.length} background buildings.`);
