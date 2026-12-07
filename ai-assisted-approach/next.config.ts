import type { NextConfig } from "next";

// Cache Components is intentionally left off: almost every page here depends on the
// logged-in user, so pages simply render on each request.
const nextConfig: NextConfig = {};

export default nextConfig;
