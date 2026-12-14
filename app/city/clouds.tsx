import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Color, Group, SRGBColorSpace } from 'three';

import { limits } from './master-plan';

const perimeter=limits.clouds;
const across=Array.from({length:12},(_,i)=>perimeter.west+i*(perimeter.east-perimeter.west)/11);
const north=across.map((x,i)=>({x,z:perimeter.north+Math.sin(i*2.9)*1.55,w:26+i%3*2.5,d:14+i%2*2.6,turn:i*0.19}));
const sides=Array.from({length:9},(_,i)=>perimeter.north+8+i*13.8).flatMap((z,i)=>[-1,1].map(side=>({x:side*(perimeter.east+Math.cos(i*1.65)*1.65),z,w:19+i%2*4,d:23+i%3*3,turn:Math.PI/2+i*.16+side*.21})));
const shore=across.map((x,i)=>({x,z:perimeter.south+Math.sin(i*1.43)*1.35,w:27+i%3*3,d:11+i%2*4,turn:i*0.19}));
const banks=[...north,...sides,...shore];
const veilVertex=`
  varying vec2 mapPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    mapPoint = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const veilFragment=`
  varying vec2 mapPoint;
  uniform vec3 tone;
  uniform float strength;
  void main() {
    vec2 p = mapPoint;
    float edge = max(max(abs(p.x)-${perimeter.east.toFixed(1)}, -p.y-${(-perimeter.north).toFixed(1)}), p.y-${perimeter.south.toFixed(1)});
    edge += 1.3 * sin(p.x * 0.19 + p.y * 0.15);
    float alpha = smoothstep(-4.3, 14.5, edge) * strength;
    gl_FragColor = vec4(tone, alpha);
    #include <colorspace_fragment>
  }
`;

function cloudTexture(seed:number) {
  const canvas=document.createElement('canvas');
  canvas.width=400;canvas.height=280;
  const ctx=canvas.getContext('2d')!;
  const puff=(x:number,y:number,r:number,opacity:number)=>{
    const gradient=ctx.createRadialGradient(x-r*0.12,y-r*0.17,r*0.1,x,y,r);
    gradient.addColorStop(0,`rgba(255,255,248,${opacity})`);
    gradient.addColorStop(0.42,`rgba(246,252,246,${opacity*0.95})`);
    gradient.addColorStop(0.72,`rgba(210,231,228,${opacity*0.46})`);
    gradient.addColorStop(1,'rgba(205,230,228,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  };
  puff(198,140,132,0.61);
  for(let i=0;i<23;i++){
    const t=i*2.39996+seed*2.7;
    const spread=0.22+(i%7)/9;
    const x=200+Math.cos(t)*124*spread;
    const y=140+Math.sin(t)*79*spread;
    puff(x,y,28+(i*13+seed*9)%47,0.21+(i%5)*0.09);
  }
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  return texture;
}

export function BoundaryClouds({night,motion}:{night:boolean;motion:boolean}) {
  const layer=useRef<Group>(null);
  const veil=useMemo(()=>({tone:{value:new Color(night?'#2b465c':'#d7e3d3')},strength:{value:night?0.8:0.83}}),[night]);
  const maps=useMemo(()=>[cloudTexture(1),cloudTexture(4),cloudTexture(7)],[]);
  useEffect(()=>()=>maps.forEach(map=>map.dispose()),[maps]);
  useFrame(({clock})=>{
    if(layer.current&&motion){
      layer.current.position.x=Math.sin(clock.elapsedTime*0.15)*0.58;
      layer.current.position.z=Math.cos(clock.elapsedTime*0.12)*0.47;
    }
  });
  return <>
    <mesh position={[0,7.9,0]} rotation={[-Math.PI/2,0,0]} renderOrder={1} raycast={()=>null}>
      <planeGeometry args={[260,250]}/><shaderMaterial uniforms={veil} vertexShader={veilVertex} fragmentShader={veilFragment} transparent depthWrite={false}/>
    </mesh>
    <group ref={layer}>
    {banks.map(({x,z,w,d,turn},i)=><group key={x+':'+z} position={[x,3+i%3*0.43,z]} rotation={[0,turn,0]}>
      <mesh rotation={[-Math.PI/2,0,0]} renderOrder={2} raycast={()=>null}>
        <planeGeometry args={[w,d]}/><meshBasicMaterial map={maps[i%maps.length]} color={night?'#7b9db2':'#f0f6e9'} opacity={night?0.64:0.84} transparent depthWrite={false} toneMapped={false}/>
      </mesh>
      <mesh position={[1.4,0.65,-1.65]} rotation={[-Math.PI/2,0,0.28]} renderOrder={3} raycast={()=>null}>
        <planeGeometry args={[w*0.8,d*0.79]}/><meshBasicMaterial map={maps[(i+1)%maps.length]} color={night?'#8ca8b9':'#fffcf0'} opacity={night?0.55:0.69} transparent depthWrite={false} toneMapped={false}/>
      </mesh>
    </group>)}
    </group>
  </>;
}
