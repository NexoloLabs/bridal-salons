/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  devIndicators: false,
  experimental: {cpus: 2},
  images: {
    deviceSizes: [360, 430, 640, 768, 960, 1200, 1440, 1920, 2160],
    imageSizes: [96, 160, 240, 320],
    qualities: [85, 90, 95]
  }
};
export default config;
