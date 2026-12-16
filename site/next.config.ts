import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/projects/lg-voc-dashboard',
        destination: '/projects/consumer-review-dashboard',
        permanent: true,
      },
      {
        source: '/projects/toki-agent-monitor',
        destination: '/projects/toki-status-tray',
        permanent: true,
      },
      {
        source: '/projects/porta-mobile-agent-console',
        destination: '/projects/porta-mobile-remote',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
