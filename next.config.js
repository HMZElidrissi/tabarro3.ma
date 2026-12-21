const { version } = require('./package.json');

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Inlined at build time, so it is correct under `node server.js` too
    // (npm_package_version is only set when started through npm/pnpm).
    env: { APP_VERSION: version },
    serverExternalPackages: ['@takumi-rs/image-response'],
    trailingSlash: false,
    output: 'standalone',
    /**
     * the headers function allows you to set custom headers for your pages and API routes.
     * @returns {Promise<[{headers: [{value: string, key: string},{value: string, key: string}], source: string}]>}
     */
    headers: async () => {
        return [
            {
                source: '/api/:path*',
                headers: [
                    { key: 'Access-Control-Allow-Credentials', value: 'true' },
                    { key: 'Access-Control-Allow-Origin', value: '*' },
                ],
            },
        ];
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com',
                port: '',
                pathname: '/**',
            },
        ],
    },
};

module.exports = nextConfig;
