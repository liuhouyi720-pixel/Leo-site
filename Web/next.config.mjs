// Sharp loads libvips through the native loader. Next's function tracer only
// sees the JS package and binding unless the shared library is also included.
const imageRuntime = ['./node_modules/@img/sharp-libvips-linux-*/lib/*.so*'];

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['heic-decode'],
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    '/preview/*': imageRuntime,
    '/api/cms/publish': imageRuntime,
    '/api/agent/llms': ['./public/llms.txt'],
    '/*': ['./public/llms.txt'],
  },
  async headers() {
    const privateRoutes = ['/preview/:path*', '/api/cms/:path*'].map(source => ({
      source,
      headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ],
    }));

    // Rename these assets and update references whenever their contents change.
    const optimizedWebp = [
      '/gallery/:variant(preview|full)/:name([a-z0-9-]+).webp',
      '/image/focus-:topic(enterprise-ai-delivery|business-analytics|research-to-action).webp',
      '/perspectives/images/ai-non-human-consciousness-:part(cover|body).webp',
    ].map(source => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }));

    return [...privateRoutes, ...optimizedWebp];
  },
  async redirects() {
    return [
      { source: '/Web', destination: '/', permanent: false },
      { source: '/Web/:path*', destination: '/:path*', permanent: false },
      { source: '/index.html', destination: '/', permanent: false },
      { source: '/who-am-i.html', destination: '/who-am-i', permanent: false },
      { source: '/my-experience.html', destination: '/my-experience', permanent: false },
      { source: '/projects.html', destination: '/projects', permanent: false },
      { source: '/perspectives.html', destination: '/perspectives', permanent: false },
      { source: '/article.html', destination: '/article', permanent: false },
      { source: '/gallery.html', destination: '/gallery', permanent: false },
      { source: '/notes/index.html', destination: '/notes', permanent: false },
      { source: '/notes/note1.html', destination: '/notes/note1', permanent: false },
      { source: '/notes/note2.html', destination: '/notes/note2', permanent: false },
      {
        source: '/projects/healthcare-case-competition/index.html',
        destination: '/projects/healthcare-case-competition',
        permanent: false,
      },
      {
        source: '/projects/green-ma-thesis/index.html',
        destination: '/projects/green-ma-thesis',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      { source: '/projects/data-center-site-selection', destination: '/projects/data-center-site-selection/study.html' },
      { source: '/my-experience.json', destination: '/gallery.json' },
    ];
  },
};

export default nextConfig;
