import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { useMutation } from '../../../../hooks/useConvexWithAuth';
import { api } from '../../../../../convex/_generated/api';

const AddProductDialog = ({ children, initialProducts, onOpenChange: externalOnOpenChange }) => {
    const [open, setOpen] = useState(false);
    const addProduct = useMutation(api.products.add);

    const emptyProduct = {
        name: '',
        company: '',
        category: '',
        description: '',
        price: '',
        stock: '',
        sku: '',
        barcode: '',
    };

    const [products, setProducts] = useState([{ ...emptyProduct }]);

    // Update products when initialProducts changes
    useEffect(() => {
        if (initialProducts && initialProducts.length > 0) {
            setProducts(initialProducts);
            setOpen(true);
        }
    }, [initialProducts]);

    const handleOpenChange = (newOpen) => {
        setOpen(newOpen);
        if (externalOnOpenChange) {
            externalOnOpenChange(newOpen);
        }
        // Reset to empty when closing
        if (!newOpen) {
            setProducts([{ ...emptyProduct }]);
        }
    };

    const addProductRow = () => {
        setProducts([...products, { ...emptyProduct }]);
    };

    const removeProductRow = (index) => {
        if (products.length > 1) {
            setProducts(products.filter((_, i) => i !== index));
        }
    };

    const updateProduct = (index, field, value) => {
        const updatedProducts = [...products];
        updatedProducts[index][field] = value;
        setProducts(updatedProducts);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Add all products
            for (const product of products) {
                if (product.name && product.category && product.price && product.stock) {
                    await addProduct({
                        name: product.name,
                        description: product.description || undefined,
                        price: parseFloat(product.price),
                        stock: parseInt(product.stock),
                        category: product.category,
                        barcode: product.barcode || undefined,
                        sku: product.sku || undefined,
                        company: product.company || undefined,
                    });
                }
            }
            setProducts([{ ...emptyProduct }]);
            handleOpenChange(false);
        } catch (error) {
            console.error('Error adding products:', error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                {children || (
                    <Button className="bg-green-600 hover:bg-green-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="max-w-[90vw] w-[90vw] max-h-[95vh] h-[95vh] p-0 flex flex-col" style={{ width: '90vw', maxWidth: '90vw' }}>
                <div className="p-4 border-b dark:border-gray-700">
                    <DialogTitle className="text-xl font-bold">Add Products</DialogTitle>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Add one or multiple products at once</p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                    <div className="flex-1 overflow-y-auto px-4">
                        <table className="w-full border-collapse">
                            <thead className="sticky top-0 bg-white dark:bg-gray-800 z-10">
                                <tr className="border-b dark:border-gray-700">
                                    <th className="text-left p-2 text-sm font-semibold">#</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[180px]">Product Name *</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[150px]">Company/Brand</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[150px]">Category *</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[120px]">Price (₹) *</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[100px]">Stock *</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[120px]">SKU</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[120px]">Barcode</th>
                                    <th className="text-left p-2 text-sm font-semibold min-w-[180px]">Description</th>
                                    <th className="text-left p-2 text-sm font-semibold w-[50px]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product, index) => (
                                    <tr key={index} className="border-b dark:border-gray-700">
                                        <td className="p-2 text-sm text-gray-600 dark:text-gray-400">{index + 1}</td>
                                        <td className="p-2">
                                            <Input
                                                value={product.name}
                                                onChange={(e) => updateProduct(index, 'name', e.target.value)}
                                                placeholder="e.g., Fresh Apple"
                                                required
                                                className="min-w-[180px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Input
                                                value={product.company}
                                                onChange={(e) => updateProduct(index, 'company', e.target.value)}
                                                placeholder="e.g., Farm Fresh"
                                                className="min-w-[150px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Select
                                                value={product.category}
                                                onValueChange={(value) => updateProduct(index, 'category', value)}
                                            >
                                                <SelectTrigger className="min-w-[150px]">
                                                    <SelectValue placeholder="Select" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Fruits">Fruits</SelectItem>
                                                    <SelectItem value="Vegetables">Vegetables</SelectItem>
                                                    <SelectItem value="Dairy">Dairy</SelectItem>
                                                    <SelectItem value="Beverages">Beverages</SelectItem>
                                                    <SelectItem value="Snacks">Snacks</SelectItem>
                                                    <SelectItem value="Meat">Meat</SelectItem>
                                                    <SelectItem value="Bakery">Bakery</SelectItem>
                                                    <SelectItem value="Frozen">Frozen</SelectItem>
                                                    <SelectItem value="Personal Care">Personal Care</SelectItem>
                                                    <SelectItem value="Household">Household</SelectItem>
                                                    <SelectItem value="Other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </td>
                                        <td className="p-2">
                                            <Input
                                                type="number"
                                                step="0.01"
                                                value={product.price}
                                                onChange={(e) => updateProduct(index, 'price', e.target.value)}
                                                placeholder="0.00"
                                                required
                                                className="min-w-[120px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Input
                                                type="number"
                                                value={product.stock}
                                                onChange={(e) => updateProduct(index, 'stock', e.target.value)}
                                                placeholder="0"
                                                required
                                                className="min-w-[100px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Input
                                                value={product.sku}
                                                onChange={(e) => updateProduct(index, 'sku', e.target.value)}
                                                placeholder="SKU"
                                                className="min-w-[120px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Input
                                                value={product.barcode}
                                                onChange={(e) => updateProduct(index, 'barcode', e.target.value)}
                                                placeholder="Barcode"
                                                className="min-w-[120px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Input
                                                value={product.description}
                                                onChange={(e) => updateProduct(index, 'description', e.target.value)}
                                                placeholder="Description"
                                                className="min-w-[180px]"
                                            />
                                        </td>
                                        <td className="p-2">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeProductRow(index)}
                                                disabled={products.length === 1}
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center p-4 border-t dark:border-gray-700 bg-white dark:bg-gray-800">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={addProductRow}
                            className="flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Add Another Product
                        </Button>
                        <div className="flex gap-3">
                            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" className="bg-green-600 hover:bg-green-700 px-8">
                                Add {products.length} Product{products.length > 1 ? 's' : ''}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AddProductDialog;
