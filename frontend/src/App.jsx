import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { BuyerDashboard } from './pages/BuyerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthModal } from './pages/AuthModal';

import { FarmerSellWizard } from './components/FarmerSellWizard';
import { BuyerPurchaseWizard } from './components/BuyerPurchaseWizard';
import { FactoryApprovalPortal } from './components/FactoryApprovalPortal';

const AppContent = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('landing');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [farmerSellOpen, setFarmerSellOpen] = useState(false);
  const [buyerBuyOpen, setBuyerBuyOpen] = useState(false);
  const [selectedLotOrder, setSelectedLotOrder] = useState(null);

  const handleSelectLotOrder = (lot) => {
    setSelectedLotOrder(lot);
    setActiveTab('buyer-dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openAuthModal={() => setAuthModalOpen(true)}
        onOpenFarmerSell={() => setFarmerSellOpen(true)}
        onOpenBuyerBuy={() => setBuyerBuyOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'landing' && (
          <LandingPage
            onOpenAuth={() => setAuthModalOpen(true)}
            onSelectLotOrder={handleSelectLotOrder}
            onOpenFarmerSell={() => setFarmerSellOpen(true)}
            onOpenBuyerBuy={() => setBuyerBuyOpen(true)}
          />
        )}

        {activeTab === 'factory-portal' && <FactoryApprovalPortal />}

        {activeTab === 'farmer-dashboard' && <FarmerDashboard />}

        {activeTab === 'buyer-dashboard' && (
          <BuyerDashboard selectedLotForOrder={selectedLotOrder} />
        )}

        {activeTab === 'admin-dashboard' && <AdminDashboard />}
      </main>

      <Footer />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <FarmerSellWizard
        isOpen={farmerSellOpen}
        onClose={() => setFarmerSellOpen(false)}
        onSaleSubmitted={() => setActiveTab('factory-portal')}
      />

      <BuyerPurchaseWizard
        isOpen={buyerBuyOpen}
        onClose={() => setBuyerBuyOpen(false)}
        onOrderPlaced={() => setActiveTab('landing')}
      />
    </div>
  );
};


export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
