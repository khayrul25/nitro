import type { CanBody, CanImageAsset, Product } from "@/types";

/*
 * Can body boxes, measured from the opaque pixels of each render. The other
 * four renders share one framing; the green can is framed slightly tighter.
 */
const RANGE_BODY: CanBody = {
  left: 0.0117,
  top: 0.1256,
  width: 0.6977,
  height: 0.7573,
};

/** The green can is the hero of the page: it travels between sections. */
export const HERO_CAN: CanImageAsset = {
  src: "/images/can-3.png",
  width: 979,
  height: 2469,
  alt: "Nitro Green energy drink can",
  body: { left: 0.0123, top: 0.1349, width: 0.7692, height: 0.8149 },
};

/** One `sizes` value for every instance of the hero can so they share a file. */
export const HERO_CAN_SIZES = "42vw";

export const PRODUCTS: readonly Product[] = [
  {
    id: "eng",
    name: "Nitro Eng",
    tagline: "High intensity",
    price: 10.58,
    size: "sm",
    image: {
      src: "/images/can-1.png",
      width: 705,
      height: 1734,
      alt: "Nitro Eng energy drink can",
      body: RANGE_BODY,
    },
  },
  {
    id: "red",
    name: "Nitro Red",
    tagline: "High intensity",
    price: 11,
    size: "md",
    image: {
      src: "/images/can-2.png",
      width: 833,
      height: 2048,
      alt: "Nitro Red energy drink can",
      body: RANGE_BODY,
    },
  },
  {
    id: "green",
    name: "Nitro Green",
    tagline: "High intensity",
    price: 12,
    size: "lg",
    featured: true,
    image: HERO_CAN,
  },
  {
    id: "sky",
    name: "Nitro Sky",
    tagline: "High intensity",
    price: 11,
    size: "md",
    image: {
      src: "/images/can-4.png",
      width: 833,
      height: 2048,
      alt: "Nitro Sky energy drink can",
      body: RANGE_BODY,
    },
  },
  {
    id: "blue",
    name: "Nitro Blue",
    tagline: "High intensity",
    price: 10.58,
    size: "sm",
    image: {
      src: "/images/can-5.png",
      width: 705,
      height: 1734,
      alt: "Nitro Blue energy drink can",
      body: RANGE_BODY,
    },
  },
];
