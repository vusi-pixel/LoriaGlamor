/** @type {import('next').NextConfig} */
export default {
  turbopack: { root: import.meta.dirname },
  // prices.csv is read while the site runs, so it has to ship with it
  outputFileTracingIncludes: { "/**": ["./prices.csv"] },
};
