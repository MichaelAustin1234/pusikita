/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [];
  },
  // Set the server port to 5003
  devIndicators: {
    buildActivity: true,
  },
  // Configure server settings
  server: {
    port: 5003,
  },
};

export default nextConfig;
