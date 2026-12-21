import { useMemo } from 'react';
import { BoxGeometry, BufferAttribute, BufferGeometry, ExtrudeGeometry, MeshStandardMaterial, Shape } from 'three';
import type { PlaceId } from './content';

/** Shared Filipino architectural palette harmonized with Malacañang Palace and night-mode emissives. */
export const PH = {
  // Masonry & Stucco
  ivory: '#faf6ee',
  plaster: '#f2ece0',
  limestone: '#e5dcc8',
  coral: '#d6cbb6',
  adobe: '#c9bba4',
  plinth: '#cfc6b4',
  viganOchre: '#dfb98a',
  viganClay: '#d49d7a',
  viganSage: '#b7c2ad',
  // Philippine Timber
  kamagong: '#452f24',
  narra: '#6f4730',
  molave: '#8d6242',
  bamboo: '#c29b63',
  // Philippine Roofs
  teja: '#a8533e',
  tejaDark: '#87402f',
  roofBronze: '#4b636e',
  roofDark: '#33464f',
  manilaGreen: '#2f6356',
  manilaGreenDark: '#234a40',
  nipa: '#9f7c4f',
  nipaDark: '#7a5d3a',
  // Registered Night-Mode Emissives (matching app/city/scene.tsx Lighting)
  capiz: '#f7cf88',
  capizAmber: '#edba72',
  capizSoft: '#e3c688',
  warmOffice: '#cbb882',
  lantern: '#f0cf82',
  mallGlass: '#477783',
  mallGlassLight: '#79a0a4',
  glass: '#397d8b',
  glassTeal: '#477883',
  glassDark: '#23485c',
  glassSlate: '#57777b',
  gold: '#d9b057',
  goldBright: '#f0cc75',
  brass: '#e0b152',
  cyan: '#8de9d8',
  // Tropical Landscaping & Water
  lawn: '#6d9452',
  hedge: '#4c763e',
  bougainvillea: '#c94c6b',
  water: '#4cb8c7',
  waterDeep: '#2795b0',
} as const;

const cube = new BoxGeometry();
const materials = new Map<string, MeshStandardMaterial>();
const hipRoofCache = new Map<string, BufferGeometry>();

export function material(color: string) {
  if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color, roughness: 0.78 }));
  return materials.get(color)!;
}

export function Block({ x=0,y=0,z=0,w,h,d,c,rx=0,ry=0,rz=0,shadow=true }: {
  x?:number;y?:number;z?:number;w:number;h:number;d:number;c:string;rx?:number;ry?:number;rz?:number;shadow?:boolean;
}) {
  return <mesh name={c} geometry={cube} material={material(c)} position={[x,y,z]} scale={[w,h,d]} rotation={[rx,ry,rz]} castShadow={shadow} receiveShadow />;
}

const cream=PH.plaster, white=PH.ivory, trim=PH.ivory, stone=PH.coral, warm=PH.capizAmber, glass=PH.glass, dark=PH.kamagong;
const indices = (count:number) => Array.from({length:count},(_,i)=>i);

export function Round({x=0,y=0,z=0,r,r2=r,h,c,s=12,rx=0,ry=0}:{
  x?:number;y?:number;z?:number;r:number;r2?:number;h:number;c:string;s?:number;rx?:number;ry?:number;
}) {
  return <mesh position={[x,y,z]} rotation={[rx,ry,0]} material={material(c)} castShadow receiveShadow><cylinderGeometry args={[r,r2,h,s]} /></mesh>;
}

/** Cached non-indexed HipRoof BufferGeometry with exact position/normal/uv attributes for StaticGeometry batching. */
function hipRoofGeometry(w:number,d:number,h:number):BufferGeometry {
  const key=`${w.toFixed(3)}:${d.toFixed(3)}:${h.toFixed(3)}`;
  const cached=hipRoofCache.get(key);
  if(cached)return cached;
  const hw=w/2, hd=d/2;
  const fl:[number,number,number]=[-hw,0,hd];
  const fr:[number,number,number]=[hw,0,hd];
  const br:[number,number,number]=[hw,0,-hd];
  const bl:[number,number,number]=[-hw,0,-hd];
  const positions:number[]=[];
  const uvs:number[]=[];
  const pushTri=(a:[number,number,number],b:[number,number,number],c:[number,number,number])=>{
    positions.push(...a,...b,...c);
    uvs.push(
      (a[0]+hw)/Math.max(0.01,w),(a[2]+hd)/Math.max(0.01,d),
      (b[0]+hw)/Math.max(0.01,w),(b[2]+hd)/Math.max(0.01,d),
      (c[0]+hw)/Math.max(0.01,w),(c[2]+hd)/Math.max(0.01,d),
    );
  };
  if(w>=d){
    const rl=Math.max(0.04,(w-d)/2);
    const rlp:[number,number,number]=[-rl,h,0];
    const rrp:[number,number,number]=[rl,h,0];
    pushTri(fl,fr,rrp); pushTri(fl,rrp,rlp); // front (+Z)
    pushTri(br,bl,rlp); pushTri(br,rlp,rrp); // back (-Z)
    pushTri(fr,br,rrp);                      // right (+X)
    pushTri(bl,fl,rlp);                      // left (-X)
  }else{
    const rl=Math.max(0.04,(d-w)/2);
    const rfp:[number,number,number]=[0,h,rl];
    const rbp:[number,number,number]=[0,h,-rl];
    pushTri(fr,br,rbp); pushTri(fr,rbp,rfp); // right (+X)
    pushTri(bl,fl,rfp); pushTri(bl,rfp,rbp); // left (-X)
    pushTri(fl,fr,rfp);                      // front (+Z)
    pushTri(br,bl,rbp);                      // back (-Z)
  }
  // Watertight bottom cap
  pushTri(fl,bl,br); pushTri(fl,br,fr);
  const geom=new BufferGeometry();
  geom.setAttribute('position',new BufferAttribute(new Float32Array(positions),3));
  geom.setAttribute('uv',new BufferAttribute(new Float32Array(uvs),2));
  geom.computeVertexNormals();
  hipRoofCache.set(key,geom);
  return geom;
}

/** Deep-eaved Filipino hip roof (teja terracotta, weathered bronze, Manila green, or nipa) with timber soffit & rafters. */
export function HipRoof({
  x=0,y,z=0,w,d,h,c=PH.teja,eave=0.42,trim=PH.roofDark,ridge=PH.kamagong,soffit=PH.narra,rafters=true,
}:{
  x?:number;y:number;z?:number;w:number;d:number;h:number;c?:string;eave?:number;trim?:string;ridge?:string;soffit?:string;rafters?:boolean;
}) {
  const ew=w+eave, ed=d+eave;
  const geom=useMemo(()=>hipRoofGeometry(ew,ed,h),[ew,ed,h]);
  const longX=ew>=ed;
  const ridgeLen=longX?Math.max(0.12,ew-ed+0.12):Math.max(0.12,ed-ew+0.12);
  const rafterCount=Math.max(2,Math.min(7,Math.floor((longX?ew:ed)/0.95)));
  return <group position={[x,y,z]}>
    {/* Timber soffit & fascia collar */}
    <Block y={-0.025} w={Math.max(0.1,ew-0.08)} h={0.06} d={Math.max(0.1,ed-0.08)} c={soffit} shadow={false}/>
    <Block y={0.025} w={ew+0.04} h={0.07} d={ed+0.04} c={trim}/>
    {/* Main sloped hip shell */}
    <mesh geometry={geom} position={[0,0.03,0]} material={material(c)} castShadow receiveShadow/>
    {/* Ridge cap */}
    <Block y={h+0.06} w={longX?ridgeLen:0.15} h={0.1} d={longX?0.15:ridgeLen} c={ridge}/>
    {/* Subtle exposed rafter tails beneath long eaves */}
    {rafters&&indices(rafterCount).map(i=>{
      const t=(i/(rafterCount-1||1))-0.5;
      return longX ? (
        <group key={i}>
          <Block x={t*(ew-0.45)} y={-0.055} z={ed/2-0.14} w={0.06} h={0.06} d={0.22} c={PH.kamagong} shadow={false}/>
          <Block x={t*(ew-0.45)} y={-0.055} z={-ed/2+0.14} w={0.06} h={0.06} d={0.22} c={PH.kamagong} shadow={false}/>
        </group>
      ) : (
        <group key={i}>
          <Block x={ew/2-0.14} y={-0.055} z={t*(ed-0.45)} w={0.22} h={0.06} d={0.06} c={PH.kamagong} shadow={false}/>
          <Block x={-ew/2+0.14} y={-0.055} z={t*(ed-0.45)} w={0.22} h={0.06} d={0.06} c={PH.kamagong} shadow={false}/>
        </group>
      );
    })}
  </group>;
}

/** Enhanced tropical gable roof with overhanging eaves, timber rafters, and dark ridge cap. */
export function Gable({x=0,y,z=0,w,d,h,c,ends=c,eave=0.24,ridge=PH.kamagong,rafters=true}:{
  x?:number;y:number;z?:number;w:number;d:number;h:number;c:string;ends?:string;eave?:number;ridge?:string;rafters?:boolean;
}) {
  const geometry=useMemo(()=>{
    const shape=new Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();
    const result=new ExtrudeGeometry(shape,{depth:Math.max(0.08,d-0.14),bevelEnabled:false});
    result.translate(0,0,-Math.max(0.08,d-0.14)/2);
    return result;
  },[w,d,h]);
  const angle=Math.atan2(h,w/2), length=Math.hypot(h,w/2);
  const rafterCount=Math.max(3,Math.min(9,Math.floor(d/0.85)));
  return <group position={[x,y,z]}>
    <mesh geometry={geometry} material={material(ends)} castShadow receiveShadow />
    {[-1,1].map(side=><group key={side} position={[side*w/4,h/2+0.065,0]} rotation={[0,0,-side*angle]}>
      <Block w={length+eave} h={0.14} d={d+eave} c={c} />
      {rafters&&indices(rafterCount).map(i=><Block key={i} y={-0.075} z={(i/(rafterCount-1||1)-0.5)*(d-0.18)} w={length+eave*0.8} h={0.045} d={0.04} c={PH.narra} shadow={false}/>)}
      {indices(Math.min(7,rafterCount)).map(i=><Block key={'r'+i} y={0.085} z={(i/(Math.min(7,rafterCount)-1||1)-0.5)*(d-0.1)} w={length+eave*0.7} h={0.04} d={0.035} c={ridge} shadow={false}/>)}
    </group>)}
    <Block y={h+0.13} w={0.16} h={0.12} d={d+eave+0.06} c={ridge}/>
  </group>;
}

/** Traditional Bahay na Bato Capiz-shell window with dark kamagong muntin grid, optional ventanilla balusters & shutters. */
export function CapizWindow({
  x=0,y=0,z=0,w=0.76,h=1.1,ry=0,pane=PH.capiz,frame=PH.kamagong,ventanilla=true,shutters=false,
}:{
  x?:number;y?:number;z?:number;w?:number;h?:number;ry?:number;pane?:string;frame?:string;ventanilla?:boolean;shutters?:boolean;
}) {
  const vh=ventanilla?Math.min(0.28,h*0.26):0;
  return <group position={[x,y,z]} rotation={[0,ry,0]}>
    {/* Main dark hardwood outer frame */}
    <Block w={w+0.12} h={h+0.12} d={0.1} c={frame} shadow={false}/>
    {/* Translucent glowing capiz shell pane */}
    <Block z={0.055} w={w} h={h} d={0.05} c={pane} shadow={false}/>
    {/* Capiz lattice muntin grid */}
    <Block y={h*0.18} z={0.085} w={w} h={0.032} d={0.025} c={frame} shadow={false}/>
    <Block y={-h*0.18} z={0.085} w={w} h={0.032} d={0.025} c={frame} shadow={false}/>
    <Block x={-w*0.18} z={0.085} w={0.032} h={h} d={0.025} c={frame} shadow={false}/>
    <Block x={w*0.18} z={0.085} w={0.032} h={h} d={0.025} c={frame} shadow={false}/>
    {/* Media agua protective hood & wooden sill */}
    <Block y={h/2+0.08} z={0.1} w={w+0.24} h={0.065} d={0.22} c={PH.narra} shadow={false}/>
    <Block y={-h/2-0.05} z={0.07} w={w+0.18} h={0.07} d={0.18} c={frame} shadow={false}/>
    {/* Lower ventanilla baluster strip */}
    {ventanilla&&<group position={[0,-h/2-0.08-vh/2,0]}>
      <Block w={w+0.08} h={vh} d={0.08} c={frame} shadow={false}/>
      <Block z={0.04} w={w-0.04} h={vh-0.05} d={0.04} c={PH.narra} shadow={false}/>
      {[-0.32,0,0.32].map(bx=><Block key={bx} x={bx*w} z={0.065} w={0.036} h={vh-0.04} d={0.03} c={PH.plaster} shadow={false}/>)}
      <Block y={-vh/2-0.03} z={0.06} w={w+0.14} h={0.05} d={0.14} c={frame} shadow={false}/>
    </group>}
    {/* Optional flanking louvered narra persiana shutters */}
    {shutters&&[-1,1].map(s=><group key={s} position={[s*(w/2+0.15),0,0.06]}>
      <Block w={0.16} h={h+0.04} d={0.05} c={PH.narra} shadow={false}/>
      {[-0.28,0,0.28].map(ly=><Block key={ly} y={ly*h} z={0.03} w={0.12} h={0.035} d={0.025} c={frame} shadow={false}/>)}
    </group>)}
  </group>;
}

/** Rhythmic tropical sun-shading screen (vertical fins, horizontal eyebrows, or solihiya woven lattice). */
export function BriseSoleil({
  x=0,y=0,z=0,w,h,d=0.18,ry=0,count=6,orientation='vertical',c=PH.molave,
}:{
  x?:number;y?:number;z?:number;w:number;h:number;d?:number;ry?:number;count?:number;orientation?:'vertical'|'horizontal'|'solihiya';c?:string;
}) {
  const n=Math.max(2,count);
  return <group position={[x,y,z]} rotation={[0,ry,0]}>
    {(orientation==='vertical'||orientation==='solihiya')&&indices(n).map(i=>(
      <Block key={'v'+i} x={(i/(n-1)-0.5)*(w-0.08)} w={0.065} h={h} d={d} c={c} shadow={false}/>
    ))}
    {(orientation==='horizontal'||orientation==='solihiya')&&indices(orientation==='solihiya'?Math.max(2,Math.round(n*0.65)):n).map((i,_,arr)=>(
      <Block key={'h'+i} y={(i/(arr.length-1||1)-0.5)*(h-0.08)} w={w} h={0.06} d={d} c={c} shadow={false}/>
    ))}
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

/** Tropical palm cluster used across heritage estates & courtyards. */
function TropicalPalm({x,y=0.28,z,s=0.9}:{x:number;y?:number;z:number;s?:number}) {
  return <group position={[x,y,z]} scale={[s,s,s]}>
    <Round y={0.55} r={0.065} r2={0.1} h={1.1} c={PH.molave} s={6}/>
    <mesh position={[0,1.22,0]} material={material('#558449')} castShadow>
      <icosahedronGeometry args={[0.48,1]}/>
    </mesh>
    <mesh position={[0.24,1.08,0.14]} material={material(PH.lawn)} castShadow>
      <icosahedronGeometry args={[0.28,0]}/>
    </mesh>
  </group>;
}

function House() {
  // Modern Tropical Filipino Estate / Contemporary Bahay na Bato
  // Mounted at angle=Math.PI inside 16.4 x 14.2 footprint (local scale [0.84, 0.88, 0.84])
  return <group scale={[0.84,0.88,0.84]}>
    {/* === FULL ESTATE MANICURED GROUNDS & ADOBE/CORAL-STONE PERIMETER WALL === */}
    <Block x={0} y={0.12} z={-0.6} w={19.0} h={0.22} d={16.4} c={PH.plinth}/>
    <Block x={0} y={0.25} z={-0.6} w={18.2} h={0.06} d={15.6} c={PH.lawn} shadow={false}/>
    {[-9.2,9.2].map(wx=><group key={'sw'+wx}>
      <Block x={wx} y={0.56} z={-0.6} w={0.28} h={0.68} d={16.0} c={PH.coral}/>
      <Block x={wx} y={0.93} z={-0.6} w={0.36} h={0.08} d={16.08} c={PH.molave}/>
    </group>)}
    <Block x={0} y={0.56} z={-8.55} w={18.6} h={0.68} d={0.28} c={PH.coral}/>
    <Block x={0} y={0.93} z={-8.55} w={18.68} h={0.08} d={0.36} c={PH.molave}/>
    {/* North Pkwy (+Z) Gated Estate Wall & Capiz Lantern Piers */}
    {[-6.4,6.4].map(wx=><group key={'nw'+wx}>
      <Block x={wx} y={0.58} z={7.35} w={5.6} h={0.72} d={0.28} c={PH.coral}/>
      <Block x={wx} y={0.97} z={7.35} w={5.66} h={0.08} d={0.36} c={PH.molave}/>
    </group>)}
    {[-3.4,3.4].map(gx=><group key={'gp'+gx} position={[gx,0,7.35]}>
      <Block y={0.86} w={0.74} h={1.34} d={0.74} c={PH.adobe}/>
      <Block y={1.58} w={0.88} h={0.12} d={0.88} c={PH.ivory}/>
      <Round y={1.78} r={0.19} h={0.24} c={PH.capiz} s={8}/>
      <Round y={1.96} r={0.06} r2={0.24} h={0.14} c={PH.teja} s={4}/>
    </group>)}

    {/* === MOTOR COURT & CORAL-STONE FOUNTAIN ROUNDABOUT (North, +Z) === */}
    <Block x={0} y={0.3} z={5.75} w={14.8} h={0.08} d={3.1} c="#c9bfa9" shadow={false}/>
    <Round x={0} y={0.38} z={6.05} r={1.22} h={0.18} c={PH.plaster} s={24}/>
    <Round x={0} y={0.48} z={6.05} r={0.98} h={0.06} c={PH.water} s={24}/>
    <Round x={0} y={0.68} z={6.05} r={0.32} r2={0.2} h={0.32} c={PH.limestone} s={12}/>
    <Round x={0} y={0.9} z={6.05} r={0.12} h={0.18} c={PH.capiz} s={10}/>
    {[-4.8,4.6].map((cx,ci)=><group key={'mc'+cx} position={[cx,0.36,5.85]} rotation={[0,Math.PI/2,0]}>
      <Block y={0.18} w={0.84} h={0.26} d={1.72} c={ci===0?PH.roofDark:PH.ivory}/>
      <Block y={0.36} z={-0.1} w={0.68} h={0.22} d={0.82} c={PH.glassDark}/>
      <Block y={0.48} z={-0.1} w={0.62} h={0.05} d={0.66} c={ci===0?PH.roofDark:PH.ivory}/>
    </group>)}

    {/* === MAIN L-SHAPED CORAL-STONE ESTATE PLATFORM === */}
    <Block x={0.4} y={0.26} z={2.1} w={15.6} h={0.34} d={6.2} c={PH.limestone}/>
    <Block x={4.6} y={0.26} z={-1.8} w={7.2} h={0.34} d={7.4} c={PH.limestone}/>
    <Block x={-2.2} y={0.24} z={-2.2} w={9.0} h={0.26} d={5.6} c={PH.coral}/>

    {/* === MAIN HORIZONTAL WING (Silong Stone Ground + Cantilevered Narra Volada Upper Floor) === */}
    {/* Adobe / piedra-china ground story (silong / zaguan) */}
    <Block x={-0.2} y={1.55} z={2.0} w={14.0} h={2.3} d={4.1} c={PH.adobe}/>
    <Block x={-0.2} y={1.55} z={-0.08} w={12.4} h={1.82} d={0.14} c={PH.glassTeal} shadow={false}/>
    <Block x={-0.2} y={1.55} z={-0.14} w={11.0} h={1.38} d={0.05} c={PH.capiz} shadow={false}/>
    <Block x={-0.2} y={1.55} z={4.08} w={11.6} h={1.82} d={0.14} c={PH.glassTeal} shadow={false}/>
    <Block x={-0.2} y={1.55} z={4.14} w={10.2} h={1.38} d={0.05} c={PH.capizAmber} shadow={false}/>
    {/* Shaded narra arcade columns */}
    {[-5.4,-3.0,-0.6,1.8,4.2,5.8].map(x=><group key={'t'+x}>
      <Block x={x} y={1.55} z={-0.18} w={0.18} h={2.05} d={0.2} c={PH.narra}/>
      <Block x={x} y={1.55} z={4.18} w={0.18} h={2.05} d={0.2} c={PH.narra}/>
    </group>)}
    {/* Grand Narra & Coral-Stone Porte-Cochère facing Motor Court (+Z) */}
    <Block x={-0.2} y={1.6} z={4.2} w={3.2} h={2.38} d={0.55} c={PH.narra}/>
    <Block x={-0.2} y={1.25} z={4.5} w={1.75} h={1.72} d={0.12} c={PH.kamagong}/>
    <Block x={-0.2} y={1.3} z={4.57} w={1.2} h={1.2} d={0.05} c={PH.capiz} shadow={false}/>
    <Block x={-0.2} y={2.64} z={4.86} w={4.3} h={0.16} d={1.45} c={PH.ivory}/>
    <Block x={-0.2} y={2.54} z={4.86} w={4.15} h={0.08} d={1.32} c={PH.narra}/>
    <HipRoof x={-0.2} y={2.74} z={4.86} w={4.1} d={1.3} h={0.55} c={PH.teja} eave={0.48} trim={PH.tejaDark} soffit={PH.narra} rafters={false}/>
    {[-1.85,1.45].map(px=><Round key={'ep'+px} x={px} z={5.34} y={1.45} r={0.1} h={2.25} c={PH.kamagong} s={8}/>)}

    {/* Cantilevered 2nd Floor Volada (Ivory plaster + dark narra timber frame + Capiz windows) */}
    <Block x={0.0} y={2.78} z={1.95} w={15.1} h={0.24} d={4.9} c={PH.narra}/>
    <Block x={0.0} y={2.94} z={1.95} w={15.22} h={0.1} d={5.02} c={PH.ivory}/>
    <Block x={-0.2} y={4.02} z={1.95} w={13.6} h={2.05} d={4.15} c={PH.plaster}/>
    {/* Dark narra horizontal belt beams */}
    <Block x={-0.2} y={3.08} z={1.95} w={13.72} h={0.12} d={4.26} c={PH.kamagong}/>
    <Block x={-0.2} y={4.96} z={1.95} w={13.72} h={0.14} d={4.26} c={PH.kamagong}/>
    {/* Rhythmic Bahay na Bato Capiz Windows with ventanillas on North (+Z) & South (-Z) */}
    {[-5.2,-3.3,-1.4,0.5,2.4,4.3].map((wx,i)=><group key={'cw'+wx}>
      <CapizWindow x={wx} y={4.12} z={4.05} w={0.96} h={1.06} pane={i%2===0?PH.capiz:PH.capizAmber} ventanilla shutters/>
      <CapizWindow x={wx} y={4.12} z={-0.15} w={0.96} h={1.06} ry={Math.PI} pane={i%3===0?PH.capizAmber:PH.capiz} ventanilla/>
    </group>)}
    {/* Vertical molave brise-soleil accent screen on east end */}
    <BriseSoleil x={-6.4} y={4.02} z={4.1} w={1.1} h={1.85} d={0.16} count={5} c={PH.molave}/>
    {/* Deep Overhanging Terracotta Teja Hip Roof with exposed timber rafters */}
    <HipRoof x={-0.2} y={5.05} z={1.95} w={14.0} d={4.4} h={1.85} c={PH.teja} eave={1.2} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>
    {/* Roof clerestory lantern cap */}
    <Block x={-0.2} y={6.65} z={1.95} w={3.6} h={0.42} d={1.35} c={PH.kamagong}/>
    <Block x={-0.2} y={6.65} z={1.95} w={3.7} h={0.22} d={1.45} c={PH.capiz} shadow={false}/>
    <HipRoof x={-0.2} y={6.88} z={1.95} w={3.7} d={1.45} h={0.42} c={PH.tejaDark} eave={0.42} trim={PH.kamagong} soffit={PH.narra} rafters={false}/>

    {/* === WEST VERTICAL WING (local +X, overlooking Lake) === */}
    <Block x={5.0} y={1.55} z={-1.9} w={4.3} h={2.3} d={6.5} c={PH.adobe}/>
    <Block x={2.82} y={1.55} z={-2.0} w={0.14} h={1.82} d={5.5} c={PH.glassTeal} shadow={false}/>
    <Block x={2.76} y={1.55} z={-2.0} w={0.05} h={1.38} d={4.6} c={PH.capiz} shadow={false}/>
    <BriseSoleil x={2.72} y={1.55} z={-2.0} w={5.2} h={1.85} d={0.16} ry={Math.PI/2} count={9} c={PH.molave}/>
    <Block x={5.0} y={2.78} z={-2.1} w={5.0} h={0.24} d={6.95} c={PH.narra}/>
    <Block x={5.0} y={2.94} z={-2.1} w={5.12} h={0.1} d={7.08} c={PH.ivory}/>
    <Block x={5.0} y={3.96} z={-2.0} w={4.15} h={1.95} d={5.8} c={PH.plaster}/>
    {[-3.9,-2.0,-0.1].map((wz,i)=>(
      <CapizWindow key={'lw'+wz} x={2.9} y={4.04} z={wz} w={0.9} h={1.0} ry={-Math.PI/2} pane={i===1?PH.capizAmber:PH.capiz} ventanilla/>
    ))}
    {/* West Wing Deep Terracotta Hip Roof */}
    <HipRoof x={5.0} y={4.96} z={-2.0} w={4.3} d={6.0} h={1.45} c={PH.teja} eave={1.0} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>

    {/* === INNER COURTYARD: L-SHAPED INFINITY POOL, NARRA SUN DECK & SUNKEN FIREPIT === */}
    <Block x={-2.0} y={0.4} z={-1.7} w={8.0} h={0.16} d={2.5} c={PH.ivory}/>
    <Block x={-2.0} y={0.47} z={-1.7} w={7.45} h={0.09} d={2.05} c={PH.waterDeep} shadow={false}/>
    <Block x={-2.0} y={0.52} z={-1.7} w={7.25} h={0.02} d={1.85} c={PH.water} shadow={false}/>
    <Block x={0.7} y={0.4} z={-3.5} w={2.5} h={0.16} d={3.1} c={PH.ivory}/>
    <Block x={0.7} y={0.47} z={-3.5} w={2.05} h={0.09} d={2.75} c={PH.waterDeep} shadow={false}/>
    <Block x={0.7} y={0.52} z={-3.5} w={1.85} h={0.02} d={2.55} c={PH.water} shadow={false}/>
    <Block x={-3.9} y={0.38} z={-3.85} w={4.4} h={0.12} d={2.1} c={PH.narra}/>
    {[-4.95,-3.85,-2.75].map(lx=><Block key={lx} x={lx} y={0.5} z={-3.85} w={0.56} h={0.14} d={1.34} c={PH.ivory}/>)}
    <group position={[-5.75,0.44,-3.85]}>
      <Round y={0.62} r={0.04} h={1.24} c={PH.kamagong} s={6}/>
      <Round y={1.26} r={0.1} r2={0.95} h={0.28} c={PH.nipa} s={8}/>
    </group>
    <Round x={-1.2} z={-4.05} y={0.44} r={0.62} h={0.22} c={PH.coral} s={16}/>
    <Round x={-1.2} z={-4.05} y={0.56} r={0.34} h={0.08} c={PH.capizAmber} s={12}/>

    {/* === DETACHED KUBO-INSPIRED LAKESIDE GUEST PAVILION (South-East Lawn) === */}
    <group position={[-4.8,0.28,-6.55]}>
      <Block y={0.12} w={6.2} h={0.22} d={3.4} c={PH.adobe}/>
      <Block x={-0.6} y={1.18} w={4.4} h={1.92} d={2.65} c={PH.glassTeal}/>
      <Block x={-0.6} y={1.18} z={1.34} w={3.65} h={1.48} d={0.08} c={PH.capiz} shadow={false}/>
      <Block x={-0.6} y={1.18} z={-1.34} w={3.65} h={1.48} d={0.08} c={PH.capiz} shadow={false}/>
      <Block x={2.0} y={0.28} w={1.6} h={0.1} d={2.6} c={PH.narra}/>
      {[-2.8,2.8].flatMap(cx=>[-1.4,1.4].map(cz=><Block key={cx+':'+cz} x={cx} y={1.18} z={cz} w={0.16} h={1.95} d={0.16} c={PH.kamagong}/>))}
      <HipRoof y={2.2} w={6.0} d={3.2} h={1.35} c={PH.nipa} eave={0.95} trim={PH.nipaDark} ridge={PH.kamagong} soffit={PH.narra}/>
    </group>

    {/* === PRIVATE CHAMPIONSHIP PADEL / TENNIS COURT (South-West Lawn) === */}
    <group position={[4.1,0.29,-6.85]}>
      <Block y={0.05} w={7.2} h={0.1} d={3.1} c="#5d8759" shadow={false}/>
      <Block y={0.11} w={6.4} h={0.04} d={2.5} c="#3a788b" shadow={false}/>
      <Block y={0.14} z={1.16} w={6.2} h={0.02} d={0.06} c={PH.ivory} shadow={false}/>
      <Block y={0.14} z={-1.16} w={6.2} h={0.02} d={0.06} c={PH.ivory} shadow={false}/>
      <Block x={-3.08} y={0.14} w={0.06} h={0.02} d={2.38} c={PH.ivory} shadow={false}/>
      <Block x={3.08} y={0.14} w={0.06} h={0.02} d={2.38} c={PH.ivory} shadow={false}/>
      <Block x={-1.55} y={0.14} w={0.05} h={0.02} d={2.32} c={PH.ivory} shadow={false}/>
      <Block x={1.55} y={0.14} w={0.05} h={0.02} d={2.32} c={PH.ivory} shadow={false}/>
      <Block y={0.14} w={3.1} h={0.02} d={0.05} c={PH.ivory} shadow={false}/>
      <Block y={0.32} w={0.05} h={0.38} d={2.5} c="#7a8d8e" shadow={false}/>
      <Block y={0.52} w={0.07} h={0.06} d={2.54} c={PH.ivory} shadow={false}/>
    </group>

    {/* === TROPICAL PALMS & BOUGAINVILLEA ACCENTS === */}
    {[[-8.1,5.2],[-8.1,1.2],[-8.1,-3.2],[8.1,5.2],[8.1,-3.8],[0.2,-7.6],[-8.1,-7.4]].map(([tx,tz],ti)=>(
      ti%3===2 ? (
        <group key={'et'+ti} position={[tx,0.28,tz]}>
          <Round y={0.45} r={0.08} h={0.78} c={PH.narra} s={6}/>
          <mesh position={[0,1.06,0]} material={material(PH.bougainvillea)} castShadow>
            <icosahedronGeometry args={[0.52,1]}/>
          </mesh>
        </group>
      ) : <TropicalPalm key={'et'+ti} x={tx} z={tz} s={ti%2===0?1.0:0.86}/>
    ))}
  </group>;
}

function Museum() {
  // National Museum of the Philippines (Fine Arts / Anthropology):
  // Grand Neoclassical travertine colonnade, stepped plinth, triangular pediment, verdigris dome & cupola
  // Footprint strictly within 9.8w x 19.6d
  const verdigris='#4b7a74';
  return <>
    {/* Unified Stepped Travertine Plinth */}
    <Block y={0.22} z={-0.1} w={9.5} h={0.44} d={19.0} c={PH.plinth}/>
    <Block y={0.5} z={-0.1} w={9.1} h={0.18} d={18.3} c={PH.limestone}/>

    {/* === MAIN NEOCLASSICAL GALLERY BODY (spanning North → South) === */}
    <group position={[0,0,-1.4]}>
      {/* Rusticated Coral-Stone Ground Floor */}
      <Block y={1.58} w={8.5} h={2.0} d={14.6} c={PH.coral}/>
      {/* Piano Nobile Ivory Stucco Gallery Volume */}
      <Block y={3.92} w={8.3} h={2.7} d={14.4} c={PH.plaster}/>
      {/* Classical belt & roofline cornices */}
      <Block y={2.62} w={8.9} h={0.2} d={14.9} c={PH.ivory}/>
      <Block y={5.32} w={9.05} h={0.26} d={15.1} c={PH.ivory}/>
      <Block y={5.58} w={8.6} h={0.28} d={14.7} c={PH.limestone}/>
      {/* Low bronze-slate hipped wing roofs */}
      <HipRoof y={5.72} z={-3.8} w={8.2} d={6.6} h={0.92} c={PH.roofBronze} eave={0.32} trim={PH.roofDark} ridge={PH.gold} soffit={PH.ivory} rafters={false}/>
      <HipRoof y={5.72} z={3.8} w={8.2} d={6.6} h={0.92} c={PH.roofBronze} eave={0.32} trim={PH.roofDark} ridge={PH.gold} soffit={PH.ivory} rafters={false}/>

      {/* Side Colonnade Pilasters & Tall Glowing Neoclassical Windows */}
      {[-1,1].map(side=><group key={'ms'+side}>
        {[-5.6,-3.75,-1.9,0,1.9,3.75,5.6].map((wz,i)=><group key={i} position={[side*4.2,0,wz]}>
          <Block y={1.58} w={0.14} h={1.18} d={0.92} c={PH.glassDark} shadow={false}/>
          <Block y={3.92} w={0.14} h={1.85} d={1.02} c={i%2===0?PH.capiz:PH.capizAmber} shadow={false}/>
          <Block y={3.92} w={0.18} h={1.88} d={0.08} c={PH.gold} shadow={false}/>
          <Block y={3.92} z={-0.88} w={0.34} h={2.75} d={0.3} c={PH.ivory}/>
        </group>)}
      </group>)}
      {/* Rear (North) Facade Symmetrical Windows */}
      {[-2.7,-1.35,0,1.35,2.7].map((rx,i)=><group key={'mn'+rx}>
        <Window x={rx} y={1.58} z={-7.32} w={0.78} h={1.12} c={PH.capizAmber}/>
        <Window x={rx} y={3.92} z={-7.22} w={0.86} h={1.72} c={i%2===0?PH.capiz:PH.capizAmber}/>
      </group>)}

      {/* === CENTRAL NATIONAL MUSEUM ROTUNDA DOME & GOLD CUPOLA === */}
      <group position={[0,5.68,0]}>
        <Round y={0.5} r={2.85} h={1.0} c={PH.limestone} s={24}/>
        <Round y={1.05} r={2.98} h={0.16} c={PH.ivory} s={24}/>
        {/* Colonnaded Clerestory Drum */}
        <Round y={1.55} r={2.48} h={0.92} c={PH.capiz} s={24}/>
        {indices(12).map(i=>{
          const a=i*Math.PI/6;
          return <Round key={i} x={Math.cos(a)*2.58} y={1.55} z={Math.sin(a)*2.58} r={0.12} h={0.95} c={PH.ivory} s={8}/>;
        })}
        <Round y={2.06} r={2.74} h={0.18} c={PH.ivory} s={24}/>
        {/* Verdigris-Teal Neoclassical Dome */}
        <mesh position={[0,2.1,0]} scale={[1,0.72,1]} material={material(verdigris)} castShadow receiveShadow>
          <sphereGeometry args={[2.52,24,14,0,Math.PI*2,0,Math.PI/2]}/>
        </mesh>
        {/* Cupola Lantern & Gold Finial (peak ~9.6+?) Wait: 5.68 + 2.1 + 1.81 = 9.59! -> let's trim cupola slightly */}
        <Round y={4.0} r={0.58} h={0.52} c={PH.capiz} s={12}/>
        <Round y={4.3} r={0.68} h={0.12} c={PH.ivory} s={12}/>
        <Round y={4.52} r={0.12} r2={0.5} h={0.34} c={PH.gold} s={12}/>
        <Round y={4.86} r={0.05} h={0.42} c={PH.goldBright} s={6}/>
      </group>
    </group>

    {/* === SOUTH GRAND HEXASTYLE PORTICO & PEDIMENT (+Z) === */}
    <group position={[0,0,5.9]}>
      {/* Monumental Entrance Steps & Landing */}
      <Block y={0.55} z={0.85} w={7.8} h={0.5} d={2.1} c={PH.ivory}/>
      <Steps z={2.85} w={6.4} y={0.14}/>
      {/* Cheek Walls with Golden Urn Pedestals */}
      {[-3.45,3.45].map(sx=><group key={'mcw'+sx} position={[sx,0,2.05]}>
        <Block y={0.72} w={0.64} h={0.96} d={1.4} c={PH.ivory}/>
        <Round y={1.36} r={0.22} h={0.32} c={PH.capiz} s={10}/>
      </group>)}
      {/* 6 Tall Fluted-Style Corinthian/Ionic Columns */}
      {[-3.1,-1.86,-0.62,0.62,1.86,3.1].map(cx=><group key={'mcol'+cx} position={[cx,0,1.25]}>
        <Block y={0.96} w={0.44} h={0.28} d={0.44} c={PH.ivory}/>
        <Round y={3.1} r={0.17} r2={0.21} h={4.0} c={PH.ivory} s={12}/>
        <Block y={5.18} w={0.48} h={0.22} d={0.48} c={PH.gold}/>
      </group>)}
      {/* Recessed Grand Portal & Warm Transom behind Portico */}
      <Door x={0} z={-0.02} y={1.65} w={2.15} c={PH.kamagong}/>
      <Block y={3.92} z={0.0} w={5.6} h={1.85} d={0.1} c={PH.capiz} shadow={false}/>
      {/* Classical Entablature & Triangular Pediment with Gold Sunburst Relief */}
      <Block y={5.46} z={0.75} w={8.2} h={0.4} d={1.9} c={PH.ivory}/>
      <Gable y={5.66} z={0.75} w={8.4} d={2.05} h={1.55} c={PH.roofBronze} ends={PH.limestone} eave={0.28} ridge={PH.gold} rafters={false}/>
      {/* Golden Sunburst Relief in Tympanum */}
      <Round y={6.26} z={1.74} r={0.48} h={0.1} c={PH.gold} s={16} rx={Math.PI/2}/>
      <Round y={6.26} z={1.8} r={0.26} h={0.08} c={PH.goldBright} s={12} rx={Math.PI/2}/>
    </group>
  </>;
}

function Civic({kind}:{kind:'university'|'museum'|'hall'}) {
  // Retained helper for backward safety if referenced elsewhere
  const hall=kind==='hall';
  return <group><Block y={2} w={7.2} h={3.8} d={4.4} c={hall?PH.plaster:PH.limestone}/></group>;
}

function Curtain({x=0,z=0,w,d,h,base=0.37,tint=glass,frame=white, floors=3}:{x?:number;z?:number;w:number;d:number;h:number;base?:number;tint?:string;frame?:string;floors?:number}) {
  const y=base+h/2;
  return <group position={[x,0,z]}>
    <Block y={y} w={w} h={h} d={d} c={tint}/>
    {indices(floors+1).map(i=><Block key={i} y={base+i*h/floors} w={w+0.12} h={i===floors?0.21:0.12} d={d+0.12} c={frame}/>)}
    {[-1,1].map(side=><group key={side}>
      {indices(Math.ceil(w)+1).map(i=><Block key={i} x={-w/2+i*w/Math.ceil(w)} y={y} z={side*d/2} w={i===0||i===Math.ceil(w)?0.16:0.065} h={h} d={0.1} c={frame} shadow={false}/>)}
      {indices(Math.ceil(d)+1).map(i=><Block key={i} x={side*w/2} y={y} z={-d/2+i*d/Math.ceil(d)} w={0.11} h={h} d={0.066} c={frame} shadow={false}/>)}
      {indices(floors).flatMap(row=>indices(Math.ceil(w)-1).filter(i=>(row+i)%3!==1).map(i=><Block key={row+':'+i} x={-w/2+(i+0.51)*w/Math.ceil(w)} y={base+(row+0.48)*h/floors} z={side*(d/2+0.018)} w={0.55} h={h/floors*0.65} d={0.047} c={(row+i)%4===0?PH.capiz:PH.mallGlassLight} shadow={false}/>))}
    </group>)}
  </group>;
}

function InnovationCenter() {
  // Filipino Tropical-Modernist Circular Pavilion (Coconut Palace / UP Parish of the Holy Sacrifice)
  // MUST REMAIN CIRCULAR inside 11.4 x 11.4 (max radius <= 5.45)
  return <>
    {/* Stepped Circular Coral-Stone & Travertine Plaza */}
    <Round y={0.15} r={5.45} h={0.3} c={PH.coral} s={64}/>
    <Round y={0.34} r={4.95} h={0.12} c={PH.ivory} s={48}/>

    {/* Recessed Circular Glazed Drum with Warm Interior Band */}
    <Round y={1.5} r={4.42} h={2.2} c={PH.glassDark} s={48}/>
    <Round y={1.45} r={4.46} h={1.2} c={PH.glass} s={48}/>
    <Round y={1.4} r={4.49} h={0.78} c={PH.capiz} s={48}/>
    {/* Upper Mezzanine Glazed Drum */}
    <Round y={3.45} r={4.15} h={1.7} c={PH.glassTeal} s={48}/>
    <Round y={3.45} r={4.19} h={0.95} c={PH.capizAmber} s={48}/>

    {/* 24 Rhythmic Vertical Molave Timber Sun-Louvers wrapping the Circular Drum */}
    {indices(24).map(i=><group key={'lv'+i} rotation={[0,i*Math.PI/12,0]}>
      {i>1&&i<23&&<Block y={2.35} z={4.6} w={0.11} h={3.9} d={0.22} c={PH.molave}/>}
    </group>)}

    {/* Dramatic Mid-Level Cantilevered Tropical Ring Balcony (narra soffit + ivory fascia) */}
    <Round y={2.6} r={4.92} h={0.14} c={PH.narra} s={48}/>
    <Round y={2.74} r={5.04} h={0.16} c={PH.ivory} s={48}/>

    {/* === SCULPTURAL SALAKOT-INSPIRED FLOATING CANOPY ROOF === */}
    {/* Wide overhanging narra soffit & glowing cyan halo edge */}
    <Round y={4.36} r={5.18} h={0.14} c={PH.narra} s={48}/>
    <Round y={4.48} r={5.28} h={0.12} c={PH.ivory} s={48}/>
    <Round y={4.58} r={5.32} h={0.08} c={PH.cyan} s={48}/>
    {/* Sloped tapered salakot canopy cone */}
    <Round y={5.38} r={2.35} r2={5.22} h={1.55} c={PH.roofBronze} s={16}/>
    {/* 16 Exposed Radial Structural Timber/Ivory Ribs crowning the Salakot Roof */}
    {indices(16).map(i=><group key={'rib'+i} rotation={[0,i*Math.PI/8,0]}>
      <Block y={5.44} z={3.72} w={0.14} h={0.18} d={3.25} rx={0.48} c={PH.ivory}/>
      <Block y={5.54} z={3.72} w={0.06} h={0.08} d={3.1} rx={0.48} c={PH.gold} shadow={false}/>
    </group>)}
    {/* Upper Illuminated Circular Clerestory Oculus & Central Lantern Finial */}
    <Round y={6.38} r={2.05} h={0.56} c={PH.capiz} s={32}/>
    <Round y={6.72} r={2.28} h={0.14} c={PH.ivory} s={32}/>
    <Round y={6.82} r={2.32} h={0.07} c={PH.cyan} s={32}/>
    <Round y={7.14} r={0.35} r2={2.15} h={0.62} c={PH.roofDark} s={16}/>
    <Round y={7.65} r={0.08} r2={0.18} h={0.52} c={PH.gold} s={10}/>

    {/* === SOUTH CEREMONIAL ENTRANCE, PORTICO & GLOWING </> CODE EMBLEM === */}
    <Steps z={5.32} w={2.8}/>
    <Door y={1.32} z={4.48} w={1.74} c={PH.cyan}/>
    <Block y={2.34} z={4.78} w={3.4} h={0.16} d={1.15} c={PH.narra}/>
    <Block y={2.44} z={5.34} w={3.45} h={0.08} d={0.08} c={PH.cyan}/>
    <Block y={3.85} z={4.72} w={2.95} h={1.48} d={0.28} c={PH.glassDark}/>
    <group position={[0,3.85,4.9]}>
      {[-1,1].map(s=><group key={s}>
        <Block x={s*0.68} y={0.19} w={0.62} h={0.12} d={0.09} c={PH.cyan} rz={-s*0.66}/>
        <Block x={s*0.68} y={-0.19} w={0.62} h={0.12} d={0.09} c={PH.cyan} rz={s*0.66}/>
      </group>)}
      <Block w={0.11} h={0.96} d={0.08} c={PH.cyan} rz={-0.27}/>
    </group>
  </>;
}

function Tech({kind}:{kind:'lab'|'office'}) {
  return <>
    <Block y={0.17} w={kind==='office'?14.2:9.3} h={0.3} d={kind==='office'?10.2:6.7} c={PH.plinth}/>
    {kind==='office'?<>
      {/* === BGC / MAKATI FILIPINO TROPICAL SKYSCRAPER (14.2 x 10.2, soaring to y = 21.8) === */}
      {/* Arrival Forecourt Reflecting Basins & Tropical Palms */}
      {[-4.35,4.35].map((fx,fi)=><group key={'of'+fx}>
        <Block x={fx} y={0.34} z={4.35} w={2.9} h={0.14} d={1.15} c={PH.ivory}/>
        <Block x={fx} y={0.42} z={4.35} w={2.55} h={0.05} d={0.85} c={PH.water} shadow={false}/>
        <TropicalPalm x={fx+(fi===0?-1.95:1.95)} y={0.32} z={4.35} s={0.78}/>
      </group>)}

      {/* 3-Story Travertine & Adobe Silong Lobby Podium */}
      <Block y={1.82} z={-0.35} w={13.0} h={3.02} d={8.0} c={PH.glassTeal}/>
      <Block y={1.82} z={3.68} w={11.8} h={2.35} d={0.1} c={PH.mallGlassLight} shadow={false}/>
      <Block y={1.82} z={-4.38} w={11.8} h={2.35} d={0.1} c={PH.mallGlassLight} shadow={false}/>
      {[-6.2,-4.15,-2.1,2.1,4.15,6.2].map(px=><group key={'op'+px}>
        <Block x={px} y={1.82} z={3.72} w={0.26} h={3.05} d={0.28} c={PH.ivory}/>
        <Block x={px} y={1.82} z={-4.42} w={0.26} h={3.05} d={0.28} c={PH.ivory}/>
      </group>)}
      <Block y={3.34} z={-0.35} w={13.45} h={0.1} d={8.45} c={PH.narra}/>
      <Block y={3.46} z={-0.35} w={13.55} h={0.2} d={8.55} c={PH.ivory}/>
      <Block y={3.6} z={-0.35} w={13.35} h={0.1} d={8.35} c={PH.roofDark}/>

      {/* Grand Narra-Soffit Corporate Porte-Cochère */}
      <Door z={3.72} y={1.22} w={2.6} c={PH.kamagong}/>
      <Block y={2.74} z={4.32} w={6.4} h={0.08} d={1.45} c={PH.narra}/>
      <Block y={2.88} z={4.32} w={6.6} h={0.22} d={1.6} c={PH.ivory}/>
      <Block y={3.04} z={4.32} w={6.72} h={0.08} d={1.7} c={PH.gold}/>

      {/* Asymmetric Stepped Executive Shoulders with Molave Brise-Soleil & Sky Gardens */}
      {[[-4.25,6.8,6],[4.25,8.6,8]].map(([sx,sh,fl],si)=><group key={'sh'+si} position={[sx,0,-0.45]}>
        <Curtain w={4.05} d={6.1} h={sh} base={3.62} tint={PH.mallGlass} frame={PH.ivory} floors={fl}/>
        {/* Vertical Molave Brise-Soleil sun-shading louvers on front & rear */}
        <BriseSoleil y={3.62+sh/2} z={3.14} w={3.8} h={sh-0.2} d={0.16} count={8} c={PH.molave}/>
        <BriseSoleil y={3.62+sh/2} z={-3.14} w={3.8} h={sh-0.2} d={0.16} count={8} c={PH.molave}/>
        {/* Travertine Corner Fins */}
        {[-2.04,2.04].flatMap(fx=>[-3.06,3.06].map(fz=>(
          <Block key={fx+':'+fz} x={fx} z={fz} y={3.62+sh/2} w={0.22} h={sh+0.25} d={0.22} c={PH.ivory}/>
        )))}
        {/* Lush Tropical Sky-Garden Terrace with Narra Deck & Pergola */}
        <Block y={3.68+sh} w={3.85} h={0.12} d={5.85} c={PH.lawn} shadow={false}/>
        <Block y={3.74+sh} z={0.85} w={3.1} h={0.08} d={2.8} c={PH.narra} shadow={false}/>
        {[-0.85,0,0.85].map(dz=><Block key={'sp'+dz} y={4.28+sh} z={0.85+dz} w={2.85} h={0.07} d={0.09} c={PH.kamagong}/>)}
        {[-1.25,1.25].flatMap(dx=>[-1.05,1.05].map(dz=><Block key={dx+':'+dz} x={dx} y={3.98+sh} z={0.85+dz} w={0.08} h={0.56} d={0.08} c={PH.kamagong}/>))}
        <TropicalPalm x={0} y={3.74+sh} z={-1.65} s={0.72}/>
      </group>)}

      {/* === SOARING CENTRAL SUPERTALL CORE WITH GOLD-FRAMED SKY-LOBBY === */}
      <Curtain x={0} z={-0.45} w={5.6} d={6.0} h={7.55} base={3.62} tint={PH.glassDark} frame={PH.ivory} floors={6}/>
      <BriseSoleil y={7.4} z={2.64} w={5.2} h={7.2} d={0.16} count={10} c={PH.brass}/>
      {/* Double-Height Glowing Capiz-Gold Sky-Lobby Belt */}
      <Block y={11.82} z={-0.45} w={5.4} h={1.2} d={5.8} c={PH.capiz} shadow={false}/>
      <Block y={11.22} z={-0.45} w={5.88} h={0.2} d={6.28} c={PH.ivory}/>
      <Block y={12.48} z={-0.45} w={5.88} h={0.2} d={6.28} c={PH.ivory}/>
      <Block y={12.6} z={-0.45} w={5.95} h={0.08} d={6.35} c={PH.gold}/>
      {/* Upper Tapered Shaft */}
      <Curtain x={0} z={-0.45} w={4.65} d={4.85} h={4.6} base={12.62} tint={PH.glassDark} frame={PH.ivory} floors={4}/>
      {[-2.84,2.84].flatMap(x=>[-3.48,2.58].map(z=><Block key={'cf'+x+':'+z} x={x} z={z} y={8.15} w={0.28} h={9.15} d={0.28} c={PH.ivory}/>))}
      {[-2.36,2.36].flatMap(x=>[-2.9,2.0].map(z=><Block key={'uf'+x+':'+z} x={x} z={z} y={15.1} w={0.24} h={5.1} d={0.24} c={PH.ivory}/>))}

      {/* === FILIPINO PAROL / CAPIZ-INSPIRED GLOWING GOLDEN LANTERN CROWN === */}
      <Block y={17.34} z={-0.45} w={4.92} h={0.22} d={5.12} c={PH.ivory}/>
      <Block y={18.25} z={-0.45} w={3.65} h={1.65} d={3.75} c={PH.capiz} shadow={false}/>
      <BriseSoleil y={18.25} z={1.5} w={3.5} h={1.65} d={0.14} count={7} orientation="solihiya" c={PH.gold}/>
      <BriseSoleil y={18.25} z={-2.4} w={3.5} h={1.65} d={0.14} count={7} orientation="solihiya" c={PH.gold}/>
      <BriseSoleil x={1.9} y={18.25} z={-0.45} w={3.6} h={1.65} d={0.14} ry={Math.PI/2} count={7} orientation="solihiya" c={PH.gold}/>
      <BriseSoleil x={-1.9} y={18.25} z={-0.45} w={3.6} h={1.65} d={0.14} ry={Math.PI/2} count={7} orientation="solihiya" c={PH.gold}/>
      <Block y={19.22} z={-0.45} w={4.0} h={0.2} d={4.1} c={PH.ivory}/>
      <HipRoof y={19.34} z={-0.45} w={3.7} d={3.8} h={0.8} c={PH.roofBronze} eave={0.48} trim={PH.gold} ridge={PH.goldBright} soffit={PH.narra} rafters={false}/>
      <Round y={20.95} z={-0.45} r={0.055} r2={0.16} h={1.7} c={PH.gold} s={8}/>
    </>:<>
      {/* Filipino Tropical Modernist Research Lab (campuslab & researchlab) */}
      <Curtain x={-2.44} z={0.32} w={3.85} d={4.9} h={4.1} tint={PH.glass} frame={PH.ivory} floors={3}/>
      <Curtain x={1.45} z={-0.95} w={5.2} d={4.05} h={4.95} tint={PH.mallGlass} frame={PH.ivory} floors={3}/>
      {/* Vertical Molave Brise-Soleil Sun Screens */}
      <BriseSoleil x={-2.44} y={2.45} z={2.84} w={3.5} h={3.8} d={0.15} count={7} c={PH.molave}/>
      <Block x={0.18} y={2.95} z={1.05} w={2.3} h={5.35} d={2.88} c={PH.plaster}/>
      <Block x={0.18} y={3.1} z={2.55} w={1.72} h={4.55} d={0.14} c={PH.glassTeal}/>
      <Block x={0.18} y={3.1} z={2.66} w={0.18} h={4.62} d={0.12} c={PH.cyan}/>
      <Block x={0.18} y={5.64} z={1.05} w={2.75} h={0.1} d={3.2} c={PH.narra}/>
      <Block x={0.18} y={5.76} z={1.05} w={2.85} h={0.18} d={3.3} c={PH.cyan}/>
      {/* Observatory Dome harmonized in ivory & bronze */}
      <Round x={1.95} z={-0.95} y={5.75} r={1.55} h={0.85} c={PH.limestone} s={20}/>
      <mesh position={[1.95,6.15,-0.95]} material={material(PH.ivory)} castShadow>
        <sphereGeometry args={[1.52,20,12,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Block x={1.95} y={6.95} z={-0.18} w={0.36} h={1.15} d={1.45} rx={0.42} c={PH.cyan}/>
      <Round x={-2.45} z={0.25} y={4.75} r={0.52} r2={0.68} h={0.55} c={PH.kamagong}/>
      <mesh position={[-2.45,5.35,0.25]} rotation={[-0.48,0,0.65]} material={material(PH.limestone)} castShadow><sphereGeometry args={[0.85,14,8,0,Math.PI*2,0,Math.PI/2]}/></mesh>
      <Round x={-2.45} z={0.25} y={6.25} r={0.05} h={0.65} c={PH.gold}/>
      <Door x={0.16} z={2.56} c={PH.cyan}/>
    </>}
    <Steps z={4.32} w={3.2}/>
  </>;
}

function Library() {
  // Filipino Heritage / Modernist Library (mounted at scale [1.3, 1.3, 1.45] inside 10 x 12)
  // Local envelope strictly <= 7.5w x 8.0d -> scaled <= 9.75 x 11.6
  return <>
    {/* Coral-stone stepped terrace plinth */}
    <Block y={0.24} w={7.3} h={0.44} d={5.3} c={PH.adobe}/>
    {/* Ground-floor shaded coral-stone arched cloister */}
    <Block y={1.18} w={6.7} h={1.5} d={4.4} c={PH.coral}/>
    {[-2.8,-1.4,1.4,2.8].map(px=><group key={'lp'+px}>
      <Block x={px} y={1.18} z={2.28} w={0.28} h={1.5} d={0.28} c={PH.limestone}/>
      <Block x={px} y={1.18} z={-2.28} w={0.28} h={1.5} d={0.28} c={PH.limestone}/>
    </group>)}
    <Door z={2.26} y={1.2} w={1.55} c={PH.kamagong}/>
    {/* Cantilevered 2nd-Floor Capiz Reading Gallery (narra beam + ivory walls) */}
    <Block y={1.98} w={7.15} h={0.14} d={4.95} c={PH.narra}/>
    <Block y={2.92} w={6.95} h={1.74} d={4.7} c={PH.plaster}/>
    <Block y={3.82} w={7.15} h={0.14} d={4.9} c={PH.kamagong}/>
    {/* Wrap-around glowing Capiz reading windows with ventanillas */}
    {[-2.25,-0.75,0.75,2.25].map((wx,i)=><group key={'lf'+wx}>
      <CapizWindow x={wx} y={2.98} z={2.38} w={0.96} h={1.06} pane={i%2===0?PH.capiz:PH.capizAmber} ventanilla/>
      <CapizWindow x={wx} y={2.98} z={-2.38} w={0.96} h={1.06} ry={Math.PI} pane={i%2===1?PH.capiz:PH.capizAmber} ventanilla/>
    </group>)}
    {[-1,1].map(side=>[-1.2,0,1.2].map((wz,i)=>(
      <CapizWindow key={side+':'+wz} x={side*3.5} y={2.98} z={wz} w={0.86} h={1.06} ry={side*Math.PI/2} pane={i===1?PH.capiz:PH.capizAmber} ventanilla/>
    )))}
    {/* Projecting front reading portico & gable */}
    <Block y={2.35} z={2.48} w={3.15} h={3.1} d={0.92} c={PH.plaster}/>
    <CapizWindow x={0} y={3.02} z={2.96} w={1.95} h={1.1} pane={PH.capiz} ventanilla/>
    <Gable y={3.92} z={2.5} w={3.45} d={1.18} h={0.8} c={PH.teja} ends={PH.ivory} eave={0.28} ridge={PH.kamagong}/>
    {/* Dramatic Tiered Deep-Eaved Terracotta Teja Hip Roof */}
    <HipRoof y={3.9} w={6.7} d={4.5} h={1.55} c={PH.teja} eave={0.78} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>
    {/* Illuminated Octagonal Capiz Clerestory Cupola Lantern */}
    <Round y={5.45} r={1.22} h={0.68} c={PH.capiz} s={8}/>
    <Round y={5.45} r={1.26} h={0.14} c={PH.kamagong} s={8}/>
    <Round y={5.84} r={1.38} h={0.12} c={PH.narra} s={8}/>
    <Round y={6.18} r={0.16} r2={1.32} h={0.62} c={PH.tejaDark} s={8}/>
    <Round y={6.6} r={0.07} h={0.34} c={PH.gold} s={8}/>
    <Steps z={3.58} w={3.2}/>
  </>;
}

function Workshop() {
  // Contemporary Filipino Makerspace / Artisan Studio (within 10.0w x 8.3d)
  return <>
    {/* Adobe / Coral-Stone Staging Terrace */}
    <Block y={0.16} w={10.0} h={0.32} d={8.2} c={PH.coral}/>
    {/* Main Two-Story Timber & Adobe Artisan Hall */}
    <Block x={-0.35} y={1.55} z={-0.65} w={8.2} h={2.5} d={5.2} c={PH.adobe}/>
    <Block x={-0.35} y={2.86} z={-0.65} w={8.55} h={0.16} d={5.6} c={PH.narra}/>
    {/* Two Wide Open Artisan Workshop Bays (glowing interior + slatted timber shutter) */}
    {[-2.4,0.6].map((bx,idx)=><group key={'bay'+bx} position={[bx,0,2.0]}>
      <Block y={1.32} w={2.4} h={2.0} d={0.16} c={PH.kamagong}/>
      {idx===0 ? <>
        <Block y={1.15} z={0.06} w={2.1} h={1.58} d={0.08} c={PH.capiz} shadow={false}/>
        <Block y={2.05} z={0.09} w={2.14} h={0.34} d={0.06} c={PH.molave}/>
      </> : indices(5).map(i=><Block key={i} y={0.58+i*0.32} z={0.09} w={2.1} h={0.22} d={0.06} c={i===3?PH.capizAmber:PH.molave}/>)}
    </group>)}
    <Door x={2.85} z={2.0} y={1.2} w={1.05} c={PH.kamagong}/>
    {/* Front Shaded Work Veranda (Silong) with Narra Posts & Outdoor Workbench */}
    <Block x={-0.35} y={2.36} z={2.65} w={8.4} h={0.12} d={1.45} c={PH.narra}/>
    <Block x={-0.35} y={2.46} z={2.65} w={8.6} h={0.08} d={1.6} c={PH.tejaDark}/>
    {[-4.1,-1.5,1.1,3.4].map(px=><Block key={'vp'+px} x={px} y={1.32} z={3.25} w={0.16} h={2.05} d={0.16} c={PH.kamagong}/>)}
    <Block x={-3.1} y={0.62} z={2.85} w={1.65} h={0.1} d={0.62} c={PH.bamboo}/>
    <Block x={-3.1} y={0.44} z={2.85} w={1.45} h={0.32} d={0.48} c={PH.narra}/>
    {/* Stacked Artisan Timber Planks in Yard */}
    <group position={[3.3,0,2.85]}>
      <Block y={0.42} w={1.45} h={0.2} d={0.72} c={PH.bamboo}/>
      <Block y={0.64} w={1.32} h={0.18} d={0.62} c={PH.molave}/>
    </group>
    {/* Upper Makerspace Studio Loft wrapped in Solihiya Timber Louver Screens */}
    <Block x={-0.35} y={3.92} z={-0.65} w={7.8} h={1.96} d={4.8} c={PH.plaster}/>
    <Block x={-0.35} y={3.92} z={1.78} w={7.0} h={1.45} d={0.08} c={PH.glassTeal} shadow={false}/>
    <Block x={-0.35} y={3.92} z={-3.08} w={7.0} h={1.45} d={0.08} c={PH.capiz} shadow={false}/>
    <BriseSoleil x={-0.35} y={3.92} z={1.86} w={7.2} h={1.6} d={0.15} count={11} orientation="solihiya" c={PH.molave}/>
    {[-2.4,-0.35,1.7].map((wx,i)=><CapizWindow key={'rw'+wx} x={wx} y={1.55} z={-3.28} w={0.95} h={1.0} ry={Math.PI} pane={i===1?PH.capiz:PH.capizAmber} ventanilla={false}/>)}
    {/* Sawtooth Tropical Clerestory Roof (3 pitched terracotta bays with glowing clerestory vents) */}
    {[-2.95,-0.35,2.25].map((sx,i)=><group key={'st'+i} position={[sx,4.96,-0.65]}>
      <Block y={0.65} x={-0.12} w={2.65} h={0.14} d={5.45} rz={-0.44} c={PH.teja}/>
      <Block y={0.56} x={-0.12} w={2.5} h={0.07} d={5.25} rz={-0.44} c={PH.narra} shadow={false}/>
      <Block y={0.62} x={1.05} w={0.1} h={1.08} d={5.0} c={PH.capiz} shadow={false}/>
      <Block y={1.18} x={1.08} w={0.28} h={0.1} d={5.5} c={PH.kamagong}/>
    </group>)}
    {/* Compact Timber & Steel Yard Hoist Mast on East Corner */}
    <group position={[4.15,0,-1.45]}>
      <Block y={0.52} w={0.95} h={0.55} d={0.95} c={PH.adobe}/>
      <Block y={3.85} w={0.22} h={6.4} d={0.22} c={PH.molave}/>
      <Block x={-1.1} y={6.75} w={2.6} h={0.2} d={0.22} c={PH.gold}/>
      <Block x={-2.1} y={5.95} w={0.05} h={1.45} d={0.05} c={PH.kamagong}/>
      <Block x={-2.1} y={5.2} w={1.15} h={0.16} d={0.16} c={PH.teja}/>
    </group>
  </>;
}

function Post() {
  // Manila Central Post Office (Juan Arellano Neoclassical landmark)
  // Strictly within 11.0w x 8.8d, facing South (+Z)
  return <>
    {/* Grand Stepped Travertine Terrace Plinth */}
    <Block y={0.21} w={11.0} h={0.42} d={8.6} c={PH.plinth}/>
    <Block y={0.45} w={10.5} h={0.14} d={6.8} c={PH.ivory}/>

    {/* Main Symmetrical Two-Story Neoclassical Postal Hall */}
    <Block y={2.55} z={-0.65} w={10.1} h={4.1} d={5.3} c={PH.limestone}/>
    <Block y={2.45} z={-0.65} w={10.4} h={0.18} d={5.55} c={PH.ivory}/>
    <Block y={4.65} z={-0.65} w={10.55} h={0.24} d={5.7} c={PH.ivory}/>
    <Block y={4.92} z={-0.65} w={10.25} h={0.3} d={5.4} c={PH.limestone}/>

    {/* Symmetrical Projecting Corner Pylons with Art Deco Gold Reliefs */}
    {[-4.35,4.35].map(px=><group key={'pylon'+px}>
      <Block x={px} y={2.58} z={2.12} w={1.65} h={4.18} d={0.62} c={PH.ivory}/>
      <Block x={px} y={3.85} z={2.45} w={0.95} h={0.42} d={0.08} c={PH.gold}/>
      <Window x={px} y={1.58} z={2.42} w={0.78} h={1.25} c={PH.capizAmber}/>
      <Window x={px} y={3.1} z={2.42} w={0.78} h={0.85} c={PH.capiz}/>
    </group>)}

    {/* Signature Wide 8-Column Ionic Colonnade Loggia (Manila Post Office icon!) */}
    <Block y={0.58} z={2.55} w={7.6} h={0.34} d={1.85} c={PH.ivory}/>
    <Steps z={4.02} w={6.2} y={0.14}/>
    {[-3.15,-2.25,-1.35,-0.45,0.45,1.35,2.25,3.15].map(cx=><group key={'col'+cx} position={[cx,0,2.78]}>
      <Block y={0.88} w={0.36} h={0.26} d={0.36} c={PH.ivory}/>
      <Round y={2.55} r={0.135} r2={0.165} h={3.12} c={PH.ivory} s={12}/>
      <Block y={4.18} w={0.4} h={0.2} d={0.4} c={PH.gold}/>
    </group>)}
    {/* Recessed Loggia Entrances & Warm Capiz Hall Windows */}
    <Door x={0} z={2.02} y={1.55} w={1.95} c={PH.kamagong}/>
    {[-2.2,-1.1,1.1,2.2].map(wx=><Window key={'pl'+wx} x={wx} y={1.55} z={2.02} w={0.68} h={1.32} c={PH.capiz}/>)}
    {[-2.2,0,2.2].map(wx=><Window key={'pu'+wx} x={wx} y={3.48} z={2.02} w={0.92} h={1.3} c={PH.capiz}/>)}
    {/* Grand Entablature & Golden Postal Crest */}
    <Block y={4.44} z={2.48} w={7.8} h={0.4} d={1.4} c={PH.ivory}/>
    <Block y={4.98} z={2.45} w={7.9} h={0.56} d={1.35} c={PH.plaster}/>
    <Block y={4.98} z={3.15} w={1.85} h={0.44} d={0.12} c={PH.gold}/>
    <Block y={4.98} z={3.22} w={1.25} h={0.28} d={0.06} c={PH.capiz} shadow={false}/>

    {/* Rear & Side Windows */}
    {[-3.8,-1.9,0,1.9,3.8].map(rx=><group key={'rf'+rx}>
      <Window x={rx} y={1.55} z={-3.32} w={0.78} h={1.22} c={PH.capizAmber}/>
      <Window x={rx} y={3.48} z={-3.32} w={0.82} h={1.32} c={PH.capiz}/>
    </group>)}
    {[-1,1].map(side=><group key={'sw'+side} position={[side*5.06,0,-0.65]} rotation={[0,side*Math.PI/2,0]}>
      {[-1.5,0,1.5].map((sz,i)=><group key={i}>
        <Window x={sz} y={1.55} z={0} w={0.75} h={1.2} c={PH.capizAmber}/>
        <Window x={sz} y={3.48} z={0} w={0.75} h={1.3} c={PH.capiz}/>
      </group>)}
    </group>)}

    {/* Iconic Manila Post Office Stepped Rectangular Bronze-Slate Roof Crown */}
    <HipRoof y={5.1} z={-0.65} w={9.8} d={5.1} h={1.25} c={PH.roofBronze} eave={0.62} trim={PH.roofDark} ridge={PH.gold} soffit={PH.ivory} rafters={false}/>
    {/* Glowing Clerestory Frieze & Stepped Attic Cap */}
    <Block y={6.32} z={-0.65} w={4.4} h={0.58} d={2.4} c={PH.ivory}/>
    <Block y={6.32} z={-0.65} w={4.48} h={0.34} d={2.48} c={PH.capiz} shadow={false}/>
    <HipRoof y={6.64} z={-0.65} w={4.3} d={2.3} h={0.72} c={PH.roofDark} eave={0.36} trim={PH.gold} ridge={PH.goldBright} soffit={PH.ivory} rafters={false}/>
    <Round y={7.6} z={-0.65} r={0.07} h={0.5} c={PH.goldBright} s={8}/>

    {/* Cheek Lantern Pedestals & Heritage Mail Vans */}
    {[-3.45,3.45].map(sx=><group key={'cw'+sx} position={[sx,0,3.55]}>
      <Block y={0.62} w={0.54} h={0.86} d={0.95} c={PH.ivory}/>
      <Round y={1.2} r={0.18} h={0.26} c={PH.capiz} s={10}/>
    </group>)}
    {[-4.65,4.65].map((vx,i)=><group key={'van'+i} position={[vx,0.42,3.45]} rotation={[0,i?Math.PI/2:-Math.PI/2,0]}>
      <Block y={0.32} w={0.82} h={0.62} d={1.48} c={PH.ivory}/>
      <Block y={0.32} w={0.85} h={0.14} d={1.42} c={PH.teja}/>
      <Block y={0.44} z={0.42} w={0.76} h={0.28} d={0.46} c={PH.glassTeal}/>
    </group>)}
  </>;
}

function University() {
  // Philippine Heritage University Campus (UST Main Building + UP Palma Hall inspired)
  // Mounted at scale [1.13, 1.04, 1.14] inside 33.4 x 19.4
  return <group scale={[1.13,1.04,1.14]}>
    {/* === CAMPUS CORAL-STONE & LIMESTONE PLINTH & QUADRANGLE === */}
    <Block y={0.14} w={29.4} h={0.26} d={17.0} c={PH.plinth}/>
    <Block y={0.29} z={2.05} w={17.0} h={0.08} d={11.8} c={PH.lawn} shadow={false}/>
    <Block y={0.34} z={2.55} w={3.6} h={0.06} d={11.4} c={PH.limestone} shadow={false}/>
    <Block y={0.34} z={2.0} w={17.0} h={0.06} d={1.85} c={PH.limestone} shadow={false}/>
    <Round y={0.35} z={2.0} r={2.85} h={0.07} c={PH.plaster} s={28}/>

    {/* Central Reflecting Pool & Philippine Heritage Academic Obelisk Monument */}
    <Block y={0.42} z={2.0} w={2.5} h={0.16} d={5.6} c={PH.limestone}/>
    <Block y={0.51} z={2.0} w={2.12} h={0.05} d={5.22} c={PH.water} shadow={false}/>
    <Round y={0.48} z={2.0} r={1.55} h={0.24} c={PH.ivory} s={20}/>
    <Round y={0.61} z={2.0} r={1.25} h={0.08} c={PH.water} s={20}/>
    <Block y={0.96} z={2.0} w={0.72} h={0.68} d={0.72} c={PH.ivory}/>
    <Round y={1.82} z={2.0} r={0.08} r2={0.28} h={1.22} c={PH.ivory} s={4}/>
    <Round y={2.52} z={2.0} r={0.16} h={0.22} c={PH.goldBright} s={10}/>

    {/* Quad Hedges, Benches & Tropical Trees */}
    {[-1,1].map(side=><group key={'qh'+side}>
      <Block x={side*5.2} y={0.48} z={5.4} w={4.4} h={0.32} d={0.38} c={PH.hedge}/>
      <Block x={side*5.2} y={0.48} z={-0.65} w={4.4} h={0.32} d={0.38} c={PH.hedge}/>
      <Block x={side*3.25} y={0.52} z={2.0} w={0.34} h={0.24} d={1.35} c={PH.narra}/>
      <TropicalPalm x={side*5.6} y={0.3} z={-1.15} s={0.95}/>
      <group position={[side*5.6,0.3,4.95]}>
        <Round y={0.52} r={0.09} h={0.9} c={PH.narra} s={6}/>
        <mesh position={[0,1.22,0]} material={material(PH.bougainvillea)} castShadow><icosahedronGeometry args={[0.6,1]}/></mesh>
      </group>
    </group>)}

    {/* South Ceremonial Gate & Flagpoles (Philippine blue/red/gold inspired) */}
    {[-1,1].map(side=><group key={'sg'+side}>
      <Block x={side*3.65} y={1.08} z={8.12} w={0.78} h={1.85} d={0.78} c={PH.ivory}/>
      <Block x={side*3.65} y={2.06} z={8.12} w={0.92} h={0.14} d={0.92} c={PH.coral}/>
      <Round x={side*3.65} y={2.32} z={8.12} r={0.22} h={0.3} c={PH.capiz} s={10}/>
      <Round x={side*3.65} y={2.52} z={8.12} r={0.1} r2={0.24} h={0.16} c={PH.gold} s={10}/>
      <Block x={side*6.15} y={0.56} z={8.15} w={4.2} h={0.56} d={0.28} c={PH.coral}/>
      <Block x={side*6.15} y={0.86} z={8.15} w={4.3} h={0.08} d={0.34} c={PH.ivory}/>
      <group position={[side*4.85,0.28,7.45]}>
        <Round y={2.25} r={0.05} h={4.5} c={PH.ivory} s={8}/>
        <Round y={4.56} r={0.1} h={0.12} c={PH.gold} s={8}/>
        <Block x={0.44} y={4.06} w={0.84} h={0.22} d={0.05} c="#2f5fa8"/>
        <Block x={0.44} y={3.84} w={0.84} h={0.22} d={0.05} c="#c4453c"/>
        <Block x={0.12} y={3.95} w={0.2} h={0.44} d={0.06} c={PH.ivory}/>
      </group>
    </group>)}

    {/* === MAIN NORTH ACADEMIC HALL: UST MAIN BUILDING INSPIRED === */}
    <group position={[0,0,-4.95]}>
      {/* Coral-stone arched ground cloister + ivory limestone upper floors */}
      <Block y={1.38} w={11.4} h={2.25} d={6.2} c={PH.coral}/>
      <Block y={4.28} w={11.1} h={3.55} d={5.95} c={PH.plaster}/>
      <Block y={2.54} w={11.85} h={0.2} d={6.55} c={PH.ivory}/>
      <Block y={6.12} w={12.0} h={0.26} d={6.65} c={PH.ivory}/>
      <HipRoof y={6.28} w={11.0} d={5.9} h={1.5} c={PH.teja} eave={0.75} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>
      {/* Classical Corner Pilasters */}
      {[-5.35,-3.65,3.65,5.35].flatMap(px=>[-2.92,2.92].map(pz=>(
        <Block key={px+':'+pz} x={px} y={3.85} z={pz} w={0.34} h={4.75} d={0.34} c={PH.ivory}/>
      )))}
      {/* Flanking Capiz Academic Windows */}
      {[-4.5,4.5].map(wx=><group key={'rw'+wx}>
        <CapizWindow x={wx} y={1.42} z={3.12} w={0.95} h={1.1} pane={PH.capiz} ventanilla={false}/>
        <CapizWindow x={wx} y={4.35} z={3.0} w={1.0} h={1.65} pane={PH.capiz} ventanilla/>
        <CapizWindow x={wx} y={4.35} z={-3.0} w={1.0} h={1.65} ry={Math.PI} pane={PH.capizAmber} ventanilla/>
      </group>)}
      {/* Grand 6-Column Classical Portico with Terracotta Pediment */}
      <Block y={0.48} z={3.95} w={7.6} h={0.54} d={2.15} c={PH.coral}/>
      <Steps z={5.05} w={5.6} y={0.22}/>
      {[-3.2,-1.92,-0.64,0.64,1.92,3.2].map(cx=><group key={'col'+cx} position={[cx,0,4.72]}>
        <Block y={0.86} w={0.44} h={0.24} d={0.44} c={PH.ivory}/>
        <Round y={3.18} r={0.17} r2={0.21} h={4.4} c={PH.ivory} s={12}/>
        <Block y={5.46} w={0.46} h={0.2} d={0.46} c={PH.gold}/>
      </group>)}
      <Door z={3.08} y={1.52} w={2.35} c={PH.kamagong}/>
      {[-1.95,0,1.95].map(px=><CapizWindow key={'pw'+px} x={px} y={4.25} z={3.04} w={0.96} h={1.55} pane={PH.capiz} ventanilla/>)}
      <Block y={5.74} z={3.92} w={7.85} h={0.42} d={2.35} c={PH.ivory}/>
      <Gable y={5.95} z={3.92} w={7.95} d={2.45} h={1.38} c={PH.teja} ends={PH.limestone} eave={0.32} ridge={PH.kamagong}/>
      <Round y={6.52} z={5.14} r={0.44} h={0.1} c={PH.gold} s={16} rx={Math.PI/2}/>

      {/* === UST-INSPIRED 4-FACED HERITAGE CLOCK & BELFRY TOWER (peak ~13.7 local = 14.25 world) === */}
      <Block y={7.9} w={3.5} h={2.2} d={3.5} c={PH.plaster}/>
      <Block y={9.06} w={3.8} h={0.22} d={3.8} c={PH.ivory}/>
      {/* 4 Glowing Heritage Clock Faces */}
      {[0,Math.PI/2,-Math.PI/2,Math.PI].map(a=><group key={'ck'+a} position={[0,8.1,0]} rotation={[0,a,0]}>
        <Round z={1.78} r={0.62} h={0.1} c={PH.kamagong} rx={Math.PI/2} s={16}/>
        <Round z={1.84} r={0.5} h={0.07} c={PH.capiz} rx={Math.PI/2} s={16}/>
        <Block z={1.9} y={0.12} w={0.05} h={0.28} d={0.03} c={PH.kamagong} shadow={false}/>
        <Block z={1.9} x={0.1} w={0.22} h={0.05} d={0.03} c={PH.kamagong} shadow={false}/>
      </group>)}
      {/* Open Arched Belfry Lantern */}
      <Block y={10.1} w={2.5} h={1.8} d={2.5} c={PH.limestone}/>
      <Block y={10.1} w={2.58} h={1.1} d={1.45} c={PH.capiz} shadow={false}/>
      <Block y={10.1} w={1.45} h={1.1} d={2.58} c={PH.capiz} shadow={false}/>
      <Block y={11.08} w={2.85} h={0.2} d={2.85} c={PH.ivory}/>
      {/* Terracotta Stepped Spire & Gold Finial */}
      <Round y={11.98} r={0.3} r2={1.7} h={1.6} c={PH.teja} s={4} ry={Math.PI/4}/>
      <Round y={13.18} r={0.06} r2={0.14} h={0.92} c={PH.gold} s={8}/>
      <Round y={13.68} r={0.16} h={0.16} c={PH.goldBright} s={10}/>
    </group>

    {/* === CONNECTING NORTH HERITAGE GALLERIES (East & West) === */}
    {[-1,1].map(side=><group key={'ng'+side} position={[side*8.6,0,-5.15]}>
      <Block y={1.32} w={6.2} h={2.12} d={5.1} c={PH.coral}/>
      <Block y={3.82} w={6.05} h={2.92} d={4.95} c={PH.plaster}/>
      <Block y={2.42} w={6.45} h={0.18} d={5.35} c={PH.ivory}/>
      <Block y={5.34} w={6.55} h={0.22} d={5.45} c={PH.ivory}/>
      <HipRoof y={5.48} w={6.2} d={5.1} h={1.2} c={PH.teja} eave={0.62} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>
      {[-1.75,0,1.75].map(gx=><group key={gx}>
        <CapizWindow x={gx} y={1.36} z={2.58} w={0.82} h={0.98} pane={PH.capizAmber} ventanilla={false}/>
        <CapizWindow x={gx} y={3.92} z={2.52} w={0.88} h={1.38} pane={PH.capiz} ventanilla/>
        <CapizWindow x={gx} y={3.92} z={-2.52} w={0.88} h={1.38} ry={Math.PI} pane={PH.capizAmber} ventanilla/>
      </group>)}
    </group>)}

    {/* === ELEVATED NARRA-SOFFIT SKYBRIDGES === */}
    {[-1,1].map(side=><group key={'sb'+side} position={[side*8.75,0,-1.45]}>
      <Block y={3.35} w={2.4} h={1.48} d={2.2} c={PH.mallGlass}/>
      <Block y={3.35} z={1.12} w={1.95} h={0.95} d={0.06} c={PH.capiz} shadow={false}/>
      <Block y={2.58} w={2.55} h={0.18} d={2.42} c={PH.narra}/>
      <Block y={4.16} w={2.55} h={0.18} d={2.42} c={PH.ivory}/>
      <Block y={4.32} w={2.35} h={0.1} d={2.15} c={PH.teja}/>
      {[-0.75,0.75].map(pz=><Round key={pz} z={pz} y={1.42} r={0.16} h={2.25} c={PH.limestone} s={10}/>)}
    </group>)}

    {/* === WEST & EAST ACADEMIC WINGS (UP Palma Hall tropical modernist inspired) === */}
    {[-1,1].map(side=><group key={'wing'+side} position={[side*11.6,0,1.6]}>
      <Block y={1.42} w={5.8} h={2.3} d={12.4} c={PH.adobe}/>
      <Block y={3.72} w={5.65} h={2.35} d={12.2} c={PH.plaster}/>
      <Block y={2.52} w={6.25} h={0.14} d={12.85} c={PH.narra}/>
      <Block y={2.64} w={6.32} h={0.14} d={12.92} c={PH.ivory}/>
      <Block y={4.98} w={6.35} h={0.22} d={12.95} c={PH.ivory}/>
      <Block y={5.24} w={6.1} h={0.24} d={12.6} c={PH.tejaDark}/>
      {/* Glazed Academic Bays + Molave Brise-Soleil Sun-Shading Fins */}
      <Block x={-side*2.86} y={1.42} w={0.12} h={1.75} d={11.0} c={PH.mallGlass} shadow={false}/>
      <Block x={-side*2.86} y={3.72} w={0.12} h={1.85} d={11.0} c={PH.mallGlass} shadow={false}/>
      <Block x={side*2.86} y={1.42} w={0.12} h={1.75} d={11.0} c={PH.mallGlass} shadow={false}/>
      <Block x={side*2.86} y={3.72} w={0.12} h={1.85} d={11.0} c={PH.mallGlass} shadow={false}/>
      <BriseSoleil x={-side*2.98} y={3.72} w={11.0} h={1.95} d={0.18} ry={Math.PI/2} count={12} c={PH.molave}/>
      <BriseSoleil x={side*2.98} y={3.72} w={11.0} h={1.95} d={0.18} ry={Math.PI/2} count={12} c={PH.molave}/>
      {[-4.2,-2.1,0,2.1,4.2].map((wz,wi)=><group key={wz}>
        <Block x={-side*2.92} y={1.42} z={wz} w={0.07} h={1.38} d={1.42} c={wi%2===0?PH.capiz:PH.mallGlassLight} shadow={false}/>
        <Block x={side*2.92} y={1.42} z={wz} w={0.07} h={1.38} d={1.42} c={wi%2===1?PH.capiz:PH.mallGlassLight} shadow={false}/>
      </group>)}
      {/* South Wing Entrance */}
      <Block y={2.56} z={6.18} w={4.4} h={4.35} d={0.16} c={PH.mallGlass} shadow={false}/>
      <Block y={3.78} z={6.26} w={3.65} h={1.65} d={0.08} c={PH.capiz} shadow={false}/>
      <Door z={6.24} y={1.35} w={1.65} c={PH.kamagong}/>
      <Block y={2.48} z={6.72} w={4.8} h={0.2} d={1.15} c={PH.ivory}/>
      <Block y={2.6} z={6.72} w={4.9} h={0.08} d={1.22} c={PH.teja}/>
      {[-2.1,2.1].map(cx=><Round key={'wc'+cx} x={cx} y={1.32} z={7.1} r={0.12} h={2.2} c={PH.ivory} s={8}/>)}
      {/* Rooftop Sky Garden */}
      <Block y={5.42} w={5.45} h={0.1} d={11.8} c={PH.lawn} shadow={false}/>
      <Block y={5.46} z={3.85} w={4.4} h={0.08} d={3.2} c={PH.narra} shadow={false}/>
      <TropicalPalm x={-1.4} y={5.48} z={4.15} s={0.72}/>
      <TropicalPalm x={1.4} y={5.48} z={4.15} s={0.68}/>

      {/* Crown Pavilions */}
      {side<0 ? (
        <group position={[0,5.42,-1.15]}>
          <Block y={0.92} w={4.55} h={1.75} d={6.8} c={PH.glass}/>
          <Block y={0.92} z={3.44} w={3.6} h={1.25} d={0.06} c={PH.capiz} shadow={false}/>
          <HipRoof y={1.84} w={4.6} d={6.8} h={0.95} c={PH.teja} eave={0.55} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>
          <Round y={2.78} z={-1.35} r={1.28} h={0.62} c={PH.limestone} s={18}/>
          <mesh position={[0,3.06,-1.35]} scale={[1,0.8,1]} material={material(PH.ivory)} castShadow>
            <sphereGeometry args={[1.22,18,12,0,Math.PI*2,0,Math.PI/2]}/>
          </mesh>
          <Block y={3.72} z={-0.75} w={0.28} h={0.85} d={1.1} rx={0.42} c={PH.cyan}/>
        </group>
      ) : (
        <group position={[0,5.42,-1.15]}>
          <Block y={0.92} w={4.55} h={1.75} d={6.8} c={PH.plaster}/>
          <Block y={0.92} w={4.65} h={1.32} d={6.1} c={PH.mallGlass}/>
          <Block y={0.92} z={3.44} w={3.6} h={1.25} d={0.06} c={PH.capiz} shadow={false}/>
          <HipRoof y={1.84} w={4.6} d={6.8} h={1.05} c={PH.teja} eave={0.55} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra}/>
          <Block y={2.88} w={2.4} h={0.34} d={4.2} c={PH.capiz} shadow={false}/>
          <Block y={3.08} w={2.58} h={0.1} d={4.4} c={PH.kamagong}/>
        </group>
      )}
    </group>)}
  </group>;
}

function MalacanangHall() {
  // Anchor civic reference: Malacañang Palace (Manila, Philippines)
  // Footprint: ~29.2w x 10.6d, facing South (+Z)
  const palaceWall=PH.plaster, palaceStone=PH.limestone, palaceTrim=PH.ivory;
  const mahogany=PH.kamagong, roofBronze=PH.roofBronze, roofTrim=PH.roofDark, gold=PH.gold;
  const lawn=PH.lawn, driveway='#d5ccb8', hedge=PH.hedge;
  return <>
    <Block y={0.14} w={29.2} h={0.28} d={10.6} c={PH.plinth}/>
    {[-1,1].map(side=><group key={'lawn'+side}>
      <Block x={side*9.8} y={0.3} z={3.25} w={8.8} h={0.08} d={3.7} c={lawn} shadow={false}/>
      <Block x={side*9.8} y={0.54} z={4.75} w={8.2} h={0.42} d={0.34} c={hedge}/>
      {[-2.8,0,2.8].map(dx=><group key={dx} position={[side*9.8+dx,0,3.4]}>
        <Round y={0.75} r={0.11} r2={0.15} h={0.85} c={mahogany} s={8}/>
        <mesh position={[0,1.42,0]} material={material(hedge)} castShadow>
          <sphereGeometry args={[0.56,10,8]}/>
        </mesh>
      </group>)}
    </group>)}
    <Block y={0.3} z={2.85} w={11.0} h={0.08} d={4.6} c={driveway} shadow={false}/>
    <Block y={0.31} z={4.85} w={5.6} h={0.08} d={0.9} c="#e4dccb" shadow={false}/>
    <Round y={0.36} z={4.35} r={0.95} h={0.12} c={palaceTrim} s={16}/>
    <Round y={0.43} z={4.35} r={0.75} h={0.08} c={lawn} s={16}/>
    <Round y={0.62} z={4.35} r={0.28} h={0.35} c={palaceStone} s={12}/>
    <Round y={0.88} z={4.35} r={0.14} h={0.22} c={gold} s={10}/>

    {[-1,1].map(side=><group key={'gate'+side}>
      <Block x={side*3.2} y={0.95} z={5.05} w={0.62} h={1.45} d={0.62} c={palaceTrim}/>
      <Block x={side*3.2} y={1.74} z={5.05} w={0.74} h={0.14} d={0.74} c={palaceStone}/>
      <Round x={side*3.2} y={1.98} z={5.05} r={0.2} h={0.28} c={PH.capiz} s={10}/>
      <Block x={side*8.9} y={0.56} z={5.08} w={10.8} h={0.62} d={0.26} c={palaceTrim}/>
      {[6.6,10.8,14.2].map(px=><group key={px} position={[side*px,0,5.08]}>
        <Block y={0.72} w={0.44} h={0.95} d={0.44} c={palaceTrim}/>
        <Round y={1.32} r={0.15} h={0.2} c={PH.capiz} s={8}/>
      </group>)}
      <group position={[side*4.6,0,4.55]}>
        <Round y={2.35} r={0.055} h={4.3} c={palaceTrim} s={8}/>
        <Round y={4.55} r={0.11} h={0.12} c={gold} s={8}/>
        <Block x={0.48} y={4.05} w={0.92} h={0.26} d={0.06} c="#2f5fa8"/>
        <Block x={0.48} y={3.79} w={0.92} h={0.26} d={0.06} c="#c4453c"/>
        <Block x={0.12} y={3.92} w={0.22} h={0.52} d={0.07} c={palaceTrim}/>
        <Block x={0.12} y={3.92} w={0.1} h={0.12} d={0.09} c={PH.goldBright}/>
      </group>
    </group>)}

    <Block y={1.35} z={-1.65} w={26.6} h={2.2} d={4.9} c={palaceStone}/>
    <Block y={3.8} z={-1.65} w={26.4} h={2.5} d={4.75} c={palaceWall}/>
    <Block y={2.48} z={-1.65} w={27.0} h={0.18} d={5.25} c={palaceTrim}/>
    <Block y={5.12} z={-1.65} w={27.2} h={0.24} d={5.35} c={palaceTrim}/>
    <Block y={5.36} z={-1.65} w={26.8} h={0.26} d={5.0} c={palaceWall}/>
    <Block y={5.62} z={-1.65} w={27.4} h={0.28} d={5.5} c={roofTrim}/>
    <Block y={6.02} z={-1.65} w={25.8} h={0.55} d={4.2} c={roofBronze}/>
    <Block y={6.42} z={-1.65} w={23.6} h={0.34} d={2.6} c={roofBronze}/>
    <Block y={6.65} z={-1.65} w={22.0} h={0.14} d={0.4} c={roofTrim}/>

    {[-1,1].map(side=>[5.4,6.8,8.2].map((wx,idx)=><group key={side+':w'+idx}>
      <Round x={side*wx} y={1.35} z={0.96} r={0.13} r2={0.16} h={2.15} c={palaceTrim} s={10}/>
      <Window x={side*wx} y={1.38} z={0.8} w={0.62} h={1.12} c={warm}/>
      <Window x={side*wx} y={3.82} z={0.75} w={0.72} h={1.45} c={PH.capiz}/>
      <Block x={side*wx-0.5} y={3.82} z={0.82} w={0.18} h={1.45} d={0.07} c={mahogany} shadow={false}/>
      <Block x={side*wx+0.5} y={3.82} z={0.82} w={0.18} h={1.45} d={0.07} c={mahogany} shadow={false}/>
      <Block x={side*wx} y={2.92} z={0.98} w={0.96} h={0.34} d={0.26} c={palaceTrim}/>
      <Window x={side*wx} y={1.38} z={-4.1} w={0.62} h={1.08} c={warm}/>
      <Window x={side*wx} y={3.82} z={-4.05} w={0.72} h={1.42} c={PH.capiz}/>
    </group>))}

    {[-1,1].map(side=><group key={'pav'+side} position={[side*11.5,0,-1.15]}>
      <Block y={1.35} w={5.2} h={2.2} d={6.1} c={palaceStone}/>
      <Block y={3.9} w={5.05} h={2.65} d={5.95} c={palaceWall}/>
      <Block y={2.5} w={5.55} h={0.2} d={6.45} c={palaceTrim}/>
      <Block y={5.3} w={5.65} h={0.24} d={6.55} c={palaceTrim}/>
      {[-2.35,2.35].flatMap(px=>[-2.85,2.85].map(pz=><Block key={px+':'+pz} x={px} y={3.9} z={pz} w={0.34} h={2.6} d={0.34} c={palaceTrim}/>))}
      <Block y={5.58} w={5.85} h={0.28} d={6.75} c={roofTrim}/>
      <Block y={6.05} w={4.8} h={0.68} d={5.5} c={roofBronze}/>
      <Block y={6.56} w={3.2} h={0.42} d={3.7} c={roofBronze}/>
      <Block y={6.86} w={1.6} h={0.22} d={1.8} c={roofTrim}/>
      <Round y={7.15} r={0.14} h={0.38} c={gold} s={8}/>
      {[-1.25,0,1.25].map((px,i)=><group key={i}>
        <Window x={px} y={1.42} z={3.06} w={0.68} h={1.15} c={warm}/>
        <Window x={px} y={3.92} z={3.0} w={0.78} h={1.48} c={PH.capiz}/>
        <Window x={px} y={3.92} z={-3.0} w={0.78} h={1.42} c={PH.capiz}/>
      </group>)}
      <Block y={2.88} z={3.25} w={4.4} h={0.44} d={0.36} c={palaceTrim}/>
      <group position={[side*2.55,0,0]} rotation={[0,side*Math.PI/2,0]}>
        {[-1.6,0,1.6].map((sz,i)=><group key={i}>
          <Window x={sz} y={1.42} z={0} w={0.68} h={1.12} c={warm}/>
          <Window x={sz} y={3.92} z={0} w={0.76} h={1.45} c={PH.capiz}/>
        </group>)}
      </group>
    </group>)}

    <Block y={1.4} z={-1.35} w={8.8} h={2.3} d={5.8} c={palaceStone}/>
    <Block y={4.05} z={-1.35} w={8.6} h={2.9} d={5.6} c={palaceWall}/>
    <Block y={2.58} z={-1.35} w={9.2} h={0.22} d={6.1} c={palaceTrim}/>
    <Block y={5.58} z={-1.35} w={9.3} h={0.28} d={6.2} c={palaceTrim}/>
    <Door x={0} z={1.55} y={1.38} w={2.15} c={mahogany}/>
    {[-2.35,2.35].map(dx=><Window key={'ed'+dx} x={dx} y={1.42} z={1.55} w={0.82} h={1.25} c={PH.capiz}/>)}

    <Block y={2.58} z={2.65} w={8.4} h={0.34} d={2.55} c={palaceTrim}/>
    <Block y={2.34} z={3.85} w={8.2} h={0.22} d={0.24} c={palaceWall}/>
    {[-3.75,-1.85,1.85,3.75].map(cx=><group key={'pc'+cx}>
      <Block x={cx} y={0.54} z={3.65} w={0.56} h={0.56} d={0.56} c={palaceStone}/>
      <Round x={cx} y={1.56} z={3.65} r={0.18} r2={0.22} h={1.68} c={palaceTrim} s={12}/>
      <Block x={cx} y={2.42} z={3.65} w={0.52} h={0.16} d={0.52} c={palaceTrim}/>
    </group>)}
    <Block y={2.36} z={2.65} w={5.8} h={0.08} d={1.6} c={PH.capiz} shadow={false}/>

    <Block y={3.02} z={3.82} w={8.3} h={0.58} d={0.22} c={palaceTrim}/>
    {[-4.05,4.05].map(bx=><Block key={'bs'+bx} x={bx} y={3.02} z={2.68} w={0.22} h={0.58} d={2.35} c={palaceTrim}/>)}
    {[-3.65,-1.85,1.85,3.65].map(cx=><group key={'bc'+cx} position={[cx,0,3.55]}>
      <Round y={4.12} r={0.17} r2={0.21} h={2.75} c={palaceTrim} s={12}/>
      <Block y={5.5} w={0.48} h={0.18} d={0.48} c={palaceTrim}/>
    </group>)}
    {[-2.25,0,2.25].map((fx,i)=><group key={'fb'+i}>
      <Window x={fx} y={4.08} z={1.48} w={i===1?1.25:0.95} h={1.85} c={PH.capiz}/>
      <Block x={fx-(i===1?0.78:0.62)} y={4.08} z={1.56} w={0.18} h={1.85} d={0.08} c={mahogany} shadow={false}/>
      <Block x={fx+(i===1?0.78:0.62)} y={4.08} z={1.56} w={0.18} h={1.85} d={0.08} c={mahogany} shadow={false}/>
    </group>)}

    <Block y={5.64} z={2.65} w={8.55} h={0.32} d={2.6} c={palaceTrim}/>
    <Gable y={5.8} z={2.65} w={8.6} d={2.65} h={1.25} c={roofBronze} ends={palaceWall} rafters={false}/>
    <Round y={6.32} z={3.96} r={0.44} h={0.1} c={gold} s={14} rx={Math.PI/2}/>
    <Round y={6.32} z={4.02} r={0.26} h={0.08} c={PH.goldBright} s={12} rx={Math.PI/2}/>

    <Block y={5.85} z={-1.35} w={9.5} h={0.32} d={6.3} c={roofTrim}/>
    <Block y={6.42} z={-1.35} w={8.2} h={0.85} d={5.1} c={roofBronze}/>
    <Block y={7.02} z={-1.35} w={6.4} h={0.42} d={3.6} c={roofBronze}/>
    <Round y={7.55} z={-1.35} r={1.38} h={0.78} c={palaceTrim} s={8}/>
    <Round y={7.55} z={-1.35} r={1.18} h={0.56} c={PH.capiz} s={8}/>
    <Round y={8.02} z={-1.35} r={1.52} h={0.18} c={palaceTrim} s={8}/>
    <mesh position={[0,8.12,-1.35]} scale={[1,0.72,1]} material={material(roofBronze)} castShadow>
      <sphereGeometry args={[1.32,12,9,0,Math.PI*2,0,Math.PI/2]}/>
    </mesh>
    <Round y={9.18} z={-1.35} r={0.08} h={0.58} c={gold} s={8}/>
    <Round y={9.5} z={-1.35} r={0.18} h={0.18} c={PH.goldBright} s={10}/>

    {[-2.4,0,2.4].map((rx,i)=><group key={'rc'+i}>
      <Window x={rx} y={1.42} z={-4.26} w={0.85} h={1.2} c={warm}/>
      <Window x={rx} y={4.05} z={-4.18} w={0.92} h={1.65} c={PH.capiz}/>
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
