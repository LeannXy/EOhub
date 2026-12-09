export interface VendorPackageRecord {
  id: string;
  name: string;
  category: string;
  contents: string[];
  description: string;
  price: number;
  capacity: number;
  thumbnailUrl: string | null;
  supportingImageUrls: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VendorPackageInput {
  name: string;
  category: string;
  contents: string[];
  description: string;
  price: number;
  capacity: number;
  thumbnailUrl: string | null;
  supportingImageUrls: string[];
  isActive?: boolean;
}

export interface PublicVendorPackage {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  capacity: number;
  contents: string[];
  thumbnailUrl: string | null;
  supportingImageUrls: string[];
  createdAt: string;
  vendorName: string;
  vendorUsername: string;
  city: string | null;
}

export interface PublicVendorProfile {
  username: string;
  accountType: "VENDOR" | "PARTNER";
  businessName: string;
  businessCategory: string;
  customCategory: string | null;
  city: string | null;
  country: string;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  description: string | null;
  verifiedAt: string | null;
  joinedAt: string;
  activePackageCount: number;
  acceptedOrderCount: number;
  packages: PublicVendorPackage[];
}
