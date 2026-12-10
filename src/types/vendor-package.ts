export interface VendorPackageRecord {
  id: string;
  name: string;
  category: string;
  contents: string[];
  description: string;
  price: number;
  depositPercentage: number;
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
  depositPercentage: number;
  capacity: number;
  thumbnailUrl: string | null;
  supportingImageUrls: string[];
  isActive?: boolean;
}

export interface PublicVendorPackage {
  id: string;
<<<<<<< HEAD
  isDemo?: boolean;
  demoRating?: number;
  demoReviewCount?: number;
  averageRating?: number | null;
  reviewCount?: number;
  reviews?: PublicPackageReview[];
=======
  accountType: "VENDOR" | "PARTNER";
>>>>>>> f356c5b95d0c72caff868235eca36efbc595fb0d
  name: string;
  category: string;
  description: string;
  price: number;
  basePrice: number;
  depositPercentage: number;
  depositAmount: number;
  partnerPackages: { name: string; businessName: string; price: number; depositPercentage: number }[];
  capacity: number;
  contents: string[];
  thumbnailUrl: string | null;
  supportingImageUrls: string[];
  createdAt: string;
  vendorName: string;
  vendorUsername: string;
  city: string | null;
}

export interface PublicPackageReview {
  id: string;
  customerName: string;
  packageName: string;
  eventName: string;
  rating: number;
  review: string;
  vendorReply: string | null;
  createdAt: string;
}

export interface PublicVendorProfile {
  username: string;
  accountType: "VENDOR" | "PARTNER";
  businessName: string;
  businessCategory: string;
  customCategory: string | null;
  city: string | null;
  postalCode: string | null;
  country: string;
  businessAddress: string | null;
  businessPhone: string | null;
  website: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  description: string | null;
  verifiedAt: string | null;
  joinedAt: string;
  activePackageCount: number;
  acceptedOrderCount: number;
  averageRating: number | null;
  reviewCount: number;
  reviews: PublicPackageReview[];
  packages: PublicVendorPackage[];
}

export interface PublicBusinessDirectoryEntry {
  username: string;
  businessName: string;
  accountType: "VENDOR" | "PARTNER";
  category: string;
  city: string | null;
  description: string | null;
  joinedAt: string;
  productCount: number;
  products: {
    id: string;
    name: string;
    category: string;
    thumbnailUrl: string | null;
    supportingImageUrls: string[];
  }[];
}
