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
  airportWest:[-25,-96], northAirportGateN:[9,-96],
  northWest:[-81,-65], northLake:[-25,-65], northMid:[-2,-65], northAirportGateS:[9,-65], northCenter:[18,-65], northEast:[38,-65], northEnd:[70,-65],
  uptownWest:[-25,-45], uptownMid:[-2,-45], uptownCenter:[18,-45], uptownEast:[38,-45], uptownEnd:[70,-45],
  campusGate:[-25,-26], airportMid:[-2,-26], airportEast:[38,-26], airportEnd:[70,-26],
  westEdge:[-66,-11.5], maple:[-44,-11.5], campus:[-25,-11.5], elm:[-17,-11.5], market:[-2,-11.5],
  central:[18,-11.5], research:[38,-11.5], eastEdge:[66,-11.5],
  ovalNW:[3.86,-7.62], ovalNE:[32.14,-7.62], ovalSE:[32.14,11.12], ovalSW:[3.86,11.12],
  westNorth:[-66,-18], westTurn:[-59,-24], lakeGate:[-32,-24],
  downtownWest:[-2,1.75],
  techTop:[38,2.65], techEnd:[66,2.65], worksTop:[38,18.1], worksEnd:[66,18.1],
  westSouth:[-66,15], museum:[-44,15], forum:[-17,15], square:[-2,15], mall:[20,15], exchange:[38,15],
  shoreWest:[-66,31.5], shoreMuseum:[-44,31.5], shoreHall:[-17,31.5], shoreMarket:[-2,31.5],
  shoreMall:[20,31.5], shorePort:[38,31.5], shoreEast:[66,31.5], portApron:[66,36.4],
};

const chain=(kind:RoadClass,...keys:string[]):Road[]=>keys.slice(1).map((to,i)=>({from:keys[i],to,kind}));
export const roads:Road[] = [
  ...chain('avenue','northWest','northLake','northMid','northAirportGateS','northCenter','northEast','northEnd'),
  ...chain('collector','northAirportGateN','northAirportGateS'),
  ...chain('collector','uptownWest','uptownMid','uptownCenter','uptownEast','uptownEnd'),
  {from:'northCenter',to:'uptownCenter',kind:'local'},
  ...chain('avenue','campusGate','airportMid','airportEast','airportEnd'),
  ...chain('avenue','westEdge','maple','campus','elm','market'),
  ...chain('avenue','research','eastEdge'),
  ...chain('avenue','westSouth','museum','forum','square'),
  ...chain('collector','shoreWest','shoreMuseum','shoreHall','shoreMarket','shoreMall','shorePort','shoreEast'),
  ...chain('collector','airportWest','northLake','uptownWest','campusGate','campus'),
  ...chain('collector','northMid','uptownMid','airportMid','market'),
  ...chain('collector','northEast','uptownEast','airportEast','research'),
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
  ...chain('collector','maple','museum','shoreMuseum'),
  ...chain('collector','elm','forum','shoreHall'),
  ...chain('collector','mall','shoreMall'),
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
  house:{at:[-72.5,-54.2],size:[16.4,14.2],angle:Math.PI,access:[-72.5,-62.5]},
  university:{at:[-63.7,1.8],size:[33.4,19.4],angle:0,access:[-63.7,13.0]},
  office:{at:[-13.5,-35.5],size:[14.5,10.5],angle:0,access:[-13.5,-28.0]},
  workshop:{at:[53.1,-3.91],size:[10.4,8.7],angle:0,access:[53.1,3.74]},
  library:{at:[-36.5,-1.85],size:[10,12],angle:0,access:[-36.5,5.34]},
  hall:{at:[18.0,-35.7],size:[30.0,11.0],angle:0,access:[18.0,-28.0]},
  innovation:{at:[29.05,23.3],size:[11.4,11.4],angle:0,access:[29.05,30.71]},
  museum:{at:[-9.5,1.8],size:[9.8,19.6],angle:0,access:[-9.5,12.4]},
  post:{at:[47.2,-35.6],size:[11.4,9.2],angle:0,access:[47.2,-28.0]},
  park:{at:[18.0,1.75],size:[23.6,13.8],angle:0},
  kiosk:{at:[33.5,36.91],size:[7.8,5.8],angle:0},
  construction:{at:[-69.8,-74.0],size:[7,4.75],angle:0},
} satisfies Record<string,Site>;

export type SupportKind='cottage'|'townhouse'|'apartments'|'retail'|'office'|'civic'|'utility'|'hotel'|'cafe'|'tower'|'mixed'|'mews'|'storefront'|'urban'|'hospital'|'privatehospital'|'freshstop'|'grandhotel'|'broadcastcenter'|'itcampus'|'ecofactory'|'schoolcampus'|'villagewest'|'villageeast'|'willowbrookpark'|'firestation'|'police'|'watertower'|'solar'|'sports'|'skyscraper'|'factory'|'powerplant'|'windturbine'|'waterplant'|'highrise'|'monument'|'billboard'|'megabillboard'|'stadium'|'researchlab'|'planetarium'|'restaurant'|'steelFrame'|'foundation'|'campuslab'|'uptownmall'|'dormitories'|'lowercampus'|'universitynorth'|'trainstation'|'solarplant'|'powerstation'|'uptownhotel'|'waterworks'|'fastfoodplaza'|'culturalcenter'|'sportscomplex'|'waterfrontpavilion'|'meridianWing'|'meridianBridge'|'solana';
type Support = { at:Point; kind:SupportKind; angle?:number; variant?:number };
export const supportSizes:Record<SupportKind,Point> = {
  cottage:[4.05,4.35],townhouse:[2.75,4.9],apartments:[7.45,6.5],retail:[7.05,5.75],
  office:[7.5,6.7],civic:[7.6,6.8],utility:[6.9,6.55],hotel:[7.65,6.75],cafe:[5.7,4.1],
  solana:[11.7,8.6],
  meridianWing:[11.8,8],meridianBridge:[16.4,4.4],
  steelFrame:[5.85,6.25],foundation:[4.72,4.65],
  tower:[5.85,6.25],mixed:[6.45,5.95],mews:[2.6,3.38],storefront:[3.75,3.45],urban:[4.72,4.65],
  hospital:[15.2,7.6],privatehospital:[11.4,13.6],freshstop:[11.2,12.6],grandhotel:[11.4,32.0],broadcastcenter:[16.4,12.8],itcampus:[14.2,12.8],ecofactory:[11.4,20.6],schoolcampus:[11.4,46.2],villagewest:[11.4,26.8],villageeast:[14.8,26.8],willowbrookpark:[11.4,21.2],firestation:[11.6,7.8],police:[11.6,7.8],watertower:[4.6,4.6],
  solar:[7.4,5.8],sports:[7.45,6.5],skyscraper:[5.85,6.25],
  factory:[7.0,5.75],powerplant:[7.45,6.5],windturbine:[4.6,4.6],waterplant:[7.45,6.5],
  highrise:[4.72,4.65],monument:[31.5,8.0],billboard:[4.6,2.2],megabillboard:[25.6,10.2],stadium:[43.6,27.6],researchlab:[10.4,8.7],planetarium:[21.6,10.4],restaurant:[21.6,8.6],campuslab:[11.3,12],uptownmall:[37.0,11.4],dormitories:[36.4,11.0],lowercampus:[33.4,10.2],universitynorth:[32.2,6.6],trainstation:[25.8,12.0],solarplant:[22.6,10.6],powerstation:[28.6,10.8],uptownhotel:[6.6,12.8],waterworks:[11.4,26.2],fastfoodplaza:[13.4,10.8],culturalcenter:[21.4,8.6],sportscomplex:[11.4,36.6],waterfrontpavilion:[14.6,4.4],
};

// Each Solana block occupies its own street-bounded lot. The two eastern
// columns belong to the scenery beyond the interactive city boundary.
const solanaColumn=(x:number,column:number):Support[]=>
  [-3.9,10.375,24.55].map((z,row)=>({at:[x,z],kind:'solana',variant:row*3+column}));

export const support:Support[] = [
  ...solanaColumn(75,0),
  {at:[-13.5,-18.8],kind:'hospital',variant:0},
  {at:[52.2,11.0],kind:'culturalcenter',variant:0},
  // University Lower Campus mega-plot (south of University, x = -80..-47, z = 18..29)
  {at:[-63.7,23.65],kind:'lowercampus',variant:0},
  {at:[-25.35,-1.85],kind:'campuslab',variant:0},
  {at:[67.1,-35.6],kind:'megabillboard',variant:0},
  // Meridian Mall: the bridge meets the wings at x=52.6 and x=69.
  {at:[46.7,-18.75],kind:'meridianWing'},
  {at:[60.8,-18.75],kind:'meridianBridge'},
  {at:[74.9,-18.75],kind:'meridianWing'},
  {at:[52.05,24.55],kind:'restaurant'},
  {at:[-30.65,23.65],kind:'planetarium'},
  {at:[44.05,-4.75],kind:'steelFrame'},
  // Upscale Western Waterfront Boardwalk Pavilions along Harbor Promenade (x = -114..-36)
  {at:[-107.0,36.15],kind:'waterfrontpavilion',variant:0},
  {at:[-82.0,36.15],kind:'waterfrontpavilion',variant:1},
  {at:[-61.5,36.15],kind:'waterfrontpavilion',variant:2},
  {at:[-43.5,36.15],kind:'waterfrontpavilion',variant:3},
  // University North Campus Extension (behind University along Maple Ave & Lakeside Dr)
  {at:[-44.6,-18.1],kind:'universitynorth',variant:0},
  {at:[60.8,-3.8],kind:'foundation'},
  // Maple Grove Village East (north of Villa: x = -81.5..-66.0, z = -95.9..-68.1)
  {at:[-73.75,-82.0],kind:'villageeast',variant:0},
  // Northside Convenience Stores & Fast-Food Chains (all four divided plots north of Villa & Lake)
  {at:[-54.0,-90.0],kind:'fastfoodplaza',variant:0},
  {at:[-54.0,-74.0],kind:'fastfoodplaza',variant:1},
  {at:[-34.75,-90.0],kind:'fastfoodplaza',variant:2},
  {at:[-34.75,-74.0],kind:'fastfoodplaza',variant:3},
  // New Uptown Skyline District (former Airport area, z = -62..-29, south of North Pkwy)
  // Notable Landmark: Celeres Sky Tower Tri-Tower Skybridge Complex (i--|--i) at z = -18.7 right above Central Park
  {at:[18.0,-18.7],kind:'monument',variant:0},
  // Uptown West block (-22.2..-4.8, -61.6..-47.8): CBN Broadcast Center (TV & Media Network HQ)
  {at:[-13.5,-54.7],kind:'broadcastcenter',variant:0},
  // Uptown Center West block (0.8..15.8, -61.6..-47.8): NexaTech Systems (IT Company HQ)
  {at:[8.3,-54.7],kind:'itcampus',variant:0},
  {at:[24.0,-54.7],kind:'uptownhotel',variant:0},
  {at:[31.4,-54.7],kind:'uptownhotel',variant:1},
  // Uptown Galleria: merged mega-plot (x = 40.8..80.8, z = -61.6..-47.8)
  {at:[60.8,-54.7],kind:'uptownmall',variant:0},
  // Merged Stadium Mega-Plot (west of Celeres Int'l Airport, x = -22.5..6.5, z = -113.5..-68.1, vertical)
  {at:[-8.0,-90.8],kind:'stadium',angle:Math.PI/2,variant:0},
  // East coastal wind farm (west & east of 66 portApron, extending east to Solana waterfront)
  {at:[53.6,36.5],kind:'windturbine',variant:0,angle:Math.PI},
  {at:[59.5,36.5],kind:'windturbine',variant:0,angle:Math.PI},
  {at:[71.2,36.5],kind:'windturbine',variant:0,angle:Math.PI},
  {at:[77.3,36.5],kind:'windturbine',variant:0,angle:Math.PI},
];

type Parcel = { name:string; type:'residential'|'academic'|'commercial'|'technology'|'civic'|'park'; outline:Point[] };
const block=(name:string,type:Parcel['type'],west:number,north:number,east:number,south:number):Parcel=>({
  name,type,outline:[[west,north],[east,north],[east,south],[west,south]],
});
export const parcels:Parcel[] = [
  block('University Campus','academic',-80.8,-8.2,-46.6,11.8),
  block('University Upper Campus','academic',-63.2,-21.7,-27.4,-14.5),
  block('University Lower Campus','academic',-80.8,18.2,-46.6,29.1),
  block('University Sports Complex','park',-98.48,-8.39,-86.52,28.98),
  block('University Dormitories','residential',-115.48,-8.39,-103.52,28.98),
  block('Westside North','commercial',-115.48,-95.89,-103.52,-68.11),
  block('Power Station','technology',-115.48,-128.0,-86.52,-102.11),
  block('Solar Power Farm','technology',-81.48,-128.0,-58.03,-102.11),
  block('Central Rail & Subway','civic',-53.97,-128.0,-27.52,-102.11),
  block('Northside West','residential',-81.48,-95.89,-66.03,-68.11),
  block('Northside Center North','commercial',-61.97,-95.89,-46.03,-84.03),
  block('Northside Center South','commercial',-61.97,-79.97,-46.03,-68.11),
  block('Northside East North','technology',-41.97,-95.89,-27.52,-84.03),
  block('Northside East South','technology',-41.97,-79.97,-27.52,-68.11),
  block('Library and Research Lab','academic',-41.7,-8.2,-19.5,5.34),
  block('Scholars Park','park',-41.7,5.34,-19.5,11.9),
  {name:'City Medical Center',type:'civic',outline:[[-22.4,-23],[-5.3,-23],[-4.7,-15],[-21.9,-14.6],[-23,-17]]},
  block('Airport Avenue homes','residential',0.8,-22.8,35.4,-14.6),
  block('Meridian Mall','commercial',40.6,-22.8,80.8,-14.65),
  block('Museum','civic',-14.5,-8.25,-4.5,11.9),
  {name:'Central Park',type:'park',outline:Array.from({length:32},(_,i):Point=>[18+Math.cos(i*Math.PI/16)*17.2,1.75+Math.sin(i*Math.PI/16)*10.5])},
  block('Horizon Planetarium','academic',-41.8,18.15,-19.5,29.1),
  block('Bayfront Mall','commercial',-14.7,17.75,17.45,29.1),
  block('Innovation Plaza','technology',22.7,18.15,35.4,29.1),
  block('Research campus','technology',40.7,-8.4,63.5,2.4),
  block('Cultural Center','civic',40.75,6.8,63.4,15.2),
  block('Aurelia','commercial',40.6,20.15,63.5,28.95),
  block('Celeres Stadium','park',-22.48,-128.0,6.48,-68.11),
  block('CBN Broadcast Center','commercial',-22.2,-61.6,-4.8,-47.8),
  block('NexaTech Systems','technology',0.8,-61.6,15.8,-47.8),
  block('Uptown Center East','commercial',20.2,-61.6,35.2,-47.8),
  block('Uptown Galleria','commercial',40.8,-61.6,80.8,-47.8),
  block('St. Claire Medical Center','civic',86.52,-61.89,98.48,-47.52),
  block('FreshStop 24/7','commercial',86.52,-42.48,98.48,-29.11),
  block('The Crestview Grand Hotel','commercial',103.52,-61.89,115.48,-29.11),
  {name:'Westside Academy',type:'academic',outline:[[-115.48,-61.89],[-103.52,-61.89],[-103.52,-35.97],[-86.52,-35.97],[-86.52,-14.61],[-115.48,-14.61]]},
  block('Maple Grove Village West','residential',-98.48,-95.89,-86.52,-68.11),
  block('Maple Grove Village East','residential',-81.48,-95.89,-66.03,-68.11),
  block('Willowbrook Park','park',-98.48,-61.89,-86.52,-40.03),
  block('City Waterworks','technology',-115.48,-95.89,-103.52,-68.11),
  block('Uptown West Towers','commercial',-22.2,-42.2,-4.8,-29.2),
  block('Malacañang City Hall','civic',0.8,-42.2,35.2,-29.2),
  block('Civic Services Plaza','civic',40.8,-42.2,80.8,-29.2),
  {name:'Lakeside Commons',type:'park',outline:[[-64,-48],[-58,-52],[-39,-52],[-31,-48],[-29,-39],[-30,-30],[-34,-27],[-63,-27],[-65,-31]]},
  {name:'Harbor Promenade',type:'park',outline:[[-116,34],[-67,34],[-47,34],[-37,36],[-24,35],[-13,35],[1,37],[15,36],[24,37],[25,39],[-66,39],[-116,39]]},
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

/** Celeres International: dual parallel runways (09L/27R & 09R/27L), parallel taxiways,
 *  a wide gate apron, a curved-roof terminal with a central concourse pier, and a landside forecourt. */
export const airport = {
  grounds:{west:12.2,east:114.8,north:-128.0,south:-68.3},
  runway:{at:[63.5,-107.6] as Point,size:[94,4.6] as Point},
  runway2:{at:[63.5,-99.0] as Point,size:[86,4.6] as Point},
  taxiway:[
    [[18.5,-103.3],[108.5,-103.3]],[[18.5,-94.2],[108.5,-94.2]],
    [[18.5,-107.6],[18.5,-94.2]],[[108.5,-107.6],[108.5,-94.2]],
    [[40,-103.3],[40,-94.2]],[[87,-103.3],[87,-94.2]],
    [[29,-94.2],[29,-92.0]],[[98,-94.2],[98,-92.0]],
  ] as [Point,Point][],
  taxiLoop:[[18.5,-94.2],[108.5,-94.2],[108.5,-107.6],[18.5,-107.6]] as Point[],
  apron:{at:[63.5,-88.6] as Point,size:[80,8.3] as Point},
  terminal:{at:[63.5,-79.8],size:[56,6.5],angle:0,access:[63.5,-66.01]} satisfies Site,
  tower:{at:[17.5,-81.0],size:[3.5,3.5],angle:0} satisfies Site,
  hangars:[
    {at:[106.5,-80.5],size:[12,8],angle:0},
    {at:[18.5,-73.0],size:[9,5],angle:0},
  ] satisfies Site[],
  parking:{at:[44.5,-70.9] as Point,size:[17,3.6] as Point},
  parkedPlane:[94.0,-88.6] as Point,
};
export const mall = {
  building:{at:[1.4,22.25],size:[30.8,8.1],angle:0,access:[1.4,30.71]} satisfies Site,
  grounds:{west:-14.6,east:17.4,north:17.75,south:28.99},
  parking:{at:[1.4,27.69] as Point,size:[31.2,2.5] as Point},
  drives:[[[-13.4,27.73],[-13.4,31.5]],[[16.2,27.73],[16.2,31.5]]] as [Point,Point][],
};

export const coast = {
  z:39.6,
  shoreline:[[-118,40.4],[-102,39.8],[-86,40.6],[-73,41.35],[-59,40.7],[-52,39.2],[-43,39.25],[-37,40.3],[-23,39.6],[69,39.6],[84,39.8],[102,40.2],[122,40.0]] as Point[],
  promenade:[[-116,38.8],[-102,38.3],[-86,39.0],[-70,39.6],[-58,39.1],[-52,37.75],[-43,37.75],[-37,38.8],[-28.5,38.4],[28.5,38.4],[64,38.3],[84,38.5],[102,38.9],[120,38.7]] as Point[],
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
  bounds:{west:-29.0,east:29.0,north:33.7,south:62.0},
  basin:[[-25.2,39.6],[25.2,39.6],[25.2,54.0],[21.8,57.6],[7.5,57.6],[7.5,61.0],[-7.5,61.0],[-7.5,57.6],[-21.8,57.6],[-25.2,54.0]] as Point[],
  // International Grand Marina breakwaters leaving a wide 15-unit harbor mouth.
  westArm:[[-29.0,39.6],[-25.2,39.6],[-25.2,54.0],[-21.8,57.6],[-7.5,57.6],[-7.5,61.0],[-23.2,61.0],[-29.0,55.6]] as Point[],
  eastArm:[[25.2,39.6],[29.0,39.6],[29.0,55.6],[23.2,61.0],[7.5,61.0],[7.5,57.6],[21.8,57.6],[25.2,54.0]] as Point[],
  pontoons:[
    // Outer West Pier & 3 finger docks
    {at:[-19.2,46.2] as Point,size:[1.1,13.2] as Point},
    {at:[-16.6,44.0] as Point,size:[4.2,0.8] as Point},
    {at:[-16.6,48.2] as Point,size:[4.2,0.8] as Point},
    {at:[-16.6,52.4] as Point,size:[4.2,0.8] as Point},
    // Inner West Pier & 2 finger docks
    {at:[-9.2,44.8] as Point,size:[1.1,10.4] as Point},
    {at:[-7.0,44.2] as Point,size:[3.6,0.8] as Point},
    {at:[-7.0,49.4] as Point,size:[3.6,0.8] as Point},
    // Inner East Pier & 2 finger docks
    {at:[9.2,44.8] as Point,size:[1.1,10.4] as Point},
    {at:[7.0,44.2] as Point,size:[3.6,0.8] as Point},
    {at:[7.0,49.4] as Point,size:[3.6,0.8] as Point},
    // Outer East Pier & 3 finger docks
    {at:[19.2,46.2] as Point,size:[1.1,13.2] as Point},
    {at:[16.6,44.0] as Point,size:[4.2,0.8] as Point},
    {at:[16.6,48.2] as Point,size:[4.2,0.8] as Point},
    {at:[16.6,52.4] as Point,size:[4.2,0.8] as Point},
  ],
  yachtBeam:2.55,
  fairway:[0.0,53.5] as Point,
  entrance:[0.0,61.5] as Point,
  sea:[0.0,66.0] as Point,
  berths:[
    {at:[-5.6,42.2] as Point,heading:-Math.PI/2,length:5.0,beam:1.8,kind:'yacht',turn:[-1.4,42.2] as Point},
    {at:[5.6,42.2] as Point,heading:Math.PI/2,length:4.8,beam:1.75,kind:'yacht',turn:[1.4,42.2] as Point},
    {at:[-5.6,46.8] as Point,heading:-Math.PI/2,length:3.4,beam:1.1,kind:'sail',turn:[-1.4,46.8] as Point},
    {at:[5.6,46.8] as Point,heading:Math.PI/2,length:3.8,beam:1.32,kind:'motor',turn:[1.4,46.8] as Point},
    {at:[-5.6,51.6] as Point,heading:-Math.PI/2,length:4.1,beam:1.4,kind:'motor',turn:[-1.4,51.6] as Point},
    {at:[5.6,51.6] as Point,heading:Math.PI/2,length:3.3,beam:1.05,kind:'sail',turn:[1.4,51.6] as Point},
  ],
  office:{at:[15.0,59.3],size:[6.8,2.2],angle:Math.PI} satisfies Site,
  warehouse:{at:[0.0,36.16],size:[11.4,4.35],angle:Math.PI,access:[0.0,33.98]} satisfies Site,
  service:{at:[-18.5,36.05],size:[6.2,4.1],angle:Math.PI,access:[-18.5,33.98]} satisfies Site,
  apron:{west:-28.2,east:28.2,north:34.06,south:39.6},
  cargoAt:[20.0,36.6] as Point,
  buoys:[[-6.8,62.2],[6.8,62.2]] as Point[],
};

export const groves:{at:Point;span:Point;count:number}[] = [
  {at:[-63,-43.5],span:[3.2,2.5],count:4},{at:[-42.5,-52.2],span:[9,0.8],count:5},
  {at:[-75,-42],span:[7,4],count:6},
  {at:[-34.1,-48.1],span:[5.1,2.2],count:5},{at:[-31.8,-36.2],span:[0.67,8.2],count:6},
  {at:[-52.7,-27.2],span:[15.3,0.6],count:6},{at:[-61.5,-31.35],span:[3.1,1.4],count:4},
  {at:[-27,-21.3],span:[3.5,0.65],count:3},{at:[-12.45,-22.75],span:[3.2,0.75],count:3},
  {at:[10.15,-13.7],span:[17.2,0.45],count:8},{at:[51.7,-13.7],span:[17.9,0.45],count:8},
  {at:[43,0.85],span:[3.15,0.35],count:4},
  {at:[-24.2,37.85],span:[4.2,0.55],count:3},
  {at:[28.2,38.4],span:[4.5,0.55],count:3},
  {at:[13.1,-98.0],span:[0.3,54.0],count:15},{at:[113.8,-98.0],span:[0.3,54.0],count:15},
];


export const publicSpaces = {
  scholarsPark:{at:[-30.925,8.3] as Point,type:'garden'},
  westPlayground:{at:[-60.55,27.68] as Point,type:'playground'},
  campusCourt:{at:[-28.4,-17.95] as Point,type:'court'},
  civicGarden:{at:[40.2,36.2] as Point,type:'garden'},
  lakeShelters:[[-59.3,-46.25],[-34.2,-44.15]] as Point[],
};
export const streetFurniture = {
  busStops:[[-29.2,13.2],[29.9,-13.75],[-50.5,13.05]] as Point[],
  signals:['market','research','forum','square','exchange','shorePort'],
  seasideBenches:[-110,-96,-82,-67,-54.7,-45.8,-30,29.5,39.5,53.5,74,88,104,116],
  lakesideTables:[[-61.0,-34.75],[-48.25,-50.25],[-33.2,-34.6]] as Point[],
  parkedCars:[[25.4,28.78],[59.45,33.75],[30.05,34.5]] as Point[],
};

export const walks:Point[][] = [
  [[52.05,28.8],[52.05,29.95]],
  [[-30.65,17.65],[-30.65,18.52]],
  [[-30.65,28.8],[-30.65,29.95]],
  [landmarks.library.access,[-19.1,5.34]],
  [[-25.35,4.15],[-25.35,12.35]],
  [landmarks.library.access,[-36.5,12.35]],
  [[-36.5,11.25],[-25.35,11.25]],
  [[-22.3,-23.5],[-20.15,-23.5],[-12.4,-23.5],[-10,-22.8]],
  [[1.4,26.01],[1.4,30.71]],
  [[-12.4,38.47],[0.5,38.47],[15.95,38.47]],
];
export const trafficLoops = [
  ['maple','museum','shoreMuseum','shoreHall','forum','elm','campus'],
  ['westEdge','westNorth','westTurn','lakeGate','campusGate','campus','maple'],
  ['campusGate','airportMid','airportEast','uptownEast','uptownCenter','uptownMid','uptownWest'],
  ['central','ovalNE','techTop','ovalSE','mall','ovalSW','downtownWest','ovalNW'],
  ['techTop','ovalSE','exchange','worksTop','worksEnd','techEnd'],
  ['mall','ovalSW','square','forum','shoreHall','shoreMarket','shoreMall'],
  ['elm','forum','square','ovalSW','downtownWest','ovalNW','market'],
  ['research','ovalNE','techTop','techEnd','eastEdge'],
];

/** Render-only streets in the terrain padding. They never enter the interactive road graph. */
const westBackdrop=-84,eastBackdrop=84;
const fullSideStreets=[westBackdrop,-118,118];
export const backgroundRoads:{points:[Point,Point];kind:RoadClass}[] = [
  ...fullSideStreets.map((x):{points:[Point,Point];kind:RoadClass}=>({points:[[x,-130],[x,31.5]],kind:'collector'})),
  {points:[[-101,-99],[-101,-38]],kind:'collector'},
  {points:[[-101,-11.5],[-101,31.5]],kind:'collector'},
  {points:[[-101,-38],[-84,-38]],kind:'local'},
  ...[eastBackdrop,101].map((x):{points:[Point,Point];kind:RoadClass}=>({points:[[x,-65],[x,31.5]],kind:'collector'})),
  {points:[[-120,-99],[-25,-99]],kind:'avenue'},
  {points:[nodes.airportWest,[-25,-130]],kind:'collector'},
  {points:[nodes.northAirportGateN,[9,-130]],kind:'collector'},
  {points:[nodes.northWest,[-120,-65]],kind:'avenue'},
  {points:[nodes.northEnd,[120,-65]],kind:'avenue'},
  {points:[nodes.uptownEnd,[101,-45]],kind:'collector'},
  {points:[[118,-45],[120,-45]],kind:'collector'},
  {points:[nodes.westEdge,[-120,nodes.westEdge[1]]],kind:'avenue'},
  {points:[nodes.westSouth,[-84,nodes.westSouth[1]]],kind:'avenue'},
  {points:[[-118,nodes.westSouth[1]],[-120,nodes.westSouth[1]]],kind:'avenue'},
  {points:[nodes.shoreWest,[-120,nodes.shoreWest[1]]],kind:'collector'},
  ...(['airportEnd','eastEdge','techEnd','worksEnd','shoreEast'] as const).map((id,i):{points:[Point,Point];kind:RoadClass}=>({
    points:[nodes[id],[120,nodes[id][1]]],kind:i<2?'avenue':i<4?'local':'collector',
  })),
  {points:[[-56,-130],[-56,-99]],kind:'local'},
  {points:[[-64,-99],[-64,-65]],kind:'local'},
  {points:[[-44,-99],[-44,-65]],kind:'local'},
  {points:[[-64,-82],[-25,-82]],kind:'local'},
];

const residentialBackdrop:SupportKind[]=['apartments','mixed','urban','apartments','highrise','hotel'];
const commercialBackdrop:SupportKind[]=['skyscraper','office','hotel','tower','apartments','mixed'];
const commercialCompact:SupportKind[]=['highrise','urban','storefront','highrise','urban','cafe'];
const eastSouthCompact:SupportKind[]=['storefront','cottage','cafe','mews','storefront','cottage'];
const northUrban:SupportKind[]=['skyscraper','highrise','apartments','tower','highrise','office'];
const westRows=[-89,-78,-55,-41.5,-34.2,-26.5,-19.0,-5.2,0.8,9.96,21.2,26.4,36.5];
export const backgroundBuildings:Support[] = [
  // West outer column (-109.5): North towers, Central City Waterworks, South residences
  // West outer column (-109.5): North City Waterworks, Central Verdant CleanTech, South residences
  {at:[-109.5,-82.0],kind:'waterworks',variant:0},
  // Westside Academy (L-shaped Collegiate K-12 Mega-Campus: West column + merged lower Willowbrook lot)
  {at:[-109.5,-38.25],kind:'schoolcampus',variant:0},
  // Maple Grove Village West (x = -98.5..-86.5, z = -95.9..-68.1)
  {at:[-92.5,-82.0],kind:'villagewest',variant:0},
  // Willowbrook Park (upper-half botanical park north of Westside Academy's east wing: x = -98.5..-86.5, z = -61.9..-40.0)
  {at:[-92.5,-50.96],kind:'willowbrookpark',variant:0},
  // Merged Top-Left Horizon Mega-Plot: Electrical Power Station
  {at:[-101.0,-107.8],kind:'powerstation',variant:0},
  // Merged West Campus Mega-Plots (west of University): Sports Complex & University Dormitories
  {at:[-92.5,10.3],kind:'sportscomplex',variant:0},
  {at:[-109.5,10.3],kind:'dormitories',variant:0,angle:Math.PI/2},
  ...solanaColumn(92.5,1),
  ...solanaColumn(109.5,2),
  // The Crestview Grand Hotel (merged mega-plot east of St. Claire Medical Center & FreshStop 24/7)
  {at:[109.5,-45.5],kind:'grandhotel',variant:0},
  {at:[92.5,-18.75],kind:'firestation',variant:0},
  {at:[109.5,-18.75],kind:'police',variant:0},
  // Coastal Wind Farm along the waterfront directly in front (south) of Solana District
  ...[85.5,91.2,96.9,102.6,108.3,114.0,119.7].map((x):Support=>({at:[x,36.5],kind:'windturbine',variant:0,angle:Math.PI})),
  // Private Hospital (east of Uptown Galleria, x = 86.5..98.5, z = -61.9..-47.5)
  {at:[92.5,-54.7],kind:'privatehospital',variant:0},
  // FreshStop 24/7 Market (directly south / in front of St. Claire Medical Center)
  {at:[92.5,-35.8],kind:'freshstop',variant:0},
  // Far-North horizon energy & transit blocks (z = -116..-99)
  {at:[-69.75,-107.8],kind:'solarplant',variant:0},
  {at:[-40.75,-108.5],kind:'trainstation',variant:0},
];

export const backgroundGroves:typeof groves = [
  ...[-96,-80,79,99].flatMap((x,i)=>
    (x===99?[-83,-44,-29,-13]:x>0?[-83,-59,-44,-29,-13]:x===-96?[-13]:[-59,-44,-29,-13,2.4,15.3,27.6]).map((z,j):typeof groves[number]=>({
      at:[x+(j%2===0?0.6:-0.8),z+(i%2)*1.25],span:[2.9,1.3],count:2+j%2,
    })),
  ),
];
