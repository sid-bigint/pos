import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get or create user from Clerk identity
export const getOrCreate = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();

        if (!identity) {
            // Return null instead of throwing to avoid frontend crashes
            return null;
        }

        // Check if user already exists
        const existingUser = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (existingUser) {
            return existingUser;
        }

        // Create new user
        const userId = await ctx.db.insert("users", {
            clerkId: identity.subject,
            name: identity.name || "Unknown",
            email: identity.email || "",
            role: "staff", // Default role
            createdAt: Date.now(),
        });

        return await ctx.db.get(userId);
    },
});

// Get current user
export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();

        if (!identity) {
            return null;
        }

        return await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .first();
    },
});

// Update user role (admin only)
export const updateRole = mutation({
    args: {
        userId: v.id("users"),
        role: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();

        if (!identity) {
            throw new Error("Unauthenticated");
        }

        // Get current user
        const currentUser = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!currentUser || currentUser.role !== "admin") {
            throw new Error("Unauthorized: Admin access required");
        }

        // Validate role
        if (!["admin", "manager", "staff"].includes(args.role)) {
            throw new Error("Invalid role");
        }

        await ctx.db.patch(args.userId, { role: args.role });
    },
});
