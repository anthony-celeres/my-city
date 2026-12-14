import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Vector2 } from 'three';
import { coast, limits, type Point } from './master-plan';

const perimeter=limits.clouds;
const coastProfile:Point[]=[[limits.geometry.west,coast.z],...coast.shoreline,[limits.geometry.east,coast.z]];
const glsl=(value:number)=>value.toFixed(3);
const coastSegments=coastProfile.slice(1).map(([x,z],i)=>{
  const [startX,startZ]=coastProfile[i];
  return `if (x <= ${glsl(x)}) return mix(${glsl(startZ)}, ${glsl(z)}, clamp((x - (${glsl(startX)})) / ${glsl(x-startX)}, 0.0, 1.0));`;
}).join(' ');

// World-space clusters leave deliberate gaps between the landward banks.
const clusters=[
  [-103,-70,13,9,-0.22,0.75],[-82,-65,13,9,0.36,0.87],[-54,-66,15,9,-0.15,0.87],
  [-21,-70,16,10,0.15,0.79],[6,-62,12,8,-0.23,0.86],[37,-69,17,11,0.14,0.90],
  [66,-64,13,8,-0.38,0.76],[95,-67,17,10,0.27,0.89],
  [-87,-44,12,10,-0.53,0.84],[-95,-19,13,10,0.38,0.79],[-83,6,11,13,-0.31,0.90],
  [-94,30,13,10,0.31,0.82],[-85,49,12,9,-0.55,0.65],
  [84,-42,12,10,0.55,0.88],[96,-21,15,11,-0.33,0.84],[84,7,11,12,0.35,0.87],
  [95,30,13,9,-0.28,0.76],[86,48,13,10,0.47,0.75],[102,65,14,9,0.30,0.53],
  // Smaller companion clusters graze the larger banks at varied depths.
  [-67,-71,9,7,0.28,0.62],[-37,-63,10,6,-0.34,0.69],
  [-7,-66,8,7,0.41,0.65],[22,-64,10,7,-0.29,0.68],[51,-63,9,6,0.32,0.64],
  [-90,-31,9,8,-0.38,0.65],[-88,-6,9,8,0.34,0.70],[-91,19,9,7,-0.25,0.65],
  [90,-32,8,8,0.41,0.69],[90,-6,10,7,-0.39,0.63],[90,19,9,8,0.30,0.68],
] as const;
const cloudClusters=clusters.map(([x,z,w,d,angle,density],i)=>
  `cover = max(cover, cluster(p - vec2(${glsl(x)}, ${glsl(z)}), vec2(${glsl(w)}, ${glsl(d)}),
    vec2(${glsl(Math.cos(angle))}, ${glsl(Math.sin(angle))}), ${glsl(i)}, ${glsl(density)}));`
).join(' ');

const vertexShader=`
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader=`
  varying vec3 worldPoint;
  uniform vec3 cloudLight;
  uniform vec3 cloudShade;
  uniform vec2 drift;

  // Coherent variation across the whole bank keeps adjacent lobes connected.
  float hash(vec2 cell) {
    return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 blend = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), blend.x),
      mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), blend.x), blend.y);
  }
  float shoreAt(float x) {
    ${coastSegments}
    return ${glsl(coast.z)};
  }
  float lobe(vec2 p, vec2 center, vec2 size) {
    return 1.0 - length((p - center) / size);
  }
  float cluster(vec2 offset, vec2 size, vec2 axis, float seed, float density) {
    if (abs(offset.x) > 29.0 || abs(offset.y) > 29.0) return 0.0;
    vec2 q = vec2(dot(offset, axis), dot(offset, vec2(-axis.y, axis.x))) / size;
    float flip = mod(seed, 2.0) * 2.0 - 1.0;
    float lift = sin(seed * 2.3) * 0.18;
    float shape = lobe(q, vec2(-0.20 * flip, 0.12 + lift), vec2(0.79, 0.61));
    shape = max(shape, lobe(q, vec2(0.39 * flip, -0.05), vec2(0.61, 0.73)));
    shape = max(shape, lobe(q, vec2(-0.43 * flip, -0.30 + lift), vec2(0.48, 0.61)));
    shape = max(shape, lobe(q, vec2(0.07 * flip, 0.50), vec2(0.51, 0.49)));
    return smoothstep(-0.29, 0.28, shape) * density;
  }

  void main() {
    vec3 forward = vec3(-viewMatrix[0][2], -viewMatrix[1][2], -viewMatrix[2][2]);
    vec2 ground = worldPoint.xz - forward.xz * worldPoint.y / forward.y;
    float edge = max(abs(ground.x) - ${glsl(perimeter.east)}, ${glsl(perimeter.north)} - ground.y);
    if (edge < -11.0) discard;

    vec2 p = ground + drift;
    vec2 warp = vec2(noise(p * 0.16), noise(p * 0.14 + 13.0)) - 0.5;
    p += warp * 1.56;
    float cover = 0.0;
    ${cloudClusters}
    float waterDistance = ground.y - shoreAt(ground.x);
    float overWater = smoothstep(-1.0, 8.0, waterDistance);
    float seaWisps = (1.0 - smoothstep(8.0, 30.0, waterDistance)) * smoothstep(67.0, 82.0, abs(ground.x));
    float opacity = cover * mix(1.0, seaWisps, overWater) * smoothstep(-11.0, -3.5, edge);
    if (opacity < 0.002) discard;

    float body = noise(p * 0.15) * 0.75 + noise(p * 0.32 + 5.0) * 0.25;
    float lit = noise((p - vec2(1.7, 2.1)) * 0.15);
    float relief = clamp(0.58 + (body - lit) * 1.2 + 0.16 * cover, 0.0, 1.0);
    vec3 color = mix(cloudShade, cloudLight, smoothstep(0.04, 0.92, relief));
    gl_FragColor = vec4(color, opacity);
    #include <colorspace_fragment>
  }
`;

export function BoundaryClouds({night,motion}:{night:boolean;motion:boolean}) {
  const uniforms=useMemo(()=>({
    cloudLight:{value:new Color(night?'#9bb7cc':'#fffdf5')},
    cloudShade:{value:new Color(night?'#3e596f':'#becbd0')},
    drift:{value:new Vector2()},
  }),[night]);

  useFrame(({clock})=>{
    uniforms.drift.value.set(motion?Math.sin(clock.elapsedTime*0.12)*1.65:0,
      motion?Math.sin(clock.elapsedTime*0.085)*1.18:0);
  });

  return <mesh position={[0,15,0]} rotation={[-Math.PI/2,0,0]} renderOrder={3} raycast={()=>null}>
    <planeGeometry args={[300,300]}/>
    <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
      transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
}
