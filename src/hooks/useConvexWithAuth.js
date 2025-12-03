import { useUser } from "@clerk/clerk-react";
import { useQuery as useConvexQuery, useMutation as useConvexMutation } from "convex/react";

/**
 * Wrapper around Convex useQuery that automatically adds Clerk user ID
 */
export function useQuery(query, args = {}) {
    const { user, isLoaded } = useUser();

    // Don't run query until user is loaded
    if (!isLoaded || !user) {
        return undefined;
    }

    // Add clerkUserId to args
    const queryArgs = { ...args, clerkUserId: user.id };

    return useConvexQuery(query, queryArgs);
}

/**
 * Wrapper around Convex useMutation that automatically adds Clerk user ID
 */
export function useMutation(mutation) {
    const { user } = useUser();
    const convexMutation = useConvexMutation(mutation);

    // Return a wrapped function that adds clerkUserId
    return (args = {}) => {
        if (!user) {
            throw new Error("Must be logged in");
        }
        return convexMutation({ ...args, clerkUserId: user.id });
    };
}
