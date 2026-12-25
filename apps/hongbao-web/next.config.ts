import { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  experimental: {
    // Barrel packages used across the app that Next.js doesn't optimize by
    // default (it does @tabler/icons-react, recharts and date-fns).
    optimizePackageImports: [
      "@mantine/core",
      "@mantine/hooks",
      "@phosphor-icons/react",
    ],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
