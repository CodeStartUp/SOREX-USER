export type Company = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  phone?: string;
  email?: string;
  website?: string;
  city?: string;
  status?: string;
  images?: string[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  sortOrder?: number;
  status?: string;
};

export type ProductSpec = { label: string; value: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  companyId: string;
  companyName: string;
  categoryId: string;
  categoryName: string;
  description: string;
  keywords: string[];
  priceMinMinor: number | null;
  priceMaxMinor: number | null;
  priceOnRequest: boolean;
  unit: string;
  minOrderQty?: number;
  images: string[];
  specs?: ProductSpec[];
  status: "draft" | "published" | "archived";
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type EnquiryItem = {
  productId: string;
  slug: string;
  name: string;
  companyId: string;
  companyName: string;
  priceMinMinor: number | null;
  priceMaxMinor: number | null;
  priceOnRequest: boolean;
  unit: string;
  qty: number;
  note?: string;
};

export type StoredItem = {
  productId: string;
  slug: string;
  qty: number;
  note?: string;
};
