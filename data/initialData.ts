
import { MenuItem, Promotion, Staff } from '../types';

export const initialMenuItems: MenuItem[] = [
  { id: 'm1', name: 'Espresso', description: 'Strong and bold coffee shot.', price: 2.50, category: 'Coffee', imageUrl: 'https://picsum.photos/seed/espresso/400/300', stock: 100 },
  { id: 'm2', name: 'Latte', description: 'Espresso with steamed milk.', price: 3.50, category: 'Coffee', imageUrl: 'https://picsum.photos/seed/latte/400/300', stock: 100 },
  { id: 'm3', name: 'Cappuccino', description: 'Espresso, steamed milk, and foam.', price: 3.50, category: 'Coffee', imageUrl: 'https://picsum.photos/seed/cappuccino/400/300', stock: 100 },
  { id: 'm4', name: 'Green Tea', description: 'Refreshing and healthy green tea.', price: 2.75, category: 'Tea', imageUrl: 'https://picsum.photos/seed/greentea/400/300', stock: 50 },
  { id: 'm5', name: 'Croissant', description: 'Buttery and flaky pastry.', price: 2.25, category: 'Pastries', imageUrl: 'https://picsum.photos/seed/croissant/400/300', stock: 30 },
  { id: 'm6', name: 'Turkey Sandwich', description: 'Classic turkey sandwich with fresh veggies.', price: 6.50, category: 'Sandwiches', imageUrl: 'https://picsum.photos/seed/sandwich/400/300', stock: 20 },
];

export const initialPromotions: Promotion[] = [
  { id: 'p1', code: 'SALE10', discountPercentage: 10, isActive: true },
  { id: 'p2', code: 'COFFEE20', discountPercentage: 20, isActive: false },
];

export const initialStaff: Staff[] = [
    { id: 's1', name: 'Alice', role: 'Cashier' },
    { id: 's2', name: 'Bob', role: 'Barista' },
    { id: 's3', name: 'Charlie', role: 'Manager' },
];
