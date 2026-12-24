/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes the whole site to ./out,
  // which Netlify serves directly — no server runtime needed.
  output: "export",
  images: { unoptimized: true },
};
export default nextConfig;
