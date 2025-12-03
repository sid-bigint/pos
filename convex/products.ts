import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all products for a specific user
export const get = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("products")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();
    },
});

// Search products
export const search = query({
    args: {
        clerkUserId: v.string(),
        searchTerm: v.string(),
    },
    handler: async (ctx, args) => {
        const allProducts = await ctx.db
            .query("products")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        const searchLower = args.searchTerm.toLowerCase();

        return allProducts.filter(
            (product) =>
                product.name.toLowerCase().includes(searchLower) ||
                product.sku?.toLowerCase().includes(searchLower) ||
                product.barcode?.toLowerCase().includes(searchLower) ||
                product.company?.toLowerCase().includes(searchLower)
        );
    },
});

// Get products by category
export const getByCategory = query({
    args: {
        clerkUserId: v.string(),
        category: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("products")
            .withIndex("by_category", (q) => q.eq("category", args.category))
            .filter((q) => q.eq(q.field("ownerId"), args.clerkUserId))
            .collect();
    },
});

// Add a new product
export const add = mutation({
    args: {
        clerkUserId: v.string(),
        name: v.string(),
        description: v.optional(v.string()),
        price: v.number(),
        stock: v.number(),
        category: v.string(),
        barcode: v.optional(v.string()),
        sku: v.optional(v.string()),
        company: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        if (args.price < 0) {
            throw new Error("Price cannot be negative");
        }
        if (args.stock < 0) {
            throw new Error("Stock cannot be negative");
        }

        const { clerkUserId, ...productData } = args;

        return await ctx.db.insert("products", {
            ...productData,
            ownerId: clerkUserId,
            createdAt: Date.now(),
        });
    },
});

// Update an existing product
export const update = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("products"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        price: v.optional(v.number()),
        stock: v.optional(v.number()),
        category: v.optional(v.string()),
        barcode: v.optional(v.string()),
        sku: v.optional(v.string()),
        company: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const product = await ctx.db.get(args.id);
        if (!product) {
            throw new Error("Product not found");
        }
        if (product.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        if (args.price !== undefined && args.price < 0) {
            throw new Error("Price cannot be negative");
        }
        if (args.stock !== undefined && args.stock < 0) {
            throw new Error("Stock cannot be negative");
        }

        const { id, clerkUserId, ...rest } = args;
        await ctx.db.patch(id, rest);
    },
});

// Delete a product
export const remove = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("products"),
    },
    handler: async (ctx, args) => {
        const product = await ctx.db.get(args.id);
        if (!product) {
            throw new Error("Product not found");
        }
        if (product.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.delete(args.id);
    },
});

// Get low stock products
export const getLowStock = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        const allProducts = await ctx.db
            .query("products")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        return allProducts.filter((product) => product.stock <= 10);
    },
});
