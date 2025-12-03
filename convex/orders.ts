import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all orders
export const get = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        const orders = await ctx.db
            .query("orders")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .order("desc")
            .collect();

        return orders;
    },
});

// Get order by ID with items
export const getById = query({
    args: {
        clerkUserId: v.string(),
        id: v.id("orders"),
    },
    handler: async (ctx, args) => {
        const order = await ctx.db.get(args.id);
        if (!order) {
            throw new Error("Order not found");
        }

        if (order.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        const items = await ctx.db
            .query("orderItems")
            .withIndex("by_order", (q) => q.eq("orderId", args.id))
            .collect();

        return { ...order, items };
    },
});

// Get orders by date range
export const getByDateRange = query({
    args: {
        clerkUserId: v.string(),
        startDate: v.number(),
        endDate: v.number(),
    },
    handler: async (ctx, args) => {
        const allOrders = await ctx.db
            .query("orders")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        return allOrders.filter(
            (order) => order.date >= args.startDate && order.date <= args.endDate
        );
    },
});

// Create a new order
export const create = mutation({
    args: {
        clerkUserId: v.string(),
        customerId: v.optional(v.id("customers")),
        items: v.array(
            v.object({
                productId: v.id("products"),
                quantity: v.number(),
                price: v.number(),
            })
        ),
        totalAmount: v.number(),
        paymentMethod: v.string(),
    },
    handler: async (ctx, args) => {
        if (args.items.length === 0) {
            throw new Error("Order must have at least one item");
        }

        // Verify all products exist and have sufficient stock
        for (const item of args.items) {
            const product = await ctx.db.get(item.productId);
            if (!product) {
                throw new Error(`Product ${item.productId} not found`);
            }
            if (product.stock < item.quantity) {
                throw new Error(
                    `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`
                );
            }
        }

        const { clerkUserId, items, ...orderData } = args;

        // Create the order
        const orderId = await ctx.db.insert("orders", {
            ...orderData,
            ownerId: clerkUserId,
            status: "completed",
            date: Date.now(),
            createdBy: clerkUserId,
            createdAt: Date.now(),
        });

        // Create order items and update stock
        for (const item of items) {
            await ctx.db.insert("orderItems", {
                orderId,
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
            });

            // Update product stock
            const product = await ctx.db.get(item.productId);
            if (product) {
                await ctx.db.patch(item.productId, {
                    stock: product.stock - item.quantity,
                });
            }
        }

        return orderId;
    },
});

// Get order statistics
export const getStats = query({
    args: {
        clerkUserId: v.string(),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        let orders = await ctx.db
            .query("orders")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        // Filter by date range if provided
        if (args.startDate && args.endDate) {
            orders = orders.filter(
                (order) => order.date >= args.startDate! && order.date <= args.endDate!
            );
        }

        const totalOrders = orders.length;
        const totalRevenue = orders.reduce(
            (sum, order) => sum + order.totalAmount,
            0
        );
        const completedOrders = orders.filter(
            (order) => order.status === "completed"
        ).length;

        return {
            totalOrders,
            totalRevenue,
            completedOrders,
            averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        };
    },
});

// Update order status
export const updateStatus = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("orders"),
        status: v.string(),
    },
    handler: async (ctx, args) => {
        const order = await ctx.db.get(args.id);
        if (!order) {
            throw new Error("Order not found");
        }
        if (order.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.patch(args.id, { status: args.status });
    },
});
