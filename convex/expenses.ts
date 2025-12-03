import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all expenses
export const get = query({
    args: {
        clerkUserId: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("expenses")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .order("desc")
            .collect();
    },
});

// Get expenses by date range
export const getByDateRange = query({
    args: {
        clerkUserId: v.string(),
        startDate: v.number(),
        endDate: v.number(),
    },
    handler: async (ctx, args) => {
        const allExpenses = await ctx.db
            .query("expenses")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        return allExpenses.filter(
            (expense) =>
                expense.date >= args.startDate && expense.date <= args.endDate
        );
    },
});

// Get expenses by category
export const getByCategory = query({
    args: {
        clerkUserId: v.string(),
        category: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("expenses")
            .withIndex("by_category", (q) => q.eq("category", args.category))
            .filter((q) => q.eq(q.field("ownerId"), args.clerkUserId))
            .collect();
    },
});

// Create a new expense
export const create = mutation({
    args: {
        clerkUserId: v.string(),
        description: v.string(),
        amount: v.number(),
        date: v.number(),
        category: v.string(),
    },
    handler: async (ctx, args) => {
        if (args.amount < 0) {
            throw new Error("Amount cannot be negative");
        }

        const { clerkUserId, ...expenseData } = args;

        return await ctx.db.insert("expenses", {
            ...expenseData,
            ownerId: clerkUserId,
            createdAt: Date.now(),
        });
    },
});

// Update an existing expense
export const update = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("expenses"),
        description: v.optional(v.string()),
        amount: v.optional(v.number()),
        date: v.optional(v.number()),
        category: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const expense = await ctx.db.get(args.id);
        if (!expense) {
            throw new Error("Expense not found");
        }
        if (expense.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        if (args.amount !== undefined && args.amount < 0) {
            throw new Error("Amount cannot be negative");
        }

        const { id, clerkUserId, ...rest } = args;
        await ctx.db.patch(id, rest);
    },
});

// Delete an expense
export const remove = mutation({
    args: {
        clerkUserId: v.string(),
        id: v.id("expenses"),
    },
    handler: async (ctx, args) => {
        const expense = await ctx.db.get(args.id);
        if (!expense) {
            throw new Error("Expense not found");
        }
        if (expense.ownerId !== args.clerkUserId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.delete(args.id);
    },
});

// Get expense statistics
export const getStats = query({
    args: {
        clerkUserId: v.string(),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        let expenses = await ctx.db
            .query("expenses")
            .withIndex("by_owner", (q) => q.eq("ownerId", args.clerkUserId))
            .collect();

        // Filter by date range if provided
        if (args.startDate && args.endDate) {
            expenses = expenses.filter(
                (expense) =>
                    expense.date >= args.startDate! && expense.date <= args.endDate!
            );
        }

        const totalExpenses = expenses.reduce(
            (sum, expense) => sum + expense.amount,
            0
        );

        // Group by category
        const byCategory: Record<string, number> = {};
        expenses.forEach((expense) => {
            byCategory[expense.category] =
                (byCategory[expense.category] || 0) + expense.amount;
        });

        return {
            totalExpenses,
            expenseCount: expenses.length,
            byCategory,
        };
    },
});
