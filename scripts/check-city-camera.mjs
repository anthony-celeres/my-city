import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { OrthographicCamera, Spherical, Vector3 } from 'three';
import { limits } from '../app/city/master-plan.ts';

registerHooks({
  resolve(specifier,context,nextResolve) {
    if(specifier==='./master-plan'&&context.parentURL?.endsWith('/camera-bounds.ts')){
      return nextResolve('./master-plan.ts',context);
    }
    return nextResolve(specifier,context);
  },
});
const { CameraBoundary }=await import('../app/city/camera-bounds.ts');
const {west,east,north,south}=limits.view;
let cases=0;
for(const aspect of [0.42,0.59,1,1.77,2.44,3.2])
  for(const azimuth of [-0.24,0.12,0.32,0.69])
    for(const polar of [0.56,0.73,0.9])
      for(const zoom of [0.51,0.82,1,1.67,2.48,3.65])
        for(const [x,z] of [[0,0],[300,300],[-300,-300],[-300,300],[300,-300]]){
          const height=Math.max(107,Math.min(132,174/aspect)),width=height*aspect;
          const camera=new OrthographicCamera(-width/2,width/2,height/2,-height/2,0.1,240);
          const target=new Vector3(x,0,z);
          camera.position.setFromSpherical(new Spherical(130,polar,azimuth)).add(target);
          camera.lookAt(target);camera.zoom=zoom;camera.updateProjectionMatrix();
          const boundary=new CameraBoundary();
          const points=boundary.apply(camera,target);
          assert(camera.zoom>=boundary.minimumZoom-0.00001);
          assert(target.x>=limits.target.west-0.01&&target.x<=limits.target.east+0.01);
          assert(target.z>=limits.target.north-0.01&&target.z<=limits.target.south+0.01);
          const direction=camera.getWorldDirection(new Vector3());
          for(const [px,pz] of points)for(const y of [0,10]){
            const a=px+direction.x/direction.y*y,b=pz+direction.z/direction.y*y;
            assert(a>=west-0.004&&a<=east+0.004&&b>=north-0.004&&b<=south+0.004,
              `Camera left viewing area at ${a}, ${b} (aspect ${aspect}, azimuth ${azimuth}, polar ${polar}, height ${y})`);
          }
          const previous=target.clone();
          boundary.apply(camera,target);
          assert(previous.distanceTo(target)<0.001,'Clamped camera did not settle');
          cases++;
        }
console.log(`Passed ${cases} camera fits across viewport ratios, zoom levels, angles, and attempted out-of-bounds targets.`);
