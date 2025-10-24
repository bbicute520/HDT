import { OrderStatus, Role } from './types';

// FIX: Add 'barista' to the list of selectable roles.
export const ROLES: Role[] = ['customer', 'cashier', 'manager', 'barista'];

export const LOCAL_STORAGE_KEYS = {
  MENU: 'coffeeShopMenu',
  ORDERS: 'coffeeShopOrders',
  PROMOTIONS: 'coffeeShopPromotions',
  STAFF: 'coffeeShopStaff',
  FEEDBACK: 'coffeeShopFeedback',
};

// FIX: The 'OrderStatus' type was not imported, causing an error.
export const ORDER_STATUSES: OrderStatus[] = ['pending', 'paid', 'preparing', 'ready', 'out-for-delivery', 'completed', 'cancelled'];
