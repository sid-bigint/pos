import React, { useState } from 'react';
import { useQuery } from '../../../hooks/useConvexWithAuth';
import { api } from '../../../../convex/_generated/api';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Camera, Search, Package, Barcode as BarcodeIcon } from 'lucide-react';
import BarcodeScanner from './BarcodeScanner';
import Barcode from 'react-barcode';

const BarcodeSKUSystem = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const products = useQuery(api.products.get);

    const handleBarcodeScan = (code) => {
        setSearchTerm(code);
        setShowScanner(false);

        // Auto-select product if found
        const product = products?.find(p =>
            p.barcode === code || p.sku === code
        );
        if (product) {
            setSelectedProduct(product);
        }
    };

    const handleSearch = () => {
        if (!searchTerm || !products) return;

        const product = products.find(p =>
            p.barcode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (product) {
            setSelectedProduct(product);
        } else {
            alert('Product not found');
        }
    };

    const handlePrintBarcode = () => {
        if (!selectedProduct) return;
        window.print();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Barcode & SKU System</h2>
                    <p className="text-gray-500 dark:text-gray-400">Scan, search, and generate barcodes for your products</p>
                </div>
            </div>

            {/* Search and Scan Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Find Product</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder="Search by barcode, SKU, or product name..."
                                className="pl-10"
                            />
                        </div>
                        <Button onClick={handleSearch}>
                            <Search className="w-4 h-4 mr-2" />
                            Search
                        </Button>
                        <Button onClick={() => setShowScanner(true)} variant="outline">
                            <Camera className="w-4 h-4 mr-2" />
                            Scan
                        </Button>
                    </div>

                    {selectedProduct && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                <span className="font-semibold text-blue-900 dark:text-blue-100">Product Found</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">Name:</span>
                                    <span className="ml-2 font-medium">{selectedProduct.name}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">Category:</span>
                                    <span className="ml-2 font-medium">{selectedProduct.category}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">SKU:</span>
                                    <span className="ml-2 font-medium font-mono">{selectedProduct.sku || 'N/A'}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">Barcode:</span>
                                    <span className="ml-2 font-medium font-mono">{selectedProduct.barcode || 'N/A'}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">Price:</span>
                                    <span className="ml-2 font-medium">₹{selectedProduct.price.toFixed(2)}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 dark:text-gray-400">Stock:</span>
                                    <span className="ml-2 font-medium">{selectedProduct.stock}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Barcode Display Section */}
            {selectedProduct && selectedProduct.barcode && (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Generated Barcode</CardTitle>
                        <Button onClick={handlePrintBarcode} size="sm">
                            <BarcodeIcon className="w-4 h-4 mr-2" />
                            Print Barcode
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                            <div className="bg-white p-4 rounded" id="barcode-print-area">
                                <Barcode
                                    value={selectedProduct.barcode}
                                    width={2}
                                    height={80}
                                    displayValue={true}
                                    fontSize={14}
                                />
                                <div className="text-center mt-2">
                                    <p className="font-semibold text-sm">{selectedProduct.name}</p>
                                    <p className="text-xs text-gray-500">₹{selectedProduct.price.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Product List with Barcodes */}
            <Card>
                <CardHeader>
                    <CardTitle>All Products with Barcodes</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {products?.filter(p => p.barcode || p.sku).map((product) => (
                            <div
                                key={product._id}
                                onClick={() => setSelectedProduct(product)}
                                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                            >
                                <div className="flex-1">
                                    <p className="font-medium">{product.name}</p>
                                    <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        {product.sku && <span>SKU: {product.sku}</span>}
                                        {product.barcode && <span>Barcode: {product.barcode}</span>}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">₹{product.price.toFixed(2)}</p>
                                    <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                                </div>
                            </div>
                        ))}
                        {products?.filter(p => p.barcode || p.sku).length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                                No products with barcodes or SKUs found
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Barcode Scanner Dialog */}
            <Dialog open={showScanner} onOpenChange={setShowScanner}>
                <DialogContent className="max-w-md">
                    <BarcodeScanner
                        onScan={handleBarcodeScan}
                        onClose={() => setShowScanner(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #barcode-print-area,
                    #barcode-print-area * {
                        visibility: visible;
                    }
                    #barcode-print-area {
                        position: absolute;
                        left: 50%;
                        top: 50%;
                        transform: translate(-50%, -50%);
                    }
                }
            `}</style>
        </div>
    );
};

export default BarcodeSKUSystem;
