
import React, { useState, createContext } from 'react';
import { Role, MenuItem, Order, Promotion, Staff, Feedback, OrderItem } from './types';
import { LOCAL_STORAGE_KEYS, ROLES } from './constants';
import { initialMenuItems, initialPromotions, initialStaff } from './data/initialData';
import { useLocalStorage } from './hooks/useLocalStorage';
import CustomerView from './features/customer/CustomerView';
import CashierView from './features/cashier/CashierView';
import ManagerView from './features/manager/ManagerView';
import BaristaView from './features/barista/BaristaView';

export interface IAppContext {
  setRole: (role: Role | null) => void;
  menuItems: MenuItem[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  promotions: Promotion[];
  setPromotions: React.Dispatch<React.SetStateAction<Promotion[]>>;
  staff: Staff[];
  setStaff: React.Dispatch<React.SetStateAction<Staff[]>>;
  feedback: Feedback[];
  setFeedback: React.Dispatch<React.SetStateAction<Feedback[]>>;
  updateStock: (orderItems: OrderItem[]) => boolean;
  restockItems: (orderItems: OrderItem[]) => void;
}

export const AppContext = createContext<IAppContext | null>(null);

const RoleSelector: React.FC<{ onSelectRole: (role: Role) => void }> = ({ onSelectRole }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-brand-light p-4">
    <div className="w-full max-w-md text-center">
      <h1 className="text-4xl font-bold text-brand-dark mb-2">Welcome to The Digital Bean</h1>
      <p className="text-lg text-brand-text mb-8">Please select your role to begin.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ROLES.map((role) => (
          <button
            key={role}
            onClick={() => onSelectRole(role)}
            className="p-6 bg-white rounded-lg shadow-md hover:shadow-xl hover:bg-brand-dark hover:text-white transition-all duration-300 capitalize text-xl font-semibold text-brand-dark"
          >
            {role}
          </button>
        ))}
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [role, setRole] = useState<Role | null>(null);

  const [menuItems, setMenuItems] = useLocalStorage<MenuItem[]>(LOCAL_STORAGE_KEYS.MENU, initialMenuItems);
  const [orders, setOrders] = useLocalStorage<Order[]>(LOCAL_STORAGE_KEYS.ORDERS, []);
  const [promotions, setPromotions] = useLocalStorage<Promotion[]>(LOCAL_STORAGE_KEYS.PROMOTIONS, initialPromotions);
  const [staff, setStaff] = useLocalStorage<Staff[]>(LOCAL_STORAGE_KEYS.STAFF, initialStaff);
  const [feedback, setFeedback] = useLocalStorage<Feedback[]>(LOCAL_STORAGE_KEYS.FEEDBACK, []);

  const updateStock = (orderItems: OrderItem[]): boolean => {
    let success = true;
    // Use a callback with setMenuItems to ensure we're updating based on the latest state
    setMenuItems(prevMenuItems => {
        const newMenuItems = [...prevMenuItems];
        for (const orderItem of orderItems) {
            const menuItemIndex = newMenuItems.findIndex(mi => mi.id === orderItem.menuItemId);
            if (menuItemIndex > -1) {
                if (newMenuItems[menuItemIndex].stock >= orderItem.quantity) {
                    newMenuItems[menuItemIndex].stock -= orderItem.quantity;
                } else {
                    alert(`Not enough stock for ${orderItem.name}. Only ${newMenuItems[menuItemIndex].stock} left.`);
                    success = false;
                    // Important: return original state if transaction fails
                    return prevMenuItems; 
                }
            }
        }
        return newMenuItems; // Return updated state
    });
    return success;
  }

  const restockItems = (orderItems: OrderItem[]): void => {
    setMenuItems(prevMenuItems => {
        const newMenuItems = [...prevMenuItems];
        for (const orderItem of orderItems) {
            const menuItemIndex = newMenuItems.findIndex(mi => mi.id === orderItem.menuItemId);
            if (menuItemIndex > -1) {
                newMenuItems[menuItemIndex].stock += orderItem.quantity;
            }
        }
        return newMenuItems;
    });
  };

  const renderView = () => {
    switch (role) {
      case 'customer':
        return <CustomerView />;
      case 'cashier':
        return <CashierView />;
      case 'manager':
        return <ManagerView />;
      case 'barista':
        return <BaristaView />;
      default:
        return <RoleSelector onSelectRole={setRole} />;
    }
  };
  
  const contextValue: IAppContext = {
    setRole,
    menuItems,
    setMenuItems,
    orders,
    setOrders,
    promotions,
    setPromotions,
    staff,
    setStaff,
    feedback,
    setFeedback,
    updateStock,
    restockItems,
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="min-h-screen bg-brand-light">
        {renderView()}
      </div>
    </AppContext.Provider>
  );
};

export default App;
