import { landmarks } from './master-plan';

export const districts = {
  Residential: '#d99b55',
  Academic: '#83a7f0',
  Technology: '#64d2ba',
  Business: '#ba9ee8',
  Civic: '#ee967c',
  Public: '#98c77b',
};

const portfolio = [
  { id:'house', name:'Celeres Villa', section:'About Me', district:'Residential', height:6.6, topics:['Background','Interests','Career aspirations'], description:'I’m Anthony L. Celeres, a computer science student, developer, and researcher.' },
  { id:'university', name:'University', section:'Education', district:'Academic', height:11.8, topics:['Academic background','Degree and coursework','Milestones'] },
  { id:'lab', name:'Research Lab', section:'Research', district:'Technology', height:8.2, topics:['Undergraduate thesis','Algorithms','Research interests and experiments'] },
  { id:'office', name:'Office Tower', section:'Experience', district:'Business', height:20.2, topics:['Internships and employment','Freelance and client projects','Professional responsibilities'] },
  { id:'workshop', name:'Workshop', section:'Skills', district:'Technology', height:6.3, topics:['Programming languages','Frameworks','Development tools'] },
  { id:'library', name:'Library', section:'Publications', district:'Academic', height:6.8, topics:['Articles and tutorials','Documentation','Learning resources'] },
  { id:'hall', name:'City Hall', section:'Leadership', district:'Civic', height:9.8, topics:['Leadership roles','Organizations and student governance','Community involvement'] },
  { id:'innovation', name:'Innovation Center', section:'Projects', district:'Technology', height:7.8, topics:['Web and mobile applications','Open source','Demos and technical implementations'] },
  { id:'museum', name:'Museum', section:'Achievements', district:'Civic', height:7.8, topics:['Awards and recognition','Certifications','Competitions'] },
  { id:'post', name:'Post Office', section:'Contact', district:'Civic', height:6.5, topics:['Email','GitHub','LinkedIn','Collaborations'] },
  { id:'park', name:'Central Park', section:'Interests', district:'Public', height:3.4, topics:['Hobbies','Personal interests'] },
  { id:'kiosk', name:'Information Kiosk', section:'Résumé', district:'Public', height:3.2, topics:[] },
  { id:'construction', name:'Construction Site', section:'In Development', district:'Technology', height:3.4, topics:['Work in progress'] },
] as const;

export const places = portfolio.map(place=>{
  const site=landmarks[place.id];
  return {...place,x:site.at[0],z:site.at[1],angle:site.angle,footprint:site.size};
});

export type Place = typeof places[number];
export type PlaceId = Place['id'];
export const resumePath = '/anthony-celeres-profile.pdf';
