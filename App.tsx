import React, { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { FarmerDashboard } from './components/FarmerDashboard';
import { ConsumerDashboard } from './components/ConsumerDashboard';
import { DeliveryDashboard } from './components/DeliveryDashboard';
import { AdminPanel } from './components/AdminPanel';
import { Chatbot } from './components/Chatbot';
import { User, Product, Order } from './types';
import { simulateSendEmail } from './services/emailService';
import { apiService } from './services/apiService';
import { Bell, X } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminLogs, setAdminLogs] = useState<string[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'SUCCESS' | 'EMAIL' | 'ALERT'} | null>(null);

  // Initial Data Load
  useEffect(() => {
    const savedUser = localStorage.getItem('georgios_active_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [prods, ords, logs, users] = await Promise.all([
        apiService.getProducts(),
        apiService.getOrders(),
        apiService.getLogs(),
        apiService.getUsers()
      ]);
      setProducts(prods);
      setOrders(ords);
      setAdminLogs(logs);
      setAllUsers(users);
    } catch (error) {
      console.error("Failed to fetch initial data:", error);
    }
  };

  const handleLogin = async (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('georgios_active_user', JSON.stringify(loggedInUser));
    fetchInitialData(); // Refresh data on login
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('georgios_active_user');
  };

  const triggerAdminAlert = async (msg: string) => {
    await apiService.addLog(msg);
    setAdminLogs(prev => [msg, ...prev]);
  };

  const handleAddProduct = async (product: Product) => {
    await apiService.addProduct(product);
    setProducts(prev => [product, ...prev]);
    triggerAdminAlert(`📦 New listing: ${product.name} by ${product.farmerName}`);
  };

  const placeOrder = async (items: { product: Product; quantity: number }[], totalProductCost: number, platformFee: number, paymentMethod: 'UPI' | 'CASH', specificAddress?: string) => {
    if (!user) return;
    const firstProduct = items[0].product;
    const consumerLoc = specificAddress || user.village || 'Tumkur Hub';

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9), 
      consumerId: user.id,
      consumerName: user.name,
      consumerPhone: user.phone || '9988776655',
      farmerId: firstProduct.farmerId,
      farmerName: firstProduct.farmerName,
      farmerPhone: '9988776655',
      farmerVillage: firstProduct.farmerVillage,
      items: items.map(i => ({ 
        productId: i.product.id, 
        name: i.product.name, 
        quantity: i.quantity, 
        price: i.product.pricePerKg 
      })),
      totalAmount: totalProductCost + platformFee,
      deliveryCost: 165,
      distanceKm: 50,
      status: 'PENDING',
      paymentMethod: paymentMethod,
      paymentStatus: 'PENDING',
      date: new Date().toISOString(),
      address: consumerLoc
    };

    await apiService.createOrder(newOrder);
    setOrders(prev => [newOrder, ...prev]);
    setNotification({ message: `✅ Order placed successfully. Waiting for farmer confirmation`, type: 'SUCCESS' });
    triggerAdminAlert(`🔔 New order placed by ${user.name}. Waiting for farmer verification.`);
    await simulateSendEmail(newOrder, user.email, false);
  };

  const updateOrderStatus = async (orderId: string, status: any) => {
    const updates: any = { status };
    
    // Logic for notifications and logging based on status
    if (status === 'ACCEPTED') {
      setNotification({ message: `✅ Good news! Farmer confirmed product availability`, type: 'SUCCESS' });
      triggerAdminAlert(`✅ Order #${orderId} accepted by farmer.`);
    } else if (status === 'REJECTED') {
      setNotification({ message: `❌ Sorry! Product is unavailable`, type: 'ALERT' });
      triggerAdminAlert(`❌ Order #${orderId} rejected.`);
    } else if (status === 'DRIVER_ASSIGNED' && user?.role === 'DELIVERY') {
      updates.deliveryBoyId = user.id;
      updates.deliveryBoyName = user.name;
      updates.deliveryBoyPhone = user.phone;
      updates.deliveryVehicle = user.vehicle?.type;
      setNotification({ message: `✅ Delivery accepted. Proceed to pickup`, type: 'SUCCESS' });
      triggerAdminAlert(`🚚 Driver ${user.name} assigned to Order #${orderId}.`);
    } else if (status === 'DELIVERED') {
      updates.paymentStatus = 'PAID';
      triggerAdminAlert(`✔ Order #${orderId} delivered.`);
    }

    await apiService.updateOrder(orderId, updates);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...updates } : o));
  };

  const handleRateOrder = async (orderId: string, rating: number, feedback: string) => {
    await apiService.updateOrder(orderId, { rating, feedback });
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, rating, feedback } : o));
    triggerAdminAlert(`⭐ User rated Order #${orderId}: ${rating}/5`);
  };

  const handleInedibleUpload = () => {
    triggerAdminAlert(`⚠ Farmer uploaded inedible crop – listing disabled`);
  };

  if (isAdmin) {
    return (
      <>
        <AdminPanel orders={orders} users={allUsers} products={products} onLogout={handleLogout} logs={adminLogs} />
        <Chatbot products={products} />
      </>
    );
  }
  
  if (!user) return <Auth onLogin={handleLogin} onAdminLogin={() => setIsAdmin(true)} />;

  return (
    <div className="relative">
      <Layout userRole={user.role} userName={user.name} onLogout={handleLogout} title={user.role === 'FARMER' ? 'Farmer Hub' : 'Market'}>
        {user.role === 'FARMER' && (
          <FarmerDashboard 
            user={user} 
            products={products} 
            orders={orders} 
            onAddProduct={handleAddProduct} 
            onUpdateOrder={updateOrderStatus}
            onInedibleDetected={handleInedibleUpload}
          />
        )}
        {user.role === 'CONSUMER' && (
          <ConsumerDashboard 
            user={user} 
            products={products} 
            orders={orders} 
            onPlaceOrder={placeOrder} 
            onRateOrder={handleRateOrder}
            onPaymentUpdate={async (id, method, success) => {
              const status = success ? 'PAID' : 'PENDING';
              await apiService.updateOrder(id, { paymentMethod: method as any, paymentStatus: status });
              setOrders(prev => prev.map(o => o.id === id ? { ...o, paymentMethod: method as any, paymentStatus: status } : o));
            }}
          />
        )}
        {user.role === 'DELIVERY' && (
          <DeliveryDashboard 
            user={user} 
            orders={orders} 
            onUpdateStatus={updateOrderStatus} 
          />
        )}
      </Layout>

      <Chatbot products={products} />

      {notification && (
        <div className="fixed top-24 right-4 z-[100]">
          <div className={`p-5 rounded-[2rem] shadow-2xl border flex items-center gap-4 min-w-[320px] bg-gray-900 text-white ${notification.type === 'ALERT' ? 'border-red-500/30' : 'border-emerald-500/30'}`}>
            <Bell size={24} />
            <div className="flex-1">
              <p className="text-xs font-bold leading-tight mt-1">{notification.message}</p>
            </div>
            <button onClick={() => setNotification(null)} className="text-gray-500 hover:text-white"><X size={18} /></button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
