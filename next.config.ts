import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "true";
const isNetlify = process.env.NETLIFY === "true";
const repositoryName =
  process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "ningbo-dabashou-dashboard";
const pagesBasePath =
  isStaticExport && !isNetlify ? `/${repositoryName}` : "";

const nextConfig: NextConfig = {
  output: isStaticExport ? "export" : undefined,
  basePath: pagesBasePath,
  assetPrefix: pagesBasePath,
  trailingSlash: isStaticExport,
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
