import React, { useState } from 'react';
import Header from '../../components/Header';
import Dashboard from './Dashboard';
import MenuManagement from './MenuManagement';
import PromotionManagement from './PromotionManagement';
import StaffManagement from './StaffManagement';
import OrderManagement from './OrderManagement';
import FeedbackView from './FeedbackView';

type ManagerTab = 'dashboard' | 'menu' | 'promotions' | 'staff' | 'orders' | 'feedback';

const ManagerView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ManagerTab>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'menu': return <MenuManagement />;
      case 'promotions': return <PromotionManagement />;
      case 'staff': return <StaffManagement />;
      case 'orders': return <OrderManagement />;
      case 'feedback': return <FeedbackView />;
      default: return <Dashboard />;
    }
  };

  const TabButton: React.FC<{ tab: ManagerTab; label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-4 py-2 font-semibold rounded-t-lg transition-colors text-sm md:text-base ${
        activeTab === tab 
        ? 'bg-white text-brand-dark border-b-2 border-brand-dark' 
        : 'bg-transparent text-gray-600 hover:bg-brand-light'
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <Header role="manager" title="Management Panel" />
      <div className="container mx-auto p-4 lg:p-8">
        <nav className="border-b-2 border-gray-200 -mb-px flex flex-wrap">
          <TabButton tab="dashboard" label="Dashboard" />
          <TabButton tab="menu" label="Menu" />
          <TabButton tab="promotions" label="Promotions" />
          <TabButton tab="staff" label="Staff" />
          <TabButton tab="orders" label="All Orders" />
          <TabButton tab="feedback" label="Feedback" />
        </nav>
        <div className="mt-6">
          {renderContent()}
        </div>
      </div>
    </>
  );
};

export default ManagerView;
