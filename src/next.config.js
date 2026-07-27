/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['drivebd.com', 'localhost'],
  },
  experimental: {
    appDir: true,
  },
}

module.exports = nextConfig