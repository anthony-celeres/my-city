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
  float roundedUnion(float a, float b) {
    float h = max(9.0 - abs(a - b), 0.0) / 9.0;
    return max(a, b) + h * h * 2.25;
  }
  float boundary(vec2 p) {
    float north = ${glsl(perimeter.north)} - p.y;
    float side = abs(p.x) - ${glsl(perimeter.east)};
    return roundedUnion(north, side);
  }
  float billows(vec2 p) {
    vec2 bend = vec2(noise(p * 0.071), noise(p * 0.064 + 19.0)) - 0.5;
    vec2 warped = p + bend * 8.0;
    return noise(warped * 0.115) * 0.56
      + noise(warped * 0.23 + 12.0) * 0.30
      + noise(warped * 0.49 - 11.0) * 0.14;
  }

  void main() {
    // Assess coverage at the ground point behind the cloud, independent of camera angle.
    vec3 forward = vec3(-viewMatrix[0][2], -viewMatrix[1][2], -viewMatrix[2][2]);
    vec2 ground = worldPoint.xz - forward.xz * worldPoint.y / forward.y;
    float edge = boundary(ground);
    if (edge < -10.0) discard;

    vec2 p = ground + drift;
    float waterDistance = ground.y - shoreAt(ground.x);
    float seaWisps = 1.0 - smoothstep(1.0, 23.0 + 10.0 * noise(p * 0.044), waterDistance);
    float sideOnly = smoothstep(66.0, 82.0, abs(ground.x));
    float oceanWeight = smoothstep(-2.0, 10.0, waterDistance);
    float coastalFade = mix(1.0, seaWisps * sideOnly, oceanWeight);

    float texture = billows(p);
    float broad = noise(p * 0.044 + 7.0);
    float scallop = (texture - 0.5) * 18.0 + (broad - 0.5) * 13.0;
    float puffs = smoothstep(-5.5, 10.0, edge + scallop);
    float body = smoothstep(6.0, 24.0, edge + (broad - 0.5) * 8.0);
    float opacity = mix(puffs * 0.94, 1.0, body) * coastalFade;
    opacity *= smoothstep(-10.0, -5.5, edge);
    if (opacity < 0.002) discard;

    float lit = billows(p + vec2(-2.6, -3.1));
    float relief = clamp(0.46 + (texture - lit) * 1.85 + texture * 0.25, 0.0, 1.0);
    vec3 color = mix(cloudShade, cloudLight, smoothstep(0.1, 0.85, relief));
    gl_FragColor = vec4(color, opacity);
    #include <colorspace_fragment>
  }
`;

export function BoundaryClouds({night,motion}:{night:boolean;motion:boolean}) {
  const uniforms=useMemo(()=>({
    cloudLight:{value:new Color(night?'#9bb7cc':'#fffdf5')},
    cloudShade:{value:new Color(night?'#3e596f':'#adbfcb')},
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
