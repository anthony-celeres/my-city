import { BookOpen, BriefcaseBusiness, Building2, Construction, FlaskConical, GraduationCap, House, Landmark, Lightbulb, Mail, MapPin, Trees, Trophy, Wrench } from 'lucide-react';
import type { PlaceId } from './content';

export const placeIcons = {
  house:House, university:GraduationCap, lab:FlaskConical, office:BriefcaseBusiness,
  workshop:Wrench, library:BookOpen, hall:Landmark, innovation:Lightbulb, museum:Trophy,
  post:Mail, park:Trees, kiosk:MapPin, construction:Construction,
} satisfies Record<PlaceId, typeof Building2>;
