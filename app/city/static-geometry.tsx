import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { BufferGeometry, Group, Material, Matrix4, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Batch neighboring stationary details by material and shadow settings. */
export function StaticGeometry({children}:{children:ReactNode}) {
  const source=useRef<Group>(null);
  const output=useRef<Group>(null);

  useLayoutEffect(()=>{
    const input=source.current, batch=output.current;
    if(!input||!batch)return;
    input.updateWorldMatrix(true,true);
    const inverse=input.matrixWorld.clone().invert();
    const local=new Matrix4();
    const buckets=new Map<string,{meshes:Mesh[];material:Material;castShadow:boolean;receiveShadow:boolean}>();
    input.traverse(object=>{
      if(!(object instanceof Mesh)||Array.isArray(object.material))return;
      const {material,castShadow,receiveShadow}=object;
      const key=material.id+':'+castShadow+':'+receiveShadow;
      if(!buckets.has(key))buckets.set(key,{meshes:[],material,castShadow,receiveShadow});
      buckets.get(key)!.meshes.push(object);
    });
    const replaced:Mesh[]=[];
    for(const {meshes,material,castShadow,receiveShadow} of buckets.values()){
      if(meshes.length<2)continue;
      const parts:BufferGeometry[]=meshes.map(mesh=>(mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone())
        .applyMatrix4(local.multiplyMatrices(inverse,mesh.matrixWorld)));
      const geometry=mergeGeometries(parts);
      parts.forEach(part=>part.dispose());
      if(!geometry)continue;
      const mesh=new Mesh(geometry,material);
      mesh.castShadow=castShadow;mesh.receiveShadow=receiveShadow;
      mesh.matrixAutoUpdate=false;mesh.updateMatrix();
      batch.add(mesh);
      meshes.forEach(original=>{
        original.layers.disable(0);
        original.visible=false;
        original.matrixAutoUpdate=false;
        replaced.push(original);
      });
    }
    return ()=>{
      replaced.forEach(mesh=>{
        mesh.layers.enable(0);
        mesh.visible=true;
        mesh.matrixAutoUpdate=true;
      });
      for(const child of [...batch.children]){
        (child as Mesh).geometry.dispose();
        batch.remove(child);
      }
    };
  },[]);

  return <><group ref={source}>{children}</group><group ref={output}/></>;
}
