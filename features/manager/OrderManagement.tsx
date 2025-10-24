import React, { useState, useMemo, useContext } from 'react';
import { AppContext, IAppContext } from '../../App';
import { Order, OrderStatus } from '../../types';
import { ORDER_STATUSES } from '../../constants';

const OrderManagement: React.FC = () => {
    const { orders, setOrders, restockItems } = useContext(AppContext) as IAppContext;
    const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

    const filteredOrders = useMemo(() => {
        if (filterStatus === 'all') {
            return orders;
        }
        return orders.filter(order => order.status === filterStatus);
    }, [orders, filterStatus]);

    const handleCancelOrder = (orderToCancel: Order) => {
        if (window.confirm(`Are you sure you want to cancel order #${orderToCancel.id.slice(-6)}? This will restock the items.`)) {
            restockItems(orderToCancel.items);
            setOrders(prevOrders => 
                prevOrders.map(order => 
                    order.id === orderToCancel.id ? { ...order, status: 'cancelled' } : order
                )
            );
        }
    };

    const getStatusColor = (status: OrderStatus) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800';
            case 'paid': return 'bg-blue-100 text-blue-800';
            case 'preparing': return 'bg-yellow-100 text-yellow-800';
            case 'ready': return 'bg-indigo-100 text-indigo-800';
            case 'out-for-delivery': return 'bg-purple-100 text-purple-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            case 'pending': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-brand-dark">All Orders</h2>
                <div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as OrderStatus | 'all')}
                        className="p-2 border rounded"
                    >
                        <option value="all">All Statuses</option>
                        {ORDER_STATUSES.map(status => (
                            <option key={status} value={status} className="capitalize">{status.replace('-', ' ')}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="p-2">Order ID</th>
                            <th className="p-2">Customer</th>
                            <th className="p-2">Type</th>
                            <th className="p-2">Address/Note</th>
                            <th className="p-2">Date</th>
                            <th className="p-2">Total</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(order => (
                            <tr key={order.id} className="border-b hover:bg-brand-light">
                                <td className="p-2 font-medium">#{order.id.slice(-6)}</td>
                                <td className="p-2">{order.customerName || 'N/A'}</td>
                                <td className="p-2 capitalize">{order.orderType.replace('-', ' ')}</td>
                                <td className="p-2 text-xs max-w-xs truncate">{order.deliveryAddress || 'N/A'}</td>
                                <td className="p-2 text-sm">{new Date(order.createdAt).toLocaleString()}</td>
                                <td className="p-2 font-semibold">${order.total.toFixed(2)}</td>
                                <td className="p-2">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(order.status)}`}>
                                        {order.status.replace('-', ' ')}
                                    </span>
                                </td>
                                <td className="p-2">
                                    {order.status !== 'completed' && order.status !== 'cancelled' && (
                                        <button 
                                            onClick={() => handleCancelOrder(order)}
                                            className="text-red-600 hover:underline text-sm font-semibold"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderManagement;
