import React, { useContext } from 'react';
import { AppContext, IAppContext } from '../../App';
import { Order } from '../../types';
import Header from '../../components/Header';

const BaristaView: React.FC = () => {
  const { orders, setOrders } = useContext(AppContext) as IAppContext;

  const activeOrders = orders.filter(o => o.status === 'paid' || o.status === 'preparing');

  const updateOrderStatus = (orderId: string, status: 'preparing' | 'ready') => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };
  
  const markAsReady = (orderId: string) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'ready' } : o));
  };

  return (
    <>
      <Header role="barista" title="Order Queue" />
      <main className="container mx-auto p-4 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {activeOrders.length > 0 ? activeOrders.sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(order => (
            <div key={order.id} className="bg-white rounded-lg shadow-lg p-6 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-brand-dark">Order #{order.id.slice(0, 8)}</h3>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize 
                  ${order.status === 'paid' ? 'bg-blue-200 text-blue-800' : 'bg-yellow-200 text-yellow-800'}`}>
                  {order.status === 'paid' ? 'New' : order.status}
                </span>
              </div>
              <ul className="space-y-2 flex-grow mb-4">
                {order.items.map(item => (
                  <li key={item.menuItemId} className="flex justify-between">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-gray-600">x{item.quantity}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {order.status === 'paid' && (
                  <button 
                    onClick={() => updateOrderStatus(order.id, 'preparing')}
                    className="w-full bg-yellow-500 text-white font-bold py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                  >
                    Start Preparing
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button 
                    onClick={() => markAsReady(order.id)}
                    className="w-full bg-green-500 text-white font-bold py-2 rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Mark as Ready
                  </button>
                )}
              </div>
            </div>
          )) : (
            <div className="col-span-full text-center py-20">
                <h2 className="text-2xl text-gray-500">No active orders. Time for a coffee break! ☕️</h2>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default BaristaView;
