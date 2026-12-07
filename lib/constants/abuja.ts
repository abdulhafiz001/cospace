export interface AbujaDistrict {
  id: string;
  name: string;
  zone: "CENTRAL" | "NORTH_WEST" | "AIRPORT_SOUTH" | "OUTER";
  avgRentAnnual: number; // in NGN
  popularFor: string;
}

export const ABUJA_DISTRICTS: AbujaDistrict[] = [
  { id: "wuse-2", name: "Wuse II", zone: "CENTRAL", avgRentAnnual: 2800000, popularFor: "Nightlife, Cafes, Tech Hubs, Young Professionals" },
  { id: "wuse", name: "Wuse Zone 1-7", zone: "CENTRAL", avgRentAnnual: 2200000, popularFor: "Commercial Center, Transit Accessibility" },
  { id: "maitama", name: "Maitama", zone: "CENTRAL", avgRentAnnual: 4500000, popularFor: "Diplomatic Enclave, High Security, Luxury" },
  { id: "asokoro", name: "Asokoro", zone: "CENTRAL", avgRentAnnual: 4200000, popularFor: "Quiet, Government & Diplomatic Residences" },
  { id: "garki", name: "Garki (Area 1-11)", zone: "CENTRAL", avgRentAnnual: 1800000, popularFor: "Civil Servants, Affordable Central Housing" },
  { id: "utako", name: "Utako", zone: "CENTRAL", avgRentAnnual: 2000000, popularFor: "Interstate Travel Hub, Modern Apartments" },
  { id: "jabi", name: "Jabi", zone: "NORTH_WEST", avgRentAnnual: 2400000, popularFor: "Jabi Lake, Recreation, Expat-friendly" },
  { id: "gwarinpa", name: "Gwarinpa Estate", zone: "NORTH_WEST", avgRentAnnual: 1700000, popularFor: "Largest Estate, Self-Contained, 3rd Ave Life" },
  { id: "jahi", name: "Jahi", zone: "NORTH_WEST", avgRentAnnual: 2100000, popularFor: "Upcoming Residential, Proximity to Next Cash & Carry" },
  { id: "katampe", name: "Katampe Extension", zone: "NORTH_WEST", avgRentAnnual: 2600000, popularFor: "Hill Views, Diplomatic Zone B, Serene" },
  { id: "kubwa", name: "Kubwa", zone: "NORTH_WEST", avgRentAnnual: 950000, popularFor: "NYSC Camp, Budget-Friendly, Rail Line" },
  { id: "lugbe", name: "Lugbe (FHA & Airport Rd)", zone: "AIRPORT_SOUTH", avgRentAnnual: 850000, popularFor: "Airport Road, High Value for Money, Students" },
  { id: "lokogoma", name: "Lokogoma", zone: "AIRPORT_SOUTH", avgRentAnnual: 1300000, popularFor: "Gated Estates, Peace, Family & Young Pros" },
  { id: "apo", name: "Apo (Legislative & Resettlement)", zone: "AIRPORT_SOUTH", avgRentAnnual: 1500000, popularFor: "Artisan Hub, Fast Growing, Easy Access" },
  { id: "gudu", name: "Gudu", zone: "AIRPORT_SOUTH", avgRentAnnual: 1900000, popularFor: "Commercial, Closeness to Area 1 and Apo" },
  { id: "mpape", name: "Mpape", zone: "OUTER", avgRentAnnual: 750000, popularFor: "Crush Rock, Low Cost, Scenic Hills" },
  { id: "dawaki", name: "Dawaki", zone: "NORTH_WEST", avgRentAnnual: 1400000, popularFor: "Suburban Peace, Close to Gwarinpa" }
];

export const ABUJA_ZONES = {
  CENTRAL: ["Wuse II", "Wuse Zone 1-7", "Maitama", "Asokoro", "Garki (Area 1-11)", "Utako"],
  NORTH_WEST: ["Jabi", "Gwarinpa Estate", "Jahi", "Katampe Extension", "Kubwa", "Dawaki"],
  AIRPORT_SOUTH: ["Lugbe (FHA & Airport Rd)", "Lokogoma", "Apo (Legislative & Resettlement)", "Gudu"],
  OUTER: ["Mpape"]
} as const;

export interface SafeLandmark {
  id: string;
  name: string;
  district: string;
  address: string;
  category: "MALL" | "CAFE" | "PUBLIC_PARK" | "COMMERCIAL";
  verificationBadge: string;
}

export const SAFE_MEETUP_LANDMARKS: SafeLandmark[] = [
  {
    id: "jabi-lake-mall",
    name: "Jabi Lake Mall (Food Court / Main Entrance)",
    district: "Jabi",
    address: "Bala Sokoto Way, Jabi Lake, Abuja",
    category: "MALL",
    verificationBadge: "CCTV & Security Monitored"
  },
  {
    id: "ceddi-plaza",
    name: "Ceddi Plaza (Atrium Cafe)",
    district: "Central Business District",
    address: "264 Tafawa Balewa Way, CBD, Abuja",
    category: "MALL",
    verificationBadge: "24/7 Building Security"
  },
  {
    id: "silverbird-sec",
    name: "Silverbird Entertainment Centre",
    district: "Central Business District",
    address: "Plot 1161, Memorial Close, By Musa Yar'adua Centre, CBD, Abuja",
    category: "MALL",
    verificationBadge: "High Footfall & Security"
  },
  {
    id: "h-medix-wuse2",
    name: "H-Medix Wuse II (Bakery & Pharmacy Cafe)",
    district: "Wuse II",
    address: "Adetokunbo Ademola Crescent, Wuse II, Abuja",
    category: "CAFE",
    verificationBadge: "Public Landmark"
  },
  {
    id: "gwarinpa-3rd-ave-hub",
    name: "The Bunk Cafe / 3rd Avenue Shopping Complex",
    district: "Gwarinpa Estate",
    address: "3rd Avenue, Gwarinpa, Abuja",
    category: "CAFE",
    verificationBadge: "Popular Daytime Spot"
  },
  {
    id: "millennium-park",
    name: "Millennium Park (Main Gate Plaza)",
    district: "Maitama",
    address: "5 Usuma St, Three Arms Zone, Maitama, Abuja",
    category: "PUBLIC_PARK",
    verificationBadge: "Open Public Space"
  },
  {
    id: "lugbe-total-filling-station",
    name: "TotalEnergies Service Station (FHA Junction)",
    district: "Lugbe (FHA & Airport Rd)",
    address: "Airport Road, FHA Junction, Lugbe, Abuja",
    category: "COMMERCIAL",
    verificationBadge: "Well-Lit Transit Hub"
  }
];

export const HOBBIES_LIST = [
  "Tech & Coding",
  "Cooking & Meal Prep",
  "Gym & Fitness",
  "Reading & Literature",
  "Football & Premier League",
  "Gaming (PS5 / PC)",
  "Photography & Content",
  "Movies & Netflix",
  "Music & Afrobeat",
  "Board Games & Chess",
  "Entrepreneurship",
  "Fashion & Styling",
  "Faith & Fellowship",
  "Travel & Road Trips",
  "Arts & Painting"
];

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(amount).replace("NGN", "₦").trim();
}

export function formatShortNaira(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `₦${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    const thousands = amount / 1_000;
    return `₦${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(0)}k`;
  }
  return `₦${amount}`;
}
