'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject, type TouchEvent } from 'react';
import { ArrowUpRight, ChevronRight, Compass, Crosshair, Eye, EyeOff, Grid2X2, Info, Map, Minus, Moon, Mouse, Plus, RotateCw, Sun, X } from 'lucide-react';
import { districts, places, type Place } from './city/content';
import { placeIcons } from './city/icons';
import type { CameraCommand } from './city/scene';
import { Contact } from './contact';
import { airport, coast, harbor, lakeOutline, limits, mall, parcels, roads, roadWidths, sampleRoad, support, supportSizes, type Point } from './city/master-plan';

const Scene=dynamic(()=>import('./city/scene'),{ssr:false,loading:()=> <div className="map-loading" role="status"><i/> Loading Celeres City</div>});

const mapPoint=([x,z]:Point)=>[x.toFixed(2),z.toFixed(2)];
const mapLine=(points:readonly Point[])=>points.map(p=>mapPoint(p).join(',')).join(' ');
const mapRoads=roads.map(road=>({road,line:mapLine(sampleRoad(road))}));
const mapExtent=limits.city;
const mapWidth=mapExtent.east-mapExtent.west,mapHeight=mapExtent.south-mapExtent.north;
const mapLand:Point[]=[[mapExtent.west,mapExtent.north],[mapExtent.east,mapExtent.north],...coast.shoreline.slice().reverse()];
const mapBuilding=(at:Point,size:Point)=>({x:at[0]-size[0]/2,y:at[1]-size[1]/2,width:size[0],height:size[1]});

function MiniMap({onSelect,selected,viewport,onClose}:{onSelect:(place:Place)=>void;selected:Place|null;viewport:RefObject<SVGPolygonElement|null>;onClose?:()=>void}) {
  return <div className="minimap">
    <div className="map-caption"><span><Compass size={13}/> CITY MAP</span><span>N ↑</span>{onClose&&<button type="button" className="drawer-close" aria-label="Close city map" onClick={onClose}><X size={15}/></button>}</div>
    <svg viewBox={`${mapExtent.west} ${mapExtent.north} ${mapWidth} ${mapHeight}`} role="group" aria-label="District map">
      <rect x={mapExtent.west} y={mapExtent.north} width={mapWidth} height={mapHeight} rx="5" fill="#345e65"/>
      <polygon points={mapLine(mapLand)} fill="#546f5e"/>
      {parcels.map(parcel=><polygon key={parcel.name} points={mapLine(parcel.outline)} fill={parcel.type==='park'?'#718c63':'#687c66'}/>)}
      <polygon points={mapLine(lakeOutline)} fill="#73a5ad" stroke="#94bfb6" strokeWidth=".75"><title>Inland lake</title></polygon>
      <rect x={airport.grounds.west} y={airport.grounds.north} width={airport.grounds.east-airport.grounds.west} height={airport.grounds.south-airport.grounds.north} fill="#82906f"/>
      {[airport.runway,airport.runway2].map((r,i)=><rect key={i} x={r.at[0]-r.size[0]/2} y={r.at[1]-r.size[1]/2}
        width={r.size[0]} height={r.size[1]} fill="#354e51"><title>International airport runway</title></rect>)}
      {airport.taxiway.map((p,i)=><polyline key={i} points={mapLine(p)} stroke="#607269" strokeWidth="1.05" fill="none"/>)}
      {mapRoads.map(({road,line})=><polyline key={road.from+road.to} points={line} stroke="#b1aa8f" strokeWidth={roadWidths[road.kind].surface*0.46} fill="none"/>)}
      {support.map(site=><rect key={site.at.join(',')} {...mapBuilding(site.at,supportSizes[site.kind])}
        transform={site.angle?`rotate(${-site.angle*180/Math.PI} ${site.at[0]} ${site.at[1]})`:undefined} fill="#a7a38d" opacity={0.64}/>)}
      <rect {...mapBuilding(mall.parking.at,mall.parking.size)} fill="#7d8679"/>
      <rect {...mapBuilding(mall.building.at,mall.building.size)} fill="#c9b69a"><title>Shopping mall</title></rect>
      <rect {...mapBuilding(airport.terminal.at,airport.terminal.size)} fill="#aab4a6"><title>Passenger terminal</title></rect>
      <polygon points={mapLine(harbor.westArm)} fill="#9b9b83"/>
      <polygon points={mapLine(harbor.eastArm)} fill="#9b9b83"/>
      <polygon points={mapLine(harbor.basin)} fill="#52838a"><title>Dock port and yacht marina with open entrance</title></polygon>
      {harbor.pontoons.map(p=><rect key={p.at.join(',')} {...mapBuilding(p.at,p.size)} fill="#ccb98f"/>)}
      <rect {...mapBuilding(harbor.warehouse.at,harbor.warehouse.size)} fill="#a9aa96"/>
      <rect {...mapBuilding(harbor.office.at,harbor.office.size)} fill="#c0beaa"/>
      <path d={`M${harbor.fairway.join(' ')} L${harbor.entrance.join(' ')}`} stroke="#a2c3af" strokeWidth=".58" strokeDasharray="1 .65" fill="none"/>
      <polyline points={mapLine(coast.promenade)} stroke="#cab78d" strokeWidth="1.35" fill="none"/>
      <rect x={mapExtent.west} y={mapExtent.north} width={mapExtent.east-mapExtent.west} height={mapExtent.south-mapExtent.north}
        rx="1" stroke="#b6c8a1" strokeWidth=".73" strokeDasharray="2 1.4" fill="none"/>
      <polygon ref={viewport} fill="#dcf1c719" stroke="#ebf8d7" strokeWidth=".68" pointerEvents="none"/>
      {places.map(place=><g key={place.id} role="button" tabIndex={0} aria-label={'Focus '+place.name}
        className="map-dot" onClick={()=>onSelect(place)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(place);}}}>
        <circle cx={place.x} cy={place.z} r={9} fill="transparent"/>
        <circle className="map-dot-visual" cx={place.x} cy={place.z} r={selected?.id===place.id?4.2:2.9}
          fill={districts[place.district]} stroke="#213d36" strokeWidth="1.05"/>
        <title>{place.name}</title>
      </g>)}
    </svg>
  </div>;
}

export default function Portfolio() {
  const [night,setNight]=useState(false);
  const [motion,setMotion]=useState(true);
  const [labels,setLabels]=useState(true);
  const [mobileDrawer,setMobileDrawer]=useState<'none'|'map'|'help'>('none');
  const [overview,setOverview]=useState<'city'|'directory'>('city');
  const [available,setAvailable]=useState(true);
  const [selected,setSelected]=useState<Place|null>(null);
  const [lastPlace,setLastPlace]=useState<Place|null>(null);
  const [command,setCommand]=useState<CameraCommand>({kind:'reset',sequence:0});
  const closeButton=useRef<HTMLButtonElement>(null);
  const returnFocus=useRef<HTMLElement|null>(null);
  const restoreFocus=useRef(false);
  const touchDrag=useRef<{startX:number;startY:number;lastDy:number}|null>(null);
  const mapViewport=useRef<SVGPolygonElement>(null);
  const onView=useCallback((points:readonly Point[])=>{
    const viewport=mapViewport.current;
    if(viewport&&points.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z))){
      const next=mapLine(points);
      if(viewport.getAttribute('points')!==next)viewport.setAttribute('points',next);
    }
  },[]);
  const directoryButton=useRef<HTMLButtonElement>(null);
  const dialog=useRef<HTMLElement>(null);

  useEffect(()=>{
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setMotion(!reduced.matches);
    sync();reduced.addEventListener('change',sync);
    return ()=>reduced.removeEventListener('change',sync);
  },[]);
  const onUnavailable=useCallback(()=>{setAvailable(false);setOverview('directory');},[]);
  const reset=(kind:CameraCommand['kind'])=>setCommand(prev=>({kind,sequence:prev.sequence+1}));
  const choose=useCallback((place:Place)=>{
    if(!dialog.current) returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    setMobileDrawer('none');
    setLastPlace(place);
    setSelected(place);
  },[]);
  const close=useCallback(()=>{
    if(dialog.current){
      dialog.current.style.transform='';
      dialog.current.style.transition='';
    }
    touchDrag.current=null;
    restoreFocus.current=true;
    setSelected(null);
  },[]);
  const onSheetTouchStart=useCallback((event:TouchEvent<HTMLElement>)=>{
    if(event.touches.length!==1||!dialog.current||dialog.current.scrollTop>0)return;
    const tag=(event.target as HTMLElement|null)?.tagName;
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
    touchDrag.current={startX:event.touches[0].clientX,startY:event.touches[0].clientY,lastDy:0};
  },[]);
  const onSheetTouchMove=useCallback((event:TouchEvent<HTMLElement>)=>{
    if(!touchDrag.current||event.touches.length!==1||!dialog.current)return;
    if(dialog.current.scrollTop>0){
      touchDrag.current=null;
      dialog.current.style.transform='';
      dialog.current.style.transition='';
      return;
    }
    const dx=Math.abs(event.touches[0].clientX-touchDrag.current.startX);
    const dy=event.touches[0].clientY-touchDrag.current.startY;
    if(dy>0&&dy>dx){
      touchDrag.current.lastDy=dy;
      dialog.current.style.transition='none';
      dialog.current.style.transform=`translateY(${Math.min(dy,180)}px)`;
    }else if(dy<-8){
      touchDrag.current=null;
      dialog.current.style.transform='';
      dialog.current.style.transition='';
    }
  },[]);
  const onSheetTouchEnd=useCallback((event:TouchEvent<HTMLElement>)=>{
    const dy=touchDrag.current?.lastDy??0;
    touchDrag.current=null;
    if(dialog.current){
      dialog.current.style.transform='';
      dialog.current.style.transition='';
    }
    if(event.type==='touchend'&&dy>72)close();
  },[close]);
  useLayoutEffect(()=>{
    if(selected||!restoreFocus.current)return;
    restoreFocus.current=false;
    const focus=returnFocus.current;
    if(focus&&focus!==document.body&&focus.isConnected)focus.focus();
    else directoryButton.current?.focus();
  },[selected]);
  useEffect(()=>{
    if(!selected)return;
    closeButton.current?.focus();
    const keys=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();close();}
      if(event.key==='Tab'){
        const focusable=Array.from(dialog.current?.querySelectorAll<HTMLElement>('button, a[href], input, textarea')??[]);
        const first=focusable[0], last=focusable.at(-1);
        if(!first||!last)return;
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
        if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      }
    };
    window.addEventListener('keydown',keys);
    return ()=>window.removeEventListener('keydown',keys);
  },[selected,close]);

  const city=overview==='city'&&available;
  const panelPlace=selected??lastPlace;
  return <main className={'experience'+(city?' city-active':'')+(night?' night':'')}>
    <header className="topbar">
      <div className="identity"><h1 className="city-brand">Celeres City</h1></div>
      <nav className="navigation" aria-label="Portfolio">
        {available&&<button type="button" aria-pressed={city} onClick={()=>{setSelected(null);setMobileDrawer('none');setOverview('city');}}><Map size={17}/> <span>The City</span></button>}
        <button ref={directoryButton} type="button" aria-pressed={!city} onClick={()=>{setSelected(null);setMobileDrawer('none');setOverview('directory');}}><Grid2X2 size={16}/> <span>Directory</span></button>
      </nav>
      {city&&<div className="theme" aria-label="Time of day">
        <button aria-label="Day mode" aria-pressed={!night} onClick={()=>setNight(false)}><Sun size={17}/></button>
        <button aria-label="Night mode" aria-pressed={night} onClick={()=>setNight(true)}><Moon size={16}/></button>
      </div>}
    </header>

    {city?<section className="city-view" aria-label="Interactive 3D city">
      <Scene night={night} motion={motion} labels={labels} selected={selected} command={command} onSelect={choose} onUnavailable={onUnavailable} onView={onView}/>
      <aside className="map-tools" aria-label="Map controls">
        <div className="minimap-slot">
          <div className={'minimap-wrap'+(mobileDrawer==='map'?' is-open':'')}>
            <MiniMap selected={selected} onSelect={choose} viewport={mapViewport} onClose={()=>setMobileDrawer('none')}/>
          </div>
          <div className="mobile-hud-toggles" role="toolbar" aria-label="Map overlays">
            <button type="button" aria-label="Toggle city map" aria-expanded={mobileDrawer==='map'} aria-pressed={mobileDrawer==='map'}
              onClick={()=>setMobileDrawer(prev=>prev==='map'?'none':'map')}><Compass size={17}/></button>
            <button type="button" aria-label={labels?'Hide labels':'Show labels'} aria-pressed={labels}
              onClick={()=>setLabels(prev=>!prev)}>{labels?<Eye size={17}/>:<EyeOff size={17}/>}</button>
            <button type="button" aria-label="Toggle map guide" aria-expanded={mobileDrawer==='help'} aria-pressed={mobileDrawer==='help'}
              onClick={()=>setMobileDrawer(prev=>prev==='help'?'none':'help')}><Info size={17}/></button>
          </div>
        </div>
        <div className="controls">
          <button aria-label="Zoom in" title="Zoom in" onClick={()=>reset('in')}><Plus size={19}/></button>
          <button aria-label="Zoom out" title="Zoom out" onClick={()=>reset('out')}><Minus size={19}/></button>
          <button aria-label="Rotate camera" title="Rotate camera" onClick={()=>reset('rotate')}><RotateCw size={16}/></button>
          <button aria-label="Reset view" title="Reset view" onClick={()=>reset('reset')}><Crosshair size={17}/></button>
        </div>
      </aside>
      <aside className={'help'+(mobileDrawer==='help'?' is-open':'')}>
        <div className="help-title"><Info size={17}/><strong>Explore the city</strong><button type="button" className="help-labels-toggle" title={labels?'Hide labels':'Show labels'} aria-label={labels?'Hide labels':'Show labels'} aria-pressed={labels} onClick={()=>setLabels(!labels)}>{labels?<Eye size={17}/>:<EyeOff size={17}/>}</button><button type="button" className="drawer-close" aria-label="Close map guide" onClick={()=>setMobileDrawer('none')}><X size={15}/></button></div>
        <p>Select a building to open its portfolio section.</p>
        <div className="gestures"><Mouse size={14}/><span>Drag to pan</span><span>·</span><span>Scroll to zoom</span></div>
        <div className="touch-gestures">Drag to pan <span>·</span> Pinch to zoom &amp; rotate</div>
      </aside>
    </section>:<section className="directory" aria-labelledby="directory-title">
      <p className="eyebrow">CELERES CITY</p><h2 id="directory-title">City Directory</h2>
      <p>Browse the portfolio by section.{available?'':' The 3D view is unavailable on this device.'}</p>
      <div className="directory-grid">{places.map(place=>{
        const Icon=placeIcons[place.id];
        return <button type="button" key={place.id} onClick={()=>{if(available)setOverview('city');choose(place);}} style={{'--accent':districts[place.district]} as CSSProperties}>
          <span className="district-icon"><Icon size={23}/></span><span><strong>{place.section}</strong><small>{place.name}</small></span><ArrowUpRight size={16}/>
        </button>;
      })}</div>
    </section>}

    {panelPlace&&<div className={'panel-layer'+(selected?'':' panel-exiting')} inert={!selected} aria-hidden={selected?undefined:true}
      onAnimationEnd={event=>{if(!selected&&event.target===event.currentTarget)setLastPlace(null);}} onClick={close}>
      <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="panel-title" className="place-panel"
        onClick={event=>event.stopPropagation()} onTouchStart={onSheetTouchStart} onTouchMove={onSheetTouchMove}
        onTouchEnd={onSheetTouchEnd} onTouchCancel={onSheetTouchEnd}
        style={{'--accent':districts[panelPlace.district]} as CSSProperties}>
        <div className="sheet-handle" aria-hidden="true"/>
        <button ref={closeButton} type="button" className="panel-close" aria-label="Close section" onClick={close}><X size={22}/></button>
        <div className="district-icon">{(()=>{const Icon=placeIcons[panelPlace.id];return <Icon size={24}/>;})()}</div>
        <p className="eyebrow">{panelPlace.district} DISTRICT</p>
        <h2 id="panel-title">{panelPlace.section}</h2>
        <p className="panel-building">{panelPlace.name}</p>
        {'description' in panelPlace&&<p className="panel-intro">{panelPlace.description}</p>}
        {panelPlace.id!=='post'&&panelPlace.topics.length>0&&<ul className="topics">{panelPlace.topics.map(topic=><li key={topic}><ChevronRight size={15}/>{topic}</li>)}</ul>}
        {panelPlace.id==='post'?<Contact/>:<p className="placeholder">Details for this section are pending.</p>}
      </section>
    </div>}
  </main>;
}
