import React, { useContext } from 'react';
import { AppContext, IAppContext } from '../../App';
import { Order } from '../../types';

const StatCard: React.FC<{ title: string; value: string; icon: string }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
    <div className="bg-brand text-white rounded-full p-3 mr-4">
      <span className="text-2xl">{icon}</span>
    </div>
    <div>
      <p className="text-gray-500 text-sm">{title}</p>
      <p className="text-2xl font-bold text-brand-dark">{value}</p>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const { orders } = useContext(AppContext) as IAppContext;

  const paidOrders = orders.filter(o => o.status !== 'pending' && o.status !== 'cancelled');
  const totalRevenue = paidOrders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = paidOrders.length;
  
  const productSales = paidOrders.reduce((acc, order) => {
    order.items.forEach(item => {
      acc[item.name] = (acc[item.name] || 0) + item.quantity;
    });
    return acc;
  }, {} as Record<string, number>);

  const bestSellers = Object.entries(productSales)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Revenue" value={`$${totalRevenue.toFixed(2)}`} icon="💰" />
        <StatCard title="Total Orders" value={totalOrders.toString()} icon="📄" />
        <StatCard title="Avg. Order Value" value={`$${(totalOrders > 0 ? totalRevenue / totalOrders : 0).toFixed(2)}`} icon="📈" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4 text-brand-dark">Best Selling Products</h3>
            <ul className="space-y-3">
                {bestSellers.map(([name, quantity]) => (
                    <li key={name} className="flex justify-between items-center">
                        <span className="font-medium">{name}</span>
                        <span className="font-bold text-brand-dark bg-brand-light px-3 py-1 rounded-full text-sm">{quantity} sold</span>
                    </li>
                ))}
            </ul>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4 text-brand-dark">Recent Orders</h3>
            <div className="space-y-2">
                {orders.slice(-5).reverse().map(order => (
                     <div key={order.id} className="border-b pb-2">
                        <div className="flex justify-between">
                            <span className="font-semibold">#{order.id.slice(0,6)} ({order.customerName})</span>
                            <span className="font-bold">${order.total.toFixed(2)}</span>
                        </div>
                        <span className={`text-xs capitalize px-2 py-0.5 rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{order.status}</span>
                     </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
