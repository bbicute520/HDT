import React, { useState, useContext, useMemo } from 'react';
import { IAppContext, AppContext } from '../../App';
import { MenuItem, Order, OrderItem, Promotion, OrderType } from '../../types';
import Header from '../../components/Header';

type CashierTab = 'pos' | 'active' | 'ready' | 'delivering';

const CashierView: React.FC = () => {
  const context = useContext(AppContext) as IAppContext;
  const { menuItems, orders, setOrders, promotions, updateStock } = context;
  
  const [activeTab, setActiveTab] = useState<CashierTab>('pos');
  const [currentOrderItems, setCurrentOrderItems] = useState<OrderItem[]>([]);
  const [selectedPromoCode, setSelectedPromoCode] = useState('');
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [showShiftReport, setShowShiftReport] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>('dine-in');

  const activeOrders = useMemo(() => orders.filter(o => o.status === 'paid' || o.status === 'preparing'), [orders]);
  const readyOrders = useMemo(() => orders.filter(o => o.status === 'ready'), [orders]);
  const deliveringOrders = useMemo(() => orders.filter(o => o.status === 'out-for-delivery'), [orders]);
  
  const activePromotions = useMemo(() => promotions.filter(p => p.isActive), [promotions]);
  const appliedPromo = useMemo(() => activePromotions.find(p => p.code === selectedPromoCode), [activePromotions, selectedPromoCode]);


  const addToOrder = (menuItem: MenuItem) => {
    if (menuItem.stock <= 0) {
        alert(`${menuItem.name} is out of stock.`);
        return;
    }
    setCurrentOrderItems(prev => {
      const existingItem = prev.find(item => item.menuItemId === menuItem.id);
      if (existingItem) {
        if (existingItem.quantity < menuItem.stock) {
           return prev.map(item =>
              item.menuItemId === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item
           );
        } else {
            alert(`No more ${menuItem.name} in stock.`);
            return prev;
        }
      }
      return [...prev, { menuItemId: menuItem.id, name: menuItem.name, quantity: 1, price: menuItem.price }];
    });
  };
  
  const clearOrder = () => {
    setCurrentOrderItems([]);
    setSelectedPromoCode('');
    setOrderType('dine-in');
  }

  const handleCreateOrder = () => {
    if (currentOrderItems.length === 0) return;

    const subtotal = currentOrderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = appliedPromo ? (subtotal * appliedPromo.discountPercentage) / 100 : 0;
    const total = subtotal - discount;

    if (!updateStock(currentOrderItems)) return;

    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      items: currentOrderItems,
      subtotal,
      discount,
      total,
      status: 'paid',
      createdAt: new Date().toISOString(),
      appliedPromoCode: appliedPromo?.code,
      customerName: 'At Counter',
      orderType: orderType,
    };

    setOrders([...orders, newOrder]);
    setReceipt(newOrder); // Show receipt
    clearOrder();
  };

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };
  
  const subtotal = currentOrderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedPromo ? (subtotal * appliedPromo.discountPercentage) / 100 : 0;
  const total = subtotal - discount;
  
  const today = new Date().toISOString().split('T')[0];
  const todaysOrders = orders.filter(o => o.createdAt.startsWith(today) && o.status !== 'pending' && o.status !== 'cancelled');
  const todaysRevenue = todaysOrders.reduce((sum, order) => sum + order.total, 0);

  const TabButton: React.FC<{ tab: CashierTab; label: string; count: number }> = ({ tab, label, count }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`relative flex-1 px-4 py-2 font-semibold transition-colors text-sm ${
        activeTab === tab 
        ? 'bg-white text-brand-dark border-b-2 border-brand-dark' 
        : 'bg-transparent text-gray-600 hover:bg-brand-light'
      }`}
    >
      {label}
      {count > 0 && <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{count}</span>}
    </button>
  );

  const OrderCard: React.FC<{order: Order, children: React.ReactNode}> = ({ order, children }) => (
      <div className="bg-gray-50 p-3 rounded-md shadow-sm">
          <div className="flex justify-between font-bold">
            <span>#{order.id.slice(-6)} ({order.customerName})</span>
            <span className="capitalize text-xs bg-gray-200 px-2 py-1 rounded-full">{order.orderType}</span>
          </div>
          <ul className="text-sm my-1">{order.items.map(i => <li key={i.menuItemId}>- {i.name} x{i.quantity}</li>)}</ul>
          {children}
      </div>
  )

  const renderContent = () => {
    switch (activeTab) {
        case 'active': return (
            <div className="p-4 space-y-3 overflow-y-auto">
                {activeOrders.map(order => (
                    <OrderCard key={order.id} order={order}>
                      {order.status === 'paid' && <button onClick={() => updateOrderStatus(order.id, 'preparing')} className="w-full mt-2 py-1 bg-yellow-500 text-white rounded">Start Preparing</button>}
                      {order.status === 'preparing' && <button onClick={() => updateOrderStatus(order.id, 'ready')} className="w-full mt-2 py-1 bg-green-500 text-white rounded">Mark as Ready</button>}
                    </OrderCard>
                ))}
            </div>
        );
        case 'ready': return (
            <div className="p-4 space-y-3 overflow-y-auto">
                {readyOrders.map(order => (
                    <OrderCard key={order.id} order={order}>
                        {order.orderType === 'delivery'
                         ? <button onClick={() => updateOrderStatus(order.id, 'out-for-delivery')} className="w-full mt-2 py-1 bg-purple-500 text-white rounded">Dispatch Delivery</button>
                         : <button onClick={() => updateOrderStatus(order.id, 'completed')} className="w-full mt-2 py-1 bg-blue-500 text-white rounded">Complete Order</button>
                        }
                    </OrderCard>
                ))}
            </div>
        );
        case 'delivering': return (
             <div className="p-4 space-y-3 overflow-y-auto">
                {deliveringOrders.map(order => (
                    <OrderCard key={order.id} order={order}>
                       <p className="text-xs text-gray-500 mt-1">Address: {order.deliveryAddress}</p>
                       <button onClick={() => updateOrderStatus(order.id, 'completed')} className="w-full mt-2 py-1 bg-blue-500 text-white rounded">Mark Delivered</button>
                    </OrderCard>
                ))}
            </div>
        );
        case 'pos':
        default: return (
          <>
            <div className="flex-grow overflow-y-auto p-4">
                {currentOrderItems.length > 0 ? currentOrderItems.map(item => (
                <div key={item.menuItemId} className="flex justify-between items-center mb-2">
                    <span>{item.name} x {item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                )) : <p className="text-gray-500 text-center mt-8">Click menu items to start an order.</p>}
            </div>
            
            <div className="border-t p-4">
                <div className="grid grid-cols-2 gap-2 mb-4">
                    <button onClick={() => setOrderType('dine-in')} className={`p-2 rounded text-center ${orderType === 'dine-in' ? 'bg-brand-dark text-white' : 'bg-gray-200'}`}>Dine-in</button>
                    <button onClick={() => setOrderType('takeaway')} className={`p-2 rounded text-center ${orderType === 'takeaway' ? 'bg-brand-dark text-white' : 'bg-gray-200'}`}>Takeaway</button>
                </div>
                <select
                    value={selectedPromoCode}
                    onChange={e => setSelectedPromoCode(e.target.value)}
                    className="w-full p-2 border rounded mb-4 bg-white"
                >
                    <option value="">Select a promotion</option>
                    {activePromotions.map(p => (
                        <option key={p.id} value={p.code}>{p.code} - {p.discountPercentage}% off</option>
                    ))}
                </select>
                <div className="space-y-2 text-lg">
                    <div className="flex justify-between"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
                    {discount > 0 && <div className="flex justify-between text-red-500"><span>Discount:</span><span>-${discount.toFixed(2)}</span></div>}
                    <div className="flex justify-between font-bold text-xl"><span>Total:</span><span>${total.toFixed(2)}</span></div>
                </div>
                <button onClick={handleCreateOrder} disabled={currentOrderItems.length === 0} className="w-full bg-blue-500 text-white font-bold py-3 mt-4 rounded-lg hover:bg-blue-600 disabled:bg-gray-400">Create & Pay</button>
                <button onClick={clearOrder} className="w-full bg-gray-300 text-gray-800 font-bold py-2 mt-2 rounded-lg hover:bg-gray-400">Cancel Order</button>
            </div>
          </>
        );
    }
  }


  return (
    <>
      <Header role="cashier" title="Point of Sale" />
      <main className="container mx-auto p-4 grid lg:grid-cols-3 gap-8 h-[calc(100vh-80px)]">
        {/* Menu Items */}
        <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow-inner overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-brand-dark">Menu</h2>
            <button onClick={() => setShowShiftReport(true)} className="bg-brand-dark text-white font-semibold py-2 px-4 rounded hover:bg-brand-text">End Shift Report</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {menuItems.map(item => (
              <div key={item.id} onClick={() => addToOrder(item)} className={`border rounded-lg p-2 text-center cursor-pointer hover:bg-brand-light transition-colors relative ${item.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                 {item.stock <= 0 && <span className="absolute top-1 right-1 text-xs bg-red-500 text-white px-1 rounded">Sold Out</span>}
                <img src={item.imageUrl} alt={item.name} className="w-full h-24 object-cover rounded-md mb-2"/>
                <p className="font-semibold text-sm">{item.name}</p>
                <p className="text-xs text-gray-600">${item.price.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Order Panel */}
        <div className="bg-white rounded-lg shadow-md flex flex-col">
          <nav className="border-b-2 border-gray-200 flex">
            <TabButton tab="pos" label="New" count={0} />
            <TabButton tab="active" label="Active" count={activeOrders.length} />
            <TabButton tab="ready" label="Ready" count={readyOrders.length} />
            <TabButton tab="delivering" label="Delivery" count={deliveringOrders.length} />
          </nav>
          {renderContent()}
        </div>
      </main>
      
      {/* Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20" onClick={() => setReceipt(null)}>
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <h2 className="text-center text-2xl font-bold mb-4">Receipt</h2>
                <p className="text-center">Order #{receipt.id.slice(-6)}</p>
                <p className="text-center text-sm text-gray-500 mb-4">{new Date(receipt.createdAt).toLocaleString()}</p>
                <div className="border-t border-b py-2 my-2">
                    {receipt.items.map(item => (
                        <div key={item.menuItemId} className="flex justify-between">
                            <span>{item.name} x{item.quantity}</span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    ))}
                </div>
                 <div className="space-y-1">
                    <div className="flex justify-between"><span>Subtotal:</span><span>${receipt.subtotal.toFixed(2)}</span></div>
                    {receipt.discount > 0 && <div className="flex justify-between"><span>Discount:</span><span>-${receipt.discount.toFixed(2)}</span></div>}
                    <div className="flex justify-between font-bold text-lg"><span>Total:</span><span>${receipt.total.toFixed(2)}</span></div>
                </div>
                <button onClick={() => setReceipt(null)} className="w-full bg-brand-dark text-white font-bold py-2 mt-6 rounded-lg">Close</button>
            </div>
        </div>
      )}

      {/* Shift Report Modal */}
      {showShiftReport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20" onClick={() => setShowShiftReport(false)}>
              <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                  <h2 className="text-center text-2xl font-bold mb-4">Shift Report</h2>
                  <p className="text-center text-lg mb-6">For: {new Date().toLocaleDateString()}</p>
                  <div className="space-y-4 text-xl">
                      <div className="flex justify-between p-4 bg-gray-100 rounded-lg">
                          <span className="font-semibold">Total Orders Today:</span>
                          <span className="font-bold">{todaysOrders.length}</span>
                      </div>
                       <div className="flex justify-between p-4 bg-green-100 rounded-lg">
                          <span className="font-semibold">Total Revenue Today:</span>
                          <span className="font-bold text-green-700">${todaysRevenue.toFixed(2)}</span>
                      </div>
                  </div>
                  <button onClick={() => setShowShiftReport(false)} className="w-full bg-brand-dark text-white font-bold py-2 mt-8 rounded-lg">Close</button>
              </div>
          </div>
      )}
    </>
  );
};

export default CashierView;