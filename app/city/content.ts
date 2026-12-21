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
  { id:'house', name:'Villa', section:'About Me', district:'Residential', height:6.8, topics:['Background','Interests','Career aspirations'], description:'I’m Anthony L. Celeres, a computer science student, developer, and researcher.' },
  { id:'university', name:'University', section:'Education', district:'Academic', height:14.4, topics:['Academic background','Degree and coursework','Milestones'] },
  { id:'office', name:'Office Tower', section:'Experience', district:'Business', height:21.9, topics:['Internships and employment','Freelance and client projects','Professional responsibilities'] },
  { id:'workshop', name:'Workshop', section:'Skills', district:'Technology', height:7.2, topics:['Programming languages','Frameworks','Development tools'] },
  { id:'library', name:'Library', section:'Publications', district:'Academic', height:8.8, topics:['Articles and tutorials','Documentation','Learning resources'] },
  { id:'hall', name:'City Hall', section:'Leadership', district:'Civic', height:9.8, topics:['Leadership roles','Organizations and student governance','Community involvement'] },
  { id:'innovation', name:'Innovation Center', section:'Projects', district:'Technology', height:8.0, topics:['Web and mobile applications','Open source','Demos and technical implementations'] },
  { id:'museum', name:'Museum', section:'Achievements', district:'Civic', height:10.6, topics:['Awards and recognition','Certifications','Competitions'] },
  { id:'post', name:'Post Office', section:'Contact', district:'Civic', height:8.0, topics:['Email','GitHub','LinkedIn','Collaborations'] },
  { id:'park', name:'Central Park', section:'Interests', district:'Public', height:4.8, topics:['Hobbies','Personal interests'] },
] as const;

export const places = portfolio.map(place=>{
  const site=landmarks[place.id];
  return {...place,x:site.at[0],z:site.at[1],angle:site.angle,footprint:site.size};
});

export type Place = typeof places[number];
export type PlaceId = Place['id'];
