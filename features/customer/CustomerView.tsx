import React, { useState, useContext, useMemo } from 'react';
import { MenuItem, CartItem, Order, Feedback, Promotion } from '../../types';
import { AppContext, IAppContext } from '../../App';
import Header from '../../components/Header';

const MenuItemCard: React.FC<{ item: MenuItem; onAddToCart: (item: MenuItem) => void }> = ({ item, onAddToCart }) => (
  <div className="bg-white rounded-lg shadow-lg overflow-hidden relative">
    {item.stock <= 0 && <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">Out of Stock</div>}
    <img src={item.imageUrl} alt={item.name} className="w-full h-48 object-cover" />
    <div className="p-4">
      <h3 className="text-xl font-bold text-brand-dark">{item.name}</h3>
      <p className="text-gray-600 text-sm mb-2">{item.description}</p>
      <div className="flex justify-between items-center">
        <span className="text-lg font-semibold text-brand-dark">${item.price.toFixed(2)}</span>
        <button
          onClick={() => onAddToCart(item)}
          disabled={item.stock <= 0}
          className="bg-brand-dark text-white px-4 py-2 rounded-full hover:bg-brand-text transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Add to Cart
        </button>
      </div>
    </div>
  </div>
);

const Cart: React.FC<{ 
  cart: CartItem[]; 
  onUpdateQuantity: (id: string, quantity: number) => void;
  onPlaceOrder: (details: { customerName: string, deliveryAddress: string, promoCode?: string, total: number }) => void;
}> = ({ cart, onUpdateQuantity, onPlaceOrder }) => {
  const { menuItems, promotions } = useContext(AppContext) as IAppContext;
  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [selectedPromoCode, setSelectedPromoCode] = useState('');

  const activePromotions = useMemo(() => promotions.filter(p => p.isActive), [promotions]);
  const appliedPromo = useMemo(() => activePromotions.find(p => p.code === selectedPromoCode), [activePromotions, selectedPromoCode]);

  const validatedCart = useMemo(() => {
    return cart.map(cartItem => {
        const menuItem = menuItems.find(mi => mi.id === cartItem.id);
        const stock = menuItem ? menuItem.stock : 0;
        const isAvailable = cartItem.quantity <= stock;
        return { ...cartItem, stock, isAvailable };
    });
  }, [cart, menuItems]);

  const subtotal = validatedCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedPromo ? (subtotal * appliedPromo.discountPercentage) / 100 : 0;
  const total = subtotal - discount;

  const isCartValid = useMemo(() => validatedCart.every(item => item.isAvailable) && cart.length > 0, [validatedCart, cart]);

  const handlePlaceOrderClick = () => {
    if (!customerName.trim()) {
      alert('Please enter your name.');
      return;
    }
    if (!deliveryAddress.trim()) {
      alert('Please enter a delivery address.');
      return;
    }
    if (!isCartValid) {
        alert('Your cart has items that are out of stock. Please review your cart.');
        return;
    }
    onPlaceOrder({ customerName, deliveryAddress, promoCode: appliedPromo?.code, total });
  }

  if (cart.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md text-center">
        <h2 className="text-2xl font-bold mb-4 text-brand-dark">Your Cart is Empty</h2>
        <p className="text-gray-500">Add some delicious items from the menu to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 border-b pb-2 text-brand-dark">Your Cart</h2>
      {validatedCart.map(item => (
        <div key={item.id} className="flex justify-between items-center mb-4">
          <div>
            <p className={`font-semibold ${!item.isAvailable ? 'text-red-500' : ''}`}>{item.name}</p>
            <p className="text-sm text-gray-500">${item.price.toFixed(2)}</p>
            {!item.isAvailable && <p className="text-xs text-red-500 font-bold">Only {item.stock} left. Please reduce quantity.</p>}
          </div>
          <div className="flex items-center">
            <input 
              type="number"
              min="1"
              max={item.stock}
              value={item.quantity}
              onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value, 10))}
              className={`w-16 text-center border rounded mx-2 ${!item.isAvailable ? 'border-red-500' : ''}`}
            />
          </div>
        </div>
      ))}
      <div className="border-t pt-4 mt-4">
        <input 
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Enter your name"
          className="w-full p-2 border rounded mb-2"
        />
        <textarea
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="Enter delivery address"
            className="w-full p-2 border rounded mb-4"
            rows={2}
        />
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
        <div className="space-y-2 text-lg mb-4">
            <div className="flex justify-between"><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="flex justify-between text-red-500"><span>Discount:</span><span>-${discount.toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold text-xl"><span>Total:</span><span>${total.toFixed(2)}</span></div>
        </div>
        <button 
          onClick={handlePlaceOrderClick}
          disabled={!isCartValid || !customerName.trim() || !deliveryAddress.trim()}
          className="w-full bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Pay & Place Order
        </button>
      </div>
    </div>
  );
};

const OrderHistory: React.FC = () => {
    const { orders } = useContext(AppContext) as IAppContext;
    const [customerNameFilter, setCustomerNameFilter] = useState('');

    const customerOrders = orders.filter(o => o.customerName && o.customerName.toLowerCase().includes(customerNameFilter.toLowerCase()));
    
    const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'completed': return 'bg-green-200 text-green-800';
            case 'cancelled': return 'bg-red-200 text-red-800';
            case 'out-for-delivery': return 'bg-purple-200 text-purple-800';
            default: return 'bg-yellow-200 text-yellow-800';
        }
    };


    return (
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
            <h2 className="text-2xl font-bold mb-4 text-brand-dark">Your Order History</h2>
             <input 
              type="text"
              value={customerNameFilter}
              onChange={(e) => setCustomerNameFilter(e.target.value)}
              placeholder="Enter your name to see orders"
              className="w-full p-2 border rounded mb-4"
            />
            {customerOrders.length > 0 && customerNameFilter ? (
                <div className="space-y-4 max-h-60 overflow-y-auto">
                    {customerOrders.map(order => (
                        <div key={order.id} className="border p-4 rounded-md">
                            <div className="flex justify-between items-center">
                                <span className="font-semibold">Order #{order.id.slice(0, 8)}</span>
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(order.status)}`}>
                                    {order.status.replace('-', ' ')}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                            <p className="font-bold mt-2">Total: ${order.total.toFixed(2)}</p>
                        </div>
                    ))}
                </div>
            ) : <p className="text-gray-500">Enter your name to find your past orders.</p>}
        </div>
    )
}

const FeedbackForm: React.FC = () => {
    const { feedback, setFeedback } = useContext(AppContext) as IAppContext;
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            alert('Please select a rating.');
            return;
        }
        const newFeedback: Feedback = {
            id: `FDB-${Date.now()}`,
            rating,
            comment,
            createdAt: new Date().toISOString(),
        };
        setFeedback([...feedback, newFeedback]);
        setRating(0);
        setComment('');
        alert('Thank you for your feedback!');
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
            <h2 className="text-2xl font-bold mb-4 text-brand-dark">Leave a Feedback</h2>
            <form onSubmit={handleSubmit}>
                <div className="flex justify-center mb-4">
                    {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} onClick={() => setRating(star)} className={`text-3xl cursor-pointer ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
                    ))}
                </div>
                <textarea 
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="Tell us more..."
                    className="w-full p-2 border rounded mb-4 h-24"
                />
                <button type="submit" className="w-full bg-brand-dark text-white font-bold py-2 rounded-lg hover:bg-brand-text">Submit Feedback</button>
            </form>
        </div>
    );
};

const PaymentModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onPaymentSuccess: () => void;
    total: number;
}> = ({ isOpen, onClose, onPaymentSuccess, total }) => {
    const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');
    const [displayTotal, setDisplayTotal] = useState(0);

    // This effect handles the timer logic for the 'processing' state.
    // It only triggers when the status is 'processing'.
    React.useEffect(() => {
        if (status !== 'processing') {
            return;
        }
        const timer = setTimeout(() => {
            onPaymentSuccess();
            setStatus('success');
        }, 1500);
        return () => clearTimeout(timer);
    }, [status, onPaymentSuccess]);

    // This effect triggers the process ONLY when the modal opens and resets it when it closes.
    // This prevents re-triggering the payment process if parent component re-renders.
    React.useEffect(() => {
        if (isOpen) {
            setDisplayTotal(total);
            // We only want to kick off processing if the modal is currently idle.
            setStatus(currentStatus => currentStatus === 'idle' ? 'processing' : currentStatus);
        } else {
            // Reset status for the next time the modal opens.
            setStatus('idle');
        }
    }, [isOpen, total]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-20">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-sm text-center">
                {status === 'processing' && (
                    <>
                        <h2 className="text-2xl font-bold mb-4">Processing Payment...</h2>
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-brand-dark mx-auto"></div>
                        <p className="mt-4 text-lg">Total: ${displayTotal.toFixed(2)}</p>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
                        <p className="text-gray-600 mb-6">Your order has been placed.</p>
                        <button onClick={onClose} className="w-full bg-brand-dark text-white font-bold py-2 rounded-lg">Done</button>
                    </>
                )}
            </div>
        </div>
    );
};


const CustomerView: React.FC = () => {
  const { menuItems, orders, setOrders, updateStock } = useContext(AppContext) as IAppContext;
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{customerName: string; deliveryAddress: string; promoCode?: string; total: number;} | null>(null);

  const handleAddToCart = (itemToAdd: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === itemToAdd.id);
      if (existingItem) {
        if (existingItem.quantity < itemToAdd.stock) {
            return prevCart.map(item =>
              item.id === itemToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
            );
        } else {
            alert(`Cannot add more ${itemToAdd.name}. Only ${itemToAdd.stock} in stock.`);
            return prevCart;
        }
      }
      return [...prevCart, { ...itemToAdd, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
        setCart(cart.filter(item => item.id !== id));
    } else {
        const menuItem = menuItems.find(item => item.id === id);
        if (menuItem && quantity > menuItem.stock) {
            alert(`Cannot set quantity for ${menuItem.name} to ${quantity}. Only ${menuItem.stock} in stock.`);
            setCart(cart.map(item => item.id === id ? { ...item, quantity: menuItem.stock } : item));
            return;
        }
        setCart(cart.map(item => item.id === id ? { ...item, quantity } : item));
    }
  };

  const handlePlaceOrder = (details: { customerName: string, deliveryAddress: string, promoCode?: string, total: number }) => {
    setPendingOrder(details);
    setPaymentModalOpen(true);
  };

  const processOrder = () => {
    if (!pendingOrder) return;
    
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = subtotal - pendingOrder.total;

    const orderItems = cart.map(item => ({
        menuItemId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
    }));

    if (!updateStock(orderItems)) {
        setPaymentModalOpen(false); 
        setPendingOrder(null);
        return; 
    }
      
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      items: orderItems,
      subtotal,
      discount,
      total: pendingOrder.total,
      status: 'paid',
      createdAt: new Date().toISOString(),
      orderType: 'delivery',
      customerName: pendingOrder.customerName,
      deliveryAddress: pendingOrder.deliveryAddress,
      appliedPromoCode: pendingOrder.promoCode
    };
    setOrders([...orders, newOrder]);
    setCart([]);
    setPendingOrder(null);
  };
  
  const closePaymentModal = () => {
    setPaymentModalOpen(false);
  }

  return (
    <>
      <Header role="customer" title="The Digital Bean Cafe" />
      <main className="container mx-auto p-4 lg:p-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-bold mb-6 text-brand-dark">Menu</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {menuItems.map(item => (
                <MenuItemCard key={item.id} item={item} onAddToCart={handleAddToCart} />
              ))}
            </div>
          </div>
          <div>
            <div className="sticky top-24">
              <Cart cart={cart} onUpdateQuantity={handleUpdateQuantity} onPlaceOrder={handlePlaceOrder} />
              <OrderHistory />
              <FeedbackForm />
            </div>
          </div>
        </div>
      </main>
      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={closePaymentModal}
        onPaymentSuccess={processOrder}
        total={pendingOrder?.total ?? 0}
      />
    </>
  );
};

export default CustomerView;