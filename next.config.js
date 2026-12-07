/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
       { protocol: "https", hostname: "https://realtycults.com/", pathname: "/projects/**" },
    ],
  },
  trailingSlash: true,

};

export default nextConfig;