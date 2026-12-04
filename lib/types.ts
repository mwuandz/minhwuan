export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  duration: string;
  description: string;
  deliveryType: "auto" | "manual";
  stock?: string[];
  active?: boolean;
  image?: string;
  badge?: string;
};

export type SiteSettings = {
  siteTitle: string;
  siteSubtitle: string;
  brandDomain: string;
  heroTitle: string;
  heroDescription: string;
  warningText: string;
  eventText: string;
  zaloLink: string;
  communityLink: string;
  communityPopupEnabled?: boolean;
  communityPopupTitle?: string;
  communityPopupDescription?: string;
  flashSaleEnabled?: boolean;
  flashSaleTitle?: string;
  flashSaleDescription?: string;
  flashSaleBadge?: string;
  flashSaleEndsAt?: string;
  flashSaleProductIds?: string[];
  flashSalePrices?: Record<string, number>;
  flashSaleCta?: string;
  themeMode: "light" | "dark";
  accentColor: string;
  season?: "christmas" | "tet" | "valentine" | "default";
  effectsEnabled?: boolean;
  maintenanceEnabled?: boolean;
  maintenanceMessage?: string;
};

export type CartItem = {
  productId: string;
  name: string;
  category: string;
  duration: string;
  price: number;
  quantity: number;
  subtotal: number;
};

export type Voucher = {
  id: string;
  code: string;
  description?: string;
  type: "fixed" | "percent";
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount?: number;
  expiresAt?: string;
  active?: boolean;
  createdAt?: string;
  applicableProductIds?: string[];
};

export type VoucherValidation = {
  valid: boolean;
  voucher?: Voucher;
  discountAmount: number;
  eligibleAmount?: number;
  eligibleProductNames?: string[];
  message: string;
};

export type OrderStatus = "pending" | "paid" | "delivered" | "cancelled" | "expired";

export type Order = {
  id: string;
  orderCode: number;
  productId?: string;
  productName: string;
  items: CartItem[];
  amount: number;
  originalAmount?: number;
  discountAmount?: number;
  voucherCode?: string;
  voucherEligibleAmount?: number;
  customerName: string;
  customerContact: string;
  customerEmail?: string;
  customerNote?: string;
  status: OrderStatus;
  checkoutUrl?: string;
  qrCode?: string;
  paymentContent: string;
  deliveredData?: string;
  createdAt: string;
  expiresAt?: string;
  paidAt?: string;
  deliveredAt?: string;
  customerId?: string;
  manualExpiry?: Record<string,string>;
};

export type Customer = {
  id: string;
  name: string;
  contact: string;
  email?: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
};

export type CustomerSession = {
  token: string;
  customerId: string;
  createdAt: string;
  expiresAt: string;
};

export type CustomerPublic = {
  id: string;
  name: string;
  contact: string;
  email?: string;
  createdAt: string;
};

export type SpinPrizeType = "voucher" | "product" | "gift" | "nothing";

export type SpinPrize = {
  id: string;
  label: string;
  type: SpinPrizeType;
  weight: number;
  color?: string;
  voucherCode?: string;
  productId?: string;
  /** Ảnh minh họa hiện trên vòng quay */
  image?: string;
  note?: string;
};

export type SpinConfig = {
  enabled: boolean;
  title: string;
  description: string;
  minOrderAmount: number;
  oncePerOrder: boolean;
  prizes: SpinPrize[];
  updatedAt?: string;
};

export type SpinResult = {
  id: string;
  orderId: string;
  prizeId: string;
  prizeLabel: string;
  prizeType: SpinPrizeType;
  customerContact?: string;
  createdAt: string;
};

export type AnnouncementType = "product" | "price" | "promo" | "system";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  type: AnnouncementType;
  active: boolean;
  createdAt: string;
  endsAt?: string;
};
