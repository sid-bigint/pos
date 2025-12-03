import React, { useState } from 'react';
import { useAction } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Upload, FileText, CheckCircle, AlertCircle, ShoppingCart } from "lucide-react";
import AddProductDialog from './Inventory/AddProductDialog';

const InvoiceOCR = () => {
    const [image, setImage] = useState(null);
    const [ocrText, setOcrText] = useState('');
    const [parsedData, setParsedData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [error, setError] = useState(null);
    const [productsForDialog, setProductsForDialog] = useState(null);

    const extractInvoiceData = useAction(api.openai.extractInvoiceData);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result);
                setOcrText('');
                setParsedData(null);
                setError(null);
                setStatus('');
            };
            reader.readAsDataURL(file);
        }
    };

    const processInvoice = async () => {
        if (!image) return;

        setLoading(true);
        setError(null);

        try {
            // Step 1: AI Extraction (Directly from Image)
            setStatus('Analyzing invoice with AI...');

            // Ensure image is base64
            const resultData = await extractInvoiceData({ image });

            setParsedData(resultData);
            setStatus('Done!');

        } catch (err) {
            console.error(err);
            setError(err.message || "Failed to process invoice");
        } finally {
            setLoading(false);
        }
    };

    const handleAddToInventory = () => {
        if (!parsedData || !parsedData.items) return;

        // Convert invoice items to product format
        const products = parsedData.items.map(item => ({
            name: item.item || '',
            company: '',
            category: 'Other', // Default category
            description: `From invoice ${parsedData.invoice_number || ''}`,
            price: item.rate?.toString() || '',
            stock: item.qty?.toString() || '',
            sku: '',
            barcode: '',
        }));

        setProductsForDialog(products);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Invoice OCR Scanner</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Upload & Preview */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Upload Invoice</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-center w-full">
                                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400" />
                                        <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG or PDF (MAX. 800x400px)</p>
                                    </div>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </label>
                            </div>

                            {image && (
                                <div className="mt-4">
                                    <p className="text-sm font-medium mb-2">Preview:</p>
                                    <img src={image} alt="Invoice Preview" className="max-h-64 rounded border mx-auto" />
                                </div>
                            )}

                            <Button
                                onClick={processInvoice}
                                disabled={!image || loading}
                                className="w-full"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {status}
                                    </>
                                ) : (
                                    <>
                                        <FileText className="mr-2 h-4 w-4" />
                                        Process Invoice
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                </div>

                {/* Right Column: Results */}
                <div className="space-y-6">
                    {parsedData && (
                        <Card className="bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between text-green-700 dark:text-green-400">
                                    <div className="flex items-center">
                                        <CheckCircle className="mr-2 h-5 w-5" />
                                        Extracted Data
                                    </div>
                                    <Button
                                        onClick={handleAddToInventory}
                                        className="bg-green-600 hover:bg-green-700"
                                        size="sm"
                                    >
                                        <ShoppingCart className="mr-2 h-4 w-4" />
                                        Add to Inventory
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Invoice #</p>
                                            <p className="font-medium">{parsedData.invoice_number || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Date</p>
                                            <p className="font-medium">{parsedData.invoice_date || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500 mb-2">Items</p>
                                        <div className="border rounded-md overflow-hidden bg-white dark:bg-gray-800">
                                            <table className="w-full text-sm">
                                                <thead className="bg-gray-50 dark:bg-gray-700">
                                                    <tr>
                                                        <th className="px-3 py-2 text-left">Item</th>
                                                        <th className="px-3 py-2 text-right">Qty</th>
                                                        <th className="px-3 py-2 text-right">Rate</th>
                                                        <th className="px-3 py-2 text-right">Amount</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {parsedData.items?.map((item, i) => (
                                                        <tr key={i} className="border-t dark:border-gray-700">
                                                            <td className="px-3 py-2">{item.item}</td>
                                                            <td className="px-3 py-2 text-right">{item.qty}</td>
                                                            <td className="px-3 py-2 text-right">{item.rate}</td>
                                                            <td className="px-3 py-2 text-right">{item.amount}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    <div className="space-y-1 pt-2 border-t dark:border-gray-700">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500">Subtotal</span>
                                            <span>{parsedData.subtotal}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500">Tax</span>
                                            <span>{parsedData.tax}</span>
                                        </div>
                                        <div className="flex justify-between font-bold text-lg">
                                            <span>Total</span>
                                            <span>{parsedData.total}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {ocrText && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm text-gray-500">Raw OCR Text</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-4 rounded overflow-auto max-h-60 whitespace-pre-wrap">
                                    {ocrText}
                                </pre>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* Hidden AddProductDialog that opens when products are set */}
            <AddProductDialog
                initialProducts={productsForDialog}
                onOpenChange={(open) => {
                    if (!open) {
                        setProductsForDialog(null);
                    }
                }}
            />
        </div>
    );
};

export default InvoiceOCR;
