module.exports = {
  reactStrictMode: false,
  productionBrowserSourceMaps: false,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  experimental: { cpus: 1, workerThreads: false, parallelServerCompiles: false, parallelServerBuildTraces: false, serverComponentsExternalPackages: ["pg"] },
  // হালকা বিল্ড (Render ফ্রি 512MB): webpack ক্যাশ বন্ধ, একটাই কাজ একসাথে
  webpack: (config) => { config.cache = false; config.devtool = false; config.parallelism = 1; return config; },
};
