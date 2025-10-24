// FIX: Add 'barista' to the Role type to allow for the barista view and role.
export type Role = 'customer' | 'cashier' | 'manager' | 'barista';

export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Coffee' | 'Tea' | 'Pastries' | 'Sandwiches';
  imageUrl: string;
  stock: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
}

export type OrderStatus = 'pending' | 'paid' | 'preparing' | 'ready' | 'out-for-delivery' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  orderType: OrderType;
  customerName?: string;
  deliveryAddress?: string;
  appliedPromoCode?: string;
}

export interface Promotion {
  id: string;
  code: string;
  discountPercentage: number;
  isActive: boolean;
}

export interface Staff {
  id: string;
  name: string;
  // FIX: Add 'Barista' to the staff role to allow for barista staff members in initial data.
  role: 'Cashier' | 'Manager' | 'Barista';
}

export interface Feedback {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
}
