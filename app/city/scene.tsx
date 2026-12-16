'use client';

import { Component, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr, OrbitControls, OrthographicCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { AdditiveBlending, MOUSE, TOUCH, OrthographicCamera as Ortho, Vector3, type Group, type Mesh } from 'three';
import { Building, material } from './architecture';
import { districts, places, type Place } from './content';
import { Environment, Park } from './environment';
import { placeIcons } from './icons';
import { CameraBoundary } from './camera-bounds';
import type { Point } from './master-plan';
import { StaticGeometry } from './static-geometry';

export type CameraCommand = { kind:'in'|'out'|'reset'|'rotate'; sequence:number };
type SceneProps = {
  night:boolean; motion:boolean; labels:boolean; selected:Place|null;
  command:CameraCommand; onSelect:(place:Place)=>void; onUnavailable:()=>void; onView:(corners:readonly Point[])=>void;
};

const defaultOffset = new Vector3(0,108,84);
const overviewTarget = new Vector3(0,0,-16);
const initialPosition = defaultOffset.clone().add(overviewTarget);
const minZoom=0.82, initialZoom=0.86, maxZoom=3.65;
const overviewSpan=(width:number,height:number)=>Math.max(107,Math.min(132,174*height/Math.max(1,width)));

function Camera({selected,command,motion,onView}:Pick<SceneProps,'selected'|'command'|'motion'|'onView'>) {
  const controls=useRef<OrbitControlsImpl>(null);
  const camera=useThree(s=>s.camera) as Ortho;
  const size=useThree(s=>s.size);
  const span=overviewSpan(size.width,size.height);
  const boundary=useRef(new CameraBoundary());
  const canvas=useThree(s=>s.gl.domElement);
  const saved=useRef<{target:Vector3;offset:Vector3;zoom:number}|null>(null);
  const destination=useRef<{target:Vector3;offset:Vector3;zoom:number}|null>(null);

  useEffect(()=>{
    const orbit=controls.current;
    if(!orbit||!camera.isOrthographicCamera) return;
    if(selected){
      if(!saved.current)saved.current={target:orbit.target.clone(),offset:camera.position.clone().sub(orbit.target),zoom:camera.zoom};
      const target=new Vector3(selected.x,0,selected.z);
      const zoom=size.width>=800?2.48:Math.min(3.15,Math.max(2.28,span/72));
      if(size.width>=800){
        const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0);
        target.addScaledVector(right,Math.min(8,span*size.width/size.height*0.085));
      }else{
        const forward=new Vector3();
        camera.getWorldDirection(forward);
        forward.y=0;
        if(forward.lengthSq()>0.0001)forward.normalize();
        const portrait=size.width<=640&&size.height>size.width;
        target.addScaledVector(forward,-span*(portrait?0.22:0.14)/zoom);
      }
      destination.current={target,offset:saved.current.offset.clone(),zoom};
    }else if(saved.current){
      destination.current=saved.current;
      saved.current=null;
    }
  },[selected,camera,size.width,size.height,span]);

  useEffect(()=>{
    const orbit=controls.current;
    if(!orbit||!camera.isOrthographicCamera||!command.sequence) return;
    const offset=camera.position.clone().sub(orbit.target);
    const target=orbit.target.clone();
    if(command.kind==='reset'){
      destination.current={target:overviewTarget.clone(),offset:defaultOffset.clone(),zoom:initialZoom};
    }else if(command.kind==='rotate'){
      destination.current={target,offset:offset.applyAxisAngle(new Vector3(0,1,0),Math.PI/4),zoom:camera.zoom};
    }else{
      const zoom=Math.min(maxZoom,Math.max(boundary.current.minimumZoom,(destination.current?.zoom??camera.zoom)*(command.kind==='in'?1.25:0.8)));
      destination.current={target,offset,zoom};
    }
  },[command,camera]);

  useEffect(()=>{
    const orbit=controls.current;
    if(!orbit||!camera.isOrthographicCamera)return;
    const shift=new Vector3();
    const keydown=(event:KeyboardEvent)=>{
      const key=event.key;
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))return;
      event.preventDefault();
      destination.current=null;
      if(key==='ArrowLeft'||key==='ArrowRight'){
        shift.setFromMatrixColumn(camera.matrixWorld,0);
      }else{
        camera.getWorldDirection(shift);
      }
      shift.y=0;
      shift.normalize().multiplyScalar((key==='ArrowLeft'||key==='ArrowDown'?-1:1)*3.5/camera.zoom);
      camera.position.add(shift);
      orbit.target.add(shift);
      boundary.current.apply(camera,orbit.target);
    };
    canvas.addEventListener('keydown',keydown);
    return ()=>canvas.removeEventListener('keydown',keydown);
  },[canvas,camera]);

  useFrame((_,dt)=>{
    const orbit=controls.current;
    if(!orbit||!camera.isOrthographicCamera||size.width<1||size.height<1)return;
    if(destination.current){
      const {target,offset,zoom}=destination.current;
      const position=target.clone().add(offset);
      const t=motion?1-Math.exp(-dt*7):1;
      const allowedZoom=Math.max(zoom,boundary.current.minimumZoom);
      orbit.target.lerp(target,t);
      camera.position.lerp(position,t);
      camera.zoom+=(allowedZoom-camera.zoom)*t;
      camera.updateProjectionMatrix();
      camera.lookAt(orbit.target);
      if(t===1||camera.position.distanceToSquared(position)<0.0025&&Math.abs(camera.zoom-allowedZoom)<0.003||
        Math.abs(camera.zoom-allowedZoom)<0.003&&camera.position.distanceToSquared(position)<dt*0.03)destination.current=null;
    }
    const requestedX=orbit.target.x,requestedZ=orbit.target.z;
    const footprint=boundary.current.apply(camera,orbit.target);
    if(destination.current){
      // Once a fitted transition reaches the boundary, finish at the restricted target.
      const desired=destination.current.target;
      const deltaX=orbit.target.x-requestedX,deltaZ=orbit.target.z-requestedZ;
      if(deltaX*(desired.x-orbit.target.x)<0)desired.x=orbit.target.x;
      if(deltaZ*(desired.z-orbit.target.z)<0)desired.z=orbit.target.z;
    }
    orbit.minZoom=boundary.current.minimumZoom;
    onView(footprint);
  },-0.5);

  return <OrbitControls ref={controls} makeDefault regress target={overviewTarget}
    minZoom={minZoom} maxZoom={maxZoom} minPolarAngle={0.35} maxPolarAngle={1.05}
    screenSpacePanning={false} enableDamping={motion} dampingFactor={0.13} rotateSpeed={0.75} zoomSpeed={0.85}
    onStart={()=>{destination.current=null;}} mouseButtons={{LEFT:MOUSE.PAN,MIDDLE:MOUSE.DOLLY,RIGHT:MOUSE.ROTATE}}
    touches={{ONE:TOUCH.PAN,TWO:TOUCH.DOLLY_ROTATE}} />;
}

function Lighting({night,motion,mobile}:{night:boolean;motion:boolean;mobile:boolean}) {
  const gl=useThree(s=>s.gl);
  const shadowFrame=useRef(0);
  useEffect(()=>{
    const warmWindows=['#edba72','#f7cf88','#cbb882','#e3c688','#f0cf82'].map(color=>{
      const pane=material(color);
      pane.emissive.set(color);
      pane.emissiveIntensity=night?1.25:0.035;
      return pane;
    });
    const mallWindows=['#477783','#467b85','#759ba2','#79a0a4','#63868a'].map(color=>{
      const pane=material(color);
      pane.emissive.set('#f2cf82');
      pane.emissiveIntensity=night?0.85:0.02;
      return pane;
    });
    const glassWindows=['#57777b','#78a1a4','#75999a','#729197','#486e76','#397d8b','#76a0a3','#477883','#23485c','#1f4354'].map(color=>{
      const pane=material(color);
      pane.emissive.set('#9fd4db');
      pane.emissiveIntensity=night?0.55:0.015;
      return pane;
    });
    const goldAccents=['#d9b057','#f0cc75','#e0b152'].map(color=>{
      const accent=material(color);
      accent.emissive.set('#e8b84b');
      accent.emissiveIntensity=night?0.45:0.08;
      return accent;
    });
    const billboardScreens=['#f08882','#8cb5eb'].map(color=>{
      const screen=material(color);
      screen.emissive.set(color);
      screen.emissiveIntensity=night?1.15:0.08;
      return screen;
    });
    const sign=material('#8de9d8');
    sign.emissive.set('#53decb');
    sign.emissiveIntensity=night?1.1:0.065;
    return ()=>{
      warmWindows.forEach(pane=>{pane.emissiveIntensity=0;});
      mallWindows.forEach(pane=>{pane.emissiveIntensity=0;});
      glassWindows.forEach(pane=>{pane.emissiveIntensity=0;});
      goldAccents.forEach(accent=>{accent.emissiveIntensity=0;});
      billboardScreens.forEach(screen=>{screen.emissiveIntensity=0;});
    };
  },[night]);
  useEffect(()=>{
    if(!mobile)return;
    gl.shadowMap.autoUpdate=false;
    gl.shadowMap.needsUpdate=true;
    shadowFrame.current=0;
    return ()=>{gl.shadowMap.autoUpdate=true;};
  },[gl,mobile,night]);
  useFrame(({clock})=>{
    if(mobile){
      shadowFrame.current++;
      if(shadowFrame.current<=3||shadowFrame.current%12===0)gl.shadowMap.needsUpdate=true;
    }
    if(night&&motion){
      const sign=material('#8de9d8');
      sign.emissive.set('#53decb');
      sign.emissiveIntensity=1.1+Math.sin(clock.elapsedTime*1.45)*0.14;
    }
  });
  return <>
    <color attach="background" args={[night?'#172e3b':'#729e99']}/>
    <hemisphereLight args={[night?'#93acce':'#fff4dc',night?'#3d5257':'#879269',night?1.18:1.92]}/>
    <directionalLight position={[-43,67,32]} color={night?'#9ab9ea':'#fff0c8'} intensity={night?1.04:2.5}
      castShadow shadow-mapSize={mobile?[1024,1024]:[2048,2048]} shadow-camera-left={-81} shadow-camera-right={81}
      shadow-camera-top={72} shadow-camera-bottom={-72} shadow-camera-near={1} shadow-camera-far={180}
      shadow-normalBias={0.035} shadow-bias={-0.0002} shadow-radius={mobile?1:2.5}/>
    <directionalLight position={[29,12,-21]} color={night?'#7ca9ca':'#cce7de'} intensity={night?0.72:0.63}/>
  </>;
}

function Model({place,selected,hovered,motion,night,onSelect,onHover}:{
  place:Place;selected:Place|null;hovered:Place|null;motion:boolean;night:boolean;
  onSelect:SceneProps['onSelect'];onHover:(place:Place|null)=>void;
}) {
  const hover=hovered?.id===place.id;
  const active=selected?.id===place.id;
  const focused=hover||active;
  const color=districts[place.district];
  const extra=place.id==='park';
  const [fw,fd]=place.footprint;
  const circular=place.id==='innovation';
  const radius=fw/2;
  const border=active?0.36:hover?0.32:0.2;
  const edgeOpacity=active?0.98:hover?0.92:0.46;
  const lift=useRef<Group>(null);
  const pulse=useRef<Mesh>(null);
  useFrame(({clock},dt)=>{
    const speed=motion?1-Math.exp(-dt*12):1;
    if(lift.current){
      const targetY=focused&&!extra?0.36:0;
      const targetS=focused&&!extra?1.045:1;
      lift.current.position.y+=(targetY-lift.current.position.y)*speed;
      const nextS=lift.current.scale.x+(targetS-lift.current.scale.x)*speed;
      lift.current.scale.set(nextS,nextS,nextS);
    }
    if(pulse.current&&focused){
      const wave=motion?1+Math.sin(clock.elapsedTime*4.5)*0.04:1.02;
      pulse.current.scale.set(wave,wave,1);
    }
  });
  return <group position={[place.x,0.085,place.z]} rotation={[0,place.angle,0]}>
    {/* Stationary invisible hitbox prevents pointer-out flicker while the visual building lifts */}
    <mesh position={[0,(place.height+0.8)/2,0]}
      onPointerOver={e=>{if(e.pointerType==='touch')return;e.stopPropagation();onHover(place);}}
      onPointerOut={e=>{if(e.pointerType==='touch')return;e.stopPropagation();onHover(null);}}
      onClick={e=>{e.stopPropagation();const maxDelta=(e.nativeEvent as {pointerType?:string}).pointerType==='touch'?12:5;if(e.delta<=maxDelta)onSelect(place);}}>
      {circular?<cylinderGeometry args={[radius,radius,place.height+0.8,64]}/>:<boxGeometry args={[fw+0.4,place.height+0.8,fd+0.4]}/>}
      <meshBasicMaterial transparent opacity={0} depthWrite={false}/>
    </mesh>
    {!extra&&<>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.012,0]} raycast={()=>null}>
        {circular?<circleGeometry args={[radius,64]}/>:<planeGeometry args={[fw+0.4,fd+0.4]}/>}
        <meshBasicMaterial color={color} transparent opacity={active?0.34:hover?0.26:0.07} depthWrite={false}/>
      </mesh>
      {/* Expanding additive glow aura on hover / selection */}
      {focused&&<mesh ref={pulse} rotation={[-Math.PI/2,0,0]} position={[0,0.015,0]} raycast={()=>null}>
        {circular?<circleGeometry args={[radius+0.5,64]}/>:<planeGeometry args={[fw+1.4,fd+1.4]}/>}
        <meshBasicMaterial color={color} transparent opacity={active?0.32:0.24} blending={AdditiveBlending} depthWrite={false}/>
      </mesh>}
      {/* Permanent crisp district-colored border frame around clickable portfolio buildings */}
      {circular&&<mesh rotation={[-Math.PI/2,0,0]} position={[0,0.02,0]} raycast={()=>null}>
        <ringGeometry args={[radius-border,radius,64]}/>
        <meshBasicMaterial color={focused?'#ffffff':color} transparent opacity={edgeOpacity} depthWrite={false}/>
      </mesh>}
      {!circular&&[-1,1].map(s=><mesh key={'z'+s} rotation={[-Math.PI/2,0,0]} position={[0,0.02,s*(fd/2+0.2)]} raycast={()=>null}>
        <planeGeometry args={[fw+0.4+border,border]}/>
        <meshBasicMaterial color={focused?'#ffffff':color} transparent opacity={edgeOpacity} depthWrite={false}/>
      </mesh>)}
      {!circular&&[-1,1].map(s=><mesh key={'x'+s} rotation={[-Math.PI/2,0,0]} position={[s*(fw/2+0.2),0.02,0]} raycast={()=>null}>
        <planeGeometry args={[border,fd+0.4]}/>
        <meshBasicMaterial color={focused?'#ffffff':color} transparent opacity={edgeOpacity} depthWrite={false}/>
      </mesh>)}
      {focused&&<pointLight position={[0,place.height+2.2,0]} color={color} intensity={16} distance={14} decay={2}/>}
    </>}
    {extra&&(active||hover)&&<mesh rotation={[-Math.PI/2,0,0]} position={[0,0.012,0]} raycast={()=>null}>
      <planeGeometry args={[fw,fd]}/>
      <meshBasicMaterial color={color} transparent opacity={active?0.31:0.22} depthWrite={false}/>
    </mesh>}
    <group ref={lift}>
      {place.id==='park'?<Park motion={motion} night={night}/>:<StaticGeometry>
        <Building id={place.id}/>
      </StaticGeometry>}
    </group>
  </group>;
}

const mapLabels = [
  {id:'airport',name:'Celeres Int’l Airport',x:63.5,y:5.5,z:-88.6,minZoom:0},
  {id:'stadium',name:'Celeres Stadium',x:-8.0,y:6.5,z:-90.8,minZoom:0},
  {id:'harbor',name:'Harbor & Marina',x:0.0,y:1.8,z:48.5,minZoom:0},
  {id:'lake',name:'Lakeside Commons',x:-47.0,y:0.8,z:-39.5,minZoom:0},
  {id:'bay-bridge',name:'Celeres Bay Bridge',x:46.5,y:8.8,z:72.0,minZoom:0},
  {id:'monument',name:'Celeres Sky Tower',x:18.0,y:8.5,z:-18.7,minZoom:1.4},
  {id:'village',name:'Maple Grove Village',x:-73.75,y:4.6,z:-82.0,minZoom:1.4},
  {id:'willowbrook-park',name:'Willowbrook Park',x:-92.5,y:3.8,z:-50.96,minZoom:1.4},
  {id:'trainstation',name:'Central Rail & Subway',x:-40.75,y:7.6,z:-108.5,minZoom:1.4},
  {id:'solana',name:'Solana District',x:92.5,y:8.5,z:10.375,minZoom:1.4},
  {id:'west-boardwalk',name:'Sunset Boardwalk',x:-72.0,y:3.6,z:36.15,minZoom:1.4},
  {id:'planetarium',name:'Horizon Planetarium',x:-30.65,y:6.9,z:23.65,minZoom:1.4},
];

type PinRefs = RefObject<Map<Place['id'], HTMLButtonElement>>;
type LabelRefs = RefObject<Map<string, HTMLSpanElement>>;

function ProjectPins({pins,mapLabelRefs,labels,selectedId,hoveredId}:{
  pins:PinRefs;mapLabelRefs:LabelRefs;labels:boolean;selectedId?:string;hoveredId?:string;
}) {
  const point=useRef(new Vector3());
  const metrics=useRef(new WeakMap<HTMLElement,{width:number;height:number;titleWidth:number;compact:boolean}>());
  const applied=useRef(new WeakMap<HTMLElement,{visible:boolean;compact:boolean;transform:string}>());
  const lastView=useRef('');
  const lastSize=useRef('');

  useFrame(({camera,size})=>{
    if(!(camera as Ortho).isOrthographicCamera||size.width<1||size.height<1)return;
    const sizeKey=`${size.width}x${size.height}`;
    if(lastSize.current!==sizeKey){
      lastSize.current=sizeKey;
      metrics.current=new WeakMap();
    }
    const p=camera.position, q=camera.quaternion;
    const viewKey=`${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)},${q.x.toFixed(4)},${q.y.toFixed(4)},${q.z.toFixed(4)},${q.w.toFixed(4)},${camera.zoom.toFixed(4)},${sizeKey},${labels?1:0},${selectedId??''},${hoveredId??''},${pins.current.size},${mapLabelRefs.current.size}`;
    if(lastView.current===viewKey)return;
    lastView.current=viewKey;

    const candidates=[];
    for(const item of [...places,...mapLabels]){
      const pin='height' in item;
      const element=pin?pins.current.get(item.id):mapLabelRefs.current.get(item.id);
      if(!element)continue;
      point.current.set(item.x,pin?item.height+0.45:item.y,item.z).project(camera);
      const x=(point.current.x+1)*size.width/2;
      const y=(1-point.current.y)*size.height/2;
      const compact=element.classList.contains('is-compact');
      let cached=metrics.current.get(element);
      if(!cached||cached.compact!==compact){
        const title=element.querySelector<HTMLElement>('.pin-title');
        cached={width:element.offsetWidth,height:element.offsetHeight,titleWidth:title?.offsetWidth||0,compact};
        metrics.current.set(element,cached);
      }
      const {width,height,titleWidth}=cached;
      const baseWidth=pin?(compact?width:height):width;
      const fullWidth=pin?(compact?height+(titleWidth?titleWidth+14:0):width):width;
      const priority=element.classList.contains('is-selected')?3:
        element.classList.contains('is-hovered')?2:pin?1:0;
      candidates.push({element,x,y,pin,priority,baseWidth,height,fullWidth,
        eligible:Math.abs(point.current.z)<=1&&(pin||camera.zoom>=item.minZoom)});
    }

    const occupied:{left:number;right:number;top:number;bottom:number}[]=[];
    for(const entry of candidates.sort((a,b)=>b.priority-a.priority)){
      const {element,x,y,pin,height,fullWidth,baseWidth,eligible}=entry;
      const top=pin?y-height-14:y-height/2;
      const bottom=pin?y+8:y+height/2;
      function reserve(width:number){
        const left=x-width/2,right=x+width/2;
        if(left<4||right>size.width-4||top<4||bottom>size.height-4)return false;
        if(occupied.some(box=>left<box.right+8&&right>box.left-8&&top<box.bottom+8&&bottom>box.top-8))return false;
        occupied.push({left,right,top,bottom});
        return true;
      }
      const full=eligible&&reserve(fullWidth);
      const compact=eligible&&!full&&pin&&baseWidth<fullWidth&&reserve(baseWidth);
      const visible=full||compact;
      const transform=`translate3d(${Math.round(x)}px,${Math.round(top)}px,0) translateX(-50%)`;
      const prev=applied.current.get(element);
      if(!prev||prev.compact!==compact){
        element.classList.toggle('is-compact',compact);
      }
      if(!prev||prev.visible!==visible){
        element.style.visibility=visible?'visible':'hidden';
      }
      if(!prev||prev.transform!==transform){
        element.style.transform=transform;
      }
      applied.current.set(element,{visible,compact,transform});
    }
  });
  return null;
}

function CanvasStatus({onUnavailable}:{onUnavailable:()=>void}) {
  const gl=useThree(s=>s.gl);
  useEffect(()=>{
    const onLoss=(event:Event)=>{event.preventDefault();onUnavailable();};
    gl.domElement.addEventListener('webglcontextlost',onLoss);
    return ()=>gl.domElement.removeEventListener('webglcontextlost',onLoss);
  },[gl,onUnavailable]);
  return null;
}

class SceneBoundary extends Component<{children:ReactNode;onUnavailable:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onUnavailable();}
  render(){return this.state.failed?null:this.props.children;}
}

export default function Scene(props:SceneProps) {
  const [ready,setReady]=useState(false);
  const [mobile]=useState(()=>typeof window!=='undefined'&&(window.matchMedia('(pointer: coarse)').matches||window.innerWidth<=768));
  const [hovered,setHovered]=useState<Place|null>(null);
  const pins=useRef(new Map<Place['id'],HTMLButtonElement>());
  const mapLabelRefs=useRef(new Map<string,HTMLSpanElement>());
  const hoverTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const onHover=useCallback((place:Place|null)=>{
    if(hoverTimer.current){clearTimeout(hoverTimer.current);hoverTimer.current=null;}
    if(place){
      setHovered(place);
    }else{
      hoverTimer.current=setTimeout(()=>setHovered(null),65);
    }
  },[]);
  useEffect(()=>()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);},[]);
  return <SceneBoundary onUnavailable={props.onUnavailable}>
    {!ready&&<div className="map-loading" role="status"><i/> Loading Celeres City</div>}
    <div className={'scene-canvas'+(hovered?' over-building':'')}>
      <Canvas shadows={mobile?'percentage':true} dpr={mobile?[0.75,1.15]:[1,1.5]} performance={{min:0.55}} gl={{antialias:true,alpha:false,powerPreference:'high-performance'}} onCreated={({gl})=>{gl.domElement.tabIndex=0;gl.domElement.setAttribute('aria-label','Interactive city map. Use arrow keys to pan.');setReady(true);}}>
        <CityProjection/>
        <Camera {...props}/>
        <AdaptiveDpr/>
        <Lighting night={props.night} motion={props.motion} mobile={mobile}/>
        <Environment night={props.night} motion={props.motion} mobile={mobile}/>
        {places.map(place=><Model key={place.id} place={place} selected={props.selected} hovered={hovered} motion={props.motion} night={props.night} onSelect={props.onSelect} onHover={onHover}/>)}
        <ProjectPins pins={pins} mapLabelRefs={mapLabelRefs} labels={props.labels} selectedId={props.selected?.id} hoveredId={hovered?.id}/>
        <CanvasStatus onUnavailable={props.onUnavailable}/>
      </Canvas>
    </div>
    {ready&&<div className="map-pins">
      {props.labels&&mapLabels.map(label=><span key={label.id}
        ref={element=>{if(element)mapLabelRefs.current.set(label.id,element);else mapLabelRefs.current.delete(label.id);}}
        className="poi-label">
        {label.name}
      </span>)}
      {places.map(place=>{
        const active=props.selected?.id===place.id;
        const hover=hovered?.id===place.id;
        const extra=place.id==='park';
        if(!active&&!hover&&(!props.labels||extra))return null;
        const Icon=placeIcons[place.id];
        return <button key={place.id} ref={element=>{if(element)pins.current.set(place.id,element);else pins.current.delete(place.id);}}
          type="button" tabIndex={-1} aria-label={place.name+', '+place.section}
          className={'map-pin'+(active?' is-selected':'')+(hover?' is-hovered':'')+(extra&&!active?' is-passive':'')} style={{'--pin-color':districts[place.district]} as CSSProperties}
          onPointerEnter={e=>{if(e.pointerType==='touch')return;onHover(place);}} onPointerMove={e=>{if(e.pointerType==='touch')return;onHover(place);}} onPointerLeave={e=>{if(e.pointerType==='touch')return;onHover(null);}} onClick={()=>props.onSelect(place)}>
          <span className="pin-icon"><Icon size={15} strokeWidth={1.85}/></span>
          <span className="pin-title">{place.name}<small>{place.section}</small></span>
        </button>;
      })}
    </div>}
  </SceneBoundary>;
}

function CityProjection() {
  const size=useThree(state=>state.size);
  const aspect=Math.max(0.02,size.width/Math.max(1,size.height));
  const height=overviewSpan(size.width,size.height);
  return <OrthographicCamera makeDefault manual position={initialPosition} zoom={initialZoom} near={0.1} far={240}
    left={-height*aspect/2} right={height*aspect/2} top={height/2} bottom={-height/2}/>;
}
