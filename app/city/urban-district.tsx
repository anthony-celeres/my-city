import { SolanaBlock } from './solana';
import { AthleticComplex } from './sports-complex';
import { PrivateHospital } from './private-hospital';
import { FreshStopMart } from './freshstop-mart';
import { GrandHotel } from './grand-hotel';
import { StadiumSurroundings } from './stadium-grounds';
import { BroadcastCenter, ITCompanyHQ } from './uptown-media-tech';
import { EcoFactory } from './eco-factory';
import { SchoolCampus } from './school-campus';
import { VillageEast, VillageWest } from './maple-village';
import { WillowbrookPark } from './willowbrook-park';
import { FastFoodPlaza } from './northside-plazas';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Block, BriseSoleil, CapizWindow, Gable, HipRoof, material, PH, ResearchLab, Round } from './architecture';
import { backgroundBuildings, coast, lakeOutline, parcels, publicSpaces, shorelineZ, support, supportSizes } from './master-plan';
import { PlanSurface, strip } from './plan-surface';

const paving = PH.plinth;
const slate = PH.kamagong;
const glass = PH.glassSlate;
const ivory = PH.ivory;
const garden = PH.lawn;
const walls = [PH.plaster, PH.viganOchre, PH.limestone, PH.viganClay, PH.viganSage];
const roofs = [PH.teja, PH.roofBronze, PH.manilaGreen, PH.tejaDark, PH.nipa];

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

function WorkshopSite({kind}:{kind:'steelFrame'|'foundation'}) {
  const [w,d]=supportSizes[kind];
  const tall=kind==='steelFrame', levels=tall?3:1;
  const steel='#42545e', rust='#c75b39', yellow='#e8b339', concrete='#b9b3a4';
  const half=w/2-0.55, rear=-d/2+0.5, front=d/2-1.65;
  return <>
    <Block y={0.09} w={w} h={0.18} d={d} c={tall?concrete:'#b59b74'}/>
    {Array.from({length:levels},(_,level)=><group key={level} position={[0,level*1.68,0]}>
      <Block y={0.26} z={-0.575} w={w-0.58} h={0.19} d={d-1.66} c={concrete}/>
      {[rear,front].map(z=><group key={z} position={[0,0,z]}>
        {[-half,0,half].map(x=><group key={x} position={[x,0,0]}>
          <Block y={1.14} w={0.17} h={1.64} d={0.17} c={tall?rust:'#94958d'}/>
          <Block y={1.99} w={0.07} h={0.37} d={0.07} c={steel}/>
        </group>)}
        <Block y={1.86} w={w-0.8} h={0.14} d={0.15} c={steel}/>
      </group>)}
      {[-half,0,half].map(x=><Block key={x} x={x} y={1.86} z={-0.575} w={0.14} h={0.14} d={front-rear} c={steel}/>)}
      {tall&&[-1,1].map(side=><Block key={side} x={side*half} y={1.1} z={-0.575}
        w={0.09} h={0.09} d={Math.hypot(front-rear,1.5)} rx={side*Math.atan2(1.5,front-rear)} c={steel}/>)}
    </group>)}
    {/* Stacked lumber, striped barricade and cones along the site entrance */}
    {[0,1,2].map(i=><Block key={i} x={-w/4} y={0.26+i*0.16} z={d/2-1} w={1.76} h={0.14} d={0.66} c={i===1?'#ac794c':'#dbac73'}/>)}
    <group position={[-w/4,0,d/2-0.25]}>
      <Block y={0.55} w={1.94} h={0.32} d={0.12} c={yellow}/>
      {[-0.66,0,0.66].map(x=><Block key={x} x={x} y={0.55} z={0.07} w={0.23} h={0.32} d={0.03} c={steel}/>)}
      {[-0.75,0.75].map(x=><Block key={x} x={x} y={0.3} w={0.1} h={0.25} d={0.3} c={steel}/>)}
    </group>
    {[0.45,1.2,1.95].map(x=><group key={x} position={[x,0,d/2-0.37]}>
      <Block y={0.22} w={0.3} h={0.07} d={0.3} c={steel}/>
      <Round y={0.45} r={0.035} r2={0.13} h={0.4} c="#ef702c" s={8}/>
      <Round y={0.46} r={0.076} r2={0.095} h={0.08} c={ivory} s={8}/>
    </group>)}
  </>;
}

function HorizonPlanetarium() {
  // Modernist Travertine, Sea-Glass & Pearl-Dome Planetarium (~21.4w x 10.2d footprint)
  const travertine='#ece4d1', limestone='#dfd6c1', trimLight='#f8f3e6', plinthStone='#ccc3ae';
  const domePearl='#f3eee2', slateDark='#31444e', slateMid='#465f6b', glassWall='#3d7280';
  const gold='#deb65b', warmGlow='#f7cf88', cyanGlow='#8ad0d8', water='#4eaab8', cedar='#8e6c4f', lawn='#6f925b';

  return <>
    {/* === STEPPED TRAVERTINE & SLATE ARRIVAL PLINTH === */}
    <Block y={0.11} w={21.4} h={0.22} d={10.2} c={plinthStone}/>
    <Block y={0.25} w={20.8} h={0.08} d={9.6} c={slateDark} shadow={false}/>
    <Block y={0.29} w={20.3} h={0.08} d={9.15} c={limestone} shadow={false}/>
    {/* North-South Ceremonial Promenade Axis */}
    <Block y={0.335} w={3.6} h={0.04} d={10.25} c={trimLight} shadow={false}/>

    {/* === CENTRAL PLANETARIUM ROTUNDA & MONUMENTAL DOME === */}
    <group position={[0,0,-0.25]}>
      {/* Circular Rotunda Plinth & Glazed Atrium Drum */}
      <Round y={0.55} r={4.05} h={0.46} c={limestone} s={36}/>
      <Round y={1.78} r={3.7} h={2.06} c={glassWall} s={36}/>
      <Round y={1.76} r={3.54} h={1.38} c={warmGlow} s={36}/>
      {/* Rhythmic Travertine Fluted Piers around the Rotunda */}
      {Array.from({length:16},(_,i)=><group key={'rp'+i} rotation={[0,i*Math.PI/8,0]}>
        <Block z={3.76} y={1.78} w={0.18} h={2.12} d={0.22} c={trimLight}/>
        <Block z={3.86} y={1.78} w={0.06} h={2.02} d={0.06} c={gold}/>
      </group>)}
      {/* Cantilevered Rotunda Cornice & Slate Drum Ring */}
      <Round y={2.9} r={4.28} h={0.24} c={trimLight} s={36}/>
      <Round y={3.08} r={4.06} h={0.18} c={slateDark} s={36}/>
      <Round y={3.19} r={3.68} h={0.08} c={gold} s={36}/>

      {/* Monumental Hemispherical Planetarium Dome */}
      <mesh position={[0,3.16,0]} material={material(domePearl)} castShadow receiveShadow>
        <sphereGeometry args={[3.48,36,20,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      {/* Crossing Meridian Structural Ribs over the Dome */}
      {[0,Math.PI/4,Math.PI/2,3*Math.PI/4].map((ry,i)=>(
        <mesh key={'rib'+i} position={[0,3.16,0]} rotation={[0,ry,0]} material={material(i%2===0?slateMid:gold)} castShadow>
          <torusGeometry args={[3.5,0.055,8,36,Math.PI]}/>
        </mesh>
      ))}
      {/* Equatorial Brass Band */}
      <mesh position={[0,4.52,0]} rotation={[Math.PI/2,0,0]} material={material(gold)}>
        <torusGeometry args={[3.22,0.045,8,40]}/>
      </mesh>
      {/* Tilted Floating Orbital Ring encircling the Dome */}
      <group position={[0,4.28,0]} rotation={[Math.PI/2+0.26,0.22,-0.16]}>
        <mesh material={material(gold)} castShadow>
          <torusGeometry args={[4.25,0.08,10,48]}/>
        </mesh>
        <mesh material={material(slateDark)}>
          <torusGeometry args={[4.08,0.05,8,48]}/>
        </mesh>
      </group>
      {/* Apex Zenith Oculus Lantern */}
      <Round y={6.58} r={0.74} h={0.16} c={slateDark} s={24}/>
      <Round y={6.68} r={0.56} h={0.09} c={cyanGlow} s={24}/>
      <Round y={6.75} r={0.14} h={0.16} c={gold} s={12}/>
    </group>

    {/* === SOUTH GRAND ENTRANCE FOYER & CANTILEVERED CANOPY (+Z, facing Harbor Blvd) === */}
    <group position={[0,0,3.55]}>
      <Block y={1.38} z={-0.35} w={3.1} h={2.1} d={1.35} c={glassWall}/>
      <Block y={1.35} z={-0.35} w={2.5} h={1.65} d={1.4} c={warmGlow} shadow={false}/>
      {/* Double Entrance Portal Frame */}
      <Block y={1.08} z={0.36} w={1.95} h={1.5} d={0.14} c={slateDark}/>
      <Block y={1.08} z={0.42} w={1.55} h={1.34} d={0.08} c={cyanGlow} shadow={false}/>
      {/* Sweeping Cantilevered Travertine & Slate Canopy */}
      <Block y={2.55} z={0.32} w={5.2} h={0.2} d={2.15} c={trimLight}/>
      <Block y={2.68} z={0.32} w={4.85} h={0.12} d={1.85} c={slateDark}/>
      <Block y={2.43} z={0.32} w={4.3} h={0.05} d={1.4} c={warmGlow} shadow={false}/>
      {[-2.15,-0.95,0.95,2.15].map(cx=>(
        <Round key={'ec'+cx} x={cx} y={1.38} z={1.08} r={0.075} h={2.18} c={gold} s={10}/>
      ))}
      {/* Ceremonial Entry Steps */}
      <Block y={0.22} z={1.42} w={4.1} h={0.14} d={0.42} c={trimLight}/>
    </group>

    {/* === TWIN FORECOURT REFLECTING POOLS & ORBITAL MARKERS === */}
    {[-1,1].map(side=><group key={'pool'+side} position={[side*4.6,0,3.95]}>
      <Block y={0.38} w={3.45} h={0.16} d={1.52} c={trimLight}/>
      <Block y={0.44} w={3.14} h={0.07} d={1.22} c={water} shadow={false}/>
      <Block y={0.48} w={2.6} h={0.025} d={0.08} c={gold} shadow={false}/>
      {/* Sculptural Planetary Fountain Sphere */}
      <Round y={0.62} r={0.14} h={0.3} c={slateDark} s={12}/>
      <mesh position={[0,0.92,0]} material={material(gold)} castShadow>
        <sphereGeometry args={[0.24,16,12]}/>
      </mesh>
    </group>)}

    {/* === NORTH FORECOURT CELESTIAL SUNDIAL PLAZA (-Z, facing Scholars Park) === */}
    <group position={[0,0,-4.45]}>
      <Round y={0.36} r={1.15} h={0.08} c={slateDark} s={24}/>
      <Round y={0.41} r={0.95} h={0.04} c={trimLight} s={24}/>
      <Round y={0.44} r={0.26} h={0.06} c={gold} s={16}/>
      {/* Angled Golden Sundial Gnomon Fin */}
      <Block y={0.82} z={-0.12} w={0.08} h={0.82} d={0.36} rx={-0.48} c={gold}/>
    </group>

    {/* === GLAZED CONNECTING SKY-GALLERIES (Linking Rotunda to West & East Wings) === */}
    {[-1,1].map(side=><group key={'gal'+side} position={[side*4.55,0,-0.35]}>
      <Block y={1.52} w={2.5} h={2.25} d={2.5} c={glassWall}/>
      <Block y={1.52} w={2.2} h={1.75} d={2.56} c={warmGlow} shadow={false}/>
      <Block y={2.72} w={2.7} h={0.18} d={2.85} c={trimLight}/>
      <Block y={2.85} w={2.5} h={0.12} d={2.6} c={slateDark}/>
    </group>)}

    {/* === WEST WING: COSMOS EXHIBITION HALL & ROOFTOP TELESCOPE OBSERVATORY === */}
    <group position={[-7.65,0,-0.35]}>
      {/* Ground Floor Recessed Glazed Gallery */}
      <Block y={1.18} w={4.9} h={1.75} d={6.25} c={glassWall}/>
      <Block y={1.18} w={4.96} h={1.25} d={5.4} c={warmGlow} shadow={false}/>
      {[-2.35,0,2.35].flatMap(px=>[-3.05,3.05].map(pz=>(
        <Block key={'wp'+px+':'+pz} x={px} y={1.18} z={pz} w={0.24} h={1.82} d={0.24} c={trimLight}/>
      )))}
      {/* Upper Cantilevered Travertine Exhibition Floor */}
      <Block y={2.82} w={5.4} h={1.52} d={6.8} c={travertine}/>
      <Block y={2.08} w={5.65} h={0.16} d={7.05} c={trimLight}/>
      {/* Ribbon Windows & Bronze Brise-Soleil Fins (South & North) */}
      {[-1,1].map(fz=><group key={'wf'+fz}>
        <Block y={2.82} z={fz*3.42} w={4.6} h={0.96} d={0.08} c={glassWall} shadow={false}/>
        <Block y={2.82} z={fz*3.45} w={4.1} h={0.62} d={0.05} c={warmGlow} shadow={false}/>
        {[-1.8,-0.9,0,0.9,1.8].map(fx=>(
          <Block key={'fl'+fx} x={fx} y={2.82} z={fz*3.52} w={0.09} h={1.18} d={0.18} c={gold}/>
        ))}
      </group>)}
      {/* West Outer Facade Ribbon Window & Vertical Slate Fins */}
      <Block x={-2.72} y={2.82} w={0.08} h={0.96} d={5.6} c={glassWall} shadow={false}/>
      {[-2.1,-0.7,0.7,2.1].map(fz=>(
        <Block key={'wl'+fz} x={-2.8} y={2.82} z={fz} w={0.16} h={1.18} d={0.1} c={slateDark}/>
      ))}
      {/* Crisp Cantilevered Roof Cornice & Cedar Stargazing Terrace */}
      <Block y={3.65} w={5.75} h={0.18} d={7.15} c={trimLight}/>
      <Block y={3.8} w={5.45} h={0.14} d={6.85} c={slateDark}/>
      <Block y={3.9} w={4.9} h={0.08} d={6.2} c={cedar} shadow={false}/>

      {/* Auxiliary Rooftop Telescope Observatory Dome */}
      <group position={[-0.45,3.94,-0.85]}>
        <Round y={0.38} r={1.48} h={0.76} c={limestone} s={24}/>
        <Round y={0.78} r={1.54} h={0.1} c={slateDark} s={24}/>
        <mesh position={[0,0.82,0]} material={material(domePearl)} castShadow receiveShadow>
          <sphereGeometry args={[1.4,24,14,0,Math.PI*2,0,Math.PI/2]}/>
        </mesh>
        {/* Telescope Viewing Shutter Slit & Brass Barrel */}
        <Block y={1.55} z={0.72} w={0.34} h={1.2} d={0.85} rx={0.48} c={slateDark}/>
        <Round y={1.78} z={1.08} r={0.11} h={0.75} rx={0.82} c={gold} s={10}/>
      </group>

      {/* Rooftop Corner Planter & Ornamental Tree */}
      <group position={[1.15,3.94,1.95]}>
        <Block y={0.14} w={1.45} h={0.28} d={1.45} c={limestone}/>
        <Block y={0.3} w={1.22} h={0.06} d={1.22} c={lawn} shadow={false}/>
        <Round y={0.62} r={0.06} h={0.58} c="#6d5440" s={6}/>
        <mesh position={[0,1.08,0]} material={material('#6a9456')} castShadow>
          <icosahedronGeometry args={[0.4,1]}/>
        </mesh>
      </group>
    </group>

    {/* === EAST WING: ASTRONOMY LIBRARY & SKY GARDEN PAVILION === */}
    <group position={[7.65,0,-0.35]}>
      {/* Ground Floor Glazed Pavilion & Café */}
      <Block y={1.18} w={4.9} h={1.75} d={6.25} c={glassWall}/>
      <Block y={1.18} w={4.96} h={1.25} d={5.4} c={warmGlow} shadow={false}/>
      {[-2.35,0,2.35].flatMap(px=>[-3.05,3.05].map(pz=>(
        <Block key={'ep'+px+':'+pz} x={px} y={1.18} z={pz} w={0.24} h={1.82} d={0.24} c={trimLight}/>
      )))}
      {/* Upper Cantilevered Travertine Library Floor */}
      <Block y={2.82} w={5.4} h={1.52} d={6.8} c={travertine}/>
      <Block y={2.08} w={5.65} h={0.16} d={7.05} c={trimLight}/>
      {/* Ribbon Windows & Bronze Brise-Soleil Fins (South & North) */}
      {[-1,1].map(fz=><group key={'ef'+fz}>
        <Block y={2.82} z={fz*3.42} w={4.6} h={0.96} d={0.08} c={glassWall} shadow={false}/>
        <Block y={2.82} z={fz*3.45} w={4.1} h={0.62} d={0.05} c={warmGlow} shadow={false}/>
        {[-1.8,-0.9,0,0.9,1.8].map(fx=>(
          <Block key={'el'+fx} x={fx} y={2.82} z={fz*3.52} w={0.09} h={1.18} d={0.18} c={gold}/>
        ))}
      </group>)}
      {/* East Outer Facade Ribbon Window & Vertical Slate Fins */}
      <Block x={2.72} y={2.82} w={0.08} h={0.96} d={5.6} c={glassWall} shadow={false}/>
      {[-2.1,-0.7,0.7,2.1].map(fz=>(
        <Block key={'erl'+fz} x={2.8} y={2.82} z={fz} w={0.16} h={1.18} d={0.1} c={slateDark}/>
      ))}
      {/* Crisp Cantilevered Roof Cornice & Rooftop Sky Garden */}
      <Block y={3.65} w={5.75} h={0.18} d={7.15} c={trimLight}/>
      <Block y={3.8} w={5.45} h={0.14} d={6.85} c={slateDark}/>
      <Block y={3.9} w={4.9} h={0.08} d={6.2} c={cedar} shadow={false}/>

      {/* Raised Illuminated Clerestory Skylight Pavilion (North Half) */}
      <group position={[0,3.94,-1.35]}>
        <Block y={0.32} w={3.5} h={0.56} d={2.35} c={glassWall}/>
        <Block y={0.32} w={3.1} h={0.38} d={2.4} c={warmGlow} shadow={false}/>
        <Block y={0.64} w={3.95} h={0.14} d={2.75} c={trimLight}/>
        <Block y={0.74} w={3.65} h={0.1} d={2.45} c={slateDark}/>
      </group>

      {/* Rooftop Sky Garden Pergola & Ornamental Greenery (South Half) */}
      <group position={[0,3.94,1.45]}>
        <Block y={0.08} x={-0.95} w={2.2} h={0.16} d={2.2} c={limestone}/>
        <Block y={0.18} x={-0.95} w={1.95} h={0.05} d={1.95} c={lawn} shadow={false}/>
        <Round x={-1.15} y={0.48} r={0.06} h={0.54} c="#6d5440" s={6}/>
        <mesh position={[-1.15,0.92,0]} material={material('#7da465')} castShadow>
          <icosahedronGeometry args={[0.38,1]}/>
        </mesh>
        {/* Modern Slate & Cedar Pergola */}
        {[-0.65,0,0.65].map(dz=>(
          <Block key={'pb'+dz} x={1.1} y={0.82} z={dz*1.25} w={1.95} h={0.07} d={0.09} c={slateDark}/>
        ))}
        {[-0.85,0.85].flatMap(dx=>[-0.85,0.85].map(dz=>(
          <Block key={'pp'+dx+':'+dz} x={1.1+dx} y={0.44} z={dz} w={0.07} h={0.78} d={0.07} c={slateDark}/>
        )))}
      </group>
    </group>

    {/* === FOUR CORNER PLAZA LANDSCAPE PLANTERS & TREES === */}
    {[-1,1].flatMap(sx=>[-1,1].map(sz=>(
      <group key={'ct'+sx+':'+sz} position={[sx*9.2,0.33,sz*4.05]}>
        <Block y={0.14} w={1.65} h={0.28} d={1.35} c={trimLight}/>
        <Block y={0.3} w={1.4} h={0.06} d={1.1} c={lawn} shadow={false}/>
        <Round y={0.68} r={0.07} h={0.72} c="#6d5440" s={6}/>
        <mesh position={[0,1.22,0]} material={material(sz>0?'#6a9456':'#7ea664')} castShadow>
          <icosahedronGeometry args={[0.48,1]}/>
        </mesh>
      </group>
    )))}
  </>;
}

function Aurelia() {
  const brass=PH.gold, timber=PH.kamagong, champagne=PH.capiz, jade='#224d4b', wine=PH.teja;
  return <group scale={[1.35,1,0.91]}>
    <Block y={0.14} z={-0.2} w={15.9} h={0.26} d={8.7} c="#baa789"/>
    <Block y={0.29} z={-0.2} w={15.78} h={0.08} d={8.7} c={ivory}/>
    {[-1,1].map(side=><group key={side} position={[side*5.86,0,-0.95]}>
      <Block y={1.43} w={3.64} h={2.2} d={5.98} c="#f1dfbc"/>
    <Block y={2.55} w={3.98} h={0.2} d={6.35} c={ivory}/>
    <HipRoof y={2.66} w={3.65} d={5.95} h={0.92} c={PH.teja} eave={0.48} trim={PH.tejaDark} ridge={brass} soffit={PH.narra} rafters={false}/>
      {[-1,0,1].map(x=><group key={x}>
        {[-3,3].map(z=><Block key={z} x={x} y={1.39} z={z} w={0.81} h={1.55} d={0.08} c={jade}/>)}
      </group>)}
      {[-2,-1,0,1,2].map(z=><Block key={z} x={side*1.83} z={z*1.12} y={1.39} w={0.09} h={1.55} d={0.84} c={jade}/>)}
      <group position={[side*1.53,0.32,4.04]}><Planter x={0} z={0} w={0.76} d={0.91}/></group>
      <Block y={2.19} z={3.27} w={3.45} h={0.1} d={0.8} rx={0.29} c={wine}/>
    </group>)}
    {/* Curved dining room and recessed upper terrace */}
    {[0,1].map(level=><group key={level} position={[0,0.33+level*2.2,-0.82-level*0.48]}
      scale={level?[3.23,0.78,2.13]:[4.48,1,3.15]}>
      <Round y={1.05} r={1} h={2.1} c={jade} s={40}/>
      {Array.from({length:20},(_,i)=><group key={i} rotation={[0,i*Math.PI/10,0]}>
        <Block z={0.995} y={1.04} w={0.034} d={0.045} h={1.96} c={brass}/>
      </group>)}
      <Round y={0.21} r={1.012} h={0.11} c={brass} s={40}/>
      <Round y={2.05} r={1.055} h={0.07} c={brass} s={40}/>
      <Round y={2.17} r={1.06} h={0.19} c={ivory} s={40}/>
      <Round y={2.28} r={0.91} h={0.06} c={level?jade:timber} s={40}/>
    </group>)}
    <group position={[0,4.34,-1.3]} scale={[1.55,1,1]}>
      <Round r={1.36} h={0.1} c={brass} s={28}/>
      <Round y={0.06} r={1.23} h={0.05} c="#679493" s={28}/>
      {[-0.56,0,0.56].map(z=><Block key={z} z={z} y={0.1} w={z===0?2.5:2.24} h={0.04} d={0.065} c={brass}/>)}
    </group>
    <Block y={1.19} z={2.35} w={1.62} h={1.72} d={0.22} c={timber}/>
    <Block y={2.09} z={3.16} w={2.46} h={0.17} d={2.05} c={brass}/>
    <Block y={2.21} z={3.16} w={2.5} h={0.12} d={2.08} c={wine}/>
    <Block y={0.35} z={3.3} w={1.48} h={0.04} d={1.9} c={wine}/>
    {[0,1,2].map(i=><Block key={i} y={0.05+i*0.055} z={4.59-i*0.19} w={1.96} h={0.1+i*0.11} d={0.2} c={ivory}/>)}
    {[-1,1].map(side=><group key={side}>
      <group position={[side*5.94,0,3.12]}>
        <Round y={1.34} r={0.035} h={1.16} c={timber}/>
        <Round y={1.95} r={0.1} r2={0.97} h={0.37} c="#ffedc9" s={8}/>
        <Round y={1.76} r={0.97} h={0.07} c={wine} s={8}/>
      </group>
      <Block x={side*0.36} y={1.15} z={2.48} w={0.65} h={1.61} d={0.06} c={champagne}/>
      <Round x={side*1.02} y={1.17} z={4} r={0.06} h={1.7} c={brass}/>
      <group position={[side*4.4,0.31,3.05]}><Planter x={0} z={0} w={0.72} d={0.86}/></group>
      {[[2.82,2.2],[2.82,3.68],[5.94,3.12]].map(([x,z])=><group key={z} position={[side*x,0.33,z]}>
        <Round y={0.29} r={0.075} h={0.58} c={brass}/>
        <Round y={0.6} r={0.45} h={0.08} c={ivory}/>
        <Round y={0.76} r={0.08} h={0.26} c={champagne}/>
        {[-1,1].map(seat=><group key={seat} position={[seat*0.68,0,0]}>
          <Round y={0.21} r={0.22} h={0.42} c={jade}/>
          <Block x={seat*0.18} y={0.51} w={0.09} h={0.38} d={0.38} c={jade}/>
        </group>)}
      </group>)}
    </group>)}
  </group>;
}

function ScholarsPark() {
  const [x,z]=publicSpaces.scholarsPark.at;
  return <group position={[x,0.03,z]}>
    <Round y={0.04} r={2.28} h={0.08} c={paving} s={24}/>
    <Round y={0.23} r={1.52} h={0.32} c={ivory} s={24}/>
    <Round y={0.4} r={1.32} h={0.045} c="#70b7c2" s={24}/>
    <Round y={0.72} r={0.16} r2={0.32} h={0.63} c={ivory}/>
    <Round y={1.08} r={0.69} r2={0.37} h={0.22} c={ivory} s={16}/>
    <Round y={1.2} r={0.59} h={0.04} c="#84cbd0" s={16}/>
    {[-1,1].map(side=><group key={side}>
      <Seating x={side*2.8} angle={-side*Math.PI/2}/>
      <Seating x={side*6.65} angle={-side*Math.PI/2}/>
      <Planter x={side*8.75} z={0.1} w={2.1} d={0.9}/>
      {[-1,1].flatMap(row=>[3.8,8.9].map(offset=>
        <group key={row+':'+offset} position={[side*offset,0,row*1.79]}>
          <Round y={0.72} r={0.11} h={1.44} c="#775840" s={7}/>
          <Round y={1.67} r={0.92} r2={0.64} h={1.17} c={row===1?'#618855':'#729755'} s={9}/>
          <Round y={2.42} r={0.45} r2={0.92} h={0.45} c="#96ae65" s={9}/>
        </group>))}
    </group>)}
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
    <Block y={h/2+0.1} w={3.05} h={h} d={3.1} c={variant%2===0?wall:PH.adobe}/>
    {variant%2===1&&<Block y={h*0.72+0.1} w={3.22} h={h*0.52} d={3.26} c={PH.narra}/>}
    <HipRoof y={h+0.1} w={3.1} d={3.12} h={0.85+variant%2*0.2} c={roof} eave={0.58} trim={PH.tejaDark} ridge={PH.kamagong} soffit={PH.narra} rafters={false}/>
    <Block x={0.66} y={0.58} z={1.58} w={0.51} h={0.99} d={0.108} c={slate}/>
    <CapizWindow x={-0.57} y={0.83} z={1.58} w={0.82} h={0.62} pane={PH.capizAmber} ventanilla={false}/>
    {[-1,1].map(s=><Block key={s} x={s*1.55} y={0.85} z={0.15} w={0.09} h={0.58} d={0.78} c={PH.capizAmber} shadow={false}/>)}
    <Block y={0.85} z={-1.57} w={0.85} h={0.58} d={0.09} c={PH.capizAmber} shadow={false}/>
    <Block x={0.57} z={1.82} y={0.17} w={1.06} h={0.24} d={0.63} c={paving}/>
    <Block x={0.57} z={1.66} y={1.19} w={1.14} h={0.12} d={0.76} c={roof}/>
    <Planter x={-1.03} z={1.83} w={0.79} d={0.39}/>
    {variant%2===1&&<CapizWindow y={1.7} z={1.66} w={0.66} h={0.54} pane={PH.capizSoft} ventanilla={false}/>}
  </>;
}

function Cafe({variant}:{variant:number}) {
  return <>
    <Block x={-0.62} y={0.9} w={3.92} h={1.57} d={2.86} c={walls[variant%walls.length]}/>
    <HipRoof x={-0.62} y={1.68} w={3.92} d={2.86} h={0.78} c={roofs[variant%roofs.length]} eave={0.5} trim={PH.tejaDark} soffit={PH.narra} rafters={false}/>
    <Block x={-0.62} y={0.91} z={1.44} w={3.28} h={0.83} d={0.09} c="#edba72" shadow={false}/>
    <Block x={-0.62} y={0.95} z={-1.44} w={2.4} h={0.62} d={0.09} c="#e3c688" shadow={false}/>
    {[-2.59,1.35].map(x=><Block key={x} x={x} y={0.92} z={0} w={0.09} h={0.68} d={1.45} c="#edba72" shadow={false}/>)}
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
    <Block y={0.52} w={2.44} h={0.72} d={2.59} c={PH.coral}/>
    <HipRoof y={height+0.11} w={2.38} d={2.53} h={0.66} c={roof} eave={0.44} trim={PH.roofDark} soffit={PH.narra} rafters={false}/>
    <Block x={0.6} y={0.53} z={1.28} w={0.48} h={0.93} d={0.13} c={slate}/>
    <Block x={-0.58} y={0.8} z={1.29} w={0.59} h={0.52} d={0.11} c="#edba72"/>
    {[-0.58,0.58].map((x,i)=><Block key={x} x={x} y={height-0.29} z={1.31} w={0.63} h={0.4} d={0.1} c={i===0?'#e3c688':glass}/>)}
    {[-1,1].map(s=><Block key={s} x={s*1.21} y={height-0.45} z={0} w={0.08} h={0.52} d={0.68} c="#e3c688" shadow={false}/>)}
    <Block x={0.56} y={0.17} z={1.43} w={0.85} h={0.16} d={0.46} c={paving}/>
  </>;
}

function Storefront({variant}:{variant:number}) {
  const color=walls[variant%walls.length];
  return <>
    <Block y={0.88} w={3.48} h={1.65} d={2.62} c={color}/>
    <Block y={1.74} w={3.61} h={0.17} d={2.77} c={ivory}/>
    {[-1,1].map(s=><Block key={s} x={s*0.86} y={0.79} z={1.35} w={1.41} h={0.99} d={0.124} c="#edba72" shadow={false}/>)}
    {[-1,1].map(s=><Block key={'s'+s} x={s*1.76} y={0.86} z={0} w={0.09} h={0.76} d={1.35} c="#e3c688" shadow={false}/>)}
    <Block y={0.88} z={-1.33} w={2.1} h={0.66} d={0.09} c="#e3c688" shadow={false}/>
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
    <BriseSoleil x={sweep} y={base+h/2} z={coreD/2-0.05} w={coreW-0.25} h={h-0.2} d={0.12} count={Math.max(5,Math.round(coreW*1.4))} c={PH.molave}/>
    {Array.from({length:floors},(_,row)=><group key={row} position={[sweep,base+row*floor,-0.13]}>
      <Block y={0.125} w={coreW+0.1+(mixed&&row%2===1?.2:0)} h={mixed&&row%2===1?.15:.082} d={coreD+0.12+(mixed&&row%2===1?.24:0)} c={facade} shadow={row%2===0}/>
      {[-1,1].flatMap(s=>[-1,0,1].map(i=><group key={s+':'+i}>
        <Block x={i*coreW*0.26} z={s*(coreD/2+0.018)} y={0.48} w={coreW*.192} h={0.43} d={0.072} c={(i+row+variant)%5===0?'#cbb882':isGlass?'#78a1a4':glass} shadow={false}/>
        <Block x={s*(coreW/2+0.018)} z={i*coreD*0.265} y={0.48} w={0.073} h={0.43} d={coreD*.197} c={isGlass?'#75999a':glass} shadow={false}/>
      </group>))}
    </group>)}
    <Block x={sweep} y={base+h+0.065} z={-0.13} w={coreW+0.18} h={0.14} d={coreD+0.18} c={facade}/>
    <Block x={sweep-0.18} y={base+h+0.39} z={-0.54} w={coreW*setback} h={0.59} d={coreD*.56} c={isTower?'#819c99':facade}/>
    <Block x={sweep-0.18} y={base+h+0.72} z={-0.54} w={coreW*setback+0.15} h={0.13} d={coreD*.56+0.13} c={PH.capiz}/>
    <Block x={sweep+0.64} z={coreD*0.33} y={base+h+0.16} w={coreW*.4} h={0.093} d={coreD*.21} c={garden}/>
    {isTower&&variant%2===0&&<Round x={sweep-0.31} z={-0.69} y={base+h+1.11} r={0.037} h={0.75} c={slate} s={6}/>}
  </>;
}

function Hospital() {
  // Clean Architectural White City Hospital Medical Center (~14.8w x 7.2d)
  const white='#f5f3ec', wingWhite='#edeae0', roofLight='#dde0da', trim='#e5e1d5', red='#c85249';
  return <>
    <Block y={0.14} w={14.8} h={0.24} d={7.2} c={paving}/>
    {/* Central 4-Story Clean White Hospital Tower */}
    <Block y={2.48} z={-0.65} w={8.2} h={4.55} d={4.5} c={white}/>
    <Block y={4.82} z={-0.65} w={8.48} h={0.18} d={4.75} c={trim}/>
    <Block y={4.94} z={-0.65} w={7.95} h={0.09} d={4.25} c={roofLight}/>
    {/* Flanking 3-Story East & West Inpatient Wings */}
    {[-5.4,5.4].map(wx=><group key={'wing'+wx} position={[wx,0,-0.65]}>
      <Block y={1.85} w={3.65} h={3.3} d={4.1} c={wingWhite}/>
      <Block y={3.58} w={3.85} h={0.16} d={4.3} c={trim}/>
      <Block y={3.68} w={3.4} h={0.08} d={3.85} c={roofLight}/>
      {[0,1,2].map(row=>[-1.0,0,1.0].map((x,i)=><group key={row+':'+x}>
        <Block x={x} y={0.92+row*0.95} z={2.07} w={0.72} h={0.5} d={0.07} c={(i+row)%2===0?'#e3c688':glass} shadow={false}/>
        <Block x={x} y={0.92+row*0.95} z={-2.07} w={0.72} h={0.5} d={0.07} c={(i+row)%2===1?'#e3c688':glass} shadow={false}/>
      </group>))}
      <Block y={3.86} z={-0.4} w={1.35} h={0.28} d={1.15} c="#b8beb8"/>
    </group>)}
    {/* Central Tower Ribbon Windows (Front & Rear) */}
    {[0,1,2,3].map(row=><group key={row} position={[0,1.05+row*0.96,-0.65]}>
      {[-3.0,-1.8,-0.6,0.6,1.8,3.0].map((x,i)=><Block key={x} x={x} z={2.27} w={0.82} h={0.52} d={0.07} c={(i+row)%2===0?'#e3c688':glass} shadow={false}/>)}
      {[-3.0,-1.8,-0.6,0.6,1.8,3.0].map((x,i)=><Block key={'b'+x} x={x} z={-2.27} w={0.82} h={0.52} d={0.07} c={(i+row)%2===1?'#e3c688':glass} shadow={false}/>)}
    </group>)}
    {/* Emergency Department Entrance Wing & Dual Ambulance Canopy */}
    <Block x={-1.8} y={1.18} z={2.05} w={5.2} h={1.9} d={1.75} c={white}/>
    <Block x={2.65} y={1.22} z={2.15} w={3.65} h={0.18} d={1.65} c={red}/>
    {[-1.55,0,1.55].map(dx=><Round key={dx} x={2.65+dx} z={2.85} y={0.68} r={0.08} h={1.15} c={white} s={6}/>)}
    {/* Two Parked Ambulances */}
    {[1.85,3.45].map(ax=><group key={ax} position={[ax,0.28,2.25]}>
      <Block y={0.22} w={0.72} h={0.42} d={1.18} c={white}/>
      <Block y={0.28} z={-0.05} w={0.75} h={0.09} d={0.74} c={red}/>
      <Block y={0.46} z={0.25} w={0.24} h={0.08} d={0.16} c={red}/>
    </group>)}
    {/* Clean Rooftop Helipad (East) + Single Crisp Medical Cross (West) */}
    <Round x={1.95} z={-0.65} y={5.02} r={1.38} h={0.08} c="#6d787a" s={18}/>
    <Round x={1.95} z={-0.65} y={5.06} r={1.18} h={0.04} c={white} s={18}/>
    <Round x={1.95} z={-0.65} y={5.08} r={1.04} h={0.04} c="#6d787a" s={18}/>
    <Block x={1.62} z={-0.65} y={5.1} w={0.14} h={0.03} d={0.85} c={white} shadow={false}/>
    <Block x={2.28} z={-0.65} y={5.1} w={0.14} h={0.03} d={0.85} c={white} shadow={false}/>
    <Block x={1.95} z={-0.65} y={5.1} w={0.68} h={0.03} d={0.14} c={white} shadow={false}/>
    {/* Single Crisp Rooftop Medical Cross on Light Roof */}
    <Block x={-1.95} z={-0.65} y={5.06} w={1.85} h={0.12} d={0.56} c={red}/>
    <Block x={-1.95} z={-0.65} y={5.06} w={0.56} h={0.12} d={1.85} c={red}/>
    {/* Subtle Front Facade Cross */}
    <Block x={-1.8} z={2.95} y={1.42} w={0.78} h={0.24} d={0.08} c={red} shadow={false}/>
    <Block x={-1.8} z={2.95} y={1.42} w={0.24} h={0.78} d={0.08} c={red} shadow={false}/>
  </>;
}

function FireStation() {
  // Plot-Maximizing 4-Bay City Fire Station Headquarters (11.6w x 7.8d)
  const brick=PH.teja, brickDark=PH.tejaDark, trim=PH.ivory, door=PH.kamagong;
  const slateDark=PH.roofDark, warmGlow=PH.capiz, gold=PH.gold;
  return <>
    {/* Full-Plot Reinforced Concrete Apron & Response Drive */}
    <Block y={0.14} w={11.6} h={0.26} d={7.8} c={paving}/>
    <Block y={0.28} z={2.6} w={11.2} h={0.04} d={2.2} c="#c2b8a3" shadow={false}/>
    {/* Main 2-Story Wide 4-Bay Firehouse Hall */}
    <Block x={-1.05} y={2.05} z={-1.15} w={9.1} h={3.65} d={4.9} c={brick}/>
    <Block x={-1.05} y={1.98} z={-1.15} w={9.32} h={0.16} d={5.1} c={trim}/>
    <Block x={-1.05} y={3.96} z={-1.15} w={9.45} h={0.22} d={5.22} c={trim}/>
    <Block x={-1.05} y={4.16} z={-1.15} w={8.85} h={0.18} d={4.65} c={slateDark}/>
    {/* Illuminated Rooftop Skylight Strip */}
    <Block x={-1.05} y={4.29} z={-1.15} w={5.6} h={0.1} d={1.45} c={warmGlow} shadow={false}/>
    {/* Tall Classic Hose-Drying Bell & Watch Tower (East Corner) */}
    <Block x={4.45} y={3.18} z={-1.35} w={2.15} h={5.9} d={2.35} c={brickDark}/>
    <Block x={4.45} y={4.0} z={-1.35} w={2.32} h={0.16} d={2.52} c={trim}/>
    <Block x={4.45} y={6.18} z={-1.35} w={2.38} h={0.22} d={2.58} c={trim}/>
    {/* Illuminated Watch-Room Windows on All Sides */}
    <Block x={4.45} y={5.25} z={-0.14} w={1.35} h={0.95} d={0.08} c={warmGlow} shadow={false}/>
    <Block x={4.45} y={5.25} z={-2.56} w={1.35} h={0.95} d={0.08} c={warmGlow} shadow={false}/>
    <Block x={5.56} y={5.25} z={-1.35} w={0.08} h={0.95} d={1.35} c={warmGlow} shadow={false}/>
    <HipRoof x={4.45} y={6.3} z={-1.35} w={2.25} d={2.45} h={1.0} c={PH.teja} eave={0.48} trim={PH.tejaDark} ridge={gold} soffit={PH.narra} rafters={false}/>
    <Round x={4.45} y={7.48} z={-1.35} r={0.07} h={0.48} c={gold} s={8}/>
    {/* Four Wide Fire Engine Garage Bay Doors */}
    {[-4.2,-2.1,0.0,2.1].map(x=><group key={x} position={[x,0,1.34]}>
      <Block y={1.04} w={1.82} h={1.74} d={0.14} c={trim}/>
      <Block y={0.98} z={0.05} w={1.58} h={1.54} d={0.1} c={door}/>
      <Block y={1.96} z={0.05} w={1.88} h={0.14} d={0.2} c={trim}/>
    </group>)}
    {/* Upper Crew Quarters Windows (Front, Rear & West Side) */}
    {[-4.2,-2.1,0.0,2.1].map(x=><group key={'w'+x}>
      <Block x={x} y={2.98} z={1.34} w={1.25} h={0.82} d={0.08} c={warmGlow} shadow={false}/>
      <Block x={x} y={2.98} z={-3.64} w={1.25} h={0.82} d={0.08} c={warmGlow} shadow={false}/>
    </group>)}
    {[-2.2,-0.1].map(z=><Block key={'ws'+z} x={-5.64} y={2.98} z={z} w={0.08} h={0.82} d={1.2} c={warmGlow} shadow={false}/>)}
    {/* Three Parked Fire Engines & Ladder Truck on Front Response Apron */}
    {[-4.2,-1.05,2.1].map((fx,i)=><group key={fx} position={[fx,0.28,2.58]}>
      <Block y={0.28} w={0.86} h={0.5} d={i===1?1.78:1.48} c="#cc463b"/>
      <Block y={0.58} z={-0.12} w={0.46} h={0.13} d={i===1?1.45:1.15} c="#e4e0d2"/>
      <Block y={0.58} z={0.52} w={0.38} h={0.1} d={0.15} c="#f0c05a"/>
    </group>)}
  </>;
}

function PoliceStation() {
  // Plot-Maximizing 3-Story City Police Headquarters (11.6w x 7.8d)
  const stone='#e3dac6', trimLight='#faf5e8', navy='#324b61', accent='#527ea6';
  const slateDark='#33464f', warmGlow='#f7cf88', gold='#e0b960';
  return <>
    {/* Full-Plot Civic Stone Plaza & Patrol Forecourt */}
    <Block y={0.14} w={11.6} h={0.26} d={7.8} c={paving}/>
    <Block y={0.28} z={2.65} w={11.2} h={0.04} d={2.1} c="#c2b8a3" shadow={false}/>
    {/* Main 3-Story Wide Police Headquarters Volume */}
    <Block y={2.42} z={-1.15} w={10.8} h={4.35} d={4.85} c={stone}/>
    <Block y={1.85} z={-1.15} w={11.05} h={0.16} d={5.08} c={trimLight}/>
    <Block y={3.32} z={-1.15} w={11.05} h={0.16} d={5.08} c={trimLight}/>
    <Block y={4.66} z={-1.15} w={11.15} h={0.24} d={5.18} c={navy}/>
    <Block y={4.84} z={-1.15} w={10.5} h={0.14} d={4.6} c={slateDark}/>
    {/* Civic Police Blue Accent Fascia Band */}
    <Block y={4.16} z={1.32} w={10.84} h={0.3} d={0.1} c={accent} shadow={false}/>
    <Block y={4.16} z={-3.62} w={10.84} h={0.3} d={0.1} c={accent} shadow={false}/>
    {/* Grand 4-Column Command Entrance Portico & Golden Badge Emblem */}
    <Block y={1.88} z={1.68} w={3.9} h={0.28} d={1.32} c={navy}/>
    <Block y={2.06} z={1.68} w={4.05} h={0.1} d={1.42} c={trimLight}/>
    {[-1.6,-0.55,0.55,1.6].map(x=><Round key={x} x={x} z={2.16} y={1.0} r={0.12} h={1.55} c={trimLight} s={8}/>)}
    <Block y={1.02} z={1.32} w={2.15} h={1.52} d={0.14} c={navy}/>
    <Block y={1.02} z={1.4} w={1.65} h={1.22} d={0.06} c={warmGlow} shadow={false}/>
    <Round y={2.75} z={1.35} r={0.38} h={0.1} c={gold} s={14} rx={Math.PI/2}/>
    {/* 3-Story Front, Rear & Side Headquarters Windows */}
    {[0,1,2].map(row=>[-4.2,-2.75,2.75,4.2].map((x,i)=><group key={row+':'+x}>
      <Block x={x} y={1.05+row*1.22} z={1.32} w={0.95} h={0.68} d={0.08} c={(i+row)%2===0?warmGlow:glass} shadow={false}/>
      <Block x={x} y={1.05+row*1.22} z={-3.62} w={0.95} h={0.68} d={0.08} c={(i+row)%2===1?warmGlow:glass} shadow={false}/>
    </group>))}
    {[-1,1].map(s=>[0,1,2].map(row=>[-2.2,0.0].map(z=>(
      <Block key={s+':'+row+':'+z} x={s*5.44} y={1.05+row*1.22} z={z} w={0.08} h={0.68} d={1.15} c={row%2===0?warmGlow:glass} shadow={false}/>
    ))))}
    {/* Rooftop Dispatch Comms Hub, Mast & Helipad Ring */}
    <Block x={3.2} z={-1.15} y={5.28} w={2.15} h={0.78} d={1.85} c="#959b95"/>
    <Block x={3.2} z={-0.2} y={5.32} w={1.55} h={0.38} d={0.06} c={warmGlow} shadow={false}/>
    <Round x={3.2} z={-1.15} y={6.55} r={0.06} h={1.95} c={slateDark} s={6}/>
    <Round x={3.2} z={-1.15} y={6.95} r={0.44} h={0.08} c={accent} s={12}/>
    <Round x={-2.6} z={-1.15} y={4.96} r={1.65} h={0.08} c="#50626b" s={20}/>
    <Round x={-2.6} z={-1.15} y={5.01} r={1.32} h={0.04} c={gold} s={20}/>
    <Round x={-2.6} z={-1.15} y={5.03} r={1.14} h={0.04} c="#50626b" s={20}/>
    {/* Four Parked Patrol Cruisers */}
    {[-4.2,-1.4,1.4,4.2].map(x=><group key={x} position={[x,0.28,2.78]}>
      <Block y={0.18} w={0.68} h={0.3} d={1.22} c="#f0ede3"/>
      <Block y={0.35} z={-0.06} w={0.56} h={0.19} d={0.62} c={navy}/>
      <Block y={0.48} z={-0.04} w={0.36} h={0.07} d={0.12} c={accent}/>
    </group>)}
  </>;
}

function WaterTower() {
  const steel='#69777b', tank='#d9d3c2', cap='#788d91';
  const legs:[number,number][]=[[-1.1,-1.1],[1.1,-1.1],[1.1,1.1],[-1.1,1.1]];
  return <>
    <Block y={0.08} w={4.35} h={0.14} d={4.35} c="#b8b39e"/>
    {/* Perimeter low wall */}
    <Block z={-2.08} y={0.28} w={4.25} h={0.32} d={0.12} c="#8c9288"/>
    <Block z={2.08} y={0.28} w={4.25} h={0.32} d={0.12} c="#8c9288"/>
    <Block x={-2.08} y={0.28} w={0.12} h={0.32} d={4.25} c="#8c9288"/>
    <Block x={2.08} y={0.28} w={0.12} h={0.32} d={4.25} c="#8c9288"/>
    {/* Four support stilts + central riser pipe */}
    {legs.map(([lx,lz],i)=><Round key={i} x={lx*0.78} z={lz*0.78} y={2.15} r={0.11} h={4.1} c={steel} s={7}/>)}
    <Round y={2.15} r={0.26} h={4.1} c="#7d8a8d" s={10}/>
    {/* Horizontal bracing rings */}
    {[1.4,2.85].map(y=><group key={y}>
      <Block y={y} z={0.86} w={1.72} h={0.09} d={0.09} c={steel}/>
      <Block y={y} z={-0.86} w={1.72} h={0.09} d={0.09} c={steel}/>
      <Block y={y} x={0.86} w={0.09} h={0.09} d={1.72} c={steel}/>
      <Block y={y} x={-0.86} w={0.09} h={0.09} d={1.72} c={steel}/>
    </group>)}
    {/* Catwalk & cylindrical tank */}
    <Round y={4.15} r={1.62} h={0.12} c={steel} s={14}/>
    <Round y={5.1} r={1.38} h={1.85} c={tank} s={16}/>
    <Round y={5.1} r={1.41} h={0.14} c="#6d8c93" s={16}/>
    <Round y={6.42} r={0.18} r2={1.48} h={0.82} c={cap} s={16}/>
    <Round y={7.05} r={0.04} h={0.55} c={steel} s={6}/>
  </>;
}

function SolarFarm() {
  const panel='#2e516b', frame='#bfc6c4';
  return <>
    <Block y={0.08} w={7.1} h={0.14} d={5.5} c="#b8b5a3"/>
    {/* Three rows of tilted solar arrays */}
    {[-1.65,0,1.65].map((z,row)=><group key={row} position={[-0.65,0,z]}>
      {[-1.95,0,1.95].map((x,col)=><group key={col} position={[x,0,0]}>
        <Block y={0.34} w={0.16} h={0.56} d={0.16} c={slate}/>
        <Block y={0.68} w={1.68} h={0.08} d={1.08} rx={0.34} c={frame}/>
        <Block y={0.72} w={1.54} h={0.06} d={0.94} rx={0.34} c={panel}/>
      </group>)}
    </group>)}
    {/* Inverter / transformer substation shed */}
    <Block x={2.65} y={0.68} z={-0.8} w={1.35} h={1.15} d={2.65} c="#cfd0c4"/>
    <Block x={2.65} y={1.3} z={-0.8} w={1.48} h={0.14} d={2.78} c={slate}/>
    <Round x={2.65} z={1.35} y={0.58} r={0.38} h={0.95} c="#7d8f8b" s={10}/>
    <Round x={2.65} z={1.35} y={1.12} r={0.12} h={0.28} c={ivory} s={8}/>
  </>;
}

function SportsComplex() {
  const turf='#68945c', line='#ede9da';
  return <>
    <Block y={0.1} w={7.2} h={0.16} d={6.25} c={paving}/>
    {/* Green pitch */}
    <Block x={-0.45} y={0.2} w={5.45} h={0.06} d={4.95} c={turf}/>
    {/* White court markings */}
    <Block x={-0.45} z={-2.25} y={0.24} w={5.0} h={0.02} d={0.09} c={line} shadow={false}/>
    <Block x={-0.45} z={2.25} y={0.24} w={5.0} h={0.02} d={0.09} c={line} shadow={false}/>
    <Block x={-2.95} y={0.24} w={0.09} h={0.02} d={4.55} c={line} shadow={false}/>
    <Block x={2.05} y={0.24} w={0.09} h={0.02} d={4.55} c={line} shadow={false}/>
    <Block x={-0.45} y={0.24} w={0.09} h={0.02} d={4.5} c={line} shadow={false}/>
    <Round x={-0.45} y={0.24} r={0.68} h={0.02} c={line} s={16}/>
    <Round x={-0.45} y={0.25} r={0.58} h={0.02} c={turf} s={16}/>
    {/* Bleachers on the east side */}
    {[0,1,2].map(step=><Block key={step} x={2.68+step*0.28} y={0.32+step*0.24} w={0.26} h={0.22+step*0.24} d={4.4} c={step===1?'#a36b57':ivory}/>)}
    {/* Corner floodlight masts */}
    {[[-3.2,-2.65],[-3.2,2.65],[2.3,-2.65],[2.3,2.65]].map(([fx,fz],i)=><group key={i} position={[fx,0,fz]}>
      <Round y={1.45} r={0.06} h={2.75} c={slate} s={6}/>
      <Block y={2.86} w={0.42} h={0.18} d={0.22} c={PH.capiz}/>
    </group>)}
  </>;
}

function Skyscraper({variant}:{variant:number}) {
  const floors=variant%2===0?10:12;
  const h=floors*0.74;
  const glassTone=variant%2===0?'#55828c':'#4a7380';
  const trim=variant%2===0?'#ddd4bc':'#c7c3b4';
  return <>
    <Block y={0.1} w={5.65} h={0.18} d={5.95} c={paving}/>
    {/* Stone podium */}
    <Block y={0.85} w={5.35} h={1.45} d={5.45} c={trim}/>
    {[-1.5,0,1.5].map(x=><Block key={x} x={x} y={0.72} z={2.75} w={1.05} h={0.95} d={0.12} c={glass}/>)}
    {/* Main tower shaft */}
    <Block y={1.55+h/2} w={4.35} h={h} d={4.45} c={glassTone}/>
    {/* Floor spandrel bands + 4-sided lit office window accents */}
    {Array.from({length:floors},(_,r)=><group key={r} position={[0,1.92+r*0.74,0]}>
      <Block w={4.48} h={0.12} d={4.58} c={trim} shadow={r%3===0}/>
      {[-1.3,0,1.3].map((pos,i)=><group key={i}>
        <Block x={pos} y={0.34} z={2.24} w={0.86} h={0.42} d={0.06} c={(r+i+variant)%3===0?'#e3c688':glass} shadow={false}/>
        <Block x={pos} y={0.34} z={-2.24} w={0.86} h={0.42} d={0.06} c={(r+i+variant+1)%3===0?'#e3c688':glass} shadow={false}/>
        <Block x={2.19} y={0.34} z={pos} w={0.06} h={0.42} d={0.86} c={(r+i+variant+2)%3===0?'#e3c688':glass} shadow={false}/>
        <Block x={-2.19} y={0.34} z={pos} w={0.06} h={0.42} d={0.86} c={(r+i+variant)%3===0?'#e3c688':glass} shadow={false}/>
      </group>)}
    </group>)}
    {/* Corner vertical molave brise-soleil fins & glowing lantern crown */}
    <BriseSoleil y={1.55+h/2} z={2.26} w={4.0} h={h-0.2} d={0.14} count={7} c={PH.molave}/>
    {[-2.18,2.18].flatMap(x=>[-2.22,2.22].map(z=><Block key={x+':'+z} x={x} z={z} y={1.55+h/2} w={0.22} h={h+0.15} d={0.22} c={trim}/>))}
    {/* Stepped tropical lantern crown + spire */}
    <Block y={1.55+h+0.55} w={3.15} h={1.1} d={3.25} c={glassTone}/>
    <Block y={1.55+h+0.55} w={3.22} h={0.52} d={3.32} c={PH.capiz} shadow={false}/>
    <Block y={1.55+h+1.16} w={3.3} h={0.14} d={3.4} c={trim}/>
    <HipRoof y={1.55+h+1.24} w={3.1} d={3.2} h={0.62} c={PH.roofBronze} eave={0.42} trim={PH.gold} ridge={PH.goldBright} soffit={PH.narra} rafters={false}/>
    <Round y={1.55+h+2.65} r={0.055} r2={0.12} h={1.75} c={PH.gold} s={8}/>
  </>;
}

function Factory() {
  const brick='#9e6b58', steel='#697577', roof='#79827e';
  return <>
    <Block y={0.1} w={6.75} h={0.16} d={5.45} c="#aba99a"/>
    {/* Main industrial hall with 3 sawtooth roof bays */}
    <Block x={-0.65} y={1.25} z={-0.25} w={4.8} h={2.15} d={4.15} c={brick}/>
    <Block x={-0.65} y={2.6} z={-0.25} w={5.0} h={0.12} d={4.3} c={PH.narra} shadow={false}/>
    {[-1.5,0,1.5].map((dx,i)=><group key={i} position={[-0.65+dx,2.7,-0.25]} rotation={[0,0,-0.32]}>
      <Block w={1.62} h={0.16} d={4.25} c={PH.teja}/>
      <Block x={0.65} y={-0.16} w={0.12} h={0.34} d={4.1} c={PH.capiz} shadow={false}/>
    </group>)}
    {/* Loading bay doors + lit upper clerestory windows + shipping crates */}
    {[-1.85,-0.25].map(x=><group key={x}>
      <Block x={x} y={0.78} z={1.85} w={1.22} h={1.18} d={0.1} c="#4e585a"/>
      <Block x={x} y={1.78} z={1.86} w={1.15} h={0.36} d={0.08} c="#e3c688" shadow={false}/>
    </group>)}
    <Block x={1.85} y={0.55} z={1.45} w={1.2} h={0.78} d={0.75} c="#b88454"/>
    <Block x={1.95} y={0.48} z={0.35} w={1.05} h={0.64} d={0.72} c="#5b7c86"/>
    {/* Twin industrial smokestacks with red-and-white safety bands */}
    {[-0.95,-2.05].map((z,i)=><group key={i} position={[2.25,0,z]}>
      <Round y={0.35} r={0.55} h={0.55} c={steel} s={10}/>
      <Round y={2.85} r={0.28} r2={0.44} h={4.65} c="#8c8a7d" s={12}/>
      <Round y={4.35} r={0.31} h={0.36} c="#c45147" s={12}/>
      <Round y={4.72} r={0.30} h={0.34} c="#ebe5d5" s={12}/>
      <Round y={5.05} r={0.32} h={0.14} c={slate} s={12}/>
    </group>)}
  </>;
}

function PowerPlant() {
  const concrete='#bdb9a8', turbine='#6f7e82', hazard='#d4a048';
  return <>
    <Block y={0.1} w={7.15} h={0.16} d={6.15} c="#a8a799"/>
    {/* Main turbine generator hall */}
    <Block x={-1.1} y={1.35} z={0.65} w={4.35} h={2.35} d={3.35} c={concrete}/>
    <Block x={-1.1} y={2.6} z={0.65} w={4.55} h={0.18} d={3.55} c={turbine}/>
    <Block x={-1.1} y={2.15} z={2.35} w={4.38} h={0.18} d={0.08} c={hazard} shadow={false}/>
    {[-2.35,-1.1,0.15].map((x,i)=><Block key={x} x={x} y={1.35} z={2.35} w={0.78} h={0.78} d={0.08} c={i===1?glass:'#e3c688'} shadow={false}/>)}
    {/* Cooling tower (stepped hyperboloid silhouette) */}
    <group position={[2.05,0,-1.05]}>
      <Round y={1.05} r={1.05} r2={1.38} h={1.95} c={concrete} s={16}/>
      <Round y={2.75} r={0.86} r2={1.05} h={1.55} c={concrete} s={16}/>
      <Round y={3.95} r={0.96} r2={0.86} h={0.95} c={concrete} s={16}/>
      <Round y={4.42} r={0.97} h={0.12} c={slate} s={16}/>
      <Round y={4.44} r={0.82} h={0.1} c="#444e52" s={16}/>
    </group>
    {/* Outdoor high-voltage transformer substation + transmission pylon */}
    {[-2.25,-1.05].map(x=><group key={x} position={[x,0,-1.85]}>
      <Block y={0.65} w={0.88} h={1.05} d={0.95} c={turbine}/>
      {[-0.25,0.25].map(dx=><Round key={dx} x={dx} y={1.35} r={0.09} h={0.42} c="#ded9c8" s={7}/>)}
    </group>)}
    <group position={[2.15,0,1.65]}>
      <Round y={1.75} r={0.12} r2={0.28} h={3.3} c={slate} s={6}/>
      <Block y={2.55} w={1.65} h={0.1} d={0.1} c={slate}/>
      <Block y={3.15} w={1.15} h={0.1} d={0.1} c={slate}/>
    </group>
  </>;
}

function WindTurbine() {
  const tower='#e9e5d8', hub='#d7d2c4';
  return <>
    <Block y={0.08} w={4.25} h={0.14} d={4.25} c="#95a578"/>
    <Round y={0.18} r={1.05} h={0.16} c="#b8b4a4" s={12}/>
    {/* Control cabinet */}
    <Block x={1.25} z={1.05} y={0.46} w={0.75} h={0.68} d={0.65} c="#cfd0c6"/>
    {/* Tall tapered white mast & nacelle (animated blades mounted by WindTurbineRotors) */}
    <Round y={3.45} r={0.14} r2={0.34} h={6.4} c={tower} s={10}/>
    <Block y={6.72} z={0.18} w={0.42} h={0.42} d={1.05} c={hub}/>
  </>;
}

const windTurbineSites=[...support,...backgroundBuildings].filter(b=>b.kind==='windturbine');
export function WindTurbineRotors({motion}:{motion:boolean}) {
  const rotors=useRef<(Group|null)[]>([]);
  useFrame(({clock})=>{
    if(!motion)return;
    const t=clock.elapsedTime;
    rotors.current.forEach((rotor,i)=>{
      if(rotor)rotor.rotation.z=-(t*(1.35+(i%3)*0.18)+i*1.1);
    });
  });
  return <>
    {windTurbineSites.map(({at,angle=0},i)=><group key={at.join(',')} position={[at[0],0.06,at[1]]} rotation={[0,angle,0]}>
      <group ref={el=>{rotors.current[i]=el;}} position={[0,6.72,0.74]}>
        <Round rx={Math.PI/2} r={0.2} h={0.26} c="#e9e5d8" s={10}/>
        {[0,1,2].map(b=><group key={b} rotation={[0,0,b*Math.PI*2/3+0.35]}>
          <Block y={1.38} w={0.18} h={2.55} d={0.06} c="#f3f0e6"/>
          <Block y={2.55} w={0.13} h={0.32} d={0.065} c="#c6524b"/>
        </group>)}
      </group>
    </group>)}
  </>;
}

function WaterPlant() {
  const basinWall='#cfc9b8', waterBlue='#4f99a8', house='#b8b09c', accent='#467d96';
  return <>
    <Block y={0.1} w={7.15} h={0.16} d={6.15} c="#b5b2a0"/>
    {/* Two circular water clarifier / treatment basins */}
    {[-1.75,1.65].map((x,i)=><group key={i} position={[x,0,-0.85]}>
      <Round y={0.55} r={1.58} h={0.85} c={basinWall} s={20}/>
      <Round y={0.92} r={1.38} h={0.16} c={waterBlue} s={20}/>
      <Round y={1.02} r={0.26} h={0.22} c={basinWall} s={10}/>
      <Block y={1.08} w={2.85} h={0.09} d={0.22} ry={i===0?0.45:-0.65} c={slate}/>
    </group>)}
    {/* Pumping station building + blue intake pipes */}
    <Block x={-0.75} y={1.05} z={1.82} w={4.65} h={1.75} d={1.85} c={house}/>
    <Block x={-0.75} y={1.98} z={1.82} w={4.82} h={0.16} d={2.02} c={accent}/>
    <HipRoof x={-0.75} y={2.06} z={1.82} w={4.65} d={1.85} h={0.62} c={PH.teja} eave={0.42} trim={PH.tejaDark} soffit={PH.narra} rafters={false}/>
    {[-2.1,-0.75,0.6].map((x,i)=><Block key={x} x={x} y={1.05} z={2.76} w={0.82} h={0.62} d={0.08} c={i===1?glass:'#e3c688'} shadow={false}/>)}
    {/* Pressurized blue water storage tank */}
    <Round x={2.45} z={1.82} y={0.82} r={0.62} h={1.35} c={accent} s={14}/>
    <Round x={2.45} z={1.82} y={1.54} r={0.54} h={0.14} c={ivory} s={14}/>
  </>;
}

function Highrise({variant}:{variant:number}) {
  const floors=6+(variant%3);
  const h=floors*0.76;
  const isGlass=variant%2===0;
  const body=isGlass?['#567f89','#4d727e','#61858d'][variant%3]:['#c6b79f','#b9a690','#aeb3a5'][variant%3];
  const trim=isGlass?ivory:'#d9d0ba';
  return <>
    <Block y={0.09} w={4.6} h={0.16} d={4.52} c={paving}/>
    {/* Ground floor retail podium */}
    <Block y={0.76} w={4.32} h={1.25} d={4.2} c={trim}/>
    {[-1.25,0,1.25].map(x=><Block key={x} x={x} y={0.68} z={2.12} w={0.92} h={0.84} d={0.1} c={glass} shadow={false}/>)}
    {/* Tower shaft */}
    <Block y={1.38+h/2} w={3.85} h={h} d={3.72} c={body}/>
    {Array.from({length:floors},(_,r)=><group key={r} position={[0,1.72+r*0.76,0]}>
      <Block y={-0.3} w={3.96} h={0.11} d={3.84} c={trim} shadow={r%2===0}/>
      {[-1.15,0,1.15].map((pos,i)=><group key={i}>
        <Block x={pos} z={1.88} w={0.78} h={0.44} d={0.07} c={(i+r+variant)%3===0?'#e3c688':glass} shadow={false}/>
        <Block x={pos} z={-1.88} w={0.78} h={0.44} d={0.07} c={(i+r+variant+1)%3===0?'#e3c688':glass} shadow={false}/>
        <Block x={1.94} z={pos} w={0.07} h={0.44} d={0.74} c={(i+r+variant+2)%3===0?'#e3c688':glass} shadow={false}/>
        <Block x={-1.94} z={pos} w={0.07} h={0.44} d={0.74} c={(i+r+variant)%3===0?'#e3c688':glass} shadow={false}/>
      </group>)}
    </group>)}
    {/* Rooftop terrace + molave brise-soleil + glowing lantern penthouse */}
    <BriseSoleil y={1.38+h/2} z={1.9} w={3.5} h={h-0.2} d={0.12} count={6} c={PH.molave}/>
    <Block y={1.42+h} w={4.02} h={0.14} d={3.9} c={trim}/>
    <Block x={-0.45} z={-0.4} y={1.42+h+0.42} w={2.15} h={0.72} d={1.95} c={PH.capiz}/>
    <HipRoof x={-0.45} z={-0.4} y={1.42+h+0.78} w={2.2} d={2.0} h={0.55} c={variant%2===0?PH.teja:PH.roofBronze} eave={0.36} trim={PH.roofDark} soffit={PH.narra} rafters={false}/>
    <Block x={0.75} z={0.75} y={1.42+h+0.12} w={1.35} h={0.09} d={1.15} c={garden}/>
    {variant%2===1&&<Round x={-0.65} z={-0.5} y={1.42+h+1.35} r={0.04} h={1.25} c={slate} s={6}/>}
  </>;
}

function Monument() {
  // Celeres Sky Tower Tri-Tower Skybridge Complex (i--|--i)
  const marble='#eae3d0', gold='#e0b960', cyan='#8de9d8', pool='#4cc5d4';
  const sideX=11.8;
  const deckY=22.8, collarY=8.52;
  return <>
    {/* Continuous Grand Marble Promenade Plaza spanning all three towers */}
    <Block y={0.12} w={30.8} h={0.22} d={7.6} c="#cfc4aa"/>
    <Block y={0.25} w={26.2} h={0.08} d={2.8} c={marble} shadow={false}/>

    {/* === CENTRAL MAIN SKY TOWER (|) === */}
    <Round y={0.28} r={3.65} h={0.22} c={marble} s={28}/>
    <Round y={0.42} r={3.1} h={0.12} c={pool} s={28}/>
    <Round y={0.48} r={2.15} h={0.28} c={marble} s={24}/>
    {/* Four corner architectural gardens around main pool */}
    {[-4.35,4.35].flatMap(x=>[-2.65,2.65].map(z=><group key={x+':'+z} position={[x,0,z]}>
      <Block y={0.32} w={1.5} h={0.24} d={1.5} c={marble}/>
      <Round y={0.62} r={0.52} h={0.42} c="#6d9358" s={8}/>
    </group>))}
    {/* Sweeping tripod buttress legs rising to the central observation core */}
    {[0,1,2].map(i=>{
      const a=i*Math.PI*2/3;
      return <group key={i} rotation={[0,a,0]}>
        <Block z={1.4} y={3.4} w={0.42} h={6.2} d={0.52} rx={-0.14} c={marble}/>
        <Block z={1.15} y={3.4} w={0.14} h={6.2} d={0.58} rx={-0.14} c={gold}/>
      </group>;
    })}
    {/* The upper shaft rises independently of the two skybridges. */}
    <Round y={(0.4+collarY)/2} r={0.96} r2={1.18} h={collarY-0.4} c={marble} s={16}/>
    <Round y={(collarY+deckY)/2} r={0.62} r2={0.96} h={deckY-collarY} c={marble} s={16}/>
    <Round y={6.6} r={0.66} r2={1.22} h={0.22} c={gold} s={16}/>
    {/* Skybridge Junction Collar Ring on Main Tower (y = 8.4) */}
    <Round y={8.05} r={1.52} r2={1.08} h={0.48} c={marble} s={20}/>
    <Round y={8.52} r={1.58} h={0.58} c="#2c6375" s={20}/>
    <Round y={8.52} r={1.63} h={0.14} c={cyan} s={20}/>
    <Round y={8.92} r={1.48} h={0.18} c={gold} s={20}/>
    <group position={[0,deckY,0]}>
      <Round y={-0.75} r={2.45} r2={1.15} h={0.95} c={marble} s={24}/>
      <Round r={2.55} h={0.65} c="#2c6375" s={24}/>
      <Round r={2.62} h={0.18} c={cyan} s={24}/>
      <Round y={0.53} r={1.85} r2={2.55} h={0.45} c={marble} s={24}/>
      <Round y={0.93} r={1.65} h={0.36} c="#f7cf88" s={20}/>
      <Round y={1.23} r={1.78} h={0.16} c={gold} s={20}/>
      <Round y={3.35} r={0.07} r2={0.24} h={4.1} c={gold} s={10}/>
      <Round y={5.5} r={0.18} h={0.24} c={cyan} s={10}/>
    </group>

    {/* === TWIN FLANKING MINI SKY TOWERS (i) & ELEVATED SKYBRIDGES (--) === */}
    {[-1,1].map(side=><group key={'wing'+side}>
      {/* Flanking Mini Sky Tower */}
      <group position={[side*sideX,0,0]}>
        <Round y={0.28} r={2.6} h={0.22} c={marble} s={24}/>
        <Round y={0.42} r={2.15} h={0.12} c={pool} s={24}/>
        <Round y={0.48} r={1.45} h={0.26} c={marble} s={20}/>
        {/* Mini tripod buttresses */}
        {[0,1,2].map(i=>{
          const a=i*Math.PI*2/3;
          return <group key={i} rotation={[0,a,0]}>
            <Block z={0.95} y={2.35} w={0.28} h={4.1} d={0.36} rx={-0.14} c={marble}/>
            <Block z={0.78} y={2.35} w={0.1} h={4.1} d={0.4} rx={-0.14} c={gold}/>
          </group>;
        })}
        {/* Mini tapered shaft */}
        <Round y={4.4} r={0.45} r2={0.82} h={8.2} c={marble} s={14}/>
        <Round y={4.4} r={0.49} r2={0.86} h={0.18} c={gold} s={14}/>
        {/* Mini Panoramic Observation Pod (aligned at skybridge height y = 8.0..9.6) */}
        <Round y={8.02} r={1.65} r2={0.78} h={0.68} c={marble} s={20}/>
        <Round y={8.56} r={1.74} h={0.54} c="#2c6375" s={20}/>
        <Round y={8.56} r={1.8} h={0.14} c={cyan} s={20}/>
        <Round y={8.98} r={1.25} r2={1.74} h={0.34} c={marble} s={20}/>
        <Round y={9.26} r={1.1} h={0.28} c="#f7cf88" s={16}/>
        <Round y={9.48} r={1.2} h={0.14} c={gold} s={16}/>
        {/* Mini golden spire & cyan beacon */}
        <Round y={11.0} r={0.055} r2={0.16} h={2.9} c={gold} s={8}/>
        <Round y={12.52} r={0.14} h={0.2} c={cyan} s={8}/>
      </group>

      {/* Elevated Glass-and-Gold Skybridge connecting Mini Sky Tower to Main Sky Tower */}
      <group position={[side*(sideX/2),0,0]}>
        {/* Structural marble & gold underside deck */}
        <Block y={8.08} w={sideX-2.3} h={0.24} d={1.34} c={marble}/>
        <Block y={7.94} w={sideX-2.5} h={0.12} d={1.12} c={gold}/>
        {/* Panoramic enclosed glass skywalk tube + glowing warm interior walkway */}
        <Block y={8.52} w={sideX-2.2} h={0.68} d={1.12} c="#2c6375"/>
        <Block y={8.48} w={sideX-2.3} h={0.24} d={1.16} c="#f7cf88" shadow={false}/>
        <Block y={8.74} w={sideX-2.2} h={0.09} d={1.19} c={cyan} shadow={false}/>
        {/* Rhythmic vertical golden skybridge structural ribs */}
        {[-3.4,-1.7,0,1.7,3.4].map(rx=><Block key={rx} x={rx} y={8.52} w={0.14} h={0.78} d={1.24} c={gold}/>)}
        {/* Sleek roof cap */}
        <Block y={8.94} w={sideX-2.3} h={0.16} d={1.28} c={marble}/>
        {/* Sweeping diagonal support V-struts anchoring bridge into both towers */}
        <Block x={-side*3.3} y={7.1} w={0.24} h={2.4} d={0.34} rz={side*0.62} c={gold}/>
        <Block x={side*3.3} y={7.1} w={0.24} h={2.4} d={0.34} rz={-side*0.62} c={gold}/>
      </group>
    </group>)}
  </>;
}

function Billboard({variant}:{variant:number}) {
  const screens=['#8de9d8','#f7cf88','#f08882','#8cb5eb'];
  const accent=screens[variant%screens.length];
  return <>
    <Block y={0.08} w={4.3} h={0.14} d={1.85} c={paving}/>
    {/* Twin steel lattice support columns */}
    {[-1.35,1.35].map(x=><Round key={x} x={x} y={1.75} r={0.14} h={3.35} c="#455558" s={8}/>)}
    <Block y={1.6} w={2.75} h={0.12} d={0.12} c="#56676b"/>
    {/* Double-sided glowing digital billboard cabinet */}
    <Block y={4.05} w={4.25} h={2.15} d={0.42} c="#23363d"/>
    <Block y={4.05} z={0.23} w={3.85} h={1.75} d={0.06} c={accent} shadow={false}/>
    <Block y={4.05} z={-0.23} w={3.85} h={1.75} d={0.06} c={accent} shadow={false}/>
    {/* Graphic stripes across digital screen */}
    <Block x={-0.85} y={4.25} z={0.27} w={1.45} h={0.32} d={0.04} c="#1b3038" shadow={false}/>
    <Block x={0.65} y={3.75} z={0.27} w={1.85} h={0.24} d={0.04} c="#ffffff" shadow={false}/>
    {/* Top lighting rig */}
    {[-1.2,0,1.2].map(x=><group key={x} position={[x,5.2,0.38]}>
      <Block w={0.24} h={0.12} d={0.45} c="#455558"/>
      <Block y={-0.06} z={0.18} w={0.2} h={0.08} d={0.12} c={PH.capiz} shadow={false}/>
    </group>)}
  </>;
}

function MegaBillboard() {
  // Colossal Plot-Maximizing Double-Sided Uptown Digital Spectacular Billboard Plaza (25.4w x 9.6d)
  const limestone='#ece5d4', trimLight='#faf5e8', slateDark='#23363d', steel='#455558';
  const cyan='#8de9d8', warmGlow='#f7cf88', coral='#f08882', sky='#8cb5eb', gold='#e0b960';
  return <>
    {/* Full-Plot Landscaped Civic Media Plaza Plinth */}
    <Block y={0.14} w={25.4} h={0.26} d={9.6} c="#cfc6b2"/>
    <Block y={0.3} w={24.2} h={0.06} d={8.4} c="#dfd6c3" shadow={false}/>

    {/* Framed End Planters & Ornamental Trees */}
    {[-10.75,10.75].map((px,i)=><group key={'bp'+px} position={[px,0.3,0]}>
      <Block y={0.14} w={2.1} h={0.28} d={6.8} c={limestone}/>
      <Block y={0.29} w={1.8} h={0.05} d={6.5} c="#7c9d5e" shadow={false}/>
      {[-2.1,2.1].map((tz,ti)=><group key={tz} position={[0,0.3,tz]}>
        <Round y={0.44} r={0.07} h={0.74} c="#6d5440" s={6}/>
        <mesh position={[0,1.02,0]} material={material((i+ti)%2===0?'#6a9456':'#d894a4')} castShadow>
          <icosahedronGeometry args={[0.48,1]}/>
        </mesh>
      </group>)}
    </group>)}

    {/* Monumental Structural Limestone Pedestals & 4 Twin-Column Steel Truss Pylons */}
    {[-8.4,-2.8,2.8,8.4].map(x=><group key={'py'+x} position={[x,0,0]}>
      <Block y={0.82} w={1.65} h={1.15} d={1.85} c={limestone}/>
      <Block y={1.45} w={1.82} h={0.14} d={2.02} c={trimLight}/>
      {[-0.45,0.45].map(dx=><Round key={dx} x={dx} y={2.9} r={0.18} h={3.3} c={steel} s={10}/>)}
      <Block y={2.6} w={1.25} h={0.16} d={0.24} c="#56676b"/>
    </group>)}
    {/* Full-Width Structural Truss Spine */}
    <Block y={2.9} w={19.6} h={0.26} d={0.38} c={steel}/>
    <Block y={3.55} w={23.4} h={0.24} d={1.05} c={steel}/>

    {/* Colossal Double-Sided Widescreen LED Cabinet (24.0w x 6.4h, y = 3.65..10.05) */}
    <Block y={6.85} w={24.0} h={6.4} d={0.9} c={slateDark}/>
    {/* Brushed Limestone & Gold Outer Architectural Bezel */}
    <Block y={10.12} w={24.5} h={0.24} d={1.12} c={trimLight}/>
    <Block y={3.58} w={24.5} h={0.22} d={1.12} c={trimLight}/>
    <Block y={10.3} w={24.2} h={0.09} d={1.04} c={gold}/>

    {/* Front (+Z) & Rear (-Z) Glowing Multi-Panel Spectacular LED Screens */}
    {[1,-1].map(side=><group key={'sc'+side}>
      <Block y={6.85} z={side*0.48} w={22.8} h={5.5} d={0.08} c={cyan} shadow={false}/>
      {/* Left Feature Panel */}
      <Block x={-7.2} y={7.4} z={side*0.53} w={6.8} h={1.35} d={0.05} c="#1b3038" shadow={false}/>
      <Block x={-7.2} y={5.75} z={side*0.53} w={6.8} h={0.9} d={0.05} c="#ffffff" shadow={false}/>
      {/* Center Highlight Panel */}
      <Block x={0.4} y={6.85} z={side*0.53} w={7.4} h={4.35} d={0.05} c={warmGlow} shadow={false}/>
      <Block x={0.4} y={7.65} z={side*0.57} w={5.8} h={0.95} d={0.04} c={coral} shadow={false}/>
      <Block x={0.4} y={6.05} z={side*0.57} w={5.4} h={0.62} d={0.04} c="#1b3038" shadow={false}/>
      {/* Right Feature Panel */}
      <Block x={7.7} y={6.85} z={side*0.53} w={5.8} h={4.35} d={0.05} c={sky} shadow={false}/>
      <Block x={7.7} y={7.4} z={side*0.57} w={4.4} h={1.1} d={0.04} c="#ffffff" shadow={false}/>
      <Block x={7.7} y={5.85} z={side*0.57} w={4.4} h={0.65} d={0.04} c="#1b3038" shadow={false}/>
      {/* Top Cinema-Grade Floodlight Rigs */}
      {[-9.6,-6.4,-3.2,0,3.2,6.4,9.6].map(lx=><group key={'fl'+lx} position={[lx,10.34,side*0.78]}>
        <Block w={0.36} h={0.14} d={0.72} c={steel}/>
        <Block y={-0.08} z={side*0.3} w={0.3} h={0.1} d={0.16} c={PH.capiz} shadow={false}/>
      </group>)}
    </group>)}
  </>;
}

function Stadium() {
  // Open-Air Hollow Oval Bowl Stadium (modeled after Michigan Stadium, 25.4 x 16.8 footprint)
  const navy='#435e6b', maize='#d6b468', brick='#b5755e', turf='#659150', stripe='#729e5c',
    apron='#b8745c', line='#f4f1e6', rim='#dcd3be';
  const segments=28;
  const bowlRings:[number,number,number,number,number,string][]=[
    // [rx, rz, y, h, thickness, color]
    [11.85,7.85,1.45,2.75,0.65,rim],
    [11.2,7.3,2.38,0.52,0.95,'#587580'],
    [10.45,6.72,1.94,0.52,0.95,'#6b8891'],
    [9.7,6.14,1.5,0.52,0.95,'#526e7a'],
    [8.95,5.56,1.06,0.52,0.95,'#66838c'],
    [8.2,4.98,0.62,0.52,0.95,'#4d6975'],
  ];
  return <>
    <StadiumSurroundings/>
    <group scale={[1.38,1.05,1.08]}>
    {/* Flat oval concourse base & terracotta field apron (completely open center!) */}
    <group scale={[1.48,1,1]}>
      <Round y={0.08} r={8.55} h={0.14} c="#c9c4b6" s={40}/>
      <Round y={0.18} r={5.45} h={0.12} c={apron} s={36}/>
    </group>
    {/* Hollow 360° Stepped Oval Seating Bowl (perimeter segments leave the entire field open!) */}
    {Array.from({length:segments},(_,i)=>{
      const a=(i/segments)*Math.PI*2;
      const cos=Math.cos(a), sin=Math.sin(a);
      return <group key={i}>
        {bowlRings.map(([rx,rz,y,h,thick,color],ri)=>{
          const cx=cos*rx, cz=sin*rz;
          const tx=-sin*rx, tz=cos*rz;
          const segLen=Math.hypot(tx,tz)*(Math.PI*2/segments)*1.16;
          return <Block key={ri} x={cx} y={y} z={cz} w={thick} h={h} d={segLen} ry={Math.atan2(tx,tz)} c={color}/>;
        })}
        {i%2===0&&<Block x={cos*9.7} z={sin*6.15} y={1.55} w={0.18} h={0.09} d={3.75}
          ry={Math.atan2(cos*9.7,sin*6.15)} rx={0.46} c="#d8d4c8" shadow={false}/>}
      </group>;
    })}
    {/* Championship Gridiron / Sports Complex Field — 100% open & clearly visible inside the bowl! */}
    <Block y={0.28} w={13.2} h={0.06} d={7.2} c={turf} shadow={false}/>
    {[-4.4,-2.2,0,2.2,4.4].map(x=><Block key={x} x={x} y={0.315} w={1.1} h={0.02} d={7.0} c={stripe} shadow={false}/>)}
    {/* Navy End Zones with Maize-Gold lettering bars */}
    {[-5.7,5.7].map(ex=><group key={ex} position={[ex,0.32,0]}>
      <Block w={1.7} h={0.025} d={7.05} c={navy} shadow={false}/>
      <Block w={0.56} h={0.03} d={5.1} c={maize} shadow={false}/>
    </group>)}
    {/* Crisp White Sidelines & 10-Yard Lines */}
    <Block z={-3.5} y={0.335} w={13.1} h={0.02} d={0.11} c={line} shadow={false}/>
    <Block z={3.5} y={0.335} w={13.1} h={0.02} d={0.11} c={line} shadow={false}/>
    {[-4.8,-3.84,-2.88,-1.92,-0.96,0,0.96,1.92,2.88,3.84,4.8].map(x=><Block key={x} x={x} y={0.335} w={0.09} h={0.02} d={7.05} c={line} shadow={false}/>)}
    {/* Bold Maize-Gold Centerfield 'C' Emblem */}
    <Block y={0.345} w={1.55} h={0.025} d={1.65} c={maize} shadow={false}/>
    <Block x={0.28} y={0.352} w={1.05} h={0.025} d={0.88} c={turf} shadow={false}/>
    {/* Maize-Gold Goalposts */}
    {[-6.45,6.45].map(gx=><group key={gx} position={[gx,0.34,0]}>
      <Round y={0.48} r={0.045} h={0.96} c={maize} s={6}/>
      <Block y={0.94} w={0.08} h={0.08} d={1.38} c={maize}/>
      {[-0.66,0.66].map(gz=><Round key={gz} z={gz} y={1.45} r={0.04} h={1.05} c={maize} s={6}/>)}
    </group>)}
    {/* North & South Sideline Luxury Suite Pavilions with Warm Terracotta Corner Towers */}
    {[-1,1].map(side=><group key={'box'+side} position={[0,0,side*7.75]}>
      <Block y={2.45} w={15.2} h={4.65} d={2.15} c="#e2d9c4"/>
      <Block y={2.85} z={-side*1.09} w={14.6} h={2.4} d={0.08} c="#477783" shadow={false}/>
      <Block y={2.85} z={side*1.09} w={14.2} h={1.85} d={0.08} c="#477783" shadow={false}/>
      <Block y={4.86} w={15.5} h={0.22} d={2.35} c={navy}/>
      <Block y={4.22} z={side*1.09} w={14.6} h={0.18} d={0.08} c={maize} shadow={false}/>
      {[-8.25,8.25].map(tx=><group key={tx} position={[tx,0,0]}>
        <Block y={2.75} w={2.15} h={5.25} d={2.45} c={brick}/>
        <Block y={5.45} w={2.32} h={0.2} d={2.62} c="#e6dec9"/>
        <Block y={3.4} z={side*1.24} w={0.95} h={1.85} d={0.08} c="#f7cf88" shadow={false}/>
      </group>)}
    </group>)}
    {/* West & East Giant Freestanding End-Zone Jumbotron Scoreboards on Columns */}
    {[-1,1].map(side=><group key={'jb'+side} position={[side*11.95,0,0]}>
      {[-2.1,-0.7,0.7,2.1].map(pz=><Round key={pz} z={pz} y={1.65} r={0.18} h={3.25} c="#cfd5d8" s={8}/>)}
      <Block y={4.25} w={0.75} h={2.55} d={5.6} c={navy}/>
      <Block x={-side*0.4} y={4.28} w={0.08} h={1.95} d={4.85} c="#8de9d8" shadow={false}/>
      <Block x={-side*0.44} y={4.55} w={0.05} h={0.42} d={3.4} c={maize} shadow={false}/>
      <Block x={side*0.4} y={4.25} w={0.08} h={1.45} d={1.65} c={maize} shadow={false}/>
      <Block x={side*0.44} y={4.25} z={0.25} w={0.05} h={0.75} d={1.05} c={navy} shadow={false}/>
    </group>)}
  </group>
  </>;
}

const meridian={glass:'#1e5062',shell:PH.plaster,light:PH.capiz,bronze:PH.gold};

function MeridianWing() {
  const {glass,shell,light,bronze}=meridian;
  const [width,depth]=supportSizes.meridianWing;
  return <>
    <Block y={0.1} w={width} h={0.2} d={depth} c={paving}/>
    <Block y={2.22} w={width-0.56} h={4.12} d={6.72} c={glass}/>
    {[0.3,1.94,3.22,4.32].map(y=><Block key={y} y={y} w={width-0.1} h={0.18} d={7.14} c={shell}/>)}
    {[-1,1].map(side=><group key={side} rotation={[0,side===1?0:Math.PI,0]}>
      {[-5.36,-3.48,-1.6,1.6,3.48,5.36].map(x=>
        <Block key={x} x={x} y={2.28} z={3.39} w={0.22} h={4.03} d={0.24} c={shell}/>)}
      {[-4.4,-2.54,2.54,4.4].map(x=><Block key={x} x={x} y={1.08} z={3.37} w={1.46} h={1.22} d={0.06} c="#56838b"/>)}
      <Block y={1.08} z={3.41} w={2.36} h={1.52} d={0.08} c={light}/>
      {[-1.14,0,1.14].map(x=><Block key={x} x={x} y={1.08} z={3.48} w={0.08} h={1.54} d={0.11} c={slate}/>)}
      <Block y={1.84} z={3.6} w={3.55} h={0.14} d={0.8} c={bronze}/>
      {[-1,1].map(end=><group key={end}>
        <Block x={end*1.59} y={2.27} z={3.54} w={0.23} h={4.14} d={0.21} c={bronze}/>
        {[-1,0,1].map(i=><Block key={i} x={end*4.44+i*0.47} y={3.14} z={3.51}
          w={0.15} h={2.22} d={0.29} ry={0.35} c={bronze}/>)}
      </group>)}
      <Block y={4.28} z={3.54} w={3.41} h={0.18} d={0.21} c={bronze}/>
      <Block y={4.46} x={3.95} w={2.34} h={0.15} d={6.32} c={garden}/>
    </group>)}
    <Block y={4.54} w={4.74} h={0.26} d={5.46} c={shell}/>
    <Block y={4.72} w={4.32} h={0.13} d={5.1} c="#48899a"/>
    {[-1.3,0,1.3].map(z=><Block key={z} y={4.81} z={z} w={4.4} h={0.07} d={0.1} c={shell}/>)}
  </>;
}

function MeridianBridge() {
  const {glass,shell,bronze}=meridian;
  const [span,depth]=supportSizes.meridianBridge;
  const courtDepth=(supportSizes.meridianWing[1]-depth)/2;
  return <>
    <Block y={2.58} w={span+0.6} h={1.26} d={depth-0.32} c={glass}/>
    {[1.94,3.22].map(y=><Block key={y} y={y} w={span} h={0.17} d={depth} c={shell}/>)}
    <Block y={3.34} w={span-0.6} h={0.09} d={depth-0.7} c={glass}/>
    <Block y={3.41} w={span-1.6} h={0.09} d={1.95} c="#73b1b7"/>
    {[-1,1].map(side=><Block key={side} y={3.44} z={side*1.02} w={span-1.6} h={0.12} d={0.12} c={bronze}/>)}
    {Array.from({length:9},(_,i)=><Block key={i} x={(i-4)*span/8} y={2.58} w={0.1} h={1.24} d={depth-0.13} c={bronze}/>)}
    {[-span/4,span/4].map(x=><Block key={x} x={x} y={0.95} w={0.6} h={1.9} d={depth-1.4} c={shell}/>)}
    {/* Garden courts leave both long faces of the skybridge visible. */}
    {[-1,1].map(side=><group key={side} position={[0,0,side*(depth+courtDepth)/2]}>
      <Block y={0.04} w={span} h={0.08} d={courtDepth} c={paving}/>
      {[-span/4,span/4].map(x=><group key={x} position={[x,0.08,0]}>
        <Block y={0.08} w={4.2} h={0.16} d={1.48} c={shell}/>
        <Block y={0.17} w={3.92} h={0.04} d={1.22} c="#62a7ae"/>
      </group>)}
      {[-7.25,-1,1,7.25].map(x=><Planter key={x} x={x} z={0} w={1.48} d={1.1}/>)}
    </group>)}
  </>;
}

function UptownGalleria() {
  // Modern Luxury Lifestyle Mall (~36.4w x 11.0d): circular glass rotunda dome, stepped sky-garden rooftop wings,
  // slate & limestone cantilevered galleries, digital media screens, and landscaped valet plaza.
  const limestone=PH.limestone, stone=PH.coral, slateRoof=PH.teja, slateDark=PH.kamagong;
  const glass=PH.mallGlass, warm=PH.capiz, cedar=PH.narra, gardenGreen=PH.lawn, gold=PH.gold;
  return <>
    {/* Grand Full-Plot Limestone Promenade Plinth */}
    <Block y={0.14} w={36.4} h={0.26} d={11.0} c="#cfc7b4"/>
    {/* South Landscaped Valet Forecourt & Central Circular Fountain */}
    <Block y={0.29} z={4.15} w={35.2} h={0.08} d={2.2} c="#dcd4c2" shadow={false}/>
    <Round y={0.38} z={4.25} r={1.25} h={0.18} c={limestone} s={20}/>
    <Round y={0.49} z={4.25} r={0.98} h={0.08} c="#5eaab4" s={20}/>
    <Round y={0.68} z={4.25} r={0.28} h={0.34} c={limestone} s={12}/>
    {/* Flanking Valet Luxury Cars & Ornamental Promenade Trees */}
    {[-14.5,-11.5,-7.5,7.5,11.5,14.5].map((vx,i)=><group key={'vc'+vx} position={[vx,0.34,4.25]} rotation={[0,Math.PI/2,0]}>
      <Block y={0.18} w={0.68} h={0.28} d={1.32} c={['#4b6873','#dfd6be','#8c6d52','#3b4b52','#b5755e','#65858c'][i]}/>
      <Block y={0.34} z={-0.08} w={0.56} h={0.18} d={0.68} c={glass}/>
    </group>)}
    {[-16.5,-4.5,4.5,16.5].map((tx,i)=><group key={'pt'+tx} position={[tx,0.28,4.35]}>
      <Round y={0.55} r={0.09} h={0.95} c="#725842" s={6}/>
      <mesh position={[0,1.25,0]} material={material(i%2===0?gardenGreen:'#678a4e')} castShadow><icosahedronGeometry args={[0.56,1]}/></mesh>
    </group>)}

    {/* === STEPPED EAST & WEST SKY-GARDEN LIFESTYLE WINGS === */}
    {[-1,1].map(side=><group key={'gw'+side} position={[side*11.4,0,-0.85]}>
      {/* Ground & 2nd-floor terraced retail podium */}
      <Block y={1.45} w={13.4} h={2.55} d={7.8} c={stone}/>
      {/* Cantilevered white limestone floor slabs */}
      <Block y={1.42} w={13.9} h={0.18} d={8.25} c={limestone}/>
      <Block y={2.78} w={14.0} h={0.22} d={8.35} c={limestone}/>
      {/* Full-length floor-to-ceiling illuminated retail glass (Front & Rear) */}
      <Block y={0.82} z={3.94} w={12.4} h={1.08} d={0.1} c={glass} shadow={false}/>
      <Block y={2.12} z={3.94} w={12.4} h={1.12} d={0.1} c={glass} shadow={false}/>
      <Block y={2.12} z={-3.94} w={12.4} h={1.12} d={0.1} c={glass} shadow={false}/>
      {[-4.8,-2.4,0,2.4,4.8].map((wx,i)=><group key={wx}>
        <Block x={wx} y={0.82} z={4.0} w={1.45} h={0.95} d={0.06} c={i%2===0?warm:'#63929c'} shadow={false}/>
        <Block x={wx} y={2.12} z={4.0} w={1.45} h={0.98} d={0.06} c={i%2===1?warm:'#63929c'} shadow={false}/>
        <Block x={wx} y={2.12} z={-4.0} w={1.45} h={0.98} d={0.06} c={i%2===0?warm:'#63929c'} shadow={false}/>
        {/* Vertical dark-slate architectural facade fins */}
        <Block x={wx-1.15} y={1.45} z={4.06} w={0.14} h={2.55} d={0.22} c={slateDark}/>
      </group>)}
      {/* Stepped 3rd-Floor Rooftop Dining Pavilion & Lush Sky-Garden Terrace */}
      <Block y={2.94} w={13.2} h={0.1} d={7.6} c={gardenGreen} shadow={false}/>
      <Block x={-side*1.2} y={3.02} z={1.65} w={8.8} h={0.09} d={3.2} c={cedar} shadow={false}/>
      {/* Curved-edge glass sky-gallery dining pavilion on rear half of roof */}
      <Block x={side*1.4} y={3.72} z={-1.15} w={8.6} h={1.48} d={3.8} c={glass}/>
      <Block x={side*1.4} y={3.72} z={0.78} w={7.6} h={1.08} d={0.08} c={warm} shadow={false}/>
      <Block x={side*1.4} y={4.52} z={-1.15} w={9.1} h={0.2} d={4.25} c={limestone}/>
      <Block x={side*1.4} y={4.68} z={-1.15} w={8.4} h={0.14} d={3.65} c={slateRoof}/>
      {/* Glowing linear skylight strip on dining pavilion roof */}
      <Block x={side*1.4} y={4.78} z={-1.15} w={6.4} h={0.08} d={1.15} c={warm} shadow={false}/>
      {/* Rooftop Sky-Garden Ornamental Trees & Planters */}
      {[-4.6,-1.6,1.4].map((tx,ti)=><group key={'rt'+tx} position={[-side*tx,2.98,2.1]}>
        <Round y={0.42} r={0.08} h={0.72} c="#725842" s={6}/>
        <mesh position={[0,0.95,0]} material={material(ti%2===0?'#6e9454':'#89a868')} castShadow><icosahedronGeometry args={[0.46,1]}/></mesh>
      </group>)}
      {/* Glowing Digital Lifestyle Media Screen on Outer Corner */}
      <Block x={side*5.2} y={2.05} z={4.12} w={2.4} h={1.25} d={0.12} c={slateDark}/>
      <Block x={side*5.2} y={2.05} z={4.2} w={2.1} h={0.98} d={0.05} c={side<0?'#8de9d8':warm} shadow={false}/>
    </group>)}

    {/* === SIGNATURE CENTRAL CIRCULAR GLASS ROTUNDA DOME & GRAND ATRIUM === */}
    <group position={[0,0,-0.85]}>
      {/* Circular 3-story limestone & glass rotunda drum */}
      <Round y={1.95} r={5.35} h={3.55} c={limestone} s={28}/>
      <Round y={1.95} r={5.42} h={2.65} c={glass} s={28}/>
      <Round y={1.95} r={5.46} h={1.25} c={warm} s={28}/>
      {/* Cantilevered rotunda cornice rings */}
      <Round y={3.82} r={5.75} h={0.26} c={limestone} s={28}/>
      <Round y={4.06} r={5.4} h={0.22} c={slateRoof} s={28}/>
      {/* Grand Ribbed Glass Atrium Dome */}
      <mesh position={[0,4.15,0]} scale={[1,0.58,1]} material={material('#6194a0')} castShadow>
        <sphereGeometry args={[5.15,24,14,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      {/* Glowing Golden Clerestory Ocular Crown on top of Dome */}
      <Round y={6.95} r={1.65} h={0.38} c={limestone} s={16}/>
      <Round y={7.15} r={1.38} h={0.22} c={warm} s={16}/>
      <Round y={7.32} r={1.5} h={0.1} c={gold} s={16}/>
      {/* Grand South Arched Entrance Canopy */}
      <Block y={2.45} z={5.45} w={7.2} h={0.22} d={2.15} c={limestone}/>
      <Block y={2.6} z={5.45} w={6.6} h={0.08} d={1.45} c={warm} shadow={false}/>
      {[-3.0,-1.2,1.2,3.0].map(cx=><Round key={'rc'+cx} x={cx} y={1.28} z={6.25} r={0.13} h={2.25} c={limestone} s={8}/>)}
    </group>
  </>;
}

function UniversityDormitories() {
  // World-Class Collegiate Residential Halls Complex (~36.0 x 10.6 when rotated on merged west mega-plot)
  // Four stepped limestone, heritage-brick & sea-glass residence halls linked by elevated glass
  // study skybridges, a central glazed Student Commons pavilion, rooftop terraces & social courtyards.
  const limestone=PH.limestone, stone=PH.coral, trimLight=PH.ivory, brick=PH.viganClay;
  const slateRoof=PH.teja, slateDark=PH.tejaDark, glassWall=PH.mallGlass;
  const warmGlow=PH.capiz, cedar=PH.narra, lawn=PH.lawn, hedge=PH.hedge, solar='#375464';

  return <group scale={[1.15,1,1.14]}>
    {/* === UNIFIED LANDSCAPED CAMPUS RESIDENCE PLINTH & COURTYARDS === */}
    <Block y={0.14} w={31.4} h={0.26} d={9.4} c="#d5ccb8"/>
    {/* Refined limestone courtyard paving & central north-south promenade aligning with University Gate */}
    <Block y={0.29} w={30.0} h={0.06} d={8.4} c="#dfd6c3" shadow={false}/>
    <Block y={0.33} w={3.8} h={0.05} d={9.0} c="#e8dfc9" shadow={false}/>
    <Block y={0.33} z={0.15} w={29.4} h={0.05} d={1.55} c="#e8dfc9" shadow={false}/>

    {/* === OUTER WEST & EAST LANDMARK RESIDENCE TOWERS (5-Story Stepped Collegiate Halls) === */}
    {[-1,1].map(side=><group key={'ot'+side} position={[side*11.75,0,0]}>
      {/* Ground-floor glazed student lounge podium */}
      <Block y={0.95} w={6.6} h={1.38} d={7.2} c={stone}/>
      <Block y={0.95} w={6.7} h={1.08} d={6.5} c={glassWall} shadow={false}/>
      <Block y={0.95} z={3.62} w={5.6} h={0.96} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={0.95} z={-3.62} w={5.6} h={0.96} d={0.08} c={warmGlow} shadow={false}/>

      {/* 4 Upper Residential Stories (Limestone frame + recessed warm heritage brick infill) */}
      <Block y={3.92} w={6.45} h={4.55} d={7.0} c={limestone}/>
      <Block y={3.92} z={3.5} w={5.65} h={4.2} d={0.08} c={brick} shadow={false}/>
      <Block y={3.92} z={-3.5} w={5.65} h={4.2} d={0.08} c={brick} shadow={false}/>
      <Block x={side*3.22} y={3.92} w={0.08} h={4.2} d={5.8} c={brick} shadow={false}/>

      {/* Cantilevered Horizontal Limestone Floor Slabs */}
      {[1.68,2.82,3.96,5.1,6.22].map(fy=>(
        <Block key={fy} y={fy} w={6.88} h={0.16} d={7.42} c={trimLight}/>
      ))}
      <Block y={6.42} w={6.65} h={0.22} d={7.18} c={slateDark}/>

      {/* Rhythmic Student Dorm Windows & Recessed Glass-Rail Balconies (South + North Facades) */}
      {[2.25,3.39,4.53,5.66].map((wy,fi)=>[-2.05,-0.68,0.68,2.05].map((wx,wi)=><group key={fi+':'+wi}>
        {[1,-1].map(fz=><group key={fz}>
          <Block x={wx} y={wy} z={fz*3.56} w={0.86} h={0.78} d={0.08} c={(fi+wi)%3===0?'#5d939e':warmGlow} shadow={false}/>
          {(fi+wi)%2===0 && <group position={[wx,wy-0.28,fz*3.72]}>
            <Block w={1.06} h={0.08} d={0.34} c={trimLight}/>
            <Block y={0.18} z={fz*0.14} w={1.04} h={0.26} d={0.05} c={slateDark} shadow={false}/>
          </group>}
        </group>)}
      </group>))}

      {/* Outer Side Facade Windows */}
      {[2.25,3.39,4.53,5.66].map((wy,fi)=>[-2.0,0,2.0].map((wz,wi)=>(
        <Block key={'s'+fi+':'+wi} x={side*3.29} y={wy} z={wz} w={0.08} h={0.76} d={1.05} c={(fi+wi)%2===0?warmGlow:'#5d939e'} shadow={false}/>
      )))}

      {/* Architectural Stone & Slate Rooftop Terrace, Cedar Pergola & Clean Solar Array */}
      <Block y={6.56} w={6.1} h={0.1} d={6.6} c="#cfc7b4" shadow={false}/>
      <Block x={-side*1.2} y={6.6} z={1.35} w={3.1} h={0.08} d={2.8} c={cedar} shadow={false}/>
      {/* Rooftop Pergola Beams */}
      {[-0.7,0,0.7].map(dz=><Block key={dz} x={-side*1.2} y={7.18} z={1.35+dz*1.25} w={2.8} h={0.07} d={0.09} c={slateDark}/>)}
      {[-1.25,1.25].flatMap(dx=>[-1.0,1.0].map(dz=><Block key={dx+':'+dz} x={-side*1.2+dx} y={6.88} z={1.35+dz} w={0.08} h={0.58} d={0.08} c={slateDark}/>))}
      {/* Rooftop Solar Panels (sustainability matching city's tech-forward character) */}
      {[-1.55,-0.55].map(sz=><Block key={'sp'+sz} x={side*1.25} y={6.76} z={sz} w={2.25} h={0.07} d={0.78} rx={0.22} c={solar}/>)}
      {/* Compact Corner Planter Box & Single Ornamental Tree */}
      <Block x={side*1.5} y={6.64} z={2.05} w={1.35} h={0.16} d={1.35} c={limestone}/>
      <Block x={side*1.5} y={6.73} z={2.05} w={1.12} h={0.05} d={1.12} c={lawn} shadow={false}/>
      <group position={[side*1.5,6.72,2.05]}>
        <Round y={0.32} r={0.06} h={0.52} c="#6d5440" s={6}/>
        <mesh position={[0,0.74,0]} material={material('#6a9456')} castShadow><icosahedronGeometry args={[0.36,1]}/></mesh>
      </group>
    </group>)}

    {/* === INNER WEST & EAST COURTYARD RESIDENCE WINGS (4-Story Stepped Halls) === */}
    {[-1,1].map(side=><group key={'iw'+side} position={[side*4.65,0,0.45]}>
      {/* Ground floor glazed student study lounge */}
      <Block y={0.92} w={5.2} h={1.32} d={6.3} c={stone}/>
      <Block y={0.92} w={5.3} h={1.02} d={5.6} c={glassWall} shadow={false}/>
      <Block y={0.92} z={3.18} w={4.3} h={0.92} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={0.92} z={-3.18} w={4.3} h={0.92} d={0.08} c={warmGlow} shadow={false}/>

      {/* 3 Upper Residential Floors */}
      <Block y={3.32} w={5.08} h={3.45} d={6.12} c={limestone}/>
      {/* Cantilevered Limestone Floor Slabs & Slate Roof Parapet */}
      {[1.62,2.76,3.9,5.04].map(fy=>(
        <Block key={fy} y={fy} w={5.45} h={0.15} d={6.52} c={trimLight}/>
      ))}
      <Block y={5.24} w={5.25} h={0.2} d={6.3} c={slateDark}/>

      {/* Corner Glazed Study Lounges facing the Central Courtyard */}
      <Block x={-side*2.55} y={3.32} z={-1.8} w={0.12} h={3.1} d={2.1} c={glassWall} shadow={false}/>
      <Block x={-side*2.61} y={3.32} z={-1.8} w={0.06} h={2.6} d={1.6} c={warmGlow} shadow={false}/>

      {/* South & North Student Dorm Windows + Vertical Slate Mullion Fins */}
      {[2.18,3.32,4.46].map((wy,fi)=>[-1.55,0,1.55].map((wx,wi)=><group key={fi+':'+wi}>
        {[1,-1].map(fz=><group key={fz}>
          <Block x={wx} y={wy} z={fz*3.12} w={0.96} h={0.78} d={0.08} c={(fi+wi)%3===1?'#5d939e':warmGlow} shadow={false}/>
          <Block x={wx-0.68} y={wy} z={fz*3.16} w={0.1} h={0.95} d={0.14} c={slateDark}/>
        </group>)}
      </group>))}

      {/* Clean Stepped Architectural Stone & Slate Roof with Illuminated Skylight Pavilion */}
      <Block y={5.38} w={4.75} h={0.1} d={5.75} c="#d4ccba" shadow={false}/>
      <Block y={5.64} z={-0.15} w={3.1} h={0.42} d={3.8} c={slateRoof}/>
      <Block y={5.88} z={-0.15} w={2.35} h={0.14} d={2.95} c={warmGlow} shadow={false}/>
      <Block y={5.98} z={-0.15} w={2.48} h={0.07} d={3.08} c={slateDark}/>
      <Block x={side*1.35} y={5.46} z={2.05} w={1.15} h={0.14} d={1.15} c={limestone}/>
      <Block x={side*1.35} y={5.54} z={2.05} w={0.92} h={0.04} d={0.92} c={lawn} shadow={false}/>
    </group>)}

    {/* === ELEVATED GLASS STUDY SKYBRIDGES (Linking Outer & Inner Residence Halls) === */}
    {[-1,1].map(side=><group key={'dsb'+side} position={[side*7.85,0,0.2]}>
      <Block y={3.32} w={2.15} h={1.25} d={2.15} c={glassWall}/>
      <Block y={3.32} z={1.1} w={1.75} h={0.82} d={0.06} c={warmGlow} shadow={false}/>
      <Block y={3.32} z={-1.1} w={1.75} h={0.82} d={0.06} c={warmGlow} shadow={false}/>
      <Block y={2.66} w={2.28} h={0.16} d={2.35} c={trimLight}/>
      <Block y={3.98} w={2.28} h={0.16} d={2.35} c={trimLight}/>
      <Block y={4.12} w={2.1} h={0.1} d={2.1} c={slateRoof}/>
      {/* Subtle Pocket Courtyard Planters & Trees beneath Skybridges */}
      {[2.75,-2.75].map((tz,ti)=><group key={tz} position={[0,0.3,tz]}>
        <Block y={0.08} w={1.45} h={0.16} d={1.45} c={limestone}/>
        <Block y={0.17} w={1.2} h={0.04} d={1.2} c={lawn} shadow={false}/>
        <Round y={0.48} r={0.07} h={0.68} c="#6d5440" s={6}/>
        <mesh position={[0,1.02,0]} material={material(ti===0&&side>0?'#d894a4':'#6a9456')} castShadow><icosahedronGeometry args={[0.45,1]}/></mesh>
      </group>)}
    </group>)}

    {/* === CENTRAL GLAZED STUDENT COMMONS & DINING PAVILION (North Center, facing University) === */}
    <group position={[0,0,-1.85]}>
      <Block y={1.45} w={4.1} h={2.35} d={3.6} c={glassWall}/>
      <Block y={1.45} z={1.82} w={3.45} h={1.85} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={1.45} z={-1.82} w={3.45} h={1.85} d={0.08} c={warmGlow} shadow={false}/>
      {/* Vertical limestone columns framing the glass commons */}
      {[-1.95,-0.65,0.65,1.95].flatMap(cx=>[-1.78,1.78].map(cz=>(
        <Block key={cx+':'+cz} x={cx} y={1.45} z={cz} w={0.16} h={2.35} d={0.16} c={trimLight}/>
      )))}
      {/* Cantilevered Modern Limestone & Slate Roof Overhang with Illuminated Skylight */}
      <Block y={2.72} w={4.75} h={0.2} d={4.3} c={trimLight}/>
      <Block y={2.92} w={4.4} h={0.22} d={3.95} c={slateRoof}/>
      <Block y={3.08} w={2.85} h={0.12} d={2.35} c={warmGlow} shadow={false}/>
    </group>

    {/* === CENTRAL SOUTH STUDENT SOCIAL COURTYARD & STUDY DECK === */}
    <group position={[0,0,2.25]}>
      <Block y={0.36} w={3.65} h={0.08} d={3.5} c="#c4a984" shadow={false}/>
      {/* Low formal hedge borders */}
      {[-1.85,1.85].map(hx=><Block key={hx} x={hx} y={0.5} w={0.24} h={0.28} d={3.2} c={hedge}/>)}
      {/* Outdoor student study/picnic tables */}
      {[-0.85,0.85].map(tz=><group key={tz} position={[0,0.4,tz]}>
        <Block y={0.22} w={1.45} h={0.08} d={0.56} c={cedar}/>
        <Block y={0.12} z={0.42} w={1.3} h={0.06} d={0.18} c={limestone}/>
        <Block y={0.12} z={-0.42} w={1.3} h={0.06} d={0.18} c={limestone}/>
      </group>)}
    </group>
  </group>;
}

function UniversityLowerCampus() {
  // University Lower Campus (~33.2w x 10.0d mega-plot, directly south of Upper University across Scholar Ave)
  // Twin 3-story limestone, slate & sea-glass academic halls linked by a grand elevated glass skybridge
  // spanning over a ceremonial amphitheater plaza aligned with the Upper University's main axis.
  const limestone=PH.limestone, stone=PH.coral, trimLight=PH.ivory, brick=PH.viganClay;
  const slateRoof=PH.teja, slateDark=PH.tejaDark, domeTeal='#4b7a74', glassWall=PH.mallGlass;
  const warmGlow=PH.capiz, cedar=PH.narra, gold=PH.gold, lawn=PH.lawn, water=PH.water;

  return <>
    {/* === FULL-PLOT LIMESTONE ACADEMIC PLINTH & CEREMONIAL PROMENADE === */}
    <Block y={0.14} w={33.2} h={0.26} d={10.0} c="#d5ccb8"/>
    <Block y={0.29} w={32.0} h={0.06} d={9.0} c="#e2d9c5" shadow={false}/>
    {/* Central North-South Ceremonial Promenade aligning with Upper University Main Gate */}
    <Block y={0.33} w={5.2} h={0.05} d={9.6} c="#ece3ce" shadow={false}/>

    {/* North Entrance Gate Piers facing Upper University across Scholar Ave */}
    {[-3.4,3.4].map(gx=><group key={'lg'+gx} position={[gx,0,-4.65]}>
      <Block y={0.95} w={0.7} h={1.65} d={0.7} c={limestone}/>
      <Block y={1.84} w={0.82} h={0.12} d={0.82} c={trimLight}/>
      <Round y={2.06} r={0.2} h={0.24} c={warmGlow} s={10}/>
    </group>)}

    {/* === CENTRAL CEREMONIAL AMPHITHEATER PLAZA & SCULPTURE COURT === */}
    <Round y={0.36} z={1.35} r={3.45} h={0.1} c={limestone} s={24}/>
    <Round y={0.44} z={1.35} r={2.55} h={0.1} c="#e8dfc9" s={24}/>
    <Round y={0.52} z={1.35} r={1.45} h={0.14} c={limestone} s={20}/>
    <Round y={0.61} z={1.35} r={1.15} h={0.05} c={water} s={20}/>
    <Round y={1.08} z={1.35} r={0.22} r2={0.34} h={0.88} c={trimLight} s={12}/>
    <Round y={1.64} z={1.35} r={0.24} h={0.28} c={gold} s={12}/>
    {/* Framed Accent Planter Beds & Ornamental Trees */}
    {[-4.4,4.4].map((px,pi)=><group key={'lp'+px} position={[px,0.3,2.55]}>
      <Block y={0.12} w={2.1} h={0.22} d={1.8} c={limestone}/>
      <Block y={0.24} w={1.82} h={0.05} d={1.52} c={lawn} shadow={false}/>
      <Round y={0.58} r={0.08} h={0.78} c="#6d5440" s={6}/>
      <mesh position={[0,1.16,0]} material={material(pi===0?'#6a9456':'#d894a4')} castShadow>
        <icosahedronGeometry args={[0.5,1]}/>
      </mesh>
    </group>)}

    {/* === GRAND ELEVATED GLASS ACADEMIC SKYBRIDGE (Connecting West & East Lower Campus Halls) === */}
    <group position={[0,0,-1.45]}>
      <Block y={3.48} w={13.2} h={1.55} d={2.55} c={glassWall}/>
      <Block y={3.48} z={1.3} w={11.8} h={1.08} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={3.48} z={-1.3} w={11.8} h={1.08} d={0.08} c={warmGlow} shadow={false}/>
      {/* Vertical Limestone Skybridge Mullions */}
      {[-4.5,-2.25,0,2.25,4.5].map(mx=><group key={'sm'+mx}>
        <Block x={mx} y={3.48} z={1.34} w={0.14} h={1.55} d={0.16} c={trimLight}/>
        <Block x={mx} y={3.48} z={-1.34} w={0.14} h={1.55} d={0.16} c={trimLight}/>
      </group>)}
      <Block y={2.66} w={13.6} h={0.2} d={2.8} c={trimLight}/>
      <Block y={4.32} w={13.6} h={0.22} d={2.8} c={trimLight}/>
      <Block y={4.5} w={12.8} h={0.16} d={2.35} c={slateRoof}/>
      <Block y={4.62} w={9.8} h={0.1} d={0.95} c={warmGlow} shadow={false}/>
      {/* Sleek Supporting Limestone Colonnade Piers */}
      {[-3.4,3.4].flatMap(px=>[-0.85,0.85].map(pz=>(
        <Round key={px+':'+pz} x={px} z={pz} y={1.45} r={0.18} h={2.35} c={trimLight} s={10}/>
      )))}
    </group>

    {/* === WEST & EAST LOWER CAMPUS ACADEMIC HALLS (3-Story Limestone, Glass & Slate) === */}
    {[-1,1].map(side=><group key={'lch'+side} position={[side*11.15,0,-0.15]}>
      {/* Ground-floor rusticated stone & glazed arcade */}
      <Block y={1.12} w={9.6} h={1.72} d={8.2} c={stone}/>
      <Block y={1.12} w={9.7} h={1.32} d={7.4} c={glassWall} shadow={false}/>
      <Block y={1.12} z={4.14} w={8.4} h={1.18} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={1.12} z={-4.14} w={8.4} h={1.18} d={0.08} c={warmGlow} shadow={false}/>

      {/* 2nd & 3rd Academic Stories (Limestone frame + recessed warm heritage brick spandrels) */}
      <Block y={3.55} w={9.45} h={3.15} d={8.0} c={limestone}/>
      <Block y={3.55} z={4.01} w={8.4} h={2.65} d={0.08} c={brick} shadow={false}/>
      <Block y={3.55} z={-4.01} w={8.4} h={2.65} d={0.08} c={brick} shadow={false}/>

      {/* Cantilevered Limestone Horizontal Floor Slabs & Slate Parapet */}
      {[2.02,3.58,5.18].map(fy=>(
        <Block key={fy} y={fy} w={9.95} h={0.2} d={8.48} c={trimLight}/>
      ))}
      <Block y={5.4} w={9.65} h={0.22} d={8.2} c={slateDark}/>

      {/* Rhythmic Illuminated Lecture-Hall Windows & Dark-Slate Fins (South & North Facades) */}
      {[2.8,4.38].map((wy,fi)=>[-3.2,-1.6,0,1.6,3.2].map((wx,wi)=><group key={fi+':'+wi}>
        {[1,-1].map(fz=><group key={fz}>
          <Block x={wx} y={wy} z={fz*4.08} w={1.08} h={1.02} d={0.08} c={(fi+wi)%3===1?'#5d939e':warmGlow} shadow={false}/>
          <Block x={wx-0.78} y={wy} z={fz*4.12} w={0.12} h={1.25} d={0.18} c={slateDark}/>
        </group>)}
      </group>))}

      {/* Outer East/West Side Facade Windows */}
      {[2.8,4.38].map((wy,fi)=>[-2.4,0,2.4].map((wz,wi)=>(
        <Block key={'os'+fi+':'+wi} x={side*4.76} y={wy} z={wz} w={0.08} h={1.02} d={1.45} c={(fi+wi)%2===0?warmGlow:'#5d939e'} shadow={false}/>
      )))}

      {/* Distinctive Academic Rooftop Crowns (echoing the Upper University) */}
      {side<0 ? (
        /* West Hall: Engineering & Innovation Pavilion — Stepped Slate Roof with Illuminated Skylight */
        <group position={[0,5.5,0]}>
          <Block y={0.1} w={8.9} h={0.12} d={7.5} c="#d4ccba" shadow={false}/>
          <Block y={0.58} z={-0.4} w={6.8} h={0.86} d={4.6} c={slateRoof}/>
          <Block y={1.06} z={-0.4} w={5.6} h={0.16} d={2.4} c={warmGlow} shadow={false}/>
          <Block y={1.18} z={-0.4} w={5.8} h={0.08} d={2.55} c="#8de9d8"/>
          <Block y={0.18} z={2.65} w={5.2} h={0.08} d={1.65} c={cedar} shadow={false}/>
        </group>
      ) : (
        /* East Hall: Law, Business & Arts Pavilion — Stepped Slate Roof & Patina Acoustic Rotunda */
        <group position={[0,5.5,0]}>
          <Block y={0.1} w={8.9} h={0.12} d={7.5} c="#d4ccba" shadow={false}/>
          <Block y={0.48} w={7.2} h={0.68} d={5.4} c={slateRoof}/>
          <Round y={1.15} r={1.85} h={0.72} c={limestone} s={18}/>
          <Round y={1.15} r={1.9} h={0.44} c={warmGlow} s={18}/>
          <Round y={1.55} r={2.02} h={0.14} c={trimLight} s={18}/>
          <mesh position={[0,1.62,0]} scale={[1,0.72,1]} material={material(domeTeal)} castShadow>
            <sphereGeometry args={[1.82,18,10,0,Math.PI*2,0,Math.PI/2]}/>
          </mesh>
          <Round y={3.12} r={0.06} h={0.55} c={gold} s={8}/>
        </group>
      )}
    </group>)}
  </>;
}

function TrainStation() {
  // Grand Metro & High-Speed Rail Terminal on merged upper-left mega-plot (28.6w, facing South +Z)
  // Stays strictly within the lot's east-west width (28.6w) while tracks, platforms & train shed
  // extend seamlessly northward (-Z) beyond the top screen limit.
  const limestone='#ece5d4', trimLight='#faf5e8', slateRoof='#435c67', slateDark='#33464f';
  const glassWall='#477783', glassLight='#6f9ba3', cyan='#8de9d8', gold='#e0b960', ballast='#8a877c', rail='#bcc6c9';

  return <>
    {/* === FULL-LOT TERMINAL PLAZA & NORTH-EXTENDING RAIL CORRIDOR (Strictly within 28.6w) === */}
    <Block y={0.12} z={-11.0} w={28.6} h={0.22} d={35.0} c="#cfc6b2"/>
    <Block y={0.18} z={-14.5} w={26.8} h={0.16} d={27.0} c={ballast}/>

    {/* === 4 PARALLEL NORTH-SOUTH RAIL TRACKS EXTENDING BEYOND TOP SCREEN LIMIT === */}
    {[-9.2,-3.2,3.2,9.2].map((tx,ti)=><group key={'nst'+ti} position={[tx,0.28,0]}>
      <Block x={-0.38} z={-14.5} w={0.1} h={0.08} d={26.5} c={rail} shadow={false}/>
      <Block x={0.38} z={-14.5} w={0.1} h={0.08} d={26.5} c={rail} shadow={false}/>
      {Array.from({length:14},(_,si)=>(
        <Block key={si} y={-0.02} z={-1.8-si*1.85} w={1.12} h={0.06} d={0.22} c="#6d695f" shadow={false}/>
      ))}
      {/* Terminal track bumper at south concourse end */}
      <Block y={0.24} z={-1.0} w={1.1} h={0.42} d={0.35} c="#c4453c"/>
    </group>)}

    {/* === 3 ILLUMINATED BOARDING PLATFORMS RUNNING NORTH === */}
    {[-6.2,0,6.2].map((px,pi)=><group key={'pl'+pi} position={[px,0.42,-14.5]}>
      <Block w={2.2} h={0.34} d={26.2} c={limestone}/>
      <Block x={-0.96} y={0.18} w={0.12} h={0.03} d={25.8} c={gold} shadow={false}/>
      <Block x={0.96} y={0.18} w={0.12} h={0.03} d={25.8} c={gold} shadow={false}/>
      {/* Platform Overhead Info Signs */}
      {[-3.0,-11.0].map(dz=><group key={dz} position={[0,1.25,dz]}>
        <Block w={1.55} h={0.48} d={0.14} c={slateDark}/>
        <Block z={0.08} w={1.32} h={0.3} d={0.04} c={pi===1?cyan:glassLight} shadow={false}/>
      </group>)}
    </group>)}

    {/* === HIGH-SPEED BULLET TRAIN & METRO TRAINS HEADING NORTH OFF-SCREEN === */}
    {/* High-Speed Bullet Train at Track 2 (docked at concourse, extending north) */}
    <group position={[-3.2,0.36,-11.5]}>
      {[7.5,2.0,-3.5,-9.0].map((cz,ci)=><group key={'bt'+ci} position={[0,0,cz]}>
        <Block y={0.7} w={1.18} h={1.24} d={5.05} c="#f2ece0"/>
        <Block y={0.92} w={1.22} h={0.32} d={5.1} c={glassWall} shadow={false}/>
        <Block y={0.56} w={1.21} h={0.14} d={5.12} c="#2f588a" shadow={false}/>
        <Block y={1.36} w={0.95} h={0.08} d={4.6} c={slateRoof}/>
      </group>)}
      <Block y={0.6} z={10.35} w={1.08} h={0.9} d={0.85} c="#f2ece0"/>
      <Block y={0.56} z={10.8} w={0.88} h={0.26} d={0.12} c={cyan} shadow={false}/>
    </group>
    {/* Commuter Metro Train at Track 3 extending past top edge */}
    <group position={[3.2,0.36,-16.5]}>
      {[5.5,0,-5.5,-11.0].map((cz,ci)=><group key={'mt'+ci} position={[0,0,cz]}>
        <Block y={0.68} w={1.16} h={1.22} d={5.0} c="#e4dfd2"/>
        <Block y={0.88} w={1.2} h={0.34} d={5.06} c="#3e6773" shadow={false}/>
        <Block y={0.52} w={1.2} h={0.16} d={5.08} c="#c4453c" shadow={false}/>
      </group>)}
    </group>

    {/* === SOARING VAULTED GLASS-AND-STEEL TRAIN SHED EXTENDING NORTH === */}
    <group position={[0,0,-13.0]}>
      {/* Perimeter Structural Columns along West & East edges of Shed */}
      {[-13.0,13.0].flatMap(px=>[9.5,3.5,-2.5,-8.5,-14.5].map(pz=>(
        <Block key={'sc'+px+':'+pz} x={px} z={pz} y={2.55} w={0.42} h={4.85} d={0.42} c={slateDark}/>
      )))}
      {/* Stepped Arched Vaulted Glass-and-Slate Shed Roof */}
      <Block y={5.1} w={26.8} h={0.24} d={24.8} c={trimLight}/>
      <Block y={5.68} w={22.8} h={0.92} d={24.4} c={glassLight}/>
      <Block y={6.38} w={15.8} h={0.62} d={24.0} c="#79a0a4"/>
      <Block y={6.82} w={8.8} h={0.28} d={23.6} c={slateRoof}/>
      {/* Sculptural Exterior Arch Ribs spanning East-West */}
      {[9.5,3.5,-2.5,-8.5,-14.5].map(rz=><group key={'ar'+rz}>
        <Block y={6.12} z={rz} w={23.4} h={1.95} d={0.34} c={trimLight}/>
        <Block y={6.92} z={rz} w={9.4} h={0.38} d={0.38} c={slateDark}/>
      </group>)}
    </group>

    {/* === MONUMENTAL SOUTH STATION CONCOURSE HEADHOUSE (Facing z = -99 Avenue, +Z) === */}
    <group position={[0,0,2.2]}>
      <Block y={2.2} w={27.4} h={4.15} d={5.2} c={limestone}/>
      {/* Cool Sea-Glass Double-Height Concourse Facade */}
      <Block y={2.2} z={2.64} w={24.6} h={3.25} d={0.14} c={glassWall} shadow={false}/>
      <Block y={2.2} z={2.71} w={23.2} h={2.55} d={0.08} c={glassLight} shadow={false}/>
      {/* Rhythmic Limestone Colonnade Piers */}
      {[-12.2,-9.15,-6.1,-3.05,3.05,6.1,9.15,12.2].map(px=>(
        <Block key={'hc'+px} x={px} y={2.2} z={2.75} w={0.34} h={4.15} d={0.34} c={trimLight}/>
      ))}
      <Block y={4.38} w={28.0} h={0.26} d={5.7} c={trimLight}/>
      <Block y={4.62} w={27.2} h={0.24} d={5.05} c={slateRoof}/>
      {/* Central Station Clock & Cantilevered Glass-Slate Arrival Canopy */}
      <Round y={3.58} z={2.84} r={0.76} h={0.14} c={slateDark} s={18} rx={Math.PI/2}/>
      <Round y={3.58} z={2.92} r={0.58} h={0.1} c={trimLight} s={16} rx={Math.PI/2}/>
    <Block y={2.05} z={3.45} w={10.8} h={0.2} d={1.65} c={trimLight}/>
    <Block y={1.95} z={3.45} w={10.6} h={0.08} d={1.5} c={PH.narra} shadow={false}/>
    <Block y={2.2} z={3.45} w={11.0} h={0.09} d={1.75} c={PH.teja}/>
      <Block y={1.9} z={3.38} w={9.6} h={0.06} d={1.15} c={cyan} shadow={false}/>
      {[-4.8,-1.8,1.8,4.8].map(cx=><Round key={'ec'+cx} x={cx} y={1.05} z={4.05} r={0.13} h={1.85} c={trimLight} s={8}/>)}

      {/* Commuter Drop-Off Forecourt with Taxis */}
      <Block y={0.25} z={3.65} w={26.8} h={0.08} d={1.85} c="#dcd4c2" shadow={false}/>
      {[-9.8,-7.4,7.4,9.8].map((vx,vi)=><group key={'tx'+vi} position={[vx,0.32,3.85]} rotation={[0,Math.PI/2,0]}>
        <Block y={0.18} w={0.72} h={0.28} d={1.45} c={vi%2===0?'#e8b339':'#435c67'}/>
        <Block y={0.35} z={-0.08} w={0.58} h={0.18} d={0.72} c={glassWall}/>
      </group>)}
    </group>
  </>;
}

function SolarPowerPlant() {
  // Utility-Scale Solar Energy Farm & Battery Storage Hub (22.4w, extending north beyond screen limit)
  const pad='#c8c2b2', fence='#7c8687', panel='#2b5369', frame='#d4dde0';
  const limestone='#ece5d4', slateDark='#33464f', cyan='#8de9d8', warmGlow='#f7cf88';
  return <>
    {/* Full-Lot Gravel & Concrete Utility Pad + West/East/South Perimeter Security Fence (Open North) */}
    <Block y={0.12} z={-7.6} w={22.4} h={0.22} d={25.6} c={pad}/>
    <Block y={0.25} z={-7.6} w={21.6} h={0.05} d={24.8} c="#b8b4a4" shadow={false}/>
    <Block y={0.44} z={5.05} w={22.0} h={0.42} d={0.1} c={fence}/>
    <Block x={-11.05} y={0.44} z={-7.6} w={0.1} h={0.42} d={25.3} c={fence}/>
    <Block x={11.05} y={0.44} z={-7.6} w={0.1} h={0.42} d={25.3} c={fence}/>

    {/* 8 Rows x Wide Banks of Tilted Photovoltaic Solar Arrays extending beyond top screen limit */}
    {[3.15,0,-3.15,-6.3,-9.45,-12.6,-15.75,-18.9].flatMap((rz,ri)=>
      (ri<3?[-8.1,-4.3,-0.5,3.3]:[-8.1,-4.3,-0.5,3.3,7.6]).map((rx,ci)=><group key={ri+':'+ci} position={[rx,0.28,rz]}>
        {/* Dual steel mounting pedestals */}
        {[-1.1,1.1].map(px=><Block key={px} x={px} y={0.32} w={0.14} h={0.62} d={0.14} c={slateDark}/>)}
        {/* Tilted Photovoltaic Panel Frame & Deep Blue-Teal Cells */}
        <group position={[0,0.72,0]} rotation={[0.34,0,0]}>
          <Block w={3.35} h={0.08} d={2.15} c={frame}/>
          <Block y={0.05} w={3.15} h={0.04} d={1.95} c={panel} shadow={false}/>
          {[-1.05,0,1.05].map(gx=><Block key={gx} x={gx} y={0.075} w={0.04} h={0.02} d={1.95} c="#7ca5b8" shadow={false}/>)}
          <Block y={0.075} w={3.15} h={0.02} d={0.04} c="#7ca5b8" shadow={false}/>
        </group>
      </group>),
    )}

    {/* Modern Solar Control, Inverter & Megapack Battery Storage Hub (South-East) */}
    <group position={[8.1,0.24,0]}>
      {/* Inverter Control Building */}
      <Block y={1.15} z={-2.1} w={4.4} h={2.2} d={4.1} c={limestone}/>
      <Block y={1.15} z={-0.02} w={3.4} h={1.35} d={0.1} c="#477783" shadow={false}/>
      <Block y={2.32} z={-2.1} w={4.65} h={0.18} d={4.35} c={slateDark}/>
      <Block y={2.44} z={-2.1} w={4.45} h={0.1} d={4.15} c={cyan}/>
      {/* Grid-Scale Battery Storage Packs (South-East) */}
      {[-1.25,0.15,1.55].map((bx,bi)=><group key={'bp'+bi} position={[bx,0.78,2.25]}>
        <Block w={1.08} h={1.48} d={2.85} c="#e6e2d6"/>
        <Block y={0.78} w={1.12} h={0.1} d={2.9} c={slateDark}/>
        <Block y={0.42} z={1.45} w={0.72} h={0.14} d={0.05} c={bi===1?cyan:warmGlow} shadow={false}/>
      </group>)}
    </group>
  </>;
}

function ElectricalPowerStation() {
  // Full-Scale Electrical Power Generation Plant & High-Voltage Substation Switchyard (25.2w, extending north beyond screen limit)
  const pad='#c2bdb0', limestone='#dfd8c8', trimLight='#faf5e8', slate='#435c67', slateDark='#33464f';
  const steel='#5a6b72', hazard='#c4453c', warmGlow='#f7cf88', cyan='#8de9d8';
  return <>
    {/* Reinforced Concrete Compound Slab & West/East/South Perimeter Safety Wall (Open North) */}
    <Block y={0.12} z={-7.4} w={25.2} h={0.22} d={25.2} c={pad}/>
    <Block y={0.25} z={-7.4} w={24.4} h={0.05} d={24.4} c="#b2aea2" shadow={false}/>
    <Block y={0.48} z={5.05} w={24.8} h={0.5} d={0.16} c="#8c8f88"/>
    <Block x={-12.45} y={0.48} z={-7.4} w={0.16} h={0.5} d={24.9} c="#8c8f88"/>
    <Block x={12.45} y={0.48} z={-7.4} w={0.16} h={0.5} d={24.9} c="#8c8f88"/>

    {/* === 4 HYPERBOLIC COOLING TOWERS MARCHING NORTH (West Side) === */}
    {[2.35,-2.65,-8.15,-13.85].map((cz,ci)=><group key={'ct'+ci} position={[-9.2,0.24,cz]}>
      <Round y={1.5} r={1.42} r2={2.05} h={3.0} c={limestone} s={20}/>
      <Round y={4.05} r={1.65} r2={1.42} h={2.2} c={limestone} s={20}/>
      <Round y={4.82} r={1.68} h={0.34} c={hazard} s={20}/>
      <Round y={5.18} r={1.68} h={0.12} c={slateDark} s={20}/>
      {/* Subtle Clean Steam Plume */}
      <mesh position={[0,5.85,0]} material={material('#eef4f0')}>
        <icosahedronGeometry args={[0.92,1]}/>
      </mesh>
      <mesh position={[0.45,6.45,-0.25]} material={material('#eef4f0')}>
        <icosahedronGeometry args={[0.62,1]}/>
      </mesh>
    </group>)}

    {/* === MAIN TURBINE & GENERATOR HALL + NORTH BOILER ANNEX (Center) === */}
    <group position={[-1.4,0.24,0]}>
      <Block y={2.05} w={10.6} h={4.0} d={6.8} c={limestone}/>
      {/* Structural Exterior Steel Buttress Ribs */}
      {[-4.6,-2.3,0,2.3,4.6].map(rx=><group key={'tr'+rx}>
        <Block x={rx} y={2.05} z={3.44} w={0.28} h={4.05} d={0.22} c={slateDark}/>
        <Block x={rx} y={2.05} z={-3.44} w={0.28} h={4.05} d={0.22} c={slateDark}/>
      </group>)}
      {/* Glowing Turbine-Hall Clerestory Windows (Front & Rear) */}
      <Block y={3.15} z={3.42} w={9.6} h={0.85} d={0.1} c={warmGlow} shadow={false}/>
      <Block y={3.15} z={-3.42} w={9.6} h={0.85} d={0.1} c={warmGlow} shadow={false}/>
      {/* Heavy Industrial Roll-Up Service Bays */}
      {[-2.4,2.4].map(bx=><Block key={'sb'+bx} x={bx} y={1.15} z={3.44} w={2.2} h={2.05} d={0.12} c={slate}/>)}
      {/* Stepped Slate Roof, Exhaust Stacks & Rooftop Conduit */}
      <Block y={4.16} w={11.0} h={0.22} d={7.2} c={trimLight}/>
      <Block y={4.42} w={10.2} h={0.32} d={6.4} c={slateDark}/>
      <Block y={4.72} w={8.2} h={0.28} d={2.8} c={slate}/>
      {[-3.2,0,3.2].map(sx=><Round key={'st'+sx} x={sx} y={5.55} z={-1.85} r={0.32} r2={0.42} h={1.85} c={steel} s={12}/>)}

      {/* North Boiler & Generator Annex extending beyond top screen limit */}
      <group position={[0,0,-11.2]}>
        <Block y={1.9} w={10.4} h={3.7} d={12.8} c={limestone}/>
        <Block y={3.85} w={10.8} h={0.2} d={13.2} c={trimLight}/>
        <Block y={4.1} w={9.8} h={0.3} d={12.2} c={slateDark}/>
        <Block y={4.38} w={7.6} h={0.26} d={9.6} c={slate}/>
        {[-4.4,-1.5,1.5,4.4].map(rz=><group key={'nr'+rz}>
          <Block x={-5.24} y={1.9} z={rz} w={0.22} h={3.75} d={0.28} c={slateDark}/>
          <Block x={5.24} y={1.9} z={rz} w={0.22} h={3.75} d={0.28} c={slateDark}/>
        </group>)}
        {[-3.2,0,3.2].map(sx=><Round key={'nst'+sx} x={sx} y={5.2} z={-2.5} r={0.32} r2={0.42} h={1.85} c={steel} s={12}/>)}
      </group>
      {/* Overhead Steam Conduit Pipe Bridge linking Halls */}
      {[-2.2,2.2].map(px=><Block key={'spb'+px} x={px} y={2.85} z={-4.1} w={0.42} h={0.42} d={2.6} c={steel}/>)}
    </group>

    {/* === HIGH-VOLTAGE ELECTRICAL SUBSTATION SWITCHYARD EXTENDING NORTH (East Side) === */}
    <group position={[8.0,0.24,0]}>
      <Block y={0.06} z={-7.5} w={7.6} h={0.08} d={23.2} c="#9e9c92" shadow={false}/>
      {/* Step-Up Power Transformers marching north */}
      {[2.6,0,-2.6,-6.2,-9.8,-13.4,-17.0].map((tz,ti)=><group key={'tf'+ti} position={[-1.65,0.1,tz]}>
        <Block y={0.75} w={2.15} h={1.45} d={1.65} c={steel}/>
        <Block y={1.54} w={2.25} h={0.14} d={1.75} c={slateDark}/>
        {[-0.55,0,0.55].map(bx=><Round key={bx} x={bx} y={1.92} r={0.1} r2={0.15} h={0.68} c="#ece8dc" s={8}/>)}
        <Block x={1.1} y={0.95} w={0.08} h={0.28} d={0.9} c={ti%2===1?cyan:warmGlow} shadow={false}/>
      </group>)}

      {/* High-Voltage Steel Lattice Transmission Gantries marching north */}
      {[3.1,-3.1,-9.5,-15.9].map(gz=><group key={'hg'+gz} position={[2.1,0.1,gz]}>
        <Block y={2.55} w={0.26} h={5.1} d={0.26} c={slateDark}/>
        <Block y={4.55} w={2.6} h={0.18} d={0.22} c={steel}/>
        <Block y={3.45} w={1.95} h={0.14} d={0.18} c={steel}/>
      </group>)}
      {/* Overhead High-Voltage Busbar Lines running north off-screen */}
      {[-0.85,0,0.85].map(bx=><Block key={'bb'+bx} x={2.1+bx} y={4.65} z={-7.8} w={0.06} h={0.06} d={22.8} c="#cfd8dc" shadow={false}/>)}
      {[2.6,0,-2.6,-6.2,-9.8,-13.4,-17.0].map(tz=><Block key={'tb'+tz} x={0.25} y={2.45} z={tz} w={3.8} h={0.06} d={0.06} c="#cfd8dc" shadow={false}/>)}
    </group>
  </>;
}

function UniversityNorthCampus() {
  // University North Campus Extension (~33.4w x 6.6d, along Lakeside Dr & Maple Ave behind University)
  // Linear lakeside graduate & research complex with a central Campanile Clock Tower Atrium
  // and symmetrical 3-story limestone, heritage-brick & sea-glass academic wings.
  const limestone=PH.limestone, stone=PH.coral, trimLight=PH.ivory, brick=PH.viganClay;
  const slateRoof=PH.teja, slateDark=PH.tejaDark, domeTeal=PH.teja, glassWall=PH.mallGlass;
  const warmGlow=PH.capiz, cedar=PH.narra, gold=PH.gold;

  return <>
    {/* === UNIFIED LIMESTONE LAKESIDE TERRACE PLINTH === */}
    <Block y={0.14} w={33.4} h={0.26} d={6.6} c="#d5ccb8"/>
    <Block y={0.29} w={32.4} h={0.06} d={5.8} c="#e2d9c5" shadow={false}/>

    {/* === CENTRAL LAKESIDE ATRIUM & UNIVERSITY CAMPANILE CLOCK TOWER === */}
    <group position={[0,0,0]}>
      <Block y={1.18} w={8.8} h={1.82} d={5.4} c={stone}/>
      <Block y={3.65} w={8.6} h={3.15} d={5.2} c={limestone}/>
      <Block y={2.12} w={9.1} h={0.2} d={5.75} c={trimLight}/>
      <Block y={5.28} w={9.2} h={0.24} d={5.85} c={trimLight}/>
      <Block y={5.52} w={8.7} h={0.24} d={5.35} c={slateDark}/>
      <Block y={5.82} w={7.6} h={0.42} d={4.35} c={slateRoof}/>

      {/* Dual South & North 4-Column Glazed Porticos (facing University & Lakeside Commons) */}
      {[1,-1].map(fz=><group key={'np'+fz}>
        <Block y={2.55} z={fz*2.64} w={5.6} h={4.2} d={0.14} c={glassWall} shadow={false}/>
        <Block y={2.55} z={fz*2.72} w={4.6} h={3.4} d={0.08} c={warmGlow} shadow={false}/>
        {[-2.4,-0.8,0.8,2.4].map(cx=><Round key={'nc'+cx} x={cx} y={2.65} z={fz*2.96} r={0.14} h={4.65} c={trimLight} s={10}/>)}
        <Block y={5.08} z={fz*2.92} w={5.85} h={0.28} d={0.75} c={trimLight}/>
      </group>)}

      {/* Iconic University Campanile Clock Tower rising from Center */}
      <Block y={7.25} w={2.55} h={2.95} d={2.55} c={limestone}/>
      <Block y={8.78} w={2.82} h={0.2} d={2.82} c={trimLight}/>
      {/* 4 Glowing Golden Clock Faces */}
      {[0,Math.PI/2,-Math.PI/2,Math.PI].map(a=><group key={a} position={[0,7.75,0]} rotation={[0,a,0]}>
        <Round z={1.31} r={0.58} h={0.1} c={slateDark} rx={Math.PI/2} s={16}/>
        <Round z={1.37} r={0.46} h={0.08} c={warmGlow} rx={Math.PI/2} s={16}/>
      </group>)}
      {/* Illuminated Belfry Lantern & Patina-Teal Pyramid Spire */}
      <Round y={9.26} r={0.95} h={0.75} c={trimLight} s={8}/>
      <Round y={9.26} r={0.82} h={0.52} c={warmGlow} s={8}/>
      <Round y={9.68} r={1.08} h={0.12} c={trimLight} s={8}/>
      <Round y={10.25} r={0.14} r2={1.02} h={1.08} c={domeTeal} s={8}/>
      <Round y={11.05} r={0.05} h={0.62} c={gold} s={8}/>
    </group>

    {/* === SYMMETRICAL WEST & EAST 3-STORY GRADUATE & RESEARCH WINGS === */}
    {[-1,1].map(side=><group key={'nw'+side} position={[side*10.45,0,0]}>
      {/* Ground-floor glazed academic arcade */}
      <Block y={1.08} w={11.6} h={1.65} d={5.35} c={stone}/>
      <Block y={1.08} w={11.7} h={1.25} d={4.65} c={glassWall} shadow={false}/>
      <Block y={1.08} z={2.7} w={10.4} h={1.12} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={1.08} z={-2.7} w={10.4} h={1.12} d={0.08} c={warmGlow} shadow={false}/>

      {/* 2nd & 3rd Stories (Limestone frame + subtle heritage brick spandrels) */}
      <Block y={3.42} w={11.45} h={3.05} d={5.2} c={limestone}/>
      <Block y={3.42} z={2.61} w={10.4} h={2.55} d={0.08} c={brick} shadow={false}/>
      <Block y={3.42} z={-2.61} w={10.4} h={2.55} d={0.08} c={brick} shadow={false}/>

      {/* Cantilevered Limestone Floor Slabs & Dark-Slate Roof Parapet */}
      {[1.95,3.48,5.02].map(fy=>(
        <Block key={fy} y={fy} w={11.9} h={0.18} d={5.65} c={trimLight}/>
      ))}
      <Block y={5.22} w={11.6} h={0.2} d={5.38} c={slateDark}/>

      {/* Rhythmic Lecture & Lab Windows + Vertical Dark-Slate Fins (South & North) */}
      {[2.72,4.24].map((wy,fi)=>[-4.2,-2.52,-0.84,0.84,2.52,4.2].map((wx,wi)=><group key={fi+':'+wi}>
        {[1,-1].map(fz=><group key={fz}>
          <Block x={wx} y={wy} z={fz*2.67} w={1.1} h={0.96} d={0.08} c={(fi+wi)%3===1?'#5d939e':warmGlow} shadow={false}/>
          <Block x={wx-0.82} y={wy} z={fz*2.71} w={0.11} h={1.2} d={0.16} c={slateDark}/>
        </group>)}
      </group>))}

      {/* Outer End Facade Windows */}
      {[2.72,4.24].map((wy,fi)=>[-1.2,1.2].map((wz,wi)=>(
        <Block key={'ne'+fi+':'+wi} x={side*5.76} y={wy} z={wz} w={0.08} h={0.96} d={1.45} c={(fi+wi)%2===0?warmGlow:'#5d939e'} shadow={false}/>
      )))}

      {/* Stepped Architectural Slate Roof, Illuminated Skylight & Lakeside Cedar Deck */}
      <Block y={5.36} w={10.9} h={0.1} d={4.85} c="#d4ccba" shadow={false}/>
      <Block x={-side*1.0} y={5.72} w={7.6} h={0.62} d={3.5} c={slateRoof}/>
      <Block x={-side*1.0} y={6.08} w={6.2} h={0.14} d={1.85} c={side<0?'#8de9d8':warmGlow} shadow={false}/>
      <Block x={-side*1.0} y={6.18} w={6.4} h={0.06} d={1.96} c={slateDark}/>
      <Block x={side*4.05} y={5.42} w={2.2} h={0.08} d={3.6} c={cedar} shadow={false}/>
    </group>)}
  </>;
}

function CulturalCenter() {
  // Iconic Modernist Travertine & Glass Cultural Center (~21.2w x 8.4d footprint, facing South +Z)
  // Inspired by monumental cantilevered performing arts centers (CCP / Lincoln Center),
  // harmonized with the city's limestone, slate, sea-glass, gold, and warm glowing lighting.
  const travertine=PH.plaster, limestone=PH.limestone, trimLight=PH.ivory, stone=PH.plinth;
  const slateRoof=PH.roofBronze, slateDark=PH.roofDark, glassWall=PH.mallGlass;
  const warmGlow=PH.capiz, gold=PH.gold, water=PH.water, cedar=PH.narra;

  return <>
    {/* === MONUMENTAL TRAVERTINE PLAZA PLINTH & ARRIVAL FORECOURT === */}
    <Block y={0.14} w={21.2} h={0.28} d={8.4} c={stone}/>
    <Block y={0.3} z={2.6} w={20.2} h={0.08} d={2.85} c="#e6dcc4" shadow={false}/>

    {/* Iconic Front Reflecting Pool with Twin Illuminated Fountains */}
    <Block y={0.38} z={2.85} w={14.6} h={0.16} d={1.65} c={limestone}/>
    <Block y={0.47} z={2.85} w={14.1} h={0.05} d={1.25} c={water} shadow={false}/>
    {[-4.2,4.2].map(fx=><group key={'cf'+fx} position={[fx,0.48,2.85]}>
      <Round y={0.12} r={0.42} h={0.2} c={trimLight} s={14}/>
      <Round y={0.34} r={0.12} r2={0.22} h={0.36} c={warmGlow} s={10}/>
      <Round y={0.56} r={0.14} h={0.12} c={gold} s={10}/>
    </group>)}

    {/* Grand Ceremonial Entrance Bridge & Steps spanning the Reflecting Pool */}
    <Block y={0.52} z={2.85} w={4.4} h={0.22} d={2.15} c={trimLight}/>
    <Block y={0.38} z={3.92} w={4.6} h={0.16} d={0.45} c={limestone}/>
    <Block y={0.62} z={2.85} w={3.6} h={0.05} d={2.05} c={cedar} shadow={false}/>

    {/* Sculptural Modern Art Pedestals & Ornamental Plaza Trees */}
    {[-1,1].map(side=><group key={'cp'+side}>
      <group position={[side*2.75,0.34,3.62]}>
        <Block y={0.36} w={0.62} h={0.72} d={0.62} c={limestone}/>
        <Round y={0.96} r={0.24} h={0.42} c={gold} s={12}/>
      </group>
      <group position={[side*9.3,0.3,2.95]}>
        <Block y={0.08} w={1.35} h={0.16} d={1.35} c={limestone}/>
        <Block y={0.17} w={1.1} h={0.04} d={1.1} c="#7c9d5e" shadow={false}/>
        <Round y={0.5} r={0.07} h={0.72} c="#6d5440" s={6}/>
        <mesh position={[0,1.06,0]} material={material(side<0?'#6a9456':'#d894a4')} castShadow>
          <icosahedronGeometry args={[0.48,1]}/>
        </mesh>
      </group>
    </group>)}

    {/* === RECESSED DOUBLE-HEIGHT GLAZED GRAND FOYER PODIUM === */}
    <group position={[0,0,-0.75]}>
      <Block y={1.58} w={11.4} h={2.58} d={4.4} c={glassWall}/>
      {/* Warm Illuminated Grand Lobby Glass (South & North Facades) */}
      <Block y={1.58} z={2.22} w={10.2} h={2.05} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={1.58} z={-2.22} w={10.2} h={2.05} d={0.08} c={warmGlow} shadow={false}/>
      {/* Slender Rhythmic Colonnade Pillars supporting the Floating Monolith */}
      {[-5.2,-3.45,-1.75,0,1.75,3.45,5.2].map(cx=><group key={'fc'+cx}>
        <Block x={cx} y={1.58} z={2.36} w={0.22} h={2.6} d={0.24} c={trimLight}/>
        <Block x={cx} y={1.58} z={-2.36} w={0.22} h={2.6} d={0.24} c={trimLight}/>
      </group>)}
      {/* Warm Uplighted Soffit Reveal under the Cantilever */}
      <Block y={2.9} w={13.6} h={0.16} d={5.3} c={slateDark}/>
      <Block y={2.84} z={2.55} w={12.8} h={0.08} d={0.35} c={warmGlow} shadow={false}/>

    {/* Signature CCP-Inspired Cantilevered Floating Travertine Monolith */}
    <Block y={4.68} w={14.0} h={3.38} d={5.45} c={travertine}/>
    <Block y={2.96} w={13.85} h={0.1} d={5.32} c={cedar} shadow={false}/>
    <Block y={3.06} w={14.25} h={0.16} d={5.68} c={trimLight}/>
    <Block y={6.42} w={14.35} h={0.22} d={5.75} c={trimLight}/>
    <Block y={6.6} w={13.8} h={0.18} d={5.25} c={slateRoof}/>

      {/* Sculptural Fluted Vertical Travertine Ribs (South & North Facades) */}
      {[-6.2,-5.0,-3.8,-2.6,2.6,3.8,5.0,6.2].map(rx=><group key={'rib'+rx}>
        <Block x={rx} y={4.7} z={2.78} w={0.26} h={3.2} d={0.16} c={limestone}/>
        <Block x={rx} y={4.7} z={-2.78} w={0.26} h={3.2} d={0.16} c={limestone}/>
      </group>)}
      {/* Recessed Vertical Light Slots flanking the Central Emblem */}
      {[-3.2,-4.4,3.2,4.4].map(lx=><Block key={'ls'+lx} x={lx} y={4.7} z={2.75} w={0.18} h={2.55} d={0.06} c={warmGlow} shadow={false}/>)}

      {/* Monumental Central Golden Cultural Medallion & Recessed Balcony Loggia */}
      <Block y={4.7} z={2.76} w={3.9} h={2.45} d={0.14} c={slateDark} shadow={false}/>
      <Block y={4.7} z={2.82} w={3.45} h={2.05} d={0.06} c={glassWall} shadow={false}/>
      <Round y={4.75} z={2.88} r={0.78} h={0.12} c={gold} s={18} rx={Math.PI/2}/>
      <Round y={4.75} z={2.94} r={0.5} h={0.1} c={warmGlow} s={14} rx={Math.PI/2}/>

      {/* === STEPPED ACOUSTIC FLY-TOWER & ILLUMINATED CLERESTORY CROWN === */}
      <Block y={7.28} w={8.0} h={1.25} d={3.75} c={limestone}/>
      <Block y={7.28} w={8.12} h={0.42} d={3.86} c={warmGlow} shadow={false}/>
      <Block y={7.96} w={8.35} h={0.18} d={4.05} c={trimLight}/>
      <Block y={8.12} w={7.6} h={0.16} d={3.45} c={slateDark}/>
    </group>

    {/* === FLANKING WEST & EAST PERFORMING ARTS & EXHIBITION GALLERY WINGS === */}
    {[-1,1].map(side=><group key={'cw'+side} position={[side*7.85,0,-0.8]}>
      <Block y={1.85} w={4.8} h={3.15} d={5.1} c={limestone}/>
      <Block y={1.85} w={4.9} h={2.35} d={4.4} c={glassWall} shadow={false}/>
      {/* Warm Illuminated Gallery Showcase Windows (South, North & Outer Sides) */}
      <Block y={1.85} z={2.58} w={3.85} h={2.05} d={0.08} c={warmGlow} shadow={false}/>
      <Block y={1.85} z={-2.58} w={3.85} h={2.05} d={0.08} c={warmGlow} shadow={false}/>
      <Block x={side*2.44} y={1.85} w={0.08} h={2.05} d={3.65} c={warmGlow} shadow={false}/>
      {/* Vertical Dark-Slate Sun-Shading Fins */}
      {[-1.4,0,1.4].map(fx=><group key={'wf'+fx}>
        <Block x={fx} y={1.85} z={2.64} w={0.12} h={2.85} d={0.18} c={slateDark}/>
        <Block x={fx} y={1.85} z={-2.64} w={0.12} h={2.85} d={0.18} c={slateDark}/>
      </group>)}
      {/* Cantilevered Travertine Roof Canopy & Illuminated Gallery Skylight */}
      <Block y={3.52} w={5.35} h={0.22} d={5.6} c={trimLight}/>
      <Block y={3.72} w={4.75} h={0.22} d={4.95} c={slateRoof}/>
      <Block y={3.88} w={3.1} h={0.14} d={2.8} c={warmGlow} shadow={false}/>
    </group>)}
  </>;
}

function WaterfrontPavilion({variant}:{variant:number}) {
  // Over-water / Stilt-Inspired Filipino Coastal Bahay Pavilions (14.6w x 4.4d)
  const white=PH.ivory, cream=PH.plaster, teak=PH.narra, slate=PH.kamagong, glassWall=PH.glassTeal;
  const lawn=PH.lawn, warmInterior=PH.capiz;
  const themes=[
    {roof:PH.nipa, trim:PH.nipaDark, awning:PH.teja, umbrella:PH.teja, rightDeck:true},
    {roof:PH.teja, trim:PH.tejaDark, awning:PH.roofBronze, umbrella:PH.roofBronze, rightDeck:false},
    {roof:PH.manilaGreen, trim:PH.manilaGreenDark, awning:PH.manilaGreen, umbrella:PH.manilaGreen, rightDeck:true},
    {roof:PH.nipa, trim:PH.nipaDark, awning:PH.molave, umbrella:PH.glassTeal, rightDeck:false},
  ];
  const theme=themes[variant%themes.length];
  const bldgX=theme.rightDeck?-2.25:2.25;
  const deckX=theme.rightDeck?3.95:-3.95;

  return <>
    {/* Coral-Stone Footing & Raised Molave Timber Stilt Deck */}
    <Block y={0.08} w={14.6} h={0.14} d={4.4} c={PH.coral}/>
    {[-6.2,-3.1,0,3.1,6.2].flatMap(sx=>[-1.7,1.7].map(sz=>(
      <Round key={'st'+sx+':'+sz} x={sx} z={sz} y={0.18} r={0.09} h={0.28} c={PH.kamagong} s={6}/>
    )))}
    <Block y={0.32} w={14.1} h={0.08} d={3.9} c={teak} shadow={false}/>

    {/* === MAIN FILIPINO COASTAL BAHAY PAVILION === */}
    <group position={[bldgX,0.34,-0.1]}>
      <Block y={1.08} w={7.6} h={2.05} d={3.1} c={white}/>
      <Block y={1.05} z={1.58} w={6.4} h={1.45} d={0.08} c={glassWall} shadow={false}/>
      <Block y={1.02} z={1.61} w={5.8} h={1.15} d={0.04} c={warmInterior} shadow={false}/>
      <Block y={1.05} z={-1.58} w={6.4} h={1.45} d={0.08} c={glassWall} shadow={false}/>
      {[-3.4,-1.15,1.15,3.4].map(px=><Block key={'wc'+px} x={px} y={1.08} z={1.62} w={0.18} h={2.05} d={0.16} c={PH.kamagong}/>)}
      {/* Woven Bamboo Sun Awning along Oceanfront */}
      <Block y={1.86} z={1.96} w={6.8} h={0.1} d={0.78} rx={0.26} c={PH.bamboo}/>
      {[-2.4,-0.8,0.8,2.4].map(ax=><Block key={'aw'+ax} x={ax} y={1.88} z={1.96} w={0.75} h={0.11} d={0.78} rx={0.26} c={theme.awning} shadow={false}/>)}
      {/* Deep Overhanging Nipa / Terracotta / Manila-Green HipRoof */}
      <HipRoof y={2.12} w={7.6} d={3.2} h={1.32} c={theme.roof} eave={0.78} trim={theme.trim} ridge={PH.kamagong} soffit={teak} rafters={false}/>
    </group>

    {/* === OPEN-AIR SEASIDE UMBRELLA DINING DECK === */}
    <group position={[deckX,0.34,0]}>
      <Block y={0.22} z={1.78} w={4.4} h={0.34} d={0.1} c={PH.molave}/>
      <Block y={0.22} z={-1.78} w={4.4} h={0.34} d={0.1} c={PH.molave}/>
      {[-1.55,0,1.55].map((ux,ui)=><group key={'um'+ui} position={[ux,0,0.32*(ui%2===0?1:-1)]}>
        <Round y={0.32} r={0.05} h={0.62} c={slate} s={6}/>
        <Round y={0.65} r={0.44} h={0.07} c={white} s={12}/>
        <Round y={1.12} r={0.035} h={0.96} c={slate} s={6}/>
        <Round y={1.64} r={0.1} r2={0.82} h={0.28} c={ui===1?PH.nipa:theme.umbrella} s={8}/>
      </group>)}
    </group>

    {/* === FLANKING CORAL-STONE PLANTERS & TROPICAL TREES === */}
    {[-6.6,6.6].map((px,pi)=><group key={'wp'+pi} position={[px,0.32,0]}>
      <Block y={0.16} w={1.1} h={0.3} d={3.3} c={PH.coral}/>
      <Block y={0.33} w={0.88} h={0.06} d={3.05} c={lawn} shadow={false}/>
      {[-0.95,0.95].map((tz,ti)=><group key={'wt'+ti} position={[0,0.35,tz]}>
        <Round y={0.34} r={0.055} h={0.62} c={PH.narra} s={6}/>
        <mesh position={[0,0.82,0]} material={material(ti===0?'#669254':PH.bougainvillea)} castShadow>
          <icosahedronGeometry args={[0.38,1]}/>
        </mesh>
      </group>)}
    </group>)}
  </>;
}

function UptownHotel({variant}:{variant:number}) {
  // Plot-Maximizing Vertical Luxury High-Rise Hotel (6.6w x 12.8d, facing South +Z & North -Z)
  // Two complementary Uptown designs (variant 0: Limestone & Sea-Glass; variant 1: Heritage Sandstone & Slate)
  const tall=variant%2===1;
  const floors=tall?9:8;
  const h=floors*1.12;
  const wall=tall?'#d9c5ab':'#ece5d4';
  const accent=tall?'#b87b5e':'#477783';
  const trimLight='#faf5e8', slateDark='#33464f', slateRoof='#435c67';
  const glassWall='#3e6773', warmGlow='#f7cf88', cedar='#8c6d52', water='#52b6c4', gold='#e0b960';

  return <>
    {/* Full-Plot Limestone Hotel Terrace Plinth */}
    <Block y={0.14} w={6.6} h={0.26} d={12.8} c="#cfc6b2"/>

    {/* 2-Story Double-Height Glazed Grand Lobby Podium */}
    <Block y={1.25} w={6.25} h={2.0} d={11.8} c={glassWall}/>
    <Block y={1.25} z={5.92} w={5.2} h={1.55} d={0.08} c={warmGlow} shadow={false}/>
    <Block y={1.25} z={-5.92} w={5.2} h={1.55} d={0.08} c={warmGlow} shadow={false}/>
    {[-2.85,-1.0,1.0,2.85].flatMap(px=>[-5.96,5.96].map(pz=>(
      <Block key={px+':'+pz} x={px} y={1.25} z={pz} w={0.22} h={2.02} d={0.22} c={trimLight}/>
    )))}
    <Block y={2.32} w={6.55} h={0.2} d={12.2} c={trimLight}/>

    {/* South Grand Valet Arrival Canopy */}
    <Block y={1.92} z={6.25} w={4.4} h={0.2} d={0.95} c={trimLight}/>
    <Block y={2.05} z={6.25} w={4.5} h={0.08} d={1.02} c={slateDark}/>
    {[-1.9,1.9].map(cx=><Round key={'hc'+cx} x={cx} y={1.0} z={6.55} r={0.1} h={1.75} c={trimLight} s={8}/>)}

    {/* Main Vertical Guest-Suite Tower Shaft (y = 2.4..2.4+h) */}
    <Block y={2.42+h/2} w={5.95} h={h} d={11.2} c={wall}/>
    <Block y={2.42+h/2} w={6.02} h={h-0.3} d={10.35} c={accent} shadow={false}/>

    {/* Rhythmic Horizontal Limestone Balcony Slabs & Glowing Suite Windows on All 4 Facades */}
    {Array.from({length:floors},(_,fi)=>{
      const fy=2.42+(fi+0.5)*1.12;
      return <group key={'fl'+fi}>
        <Block y={2.42+(fi+1)*1.12} w={6.32} h={0.14} d={11.65} c={trimLight}/>
        {/* East & West Long Facades (6 vertical bays along Z) */}
        {[-4.2,-2.52,-0.84,0.84,2.52,4.2].map((wz,wi)=><group key={wi}>
          {[-1,1].map(sx=>(
            <Block key={sx} x={sx*3.04} y={fy} z={wz} w={0.08} h={0.74} d={1.15} c={(fi+wi)%3===0?warmGlow:glassWall} shadow={false}/>
          ))}
        </group>)}
        {/* South & North End Facades (3 vertical bays along X) */}
        {[-1.75,0,1.75].map((wx,wi)=><group key={'e'+wi}>
          {[-1,1].map(sz=>(
            <Block key={sz} x={wx} y={fy} z={sz*5.64} w={1.15} h={0.74} d={0.08} c={(fi+wi)%2===0?warmGlow:glassWall} shadow={false}/>
          ))}
        </group>)}
      </group>;
    })}

    {/* Full-Height Corner Limestone Architectural Fins */}
    {[-3.05,3.05].flatMap(fx=>[-5.68,5.68].map(fz=>(
      <Block key={'hf'+fx+':'+fz} x={fx} z={fz} y={2.42+h/2} w={0.24} h={h+0.3} d={0.24} c={trimLight}/>
    )))}

    {/* === ROOFTOP SKY-POOL, NARRA SUN DECK & TROPICAL PENTHOUSE CROWN === */}
    <BriseSoleil y={2.42+h/2} z={5.66} w={5.6} h={h-0.3} d={0.14} count={8} c={PH.molave}/>
    <Block y={2.58+h} w={6.15} h={0.22} d={11.45} c={slateDark}/>
    <Block y={2.72+h} w={5.65} h={0.08} d={10.85} c="#cfc7b4" shadow={false}/>
    <Block y={2.8+h} z={2.65} w={4.2} h={0.14} d={4.4} c={trimLight}/>
    <Block y={2.88+h} z={2.65} w={3.75} h={0.05} d={3.95} c={water} shadow={false}/>
    <Block y={2.78+h} z={-2.55} w={4.8} h={0.08} d={4.6} c={cedar} shadow={false}/>
    <Block y={3.42+h} z={-2.75} w={4.2} h={1.25} d={3.6} c={glassWall}/>
    <Block y={3.42+h} z={-0.92} w={3.4} h={0.88} d={0.06} c={warmGlow} shadow={false}/>
    <HipRoof y={4.06+h} z={-2.75} w={4.2} d={3.6} h={0.95} c={tall?PH.manilaGreen:PH.teja} eave={0.55} trim={PH.roofDark} ridge={gold} soffit={cedar} rafters={false}/>
  </>;
}

function CityWaterworks() {
  // Full-Lot Municipal Water Treatment, Filtration & Reservoir Facility (11.4w x 20.6d)
  const pad='#c8c2b2', limestone='#ece5d4', trimLight='#faf5e8', slate='#435c67', slateDark='#33464f';
  const steel='#5c6e75', water='#4cb8c7', waterLight='#65cddb', cyan='#8de9d8', warmGlow='#f7cf88';
  return <>
    {/* Full-Lot Concrete Utility Compound Slab & Perimeter Safety Wall */}
    <Block y={0.12} w={11.4} h={0.22} d={20.6} c={pad}/>
    <Block y={0.25} w={10.8} h={0.05} d={20.0} c="#b8b4a6" shadow={false}/>
    <Block y={0.44} z={-10.15} w={11.1} h={0.44} d={0.14} c="#8c9288"/>
    <Block y={0.44} z={10.15} w={11.1} h={0.44} d={0.14} c="#8c9288"/>
    <Block x={-5.55} y={0.44} w={0.14} h={0.44} d={20.3} c="#8c9288"/>
    <Block x={5.55} y={0.44} w={0.14} h={0.44} d={20.3} c="#8c9288"/>

    {/* === TWIN CIRCULAR WATER CLARIFICATION & FILTRATION BASINS (North & Center) === */}
    {[-6.45,0.5].map((bz,bi)=><group key={'wb'+bi} position={[0,0.24,bz]} scale={[0.88,1,0.88]}>
      {/* Outer Elevated Concrete Clarifier Basin Rim */}
      <Round y={0.58} r={3.65} h={1.12} c={limestone} s={28}/>
      <Round y={1.18} r={3.76} h={0.12} c={trimLight} s={28}/>
      {/* Keep the water and ripple caps above the solid rim cap (y=1.24) and below the skimmer. */}
      <Round y={1.25} r={3.25} h={0.08} c={bi===0?water:waterLight} s={28}/>
      <Round y={1.30} r={2.25} h={0.04} c={cyan} s={24}/>
      <Round y={1.33} r={2.05} h={0.04} c={bi===0?water:waterLight} s={24}/>
      {/* Central Pier & Steel Rotating Clarifier Skimmer Bridge */}
      <Round y={1.12} r={0.55} h={0.85} c={steel} s={14}/>
      <Block y={1.48} w={6.9} h={0.16} d={0.55} ry={bi===0?0.35:-0.45} c={slateDark}/>
      <Block y={1.68} w={6.9} h={0.08} d={0.62} ry={bi===0?0.35:-0.45} c={trimLight}/>
    </group>)}

    {/* Heavy Interconnecting Steel Water Distribution Pipes */}
    {[-1.6,1.6].map(px=><group key={'wp'+px}>
      <Block x={px} y={0.65} z={-2.8} w={0.38} h={0.38} d={2.2} c={steel}/>
      <Block x={px} y={0.65} z={4.1} w={0.38} h={0.38} d={2.6} c={steel}/>
    </group>)}

    {/* === ELEVATED MUNICIPAL WATER TOWER (South-West) === */}
    <group position={[-2.55,0.24,6.75]}>
      <Round y={0.14} r={2.15} h={0.24} c={limestone} s={16}/>
      {/* 4 Steel Support Legs + Central Riser Pipe */}
      {[[-1.15,-1.15],[1.15,-1.15],[1.15,1.15],[-1.15,1.15]].map(([lx,lz],i)=>(
        <Round key={i} x={lx} z={lz} y={2.1} r={0.13} h={4.1} c={steel} s={8}/>
      ))}
      <Round y={2.1} r={0.36} h={4.1} c={slate} s={12}/>
      {/* Horizontal Structural Bracing Rings */}
      {[1.55,2.95].map(by=><group key={by}>
        <Block y={by} z={1.15} w={2.35} h={0.1} d={0.1} c={steel}/>
        <Block y={by} z={-1.15} w={2.35} h={0.1} d={0.1} c={steel}/>
        <Block y={by} x={1.15} w={0.1} h={0.1} d={2.35} c={steel}/>
        <Block y={by} x={-1.15} w={0.1} h={0.1} d={2.35} c={steel}/>
      </group>)}
      {/* Elevated Cylindrical Storage Tank & Domed Cap */}
      <Round y={4.32} r={1.95} r2={1.25} h={0.55} c={slateDark} s={20}/>
      <Round y={5.42} r={1.95} h={1.72} c={limestone} s={20}/>
      <Round y={5.42} r={1.99} h={0.42} c="#477783" s={20}/>
      <Round y={6.12} r={1.99} h={0.12} c={cyan} s={20}/>
      <Round y={6.52} r={0.55} r2={2.05} h={0.58} c={slate} s={20}/>
      <Round y={7.02} r={0.08} h={0.48} c={cyan} s={8}/>
    </group>

    {/* === MODERN PUMPING STATION & FILTRATION CONTROL HALL (South-East) === */}
    <group position={[2.45,0.24,6.75]}>
      <Block y={1.55} w={4.65} h={3.05} d={5.6} c={limestone}/>
      <Block y={3.14} w={4.9} h={0.18} d={5.85} c={trimLight}/>
      <Block y={3.32} w={4.45} h={0.18} d={5.35} c={slateDark}/>
      <Block y={3.46} w={4.2} h={0.08} d={5.1} c={cyan}/>
      {/* Illuminated Control Room & Pump Hall Windows */}
      <Block y={2.05} z={2.84} w={3.55} h={0.95} d={0.08} c={warmGlow} shadow={false}/>
      <Block x={2.36} y={2.05} w={0.08} h={0.95} d={3.85} c="#477783" shadow={false}/>
      <Block y={0.85} z={2.84} w={1.85} h={1.25} d={0.1} c={slate}/>
      {/* Rooftop Pump Exhaust & Filtration Unit */}
      <Block y={3.72} z={-1.15} w={2.4} h={0.46} d={1.95} c={steel}/>
      {[-0.6,0.6].map(vx=><Round key={vx} x={vx} y={4.04} z={-1.15} r={0.34} h={0.18} c={slateDark} s={10}/>)}
    </group>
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
        {kind==='solana'?<SolanaBlock index={variant}/>:kind==='cottage'?<Cottage variant={variant}/>:kind==='townhouse'?<RowHome variant={variant}/>:kind==='cafe'?<Cafe variant={variant}/>:
          kind==='mews'?<MewsHome variant={variant}/>:kind==='storefront'?<Storefront variant={variant}/>:
          kind==='hospital'?<Hospital/>:kind==='privatehospital'?<PrivateHospital/>:kind==='freshstop'?<FreshStopMart/>:kind==='grandhotel'?<GrandHotel/>:kind==='broadcastcenter'?<BroadcastCenter/>:kind==='itcampus'?<ITCompanyHQ/>:kind==='ecofactory'?<group scale={[1,1,0.865]}><EcoFactory/></group>:kind==='schoolcampus'?<SchoolCampus/>:kind==='villagewest'?<VillageWest/>:kind==='villageeast'?<VillageEast/>:kind==='willowbrookpark'?<WillowbrookPark/>:kind==='firestation'?<FireStation/>:kind==='police'?<PoliceStation/>:
          kind==='watertower'?<WaterTower/>:kind==='solar'?<SolarFarm/>:kind==='sports'?<SportsComplex/>:
          kind==='skyscraper'?<Skyscraper variant={variant}/>:kind==='highrise'?<Highrise variant={variant}/>:
          kind==='monument'?<Monument/>:kind==='billboard'?<Billboard variant={variant}/>:kind==='megabillboard'?<MegaBillboard/>:kind==='stadium'?<Stadium/>:kind==='researchlab'?<ResearchLab/>:
          kind==='steelFrame'||kind==='foundation'?<WorkshopSite kind={kind}/>:
          kind==='meridianWing'?<MeridianWing/>:kind==='meridianBridge'?<MeridianBridge/>:
          kind==='planetarium'?<HorizonPlanetarium/>:kind==='restaurant'?<Aurelia/>:
          kind==='campuslab'?<group scale={[1.16,1.2,1.4]}><ResearchLab/></group>:kind==='uptownmall'?<UptownGalleria/>:kind==='dormitories'?<UniversityDormitories/>:kind==='lowercampus'?<UniversityLowerCampus/>:kind==='universitynorth'?<group scale={[0.96,1,0.98]}><UniversityNorthCampus/></group>:kind==='trainstation'?<group scale={[0.9,1,1]}><TrainStation/></group>:kind==='solarplant'?<SolarPowerPlant/>:kind==='powerstation'?<group scale={[1.125,1,1.02]}><ElectricalPowerStation/></group>:kind==='uptownhotel'?<UptownHotel variant={variant}/>:kind==='waterworks'?<group scale={[1,1,1.27]}><CityWaterworks/></group>:kind==='fastfoodplaza'?<group scale={[variant>=2?0.94:1.05,1,1.04]}><FastFoodPlaza variant={variant}/></group>:kind==='culturalcenter'?<CulturalCenter/>:kind==='sportscomplex'?<AthleticComplex/>:kind==='waterfrontpavilion'?<WaterfrontPavilion variant={variant}/>:
          kind==='factory'?<Factory/>:kind==='powerplant'?<PowerPlant/>:kind==='windturbine'?<WindTurbine/>:kind==='waterplant'?<WaterPlant/>:
          kind==='tower'||kind==='mixed'||kind==='urban'?<CityBuilding kind={kind} variant={variant}/>:
          <Midrise variant={variant} kind={kind==='retail'?'shops':kind}/>}
        {kind==='cottage'&&<Block x={w*0.26} y={-0.006} z={d*0.29} w={0.73} h={0.03} d={d*0.45} c={paving} shadow={false}/>}
      </group>;
    })}
    <ScholarsPark/>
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
    {coast.shoreline.slice(1).flatMap((b,i)=>{
      const a=coast.shoreline[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.35);
      const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.hypot(b[0]-a[0],b[1]-a[1])/count;
      return Array.from({length:count},(_,j)=>{
        const x=a[0]+(b[0]-a[0])*j/count, z=a[1]+(b[1]-a[1])*j/count-0.21;
        if((x>=-29.5&&x<=29.5)||(x>=42.5&&x<=50.5)||x>120)return null;
        return <group key={i+':'+j} position={[x,0,z]} rotation={[0,yaw,0]}>
          <Block y={0.42} w={0.092} d={0.087} h={0.64} c={slate}/>
          <Block x={w/2} y={0.69} w={w} d={0.052} h={0.044} c={slate}/>
        </group>;
      });
    })}
    {[-108,-94,-80,-63,-46,-40,-32,31,39,53,64,76,90,105,116].map((x,i)=><group key={x}>
      <Planter x={x} z={shorelineZ(x)-1.03} w={1.48}/>
      {i%2===0&&<Seating x={x+1.35} z={shorelineZ(x)-1.14} angle={Math.PI}/>}
    </group>)}
    {Array.from({length:74},(_,i)=>{
      const x=Math.sin(i*78.25)*75, z=shorelineZ(x)+1+(i%15)*1.81;
      if(x>=-30&&x<=30&&z<62)return null;
      return <Block key={i} x={x} z={z} y={-0.611} w={0.72+(i%5)*0.42} d={0.054} h={0.012} c="#679aa4" shadow={false}/>;
    })}
  </>;
}
