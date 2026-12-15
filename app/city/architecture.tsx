import { useMemo } from 'react';
import { BoxGeometry, MeshStandardMaterial, Shape, ExtrudeGeometry } from 'three';
import type { PlaceId } from './content';

const cube = new BoxGeometry();
const materials = new Map<string, MeshStandardMaterial>();

export function material(color: string) {
  if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color, roughness: 0.78 }));
  return materials.get(color)!;
}

export function Block({ x=0,y=0,z=0,w,h,d,c,rx=0,ry=0,rz=0,shadow=true }: {
  x?:number;y?:number;z?:number;w:number;h:number;d:number;c:string;rx?:number;ry?:number;rz?:number;shadow?:boolean;
}) {
  return <mesh name={c} geometry={cube} material={material(c)} position={[x,y,z]} scale={[w,h,d]} rotation={[rx,ry,rz]} castShadow={shadow} receiveShadow />;
}

const cream='#f0dfb9', white='#eee9d7', trim='#fff1ce', stone='#b3a18a', warm='#edba72', glass='#397d8b', dark='#223a46';
const indices = (count:number) => Array.from({length:count},(_,i)=>i);

export function Round({x=0,y=0,z=0,r,r2=r,h,c,s=12,rx=0}:{
  x?:number;y?:number;z?:number;r:number;r2?:number;h:number;c:string;s?:number;rx?:number;
}) {
  return <mesh position={[x,y,z]} rotation={[rx,0,0]} material={material(c)} castShadow receiveShadow><cylinderGeometry args={[r,r2,h,s]} /></mesh>;
}

export function Gable({x=0,y,z=0,w,d,h,c, ends=c}:{x?:number;y:number;z?:number;w:number;d:number;h:number;c:string;ends?:string}) {
  const geometry=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();
    const result=new ExtrudeGeometry(shape,{depth:d-0.14,bevelEnabled:false});
    result.translate(0,0,-(d-0.14)/2);
    return result;
  },[w,d,h]);
  const angle=Math.atan2(h,w/2), length=Math.hypot(h,w/2);
  return <group position={[x,y,z]}>
    <mesh geometry={geometry} material={material(ends)} onUpdate={mesh=>{mesh.castShadow=true;mesh.receiveShadow=true;}} />
    {[-1,1].map(side=><group key={side} position={[side*w/4,h/2+0.065,0]} rotation={[0,0,-side*angle]}>
      <Block w={length+0.16} h={0.16} d={d+0.18} c={c} />
      {indices(9).map(i=><Block key={i} y={0.1} z={(i-4)*d/9} w={length+0.09} h={0.045} d={0.035} c="#493b3d" shadow={false}/>)}
    </group>)}
    <Block y={h+0.13} w={0.16} h={0.13} d={d+0.23} c={c}/>
  </group>;
}

function Window({x,y,z,w=0.68,h=1.05,c=warm}:{x:number;y:number;z:number;w?:number;h?:number;c?:string}) {
  return <group position={[x,y,z]}>
    <Block w={w+0.16} h={h+0.16} d={0.13} c={trim} shadow={false}/>
    <Block z={0.075} w={w} h={h} d={0.08} c={c} shadow={false}/>
    <Block y={h*0.14} z={0.125} w={w} h={0.045} d={0.03} c={trim} shadow={false}/>
    <Block y={h/2+0.08} z={0.08} w={w+0.2} h={0.075} d={0.18} c={trim} shadow={false}/>
    <Block y={-h/2-0.06} z={0.07} w={w+0.22} h={0.09} d={0.25} c={trim} shadow={false}/>
  </group>;
}

function Steps({z,w,y=0}:{z:number;w:number;y?:number}) {
  return <group position={[0,y,z]}>{indices(4).map(i=><Block key={i} y={(i+1)*0.061} z={-i*0.21} w={w} h={(i+1)*0.122} d={0.27} c={i%2?cream:white}/>)}</group>;
}

function Door({x=0,z,y=1,w=1.15,c=dark}:{x?:number;z:number;y?:number;w?:number;c?:string}) {
  return <><Block x={x} z={z} y={y} w={w+0.23} h={1.72} d={0.19} c={trim}/><Block x={x} z={z+0.11} y={y-0.03} w={w} h={1.57} d={0.11} c={c}/><Block x={x+w*0.29} z={z+0.179} y={y-0.05} w={0.09} h={0.05} d={0.04} c={warm}/></>;
}

function SideWindows({x,h,d}:{x:number;h:number;d:number}) {
  return <group position={[x,0,0]} rotation={[0,Math.sign(x)*Math.PI/2,0]}>
    {indices(h).flatMap(row=>indices(3).map(i=><Window key={row*3+i} x={(i-1)*d/3} z={0} y={1.32+row*1.36} c={i===1?glass:warm}/>))}
  </group>;
}

function House() {
  // Mounted at angle=Math.PI: local +X = world West (Left), local -X = world East (Right),
  // local +Z = world North (Top, North Pkwy), local -Z = world South (Bottom, toward Lake).
  // Sleek Contemporary Lakefront Villa Estate:
  // Crisp architectural white stucco, matte charcoal-slate trims, smoked sea-glass, natural dark walnut,
  // rooftop sky-lounge & jacuzzi, gated motor court with fountain, L-shaped infinity pool, cabana & padel court.
  const pearl='#f5f6f3', travertine='#eaebe6', stone='#d7dad4', obsidian='#2e3b40', cedar='#6e5340';
  const trimSlate='#43535b', smokedGlass='#3e6d7a', glassAccent='#558894', poolDeep='#2896b0', poolLight='#48c3d6';
  const softLight='#eef3f4', lawn='#74995b', courtBlue='#3a788b', solar='#335363';
  return <group scale={[0.84,0.88,0.84]}>
    {/* === FULL ESTATE MANICURED GROUNDS & PERIMETER WHITE-SLATE WALL === */}
    <Block x={0} y={0.12} z={-0.6} w={19.0} h={0.22} d={16.4} c="#cfd3cc"/>
    <Block x={0} y={0.25} z={-0.6} w={18.2} h={0.06} d={15.6} c={lawn} shadow={false}/>
    {/* Perimeter Crisp White Estate Walls with Matte Charcoal Coping */}
    {[-9.2,9.2].map(wx=><group key={'sw'+wx}>
      <Block x={wx} y={0.56} z={-0.6} w={0.28} h={0.68} d={16.0} c={travertine}/>
      <Block x={wx} y={0.93} z={-0.6} w={0.34} h={0.07} d={16.08} c={trimSlate}/>
    </group>)}
    <Block x={0} y={0.56} z={-8.55} w={18.6} h={0.68} d={0.28} c={travertine}/>
    <Block x={0} y={0.93} z={-8.55} w={18.68} h={0.07} d={0.34} c={trimSlate}/>
    {/* North Pkwy (+Z) Gated Estate Wall & Entrance Piers */}
    {[-6.4,6.4].map(wx=><group key={'nw'+wx}>
      <Block x={wx} y={0.58} z={7.35} w={5.6} h={0.72} d={0.28} c={travertine}/>
      <Block x={wx} y={0.97} z={7.35} w={5.66} h={0.07} d={0.34} c={trimSlate}/>
    </group>)}
    {[-3.4,3.4].map(gx=><group key={'gp'+gx} position={[gx,0,7.35]}>
      <Block y={0.86} w={0.72} h={1.34} d={0.72} c={obsidian}/>
      <Block y={1.58} w={0.84} h={0.12} d={0.84} c={pearl}/>
      <Round y={1.78} r={0.18} h={0.22} c={softLight} s={12}/>
    </group>)}

    {/* === GATED MOTOR COURT & TIERED FOUNTAIN ROUNDABOUT (North, +Z) === */}
    <Block x={0} y={0.3} z={5.75} w={14.8} h={0.08} d={3.1} c="#c6cac4" shadow={false}/>
    <Round x={0} y={0.38} z={6.05} r={1.22} h={0.18} c={pearl} s={24}/>
    <Round x={0} y={0.48} z={6.05} r={0.98} h={0.06} c={poolLight} s={24}/>
    <Round x={0} y={0.66} z={6.05} r={0.36} r2={0.22} h={0.3} c={travertine} s={14}/>
    <Round x={0} y={0.86} z={6.05} r={0.12} h={0.22} c="#c4f0f2" s={10}/>
    {/* Dual Luxury Cars parked in Motor Court */}
    {[-4.8,4.6].map((cx,ci)=><group key={'mc'+cx} position={[cx,0.36,5.85]} rotation={[0,Math.PI/2,0]}>
      <Block y={0.18} w={0.84} h={0.26} d={1.72} c={ci===0?'#2b3e47':'#f1f3f0'}/>
      <Block y={0.36} z={-0.1} w={0.68} h={0.22} d={0.82} c={smokedGlass}/>
      <Block y={0.48} z={-0.1} w={0.62} h={0.05} d={0.66} c={ci===0?'#2b3e47':'#f1f3f0'}/>
    </group>)}

    {/* === MAIN INVERTED-L MODERN VILLA PLATFORM === */}
    <Block x={0.4} y={0.26} z={2.1} w={15.6} h={0.34} d={6.2} c={stone}/>
    <Block x={4.6} y={0.26} z={-1.8} w={7.2} h={0.34} d={7.4} c={stone}/>
    <Block x={-2.2} y={0.24} z={-2.2} w={9.0} h={0.26} d={5.6} c="#dfe2dc"/>

    {/* === TOP HORIZONTAL WING (spanning West → East along North Pkwy, local +Z) === */}
    <Block x={-0.2} y={1.55} z={2.0} w={14.0} h={2.3} d={4.1} c={travertine}/>
    <Block x={-0.2} y={1.55} z={-0.08} w={12.4} h={1.85} d={0.14} c={smokedGlass} shadow={false}/>
    <Block x={-0.2} y={1.55} z={-0.12} w={11.4} h={1.45} d={0.05} c={glassAccent} shadow={false}/>
    <Block x={-0.2} y={1.55} z={4.08} w={11.6} h={1.85} d={0.14} c={smokedGlass} shadow={false}/>
    <Block x={-0.2} y={1.55} z={4.12} w={10.6} h={1.45} d={0.05} c={glassAccent} shadow={false}/>
    {[-5.4,-3.0,-0.6,1.8,4.2,5.8].map(x=><group key={'t'+x}>
      <Block x={x} y={1.55} z={-0.15} w={0.14} h={1.96} d={0.18} c={obsidian}/>
      <Block x={x} y={1.55} z={4.15} w={0.14} h={1.96} d={0.18} c={obsidian}/>
    </group>)}
    {/* Grand Double-Height Walnut & Charcoal Arrival Portico facing Motor Court (+Z) */}
    <Block x={-0.2} y={1.6} z={4.2} w={3.0} h={2.38} d={0.55} c={cedar}/>
    <Block x={-0.2} y={1.25} z={4.5} w={1.65} h={1.72} d={0.12} c={smokedGlass} shadow={false}/>
    <Block x={-0.2} y={2.64} z={4.82} w={4.0} h={0.18} d={1.35} c={pearl}/>
    <Block x={-0.2} y={2.75} z={4.82} w={4.1} h={0.08} d={1.42} c={obsidian}/>
    {[-1.75,1.35].map(px=><Round key={'ep'+px} x={px} z={5.32} y={1.45} r={0.08} h={2.25} c={obsidian} s={8}/>)}

    {/* Cantilevered 2nd Floor Master Wing (Crisp Architectural White + Dark Walnut Soffit + Slate Trim) */}
    <Block x={0.0} y={2.82} z={1.95} w={15.1} h={0.28} d={4.9} c={pearl}/>
    <Block x={0.0} y={2.68} z={1.95} w={14.9} h={0.08} d={4.75} c={cedar}/>
    <Block x={0.0} y={2.98} z={1.95} w={15.22} h={0.08} d={5.02} c={trimSlate}/>
    <Block x={-0.2} y={4.02} z={1.95} w={13.0} h={2.15} d={4.0} c={pearl}/>
    <Block x={-0.2} y={4.02} z={-0.08} w={11.6} h={1.68} d={0.14} c={smokedGlass} shadow={false}/>
    <Block x={-0.2} y={4.02} z={-0.12} w={10.4} h={1.32} d={0.05} c={glassAccent} shadow={false}/>
    <Block x={-0.2} y={4.02} z={3.98} w={11.2} h={1.68} d={0.14} c={smokedGlass} shadow={false}/>
    <Block x={-0.2} y={4.02} z={4.02} w={10.0} h={1.32} d={0.05} c={glassAccent} shadow={false}/>
    {/* Floating Sculpted Architectural White Roof, Sky-Lounge Pergola & Glass Skylight */}
    <Block x={0.0} y={5.2} z={1.95} w={14.6} h={0.24} d={4.8} c={pearl}/>
    <Block x={0.0} y={5.08} z={1.95} w={14.4} h={0.08} d={4.65} c={cedar}/>
    <Block x={0.0} y={5.34} z={1.95} w={14.72} h={0.08} d={4.92} c={trimSlate}/>
    {/* Rooftop Zen Sky-Garden & Architectural Glass Skylight (East Side) */}
    <Block x={-3.9} y={5.4} z={1.95} w={4.4} h={0.1} d={3.2} c={lawn} shadow={false}/>
    <Block x={-3.9} y={5.48} z={1.95} w={1.8} h={0.12} d={1.2} c={glassAccent} shadow={false}/>
    {/* Rooftop Walnut Sky-Lounge Deck, Pergola & White Sectional Seating (West Side) */}
    <Block x={2.2} y={5.42} z={1.95} w={5.4} h={0.1} d={3.4} c={cedar}/>
    {[-1.0,-0.33,0.33,1.0].map(dz=><Block key={dz} x={2.2} y={6.12} z={1.95+dz*1.25} w={4.8} h={0.08} d={0.12} c={obsidian}/>)}
    {[-2.15,2.15].flatMap(dx=>[-1.3,1.3].map(dz=><Block key={dx+':'+dz} x={2.2+dx} y={5.76} z={1.95+dz} w={0.1} h={0.72} d={0.1} c={obsidian}/>))}
    <Block x={2.2} y={5.58} z={1.2} w={2.6} h={0.22} d={0.75} c={pearl}/>
    <Block x={2.2} y={5.54} z={2.2} w={1.3} h={0.14} d={0.7} c={travertine}/>

    {/* === WEST VERTICAL WING (local +X, overlooking Lake) === */}
    <Block x={5.0} y={1.55} z={-1.9} w={4.3} h={2.3} d={6.5} c={cedar}/>
    <Block x={2.82} y={1.55} z={-2.0} w={0.14} h={1.85} d={5.5} c={smokedGlass} shadow={false}/>
    <Block x={2.78} y={1.55} z={-2.0} w={0.05} h={1.45} d={4.8} c={glassAccent} shadow={false}/>
    <Block x={7.18} y={1.55} z={-2.0} w={0.14} h={1.85} d={5.2} c={smokedGlass} shadow={false}/>
    {[-4.1,-2.1,-0.1].map(z=><Block key={'l'+z} x={2.74} y={1.55} z={z} w={0.16} h={1.94} d={0.12} c={obsidian}/>)}
    <Block x={5.0} y={2.82} z={-2.1} w={5.0} h={0.28} d={6.95} c={pearl}/>
    <Block x={5.0} y={2.98} z={-2.1} w={5.12} h={0.08} d={7.08} c={trimSlate}/>
    <Block x={5.0} y={3.96} z={-2.0} w={4.1} h={2.02} d={5.7} c={travertine}/>
    <Block x={2.92} y={3.96} z={-2.0} w={0.14} h={1.58} d={4.9} c={smokedGlass} shadow={false}/>
    <Block x={2.88} y={3.96} z={-2.0} w={0.05} h={1.28} d={4.2} c={glassAccent} shadow={false}/>
    {/* West Wing Cantilevered White Roof with Rooftop Jacuzzi Terrace & Solar Array */}
    <Block x={5.0} y={5.08} z={-2.0} w={4.8} h={0.24} d={6.35} c={pearl}/>
    <Block x={5.0} y={5.22} z={-2.0} w={4.92} h={0.08} d={6.48} c={trimSlate}/>
    <Block x={5.0} y={5.28} z={-3.55} w={3.4} h={0.08} d={2.4} c={cedar} shadow={false}/>
    {/* Rooftop Jacuzzi overlooking the Lake */}
    <Round x={5.0} z={-3.55} y={5.42} r={0.85} h={0.24} c={pearl} s={16}/>
    <Round x={5.0} z={-3.55} y={5.55} r={0.68} h={0.04} c={poolLight} s={16}/>
    {/* Sleek Rooftop Solar Panels (North half of West Wing) */}
    {[-1.55,-0.55].map(sz=><Block key={'vs'+sz} x={5.0} y={5.36} z={sz} w={2.8} h={0.07} d={0.78} rx={0.2} c={solar}/>)}

    {/* === INNER COURTYARD: L-SHAPED INFINITY POOL, WALNUT SUN DECK & SUNKEN FIREPIT === */}
    <Block x={-2.0} y={0.4} z={-1.7} w={8.0} h={0.16} d={2.5} c={pearl}/>
    <Block x={-2.0} y={0.47} z={-1.7} w={7.45} h={0.09} d={2.05} c={poolDeep} shadow={false}/>
    <Block x={-2.0} y={0.52} z={-1.7} w={7.25} h={0.02} d={1.85} c={poolLight} shadow={false}/>
    <Block x={0.7} y={0.4} z={-3.5} w={2.5} h={0.16} d={3.1} c={pearl}/>
    <Block x={0.7} y={0.47} z={-3.5} w={2.05} h={0.09} d={2.75} c={poolDeep} shadow={false}/>
    <Block x={0.7} y={0.52} z={-3.5} w={1.85} h={0.02} d={2.55} c={poolLight} shadow={false}/>
    {/* Walnut Sun Deck, White Resort Loungers & Cantilever Umbrella */}
    <Block x={-3.9} y={0.38} z={-3.85} w={4.4} h={0.12} d={2.1} c={cedar}/>
    {[-4.95,-3.85,-2.75].map(lx=><Block key={lx} x={lx} y={0.5} z={-3.85} w={0.56} h={0.14} d={1.34} c={pearl}/>)}
    <group position={[-5.75,0.44,-3.85]}>
      <Round y={0.62} r={0.04} h={1.24} c={obsidian} s={6}/>
      <Round y={1.26} r={0.1} r2={0.95} h={0.26} c={pearl} s={8}/>
    </group>
    {/* Sunken Circular Firepit Lounge */}
    <Round x={-1.2} z={-4.05} y={0.44} r={0.62} h={0.22} c={obsidian} s={16}/>
    <Round x={-1.2} z={-4.05} y={0.56} r={0.34} h={0.08} c="#e68443" s={12}/>

    {/* === DETACHED LAKESIDE GUEST PAVILION & POOL CABANA (South-East Lawn) === */}
    <group position={[-4.8,0.28,-6.55]}>
      <Block y={0.12} w={6.2} h={0.22} d={3.4} c={travertine}/>
      <Block x={-0.6} y={1.18} w={4.4} h={1.92} d={2.65} c={smokedGlass}/>
      <Block x={-0.6} y={1.18} z={1.34} w={3.65} h={1.48} d={0.08} c={glassAccent} shadow={false}/>
      <Block x={-0.6} y={1.18} z={-1.34} w={3.65} h={1.48} d={0.08} c={glassAccent} shadow={false}/>
      <Block x={2.0} y={0.28} w={1.6} h={0.1} d={2.6} c={cedar}/>
      {/* Floating Crisp White Cantilevered Roof with Charcoal Trim & Glass Skylight */}
      <Block y={2.24} w={6.6} h={0.2} d={3.75} c={pearl}/>
      <Block y={2.12} w={6.4} h={0.08} d={3.6} c={cedar}/>
      <Block y={2.36} w={6.72} h={0.08} d={3.86} c={trimSlate}/>
      <Block x={-0.6} y={2.44} w={2.4} h={0.1} d={1.35} c={glassAccent} shadow={false}/>
      {[-2.8,2.8].flatMap(cx=>[-1.4,1.4].map(cz=><Block key={cx+':'+cz} x={cx} y={1.18} z={cz} w={0.14} h={1.95} d={0.14} c={obsidian}/>))}
    </group>

    {/* === PRIVATE CHAMPIONSHIP PADEL / TENNIS COURT (South-West Lawn) === */}
    <group position={[4.1,0.29,-6.85]}>
      <Block y={0.05} w={7.2} h={0.1} d={3.1} c="#5d8759" shadow={false}/>
      <Block y={0.11} w={6.4} h={0.04} d={2.5} c={courtBlue} shadow={false}/>
      {/* Crisp White Court Lines, Service Boxes & White-Topped Net */}
      <Block y={0.14} z={1.16} w={6.2} h={0.02} d={0.06} c={pearl} shadow={false}/>
      <Block y={0.14} z={-1.16} w={6.2} h={0.02} d={0.06} c={pearl} shadow={false}/>
      <Block x={-3.08} y={0.14} w={0.06} h={0.02} d={2.38} c={pearl} shadow={false}/>
      <Block x={3.08} y={0.14} w={0.06} h={0.02} d={2.38} c={pearl} shadow={false}/>
      <Block x={-1.55} y={0.14} w={0.05} h={0.02} d={2.32} c={pearl} shadow={false}/>
      <Block x={1.55} y={0.14} w={0.05} h={0.02} d={2.32} c={pearl} shadow={false}/>
      <Block y={0.14} w={3.1} h={0.02} d={0.05} c={pearl} shadow={false}/>
      <Block y={0.32} w={0.05} h={0.38} d={2.5} c="#7a8d8e" shadow={false}/>
      <Block y={0.52} w={0.07} h={0.06} d={2.54} c={pearl} shadow={false}/>
    </group>

    {/* === SCULPTED ESTATE GARDENS & ORNAMENTAL TREES === */}
    {[[-8.1,5.2],[-8.1,1.2],[-8.1,-3.2],[8.1,5.2],[8.1,-3.8],[0.2,-7.6],[-8.1,-7.4]].map(([tx,tz],ti)=><group key={'et'+ti} position={[tx,0.28,tz]}>
      <Round y={0.48} r={0.08} h={0.82} c="#6d5440" s={6}/>
      <mesh position={[0,1.12,0]} material={material(ti%3===0?'#5a874e':ti%3===1?'#769c54':'#de98aa')} castShadow>
        <icosahedronGeometry args={[0.56,1]}/>
      </mesh>
    </group>)}
  </group>;
}

function Museum() {
  const copper='#477873', brass='#d8ac61';
  return <>
    <group position={[0,0,4.45]} scale={[1,1.23,1.1]}><Civic kind="museum"/></group>
    <group position={[0,0,-3.7]}>
      <Block y={0.23} w={9.35} h={0.44} d={11.8} c={stone}/>
      <Block y={2.48} w={8.6} h={4.14} d={11.56} c="#c9b9a4"/>
      <Block y={4.56} w={9.2} h={0.32} d={11.8} c={trim}/>
      <Block y={4.8} w={8.9} h={0.2} d={11.62} c={copper}/>
      {[-1,1].map(side=><group key={side}>
        {indices(7).map(i=><group key={i} position={[side*4.32,0,(i-3)*1.6]}>
          <Block y={2.48} w={0.09} h={2.98} d={1.1} c="#365967"/>
          <Block y={2.48} w={0.14} h={2.98} d={0.065} c={brass}/>
          <Block y={2.45} z={-0.72} w={0.48} h={4.02} d={0.25} c={cream}/>
        </group>)}
        <Block x={side*3.26} y={5.01} w={1.7} h={0.22} d={10.8} c="#365a59"/>

      </group>)}
      <group rotation={[0,Math.PI,0]}>{indices(5).map(i=><Window key={i} x={(i-2)*1.65} y={2.5} z={5.8} w={0.92} h={2.5}/>)}</group>
      {/* Barrel-vaulted glass gallery with brass ribs */}
      <group position={[0,4.88,0]} scale={[1,0.74,1]}>
        <mesh rotation={[Math.PI/2,0,0]} material={material('#74a9ae')} castShadow>
          <cylinderGeometry args={[2.15,2.15,10.6,24,1,false,Math.PI/2,Math.PI]}/>
        </mesh>
        {indices(9).map(i=><mesh key={i} position={[0,0,(i-4)*1.32]} material={material(brass)}>
          <torusGeometry args={[2.16,0.065,6,24,Math.PI]}/>
        </mesh>)}
        <Block y={2.17} w={0.18} h={0.1} d={10.7} c={brass}/>
      </group>
    </group>
  </>;
}

function Civic({kind}:{kind:'university'|'museum'|'hall'}) {
  const hall=kind==='hall', university=kind==='university', museum=kind==='museum';
  const w=university?8.8:hall?7.6:7.2, d=4.5, wall=university?'#cea484':hall?'#e2c59a':'#b9aaa0', roof=university?'#a94f47':hall?'#59666e':'#4b666c';
  return <>
    <Block y={0.22} w={w+0.5} h={0.4} d={d+0.45} c={stone}/>
    <Block y={2.12} w={w} h={3.6} d={d} c={wall}/>
    {[0.53,2.04,3.67].map(y=><Block key={y} y={y} w={w+0.17} h={0.13} d={d+0.18} c={trim}/>)}
    <Block y={3.98} w={w+0.38} h={0.22} d={d+0.36} c={white}/>
    <group rotation={[0,Math.PI/2,0]}><Gable y={4.09} w={d+0.15} d={w+0.4} h={university?1.4:0.8} c={roof} ends={wall}/></group>
    {[-1,1].map(side=><group key={side}>
      <SideWindows x={side*w/2} h={2} d={d-0.4}/>
      {[0,1].flatMap(i=>[1.24,2.8].map(y=><Window key={i+':'+y} x={side*(2.48+i*0.87)} y={y} z={d/2} w={0.56} c={i?warm:'#f7cf88'}/>))}
      <Block x={side*2} z={d/2+0.14} y={2.18} w={0.31} h={1.34} d={0.085} c={university?'#3b7090':hall?'#b55048':'#b37948'}/>
      <Block x={side*2} z={d/2+0.205} y={2.3} w={0.13} h={0.17} d={0.03} c={trim}/>
    </group>)}
    <Door z={2.28} y={1.34} w={1.48} c="#714a32"/>
    <Block z={2.83} y={0.31} w={3.9} h={0.57} d={1.63} c={cream}/>
    <Steps z={4.42} w={4.1}/>
    {[-1.46,-0.73,0.73,1.46].map(x=><group key={x} position={[x,0,3.35]}>
      <Round y={1.96} r={0.14} r2={0.19} h={2.68} c={trim}/>
      <Block y={0.68} w={0.39} h={0.19} d={0.39} c={white}/>
      <Block y={3.29} w={0.41} h={0.17} d={0.4} c={white}/>
    </group>)}
    <Block z={2.92} y={3.54} w={3.84} h={0.34} d={1.83} c={cream}/>
    <Gable y={3.71} z={2.94} w={4.08} d={1.97} h={0.9} c={roof} ends={trim}/>
    {hall && <>
      {/* Monumental City Hall Clock Tower & Golden Dome Crown */}
      <Block y={5.95} z={0.35} w={2.05} h={3.2} d={2.05} c={wall}/>
      <Block y={7.55} z={0.35} w={2.3} h={0.22} d={2.3} c={trim}/>
      <Round y={8.05} z={0.35} r={0.95} h={0.8} c="#efe6cf" s={12}/>
      <mesh position={[0,8.45,0.35]} scale={[1,0.85,1]} material={material('#d9b057')} castShadow>
        <sphereGeometry args={[0.98,16,10,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={9.55} z={0.35} r={0.07} h={0.85} c="#f0cc75" s={8}/>
      {[0,Math.PI/2,-Math.PI/2,Math.PI].map(a=><group key={a} position={[0,6.45,0.35]} rotation={[0,a,0]}>
        <Round z={1.04} r={0.56} h={0.12} c="#5b554d" rx={Math.PI/2}/>
        <Round z={1.12} r={0.46} h={0.08} c="#f7cf88" rx={Math.PI/2}/>
        <Block z={1.18} y={0.09} w={0.048} h={0.26} d={0.04} c={dark}/>
        <Block z={1.18} x={0.1} w={0.24} h={0.048} d={0.04} c={dark} rz={-0.3}/>
      </group>)}
      {[-1,1].map(side=><group key={side} position={[side*3.45,0,3.57]}>
        <Round y={1.55} r={0.045} h={3.0} c={dark}/><Block x={0.38} y={2.68} w={0.78} h={0.5} d={0.06} c={side<0?'#4d88a8':'#c9594c'}/>
      </group>)}
    </>}
    {museum&&<>
      {/* Grand Neoclassical Verdigris & Gold Rotunda Dome with Illuminated Lantern */}
      <Round y={4.82} z={-0.16} r={1.65} h={0.95} c="#dfd5be" s={20}/>
      <mesh position={[0,5.28,-0.16]} scale={[1,0.78,1]} material={material('#57948d')} castShadow>
        <sphereGeometry args={[1.62,20,12,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={6.68} z={-0.16} r={0.42} h={0.55} c="#f7cf88" s={12}/>
      <Round y={7.12} z={-0.16} r={0.14} r2={0.48} h={0.38} c="#d9b057" s={12}/>
      <Round y={7.5} z={-0.16} r={0.05} h={0.48} c="#f0cc75" s={6}/>
    </>}
    {museum&&[-1,1].map(side=><group key={side} position={[side*3.55,0,-0.52]}>
      <Block y={1.36} w={2.12} h={2.21} d={3.1} c="#b6a79b"/>
      <Block y={2.55} w={2.28} h={0.16} d={3.25} c={white}/>
      <Block y={2.67} w={1.15} h={0.14} d={1.85} c="#7d9c9c"/>
      {[0,1,2].map(i=><Block key={i} y={2.755} z={(i-1)*0.58} w={1.19} h={0.04} d={0.055} c={trim}/>)}
      <Window x={side*0.2} y={1.42} z={1.58} w={0.79} h={1.12} c="#f7cf88"/>
      <Block x={-side*0.56} y={0.26} z={3.84} w={0.7} h={0.48} d={0.63} c={white}/>
      <Round x={-side*0.56} y={0.68} z={3.84} r={0.16} r2={0.24} h={0.38} c="#d9b057" s={8}/>
      <Round x={-side*0.56} y={0.98} z={3.84} r={0.16} h={0.24} c="#d9b057" s={8}/>
    </group>)}
    {university&&<>
      {/* Grand Collegiate Bell Tower & Golden Spire */}
      <Block y={6.25} z={-0.2} w={1.95} h={2.8} d={1.95} c={wall}/>
      <Block y={7.65} z={-0.2} w={2.18} h={0.2} d={2.18} c={trim}/>
      <Window x={0} z={0.8} y={6.65} w={0.72} h={0.82} c="#f7cf88"/>
      <Round y={8.35} z={-0.2} r={0.2} r2={1.25} h={1.25} s={4} c={roof}/>
      <Round y={9.35} z={-0.2} r={0.06} h={0.95} c="#e2ba64" s={8}/>
      {[-1,1].map(side=><group key={side} position={[side*3.05,0,-0.47]}>
        <Block y={5.35} w={1.32} h={0.75} d={1.12} c={wall}/>
        <Window x={0} z={0.6} y={5.44} w={0.52} h={0.42} c="#f7cf88"/>
        <Round y={6.05} r={0.14} r2={0.98} h={0.72} s={4} c={roof}/>
      </group>)}
      <Round y={4.14} z={3.97} r={0.3} h={0.09} c="#d9b057" rx={Math.PI/2}/>
      <Round y={4.14} z={4.03} r={0.2} h={0.06} c="#f7cf88" rx={Math.PI/2}/>
    </>}
  </>;
}

function Curtain({x=0,z=0,w,d,h,base=0.37,tint=glass,frame=white, floors=3}:{x?:number;z?:number;w:number;d:number;h:number;base?:number;tint?:string;frame?:string;floors?:number}) {
  const y=base+h/2;
  return <group position={[x,0,z]}>
    <Block y={y} w={w} h={h} d={d} c={tint}/>
    {indices(floors+1).map(i=><Block key={i} y={base+i*h/floors} w={w+0.12} h={i===floors?0.21:0.12} d={d+0.12} c={frame}/>)}
    {[-1,1].map(side=><group key={side}>
      {indices(Math.ceil(w)+1).map(i=><Block key={i} x={-w/2+i*w/Math.ceil(w)} y={y} z={side*d/2} w={i===0||i===Math.ceil(w)?0.16:0.065} h={h} d={0.1} c={frame} shadow={false}/>)}
      {indices(Math.ceil(d)+1).map(i=><Block key={i} x={side*w/2} y={y} z={-d/2+i*d/Math.ceil(d)} w={0.11} h={h} d={0.066} c={frame} shadow={false}/>)}
      {indices(floors).flatMap(row=>indices(Math.ceil(w)-1).filter(i=>(row+i)%3!==1).map(i=><Block key={row+':'+i} x={-w/2+(i+0.51)*w/Math.ceil(w)} y={base+(row+0.48)*h/floors} z={side*(d/2+0.018)} w={0.55} h={h/floors*0.65} d={0.047} c={(row+i)%4===0?'#cbb882':'#579ba4'} shadow={false}/>))}
    </group>)}
  </group>;
}

function Rooftop({x=0,y,z=0}:{x?:number;y:number;z?:number}) {
  return <group position={[x,y,z]}><Block y={0.22} w={1.22} h={0.44} d={0.86} c="#7b9292"/>
    {[-0.32,0.32].map(i=><group key={i}><Round x={i} y={0.49} r={0.24} h={0.12} c={dark}/><Round x={i} y={0.57} r={0.105} h={0.06} c="#9bb0aa"/></group>)}
  </group>;
}

function InnovationCenter() {
  const frame='#e9e5d5', teal='#276878', mint='#8de9d8', slate='#234657';
  return <>
    <Round y={0.15} r={5.45} h={0.29} c="#c2b79e" s={64}/>
    <Round y={1.33} r={4.56} h={2.12} c={slate} s={48}/>
    <Round y={4.4} r={4.95} h={4.12} c={teal} s={48}/>
    {/* Recessed lobby and continuous curved glazing */}
    {indices(32).map(i=><group key={i} rotation={[0,i*Math.PI/16,0]}>
      {i>1&&i<31&&<Block y={1.32} z={4.56} w={0.095} h={2.06} d={0.14} c={frame}/>}
      <Block y={4.42} z={4.95} w={0.085} h={4.04} d={0.1} c="#69969c"/>
    </group>)}
    {[2.34,3.72,5.1,6.48].map(y=><Round key={y} y={y} r={5.16} h={0.14} c={frame} s={64}/>)}
    <Round y={6.62} r={5.19} h={0.13} c={mint} s={64}/>
    <Round y={6.73} r={5.06} h={0.13} c={slate} s={64}/>
    {/* Annular garden surrounding the glass atrium */}
    <Round y={6.82} r={4.76} h={0.1} c="#7e9c66" s={48}/>
    <Round y={6.9} r={3.46} h={0.12} c={frame} s={48}/>
    <Round y={7.02} r={2.95} r2={3.13} h={0.23} c={slate} s={48}/>
    <Round y={7.38} r={1.35} r2={2.91} h={0.54} c="#78b8bc" s={32}/>
    <Round y={7.66} r={1.39} h={0.09} c={frame} s={32}/>
    {indices(12).map(i=><group key={i} rotation={[0,i*Math.PI/6,0]}>
      <Block y={7.4} z={2.12} w={0.065} h={0.07} d={1.67} rx={0.33} c={frame}/>
      {i%3!==0&&<Round y={7.02} z={4.1} r={0.32} r2={0.48} h={0.36} c="#517e56" s={8}/>}
    </group>)}
    <Steps z={5.38} w={2.8}/>
    <Door y={1.28} z={4.58} w={1.74} c={mint}/>
    <Block y={2.22} z={4.82} w={3.25} h={0.13} d={1.18} c={slate}/>
    <Block y={2.2} z={5.42} w={3.25} h={0.08} d={0.06} c={mint}/>
    {/* Code emblem above the entrance */}
    <Block y={4.18} z={5.03} w={2.95} h={1.55} d={0.28} c="#1b3c49"/>
    <group position={[0,4.18,5.21]}>
      {[-1,1].map(s=><group key={s}>
        <Block x={s*0.68} y={0.19} w={0.62} h={0.12} d={0.09} c={mint} rz={-s*0.66}/>
        <Block x={s*0.68} y={-0.19} w={0.62} h={0.12} d={0.09} c={mint} rz={s*0.66}/>
      </group>)}
      <Block w={0.11} h={0.96} d={0.08} c={mint} rz={-0.27}/>
    </group>
  </>;
}

function Tech({kind}:{kind:'lab'|'office'}) {
  return <>
    <Block y={0.17} w={kind==='office'?14.2:9.3} h={0.3} d={kind==='office'?10.2:6.7} c={kind==='office'?'#cfc6b2':'#a3a39a'}/>
    {kind==='office'?<>
      {/* === FLAGSHIP INTERNATIONAL CORPORATE HEADQUARTERS SUPERTALL (14.2 x 10.2, soaring to y = 21.6) === */}
      {/* Arrival Forecourt Reflecting Basins & Framed Corner Planters */}
      {[-4.35,4.35].map((fx,fi)=><group key={'of'+fx}>
        <Block x={fx} y={0.34} z={4.35} w={2.9} h={0.14} d={1.15} c="#ece5d4"/>
        <Block x={fx} y={0.42} z={4.35} w={2.55} h={0.05} d={0.85} c="#52b6c4" shadow={false}/>
        <group position={[fx+(fi===0?-1.95:1.95),0.32,4.35]}>
          <Block y={0.1} w={0.95} h={0.2} d={0.95} c="#ece5d4"/>
          <Round y={0.44} r={0.06} h={0.58} c="#6d5440" s={6}/>
          <mesh position={[0,0.88,0]} material={material(fi===0?'#6a9456':'#7ca159')} castShadow><icosahedronGeometry args={[0.38,1]}/></mesh>
        </group>
      </group>)}

      {/* 3-Story Double-Height Glazed Grand Lobby Podium */}
      <Block y={1.82} z={-0.35} w={13.0} h={3.02} d={8.0} c="#3e6773"/>
      <Block y={1.82} z={3.68} w={11.8} h={2.35} d={0.1} c="#5d939e" shadow={false}/>
      <Block y={1.82} z={-4.38} w={11.8} h={2.35} d={0.1} c="#5d939e" shadow={false}/>
      {/* Rhythmic Limestone Podium Colonnade Piers */}
      {[-6.2,-4.15,-2.1,2.1,4.15,6.2].map(px=><group key={'op'+px}>
        <Block x={px} y={1.82} z={3.72} w={0.26} h={3.05} d={0.28} c="#faf5e8"/>
        <Block x={px} y={1.82} z={-4.42} w={0.26} h={3.05} d={0.28} c="#faf5e8"/>
      </group>)}
      <Block y={3.42} z={-0.35} w={13.55} h={0.24} d={8.55} c="#faf5e8"/>
      <Block y={3.58} z={-0.35} w={13.35} h={0.12} d={8.35} c="#33464f"/>

      {/* Grand Cantilevered Corporate Entrance Canopy */}
      <Door z={3.72} y={1.22} w={2.6} c="#223a46"/>
      <Block y={2.86} z={4.32} w={6.6} h={0.26} d={1.6} c="#faf5e8"/>
      <Block y={3.04} z={4.32} w={6.72} h={0.09} d={1.7} c="#33464f"/>
      <Block y={2.7} z={4.25} w={5.6} h={0.06} d={1.1} c="#79a0a4" shadow={false}/>

      {/* Asymmetric Stepped Executive Mid-Rise Shoulders (West: 6 floors, East: 8 floors) */}
      {[[-4.25,6.8,6],[4.25,8.6,8]].map(([sx,sh,fl],si)=><group key={'sh'+si} position={[sx,0,-0.45]}>
        <Curtain w={4.05} d={6.1} h={sh} base={3.62} tint="#3e6773" frame="#ece5d4" floors={fl}/>
        {/* Vertical Limestone Architectural Corner Fins */}
        {[-2.04,2.04].flatMap(fx=>[-3.06,3.06].map(fz=>(
          <Block key={fx+':'+fz} x={fx} z={fz} y={3.62+sh/2} w={0.22} h={sh+0.25} d={0.22} c="#faf5e8"/>
        )))}
        {/* Refined Stone & Cedar Sky-Terrace with Pergola */}
        <Block y={3.68+sh} w={3.85} h={0.12} d={5.85} c="#cfc7b4" shadow={false}/>
        <Block y={3.74+sh} z={0.85} w={3.1} h={0.08} d={2.8} c="#8c6d52" shadow={false}/>
        {[-0.85,0,0.85].map(dz=><Block key={'sp'+dz} y={4.28+sh} z={0.85+dz} w={2.85} h={0.07} d={0.09} c="#33464f"/>)}
        {[-1.25,1.25].flatMap(dx=>[-1.05,1.05].map(dz=><Block key={dx+':'+dz} x={dx} y={3.98+sh} z={0.85+dz} w={0.08} h={0.56} d={0.08} c="#33464f"/>))}
        <Block y={3.82+sh} z={-1.65} w={1.25} h={0.18} d={1.25} c="#ece5d4"/>
        <group position={[0,3.9+sh,-1.65]}>
          <Round y={0.28} r={0.06} h={0.44} c="#6d5440" s={6}/>
          <mesh position={[0,0.64,0]} material={material('#6a9456')} castShadow><icosahedronGeometry args={[0.34,1]}/></mesh>
        </group>
      </group>)}

      {/* === SOARING CENTRAL SUPERTALL CORE WITH GLAZED SKY-LOBBY === */}
      {/* Lower-to-Mid Supertall Shaft (y = 3.62..11.2) */}
      <Curtain x={0} z={-0.45} w={5.6} d={6.0} h={7.55} base={3.62} tint="#355b67" frame="#ece5d4" floors={6}/>
      {/* Double-Height Glazed Executive Sky-Lobby Belt (y = 11.2..12.45) */}
      <Block y={11.82} z={-0.45} w={5.35} h={1.25} d={5.75} c="#79a0a4" shadow={false}/>
      <Block y={11.22} z={-0.45} w={5.88} h={0.2} d={6.28} c="#faf5e8"/>
      <Block y={12.48} z={-0.45} w={5.88} h={0.2} d={6.28} c="#faf5e8"/>
      <Block y={12.6} z={-0.45} w={5.95} h={0.08} d={6.35} c="#33464f"/>
      {/* Upper Tapered Executive Shaft (y = 12.6..17.2) */}
      <Curtain x={0} z={-0.45} w={4.65} d={4.85} h={4.6} base={12.62} tint="#315460" frame="#ece5d4" floors={4}/>
      {/* Full-Height Sculptural Limestone Corner Exo-Fins */}
      {[-2.84,2.84].flatMap(x=>[-3.48,2.58].map(z=><Block key={'cf'+x+':'+z} x={x} z={z} y={8.15} w={0.28} h={9.15} d={0.28} c="#faf5e8"/>))}
      {[-2.36,2.36].flatMap(x=>[-2.9,2.0].map(z=><Block key={'uf'+x+':'+z} x={x} z={z} y={15.1} w={0.24} h={5.1} d={0.24} c="#faf5e8"/>))}

      {/* === ICONIC GLAZED LANTERN CROWN & BRUSHED STEEL SPIRE === */}
      <Block y={17.34} z={-0.45} w={4.92} h={0.22} d={5.12} c="#faf5e8"/>
      {/* Glazed Penthouse Crown framed by soaring tapered limestone fins */}
      <Block y={18.25} z={-0.45} w={3.65} h={1.65} d={3.75} c="#3e6773"/>
      <Block y={18.25} z={-0.45} w={3.74} h={1.15} d={3.84} c="#79a0a4" shadow={false}/>
      {[-1.55,-0.52,0.52,1.55].map(fx=><group key={'cr'+fx}>
        <Block x={fx} y={18.45} z={1.48} w={0.16} h={2.05} d={0.18} c="#faf5e8"/>
        <Block x={fx} y={18.45} z={-2.38} w={0.16} h={2.05} d={0.18} c="#faf5e8"/>
      </group>)}
      <Block y={19.22} z={-0.45} w={3.92} h={0.2} d={4.02} c="#faf5e8"/>
      <Block y={19.36} z={-0.45} w={4.0} h={0.08} d={4.1} c="#33464f"/>
      {/* Tapered Upper Beacon & Brushed Steel Architectural Spire */}
      <Block y={19.72} z={-0.45} w={2.2} h={0.62} d={2.2} c="#33464f"/>
      <Block y={19.72} z={-0.45} w={2.28} h={0.24} d={2.28} c="#79a0a4" shadow={false}/>
      <Round y={20.75} z={-0.45} r={0.06} r2={0.18} h={1.85} c="#7b8f94" s={8}/>
    </>:<>
      {/* Iconic Research Lab with Large Glowing Astronomical Observatory Dome */}
      <Curtain x={-2.44} z={0.32} w={3.85} d={4.9} h={4.1} tint="#357482" frame="#d2dfd9" floors={3}/>
      <Curtain x={1.45} z={-0.95} w={5.2} d={4.05} h={4.95} tint="#436070" frame="#d2dfd9" floors={3}/>
      <Block x={0.18} y={2.95} z={1.05} w={2.3} h={5.35} d={2.88} c={white}/>
      <Block x={0.18} y={3.1} z={2.55} w={1.72} h={4.55} d={0.14} c="#479ba1"/>
      <Block x={0.18} y={3.1} z={2.66} w={0.18} h={4.62} d={0.12} c="#8de9d8"/>
      <Block x={0.18} y={5.72} z={1.05} w={2.65} h={0.24} d={3.12} c="#8de9d8"/>
      {/* Grand White Astronomical Observatory Dome with glowing cyan slit */}
      <Round x={1.95} z={-0.95} y={5.75} r={1.55} h={0.85} c="#dce5e0" s={20}/>
      <mesh position={[1.95,6.15,-0.95]} material={material('#eef4f0')} castShadow>
        <sphereGeometry args={[1.52,20,12,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Block x={1.95} y={6.95} z={-0.18} w={0.36} h={1.15} d={1.45} rx={0.42} c="#8de9d8"/>
      {/* Secondary comms dish on west wing */}
      <Round x={-2.45} z={0.25} y={4.75} r={0.52} r2={0.68} h={0.55} c={dark}/>
      <mesh position={[-2.45,5.35,0.25]} rotation={[-0.48,0,0.65]} material={material('#d1ded8')} castShadow><sphereGeometry args={[0.85,14,8,0,Math.PI*2,0,Math.PI/2]}/></mesh>
      <Round x={-2.45} z={0.25} y={6.25} r={0.05} h={0.65} c={dark}/>
      <Door x={0.16} z={2.56} c="#8de9d8"/>
    </>}
    <Steps z={4.32} w={3.2}/>
  </>;
}

function Library() {
  return <>
    <Block y={0.24} w={7.3} h={0.44} d={5.1} c={stone}/>
    <Block y={1.95} w={6.9} h={3.1} d={4.55} c="#c47f5a"/>
    <Block y={3.58} w={7.2} h={0.18} d={4.82} c={trim}/>
    <group rotation={[0,Math.PI/2,0]}><Gable y={3.68} w={4.82} d={7.16} h={1.38} c="#56686a" ends="#c47f5a"/></group>
    {/* Iconic Illuminated Glass Reading Rotunda Dome crowning the Library */}
    <Round y={4.95} z={-0.15} r={1.42} h={0.75} c="#efe6cf" s={18}/>
    <mesh position={[0,5.32,-0.15]} scale={[1,0.75,1]} material={material('#f7cf88')} castShadow>
      <sphereGeometry args={[1.34,18,10,0,Math.PI*2,0,Math.PI/2]}/>
    </mesh>
    <Round y={6.42} z={-0.15} r={0.16} r2={0.42} h={0.34} c="#d9b057" s={12}/>
    <Block y={2.4} z={2.02} w={3.28} h={3.62} d={1.68} c="#d69c72"/>
    <Gable y={4.24} z={2.08} w={3.5} d={1.98} h={0.86} c="#56686a" ends={trim}/>
    <Window x={0} z={2.92} y={3.18} w={2.35} h={1.45} c="#f7cf88"/>
    <Door z={2.96} y={1.2} w={1.82} c="#764a36"/>
    {[-2.58,2.58].map(x=><Window key={x} x={x} z={2.3} y={1.95} w={1.08} h={2.05} c="#f7cf88"/>)}
    {[-3.46,3.46].map(x=><SideWindows key={x} x={x} h={2} d={4}/>)}
    <Steps z={4.06} w={3.4}/>
  </>;
}

function Workshop() {
  // Active Skills Workshop Under Construction — symbolizing continuous learning & building new skills
  // Footprint: ~10.0w x 8.2d, facing South (+Z)
  const slab='#b9b3a4', concrete='#8e928f', steel='#42545e', primer='#c75b39', craneYellow='#e8b339';
  const scaffold='#7c8a90', plank='#c99d66', cone='#e06535', hazardDark='#2b3236';
  return <>
    {/* Construction Site Concrete Slab & Perimeter Staging Yard */}
    <Block y={0.16} w={10.0} h={0.32} d={8.2} c={slab}/>
    {/* Front Caution Hazard Barriers (Yellow/Black Stripes) & Safety Cones */}
    {[-3.6,3.4].map(bx=><group key={'bar'+bx} position={[bx,0,3.72]}>
      <Block y={0.56} w={1.9} h={0.34} d={0.14} c={craneYellow}/>
      {[-0.6,0,0.6].map(sx=><Block key={sx} x={sx} y={0.56} z={0.08} w={0.22} h={0.34} d={0.04} c={hazardDark} shadow={false}/>)}
      {[-0.75,0.75].map(lx=><Block key={lx} x={lx} y={0.36} w={0.12} h={0.44} d={0.24} c={hazardDark}/>)}
    </group>)}
    {[-2.2,-1.1,1.1,2.2].map(cx=><group key={'cone'+cx} position={[cx,0,3.72]}>
      <Block y={0.35} w={0.26} h={0.06} d={0.26} c={hazardDark}/>
      <Round y={0.54} r={0.04} r2={0.11} h={0.34} c={cone} s={8}/>
    </group>)}

    {/* === COMPLETED GROUND-FLOOR WORKSHOP CORE === */}
    <Block x={-0.65} y={1.55} z={-0.55} w={6.9} h={2.5} d={5.1} c={concrete}/>
    <Block x={-0.65} y={2.86} z={-0.55} w={7.15} h={0.24} d={5.35} c="#a8a498"/>
    {/* Two Industrial Workshop Bays (Left glowing active open bay, Right half-closed shutter) */}
    {[-2.2,0.55].map((x,idx)=><group key={'bay'+x} position={[x,0,2.04]}>
      <Block y={1.36} w={2.25} h={2.05} d={0.18} c={dark}/>
      {idx===0 ? <>
        <Block y={1.15} z={0.06} w={1.95} h={1.55} d={0.08} c="#f7cf88" shadow={false}/>
        <Block y={2.05} z={0.1} w={2.0} h={0.42} d={0.08} c="#6d7c80"/>
      </> : indices(6).map(i=><Block key={i} y={0.54+i*0.26} z={0.11} w={2.0} h={0.19} d={0.07} c={i===4?'#f7cf88':'#6d7c80'}/>)}
      <Block y={2.56} z={0.15} w={1.35} h={0.14} d={0.14} c="#f7cf88"/>
    </group>)}
    {/* Side & Rear Ground-Floor Workshop Windows */}
    {[-2.2,-0.65,0.9].map(rx=><Window key={'rw'+rx} x={rx} y={1.55} z={-3.12} w={0.92} h={1.08} c="#f7cf88"/>)}
    <Door x={2.28} z={2.04} y={1.18} w={0.95} c="#456b7d"/>
    {/* Workshop Golden Gear Emblem over Ground-Floor Entry */}
    <Round x={-0.82} z={2.06} y={2.58} r={0.34} h={0.1} c={craneYellow} rx={Math.PI/2} s={10}/>
    <Round x={-0.82} z={2.12} y={2.58} r={0.15} h={0.1} c={steel} rx={Math.PI/2} s={8}/>

    {/* === UPPER FLOORS UNDER CONSTRUCTION (Exposed Steel Frame + Partial Walls + Scaffolding) === */}
    {/* Partial concrete core wall on rear-west */}
    <Block x={-2.25} y={4.02} z={-1.85} w={3.4} h={2.15} d={2.3} c="#9e9b90"/>
    {/* Half-installed teal glass curtain wall panels on Level 2 */}
    <Block x={-2.25} y={4.02} z={-0.66} w={2.8} h={1.75} d={0.1} c="#477883"/>
    <Block x={0.45} y={4.02} z={-2.95} w={2.6} h={1.75} d={0.1} c="#477883"/>
    {/* Structural Primer-Orange & Steel Columns (Level 2 & Level 3 framing) */}
    {[-3.9,-1.7,0.5,2.6].flatMap(cx=>[-2.95,-0.55,1.85].map(cz=><Block key={cx+':'+cz} x={cx} y={4.35} z={cz} w={0.2} h={2.8} d={0.2} c={primer}/>))}
    {/* Horizontal Steel Girders at Level 3 Deck */}
    {[-2.95,-0.55,1.85].map(gz=><Block key={'gx'+gz} x={-0.65} y={5.18} z={gz} w={6.75} h={0.18} d={0.2} c={steel}/>)}
    {[-3.9,-1.7,0.5,2.6].map(gx=><Block key={'gz'+gx} x={gx} y={5.18} z={-0.55} w={0.2} h={0.18} d={5.0} c={steel}/>)}
    {/* Partial Floor-3 Concrete Pour Slab */}
    <Block x={-2.1} y={5.32} z={-1.65} w={3.65} h={0.16} d={2.65} c="#b3aea2"/>
    {/* Exposed Rebar / Rising Top Columns */}
    {[-3.9,-1.7,0.5,2.6].map(rx=><Block key={'top'+rx} x={rx} y={5.95} z={-2.95} w={0.16} h={1.2} d={0.16} c={primer}/>)}

    {/* Exterior Scaffolding & Wooden Work Planks along Front Facade */}
    {[-3.9,-2.2,-0.5,1.2,2.6].map(sx=><Block key={'sp'+sx} x={sx} y={3.15} z={2.38} w={0.075} h={4.8} d={0.075} c={scaffold}/>)}
    {[3.15,4.55].map(sy=><group key={'pl'+sy}>
      <Block x={-0.65} y={sy} z={2.22} w={6.7} h={0.09} d={0.44} c={plank}/>
      <Block x={-0.65} y={sy+0.48} z={2.42} w={6.7} h={0.06} d={0.06} c={scaffold}/>
    </group>)}
    {/* Portable Construction Work-Floodlights (Glow brightly in Night Mode) */}
    {[-2.2,1.2].map(lx=><group key={'fl'+lx} position={[lx,5.25,2.38]}>
      <Block y={0.18} w={0.48} h={0.28} d={0.16} c={hazardDark}/>
      <Block y={0.18} z={0.09} w={0.38} h={0.2} d={0.05} c="#f7cf88" shadow={false}/>
    </group>)}

    {/* === TOWERING YELLOW CONSTRUCTION CRANE === */}
    <group position={[3.65,0,-1.55]}>
      {/* Concrete Crane Base Pedestal */}
      <Block y={0.52} w={1.35} h={0.55} d={1.35} c="#8d897e"/>
      {/* Lattice Mast (4 vertical yellow corner posts + cross braces) */}
      {[-0.24,0.24].flatMap(mx=>[-0.24,0.24].map(mz=><Block key={mx+':'+mz} x={mx} y={4.4} z={mz} w={0.09} h={7.6} d={0.09} c={craneYellow}/>))}
      {[1.5,2.7,3.9,5.1,6.3,7.5].map(my=><Block key={'mb'+my} y={my} w={0.56} h={0.08} d={0.56} c={craneYellow}/>)}
      {/* Operator Cab with Glowing Window */}
      <Block x={-0.38} y={7.65} z={0.35} w={0.68} h={0.78} d={0.78} c={craneYellow}/>
      <Block x={-0.65} y={7.7} z={0.35} w={0.18} h={0.46} d={0.58} c="#f7cf88" shadow={false}/>
      {/* Crane Apex Peak */}
      <Round y={8.65} r={0.08} r2={0.34} h={0.95} c={craneYellow} s={4}/>
      {/* Horizontal Jib Boom reaching West over the building + Counterweight Tail */}
      <Block x={-2.2} y={8.22} w={7.6} h={0.32} d={0.36} c={craneYellow}/>
      <Block x={1.2} y={8.18} w={1.15} h={0.48} d={0.54} c="#7d7a72"/>
      {/* Hoist Trolley, Steel Cable & Suspended Steel I-Beam */}
      <Block x={-3.6} y={8.02} w={0.42} h={0.18} d={0.42} c={hazardDark}/>
      <Block x={-3.6} y={6.95} w={0.045} h={2.05} d={0.045} c={hazardDark}/>
      <Block x={-3.6} y={5.92} w={2.15} h={0.22} d={0.24} c={primer} ry={0.18}/>
    </group>

    {/* Staging Yard Materials: Stacked Timber & Steel Beams + Site Utility Cart */}
    <group position={[-3.65,0,2.75]}>
      <Block y={0.42} w={1.45} h={0.22} d={0.72} c={plank}/>
      <Block y={0.66} w={1.35} h={0.2} d={0.62} c="#b88852"/>
    </group>
    <group position={[3.65,0,1.65]}>
      <Block y={0.44} w={1.15} h={0.22} d={1.65} c={primer}/>
      <Block y={0.66} w={0.95} h={0.18} d={1.55} c={steel}/>
    </group>
  </>;
}

function Post() {
  // Grand Neoclassical Central Post Office (inspired by Manila Central Post Office)
  // Footprint: ~11.0w x 8.8d, facing South (+Z)
  const limestone='#eee6d4', ivory='#faf4e6', plinth='#cfc5b2', slateRoof='#3e5466', roofDark='#2c3e4d';
  const crimson='#b84a40', postalBlue='#3b6e94', gold='#d9b057';
  return <>
    {/* Grand Limestone Terrace Plinth */}
    <Block y={0.21} w={11.0} h={0.42} d={8.6} c={plinth}/>
    <Block y={0.45} w={10.5} h={0.14} d={6.8} c={ivory}/>

    {/* Main Symmetrical Two-Story Neoclassical Postal Hall */}
    <Block y={2.55} z={-0.65} w={10.1} h={4.1} d={5.3} c={limestone}/>
    {/* Horizontal Stringcourses & Rooftop Cornice Parapet */}
    <Block y={2.45} z={-0.65} w={10.4} h={0.18} d={5.55} c={ivory}/>
    <Block y={4.65} z={-0.65} w={10.55} h={0.24} d={5.7} c={ivory}/>
    <Block y={4.9} z={-0.65} w={10.2} h={0.28} d={5.35} c={limestone}/>

    {/* Corner Classical Pilasters */}
    {[-4.85,4.85].flatMap(px=>[-3.2,1.9].map(pz=><Block key={px+':'+pz} x={px} y={2.55} z={pz} w={0.42} h={4.1} d={0.42} c={ivory}/>))}

    {/* Signature 6-Column Ionic Portico & Grand Ceremonial Steps */}
    <Block y={0.58} z={2.65} w={7.6} h={0.34} d={1.95} c={ivory}/>
    <Steps z={4.12} w={5.6} y={0.14}/>
    {/* Cheek Walls with Glowing Globe Lamp Pedestals */}
    {[-3.1,3.1].map(sx=><group key={'cw'+sx} position={[sx,0,3.65]}>
      <Block y={0.62} w={0.56} h={0.86} d={1.15} c={ivory}/>
      <Round y={1.2} r={0.2} h={0.28} c="#f7cf88" s={10}/>
    </group>)}
    {[-3.0,-1.8,-0.6,0.6,1.8,3.0].map(cx=><group key={'col'+cx} position={[cx,0,2.85]}>
      <Block y={0.88} w={0.42} h={0.26} d={0.42} c={ivory}/>
      <Round y={2.48} r={0.15} r2={0.18} h={3.05} c={ivory} s={12}/>
      <Block y={4.06} w={0.44} h={0.2} d={0.44} c={ivory}/>
    </group>)}
    {/* Portico Entablature, Triangular Pediment & Golden Envelope Crest */}
    <Block y={4.34} z={2.55} w={7.55} h={0.38} d={1.55} c={ivory}/>
    <Gable y={4.52} z={2.55} w={7.7} d={1.65} h={1.25} c={slateRoof} ends={limestone}/>
    <Block y={5.04} z={3.38} w={1.55} h={0.76} d={0.14} c={crimson}/>
    <Block y={5.04} z={3.46} w={1.15} h={0.52} d={0.07} c="#f7cf88"/>
    {[-1,1].map(s=><Block key={'env'+s} x={s*0.26} y={5.09} z={3.51} w={0.58} h={0.055} d={0.04} c={crimson} rz={s*0.46}/>)}

    {/* Grand Crimson Postal Entrance & Glowing Arched Lobby Windows */}
    <Door x={0} z={2.02} y={1.55} w={1.85} c={crimson}/>
    {[-1.9,1.9].map(wx=><Window key={'fl'+wx} x={wx} y={1.55} z={2.02} w={0.82} h={1.32} c="#f7cf88"/>)}
    {[-2.2,0,2.2].map(wx=><Window key={'fu'+wx} x={wx} y={3.48} z={2.02} w={0.88} h={1.35} c="#f7cf88"/>)}
    {/* Flanking Wing Windows (Front & Rear) */}
    {[-4.1,4.1].map(wx=><group key={'wf'+wx}>
      <Window x={wx} y={1.55} z={2.02} w={0.76} h={1.25} c={warm}/>
      <Window x={wx} y={3.48} z={2.02} w={0.76} h={1.32} c="#f7cf88"/>
      <Block x={wx} y={2.58} z={2.18} w={0.98} h={0.28} d={0.22} c={ivory}/>
    </group>)}
    {[-3.8,-1.9,0,1.9,3.8].map(rx=><group key={'rf'+rx}>
      <Window x={rx} y={1.55} z={-3.32} w={0.78} h={1.22} c={warm}/>
      <Window x={rx} y={3.48} z={-3.32} w={0.82} h={1.32} c="#f7cf88"/>
    </group>)}
    {/* Side Facade Windows */}
    {[-1,1].map(side=><group key={'sw'+side} position={[side*5.06,0,-0.65]} rotation={[0,side*Math.PI/2,0]}>
      {[-1.5,0,1.5].map((sz,i)=><group key={i}>
        <Window x={sz} y={1.55} z={0} w={0.75} h={1.2} c={warm}/>
        <Window x={sz} y={3.48} z={0} w={0.75} h={1.3} c="#f7cf88"/>
      </group>)}
    </group>)}

    {/* Royal Slate-Blue Hipped Roof, Raised Attic & Illuminated Postal Clock Cupola */}
    <Block y={5.18} z={-0.65} w={10.45} h={0.28} d={5.65} c={roofDark}/>
    <Block y={5.62} z={-0.65} w={9.2} h={0.65} d={4.5} c={slateRoof}/>
    <Block y={6.02} z={-0.65} w={6.6} h={0.42} d={3.2} c={limestone}/>
    <Block y={6.26} z={-0.65} w={6.85} h={0.14} d={3.45} c={ivory}/>
    {/* Central Glowing Clock Lantern & Copper-Gold Dome */}
    <Block y={6.68} z={-0.65} w={1.95} h={0.72} d={1.95} c={ivory}/>
    <Block y={6.68} z={-0.65} w={2.02} h={0.44} d={2.02} c="#f7cf88"/>
    <Round y={7.12} z={-0.65} r={1.15} h={0.16} c={ivory} s={12}/>
    <mesh position={[0,7.2,-0.65]} scale={[1,0.75,1]} material={material(gold)} castShadow>
      <sphereGeometry args={[1.05,14,10,0,Math.PI*2,0,Math.PI/2]}/>
    </mesh>
    <Round y={8.05} z={-0.65} r={0.07} h={0.55} c="#f0cc75" s={8}/>

    {/* Iconic Blue Postal Drop-Boxes & Dual Red-White Mail Delivery Vans */}
    {[-4.35,4.35].map(bx=><group key={'box'+bx} position={[bx,0,2.55]}>
      <Block y={0.86} w={0.52} h={0.88} d={0.52} c={postalBlue}/>
      <Block y={1.08} z={0.28} w={0.32} h={0.07} d={0.04} c={dark}/>
    </group>)}
    {[-4.65,4.65].map((vx,i)=><group key={'van'+i} position={[vx,0.42,3.45]} rotation={[0,i?Math.PI/2:-Math.PI/2,0]}>
      <Block y={0.32} w={0.82} h={0.62} d={1.48} c="#f4f0e4"/>
      <Block y={0.32} w={0.85} h={0.14} d={1.42} c={crimson}/>
      <Block y={0.44} z={0.42} w={0.76} h={0.28} d={0.46} c="#3e6a7a"/>
    </group>)}
  </>;
}

function University() {
  // World-Class Flagship International University Campus (29.4w x 17.0d footprint, facing South +Z)
  // Blends monumental neoclassical limestone & Great Dome rotunda with contemporary glass research wings,
  // elevated skybridges, rooftop sky-gardens, and a formal reflecting-pool quadrangle.
  const limestone='#ece5d4', stone='#dfd6c3', trimLight='#faf5e8', brick='#c28d6e';
  const slateRoof='#435c67', slateDark='#33464f', domeTeal='#527c84', glassWall='#477783';
  const warmGlow='#f7cf88', cedar='#8c6d52', gold='#e0b960', lawn='#7c9d5e', hedge='#527841';
  const water='#52b6c4', academicBlue='#2f588a';

  return <group scale={[1.13,1.04,1.14]}>
    {/* === MONUMENTAL CAMPUS LIMESTONE PLINTH & FORMAL QUADRANGLE === */}
    <Block y={0.14} w={29.4} h={0.26} d={17.0} c="#d5ccb8"/>
    {/* Manicured emerald central quadrangle lawn */}
    <Block y={0.29} z={2.05} w={17.0} h={0.08} d={11.8} c={lawn} shadow={false}/>
    {/* Geometric sandstone walkways: central ceremonial axis, cross promenade & perimeter terrace */}
    <Block y={0.34} z={2.55} w={3.6} h={0.06} d={11.4} c="#e6dcc4" shadow={false}/>
    <Block y={0.34} z={2.0} w={17.0} h={0.06} d={1.85} c="#e6dcc4" shadow={false}/>
    <Round y={0.35} z={2.0} r={2.85} h={0.07} c="#ece3ce" s={28}/>

    {/* Central Reflecting Pool & Tiered Academic Fountain Monument */}
    <Block y={0.42} z={2.0} w={2.5} h={0.16} d={5.6} c={limestone}/>
    <Block y={0.51} z={2.0} w={2.12} h={0.05} d={5.22} c={water} shadow={false}/>
    <Round y={0.48} z={2.0} r={1.58} h={0.24} c={limestone} s={24}/>
    <Round y={0.61} z={2.0} r={1.3} h={0.08} c={water} s={24}/>
    <Round y={0.92} z={2.0} r={0.52} r2={0.62} h={0.54} c={trimLight} s={16}/>
    <Round y={1.36} z={2.0} r={0.24} r2={0.38} h={0.48} c={limestone} s={14}/>
    <Round y={1.74} z={2.0} r={0.22} h={0.26} c={gold} s={12}/>

    {/* Sculpted low quad hedges, ornamental trees & stone benches */}
    {[-1,1].map(side=><group key={'qh'+side}>
      <Block x={side*5.2} y={0.48} z={5.4} w={4.4} h={0.32} d={0.38} c={hedge}/>
      <Block x={side*5.2} y={0.48} z={-0.65} w={4.4} h={0.32} d={0.38} c={hedge}/>
      {/* Quad benches along the reflecting pool */}
      <Block x={side*3.25} y={0.52} z={2.0} w={0.34} h={0.24} d={1.35} c={cedar}/>
      {[-1.15,4.95].map((qz,qi)=><group key={qz} position={[side*5.6,0.3,qz]}>
        <Round y={0.55} r={0.09} h={0.95} c="#6d5440" s={6}/>
        <mesh position={[0,1.25,0]} material={material(qi===0?'#679153':'#d894a4')} castShadow>
          <icosahedronGeometry args={[0.64,1]}/>
        </mesh>
      </group>)}
    </group>)}

    {/* === SOUTH CEREMONIAL CAMPUS GATE, BALUSTRADE & UNIVERSITY FLAGPOLES === */}
    {[-1,1].map(side=><group key={'sg'+side}>
      {/* Monumental Entrance Gate Piers with Golden Lanterns */}
      <Block x={side*3.65} y={1.08} z={8.12} w={0.78} h={1.85} d={0.78} c={limestone}/>
      <Block x={side*3.65} y={2.06} z={8.12} w={0.92} h={0.14} d={0.92} c={trimLight}/>
      <Round x={side*3.65} y={2.32} z={8.12} r={0.22} h={0.3} c={warmGlow} s={10}/>
      <Round x={side*3.65} y={2.52} z={8.12} r={0.1} r2={0.24} h={0.16} c={gold} s={10}/>
      {/* Low classical limestone balustrade & lamp piers */}
      <Block x={side*6.15} y={0.56} z={8.15} w={4.2} h={0.56} d={0.28} c={limestone}/>
      <Block x={side*6.15} y={0.86} z={8.15} w={4.3} h={0.08} d={0.34} c={trimLight}/>
      {/* Ceremonial University Flagpoles (Academic Blue & Gold) */}
      <group position={[side*4.85,0.28,7.45]}>
        <Round y={2.25} r={0.05} h={4.5} c={trimLight} s={8}/>
        <Round y={4.56} r={0.1} h={0.12} c={gold} s={8}/>
        <Block x={0.44} y={3.95} w={0.84} h={0.44} d={0.05} c={academicBlue}/>
        <Block x={0.44} y={3.95} w={0.26} h={0.22} d={0.07} c={gold}/>
      </group>
    </group>)}

    {/* === MAIN NORTH ACADEMIC HALL: CENTRAL GREAT DOME ROTUNDA === */}
    <group position={[0,0,-4.95]}>
      {/* Ground-floor rusticated stone base & upper honed limestone piano nobile */}
      <Block y={1.38} w={11.4} h={2.25} d={6.2} c={stone}/>
      <Block y={4.28} w={11.1} h={3.55} d={5.95} c={limestone}/>
      {/* Classical horizontal cornices & parapet */}
      <Block y={2.54} w={11.85} h={0.2} d={6.55} c={trimLight}/>
      <Block y={6.12} w={12.0} h={0.26} d={6.65} c={trimLight}/>
      <Block y={6.42} w={11.5} h={0.34} d={6.2} c={limestone}/>
      {/* Stepped slate mansard base around the rotunda */}
      <Block y={6.72} w={11.2} h={0.34} d={5.9} c={slateRoof}/>
      {/* Classical corner pilasters */}
      {[-5.35,-3.65,3.65,5.35].flatMap(px=>[-2.92,2.92].map(pz=>(
        <Block key={px+':'+pz} x={px} y={3.85} z={pz} w={0.34} h={4.75} d={0.34} c={trimLight}/>
      )))}
      {/* Flanking tall glowing hall windows (South & North facades) */}
      {[-4.5,4.5].map(wx=><group key={'rw'+wx}>
        <Window x={wx} y={1.42} z={3.06} w={0.95} h={1.25} c={warmGlow}/>
        <Window x={wx} y={4.28} z={2.98} w={1.05} h={2.15} c={warmGlow}/>
        <Window x={wx} y={1.42} z={-3.06} w={0.95} h={1.25} c={warmGlow}/>
        <Window x={wx} y={4.28} z={-2.98} w={1.05} h={2.15} c={warmGlow}/>
      </group>)}
      {/* Rear (North) central tall illuminated atrium windows */}
      {[-1.8,0,1.8].map(rx=><group key={'rn'+rx}>
        <Window x={rx} y={1.42} z={-3.06} w={0.92} h={1.25} c={warmGlow}/>
        <Window x={rx} y={4.28} z={-2.98} w={1.02} h={2.1} c={warmGlow}/>
      </group>)}

      {/* Grand Hexastyle (6-Column) Classical Portico facing the Quadrangle */}
      <Block y={0.48} z={3.95} w={7.6} h={0.54} d={2.15} c={stone}/>
      <Steps z={5.05} w={5.6} y={0.22}/>
      {[-3.2,-1.92,-0.64,0.64,1.92,3.2].map(cx=><group key={'col'+cx} position={[cx,0,4.72]}>
        <Block y={0.86} w={0.44} h={0.24} d={0.44} c={trimLight}/>
        <Round y={3.18} r={0.17} r2={0.21} h={4.4} c={trimLight} s={12}/>
        <Block y={5.46} w={0.46} h={0.2} d={0.46} c={trimLight}/>
      </group>)}
      {/* Monumental recessed glass-and-bronze entrance & upper glowing balcony windows */}
      <Block y={2.85} z={3.02} w={5.4} h={4.4} d={0.14} c={glassWall} shadow={false}/>
      <Door z={3.08} y={1.52} w={2.35} c="#3e3128"/>
      {[-1.95,0,1.95].map(px=><Window key={'pw'+px} x={px} y={4.15} z={3.06} w={0.96} h={1.75} c={warmGlow}/>)}
      {/* Classical Entablature, Triangular Pediment & Golden University Seal */}
      <Block y={5.74} z={3.92} w={7.85} h={0.42} d={2.35} c={trimLight}/>
      <Gable y={5.95} z={3.92} w={7.95} d={2.45} h={1.38} c={slateRoof} ends={limestone}/>
      <Round y={6.52} z={5.14} r={0.44} h={0.1} c={gold} s={16} rx={Math.PI/2}/>
      <Round y={6.52} z={5.2} r={0.26} h={0.08} c={academicBlue} s={12} rx={Math.PI/2}/>

      {/* === ICONIC GREAT ACADEMIC DOME & ILLUMINATED CLERESTORY DRUM === */}
      {/* Base octagonal plinth */}
      <Round y={7.15} r={3.25} h={0.62} c={limestone} s={16}/>
      <Round y={7.5} r={3.42} h={0.16} c={trimLight} s={16}/>
      {/* Colonnaded Clerestory Drum with Warm Glowing Windows */}
      <Round y={8.28} r={2.82} h={1.42} c={warmGlow} s={24}/>
      <Round y={8.28} r={2.76} h={1.48} c={limestone} s={24}/>
      {indices(12).map(i=>{
        const a=i*Math.PI/6;
        return <group key={'dr'+i}>
          <Round x={Math.cos(a)*2.92} y={8.28} z={Math.sin(a)*2.92} r={0.13} h={1.42} c={trimLight} s={8}/>
          <Block x={Math.cos(a+Math.PI/12)*2.84} y={8.28} z={Math.sin(a+Math.PI/12)*2.84} w={0.56} h={0.96} d={0.12} ry={-(a+Math.PI/12)+Math.PI/2} c={warmGlow} shadow={false}/>
        </group>;
      })}
      {/* Upper Drum Cornice */}
      <Round y={9.06} r={3.12} h={0.2} c={trimLight} s={24}/>
      <Round y={9.24} r={2.94} h={0.18} c={slateDark} s={24}/>
      {/* Grand Patina Slate-Teal Great Dome */}
      <mesh position={[0,9.3,0]} scale={[1,0.78,1]} material={material(domeTeal)} castShadow>
        <sphereGeometry args={[2.82,24,14,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      {/* Dome Cupola Lantern & Golden Finial Spire */}
      <Round y={11.55} r={0.78} h={0.62} c={trimLight} s={12}/>
      <Round y={11.55} r={0.68} h={0.44} c={warmGlow} s={12}/>
      <Round y={11.92} r={0.86} h={0.14} c={trimLight} s={12}/>
      <mesh position={[0,11.98,0]} scale={[1,0.85,1]} material={material(domeTeal)} castShadow>
        <sphereGeometry args={[0.72,14,8,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={12.95} r={0.06} r2={0.12} h={0.92} c={gold} s={8}/>
      <Round y={13.45} r={0.16} h={0.16} c="#f0cc75" s={10}/>
    </group>

    {/* === CONNECTING NORTH ACADEMIC GALLERIES (East & West of Rotunda) === */}
    {[-1,1].map(side=><group key={'ng'+side} position={[side*8.6,0,-5.15]}>
      <Block y={1.32} w={6.2} h={2.12} d={5.1} c={stone}/>
      <Block y={3.82} w={6.05} h={2.92} d={4.95} c={limestone}/>
      {/* Subtle recessed warm heritage brick spandrels */}
      <Block y={3.82} z={2.48} w={5.2} h={2.25} d={0.08} c={brick} shadow={false}/>
      <Block y={3.82} z={-2.48} w={5.2} h={2.25} d={0.08} c={brick} shadow={false}/>
      {/* Horizontal limestone belt & roof cornices */}
      <Block y={2.42} w={6.45} h={0.18} d={5.35} c={trimLight}/>
      <Block y={5.34} w={6.55} h={0.22} d={5.45} c={trimLight}/>
      {/* Stepped architectural slate hipped roof with glowing linear skylight */}
      <Block y={5.64} w={6.65} h={0.26} d={5.55} c={slateDark}/>
      <Block y={6.06} w={5.55} h={0.62} d={4.35} c={slateRoof}/>
      <Block y={6.48} w={4.1} h={0.24} d={1.65} c={warmGlow} shadow={false}/>
      <Block y={6.62} w={4.25} h={0.08} d={1.78} c={slateDark}/>
      {/* Rhythmic lecture hall windows (South & North) */}
      {[-1.75,0,1.75].map(gx=><group key={gx}>
        <Window x={gx} y={1.36} z={2.56} w={0.82} h={1.12} c={warmGlow}/>
        <Window x={gx} y={3.82} z={2.54} w={0.88} h={1.72} c={warmGlow}/>
        <Window x={gx} y={1.36} z={-2.56} w={0.82} h={1.12} c={warmGlow}/>
        <Window x={gx} y={3.82} z={-2.54} w={0.88} h={1.72} c={warmGlow}/>
      </group>)}
    </group>)}

    {/* === ELEVATED GLASS SKYBRIDGES (Linking Main Hall to Research & Commons Wings) === */}
    {[-1,1].map(side=><group key={'sb'+side} position={[side*8.75,0,-1.45]}>
      <Block y={3.35} w={2.4} h={1.48} d={2.2} c={glassWall}/>
      <Block y={3.35} z={1.12} w={1.95} h={0.95} d={0.06} c={warmGlow} shadow={false}/>
      <Block y={2.58} w={2.55} h={0.18} d={2.42} c={trimLight}/>
      <Block y={4.16} w={2.55} h={0.18} d={2.42} c={trimLight}/>
      <Block y={4.32} w={2.35} h={0.1} d={2.15} c={slateRoof}/>
      {/* Sleek supporting limestone piers */}
      {[-0.75,0.75].map(pz=><Round key={pz} z={pz} y={1.42} r={0.16} h={2.25} c={limestone} s={10}/>)}
    </group>)}

    {/* === WEST & EAST FLAGSHIP ACADEMIC WINGS (Science/Engineering & Global Commons) === */}
    {[-1,1].map(side=><group key={'wing'+side} position={[side*11.6,0,1.6]}>
      {/* 3-Story Stepped Limestone & Sea-Glass Academic Volume */}
      <Block y={1.42} w={5.8} h={2.3} d={12.4} c={stone}/>
      <Block y={3.72} w={5.65} h={2.35} d={12.2} c={limestone}/>
      {/* Cantilevered Limestone Floor Slabs & Roof Parapet */}
      <Block y={2.56} w={6.25} h={0.2} d={12.85} c={trimLight}/>
      <Block y={4.98} w={6.35} h={0.22} d={12.95} c={trimLight}/>
      <Block y={5.24} w={6.1} h={0.28} d={12.6} c={slateDark}/>

      {/* Full-length Glazed Curtain Walls & Vertical Slate Architectural Fins (Inner Quad & Outer Faces) */}
      <Block x={-side*2.86} y={1.42} w={0.12} h={1.75} d={11.0} c={glassWall} shadow={false}/>
      <Block x={-side*2.86} y={3.72} w={0.12} h={1.85} d={11.0} c={glassWall} shadow={false}/>
      <Block x={side*2.86} y={1.42} w={0.12} h={1.75} d={11.0} c={glassWall} shadow={false}/>
      <Block x={side*2.86} y={3.72} w={0.12} h={1.85} d={11.0} c={glassWall} shadow={false}/>

      {[-4.2,-2.1,0,2.1,4.2].map((wz,wi)=><group key={wz}>
        {/* Illuminated studio bays on both inner and outer facades */}
        <Block x={-side*2.94} y={1.42} z={wz} w={0.07} h={1.38} d={1.42} c={wi%2===0?warmGlow:'#5d939e'} shadow={false}/>
        <Block x={-side*2.94} y={3.72} z={wz} w={0.07} h={1.48} d={1.42} c={wi%2===1?warmGlow:'#5d939e'} shadow={false}/>
        <Block x={side*2.94} y={1.42} z={wz} w={0.07} h={1.38} d={1.42} c={wi%2===1?warmGlow:'#5d939e'} shadow={false}/>
        <Block x={side*2.94} y={3.72} z={wz} w={0.07} h={1.48} d={1.42} c={wi%2===0?warmGlow:'#5d939e'} shadow={false}/>
        {/* Vertical dark-slate brise-soleil architectural fins */}
        <Block x={-side*2.98} y={2.58} z={wz-1.05} w={0.22} h={4.65} d={0.14} c={slateDark}/>
        <Block x={side*2.98} y={2.58} z={wz-1.05} w={0.22} h={4.65} d={0.14} c={slateDark}/>
      </group>)}

      {/* South Ceremonial Wing Entrance Facade (facing Scholar Ave & Dormitories) */}
      <Block y={2.56} z={6.18} w={4.4} h={4.35} d={0.16} c={glassWall} shadow={false}/>
      <Block y={3.78} z={6.26} w={3.65} h={1.65} d={0.08} c={warmGlow} shadow={false}/>
      <Door z={6.24} y={1.35} w={1.65} c="#3e3128"/>
      {/* Cantilevered Limestone Entry Canopy */}
      <Block y={2.48} z={6.72} w={4.8} h={0.2} d={1.15} c={trimLight}/>
      <Block y={2.6} z={6.72} w={4.9} h={0.08} d={1.22} c={slateDark}/>
      {[-2.1,2.1].map(cx=><Round key={'wc'+cx} x={cx} y={1.32} z={7.1} r={0.12} h={2.2} c={trimLight} s={8}/>)}

      {/* Lush Rooftop Sky-Garden Deck on both wings */}
      <Block y={5.42} w={5.45} h={0.1} d={11.8} c={lawn} shadow={false}/>
      <Block y={5.46} z={3.85} w={4.4} h={0.08} d={3.2} c={cedar} shadow={false}/>
      {[-1.4,1.4].map((tx,ti)=><group key={'wt'+tx} position={[tx,5.48,4.15]}>
        <Round y={0.38} r={0.07} h={0.62} c="#6d5440" s={6}/>
        <mesh position={[0,0.88,0]} material={material(ti===0?'#6e9454':'#89a868')} castShadow>
          <icosahedronGeometry args={[0.42,1]}/>
        </mesh>
      </group>)}

      {/* Distinctive 4th-Floor Crown Pavilions */}
      {side<0 ? (
        /* West Wing: School of Science & Engineering — Glazed Innovation Pavilion & Research Dome */
        <group position={[0,5.42,-1.15]}>
          <Block y={0.92} w={4.55} h={1.75} d={6.8} c={glassWall}/>
          <Block y={0.92} z={3.44} w={3.6} h={1.25} d={0.06} c={warmGlow} shadow={false}/>
          <Block x={2.3} y={0.92} w={0.06} h={1.25} d={5.6} c={warmGlow} shadow={false}/>
          <Block y={1.88} w={4.95} h={0.2} d={7.2} c={trimLight}/>
          <Block y={2.02} w={4.65} h={0.12} d={6.9} c="#8de9d8"/>
          <Block y={2.12} w={4.4} h={0.1} d={6.6} c={slateRoof}/>
          {/* Sleek White Science & Astronomy Observatory Dome */}
          <Round y={2.48} z={-1.35} r={1.32} h={0.68} c={limestone} s={18}/>
          <mesh position={[0,2.8, -1.35]} scale={[1,0.82,1]} material={material('#eef4f0')} castShadow>
            <sphereGeometry args={[1.28,18,12,0,Math.PI*2,0,Math.PI/2]}/>
          </mesh>
          <Block y={3.45} z={-0.75} w={0.28} h={0.9} d={1.15} rx={0.42} c="#8de9d8"/>
        </group>
      ) : (
        /* East Wing: Graduate School & Global Commons — Illuminated Glass Conservatory Atrium */
        <group position={[0,5.42,-1.15]}>
          <Block y={0.92} w={4.55} h={1.75} d={6.8} c={limestone}/>
          <Block y={0.92} w={4.65} h={1.32} d={6.1} c={glassWall}/>
          <Block x={-2.36} y={0.92} w={0.07} h={1.15} d={5.5} c={warmGlow} shadow={false}/>
          <Block y={0.92} z={3.44} w={3.6} h={1.25} d={0.06} c={warmGlow} shadow={false}/>
          <Block y={1.88} w={4.95} h={0.22} d={7.2} c={trimLight}/>
          {/* Stepped Illuminated Glass Conservatory Skylight Crown */}
          <Block y={2.28} w={3.6} h={0.62} d={5.8} c="#5d939e"/>
          <Block y={2.66} w={2.5} h={0.34} d={4.8} c={warmGlow} shadow={false}/>
          <Block y={2.86} w={2.65} h={0.1} d={4.95} c={slateRoof}/>
          {[-2.2,-0.75,0.75,2.2].map(rz=><Block key={rz} y={2.45} z={rz} w={3.72} h={0.82} d={0.1} c={trimLight}/>)}
        </group>
      )}
    </group>)}
  </group>;
}

function MalacanangHall() {
  // Inspired by Malacañang Palace (Manila, Philippines): grand wide Spanish Colonial Revival / Neoclassical palace
  // Footprint: ~29.2w x 10.6d, facing South (+Z)
  const palaceWall='#f2ece0', palaceStone='#dfd5c3', palaceTrim='#faf6ee';
  const mahogany='#3a464d', roofBronze='#4b636e', roofTrim='#33464f', gold='#d9b057';
  const lawn='#6d9452', driveway='#d5ccb8', hedge='#4c763e';
  return <>
    {/* Grand Palace Stone Grounds Plinth */}
    <Block y={0.14} w={29.2} h={0.28} d={10.6} c="#cfc6b4"/>
    {/* Manicured Emerald Palace Front Lawns */}
    {[-1,1].map(side=><group key={'lawn'+side}>
      <Block x={side*9.8} y={0.3} z={3.25} w={8.8} h={0.08} d={3.7} c={lawn} shadow={false}/>
      {/* Formal hedge border & tropical ornamental trees */}
      <Block x={side*9.8} y={0.54} z={4.75} w={8.2} h={0.42} d={0.34} c={hedge}/>
      {[-2.8,0,2.8].map(dx=><group key={dx} position={[side*9.8+dx,0,3.4]}>
        <Round y={0.75} r={0.11} r2={0.15} h={0.85} c={mahogany} s={8}/>
        <mesh position={[0,1.42,0]} material={material(hedge)} castShadow>
          <sphereGeometry args={[0.56,10,8]}/>
        </mesh>
      </group>)}
    </group>)}

    {/* Sweeping Ceremonial Driveway & Arrival Forecourt */}
    <Block y={0.3} z={2.85} w={11.0} h={0.08} d={4.6} c={driveway} shadow={false}/>
    <Block y={0.31} z={4.85} w={5.6} h={0.08} d={0.9} c="#e4dccb" shadow={false}/>
    {/* Central Circular Lawn Medallion in Forecourt */}
    <Round y={0.36} z={4.35} r={0.95} h={0.12} c={palaceTrim} s={16}/>
    <Round y={0.43} z={4.35} r={0.75} h={0.08} c={lawn} s={16}/>
    <Round y={0.62} z={4.35} r={0.28} h={0.35} c={palaceStone} s={12}/>
    <Round y={0.88} z={4.35} r={0.14} h={0.22} c={gold} s={10}/>

    {/* Front Perimeter Classical Balustrade Fence & Ceremonial Gate Piers */}
    {[-1,1].map(side=><group key={'gate'+side}>
      <Block x={side*3.2} y={0.95} z={5.05} w={0.62} h={1.45} d={0.62} c={palaceTrim}/>
      <Block x={side*3.2} y={1.74} z={5.05} w={0.74} h={0.14} d={0.74} c={palaceStone}/>
      <Round x={side*3.2} y={1.98} z={5.05} r={0.2} h={0.28} c="#f7cf88" s={10}/>
      {/* Perimeter low wall & lamp piers */}
      <Block x={side*8.9} y={0.56} z={5.08} w={10.8} h={0.62} d={0.26} c={palaceTrim}/>
      {[6.6,10.8,14.2].map(px=><group key={px} position={[side*px,0,5.08]}>
        <Block y={0.72} w={0.44} h={0.95} d={0.44} c={palaceTrim}/>
        <Round y={1.32} r={0.15} h={0.2} c="#f7cf88" s={8}/>
      </group>)}
      {/* Ceremonial Flagpoles framing the Forecourt (Philippine blue/red/gold inspired) */}
      <group position={[side*4.6,0,4.55]}>
        <Round y={2.35} r={0.055} h={4.3} c={palaceTrim} s={8}/>
        <Round y={4.55} r={0.11} h={0.12} c={gold} s={8}/>
        <Block x={0.48} y={4.05} w={0.92} h={0.26} d={0.06} c="#2f5fa8"/>
        <Block x={0.48} y={3.79} w={0.92} h={0.26} d={0.06} c="#c4453c"/>
        <Block x={0.12} y={3.92} w={0.22} h={0.52} d={0.07} c={palaceTrim}/>
        <Block x={0.12} y={3.92} w={0.1} h={0.12} d={0.09} c="#f0cc75"/>
      </group>
    </group>)}

    {/* === LONG SYMMETRICAL MAIN PALACE WINGS (West & East) === */}
    {/* Ground floor rusticated travertine base */}
    <Block y={1.35} z={-1.65} w={26.6} h={2.2} d={4.9} c={palaceStone}/>
    {/* Second floor luminous alabaster stucco piano nobile */}
    <Block y={3.8} z={-1.65} w={26.4} h={2.5} d={4.75} c={palaceWall}/>
    {/* Classical horizontal cornices & roofline balustrade */}
    <Block y={2.48} z={-1.65} w={27.0} h={0.18} d={5.25} c={palaceTrim}/>
    <Block y={5.12} z={-1.65} w={27.2} h={0.24} d={5.35} c={palaceTrim}/>
    <Block y={5.36} z={-1.65} w={26.8} h={0.26} d={5.0} c={palaceWall}/>
    {/* Long Main Wing Hipped Roof (dark weathered Spanish bronze-brown) */}
    <Block y={5.62} z={-1.65} w={27.4} h={0.28} d={5.5} c={roofTrim}/>
    <Block y={6.02} z={-1.65} w={25.8} h={0.55} d={4.2} c={roofBronze}/>
    <Block y={6.42} z={-1.65} w={23.6} h={0.34} d={2.6} c={roofBronze}/>
    <Block y={6.65} z={-1.65} w={22.0} h={0.14} d={0.4} c={roofTrim}/>

    {/* Connecting Wing Colonnades, Verandas & Capiz Windows (West & East) */}
    {[-1,1].map(side=>[5.4,6.8,8.2].map((wx,idx)=><group key={side+':w'+idx}>
      {/* Ground-floor shaded colonnade pillar & gallery window */}
      <Round x={side*wx} y={1.35} z={0.96} r={0.13} r2={0.16} h={2.15} c={palaceTrim} s={10}/>
      <Window x={side*wx} y={1.38} z={0.8} w={0.62} h={1.12} c={warm}/>
      {/* Second-floor tall Spanish-colonial capiz window with mahogany shutters & Juliet balcony */}
      <Window x={side*wx} y={3.82} z={0.75} w={0.72} h={1.45} c="#f7cf88"/>
      <Block x={side*wx-0.5} y={3.82} z={0.82} w={0.18} h={1.45} d={0.07} c={mahogany} shadow={false}/>
      <Block x={side*wx+0.5} y={3.82} z={0.82} w={0.18} h={1.45} d={0.07} c={mahogany} shadow={false}/>
      <Block x={side*wx} y={2.92} z={0.98} w={0.96} h={0.34} d={0.26} c={palaceTrim}/>
      {/* Rear (North) facade matching windows for 360-degree fidelity */}
      <Window x={side*wx} y={1.38} z={-4.1} w={0.62} h={1.08} c={warm}/>
      <Window x={side*wx} y={3.82} z={-4.05} w={0.72} h={1.42} c="#f7cf88"/>
    </group>))}

    {/* === PROJECTING EAST & WEST END PAVILIONS === */}
    {[-1,1].map(side=><group key={'pav'+side} position={[side*11.5,0,-1.15]}>
      <Block y={1.35} w={5.2} h={2.2} d={6.1} c={palaceStone}/>
      <Block y={3.9} w={5.05} h={2.65} d={5.95} c={palaceWall}/>
      {/* Belt & roof cornices */}
      <Block y={2.5} w={5.55} h={0.2} d={6.45} c={palaceTrim}/>
      <Block y={5.3} w={5.65} h={0.24} d={6.55} c={palaceTrim}/>
      {/* Corner Classical Pilasters */}
      {[-2.35,2.35].flatMap(px=>[-2.85,2.85].map(pz=><Block key={px+':'+pz} x={px} y={3.9} z={pz} w={0.34} h={2.6} d={0.34} c={palaceTrim}/>))}
      {/* End Pavilion Stepped Hipped Roof */}
      <Block y={5.58} w={5.85} h={0.28} d={6.75} c={roofTrim}/>
      <Block y={6.05} w={4.8} h={0.68} d={5.5} c={roofBronze}/>
      <Block y={6.56} w={3.2} h={0.42} d={3.7} c={roofBronze}/>
      <Block y={6.86} w={1.6} h={0.22} d={1.8} c={roofTrim}/>
      <Round y={7.15} r={0.14} h={0.38} c={gold} s={8}/>
      {/* Front & Rear Pavilion Windows + Veranda Columns */}
      {[-1.25,0,1.25].map((px,i)=><group key={i}>
        <Window x={px} y={1.42} z={3.06} w={0.68} h={1.15} c={warm}/>
        <Window x={px} y={3.92} z={3.0} w={0.78} h={1.48} c="#f7cf88"/>
        <Window x={px} y={3.92} z={-3.0} w={0.78} h={1.42} c="#f7cf88"/>
      </group>)}
      {/* Front Balcony Balustrade on End Pavilion */}
      <Block y={2.88} z={3.25} w={4.4} h={0.44} d={0.36} c={palaceTrim}/>
      {/* Side Facade Windows (Outer West/East faces) */}
      <group position={[side*2.55,0,0]} rotation={[0,side*Math.PI/2,0]}>
        {[-1.6,0,1.6].map((sz,i)=><group key={i}>
          <Window x={sz} y={1.42} z={0} w={0.68} h={1.12} c={warm}/>
          <Window x={sz} y={3.92} z={0} w={0.76} h={1.45} c="#f7cf88"/>
        </group>)}
      </group>
    </group>)}

    {/* === SIGNATURE CENTRAL CEREMONIAL PAVILION & MALACAÑANG PORTE-COCHÈRE === */}
    {/* Central Raised Palace Core */}
    <Block y={1.4} z={-1.35} w={8.8} h={2.3} d={5.8} c={palaceStone}/>
    <Block y={4.05} z={-1.35} w={8.6} h={2.9} d={5.6} c={palaceWall}/>
    <Block y={2.58} z={-1.35} w={9.2} h={0.22} d={6.1} c={palaceTrim}/>
    <Block y={5.58} z={-1.35} w={9.3} h={0.28} d={6.2} c={palaceTrim}/>

    {/* Grand Mahogany Palace Entrance Doors & Warm Lobby behind Porte-Cochère */}
    <Door x={0} z={1.55} y={1.38} w={2.15} c={mahogany}/>
    {[-2.35,2.35].map(dx=><Window key={'ed'+dx} x={dx} y={1.42} z={1.55} w={0.82} h={1.25} c="#f7cf88"/>)}

    {/* Iconic Drive-Through Porte-Cochère Canopy (Ground Level) */}
    <Block y={2.58} z={2.65} w={8.4} h={0.34} d={2.55} c={palaceTrim}/>
    <Block y={2.34} z={3.85} w={8.2} h={0.22} d={0.24} c={palaceWall}/>
    {/* Paired Classical Porte-Cochère Columns */}
    {[-3.75,-1.85,1.85,3.75].map(cx=><group key={'pc'+cx}>
      <Block x={cx} y={0.54} z={3.65} w={0.56} h={0.56} d={0.56} c={palaceStone}/>
      <Round x={cx} y={1.56} z={3.65} r={0.18} r2={0.22} h={1.68} c={palaceTrim} s={12}/>
      <Block x={cx} y={2.42} z={3.65} w={0.52} h={0.16} d={0.52} c={palaceTrim}/>
    </group>)}
    {/* Warm Porte-Cochère Ceiling Glow */}
    <Block y={2.36} z={2.65} w={5.8} h={0.08} d={1.6} c="#f7cf88" shadow={false}/>

    {/* Iconic Second-Floor Ceremonial Balcony above the Porte-Cochère */}
    <Block y={3.02} z={3.82} w={8.3} h={0.58} d={0.22} c={palaceTrim}/>
    {[-4.05,4.05].map(bx=><Block key={'bs'+bx} x={bx} y={3.02} z={2.68} w={0.22} h={0.58} d={2.35} c={palaceTrim}/>)}
    {/* Grand Balcony Columns supporting the Classical Pediment */}
    {[-3.65,-1.85,1.85,3.65].map(cx=><group key={'bc'+cx} position={[cx,0,3.55]}>
      <Round y={4.12} r={0.17} r2={0.21} h={2.75} c={palaceTrim} s={12}/>
      <Block y={5.5} w={0.48} h={0.18} d={0.48} c={palaceTrim}/>
    </group>)}
    {/* Three Tall Glowing French Balcony Doors */}
    {[-2.25,0,2.25].map((fx,i)=><group key={'fb'+i}>
      <Window x={fx} y={4.08} z={1.48} w={i===1?1.25:0.95} h={1.85} c="#f7cf88"/>
      <Block x={fx-(i===1?0.78:0.62)} y={4.08} z={1.56} w={0.18} h={1.85} d={0.08} c={mahogany} shadow={false}/>
      <Block x={fx+(i===1?0.78:0.62)} y={4.08} z={1.56} w={0.18} h={1.85} d={0.08} c={mahogany} shadow={false}/>
    </group>)}

    {/* Classical Pediment Entablature & Golden Civic Coat-of-Arms Seal */}
    <Block y={5.64} z={2.65} w={8.55} h={0.32} d={2.6} c={palaceTrim}/>
    <Gable y={5.8} z={2.65} w={8.6} d={2.65} h={1.25} c={roofBronze} ends={palaceWall}/>
    {/* Golden Seal Crest inside the Tympanum */}
    <Round y={6.32} z={3.96} r={0.44} h={0.1} c={gold} s={14} rx={Math.PI/2}/>
    <Round y={6.32} z={4.02} r={0.26} h={0.08} c="#f0cc75" s={12} rx={Math.PI/2}/>

    {/* Central Palace Grand Hipped Roof & Illuminated Octagonal Belvedere Cupola */}
    <Block y={5.85} z={-1.35} w={9.5} h={0.32} d={6.3} c={roofTrim}/>
    <Block y={6.42} z={-1.35} w={8.2} h={0.85} d={5.1} c={roofBronze}/>
    <Block y={7.02} z={-1.35} w={6.4} h={0.42} d={3.6} c={roofBronze}/>
    {/* Octagonal White Cupola / Belvedere */}
    <Round y={7.55} z={-1.35} r={1.38} h={0.78} c={palaceTrim} s={8}/>
    <Round y={7.55} z={-1.35} r={1.18} h={0.56} c="#f7cf88" s={8}/>
    <Round y={8.02} z={-1.35} r={1.52} h={0.18} c={palaceTrim} s={8}/>
    <mesh position={[0,8.12,-1.35]} scale={[1,0.72,1]} material={material(roofBronze)} castShadow>
      <sphereGeometry args={[1.32,12,9,0,Math.PI*2,0,Math.PI/2]}/>
    </mesh>
    <Round y={9.18} z={-1.35} r={0.08} h={0.58} c={gold} s={8}/>
    <Round y={9.5} z={-1.35} r={0.18} h={0.18} c="#f0cc75" s={10}/>

    {/* Rear Central Pavilion Windows (North Facade) */}
    {[-2.4,0,2.4].map((rx,i)=><group key={'rc'+i}>
      <Window x={rx} y={1.42} z={-4.26} w={0.85} h={1.2} c={warm}/>
      <Window x={rx} y={4.05} z={-4.18} w={0.92} h={1.65} c="#f7cf88"/>
    </group>)}
  </>;
}

export function ResearchLab() {
  return <Tech kind="lab"/>;
}

export function Building({id}:{id:PlaceId}) {
  switch(id) {
    case 'house': return <House/>;
    case 'university': return <University/>;
    case 'hall': return <MalacanangHall/>;
    case 'museum': return <Museum/>;
    case 'innovation': return <InnovationCenter/>;
    case 'office': return <Tech kind={id}/>;
    case 'library': return <group scale={[1.3,1.3,1.45]}><Library/></group>;
    case 'workshop': return <Workshop/>;
    case 'post': return <Post/>;
    default: return null;
  }
}
