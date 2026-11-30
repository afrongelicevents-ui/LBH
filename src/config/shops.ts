/** Material categories for LBH Shops (labels: shops.cat.<key>). Same list as the database check. */
export const SHOP_CATEGORIES = [
  "cement",
  "bricks",
  "sand_stone",
  "steel",
  "roofing",
  "timber",
  "plumbing",
  "electrical",
  "paint",
  "tiles",
  "doors_windows",
  "hardware",
] as const;
export type ShopCategory = (typeof SHOP_CATEGORIES)[number];

export const SHOP_ORDER_STATUSES = ["placed", "assigned", "changed", "bought", "cancelled"] as const;
export type ShopOrderStatus = (typeof SHOP_ORDER_STATUSES)[number];

/** One shop per order; at most this many lines. */
export const SHOP_ORDER_MAX_LINES = 40;

/** Photo for each material type (free Pexels photos in /public/images/shops). */
export function shopCatImage(category: string): string {
  return (SHOP_CATEGORIES as readonly string[]).includes(category) ? `/images/shops/${category}.jpg` : "/images/shops/hardware.jpg";
}

/** A cover photo for a shop card until shops upload their own. */
const SHOP_COVERS = ["/images/shops/shop-1.jpg", "/images/shops/shop-2.jpg", "/images/shops/hero.jpg"];
export function shopCoverImage(slug: string): string {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SHOP_COVERS[h % SHOP_COVERS.length];
}

export const SHOPS_HERO_IMAGE = "/images/shops/hero.jpg";
