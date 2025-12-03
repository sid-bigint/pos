/**
 * Get the current user's ID from Clerk
 * This is a simple helper that can be used across all Convex functions
 */
export async function getCurrentUserId(ctx) {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
        throw new Error("Unauthenticated - Please log in");
    }

    // Use tokenIdentifier which is unique per Clerk user
    return identity.tokenIdentifier ?? identity.subject;
}

/**
 * Get the current user's ID, or return null if not authenticated
 */
export async function getCurrentUserIdOptional(ctx) {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
        return null;
    }

    return identity.tokenIdentifier ?? identity.subject;
}

/**
 * Verify that a resource belongs to the current user
 */
export async function verifyOwnership(ctx, resourceOwnerId) {
    const userId = await getCurrentUserId(ctx);

    if (resourceOwnerId !== userId) {
        throw new Error("Unauthorized - You don't own this resource");
    }
}
