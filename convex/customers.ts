import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all customers
export const get = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("customers")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();
    },
});

// Search customers
export const search = query({
    args: {
        clerkUserId: v.string(),
        searchTerm: v.string(),
    },
    handler: async (ctx, args) => {
        const allCustomers = await ctx.db
            .query("customers")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        const searchLower = args.searchTerm.toLowerCase();

        return allCustomers.filter(
            (customer) =>
                customer.name.toLowerCase().includes(searchLower) ||
                customer.email?.toLowerCase().includes(searchLower) ||
                customer.phone?.includes(searchLower)
        );
    },
});

// Create a new customer
export const create = mutation({
    args: {
        clerkUserId: v.string(),
        name: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { clerkUserId, ...customerData } = args;

        return await ctx.db.insert("customers", {
            ...customerData,
            ownerId: clerkUserId,
            loyaltyPoints: 0,
            createdAt: Date.now(),
        });
    },
});

// Update customer
export const update = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("customers"),
        name: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
        loyaltyPoints: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const customer = await ctx.db.get(args.id);
        if (!customer) {
            throw new Error("Customer not found");
        }
        if (customer.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        const { id, clerkUserId, ...rest } = args;
        await ctx.db.patch(id, rest);
    },
});

// Delete customer
export const remove = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("customers"),
    },
    handler: async (ctx, args) => {
        const customer = await ctx.db.get(args.id);
        if (!customer) {
            throw new Error("Customer not found");
        }
        if (customer.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.delete(args.id);
    },
});

// Get customer statistics
export const getStats = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        const customers = await ctx.db
            .query("customers")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        const totalCustomers = customers.length;
        const totalLoyaltyPoints = customers.reduce(
            (sum, customer) => sum + customer.loyaltyPoints,
            0
        );

        return {
            totalCustomers,
            totalLoyaltyPoints,
            averageLoyaltyPoints:
                totalCustomers > 0 ? totalLoyaltyPoints / totalCustomers : 0,
        };
    },
});
