import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useMutation } from '../../../../hooks/useConvexWithAuth';
import { api } from '../../../../../convex/_generated/api';
import EditProductDialog from './EditProductDialog';

const ProductTable = ({ products }) => {
    const deleteProduct = useMutation(api.products.remove);
    const [editingProduct, setEditingProduct] = useState(null);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await deleteProduct({ id });
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    if (!products || products.length === 0) {
        return (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400">No products found. Add your first product to get started.</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700">
            <Table>
                <TableHeader>
                    <TableRow className="dark:border-gray-700">
                        <TableHead className="dark:text-gray-400">Name</TableHead>
                        <TableHead className="dark:text-gray-400">Category</TableHead>
                        <TableHead className="dark:text-gray-400">SKU</TableHead>
                        <TableHead className="dark:text-gray-400">Price</TableHead>
                        <TableHead className="dark:text-gray-400">Stock</TableHead>
                        <TableHead className="dark:text-gray-400">Stock Price</TableHead>

                        <TableHead className="dark:text-gray-400">Barcode</TableHead>
                        <TableHead className="text-right dark:text-gray-400">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => (
                        <TableRow key={product._id} className="dark:border-gray-700">
                            <TableCell className="font-medium dark:text-gray-200">{product.name}</TableCell>
                            <TableCell className="dark:text-gray-300">{product.category}</TableCell>
                            <TableCell className="dark:text-gray-300">{product.sku || '-'}</TableCell>
                            <TableCell className="dark:text-gray-300">₹{product.price.toFixed(2)}</TableCell>
                            <TableCell>
                                <span className={`px-2 py-1 rounded-full text-xs ${product.stock < 10
                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                    : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    }`}>
                                    {product.stock}
                                </span>
                            </TableCell>
                            <TableCell className="dark:text-gray-300">₹{(product.price * product.stock).toFixed(2)}</TableCell>
                            <TableCell className="dark:text-gray-300">{product.barcode || '-'}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm" className="dark:text-gray-400 dark:hover:text-gray-200">
                                            <MoreVertical className="w-4 h-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="dark:bg-gray-800 dark:border-gray-700">
                                        <DropdownMenuItem
                                            className="dark:text-gray-300 dark:focus:bg-gray-700 cursor-pointer"
                                            onSelect={(e) => {
                                                e.preventDefault();
                                                setEditingProduct(product);
                                            }}
                                        >
                                            <Pencil className="w-4 h-4 mr-2" />
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            className="text-red-600 dark:text-red-400 dark:focus:bg-red-900/20 cursor-pointer"
                                            onClick={() => handleDelete(product._id)}
                                        >
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            {editingProduct && (
                <EditProductDialog
                    product={editingProduct}
                    open={Boolean(editingProduct)}
                    onOpenChange={(next) => {
                        if (!next) {
                            setEditingProduct(null);
                        }
                    }}
                />
            )}
        </div>
    );
};

export default ProductTable;
