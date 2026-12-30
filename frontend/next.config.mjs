const backend = process.env.BACKEND_URL || 'http://localhost:5000'
export default process.env.NODE_ENV === 'development'
  ? { async rewrites() { return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }] } }
  : { output: 'export' }
