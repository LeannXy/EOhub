export interface VendorPackageRecord {
  id: string;
  name: string;
  category: string;
  contents: string[];
  description: string;
  price: number;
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
  thumbnailUrl: string | null;
  supportingImageUrls: string[];
  isActive?: boolean;
}
