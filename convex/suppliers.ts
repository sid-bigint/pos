import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all suppliers
export const get = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("suppliers")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();
    },
});

// Create a new supplier
export const create = mutation({
    args: {
        clerkUserId: v.string(),
        name: v.string(),
        contactPerson: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { clerkUserId, ...supplierData } = args;

        return await ctx.db.insert("suppliers", {
            ...supplierData,
            ownerId: clerkUserId,
            createdAt: Date.now(),
        });
    },
});

// Update an existing supplier
export const update = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("suppliers"),
        name: v.optional(v.string()),
        contactPerson: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const supplier = await ctx.db.get(args.id);
        if (!supplier) {
            throw new Error("Supplier not found");
        }
        if (supplier.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        const { id, clerkUserId, ...rest } = args;
        await ctx.db.patch(id, rest);
    },
});

// Delete a supplier
export const remove = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("suppliers"),
    },
    handler: async (ctx, args) => {
        const supplier = await ctx.db.get(args.id);
        if (!supplier) {
            throw new Error("Supplier not found");
        }
        if (supplier.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.delete(args.id);
    },
});
