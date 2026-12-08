export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Where the can itself sits inside a can render, as fractions of the image.
 * The renders also contain empty space and a baked drop shadow, so layout
 * uses this box to centre the can and seat it on its floor shadow.
 */
export interface CanBody {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CanImageAsset extends ImageAsset {
  body: CanBody;
}

export interface NavItem {
  label: string;
  href: string;
}

export type SocialPlatform = "facebook" | "instagram" | "x" | "linkedin";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  href: string;
}

/** Visual tier of a can in the product line-up. */
export type ProductSize = "sm" | "md" | "lg";

export interface Product {
  id: string;
  name: string;
  tagline: string;
  price: number;
  image: CanImageAsset;
  size: ProductSize;
  /** The featured product is where the travelling can lands. */
  featured?: boolean;
}

/** Sections the travelling can visits, in scroll order. */
export type CanSlotName = "hero" | "about" | "products";
export type CanOrientation = "horizontal" | "vertical";
