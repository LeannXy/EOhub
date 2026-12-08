export const VENDOR_SERVICE_OPTIONS = [
  'Wedding Planner / Organizer',
  'Event Organizer',
  'Catering',
  'Dekorasi & Florist',
  'Fotografi & Videografi',
  'Venue',
  'Sound System & Lighting',
  'MC & Entertainment',
  'Photobooth',
  'Makeup & Busana',
  'Undangan & Souvenir',
  'Transportasi',
] as const;

export type VendorService = (typeof VENDOR_SERVICE_OPTIONS)[number];