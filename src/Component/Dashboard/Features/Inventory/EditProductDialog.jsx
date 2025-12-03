import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation } from '../../../../hooks/useConvexWithAuth';
import { api } from '../../../../../convex/_generated/api';

const CATEGORY_OPTIONS = [
    'Fruits',
    'Vegetables',
    'Dairy',
    'Beverages',
    'Snacks',
    'Meat',
    'Bakery',
    'Frozen',
    'Personal Care',
    'Household',
    'Other',
];

const EditProductDialog = ({ product, children, open, onOpenChange }) => {
    const [internalOpen, setInternalOpen] = useState(false);
    const dialogOpen = open ?? internalOpen;
    const setDialogOpen = onOpenChange ?? setInternalOpen;
    const [form, setForm] = useState(product);
    const updateProduct = useMutation(api.products.update);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (dialogOpen) {
            setForm({
                name: product.name || '',
                company: product.company || '',
                category: product.category || '',
                description: product.description || '',
                price: product.price?.toString() || '',
                stock: product.stock?.toString() || '',
                sku: product.sku || '',
                barcode: product.barcode || '',
            });
        }
    }, [dialogOpen, product]);

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.category || !form.price || !form.stock) return;

        try {
            setSaving(true);
            await updateProduct({
                id: product._id,
                name: form.name,
                company: form.company || undefined,
                category: form.category,
                description: form.description || undefined,
                price: parseFloat(form.price),
                stock: parseInt(form.stock, 10),
                sku: form.sku || undefined,
                barcode: form.barcode || undefined,
            });
            setDialogOpen(false);
        } catch (error) {
            console.error('Error updating product:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            {children && (
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
            )}
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Product</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Name *</Label>
                            <Input value={form?.name || ''} onChange={(e) => handleChange('name', e.target.value)} required />
                        </div>
                        <div>
                            <Label>Company/Brand</Label>
                            <Input value={form?.company || ''} onChange={(e) => handleChange('company', e.target.value)} />
                        </div>
                        <div>
                            <Label>Category *</Label>
                            <Select value={form?.category || ''} onValueChange={(value) => handleChange('category', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {CATEGORY_OPTIONS.map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Price (₹) *</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={form?.price || ''}
                                onChange={(e) => handleChange('price', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>Stock *</Label>
                            <Input
                                type="number"
                                value={form?.stock || ''}
                                onChange={(e) => handleChange('stock', e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label>SKU</Label>
                            <Input value={form?.sku || ''} onChange={(e) => handleChange('sku', e.target.value)} />
                        </div>
                        <div>
                            <Label>Barcode</Label>
                            <Input value={form?.barcode || ''} onChange={(e) => handleChange('barcode', e.target.value)} />
                        </div>
                        <div className="md:col-span-2">
                            <Label>Description</Label>
                            <Input value={form?.description || ''} onChange={(e) => handleChange('description', e.target.value)} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save changes'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default EditProductDialog;

