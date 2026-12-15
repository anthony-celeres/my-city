/** North-up plan in world units. The lake is northwest, the airport occupies the north,
 * the business district sits east of Central Park, and the harbor opens to the south. */
export type Point = readonly [x:number,z:number];
export type Bounds = { west:number; east:number; north:number; south:number };
export type RoadClass = 'avenue'|'collector'|'local';
export type Road = { from:string; to:string; kind:RoadClass; via?:Point };
export type Site = { at:Point; size:Point; angle:number; access?:Point };

export const limits = {
  city:{west:-81.5,east:81.5,north:-96.5,south:60},
  target:{west:-76,east:76,north:-88,south:58},
  view:{west:-116,east:116,north:-116,south:116},
  padding:{west:-124,east:124,north:-124,south:124},
  geometry:{west:-134,east:134,north:-134,south:134},
} satisfies Record<string,Bounds>;

export const roadWidths:Record<RoadClass,{surface:number;walk:number}> = {
  avenue:{surface:4.2,walk:1.01},collector:{surface:3.46,walk:0.79},local:{surface:2.74,walk:0.66},
};

export const nodes:Record<string,Point> = {
  airportWest:[-25,-96], northLotMidN:[-8,-96], northAirportGateN:[9,-96],
  airportAveW:[9,-82], airportAveMid:[46,-82], airportAveE:[70,-82],
  northWest:[-81,-65], northLake:[-25,-65], northLotMidS:[-8,-65], northMid:[-2,-65], northAirportGateS:[9,-65], northEast:[38,-65], northWideMidS:[46,-65], northEnd:[70,-65],
  uptownWest:[-25,-45], uptownMid:[-2,-45], uptownEast:[38,-45], uptownEnd:[70,-45],
  campusGate:[-25,-26], airportMid:[-2,-26], airportEast:[38,-26], airportEnd:[70,-26],
  westEdge:[-66,-11.5], maple:[-44,-11.5], campus:[-25,-11.5], elm:[-17,-11.5], market:[-2,-11.5],
  central:[18,-11.5], research:[38,-11.5], eastEdge:[66,-11.5],
  ovalNW:[3.86,-7.62], ovalNE:[32.14,-7.62], ovalSE:[32.14,11.12], ovalSW:[3.86,11.12],
  westNorth:[-66,-18], westTurn:[-59,-24], lakeGate:[-32,-24],
  housing:[-44,6], library:[-17,6],
  elmMid:[-17,1.75], downtownWest:[-2,1.75],
  techTop:[38,2.65], techEnd:[66,2.65], worksTop:[38,18.1], worksEnd:[66,18.1],
  westSouth:[-66,15], museum:[-44,15], forum:[-17,15], square:[-2,15], mall:[20,15], exchange:[38,15],
  shoreWest:[-66,31.5], shoreMuseum:[-44,31.5], shoreHall:[-17,31.5], shoreMarket:[-2,31.5],
  shoreMall:[20,31.5], shorePort:[38,31.5], shoreEast:[66,31.5], portApron:[66,36.4],
};

const chain=(kind:RoadClass,...keys:string[]):Road[]=>keys.slice(1).map((to,i)=>({from:keys[i],to,kind}));
export const roads:Road[] = [
  ...chain('avenue','northWest','northLake','northLotMidS','northMid','northAirportGateS','northEast','northWideMidS','northEnd'),
  ...chain('avenue','airportAveW','airportAveMid','airportAveE'),
  ...chain('collector','northLotMidN','northLotMidS'),
  ...chain('collector','northAirportGateN','airportAveW','northAirportGateS'),
  ...chain('collector','airportAveMid','northWideMidS'),
  ...chain('collector','uptownWest','uptownMid','uptownEast','uptownEnd'),
  ...chain('avenue','campusGate','airportMid','airportEast','airportEnd'),
  ...chain('avenue','westEdge','maple','campus','elm','market'),
  ...chain('avenue','research','eastEdge'),
  ...chain('avenue','westSouth','museum','forum','square'),
  ...chain('collector','shoreWest','shoreMuseum','shoreHall','shoreMarket','shoreMall','shorePort','shoreEast'),
  ...chain('collector','airportWest','northLake','uptownWest','campusGate','campus'),
  ...chain('collector','northMid','uptownMid','airportMid','market'),
  ...chain('collector','northEast','uptownEast','airportEast','research'),
  ...chain('collector','northEnd','uptownEnd'),
  ...chain('collector','exchange','worksTop','shorePort'),
  // Oval City Circle roundabout around Central Park + 4 corner radial feeds
  {from:'market',to:'ovalNW',kind:'collector'},
  {from:'research',to:'ovalNE',kind:'collector'},
  {from:'exchange',to:'ovalSE',kind:'collector'},
  {from:'square',to:'ovalSW',kind:'collector'},
  {from:'central',to:'ovalNE',kind:'collector',via:[26.28,-11.5]},
  {from:'ovalNE',to:'techTop',kind:'collector',via:[38.0,-3.74]},
  {from:'techTop',to:'ovalSE',kind:'collector',via:[38.0,7.62]},
  {from:'ovalSE',to:'mall',kind:'collector',via:[27.0,15.0]},
  {from:'mall',to:'ovalSW',kind:'collector',via:[10.0,15.0]},
  {from:'ovalSW',to:'downtownWest',kind:'collector',via:[-2.0,7.24]},
  {from:'downtownWest',to:'ovalNW',kind:'collector',via:[-2.0,-3.74]},
  {from:'ovalNW',to:'central',kind:'collector',via:[9.72,-11.5]},
  ...chain('collector','eastEdge','techEnd','worksEnd','shoreEast'),
  ...chain('collector','westNorth','westEdge'),
  ...chain('collector','maple','housing','museum','shoreMuseum'),
  ...chain('collector','elm','elmMid','library','forum','shoreHall'),
  ...chain('collector','mall','shoreMall'),
  ...chain('local','housing','library'),
  ...chain('local','elmMid','downtownWest'),
  ...chain('local','techTop','techEnd'),...chain('local','worksTop','worksEnd'),
  ...chain('local','shoreEast','portApron'),...chain('local','westTurn','lakeGate','campusGate'),
  {from:'westNorth',to:'westTurn',kind:'local',via:[-66,-24]},
];
export function sampleRoad(road:Road,count=road.via?25:1):Point[] {
  const a=nodes[road.from],b=nodes[road.to],c=road.via;
  return Array.from({length:count+1},(_,i)=>{
    const t=i/count,u=1-t;
    return c?[u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]:[u*a[0]+t*b[0],u*a[1]+t*b[1]];
  });
}

export const landmarks = {
  house:{at:[-73.8,-56.4],size:[13.2,9.8],angle:Math.PI,access:[-73.8,-63.0]},
  university:{at:[-63.8,1.8],size:[30.0,17.5],angle:0,access:[-63.8,13.0]},
  office:{at:[-13.5,-35.5],size:[14.5,10.5],angle:0,access:[-13.5,-28.0]},
  workshop:{at:[53.1,-3.91],size:[10.4,8.7],angle:0,access:[53.1,3.74]},
  library:{at:[-29.8,-0.44],size:[8.15,7.7],angle:0,access:[-29.8,5.34]},
  hall:{at:[18.0,-35.7],size:[30.0,11.0],angle:0,access:[18.0,-28.0]},
  innovation:{at:[29.05,23.6],size:[10.4,8.65],angle:0,access:[29.05,30.71]},
  museum:{at:[-32.5,24.0],size:[10,8.12],angle:0,access:[-32.5,30.71]},
  post:{at:[47.2,-35.6],size:[11.4,9.2],angle:0,access:[47.2,-28.0]},
  park:{at:[18.0,1.75],size:[23.6,13.8],angle:0},
  kiosk:{at:[-5.9,36.91],size:[7.8,5.8],angle:0},
  construction:{at:[56.5,36.55],size:[7,4.75],angle:0},
} satisfies Record<string,Site>;

export type SupportKind='cottage'|'townhouse'|'apartments'|'retail'|'office'|'civic'|'utility'|'hotel'|'cafe'|'tower'|'mixed'|'mews'|'storefront'|'urban'|'hospital'|'firestation'|'police'|'watertower'|'solar'|'sports'|'skyscraper'|'factory'|'powerplant'|'windturbine'|'waterplant'|'highrise'|'monument'|'billboard'|'stadium'|'researchlab';
type Support = { at:Point; kind:SupportKind; angle?:number; variant?:number };
export const supportSizes:Record<SupportKind,Point> = {
  cottage:[4.05,4.35],townhouse:[2.75,4.9],apartments:[7.45,6.5],retail:[7.05,5.75],
  office:[7.5,6.7],civic:[7.6,6.8],utility:[6.9,6.55],hotel:[7.65,6.75],cafe:[5.7,4.1],
  tower:[5.85,6.25],mixed:[6.45,5.95],mews:[2.6,3.38],storefront:[3.75,3.45],urban:[4.72,4.65],
  hospital:[15.2,7.6],firestation:[10.2,7.2],police:[10.6,7.2],watertower:[4.6,4.6],
  solar:[7.4,5.8],sports:[7.45,6.5],skyscraper:[5.85,6.25],
  factory:[7.0,5.75],powerplant:[7.45,6.5],windturbine:[4.6,4.6],waterplant:[7.45,6.5],
  highrise:[4.72,4.65],monument:[31.5,8.0],billboard:[4.6,2.2],stadium:[36.0,19.0],researchlab:[10.4,8.7],
};

export const support:Support[] = [
  {at:[-13.5,-18.8],kind:'hospital',variant:0},
  {at:[52.4,11.15],kind:'researchlab',variant:0},
  // University Dormitories mega-plot (south of University, x = -80..-47, z = 18..29)
  {at:[-75.5,23.5],kind:'apartments',variant:0},
  {at:[-67.2,23.5],kind:'apartments',variant:1},
  {at:[-58.9,23.5],kind:'apartments',variant:2},
  {at:[-50.6,23.5],kind:'apartments',variant:3},
  {at:[-39.25,-5.7],kind:'townhouse',variant:3},
  {at:[-36.1,-5.8],kind:'townhouse',variant:2},
  {at:[-38.3,1.8],kind:'cafe',variant:3},
  {at:[-24.3,23.1],kind:'cafe',variant:1},
  {at:[-39.1,20.7],kind:'townhouse',variant:4},
  {at:[73.8,-35.5],kind:'police',variant:0},
  {at:[60.2,-35.5],kind:'firestation',variant:0},
  {at:[44.75,-18.65],kind:'apartments'},
  {at:[53.4,24.65],kind:'solar',variant:0},
  {at:[63.65,-18.3],kind:'mixed',variant:2},
  // Downtown West Towers (swapped to left of Central Park, x = -14.5..-4.5)
  {at:[-12.0,-3.8],kind:'highrise',variant:2},
  {at:[-7.0,-3.8],kind:'highrise',variant:4},
  {at:[-12.0,8.4],kind:'highrise',variant:1},
  {at:[-7.0,8.4],kind:'highrise',variant:3},
  {at:[44.05,-4.75],kind:'tower',variant:2},
  {at:[61.18,11.9],kind:'highrise',variant:1},
  {at:[44.37,25.05],kind:'factory',variant:0},
  {at:[61.0,24.5],kind:'urban',variant:4},
  {at:[-36,36.2],kind:'cafe',variant:2},
  {at:[-50.9,36.4],kind:'cafe',variant:4},
  {at:[-59.2,36.25],kind:'cafe',variant:1},
  {at:[11.25,36.3],kind:'cafe',variant:2},
  {at:[-24,36.35],kind:'cafe',variant:3},
  {at:[-60.3,-18.1],kind:'cafe',variant:2},
  {at:[-38.75,-17.9],kind:'cafe',variant:1},
  {at:[-32.3,-17.1],kind:'cafe',variant:4},
  {at:[-22,0],kind:'urban',variant:3},
  {at:[-22,-5.87],kind:'urban',variant:2},
  {at:[-39.35,10],kind:'storefront',variant:1},
  {at:[-34.8,10.04],kind:'storefront',variant:4},
  {at:[-30,10.04],kind:'storefront',variant:2},
  {at:[-24.52,10.03],kind:'storefront',variant:3},
  {at:[-20.96,10.03],kind:'mews',variant:2},
  {at:[43.2,10.8],kind:'highrise',variant:4},
  {at:[60.8,-3.8],kind:'highrise',variant:1},
  // West boulevard inner strip (-77.3, north of North Pkwy & south of Dormitories)
  {at:[-77.3,-89],kind:'apartments',variant:1},
  {at:[-77.3,-78],kind:'highrise',variant:2},
  {at:[-77.3,36.5],kind:'cafe',variant:1},
  // East edge (inside city boundary, east of east road)
  {at:[70.75,-18.7],kind:'storefront',variant:1,angle:-Math.PI/2},
  {at:[70.75,-5.4],kind:'storefront',variant:3,angle:-Math.PI/2},
  {at:[70.75,-0.4],kind:'mews',variant:0,angle:-Math.PI/2},
  {at:[70.75,9.0],kind:'cottage',variant:2,angle:-Math.PI/2},
  {at:[70.75,13.6],kind:'storefront',variant:4,angle:-Math.PI/2},
  {at:[70.75,22.6],kind:'mews',variant:2,angle:-Math.PI/2},
  {at:[70.75,26.6],kind:'cottage',variant:1,angle:-Math.PI/2},
  // Former House lot on West Avenue
  {at:[-52.0,-18.3],kind:'apartments',variant:2},
  // New Uptown Skyline District (former Airport area, z = -62..-29, south of North Pkwy)
  // Notable Landmark: Celeres Sky Tower Tri-Tower Skybridge Complex (i--|--i) at z = -18.7 right above Central Park
  {at:[18.0,-18.7],kind:'monument',variant:0},
  // Uptown West block (-22..-5; south half now hosts the wide Office Tower)
  {at:[-17.5,-54.5],kind:'skyscraper',variant:3},
  {at:[-9.5,-54.5],kind:'hotel',variant:1},
  {at:[-13.5,-60.2],kind:'billboard',variant:0},
  // Uptown Center Skyline (1..35, z = -54.5)
  {at:[5.5,-54.5],kind:'skyscraper',variant:2},
  {at:[14.0,-54.5],kind:'office',variant:0},
  {at:[22.5,-54.5],kind:'hotel',variant:2},
  {at:[31.0,-54.5],kind:'skyscraper',variant:0},
  {at:[18.0,-60.2],kind:'billboard',variant:1},
  // Uptown East north block (41..66, z = -54.5; south block now hosts Hospital, Post Office & Fire Station)
  {at:[45.5,-54.5],kind:'tower',variant:4},
  {at:[53.5,-54.5],kind:'skyscraper',variant:1},
  {at:[61.5,-54.5],kind:'office',variant:3},
  {at:[53.5,-60.2],kind:'billboard',variant:2},
  // Two lots moved west of the Airport (x = -25..-8 and x = -8..9, z = -96..-65)
  {at:[-19.5,-88.0],kind:'urban',variant:1},
  {at:[-13.5,-88.0],kind:'highrise',variant:2},
  {at:[-19.5,-76.5],kind:'highrise',variant:0},
  {at:[-13.5,-76.5],kind:'storefront',variant:3},
  {at:[0.5,-88.0],kind:'apartments',variant:1},
  {at:[0.5,-76.5],kind:'powerplant',variant:0},
  // Two wide lots moved south of the Airport (x = 9..46 and x = 46..82, z = -82..-65)
  ...[15.5,23.5,31.5,39.5,52,60,68,76].flatMap((x,column)=>
    [-70.8,-76.1].map((z,row):Support=>({
      at:[x,z],
      kind:(['highrise','urban','storefront','highrise','urban','cafe'] as SupportKind[])[(column+2*row)%6],
      variant:(2*column+row)%5,
      angle:row%2===0?0:Math.PI,
    })),
  ),
  // North-West Lakefront Heights: Colossal Wide-Oval Sports Stadium
  {at:[-50.5,-80.0],kind:'stadium',variant:0},
  // East boulevard inner strip (77.3, south of Airport & west of 84 boulevard)
  {at:[77.3,-55],kind:'powerplant',variant:0,angle:Math.PI},
  {at:[77.3,-18.75],kind:'factory',variant:2,angle:Math.PI},
  {at:[77.3,-5.4],kind:'highrise',variant:0,angle:Math.PI},
  {at:[77.3,-0.4],kind:'urban',variant:1,angle:Math.PI},
  {at:[77.3,8.85],kind:'highrise',variant:2,angle:Math.PI},
  {at:[77.3,13.68],kind:'urban',variant:3,angle:Math.PI},
  {at:[77.3,22.35],kind:'storefront',variant:0,angle:Math.PI},
  {at:[77.3,26.75],kind:'cottage',variant:1,angle:Math.PI},
  {at:[77.3,36.5],kind:'windturbine',variant:0,angle:Math.PI},
];

type Parcel = { name:string; type:'residential'|'academic'|'commercial'|'technology'|'civic'|'park'; outline:Point[] };
const block=(name:string,type:Parcel['type'],west:number,north:number,east:number,south:number):Parcel=>({
  name,type,outline:[[west,north],[east,north],[east,south],[west,south]],
});
export const parcels:Parcel[] = [
  block('University Campus','academic',-80.8,-8.2,-46.6,11.8),
  block('University Dormitories','residential',-80.8,18.2,-46.6,29.1),
  block('Library neighborhood','residential',-41.65,-8.2,-19.5,3.8),
  block('Museum-facing shops','commercial',-41.7,8.04,-19.5,11.9),
  {name:'City Medical Center',type:'civic',outline:[[-22.4,-23],[-5.3,-23],[-4.7,-15],[-21.9,-14.6],[-23,-17]]},
  block('Airport Avenue homes','residential',0.8,-22.8,35.4,-14.6),
  block('East airport avenue','residential',40.6,-22.8,67.8,-14.6),
  block('Downtown west offices','commercial',-14.5,-8.25,-4.5,-0.4),
  block('Downtown west shops','commercial',-14.5,3.9,-4.5,11.9),
  {name:'Central Park',type:'park',outline:Array.from({length:32},(_,i):Point=>[18+Math.cos(i*Math.PI/16)*17.2,1.75+Math.sin(i*Math.PI/16)*10.5])},
  block('Civic and cultural quarter','civic',-41.8,18.15,-19.5,29.1),
  block('Bayfront Mall','commercial',-14.7,17.75,17.45,29.1),
  block('Innovation Plaza','technology',22.7,18.15,35.4,29.1),
  block('Research campus','technology',40.7,-8.4,63.5,2.4),
  block('Innovation campus','technology',40.75,6.8,63.4,15.2),
  block('Workshop quarter','technology',40.6,20.05,63.5,29.1),
  block('North Parkside West','commercial',-22.2,-95.4,-10.8,-68.3),
  block('North Parkside East','commercial',-5.2,-95.4,6.2,-68.3),
  block('Airport Boulevard West','commercial',12.2,-79.0,43.0,-68.3),
  block('Airport Boulevard East','commercial',49.0,-79.0,79.0,-68.3),
  block('Uptown West Skyline','commercial',-22.2,-61.6,-4.8,-47.8),
  block('Uptown Center Skyline','commercial',0.8,-61.6,35.2,-47.8),
  block('Uptown East Skyline','commercial',40.8,-61.6,66.8,-47.8),
  block('Uptown West Towers','commercial',-22.2,-42.2,-4.8,-29.2),
  block('Malacañang City Hall','civic',0.8,-42.2,35.2,-29.2),
  block('Civic Services Plaza','civic',40.8,-42.2,80.8,-29.2),
  {name:'Lakeside Commons',type:'park',outline:[[-64,-48],[-58,-52],[-39,-52],[-31,-48],[-29,-39],[-30,-30],[-34,-27],[-63,-27],[-65,-31]]},
  {name:'Harbor Promenade',type:'park',outline:[[-67,34],[-47,34],[-37,36],[-24,35],[-13,35],[1,37],[15,36],[24,37],[25,39],[-66,39]]},
];

export const lake = {
  shore:[[-60,-39],[-58,-45],[-52,-48],[-46,-48.4],[-40,-46],[-36,-42],[-35,-37],[-37,-33],[-42,-32.2],[-47,-30.4],[-52,-32],[-57,-33]] as Point[],
  path:[[-62,-39],[-60,-46],[-54,-50],[-46,-50.5],[-39,-48],[-33,-43],[-32,-37],[-34,-32],[-41,-30],[-46.8,-28.35],[-52,-29.6],[-59,-32]] as Point[],
  dock:[-39.2,-32.55] as Point, dockAngle:0.58,
  boats:[[-54,-39.4],[-45.4,-41.1]] as Point[],
};
export const lakeOutline:Point[]=lake.shore.flatMap((p,i,shoreline)=>{
  const previous=shoreline[(i+shoreline.length-1)%shoreline.length],next=shoreline[(i+1)%shoreline.length];
  const a=[(previous[0]+p[0])/2,(previous[1]+p[1])/2], b=[(next[0]+p[0])/2,(next[1]+p[1])/2];
  return Array.from({length:6},(_,j):Point=>{
    const t=j/6,u=1-t;
    return [u*u*a[0]+2*u*t*p[0]+t*t*b[0],u*u*a[1]+2*u*t*p[1]+t*t*b[1]];
  });
});

export const airport = {
  grounds:{west:12.2,east:114.8,north:-112.4,south:-85.3},
  runway:{at:[63.5,-106.6] as Point,size:[96,6.2] as Point},
  taxiway:[[[18.5,-106.6],[18.5,-100.2]],[[18.5,-100.2],[107.5,-100.2]],[[107.5,-100.2],[107.5,-106.6]],[[82,-100.2],[82,-93.2]]] as [Point,Point][],
  taxiLoop:[[18.5,-100.2],[107.5,-100.2],[107.5,-106.6],[18.5,-106.6]] as Point[],
  apron:{at:[82.5,-93.0] as Point,size:[46,5.2] as Point},
  terminal:{at:[40.5,-90.2],size:[30,6.8],angle:0,access:[40.5,-83.01]} satisfies Site,
  tower:{at:[60.0,-90.4],size:[3.45,3.6],angle:0} satisfies Site,
  hangars:[{at:[109.0,-91.0],size:[8.4,5.8],angle:0}] satisfies Site[],
  parking:{at:[19.2,-87.6] as Point,size:[11.2,3.35] as Point},
  parkedPlane:[94.0,-91.6] as Point,
};
export const mall = {
  building:{at:[1.4,22.25],size:[30.8,8.1],angle:0,access:[1.4,30.71]} satisfies Site,
  grounds:{west:-14.6,east:17.4,north:17.75,south:28.99},
  parking:{at:[1.4,27.69] as Point,size:[31.2,2.5] as Point},
  drives:[[[-13.4,27.73],[-13.4,31.5]],[[16.2,27.73],[16.2,31.5]]] as [Point,Point][],
};

export const coast = {
  z:39.6,
  shoreline:[[-73,41.35],[-59,40.7],[-52,39.2],[-43,39.25],[-37,40.3],[-23,39.6],[-14,39.85],[-2,41.1],[15,40.7],[23,39.6],[69,39.6],[73,40.2]] as Point[],
  promenade:[[-70,39.6],[-58,39.1],[-52,37.75],[-43,37.75],[-37,38.8],[-23,38.45],[-14,38.55],[-2,39.75],[15,39.3],[23,38.3],[64,38.3]] as Point[],
};

export function shorelineZ(x:number) {
  const line=coast.shoreline;
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    if(x>=a[0]&&x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  }
  return coast.z;
}

export const harbor = {
  bounds:{west:25.4,east:68.3,north:33.7,south:57.55},
  basin:[[28.5,39.6],[64.7,39.6],[65,51.1],[61.95,53.95],[52.65,53.95],[52.65,57],[40.5,57],[40.5,53.95],[31,53.95],[28.5,51]] as Point[],
  // Fixed platforms sit outside the basin. The two arms leave a 12.15-unit mouth.
  westArm:[[25.4,39.6],[28.5,39.6],[28.5,51],[31,53.95],[40.5,53.95],[40.5,56.5],[30,56.5],[25.4,52.4]] as Point[],
  eastArm:[[64.7,39.6],[68.3,39.6],[68.3,52.5],[63.2,56.5],[52.65,56.5],[52.65,53.95],[61.95,53.95],[65,51.1]] as Point[],
  pontoons:[
    {at:[34.15,43.05] as Point,size:[1.0,6.9] as Point},
    {at:[59.4,43.05] as Point,size:[1.0,6.9] as Point},
    {at:[36.1,45.9] as Point,size:[4.0,0.78] as Point},
    {at:[57.25,45.9] as Point,size:[4.4,0.78] as Point},
  ],
  yachtBeam:2.55,
  fairway:[46.575,49] as Point,
  entrance:[46.575,56.7] as Point,
  sea:[46.575,61.45] as Point,
  berths:[
    {at:[38.0,42.55] as Point,heading:-Math.PI/2,length:4.7,beam:1.7,kind:'yacht',turn:[44.1,42.55] as Point},
    {at:[55.1,42.55] as Point,heading:Math.PI/2,length:3.65,beam:1.27,kind:'motor',turn:[49.1,42.55] as Point},
    {at:[38.25,48.1] as Point,heading:-Math.PI/2,length:2.9,beam:0.95,kind:'sail',turn:[44.3,48.1] as Point},
    {at:[55.0,48.15] as Point,heading:Math.PI/2,length:2.85,beam:0.92,kind:'sail',turn:[49.4,48.15] as Point},
  ],
  office:{at:[59.1,54.92],size:[6.2,2.16],angle:Math.PI} satisfies Site,
  warehouse:{at:[45.15,36.16],size:[9.15,4.25],angle:Math.PI,access:[45.15,33.98]} satisfies Site,
  service:{at:[32.1,36.05],size:[5.5,4.05],angle:Math.PI,access:[32.1,33.98]} satisfies Site,
  apron:{west:26.5,east:66.7,north:34.06,south:39.5},
  cargoAt:[61.8,36.6] as Point,
  buoys:[[40.85,57.5],[52.28,57.5]] as Point[],
};

export const groves:{at:Point;span:Point;count:number}[] = [
  {at:[-63,-43.5],span:[3.2,2.5],count:4},{at:[-42.5,-52.2],span:[9,0.8],count:5},
  {at:[-75,-42],span:[7,4],count:6},{at:[-74,-26],span:[8,5],count:7},
  {at:[-34.1,-48.1],span:[5.1,2.2],count:5},{at:[-31.8,-36.2],span:[0.67,8.2],count:6},
  {at:[-52.7,-27.2],span:[15.3,0.6],count:6},{at:[-61.5,-31.35],span:[3.1,1.4],count:4},
  {at:[-56.5,-7.8],span:[7,0.3],count:5},{at:[-57.5,25.75],span:[5.6,0.7],count:4},
  {at:[-27,-21.3],span:[3.5,0.65],count:3},{at:[-12.45,-22.75],span:[3.2,0.75],count:3},
  {at:[10.15,-13.7],span:[17.2,0.45],count:8},{at:[51.7,-13.7],span:[17.9,0.45],count:8},
  {at:[43,0.85],span:[3.15,0.35],count:4},{at:[59.95,15.55],span:[5.1,0.55],count:4},
  {at:[-31.8,19],span:[8.2,0.5],count:5},
  {at:[-43,36.6],span:[5.35,0.5],count:4},{at:[-19.3,37.85],span:[6.1,0.55],count:4},
  {at:[19.6,36.8],span:[6.7,0.85],count:5},{at:[58,-111.0],span:[68,0.85],count:16},
  {at:[76.0,-85.95],span:[18.0,0.45],count:7},
];


export const publicSpaces = {
  westPlayground:{at:[-60.55,27.68] as Point,type:'playground'},
  campusCourt:{at:[-28.4,-17.95] as Point,type:'court'},
  civicGarden:{at:[-18.2,35.6] as Point,type:'garden'},
  lakeShelters:[[-59.3,-46.25],[-34.2,-44.15]] as Point[],
};
export const streetFurniture = {
  busStops:[[-29.2,13.2],[29.9,-13.75],[-50.5,13.05]] as Point[],
  signals:['market','research','forum','square','exchange','shorePort'],
  seasideBenches:[-67,-54.7,-45.8,-30,-12.3,0.8,17.3],
  lakesideTables:[[-61.0,-34.75],[-48.25,-50.25],[-33.2,-34.6]] as Point[],
  parkedCars:[[-26.95,8.01],[-25.1,28.78],[25.4,28.78],[44.8,28.78],[59.45,33.75],[30.05,34.5]] as Point[],
};

export const walks:Point[][] = [
  [[-22.3,-23.5],[-20.15,-23.5],[-12.4,-23.5],[-10,-22.8]],
  [[1.4,26.01],[1.4,30.71]],
  [[33.1,38.47],[46,38.47],[61.45,38.47]],
];
export const trafficLoops = [
  ['maple','housing','museum','shoreMuseum','shoreHall','forum','library','elmMid','elm','campus'],
  ['westEdge','westNorth','westTurn','lakeGate','campusGate','campus','maple'],
  ['campusGate','airportMid','airportEast','uptownEast','uptownMid','uptownWest'],
  ['central','ovalNE','techTop','ovalSE','mall','ovalSW','downtownWest','ovalNW'],
  ['techTop','ovalSE','exchange','worksTop','worksEnd','techEnd'],
  ['mall','ovalSW','square','forum','shoreHall','shoreMarket','shoreMall'],
  ['elm','elmMid','downtownWest','ovalNW','market'],
  ['research','ovalNE','techTop','techEnd','eastEdge'],
];

/** Render-only streets in the terrain padding. They never enter the interactive road graph. */
const westBackdrop=-84,eastBackdrop=84;
const fullSideStreets=[westBackdrop,-101,-118,118];
export const backgroundRoads:{points:[Point,Point];kind:RoadClass}[] = [
  ...fullSideStreets.map((x):{points:[Point,Point];kind:RoadClass}=>({points:[[x,-116],[x,31.5]],kind:'collector'})),
  ...[eastBackdrop,101].map((x):{points:[Point,Point];kind:RoadClass}=>({points:[[x,-65],[x,31.5]],kind:'collector'})),
  {points:[[-120,-99],[9,-99]],kind:'avenue'},
  {points:[nodes.airportAveE,[120,-82]],kind:'avenue'},
  {points:[[82,-82],[82,-65]],kind:'local'},
  {points:[[-120,-116],[120,-116]],kind:'collector'},
  {points:[nodes.airportWest,[-25,-99]],kind:'collector'},
  {points:[nodes.northLotMidN,[-8,-99]],kind:'collector'},
  {points:[nodes.northAirportGateN,[9,-116]],kind:'collector'},
  {points:[nodes.northWest,[-120,-65]],kind:'avenue'},
  {points:[nodes.northEnd,[120,-65]],kind:'avenue'},
  {points:[nodes.uptownEnd,[120,-45]],kind:'collector'},
  ...(['westEdge','westSouth','shoreWest'] as const).map((id,i):{points:[Point,Point];kind:RoadClass}=>({
    points:[nodes[id],[-120,nodes[id][1]]],kind:i<2?'avenue':'collector',
  })),
  ...(['airportEnd','eastEdge','techEnd','worksEnd','shoreEast'] as const).map((id,i):{points:[Point,Point];kind:RoadClass}=>({
    points:[nodes[id],[120,nodes[id][1]]],kind:i<2?'avenue':i<4?'local':'collector',
  })),
  ...[-56,-25,-8].map((x):{points:[Point,Point];kind:RoadClass}=>({points:[[x,-116],[x,-99]],kind:'local'})),
];

const residentialBackdrop:SupportKind[]=['apartments','mixed','urban','apartments','highrise','hotel'];
const commercialBackdrop:SupportKind[]=['skyscraper','office','hotel','tower','apartments','mixed'];
const commercialCompact:SupportKind[]=['highrise','urban','storefront','highrise','urban','cafe'];
const eastSouthCompact:SupportKind[]=['storefront','cottage','cafe','mews','storefront','cottage'];
const northUrban:SupportKind[]=['skyscraper','highrise','apartments','tower','highrise','office'];
const westRows=[-89,-78,-55,-41.5,-34.2,-26.5,-19.0,-5.2,0.8,9.96,21.2,26.4,36.5];
const eastRows=[-55,-34.5,-18.75,-3.9,8.85,13.68,22.35,26.75,36.5];
export const backgroundBuildings:Support[] = [
  // West outer column (-109.5; -77.3 moved into city support)
  ...[-109.5].flatMap((x,column)=>
    westRows.map((z,row):Support=>({
      at:[x,z],
      kind:row===0?'windturbine':
        z>33?'cafe':Math.abs(z-9.96)<0.5?'mews':(row<7?residentialBackdrop:commercialCompact)[(column*3+row+3)%6],
      variant:(column*2+row+2)%5,
      angle:Math.PI,
    })),
  ),
  ...[-89.5,-95.5].flatMap((x,column)=>
    westRows.map((z,row):Support=>{
      const kind=z>33?'mews':Math.abs(z-9.96)<0.5?'mews':(row<7?commercialCompact:eastSouthCompact)[(column*2+row+1)%6];
      return {
        at:[x,z],
        kind,
        variant:(column*3+row)%5,
        angle:Math.abs(z-9.96)<0.5||kind==='cafe'?0:column%2===0?Math.PI/2:-Math.PI/2,
      };
    }),
  ),
  // East outer column (109.5; 77.3 moved into city support)
  ...[109.5].flatMap((x,column)=>
    eastRows.map((z,row):Support=>({
      at:[x,z],
      kind:(z===-55||z===-18.75)?'factory':
        z>33?'cafe':z<-10?commercialBackdrop[(column*2+row+2)%6]:z>20?eastSouthCompact[(column*3+row+3)%6]:commercialCompact[(column*3+row+3)%6],
      variant:(column*2+row+3)%5,
      angle:0,
    })),
  ),
  ...[89.5,95.5].flatMap((x,column)=>
    eastRows.map((z,row):Support=>{
      const kind=z>33?'storefront':z>20?eastSouthCompact[(column*2+row+2)%6]:commercialCompact[(column*2+row+2)%6];
      return {
        at:[x,z],
        kind,
        variant:(column*3+row+1)%5,
        angle:kind==='cafe'?0:column%2===0?-Math.PI/2:Math.PI/2,
      };
    }),
  ),
  // Far-North horizon skyline rows (west of x = 9)
  ...[-109.5,-77.5,-70,-62.5,-49.5,-40.8,-32.2,0.5].flatMap((x,column)=>
    [-105.0,-110.8].map((z,row):Support=>({
      at:[x,z],
      kind:commercialCompact[(column+2*row)%6],
      variant:(2*column+row)%5,
      angle:row%2===0?0:Math.PI,
    })),
  ),
  // Third wide lot moved south of the Airport (x = 82..118, z = -82..-65)
  ...[88,96,104,111.6].flatMap((x,column)=>
    [-70.8,-76.1].map((z,row):Support=>({
      at:[x,z],
      kind:row===0&&x===88?'watertower':commercialCompact[(column+2*row)%6],
      variant:(2*column+row)%5,
      angle:row%2===0?0:Math.PI,
    })),
  ),
  ...[-95.5,-89.5,-19.5,-13.5].flatMap((x,column)=>
    [-105.0,-110.8].map((z,row):Support=>({
      at:[x,z],
      kind:row===0&&x>-25?'windturbine':commercialCompact[(column+row+1)%6],
      variant:(column*3+row)%5,
      angle:0,
    })),
  ),
];

export const backgroundGroves:typeof groves = [
  ...[-108,-96,-86,-77,-62,-43,-33,-18,0,20,34,55,68,90,108].map((x,i):typeof groves[number]=>({
    at:[x,-119+i%2*3.5],span:[4.2,0.9],count:3,
  })),
  ...[-96,-80,79,99].flatMap((x,i)=>
    [-83,-59,-44,-29,-13,2.4,15.3,27.6].map((z,j):typeof groves[number]=>({
      at:[x+(j%2===0?0.6:-0.8),z+(i%2)*1.25],span:[2.9,1.3],count:2+j%2,
    })),
  ),
];
