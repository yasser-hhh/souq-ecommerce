import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // NOTE: '**' allows any HTTPS image host. This is needed because the
    // admin product form accepts arbitrary image URLs. If this app goes
    // to production with untrusted admins, narrow this to your actual
    // image CDN(s) instead (e.g. 'images.unsplash.com', your S3 bucket...).
    remotePatterns: [{ protocol: 'https', hostname: '**' }]
  }
};

export default withNextIntl(nextConfig);
