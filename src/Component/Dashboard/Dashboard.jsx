import React, { useState } from 'react'
import { UserButton, useUser } from "@clerk/clerk-react";
import { ModeToggle } from "@/components/mode-toggle";
import Sidebar from './Sidebar';
import Overview from './Features/Overview';
import InventoryManagement from './Features/Inventory/InventoryManagement';
import GSTTaxManagement from './Features/GSTTaxManagement';
import SalesAnalytics from './Features/SalesAnalytics';
import BarcodeSKUSystem from './Features/BarcodeSKUSystem';
import ExpenseTracking from './Features/ExpenseTracking';
import BillingInvoicing from './Features/BillingInvoicing';
import SupplierPurchaseOrders from './Features/SupplierPurchaseOrders';
import CustomerManagement from './Features/CustomerManagement';
import MultiStoreSupport from './Features/MultiStoreSupport';
import UserRolesPermissions from './Features/UserRolesPermissions';
import InvoiceOCR from './Features/InvoiceOCR';

const Dashboard = () => {
  const { user } = useUser();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('Dashboard');

  // Navigation handler for Quick Actions
  const handleNavigate = (section) => {
    const navigationMap = {
      'billing': 'Billing & Invoicing',
      'analytics': 'Sales Analytics',
      'customers': 'Customer Management',
      'inventory': 'Inventory Management',
    };

    const targetTab = navigationMap[section];
    if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return <Overview onNavigate={handleNavigate} />;
      case 'Inventory Management':
        return <InventoryManagement />;
      case 'Billing & Invoicing':
        return <BillingInvoicing />;
      case 'GST & Tax Management':
        return <GSTTaxManagement />;
      case 'Sales Analytics':
        return <SalesAnalytics />;
      case 'Barcode & SKU System':
        return <BarcodeSKUSystem />;
      case 'Expense Tracking':
        return <ExpenseTracking />;
      case 'Supplier & Purchase Orders':
        return <SupplierPurchaseOrders />;
      case 'Customer Management':
        return <CustomerManagement />;
      case 'Multi-Store Support':
        return <MultiStoreSupport />;
      case 'User Roles & Permissions':
        return <UserRolesPermissions />;
      case 'Invoice OCR':
        return <InvoiceOCR />;
      default:
        return <Overview onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        toggle={() => setIsSidebarOpen(!isSidebarOpen)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Wrapper */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{activeTab}</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Welcome back, {user?.firstName || 'User'}!</p>
              </div>
              <div className="flex items-center gap-4">
                <ModeToggle />
                <UserButton afterSignOutUrl="/" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default Dashboard