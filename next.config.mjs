/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Pre-compressed static WebP assets in public/images/ keep load times fast
    // and avoid Vercel Hobby image optimization quota usage.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
