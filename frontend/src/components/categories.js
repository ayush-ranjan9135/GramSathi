import {
  LuBell, LuCalendarDays, LuCircleDot, LuConstruction, LuDroplets, LuHardHat, LuLightbulb, LuMegaphone, LuRecycle,
} from 'react-icons/lu';

export const COMPLAINT_CATEGORIES = ['Water', 'Road', 'Electricity', 'Sanitation', 'Other'];

export const COMPLAINT_ICONS = {
  Water: LuDroplets, Road: LuConstruction, Electricity: LuLightbulb, Sanitation: LuRecycle, Other: LuCircleDot,
};

export const NOTIFICATION_ICONS = {
  Complaint: LuMegaphone, Event: LuCalendarDays, Project: LuHardHat, Announcement: LuBell, General: LuBell,
};
