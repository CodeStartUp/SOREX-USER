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

/** One top-of-page advertisement slide: image plus optional destination. */
export type HomepageAd = { src: string; href?: string; alt?: string };

/** Staff-editable homepage copy and hero media, stored at settings/homepage. */
export type HomepageSettings = {
  headline?: string;
  subcopy?: string;
  heroImages?: string[];
  heroCaption?: string;
  ads?: HomepageAd[];
};

export type ProductSpec = { label: string; value: string; options?: string[] };

/** A selectable option group such as "Size" or "Colour". */
export type VariantGroup = { name: string; options: string[] };

export type Product = {
  id: string;
  slug: string;
  name: string;
  companyId: string;
  companyName: string;
  categoryId: string;
  categoryName: string;
  description: string;
  details?: string;
  features?: string[];
  keywords: string[];
  priceMinMinor: number | null;
  priceMaxMinor: number | null;
  priceOnRequest: boolean;
  unit: string;
  minOrderQty?: number;
  images: string[];
  specs?: ProductSpec[];
  variantGroups?: VariantGroup[];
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
  variants?: Record<string, string>;
};

export type StoredItem = {
  key: string;
  productId: string;
  slug: string;
  qty: number;
  note?: string;
  variants?: Record<string, string>;
};
