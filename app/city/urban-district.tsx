import { Block, Gable, Round } from './architecture';
import { backgroundBuildings, coast, lakeOutline, parcels, publicSpaces, shorelineZ, support, supportSizes } from './master-plan';
import { PlanSurface, strip } from './plan-surface';

const paving = '#c4bdab';
const slate = '#55696b';
const glass = '#57777b';
const ivory = '#ddd4bc';
const garden = '#87986b';
const walls = ['#b69c80', '#c4b196', '#a89b8c', '#b48d7c', '#a4a99a'];
const roofs = ['#986b59', '#657271', '#806c60', '#a27963', '#66757b'];

function RowHome({x=0,z=0,variant}:{x?:number;z?:number;variant:number}) {
  const brick=walls[variant%walls.length];
  const roof=roofs[variant%roofs.length];
  const w=2.28,d=3.46,h=2.44+(variant%3)*0.22;
  const wing=Math.hypot(w/2+0.13,0.65);
  return <group position={[x,0,z]}>
    <Block z={1.99} y={0.1} w={2.5} h={0.14} d={1.1} c={variant%2?garden:paving}/>
    <Block y={h/2+0.13} w={w} h={h} d={d} c={brick}/>
    <Block y={h+0.11} w={w+0.1} h={0.13} d={d+0.15} c={ivory}/>
    {[-1,1].map(side=><Block key={side} x={side*w/4} y={h+0.48} w={wing} h={0.12} d={d+0.24} c={roof} rz={side*-0.48}/>)}
    <Block y={h+0.45} w={1.66} h={0.59} d={d-0.10} c={roof}/>
    <Block x={-0.58} y={h+0.63} z={-0.79} w={0.31} h={0.58} d={0.39} c={brick}/>
    <Block x={0.57} y={0.57} z={d/2+0.03} w={0.48} h={0.9} d={0.13} c={slate}/>
    <Block x={0.57} y={0.18} z={d/2+0.25} w={0.7} h={0.12} d={0.38} c={ivory}/>
    {[-1,1].flatMap(side=>[-0.57,0.57].map(offset=><Block key={side+':'+offset} x={offset} y={h-0.47} z={side*(d/2+0.025)} w={0.61} h={0.57} d={0.075} c={variant%3?'#edba72':glass} shadow={false}/>))}
    <Block x={-0.57} y={0.9} z={d/2+0.025} w={0.66} h={0.63} d={0.075} c={glass} shadow={false}/>
    <Block x={-0.59} y={0.26} z={d/2+0.38} w={0.93} h={0.31} d={0.43} c={garden}/>
  </group>;
}

function Midrise({variant,kind}:{variant:number;kind:'apartments'|'shops'|'civic'|'utility'|'hotel'|'office'}) {
  const civic=kind==='civic', shops=kind==='shops', apartments=kind==='apartments';
  const floors=kind==='hotel'?4:kind==='office'?3:apartments?3+variant%2:kind==='utility'?1:2;
  const w=apartments?6.75:civic?6.9:6.28,d=shops?4.25:5.6;
  const h=floors*0.99+0.35;
  const wall=kind==='office'?'#92aaa6':kind==='hotel'?'#b99e84':walls[variant%walls.length];
  return <>
    <Block y={0.16} w={w+0.65} h={0.23} d={d+0.57} c={paving}/>
    <Block y={h/2+0.2} w={w} h={h} d={d} c={wall}/>
    <Block y={h+0.25} w={w+0.24} h={0.18} d={d+0.24} c={ivory}/>
    {apartments&&<>
      <Block x={w*0.19} z={-d*0.13} y={h+0.62} w={w*0.48} h={0.67} d={d*0.56} c={wall}/>
      <Block x={w*0.19} z={-d*0.13} y={h+1.01} w={w*0.5} h={0.12} d={d*0.59} c={ivory}/>
      <Block x={-w*0.19} z={d*0.17} y={h+0.36} w={w*0.45} h={0.14} d={d*0.39} c={garden}/>
      <Block x={w*0.49} y={h*0.44} z={d*0.3} w={0.66} h={h*0.84} d={d*0.28} c={ivory}/>
    </>}
    {shops&&<>
      <Block x={-w*0.38} z={-d*0.35} y={h*0.54} w={w*0.27} h={h*0.92} d={d*0.61} c={wall}/>
      <Block x={-w*0.38} z={-d*0.39} y={h+0.38} w={w*0.28} h={0.38} d={d*0.58} c={roofs[(variant+2)%roofs.length]}/>
    </>}
    {civic&&[-1,1].map(side=><Block key={side} x={side*w*0.13} y={h+0.63} w={w*0.32} h={0.17} d={d*0.86} c={roofs[(variant+1)%roofs.length]} rz={side*-0.36}/>)}
    {kind==='utility'&&[0,1,2].map(i=><group key={i} position={[(i-1)*1.87,h+0.46,0]} rotation={[0,0,-0.26]}>
      <Block w={1.72} h={0.14} d={d*0.94} c={roofs[variant%roofs.length]}/>
      <Block x={0.65} y={-0.13} w={0.11} h={0.31} d={d*0.91} c={slate}/>
    </group>)}
    <Block y={h+0.29} w={w-0.25} h={0.092} d={d-0.27} c={slate}/>
    <Block x={-w*0.19} y={h+0.54} z={-d*0.19} w={1.3} h={0.45} d={0.83} c="#96988b"/>
    {Array.from({length:floors},(_,row)=><group key={row} position={[0,0.83+row*0.98,0]}>
      {[-1,1].flatMap(face=>Array.from({length:5},(_,i)=>{
        const x=(i-2)*1.15;
        const tint=(i+row+variant)%5===0?'#cbb882':glass;
        return <group key={face+':'+i}>
          <Block x={x} z={face*(d/2+0.018)} w={0.76} h={0.59} d={0.068} c={tint} shadow={false}/>
          {apartments&&i%2===0&&row>0&&<Block x={x} z={face*(d/2+0.17)} y={-0.36} w={0.97} h={0.11} d={0.38} c={ivory}/>}
        </group>;
      }))}
      {[-1,1].flatMap(side=>[-1.5,0,1.5].map(z=><Block key={side+':'+z} x={side*(w/2+0.016)} z={z} w={0.066} h={0.56} d={0.73} c={glass} shadow={false}/>))}
    </group>)}
    {(kind==='hotel'||kind==='office')&&<>
      <Block z={d/2+0.04} y={h*0.55} w={kind==='hotel'?0.87:2.38} h={h*0.77} d={0.18} c={kind==='hotel'?'#d0b391':glass}/>
      <Block z={d/2+0.29} y={1.4} w={kind==='hotel'?3.12:2.61} h={0.15} d={0.7} c={kind==='hotel'?'#9f735b':ivory}/>
      <Block x={w*0.27} y={h+0.58} z={-0.3} w={2.25} h={0.52} d={2.22} c={ivory}/>
    </>}
    {shops&&[-1.77,0,1.77].map((x,i)=><group key={x}>
      <Block x={x} y={0.71} z={d/2+0.06} w={1.58} h={0.94} d={0.13} c={i===1?'#446569':glass}/>
      <Block x={x} y={1.32} z={d/2+0.3} w={1.67} h={0.12} d={0.69} c={roofs[(i+variant)%roofs.length]} rx={0.14}/>
      <Block x={x} y={1.54} z={d/2+0.077} w={1.34} h={0.19} d={0.08} c={ivory}/>
    </group>)}
    {civic&&<>
      <Block y={0.94} z={d/2+0.15} w={1.62} h={1.29} d={0.27} c={slate}/>
      <Block y={1.73} z={d/2+0.43} w={2.88} h={0.21} d={1.04} c={ivory}/>
      {[-1.2,1.2].map(x=><Round key={x} x={x} z={d/2+0.79} y={0.92} r={0.12} h={1.44} c={ivory}/>)}
      <Block y={0.2} z={d/2+0.58} w={3.13} h={0.24} d={1.19} c={paving}/>
    </>}
    {kind==='utility'&&<>
      <Block x={1.21} y={h+0.56} z={0.83} w={1.56} h={0.48} d={1.04} c="#828e86"/>
      {[-0.35,0.35].map(x=><Round key={x} x={x+1.21} z={0.83} y={h+0.82} r={0.26} h={0.12} c={slate}/>)}
      <Block y={0.75} z={d/2+0.067} w={2.29} h={1.08} d={0.15} c="#7e8680"/>
    </>}
  </>;
}

function Seating({x=0,z=0,angle=0}:{x?:number;z?:number;angle?:number}) {
  return <group position={[x,0,z]} rotation={[0,angle,0]}>
    <Block y={0.35} w={1.23} h={0.1} d={0.37} c="#996d50"/>
    <Block y={0.56} z={-0.16} w={1.23} h={0.19} d={0.07} c="#a57b56"/>
    {[-0.44,0.44].map(side=><Block key={side} x={side} y={0.2} w={0.08} h={0.34} d={0.3} c={slate}/>)}
  </group>;
}

function Planter({x,z,w=1.3,d=0.65}:{x:number;z:number;w?:number;d?:number}) {
  return <group position={[x,0,z]}>
    <Block y={0.22} w={w} h={0.31} d={d} c={paving}/>
    <Block y={0.4} w={w*0.91} h={0.19} d={d*0.82} c={garden}/>
    {[-1,0,1].map(i=><Round key={i} x={i*w*0.28} y={0.57} r={d*0.28} r2={d*0.37} h={0.33} c={i===0?'#9bad68':'#647f58'} s={7}/>)}
  </group>;
}

function PocketPark({playground}:{playground:boolean}) {
  return <>
    <Block y={0.063} w={8.3} h={0.13} d={7.3} c={garden}/>
    <Block y={0.145} w={1.06} h={0.08} d={7.2} c={paving}/>
    <Block y={0.145} w={8.1} h={0.08} d={0.97} c={paving}/>
    {[-1,1].flatMap(x=>[-1,1].map(z=><Planter key={x+':'+z} x={x*3.3} z={z*2.53}/>))}
    <Seating x={-2.1} z={0.9} angle={Math.PI}/><Seating x={2.15} z={-0.9}/>
    {playground?<>
      <Block x={-1.96} z={-1.8} y={0.16} w={2.47} h={0.095} d={1.97} c="#c0a175"/>
      {[-1,1].map(side=><Block key={side} x={-1.96+side*0.69} z={-1.93} y={0.84} w={0.09} h={1.44} d={0.11} c="#8c674b"/>)}
      <Block x={-1.96} z={-1.93} y={1.54} w={1.51} h={0.11} d={0.13} c="#ad8156"/>
      <Block x={-1.96} z={-1.93} y={0.74} w={0.09} h={0.88} d={0.08} c={slate}/>
      <Block x={-1.96} z={-1.93} y={0.31} w={0.42} h={0.09} d={0.28} c="#bc8050"/>
      <Block x={2.14} z={1.94} y={0.26} w={1.67} h={0.31} d={1.14} c="#b68762"/>
      <Block x={2.14} z={1.94} y={0.43} w={1.49} h={0.09} d={0.96} c="#6d7756"/>
    </>:<Round y={0.19} r={1.26} h={0.09} c="#c1ae90" s={18}/>}
  </>;
}

function Cottage({variant}:{variant:number}) {
  const h=variant%2===0?1.49:2.21;
  const wall=walls[(variant+1)%walls.length],roof=roofs[variant%roofs.length];
  return <>
    <Block y={h/2+0.1} w={3.05} h={h} d={3.1} c={wall}/>
    <Gable y={h+0.08} w={3.27} d={3.25} h={0.67+variant%2*0.22} c={roof} ends={wall}/>
    <Block x={0.66} y={0.58} z={1.58} w={0.51} h={0.99} d={0.108} c={slate}/>
    <Block x={-0.57} y={0.83} z={1.59} w={0.91} h={0.63} d={0.11} c="#edba72"/>
    <Block x={0.57} z={1.82} y={0.17} w={1.06} h={0.24} d={0.63} c={paving}/>
    <Block x={0.57} z={1.66} y={1.19} w={1.14} h={0.12} d={0.76} c={roof}/>
    <Planter x={-1.03} z={1.83} w={0.79} d={0.39}/>
    {variant%2===1&&<Block y={1.7} z={1.58} w={0.64} h={0.56} d={0.11} c={glass}/>}
  </>;
}

function Cafe({variant}:{variant:number}) {
  return <>
    <Block x={-0.62} y={0.9} w={3.92} h={1.57} d={2.86} c={walls[variant%walls.length]}/>
    <Gable x={-0.62} y={1.68} w={4.09} d={3} h={0.64} c={roofs[variant%roofs.length]}/>
    <Block x={-0.62} y={0.91} z={1.44} w={3.28} h={0.83} d={0.09} c={glass}/>
    {Array.from({length:9},(_,i)=><Block key={i} x={-2.33+i*0.42} y={1.45} z={1.59} w={0.42} d={0.67} h={0.092} c={i%2?'#e6d6b3':'#ad745d'} rx={0.17}/>)}
    <Round x={1.88} y={0.29} z={0.92} r={0.39} h={0.21} c="#ae8761" s={9}/>
    <Round x={1.88} y={0.76} z={0.92} r={0.036} h={1.18} c={slate} s={6}/>
    <Round x={1.88} y={1.37} z={0.92} r={0.11} r2={0.65} h={0.24} c="#dfc396" s={10}/>
  </>;
}

function MewsHome({variant}:{variant:number}) {
  const face=walls[variant%walls.length], roof=roofs[variant%roofs.length];
  const height=1.85+(variant%3)*0.36;
  return <>
    <Block y={height/2+0.11} w={2.38} h={height} d={2.53} c={face}/>
    {variant%3===0?<Block y={height+0.17} w={2.55} h={0.16} d={2.74} c={roof}/>:
      <Gable y={height+0.1} w={2.42} d={2.61} h={0.52} c={roof} ends={face}/>}
    <Block x={0.6} y={0.53} z={1.28} w={0.48} h={0.93} d={0.13} c={slate}/>
    <Block x={-0.58} y={0.8} z={1.29} w={0.59} h={0.52} d={0.11} c="#cbb882"/>
    {[-0.58,0.58].map(x=><Block key={x} x={x} y={height-0.29} z={1.31} w={0.63} h={0.4} d={0.1} c={glass}/>)}
    <Block x={0.56} y={0.17} z={1.43} w={0.85} h={0.16} d={0.46} c={paving}/>
  </>;
}

function Storefront({variant}:{variant:number}) {
  const color=walls[variant%walls.length];
  return <>
    <Block y={0.88} w={3.48} h={1.65} d={2.62} c={color}/>
    <Block y={1.74} w={3.61} h={0.17} d={2.77} c={ivory}/>
    {[-1,1].map(s=><Block key={s} x={s*0.86} y={0.79} z={1.35} w={1.41} h={0.99} d={0.124} c={glass}/>)}
    <Block z={1.46} y={1.46} w={3.3} h={0.25} d={0.15} c={roofs[variant%roofs.length]}/>
    {Array.from({length:10},(_,i)=><Block key={i} x={(i-4.5)*0.328} z={1.53} y={1.24} w={0.33} d={0.36} h={0.073} c={i%2?ivory:roofs[variant%roofs.length]} rx={0.21}/>)}
    <Block x={(variant%2?1:-1)*0.95} z={-0.71} y={1.96} w={1.02} d={0.66} h={0.32} c="#959c8d"/>
  </>;
}

function CityBuilding({variant,kind}:{variant:number;kind:'tower'|'mixed'|'urban'}) {
  const isTower=kind==='tower', mixed=kind==='mixed';
  const [w,d]=supportSizes[kind];
  const base=1.16;
  const floors=isTower?6+variant%3:mixed?3+variant%2:3;
  const floor=0.81,isGlass=isTower||variant%3===1;
  const face=isGlass?['#638a91','#467c89','#648890'][variant%3]:walls[variant%walls.length];
  const facade=isGlass?ivory:'#b9af9a', setback=variant%2?.45:.67;
  const coreW=w-0.75,coreD=d-0.76,sweep=variant%2?0.22:-0.22;
  const h=floors*floor;
  return <>
    <Block y={0.07} w={w-0.05} d={d-0.08} h={0.13} c={paving}/>
    <Block y={base/2+0.08} w={w-0.19} d={d-0.34} h={base} c={facade}/>
    {[-1,0,1].map(i=><Block key={i} x={i*w*0.258} y={0.62} z={d/2-0.12} w={w*.22} h={0.77} d={0.1} c={i===0?'#486e76':'#729197'}/>)}
    <Block z={d/2-0.084} y={1.13} w={w-0.41} h={0.145} d={0.22} c={mixed?roofs[variant%roofs.length]:facade}/>
    <Block x={sweep} z={-0.13} y={base+h/2} w={coreW} d={coreD} h={h} c={face}/>
    {Array.from({length:floors},(_,row)=><group key={row} position={[sweep,base+row*floor,-0.13]}>
      <Block y={0.125} w={coreW+0.1+(mixed&&row%2===1?.2:0)} h={mixed&&row%2===1?.15:.082} d={coreD+0.12+(mixed&&row%2===1?.24:0)} c={facade} shadow={row%2===0}/>
      {[-1,1].flatMap(s=>[-1,0,1].map(i=><group key={s+':'+i}>
        <Block x={i*coreW*0.26} z={s*(coreD/2+0.018)} y={0.48} w={coreW*.192} h={0.43} d={0.072} c={(i+row+variant)%5===0?'#cbb882':isGlass?'#78a1a4':glass} shadow={false}/>
        <Block x={s*(coreW/2+0.018)} z={i*coreD*0.265} y={0.48} w={0.073} h={0.43} d={coreD*.197} c={isGlass?'#75999a':glass} shadow={false}/>
      </group>))}
    </group>)}
    <Block x={sweep} y={base+h+0.065} z={-0.13} w={coreW+0.18} h={0.14} d={coreD+0.18} c={facade}/>
    <Block x={sweep-0.18} y={base+h+0.39} z={-0.54} w={coreW*setback} h={0.59} d={coreD*.56} c={isTower?'#819c99':facade}/>
    <Block x={sweep-0.18} y={base+h+0.72} z={-0.54} w={coreW*setback+0.15} h={0.13} d={coreD*.56+0.13} c={ivory}/>
    <Block x={sweep+0.64} z={coreD*0.33} y={base+h+0.16} w={coreW*.4} h={0.093} d={coreD*.21} c="#91a377"/>
    {isTower&&variant%2===0&&<Round x={sweep-0.31} z={-0.69} y={base+h+1.11} r={0.037} h={0.75} c={slate} s={6}/>}
  </>;
}

const parcelTone={residential:'#94a378',academic:'#a0a77c',commercial:'#bdaf96',technology:'#aeb19b',civic:'#bbad93',park:'#7f9968'};
export function NeighborhoodSurfaces() {
  return parcels.map(({name,type,outline})=><PlanSurface key={name} polygons={name==='Lakeside Commons'?[[outline,lakeOutline]]:[[outline]]} color={parcelTone[type]} y={0.021}/>);
}

export function SurroundingBlocks() {
  return <>
    {[...support,...backgroundBuildings].map(({at,kind,angle=0,variant=0})=>{
      const [w,d]=supportSizes[kind];
      return <group key={at.join(',')} position={[at[0],0.06,at[1]]} rotation={[0,angle,0]}>
        {kind==='cottage'?<Cottage variant={variant}/>:kind==='townhouse'?<RowHome variant={variant}/>:kind==='cafe'?<Cafe variant={variant}/>:
          kind==='mews'?<MewsHome variant={variant}/>:kind==='storefront'?<Storefront variant={variant}/>:
          kind==='tower'||kind==='mixed'||kind==='urban'?<CityBuilding kind={kind} variant={variant}/>:
          <Midrise variant={variant} kind={kind==='retail'?'shops':kind}/>}
        {kind==='cottage'&&<Block x={w*0.26} y={-0.006} z={d*0.29} w={0.73} h={0.03} d={d*0.45} c={paving} shadow={false}/>}
      </group>;
    })}
    <group position={[publicSpaces.westPlayground.at[0],0.035,publicSpaces.westPlayground.at[1]]} scale={[0.48,1,0.33]}><PocketPark playground/></group>
    <group position={[publicSpaces.campusCourt.at[0],0.04,publicSpaces.campusCourt.at[1]]} rotation={[0,Math.PI/2,0]}>
      <Seating x={-1.05}/><Seating x={1.02}/><Planter x={-2.03} z={0.15}/>
    </group>
    <group position={[publicSpaces.civicGarden.at[0],0.04,publicSpaces.civicGarden.at[1]]}>
      <Round y={0.16} r={1.14} h={0.19} c="#cab99b" s={20}/>
      <Round y={0.276} r={0.98} h={0.12} c="#73a7a5" s={20}/>
      <Round y={0.43} r={0.17} r2={0.38} h={0.25} c="#cfc4a9" s={8}/>
      <Seating x={-1.64} angle={Math.PI/2}/><Seating x={1.64} angle={-Math.PI/2}/>
    </group>
  </>;
}

const promenade=[[strip(coast.promenade,1.96)]];
export function Coast() {
  return <>
    <PlanSurface polygons={promenade} color="#cec0a1" y={0.04} depth={0.062}/>
    {coast.shoreline.slice(1).filter(b=>b[0]<=23).flatMap((b,i)=>{
      const a=coast.shoreline[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.35);
      const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.hypot(b[0]-a[0],b[1]-a[1])/count;
      return Array.from({length:count},(_,j)=><group key={i+':'+j}
        position={[a[0]+(b[0]-a[0])*j/count,0,a[1]+(b[1]-a[1])*j/count-0.21]} rotation={[0,yaw,0]}>
        <Block y={0.42} w={0.092} d={0.087} h={0.64} c={slate}/>
        <Block x={w/2} y={0.69} w={w} d={0.052} h={0.044} c={slate}/>
      </group>);
    })}
    {[-63,-46,-40,-30,-15,-0.8,17,21].map((x,i)=><group key={x}>
      <Planter x={x} z={shorelineZ(x)-1.03} w={1.48}/>
      {i%2===0&&<Seating x={x+1.35} z={shorelineZ(x)-1.14} angle={Math.PI}/>}
    </group>)}
    {Array.from({length:74},(_,i)=>{
      const x=Math.sin(i*78.25)*75, z=shorelineZ(x)+1+(i%15)*1.81;
      if(x>=24&&x<=69&&z<57)return null;
      return <Block key={i} x={x} z={z} y={-0.611} w={0.72+(i%5)*0.42} d={0.054} h={0.012} c="#679aa4" shadow={false}/>;
    })}
  </>;
}
