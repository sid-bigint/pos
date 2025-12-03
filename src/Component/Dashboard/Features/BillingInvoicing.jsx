
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation } from '../../../hooks/useConvexWithAuth';
import { api } from '../../../../convex/_generated/api';
import { Search, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const BillingInvoicing = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(undefined);
    const [paymentMethod, setPaymentMethod] = useState('cash');

    const products = useQuery(api.products.get) || [];
    const customers = useQuery(api.customers.get) || [];
    const createOrder = useMutation(api.orders.create);

    const currency = useMemo(() => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }), []);

    // Filter products based on search
    const filteredProducts = useMemo(() => {
        if (!searchQuery) return products;
        const query = searchQuery.toLowerCase();
        return products.filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query) ||
            p.sku?.toLowerCase().includes(query) ||
            p.barcode?.toLowerCase().includes(query)
        );
    }, [products, searchQuery]);

    // Add product to cart
    const addToCart = (product) => {
        setCart((prevCart) => {
            const existingItem = prevCart.find(item => item._id === product._id);
            const currentQuantity = existingItem ? existingItem.quantity : 0;

            if (currentQuantity + 1 > product.stock) {
                alert(`Cannot add more items. Only ${product.stock} in stock.`);
                return prevCart;
            }

            if (existingItem) {
                return prevCart.map(item =>
                    item._id === product._id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    // Update quantity
    const updateQuantity = (productId, delta) => {
        setCart((prevCart) => prevCart
            .map(item => {
                if (item._id !== productId) return item;

                const newQuantity = item.quantity + delta;
                if (delta > 0 && newQuantity > item.stock) {
                    alert(`Cannot add more items. Only ${item.stock} in stock.`);
                    return item;
                }

                return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
            })
            .filter(Boolean)
        );
    };

    // Remove from cart
    const removeFromCart = (productId) => {
        setCart((prevCart) => prevCart.filter(item => item._id !== productId));
    };

    const setQuantityDirect = (productId, value) => {
        setCart((prevCart) => prevCart.map(item => {
            if (item._id !== productId) return item;
            const parsed = parseInt(value, 10);
            if (Number.isNaN(parsed)) {
                return item;
            }
            const clamped = Math.min(Math.max(parsed, 1), item.stock);
            return { ...item, quantity: clamped };
        }));
    };

    // Calculate totals (5% GST)
    const { subtotal, tax, total } = useMemo(() => {
        const calcSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const calcTax = calcSubtotal * 0.05;
        return {
            subtotal: calcSubtotal,
            tax: calcTax,
            total: calcSubtotal + calcTax,
        };
    }, [cart]);

    const getCustomerName = (id) => {
        if (!id) return 'Walk-in Customer';
        return customers.find((customer) => customer._id === id)?.name || 'Customer';
    };

    const printInvoice = ({ orderId, items, totals, customerName, paymentMethod }) => {
        const date = new Date().toLocaleString();
        const rows = items.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${currency.format(item.price)}</td>
                <td>${currency.format(item.price * item.quantity)}</td>
            </tr>
        `).join('');

        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Invoice ${orderId}</title>
                    <style>
                        @page {
                            size: 72mm auto;
                            margin: 8mm 6mm;
                        }
                        body {
                            font-family: 'Arial', sans-serif;
                            margin: 0;
                            padding: 8px 6px;
                            color: #111;
                            width: 72mm;
                        }
                        h1 {
                            text-align: center;
                            font-size: 16px;
                            margin: 0;
                            text-transform: uppercase;
                            letter-spacing: 1px;
                        }
                        h2 {
                            text-align: center;
                            font-size: 11px;
                            font-weight: normal;
                            margin: 4px 0 8px;
                            color: #555;
                        }
                        .meta {
                            font-size: 11px;
                            margin-bottom: 8px;
                        }
                        .meta div {
                            display: flex;
                            justify-content: space-between;
                            margin-bottom: 2px;
                        }
                        table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 11px;
                        }
                        th, td {
                            border-bottom: 1px dashed #ccc;
                            padding: 4px 0;
                            text-align: left;
                        }
                        th:last-child, td:last-child {
                            text-align: right;
                        }
                        .totals {
                            margin-top: 10px;
                            font-size: 11px;
                        }
                        .totals div {
                            display: flex;
                            justify-content: space-between;
                            margin-bottom: 4px;
                        }
                        .totals .total {
                            font-weight: bold;
                            font-size: 12px;
                        }
                        .footer {
                            text-align: center;
                            font-size: 10px;
                            margin-top: 10px;
                            border-top: 1px dashed #ccc;
                            padding-top: 6px;
                        }
                        @media print {
                            body {
                                width: 72mm;
                            }
                        }
                    </style>
                </head>
                <body>
                    <h1>GrocerOS</h1>
                    <h2>Order ID: ${orderId}</h2>
                    <div class="meta">
                        <div><span>Date</span><span>${date}</span></div>
                        <div><span>Customer</span><span>${customerName}</span></div>
                        <div><span>Payment</span><span>${paymentMethod.toUpperCase()}</span></div>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Rate</th>
                                <th>Amt</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                    <div class="totals">
                        <div><span>Subtotal</span><span>${currency.format(totals.subtotal)}</span></div>
                        <div><span>GST (5%)</span><span>${currency.format(totals.tax)}</span></div>
                        <div class="total"><span>Total</span><span>${currency.format(totals.total)}</span></div>
                    </div>
                    <div class="footer">
                        Thank you for shopping with GrocerOS
                    </div>
                    <script>
                        window.print();
                        window.onafterprint = () => window.close();
                    </script>
                </body>
            </html>
        `;

        const printWindow = window.open('', '_blank', 'width=400,height=700');
        if (!printWindow) {
            alert('Pop-up blocked! Please allow pop-ups to print the invoice.');
            return;
        }
        printWindow.document.write(html);
        printWindow.document.close();
    };

    // Submit order
    const handleSubmit = async () => {
        if (cart.length === 0) {
            alert('Cart is empty');
            return;
        }

        const stockIssues = cart.filter(item => item.quantity > item.stock);
        if (stockIssues.length) {
            alert('One or more items exceed available stock. Please adjust quantities.');
            return;
        }

        const cartSnapshot = cart.map(item => ({ ...item }));
        const totalsSnapshot = { subtotal, tax, total };
        const customerName = getCustomerName(selectedCustomer);

        try {
            const orderId = await createOrder({
                customerId: selectedCustomer || undefined,
                items: cart.map(item => ({
                    productId: item._id,
                    quantity: item.quantity,
                    price: item.price,
                })),
                totalAmount: total,
                paymentMethod,
            });

            printInvoice({
                orderId,
                items: cartSnapshot,
                totals: totalsSnapshot,
                customerName,
                paymentMethod,
            });

            setCart([]);
            setSelectedCustomer(undefined);
        } catch (error) {
            console.error('Error creating order:', error);
            const errorMessage = error.message || 'Unknown error occurred';
            alert(`Failed to create order: ${errorMessage}`);
        }
    };

    return (
        <div className="flex flex-col bg-gray-50 dark:bg-gray-900">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 items-start">
                {/* Product Browser */}
                <div className="lg:col-span-2 flex flex-col space-y-3 overflow-hidden">
                    {/* Compact search bar */}
                    <div className="flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 shadow-sm">
                        <div className="flex items-center gap-2 flex-1">
                            <Search className="text-gray-400 h-4 w-4" />
                            <Input
                                type="text"
                                placeholder="Search name, category, SKU, barcode..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-8 border-none shadow-none px-1 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
                            />
                        </div>
                        <span className="hidden md:inline text-[11px] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                            {filteredProducts.length} products
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-1 mt-1">
                        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 pb-4 auto-rows-fr">
                            {filteredProducts.map((product) => {
                                const outOfStock = product.stock === 0;
                                return (
                                    <Card
                                        key={product._id}
                                        className={`flex flex-col cursor-pointer transition-all border text-sm ${outOfStock
                                                ? 'opacity-60 cursor-not-allowed border-red-200 dark:border-red-800'
                                                : 'hover:shadow-lg border-gray-200 dark:border-gray-700'
                                            }`}
                                        onClick={() => !outOfStock && addToCart(product)}
                                    >
                                        <CardContent className="p-3 flex flex-col gap-2 flex-1">
                                            <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
                                                <span>{product.category}</span>
                                                {product.sku && <span>{product.sku}</span>}
                                            </div>
                                            <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center overflow-hidden">
                                                <img
                                                    src={`https://source.unsplash.com/160x120/?grocery,${encodeURIComponent(product.name)}`}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                                <ShoppingCart className="h-8 w-8 text-gray-400 dark:text-gray-500 absolute pointer-events-none" />
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                                                    {product.name}
                                                </h3>
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-semibold text-green-600 dark:text-green-400">
                                                        {currency.format(product.price)}
                                                    </span>
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full ${product.stock > 10
                                                                ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200'
                                                                : product.stock > 0
                                                                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200'
                                                                    : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200'
                                                            }`}
                                                    >
                                                        {product.stock} in stock
                                                    </span>
                                                </div>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                disabled={outOfStock}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    if (!outOfStock) addToCart(product);
                                                }}
                                                className="mt-auto text-xs"
                                            >
                                                Add to cart
                                            </Button>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                            {!filteredProducts.length && (
                                <div className="col-span-full flex flex-col items-center justify-center py-16 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-center">
                                    <Search className="h-10 w-10 text-gray-400 mb-3" />
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">No products matched your search.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Invoice Panel */}
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    {/* Invoice header */}
                    <div className="px-6 pt-5 pb-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Invoice</h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Select customer, review cart and complete sale.
                            </p>
                        </div>
                        <ShoppingCart className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                    </div>

                    {/* Invoice body */}
                    <div className="px-6 py-4 flex flex-col gap-4 bg-gray-50/60 dark:bg-transparent">
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Customer (optional)
                                </label>
                                <select
                                    value={selectedCustomer || ''}
                                    onChange={(e) => setSelectedCustomer(e.target.value || undefined)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    <option value="">Walk-in customer</option>
                                    {customers.map((customer) => (
                                        <option key={customer._id} value={customer._id}>
                                            {customer.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Payment Method
                                </label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                >
                                    <option value="cash">Cash</option>
                                    <option value="card">Card</option>
                                    <option value="upi">UPI</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-3 pr-1">
                            {cart.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-48 text-gray-400 dark:text-gray-500 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                                    <ShoppingCart className="h-12 w-12 mb-2" />
                                    <p className="text-sm">Cart is empty</p>
                                </div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item._id} className="p-3 bg-gray-50 dark:bg-gray-700/60 rounded-lg space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.name}</h4>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {currency.format(item.price)} • Stock {item.stock}
                                                </p>
                                            </div>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => removeFromCart(item._id)}
                                                className="h-8 w-8 text-red-500 hover:text-red-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    onClick={() => updateQuantity(item._id, -1)}
                                                    className="h-8 w-8"
                                                >
                                                    <Minus className="h-4 w-4" />
                                                </Button>
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    max={item.stock}
                                                    value={item.quantity}
                                                    onChange={(e) => setQuantityDirect(item._id, e.target.value)}
                                                    className="w-16 h-8 text-center text-sm font-semibold"
                                                />
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    onClick={() => updateQuantity(item._id, 1)}
                                                    className="h-8 w-8"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                </Button>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {currency.format(item.price * item.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Totals + action bar pinned at panel bottom */}
                        <div className="mt-2 pt-3 border-t border-gray-200 dark:border-gray-700 bg-white/90 dark:bg-gray-800/95 rounded-t-xl shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
                            <div className="flex items-center justify-between mb-2 text-sm">
                                <div className="space-y-1">
                                    <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
                                        <span>Subtotal</span>
                                        <span className="font-medium">{currency.format(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
                                        <span>GST (5%)</span>
                                        <span className="font-medium">{currency.format(tax)}</span>
                                    </div>
                                </div>
                            </div>
                            <Button
                                onClick={handleSubmit}
                                disabled={cart.length === 0}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                Complete Sale • {currency.format(total)}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BillingInvoicing;

