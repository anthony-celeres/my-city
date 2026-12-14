import { MathUtils, OrthographicCamera, Vector3 } from 'three';
import { limits, type Point } from './master-plan';

const corners=[[-1,-1],[1,-1],[1,1],[-1,1]] as const;
const heightMargin=10;

/** Reusable scratch state for constraining an orthographic view after controls have applied damping. */
export class CameraBoundary {
  private ray=new Vector3();
  private point=new Vector3();
  readonly footprint:[number,number][]=corners.map(()=>[0,0]);
  minimumZoom=0.82;

  private project(camera:OrthographicCamera) {
    camera.updateMatrixWorld();
    camera.getWorldDirection(this.ray);
    corners.forEach(([x,y],i)=>{
      this.point.set(x,y,-1).unproject(camera);
      const distance=-this.point.y/this.ray.y;
      this.point.addScaledVector(this.ray,distance);
      this.footprint[i][0]=this.point.x;
      this.footprint[i][1]=this.point.z;
    });
  }

  apply(camera:OrthographicCamera,target:Vector3) {
    this.project(camera);
    const {west,east,north,south}=limits.view;
    const x=this.footprint.map(p=>p[0]-target.x),z=this.footprint.map(p=>p[1]-target.z);
    const minX=Math.min(...x),maxX=Math.max(...x),minZ=Math.min(...z),maxZ=Math.max(...z);
    // A top-of-building sightline extends this far beyond its ground-level corner.
    const aheadX=this.ray.x/this.ray.y*heightMargin;
    const aheadZ=this.ray.z/this.ray.y*heightMargin;
    const range={west:west-Math.min(aheadX,0)+0.1,east:east-Math.max(aheadX,0)-0.1,
      north:north-Math.min(aheadZ,0)+0.1,south:south-Math.max(aheadZ,0)-0.1};
    this.minimumZoom=Math.max(0.82,camera.zoom*(maxX-minX)/(range.east-range.west),
      camera.zoom*(maxZ-minZ)/(range.south-range.north));
    if(camera.zoom<this.minimumZoom-0.000001){
      camera.zoom=this.minimumZoom;
      camera.updateProjectionMatrix();
      this.project(camera);
    }
    const insetX=this.footprint.map(p=>p[0]-target.x),insetZ=this.footprint.map(p=>p[1]-target.z);
    const left=Math.max(limits.target.west,range.west-Math.min(...insetX));
    const right=Math.min(limits.target.east,range.east-Math.max(...insetX));
    const top=Math.max(limits.target.north,range.north-Math.min(...insetZ));
    const bottom=Math.min(limits.target.south,range.south-Math.max(...insetZ));
    const boundedX=left<=right?MathUtils.clamp(target.x,left,right):(left+right)/2;
    const boundedZ=top<=bottom?MathUtils.clamp(target.z,top,bottom):(top+bottom)/2;
    const shiftX=boundedX-target.x,shiftZ=boundedZ-target.z;
    target.x=boundedX;target.z=boundedZ;
    camera.position.x+=shiftX;camera.position.z+=shiftZ;
    camera.updateMatrixWorld();
    this.footprint.forEach(p=>{p[0]+=shiftX;p[1]+=shiftZ;});
    return this.footprint as readonly Point[];
  }
}
