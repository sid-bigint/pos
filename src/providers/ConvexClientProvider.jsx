import React from 'react';
import { ConvexProvider, ConvexReactClient } from 'convex/react';

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);

export function ConvexClientProvider({ children }) {
    return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
