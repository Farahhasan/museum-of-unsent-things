/** @type {import('next').NextConfig} */
const isStatic = process.env.STATIC_EXPORT === "1";

const securityHeaders = [
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(isStatic
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : { async headers() { return [{ source: "/(.*)", headers: securityHeaders }]; } }),
};

export default nextConfig;
