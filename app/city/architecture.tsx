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
  return <>
    <Block y={0.2} w={5.6} h={0.35} d={4.4} c={stone}/>
    <Block y={1.88} w={5.15} h={3.2} d={3.9} c="#e9c9a0"/>
    <Block y={1.95} w={5.24} h={0.12} d={4} c={trim}/>
    <Gable y={3.49} w={5.6} d={4.28} h={1.5} c="#67504d" ends={cream}/>
    <Block x={-1.62} y={4.05} z={-0.8} w={0.48} h={1.24} d={0.5} c="#9f6759"/>
    <Block x={-1.62} y={4.7} z={-0.8} w={0.62} h={0.13} d={0.64} c="#684c45"/>
    <Window x={0} y={3.94} z={2.08} w={0.48} h={0.56}/>
    {[-1.65,1.65].flatMap(x=>[1.12,2.68].map(y=><Window key={x+':'+y} x={x} y={y} z={1.96}/>))}
    {[-2.58,2.58].map(x=><SideWindows key={x} x={x} h={2} d={3.2}/>)}
    <Door z={2} c="#557d72"/>
    <Block y={0.24} z={2.7} w={2.7} h={0.36} d={1.5} c={cream}/>
    <Gable y={1.94} z={2.6} w={2.7} d={1.63} h={0.49} c="#745754" ends={cream}/>
    {[-1.12,1.12].map(x=><Block key={x} x={x} z={3.16} y={1.1} w={0.17} h={1.7} d={0.17} c={trim}/>)}
    <Steps z={4.04} w={1.75}/>
    {[-1,1].map(side=><group key={side}><Block x={side*3.7} z={3.82} y={0.17} w={2.1} h={0.26} d={1} c="#b58264"/>
    {indices(6).map(i=><Round key={i} x={side*(2.85+i*0.33)} z={3.82} y={0.42} r={0.21} h={0.28} c={i%2?'#8eaf56':'#dea46d'}/>)}</group>)}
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
      <Block y={5.52} z={0.43} w={1.68} h={2.5} d={1.68} c={wall}/>
      <Block y={6.65} z={0.43} w={1.91} h={0.19} d={1.9} c={trim}/>
      <Round y={7.22} z={0.43} r={0.24} r2={1.04} h={1.06} c="#a75c4d" s={4}/>
      <Round y={7.8} z={0.43} r={0.115} h={0.21} c="#dfac58"/>
      {[0,Math.PI/2,-Math.PI/2,Math.PI].map(a=><group key={a} position={[0,6.06,0.43]} rotation={[0,a,0]}>
        <Round z={0.865} r={0.47} h={0.12} c="#5b554d" rx={Math.PI/2}/>
        <Round z={0.94} r={0.38} h={0.08} c={trim} rx={Math.PI/2}/>
        <Block z={0.998} y={0.08} w={0.043} h={0.23} d={0.04} c={dark}/>
        <Block z={1} x={0.09} w={0.21} h={0.044} d={0.04} c={dark} rz={-0.3}/>
      </group>)}
      {[-1,1].map(side=><group key={side} position={[side*3.35,0,3.57]}>
        <Round y={1.32} r={0.04} h={2.55} c={dark}/><Block x={0.34} y={2.25} w={0.69} h={0.44} d={0.06} c={side<0?'#527e91':'#bc6755'}/>
      </group>)}
    </>}
    {museum&&<>
      <Round y={4.59} z={-0.16} r={1.16} h={0.48} c="#c5b99f" s={16}/>
      <mesh position={[0,4.83,-0.16]} scale={[1,0.69,1]} material={material('#6d8f8a')} castShadow>
        <sphereGeometry args={[1.13,18,10,0,Math.PI*2,0,Math.PI/2]}/>
      </mesh>
      <Round y={5.64} z={-0.16} r={0.12} r2={0.18} h={0.24} c="#baa17d" s={8}/>
    </>}
    {museum&&[-1,1].map(side=><group key={side} position={[side*3.55,0,-0.52]}>
      <Block y={1.36} w={2.12} h={2.21} d={3.1} c="#b6a79b"/>
      <Block y={2.55} w={2.28} h={0.16} d={3.25} c={white}/>
      <Block y={2.67} w={1.15} h={0.14} d={1.85} c="#7d9c9c"/>
      {[0,1,2].map(i=><Block key={i} y={2.755} z={(i-1)*0.58} w={1.19} h={0.04} d={0.055} c={trim}/>)}
      <Window x={side*0.2} y={1.42} z={1.58} w={0.79} h={1.12}/>
      <Block x={-side*0.56} y={0.26} z={3.84} w={0.7} h={0.48} d={0.63} c={white}/>
      <Round x={-side*0.56} y={0.63} z={3.84} r={0.14} r2={0.21} h={0.31} c="#719189" s={7}/>
      <Round x={-side*0.56} y={0.87} z={3.84} r={0.14} h={0.2} c="#719189" s={7}/>
    </group>)}
    {university&&[-1,1].map(side=><group key={side} position={[side*2.99,0,-0.47]}>
      <Block y={5.3} w={1.25} h={0.62} d={1.07} c={wall}/>
      <Window x={0} z={0.58} y={5.39} w={0.48} h={0.38} c="#f7cf88"/>
      <Round y={5.94} r={0.14} r2={0.93} h={0.66} s={4} c={roof}/>
    </group>)}
    {university&&<><Round y={4.14} z={3.97} r={0.26} h={0.09} c="#b68746" rx={Math.PI/2}/><Round y={4.14} z={4.03} r={0.17} h={0.06} c={cream} rx={Math.PI/2}/></>}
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

function Tech({kind}:{kind:'innovation'|'lab'|'office'}) {
  return <>
    <Block y={0.17} w={kind==='office'?6.05:9.3} h={0.29} d={6.7} c="#a3a39a"/>
    {kind==='office'?<>
      <Curtain w={5.9} d={4.9} h={1.63} tint="#668f8c" floors={1}/>
      <Curtain x={0.13} z={-0.35} w={4.8} d={4.05} h={4.48} base={2} tint="#3f687c" frame="#d0c8b7" floors={4}/>
      <Curtain x={0.61} z={-0.56} w={3.7} d={3.48} h={1.94} base={6.48} tint="#3f687c" frame="#d0c8b7" floors={2}/>
      <Block x={-1.79} y={6.56} z={-0.29} w={0.81} h={0.14} d={3.02} c="#79956e"/>
      <Block x={-1.95} y={4.24} z={1.67} w={0.44} h={4.48} d={0.36} c={white}/>
      <Block y={8.72} z={-0.45} w={2.15} h={0.53} d={1.5} c="#9ca6a3"/>
      <Rooftop x={0.48} y={9} z={-0.38}/>
      <Door z={2.48} w={1.4} c={glass}/>
      <Block y={1.85} z={2.96} w={3.4} h={0.17} d={1.2} c={white}/>
    </>:kind==='innovation'?<>
      <Curtain x={-1.6} z={-0.71} w={5.15} d={4.8} h={5.78} tint="#286d81" frame="#dce7df" floors={4}/>
      <Curtain x={2.32} z={0.65} w={3.5} d={4.4} h={3.58} tint="#347986" frame="#cbd9cf" floors={3}/>
      <Curtain x={-2.1} z={1.95} w={2.92} d={2.65} h={2.62} tint="#498599" floors={2}/>
      <Block x={-0.53} y={4.5} z={1.86} w={2.62} h={1.4} d={0.25} c="#204452"/>
      <group position={[-0.53,4.5,2.02]}>
        {[-1,1].map(s=><group key={s}><Block x={s*0.62} y={0.19} w={0.55} h={0.105} d={0.08} c="#8de9d8" rz={s*0.66}/><Block x={s*0.62} y={-0.15} w={0.55} h={0.105} d={0.08} c="#8de9d8" rz={-s*0.66}/></group>)}
        <Block w={0.098} h={0.86} d={0.07} c="#8de9d8" rz={-0.27}/>
      </group>
      <Block x={-2.12} z={-0.85} y={6.28} w={2.7} h={0.11} d={2.05} c="#6e935f"/>
      <Block x={2.33} z={0.64} y={4.08} w={2.95} h={0.15} d={3.75} c="#769371"/>
      {[-1,1].map(side=><group key={side} position={[2.33+side*1.03,0,0.53]}>
        <Block y={4.23} w={0.47} h={0.16} d={2.21} c="#abae95"/>
        {[-0.7,0,0.7].map(z=><Round key={z} z={z} y={4.46} r={0.2} r2={0.23} h={0.38} c="#88a071" s={7}/>)}
      </group>)}
      <Rooftop x={-0.24} y={6.28} z={-1.86}/>
      <Door x={-1.95} z={3.28} c="#3a777d"/>
    </>:<>
      <Curtain x={-2.44} z={0.32} w={3.75} d={4.86} h={3.55} tint="#407b85" frame="#bcc8c3" floors={2}/>
      <Curtain x={1.43} z={-0.99} w={5.12} d={3.93} h={4.23} tint="#526977" floors={2}/>
      <Block x={0.18} y={2.58} z={1.05} w={2.19} h={4.58} d={2.82} c={white}/>
      <Block x={0.18} y={2.74} z={2.52} w={1.63} h={3.92} d={0.13} c="#479ba1"/>
      <Block x={0.18} y={2.73} z={2.63} w={0.13} h={3.97} d={0.12} c="#9ae3cd"/>
      <Block x={0.18} y={4.98} z={1.05} w={2.49} h={0.23} d={3} c="#9eacaa"/>
      <Rooftop x={-2.32} y={4.04} z={0.22}/>
      <Round x={2.24} z={-1.1} y={4.98} r={0.61} r2={0.74} h={0.62} c={dark}/>
      <mesh position={[2.24,5.65,-1.1]} rotation={[-0.52,0,-0.72]} material={material('#d1ded8')} castShadow><sphereGeometry args={[0.99,16,9,0,Math.PI*2,0,Math.PI/2]} /></mesh>
      <Round x={2.24} z={-1.1} y={6.75} r={0.055} h={0.71} c={dark}/>
      <Door x={0.16} z={2.53} c="#3d7782"/>
    </>}
    <Steps z={4.32} w={3.2}/>
  </>;
}

function Library() {
  return <>
    <Block y={0.24} w={7.1} h={0.44} d={4.9} c={stone}/>
    <Block y={1.82} w={6.7} h={2.85} d={4.4} c="#b97c5b"/>
    <Block y={3.33} w={7} h={0.16} d={4.68} c={trim}/>
    <group rotation={[0,Math.PI/2,0]}><Gable y={3.42} w={4.66} d={6.96} h={1.31} c="#6b534c" ends="#bd855f"/></group>
    <Block y={2.3} z={1.98} w={3.15} h={3.42} d={1.63} c="#cf9770"/>
    <Gable y={4.04} z={2.05} w={3.37} d={1.92} h={0.82} c="#56686a" ends={trim}/>
    <Window x={0} z={2.86} y={3.08} w={2.25} h={1.37}/>
    <Door z={2.92} y={1.2} w={1.76} c="#764a36"/>
    {[-2.54,2.54].map(x=><Window key={x} x={x} z={2.24} y={1.87} w={1.03} h={1.94}/>)}
    {[-3.36,3.36].map(x=><SideWindows key={x} x={x} h={2} d={4}/>)}
    <Steps z={4.02} w={3.27}/>
  </>;
}

function Workshop() {
  return <>
    <Block y={0.19} w={8.48} h={0.32} d={5.37} c={stone}/>
    <Block x={-0.98} y={1.72} w={6.1} h={2.93} d={4.94} c="#97918a"/>
    <Gable x={-0.98} y={3.22} w={6.39} d={5.27} h={1.52} c="#496372" ends="#a39b8c"/>
    <Block x={2.78} y={1.39} z={0.02} w={2.6} h={2.44} d={4.93} c="#b1a18c"/>
    <Block x={2.75} y={2.72} w={2.82} h={0.28} d={5.2} c="#516b78"/>
    {[-1.65,-0.03,1.59].map(z=><group key={z} position={[2.78,0,z]}>
      <Block y={3.13} w={2.07} h={0.4} d={0.86} c={glass}/>
      <Block y={3.32} w={2.17} h={0.12} d={1.03} c="#789095" rx={0.27}/>
    </group>)}
    {[-2.37,0.32].map(x=><group key={x} position={[x,0,2.51]}>
      <Block y={1.32} w={2.28} h={2.05} d={0.19} c={dark}/>
      {indices(7).map(i=><Block key={i} y={0.47+i*0.25} z={0.12} w={2.02} h={0.19} d={0.07} c={i===5?'#476b75':'#727c79'}/>)}
      <Block y={2.56} z={0.16} w={1.2} h={0.12} d={0.12} c="#f3c072"/>
    </group>)}
    <Door x={3} z={2.51} c="#527985"/>
    <Rooftop x={2.78} y={2.9} z={2.21}/>
    <Round x={-0.98} z={2.71} y={3.63} r={0.37} h={0.09} c="#d69e4f" rx={Math.PI/2} s={8}/>
    <Round x={-0.98} z={2.77} y={3.63} r={0.16} h={0.09} c="#59646b" rx={Math.PI/2} s={8}/>
  </>;
}

function Post() {
  return <>
    <Block y={0.2} w={5.88} h={0.33} d={4.55} c={stone}/>
    <Block y={1.44} w={5.5} h={2.16} d={4.15} c="#efd3a1"/>
    <Gable y={2.58} w={5.9} d={4.48} h={1.65} c="#a95a4f" ends="#e8b482"/>
    <Door z={2.12} c="#af5b4b"/>
    {[-1.6,1.6].map(x=><Window key={x} x={x} y={1.3} z={2.11} w={0.72}/>)}
    {indices(11).map(i=><Block key={i} x={(i-5)*0.223} y={2.08} z={2.51} w={0.226} h={0.13} d={0.96} c={i%2?'#f8dcb5':'#b35648'} rx={0.22}/>)}
    <Block y={3.02} z={2.23} w={1.17} h={0.56} d={0.12} c="#b35648"/>
    <Block y={3.02} z={2.31} w={0.79} h={0.35} d={0.05} c={trim}/>
    {[-1,1].map(s=><Block key={s} x={s*0.18} y={3.05} z={2.35} w={0.42} h={0.044} d={0.031} c="#ad5647" rz={s*0.47}/>)}
    <Steps z={3.47} w={2.62}/>
    <Block x={3.58} y={0.65} z={2.36} w={0.56} h={0.95} d={0.57} c="#557f8e"/>
    <Block x={3.58} y={0.88} z={2.66} w={0.33} h={0.07} d={0.045} c={dark}/>
  </>;
}

export function Building({id}:{id:PlaceId}) {
  switch(id) {
    case 'house': return <House/>;
    case 'hall': case 'university': case 'museum': return <Civic kind={id}/>;
    case 'innovation': case 'lab': case 'office': return <Tech kind={id}/>;
    case 'library': return <Library/>;
    case 'workshop': return <Workshop/>;
    case 'post': return <Post/>;
    default: return null;
  }
}
