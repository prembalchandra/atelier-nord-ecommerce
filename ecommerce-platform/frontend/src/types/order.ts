export type OrderStatus =
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface CartItem {
  productId: string;
  slug: string;
  sku: string;
  title: string;
  variantLabel?: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  stockQuantity: number;
  imageUrl: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id?: number;
  documentId?: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  couponCode?: string;
  shippingMethod: 'standard' | 'express' | 'pickup';
  shippingAddress: ShippingAddress;
  paymentProvider: 'stripe' | 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: OrderStatus;
  statusHistory?: OrderTimelineEntry[];
  estimatedDelivery?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt?: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  phone?: string;
  savedAddresses?: ShippingAddress[];
  notificationPrefs?: {
    orderUpdates: boolean;
    flashSales: boolean;
    newsletter: boolean;
  };
}
