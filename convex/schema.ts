import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    products: defineTable({
        ownerId: v.optional(v.string()),
        name: v.string(),
        description: v.optional(v.string()),
        price: v.number(),
        stock: v.number(),
        category: v.string(),
        barcode: v.optional(v.string()),
        sku: v.optional(v.string()),
        company: v.optional(v.string()),
        supplierId: v.optional(v.id("suppliers")),
        createdAt: v.optional(v.number()),
    })
        .index("by_owner", ["ownerId"])
        .index("by_category", ["category"])
        .index("by_barcode", ["barcode"])
        .index("by_sku", ["sku"]),

    customers: defineTable({
        ownerId: v.optional(v.string()),
        name: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
        loyaltyPoints: v.number(),
        createdAt: v.optional(v.number()),
    })
        .index("by_owner", ["ownerId"])
        .index("by_phone", ["phone"])
        .index("by_email", ["email"]),

    orders: defineTable({
        ownerId: v.optional(v.string()),
        customerId: v.optional(v.id("customers")),
        totalAmount: v.number(),
        status: v.string(), // "pending", "completed", "cancelled"
        paymentMethod: v.string(),
        date: v.number(),
        createdBy: v.string(),
        createdAt: v.optional(v.number()),
    })
        .index("by_owner", ["ownerId"])
        .index("by_customer", ["customerId"])
        .index("by_date", ["date"])
        .index("by_status", ["status"]),

    orderItems: defineTable({
        orderId: v.id("orders"),
        productId: v.id("products"),
        quantity: v.number(),
        price: v.number(),
    }).index("by_order", ["orderId"]),

    suppliers: defineTable({
        ownerId: v.optional(v.string()),
        name: v.string(),
        contactPerson: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
        createdAt: v.optional(v.number()),
    }).index("by_owner", ["ownerId"]),

    expenses: defineTable({
        ownerId: v.optional(v.string()),
        description: v.string(),
        amount: v.number(),
        date: v.number(),
        category: v.string(),
        createdAt: v.optional(v.number()),
    })
        .index("by_owner", ["ownerId"])
        .index("by_category", ["category"])
        .index("by_date", ["date"]),

    users: defineTable({
        clerkId: v.string(),
        name: v.string(),
        email: v.string(),
        role: v.string(), // "admin", "manager", "staff"
        createdAt: v.optional(v.number()),
    }).index("by_clerk_id", ["clerkId"]),
});
