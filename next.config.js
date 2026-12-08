// andiem.quyctd.dev serves the Ấn Điểm landing + legal pages from /public/an-diem/.
// `has: host` runs before path matching so the subdomain is a virtual root.
const AN_DIEM_HOST = [{ type: 'host', value: 'andiem.quyctd.dev' }]

// ichi.quyctd.dev serves the Ichi landing + legal pages from /public/ichi/.
const ICHI_HOST = [{ type: 'host', value: 'ichi.quyctd.dev' }]

// teethjudge.quyctd.dev serves the TeethJudge landing + legal pages from /public/teethjudge/.
const TEETHJUDGE_HOST = [{ type: 'host', value: 'teethjudge.quyctd.dev' }]

// dong.quyctd.dev serves the Đồng landing + legal pages from /public/dong/.
const DONG_HOST = [{ type: 'host', value: 'dong.quyctd.dev' }]

// an.quyctd.dev was Đồng's first domain (the app was called An); it now
// redirects there permanently so old links and App Store URLs keep working.
const AN_HOST = [{ type: 'host', value: 'an.quyctd.dev' }]

// grindvocab.quyctd.dev serves the GrindVocab landing + legal pages from /public/grindvocab/.
const GRINDVOCAB_HOST = [{ type: 'host', value: 'grindvocab.quyctd.dev' }]

// glimpse.quyctd.dev serves the Glimpse landing + legal pages from /public/glimpse/.
const GLIMPSE_HOST = [{ type: 'host', value: 'glimpse.quyctd.dev' }]

module.exports = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/my-wedding', destination: '/wedding', permanent: false },
      { source: '/projects', destination: '/#apps', permanent: false },
      { source: '/:path*', has: AN_HOST, destination: 'https://dong.quyctd.dev/:path*', permanent: true },
      // Older links to Đồng's pages on the main host, from when it was An.
      { source: '/an', destination: '/dong', permanent: true },
      { source: '/an/:path*', destination: '/dong/:path*', permanent: true },
      // A short link that always fetches the current Glimpse installer; bump it with each release.
      { source: '/download', has: GLIMPSE_HOST, destination: '/glimpse/download/Glimpse-1.0.0.dmg', permanent: false },
      { source: '/glimpse/download', destination: '/glimpse/download/Glimpse-1.0.0.dmg', permanent: false },
    ]
  },
  async rewrites() {
    return {
      // Only `/` needs beforeFiles — the portfolio's pages/index.tsx would
      // otherwise win. beforeFiles rules chain, so keep this list to one.
      beforeFiles: [
        { source: '/', has: AN_DIEM_HOST, destination: '/an-diem/index.html' },
        { source: '/', has: ICHI_HOST, destination: '/ichi/index.html' },
        { source: '/', has: TEETHJUDGE_HOST, destination: '/teethjudge/index.html' },
        { source: '/', has: GRINDVOCAB_HOST, destination: '/grindvocab/index.html' },
        { source: '/', has: DONG_HOST, destination: '/dong/index.html' },
        { source: '/', has: GLIMPSE_HOST, destination: '/glimpse/index.html' },
      ],
      // afterFiles short-circuits on the first match + filesystem hit, so
      // the catch-all here doesn't double-rewrite paths the explicit rules
      // (or beforeFiles) already handled.
      afterFiles: [
        { source: '/privacy', has: AN_DIEM_HOST, destination: '/an-diem/privacy.html' },
        { source: '/terms',   has: AN_DIEM_HOST, destination: '/an-diem/terms.html' },
        { source: '/support', has: AN_DIEM_HOST, destination: '/an-diem/support.html' },
        { source: '/:path*',  has: AN_DIEM_HOST, destination: '/an-diem/:path*' },
        { source: '/privacy', has: ICHI_HOST, destination: '/ichi/privacy.html' },
        { source: '/terms',   has: ICHI_HOST, destination: '/ichi/terms.html' },
        { source: '/support', has: ICHI_HOST, destination: '/ichi/support.html' },
        { source: '/:path*',  has: ICHI_HOST, destination: '/ichi/:path*' },
        { source: '/privacy', has: TEETHJUDGE_HOST, destination: '/teethjudge/privacy.html' },
        { source: '/terms',   has: TEETHJUDGE_HOST, destination: '/teethjudge/terms.html' },
        { source: '/support', has: TEETHJUDGE_HOST, destination: '/teethjudge/support.html' },
        { source: '/:path*',  has: TEETHJUDGE_HOST, destination: '/teethjudge/:path*' },
        { source: '/privacy', has: GRINDVOCAB_HOST, destination: '/grindvocab/privacy.html' },
        { source: '/terms',   has: GRINDVOCAB_HOST, destination: '/grindvocab/terms.html' },
        { source: '/support', has: GRINDVOCAB_HOST, destination: '/grindvocab/support.html' },
        { source: '/:path*',  has: GRINDVOCAB_HOST, destination: '/grindvocab/:path*' },
        { source: '/privacy', has: DONG_HOST, destination: '/dong/privacy.html' },
        { source: '/terms',   has: DONG_HOST, destination: '/dong/terms.html' },
        { source: '/support', has: DONG_HOST, destination: '/dong/support.html' },
        { source: '/:path*',  has: DONG_HOST, destination: '/dong/:path*' },
        { source: '/privacy', has: GLIMPSE_HOST, destination: '/glimpse/privacy.html' },
        { source: '/terms',   has: GLIMPSE_HOST, destination: '/glimpse/terms.html' },
        { source: '/support', has: GLIMPSE_HOST, destination: '/glimpse/support.html' },
        { source: '/:path*',  has: GLIMPSE_HOST, destination: '/glimpse/:path*' },
        { source: '/wedding', destination: '/wedding/index.html' },
        // Đồng's pages on the main host.
        { source: '/dong', destination: '/dong/index.html' },
        { source: '/dong/privacy', destination: '/dong/privacy.html' },
        { source: '/dong/support', destination: '/dong/support.html' },
        { source: '/dong/terms', destination: '/dong/terms.html' },
        // Glimpse on the main host, for sharing before the subdomain is live.
        { source: '/glimpse', destination: '/glimpse/index.html' },
      ],
      fallback: [],
    }
  },
}

