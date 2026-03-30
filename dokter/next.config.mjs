/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [];
  },
  // Set the server port to 5002
  devIndicators: {
    buildActivity: true,
  },
  // Configure server settings
  server: {
    port: 5002,
  },
};

export default nextConfig;
