import type { LucideIcon } from "lucide-react";
import { Building2, PartyPopper, UtensilsCrossed } from "lucide-react";

export type EventComponent = {
  id: string;
  name: string;
  icon: LucideIcon;
  vendor: string;
  serviceLevel: string;
  serviceLevels: string[];
  vendorOptions: string[];
  vendorCost: number;
  operationalCost: number;
  sellingPrice: number;
  expanded: boolean;
};

export const clientBudget = 100_000_000;

export const initialEventComponents: EventComponent[] = [
  {
    id: "venue",
    name: "Venue",
    icon: Building2,
    vendor: "Ritz Carlton Mega Kuningan",
    serviceLevel: "Grand Ballroom - Full Day (Premium)",
    serviceLevels: [
      "Grand Ballroom - Full Day (Premium)",
      "Junior Ballroom - Half Day",
    ],
    vendorOptions: [
      "Ritz Carlton Mega Kuningan",
      "Hotel Indonesia Kempinski",
      "The Langham Jakarta",
    ],
    vendorCost: 38_000_000,
    operationalCost: 2_000_000,
    sellingPrice: 45_000_000,
    expanded: true,
  },
  {
    id: "catering",
    name: "Catering",
    icon: UtensilsCrossed,
    vendor: "Alila Catering Co.",
    serviceLevel: "Gala Dinner - 500 pax",
    serviceLevels: ["Gala Dinner - 500 pax", "Premium Buffet - 500 pax"],
    vendorOptions: [
      "Alila Catering Co.",
      "Plataran Catering",
      "The Ritz-Carlton Catering",
    ],
    vendorCost: 35_000_000,
    operationalCost: 2_000_000,
    sellingPrice: 42_000_000,
    expanded: false,
  },
  {
    id: "decoration",
    name: "Decoration",
    icon: PartyPopper,
    vendor: "",
    serviceLevel: "Cyberpunk LED Experience",
    serviceLevels: [
      "Cyberpunk LED Experience",
      "Modern Gala Styling",
      "Minimalist Corporate",
    ],
    vendorOptions: [
      "Neon Studio Decor",
      "Lumiere Event Design",
      "Vivid Production",
    ],
    vendorCost: 5_000_000,
    operationalCost: 1_000_000,
    sellingPrice: 11_500_000,
    expanded: false,
  },
];
