/**
 * Shapes returned by kalivo-backend's /api/buyer routes. Dates arrive as ISO
 * strings over HTTP, never as Date objects.
 */

export interface SellerSummary {
  _id: string;
  name: string;
  avatar?: string;
  city?: string;
  state?: string;
}

export type ArtworkStatus = 'active' | 'reserved' | 'sold';

export interface Artwork {
  _id: string;
  title: string;
  artistName: string;
  category: string;
  medium?: string;
  dimensions?: string;
  year?: string | number;
  description?: string;
  condition?: string;
  certificateNumber?: string;
  price: number;
  imageUrl: string;
  additionalImages?: string[];
  certificateUrl?: string;
  videoUrl?: string;
  videos?: Array<{ url: string; caption?: string }>;
  location?: string;
  status: ArtworkStatus;
  sellerId?: SellerSummary | null;
  createdAt: string;
  updatedAt?: string;
  isAvailable?: boolean;
  /** A hold that belongs to this signed-in buyer, not to another shopper. */
  heldByMe?: boolean;
  isSaved?: boolean;
  isInCart?: boolean;
  openOffer?: OpenOfferSummary | null;
}

export interface OpenOfferSummary {
  id: string;
  amountUsd: number;
  counterAmountUsd?: number | null;
  status: OfferStatus;
  expiresAt?: string | null;
  acceptedPriceUsd?: number | null;
  acceptedExpiresAt?: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface Facets {
  categories: Array<{ value: string; count: number; imageUrl?: string }>;
  mediums: Array<{ value: string; count: number }>;
  years: Array<{ value: string; count: number }>;
  priceRange: { min: number; max: number };
}

/** An admin-managed "Shop by category" tile from the metadata service. */
export interface CategoryTile {
  _id: string;
  label: string;
  value: string;
  imageUrl?: string;
  /** Works currently on sale in this category. */
  count?: number;
}

export interface ArtistSummary {
  _id: string;
  artistName: string;
  artworkCount: number;
  featuredImage?: string;
  categories: string[];
  lowestPrice: number;
  latestAt: string;
}

export interface Address {
  _id: string;
  label: string;
  recipient: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
}

export interface BuyerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  newsletterOptIn: boolean;
  addresses: Address[];
  savedCount: number;
  cartCount: number;
  createdAt: string;
}

export interface Amounts {
  subtotalUsd: number;
  discountUsd: number;
  shippingUsd: number;
  taxUsd: number;
  totalUsd: number;
  /** Cart only: false while an unavailable line could still change the total. */
  pricingLocked?: boolean;
  /** Order only: the figure the gateway was asked to charge. */
  chargeMinor?: number;
  currency?: string;
  fxRate?: number;
}

export interface CartLine {
  artworkId: string;
  addedAt?: string;
  available: boolean;
  unavailableReason: string;
  priceUsd: number;
  title: string;
  artistName: string;
  category: string;
  medium?: string;
  dimensions?: string;
  year?: string | number;
  imageUrl: string;
  seller?: { id: string; name: string; avatar?: string } | null;
}

export interface CartState {
  items: CartLine[];
  count: number;
  availableCount: number;
  amounts: Amounts;
  checkoutReady: boolean;
  /** Present when a valid `?coupon=` code was applied to these totals. */
  coupon?: AppliedCoupon | null;
  couponError?: string;
}

export interface AppliedCoupon {
  code: string;
  label: string;
}

export interface PublicCoupon extends AppliedCoupon {
  percentOff: number;
  amountOffUsd: number;
  minSubtotalUsd: number;
  expiresAt?: string | null;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface SectionCopy {
  eyebrow: string;
  title: string;
  description: string;
}

/** Storefront copy and imagery, edited in SELL → Storefront → Storefront Content. */
export interface StorefrontContent {
  navigation: { links: NavLink[] };
  home: {
    assurances: Array<{ title: string; body: string }>;
    collection: SectionCopy;
    categories: SectionCopy;
    statement: SectionCopy;
    howItWorks: {
      eyebrow: string;
      title: string;
      steps: Array<{ title: string; body: string; href: string; hrefLabel: string }>;
    };
    artists: SectionCopy;
    justIn: SectionCopy;
    closing: {
      eyebrow: string;
      title: string;
      body: string;
      primaryLabel: string;
      primaryLink: string;
      secondaryLabel: string;
      secondaryLink: string;
    };
  };
  advisor: { enabled: boolean; title: string; body: string; ctaLabel: string; ctaLink: string; imageUrl: string };
  auth: { eyebrow: string; heading: string; body: string; imageUrl: string };
  footer: {
    tagline: string;
    newsletterLabel: string;
    copyright: string;
    columns: Array<{ heading: string; links: NavLink[] }>;
    legalLinks: NavLink[];
  };
  contact: { topics: string[]; routes: Array<NavLink & { detail: string }> };
}

/** GET /api/buyer/storefront — everything here is managed in the SELL admin. */
export interface StorefrontInfo {
  coupons: PublicCoupon[];
  announcements: Array<{ id: string; text: string; link?: string }>;
  content: StorefrontContent;
}

export type OrderStatus =
  | 'pending_payment'
  | 'payment_failed'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'return_requested'
  | 'returned'
  | 'refunded';

export interface OrderItem {
  artworkId: string;
  title: string;
  artistName: string;
  category: string;
  medium?: string;
  dimensions?: string;
  year?: string | number;
  condition?: string;
  certificateNumber?: string;
  imageUrl: string;
  priceUsd: number;
}

export interface OrderTimelineEntry {
  status: string;
  at: string;
  note?: string;
  by?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  amounts: Amounts;
  shippingAddress: Address | null;
  billingAddress: Address | null;
  timeline: OrderTimelineEntry[];
  tracking: { carrier?: string; awb?: string; shippedAt?: string; deliveredAt?: string };
  refund: { amountMinor?: number; reason?: string; status?: string; at?: string };
  cancelReason?: string;
  returnReason?: string;
  buyerNotes?: string;
  payment: {
    gateway?: string;
    gatewayOrderId?: string;
    gatewayPaymentId?: string;
    paidAt?: string;
  };
  canPay: boolean;
  canCancel: boolean;
  canReturn: boolean;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface RazorpayInit {
  keyId: string;
  gatewayOrderId: string;
  amountMinor: number;
  currency: string;
  name: string;
  email: string;
  contact: string;
  orderNumber: string;
  expiresAt: string;
}

export interface CheckoutResult {
  order: Order;
  checkout: RazorpayInit;
}

/** Everything the payment handler needs to know about the order it is charging. */
export interface PaymentSession {
  orderId: string;
  orderNumber: string;
  init: RazorpayInit;
}

export type OfferStatus =
  | 'pending'
  | 'countered'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'withdrawn';

export interface OfferHistoryEntry {
  from: 'buyer' | 'admin';
  message?: string;
  amountUsd?: number;
  at: string;
}

export interface ArtworkOffer {
  id: string;
  artworkId: string;
  artwork: { id: string; title: string; artistName: string; imageUrl: string; status: ArtworkStatus } | null;
  askingPriceUsd: number;
  amountUsd: number;
  counterAmountUsd?: number | null;
  acceptedPriceUsd?: number | null;
  message?: string;
  adminNote?: string;
  status: OfferStatus;
  expiresAt?: string | null;
  acceptedExpiresAt?: string | null;
  orderId?: string | null;
  history: OfferHistoryEntry[];
  createdAt: string;
  canWithdraw: boolean;
  canAcceptCounter: boolean;
  canPurchase: boolean;
}

export interface BuyerNotification {
  id: string;
  kind: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

/** A promotional banner (the backend's BuyerOffer) — not a price negotiation. */
export interface Promotion {
  _id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  link?: string;
  isActive: boolean;
}

export type SiteBlockType = 'paragraph' | 'heading' | 'list' | 'steps' | 'faq';

/** One authored block of a site page. list/steps use label+detail, faq uses label as the question. */
export interface SiteBlock {
  type: SiteBlockType;
  heading?: string;
  body?: string;
  items?: Array<{ label?: string; detail?: string }>;
}

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  intro?: string;
  metaDescription?: string;
  published?: boolean;
  updatedAt?: string;
  /** Empty on list responses — the detail endpoint carries the blocks. */
  blocks?: SiteBlock[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  /** Empty on list responses; plain text, blank line separates a paragraph. */
  body?: string;
  category?: string;
  coverImageUrl?: string;
  author?: string;
  status?: 'draft' | 'published';
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/** Every /api response from kalivo-backend uses this envelope. */
export interface Envelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: Pagination;
  count?: number;
  unreadCount?: number;
  configurationError?: boolean;
}
