import { BookOpen, BriefcaseBusiness, Building2, Construction, GraduationCap, House, Landmark, Lightbulb, Mail, Trees, Trophy, Wrench } from 'lucide-react';
import type { PlaceId } from './content';

export const placeIcons = {
  house:House, university:GraduationCap, office:BriefcaseBusiness,
  workshop:Wrench, library:BookOpen, hall:Landmark, innovation:Lightbulb, museum:Trophy,
  post:Mail, park:Trees, construction:Construction,
} satisfies Record<PlaceId, typeof Building2>;
