import React, { useMemo, useState } from 'react';
import { useQuery } from '../../../hooks/useConvexWithAuth';
import { api } from '../../../../convex/_generated/api';
import AddProductDialog from './Inventory/AddProductDialog';

const Overview = ({ onNavigate }) => {
    const products = useQuery(api.products.get);
    const customers = useQuery(api.customers.get);

    // Calculate stats from real data
    const stats = useMemo(() => {
        if (!products) return {
            totalProducts: 0,
            lowStockItems: 0,
            totalStockValue: 0,
        };

        return {
            totalProducts: products.length,
            lowStockItems: products.filter(p => p.stock < 10).length,
            totalStockValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
        };
    }, [products]);

    const totalCustomers = customers?.length || 0;

    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-l-4 border-green-500">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Stock Value</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">₹{stats.totalStockValue.toFixed(2)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {stats.totalProducts > 0 ? `Across ${stats.totalProducts} products` : 'No products yet'}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-l-4 border-blue-500">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Products</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalProducts}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {stats.totalProducts > 0 ? 'In inventory' : 'Add your first product'}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-l-4 border-yellow-500">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Low Stock Items</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.lowStockItems}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {stats.lowStockItems > 0 ? 'Need restocking' : 'All items in stock'}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-l-4 border-purple-500">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Customers</h3>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalCustomers}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {totalCustomers > 0 ? 'Registered customers' : 'Start adding customers'}
                    </p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button
                        onClick={() => onNavigate?.('billing')}
                        className="flex flex-col items-center justify-center p-6 bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                    >
                        <svg className="w-8 h-8 text-green-600 dark:text-green-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">New Sale</span>
                    </button>

                    <AddProductDialog>
                        <button className="flex flex-col items-center justify-center p-6 bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                            <svg className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Add Product</span>
                        </button>
                    </AddProductDialog>

                    <button
                        onClick={() => onNavigate?.('analytics')}
                        className="flex flex-col items-center justify-center p-6 bg-yellow-100 dark:bg-yellow-900/20 hover:bg-yellow-200 dark:hover:bg-yellow-900/30 rounded-lg transition-colors"
                    >
                        <svg className="w-8 h-8 text-yellow-600 dark:text-yellow-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">View Reports</span>
                    </button>

                    <button
                        onClick={() => onNavigate?.('customers')}
                        className="flex flex-col items-center justify-center p-6 bg-purple-100 dark:bg-purple-900/20 hover:bg-purple-200 dark:hover:bg-purple-900/30 rounded-lg transition-colors"
                    >
                        <svg className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">Manage Customers</span>
                    </button>
                </div>
            </div>

            {/* Low Stock Alert */}
            {stats.lowStockItems > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded-lg">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                <span className="font-medium">Low Stock Alert:</span> {stats.lowStockItems} product{stats.lowStockItems > 1 ? 's' : ''} need{stats.lowStockItems === 1 ? 's' : ''} restocking.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
                <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No recent activity</p>
                    <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Your recent transactions will appear here</p>
                </div>
            </div>
        </div>
    );
};

export default Overview;
