/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    '/api/agent/llms': ['./public/llms.txt'],
    '/*': ['./public/llms.txt'],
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
