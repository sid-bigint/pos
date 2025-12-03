import React from 'react';
import {
    LayoutDashboard,
    Package,
    FileText,
    BarChart3,
    ScanBarcode,
    Receipt,
    CreditCard,
    Truck,
    Users,
    Store,
    ShieldCheck,
    LogOut,
    ChevronLeft,
    ChevronRight,
    ScanText
} from 'lucide-react';

const Sidebar = ({ isOpen, toggle, activeTab, setActiveTab }) => {
    const menuItems = [
        { name: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: 'Inventory Management', icon: <Package className="w-5 h-5" /> },
        { name: 'Invoice OCR', icon: <ScanText className="w-5 h-5" /> },
        { name: 'GST & Tax Management', icon: <FileText className="w-5 h-5" /> },
        { name: 'Sales Analytics', icon: <BarChart3 className="w-5 h-5" /> },
        { name: 'Barcode & SKU System', icon: <ScanBarcode className="w-5 h-5" /> },
        { name: 'Expense Tracking', icon: <Receipt className="w-5 h-5" /> },
        { name: 'Billing & Invoicing', icon: <CreditCard className="w-5 h-5" /> },
        { name: 'Supplier & Purchase Orders', icon: <Truck className="w-5 h-5" /> },
        { name: 'Customer Management', icon: <Users className="w-5 h-5" /> },
        { name: 'Multi-Store Support', icon: <Store className="w-5 h-5" /> },
        { name: 'User Roles & Permissions', icon: <ShieldCheck className="w-5 h-5" /> },
    ];

    return (
        <div className={`bg-white dark:bg-gray-900 min-h-screen border-r border-gray-200 dark:border-gray-800 flex flex-col fixed left-0 top-0 h-full z-10 transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                {isOpen && <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 truncate">GroceroOS</h2>}
                <button
                    onClick={toggle}
                    className={`p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors ${!isOpen ? 'mx-auto' : ''}`}
                >
                    {isOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto no-scrollbar">
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        onClick={() => setActiveTab(item.name)}
                        className={`w-full flex items-center px-4 py-3 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 hover:text-green-600 dark:hover:text-green-400 transition-colors ${activeTab === item.name ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : ''
                            } ${!isOpen ? 'justify-center px-2' : ''}`}
                        title={!isOpen ? item.name : ''}
                    >
                        <div className={`${!isOpen ? 'w-full flex justify-center' : ''}`}>
                            {item.icon}
                        </div>
                        {isOpen && <span className="ml-3 font-medium text-sm truncate">{item.name}</span>}
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <button
                    className={`w-full flex items-center px-4 py-3 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer ${!isOpen ? 'justify-center px-2' : ''}`}
                    title={!isOpen ? 'Logout' : ''}
                >
                    <div className={`${!isOpen ? 'w-full flex justify-center' : ''}`}>
                        <LogOut className="w-5 h-5" />
                    </div>
                    {isOpen && <span className="ml-3 font-medium truncate">Logout</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
