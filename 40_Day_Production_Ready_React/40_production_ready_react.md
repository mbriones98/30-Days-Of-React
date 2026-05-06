<div align="center">
  <h1> 30 Days Of React: Production-Ready React</h1>
  <a class="header-badge" target="_blank" href="https://www.linkedin.com/in/asabeneh/">
  <img src="https://img.shields.io/badge/style--5eba00.svg?label=LinkedIn&logo=linkedin&style=social">
  </a>
  <a class="header-badge" target="_blank" href="https://twitter.com/Asabeneh">
  <img alt="Twitter Follow" src="https://img.shields.io/twitter/follow/asabeneh?style=social">
  </a>

<sub>Author:
<a href="https://www.linkedin.com/in/asabeneh/" target="_blank">Asabeneh Yetayeh</a><br>
<small> October, 2020</small>
</sub>

</div>

[<< Day 39](../39_Day_Accessibility/39_accessibility.md)

![30 Days of React banner](../images/30_days_of_react_banner_day_40.jpg)

- [Production-Ready React](#production-ready-react)
  - [Production Build Optimization](#production-build-optimization)
  - [Environment Variables Management](#environment-variables-management)
  - [CI/CD Pipeline Setup](#cicd-pipeline-setup)
  - [Error Monitoring and Tracking](#error-monitoring-and-tracking)
  - [Bundle Analysis](#bundle-analysis)
  - [SEO Considerations in React](#seo-considerations-in-react)
  - [Progressive Web App Basics](#progressive-web-app-basics)
  - [Deployment Platforms](#deployment-platforms)
  - [Docker Containerization](#docker-containerization)
  - [Security Best Practices](#security-best-practices)
  - [Feature Flags Patterns](#feature-flags-patterns)
  - [Performance Monitoring with Web Vitals](#performance-monitoring-with-web-vitals)
  - [Wrap-Up: Congratulations!](#wrap-up-congratulations)
- [Exercises](#exercises)
  - [Exercises: Level 1](#exercises-level-1)
  - [Exercises: Level 2](#exercises-level-2)
  - [Exercises: Level 3](#exercises-level-3)

# Production-Ready React

Building a React application is one thing; shipping it to production is another. Production-ready applications require optimization, monitoring, security, and robust deployment pipelines. In this final lesson, we cover everything you need to take your React application from development to a reliable, performant production deployment.

## Production Build Optimization

### Tree Shaking and Minification

Modern bundlers (Webpack, Vite, Rollup) automatically optimize your production builds:

```bash
# Vite production build
npm run build

# Output includes minified, tree-shaken bundles
# dist/
#   index.html
#   assets/
#     index-abc123.js    (minified application code)
#     vendor-def456.js   (minified vendor code)
#     index-ghi789.css   (minified styles)
```

### Code Splitting Strategies

```js
import { lazy, Suspense } from 'react'

// Route-based splitting (most common)
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Settings = lazy(() => import('./pages/Settings'))
const Analytics = lazy(() => import('./pages/Analytics'))

// Component-based splitting for heavy features
const ChartLibrary = lazy(() => import('./components/Charts'))
const PDFViewer = lazy(() => import('./components/PDFViewer'))

// Preloading on hover for faster perceived navigation
function NavLink({ to, children, componentImport }) {
  const handleMouseEnter = () => {
    // Start loading the component when user hovers
    componentImport()
  }

  return (
    <Link to={to} onMouseEnter={handleMouseEnter}>
      {children}
    </Link>
  )
}

// Usage
<NavLink to="/analytics" componentImport={() => import('./pages/Analytics')}>
  Analytics
</NavLink>
```

### Optimizing Images and Assets

```js
// Use modern image formats and lazy loading
function OptimizedImage({ src, alt, width, height }) {
  return (
    <picture>
      <source srcSet={`${src}.webp`} type="image/webp" />
      <source srcSet={`${src}.avif`} type="image/avif" />
      <img
        src={`${src}.jpg`}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  )
}
```

## Environment Variables Management

Environment variables let you configure your application differently across environments without changing code.

### Vite Environment Variables

```bash
# .env (shared defaults)
VITE_APP_NAME=MyApp

# .env.development
VITE_API_URL=http://localhost:3001
VITE_DEBUG=true

# .env.production
VITE_API_URL=https://api.myapp.com
VITE_DEBUG=false

# .env.local (never committed to git)
VITE_SECRET_KEY=my-local-secret
```

```js
// Access in code (Vite prefixes with VITE_)
const apiUrl = import.meta.env.VITE_API_URL
const isDebug = import.meta.env.VITE_DEBUG === 'true'
const appName = import.meta.env.VITE_APP_NAME

// Create a config module for centralized access
// src/config.js
const config = {
  apiUrl: import.meta.env.VITE_API_URL,
  appName: import.meta.env.VITE_APP_NAME,
  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,
}

export default config
```

### Runtime Configuration Pattern

```js
// For values that change per deployment without rebuilding
// public/config.js (loaded at runtime)
window.__APP_CONFIG__ = {
  apiUrl: 'https://api.myapp.com',
  featureFlags: {
    newDashboard: true,
    betaFeatures: false
  }
}

// src/config.js
function getConfig() {
  return window.__APP_CONFIG__ || {
    apiUrl: import.meta.env.VITE_API_URL,
    featureFlags: {}
  }
}

export default getConfig()
```

## CI/CD Pipeline Setup

A continuous integration and deployment pipeline automates testing and deployment.

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Build and Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      - run: npm run lint
      - run: npm run test -- --coverage
      - run: npm run build

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      - run: npm run build

      - name: Deploy to production
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CF_API_TOKEN }}
          command: pages deploy dist --project-name=my-app
```

### Pre-commit Hooks with Husky

```bash
npm install --save-dev husky lint-staged

npx husky init
```

```json
// package.json
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{css,md,json}": [
      "prettier --write"
    ]
  }
}
```

## Error Monitoring and Tracking

Production applications need error monitoring to catch and fix issues quickly.

### Sentry Integration

```bash
npm install @sentry/react
```

```js
// src/main.jsx
import * as Sentry from '@sentry/react'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration()
  ],
  tracesSampleRate: 0.1,   // 10% of transactions
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0  // 100% on errors
})
```

```js
// Error boundary with Sentry
import * as Sentry from '@sentry/react'

function App() {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error, resetError }) => (
        <div className="error-page">
          <h1>Something went wrong</h1>
          <p>{error.message}</p>
          <button onClick={resetError}>Try Again</button>
        </div>
      )}
      onError={(error, componentStack) => {
        console.error('Caught error:', error, componentStack)
      }}
    >
      <Router />
    </Sentry.ErrorBoundary>
  )
}

// Manually capture errors and context
function CheckoutForm() {
  const handleSubmit = async (data) => {
    try {
      await processPayment(data)
    } catch (error) {
      Sentry.captureException(error, {
        tags: { feature: 'checkout' },
        extra: { orderId: data.orderId }
      })
      showErrorToUser('Payment failed. Please try again.')
    }
  }

  return <form onSubmit={handleSubmit}>...</form>
}
```

## Bundle Analysis

Understanding what is in your bundle helps identify optimization opportunities.

### webpack-bundle-analyzer

```bash
npm install --save-dev webpack-bundle-analyzer
```

```js
// For Vite, use rollup-plugin-visualizer
// vite.config.js
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      open: true,
      filename: 'bundle-report.html',
      gzipSize: true
    })
  ]
})
```

### source-map-explorer

```bash
npm install --save-dev source-map-explorer

# Add to package.json scripts
# "analyze": "source-map-explorer 'dist/assets/*.js'"
```

### Common Optimization Opportunities

```js
// 1. Avoid importing entire libraries
// BAD: imports all of lodash
import _ from 'lodash'
const sorted = _.sortBy(items, 'name')

// GOOD: import only what you need
import sortBy from 'lodash/sortBy'
const sorted = sortBy(items, 'name')

// 2. Dynamic imports for large dependencies
// BAD: always loaded
import { PDFDocument } from 'pdf-lib'

// GOOD: loaded only when needed
async function generatePDF(data) {
  const { PDFDocument } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  // ...
}

// 3. Use lighter alternatives
// Instead of moment.js (300KB) use date-fns (tree-shakeable)
// Instead of lodash (70KB) use native methods or lodash-es
```

## SEO Considerations in React

Single-page applications need special handling for search engine optimization.

### React Helmet for Meta Tags

```bash
npm install react-helmet-async
```

```js
import { Helmet, HelmetProvider } from 'react-helmet-async'

function App() {
  return (
    <HelmetProvider>
      <Router />
    </HelmetProvider>
  )
}

function ProductPage({ product }) {
  return (
    <>
      <Helmet>
        <title>{product.name} | MyStore</title>
        <meta name="description" content={product.description} />
        <meta property="og:title" content={product.name} />
        <meta property="og:description" content={product.description} />
        <meta property="og:image" content={product.imageUrl} />
        <meta property="og:type" content="product" />
        <link rel="canonical" href={`https://mystore.com/products/${product.slug}`} />
      </Helmet>

      <h1>{product.name}</h1>
      <p>{product.description}</p>
    </>
  )
}
```

### Structured Data

```js
function ProductSchema({ product }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock'
    }
  }

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(schema)}
      </script>
    </Helmet>
  )
}
```

## Progressive Web App Basics

PWAs provide app-like experiences on the web with offline support and installability.

### Service Worker Registration

```js
// src/service-worker-registration.js
export function register() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/service-worker.js')
        .then(registration => {
          console.log('SW registered:', registration.scope)
        })
        .catch(error => {
          console.log('SW registration failed:', error)
        })
    })
  }
}
```

### Web App Manifest

```json
// public/manifest.json
{
  "name": "My React App",
  "short_name": "MyApp",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#4A90D9",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Basic Caching Strategy

```js
// public/service-worker.js
const CACHE_NAME = 'my-app-v1'
const urlsToCache = ['/', '/index.html', '/static/js/main.js', '/static/css/main.css']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Return cached version or fetch from network
      return response || fetch(event.request)
    })
  )
})
```

## Deployment Platforms

### Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

```json
// vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

### Netlify

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### AWS S3 + CloudFront

```bash
# Sync build folder to S3
aws s3 sync dist/ s3://my-app-bucket --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id ABCDEF123456 \
  --paths "/*"
```

## Docker Containerization

Docker provides consistent deployment environments for React applications.

### Multi-Stage Dockerfile

```dockerfile
# Stage 1: Build the application
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Configuration for SPA

```nginx
# nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;

    # Cache static assets aggressively
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA fallback - serve index.html for all routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

### Docker Compose for Development

```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production

  app-dev:
    image: node:20-alpine
    working_dir: /app
    volumes:
      - .:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    command: npm run dev -- --host
```

## Security Best Practices

### XSS Prevention

```js
// React automatically escapes JSX expressions - this is safe
function UserComment({ comment }) {
  return <p>{comment.text}</p>  // HTML entities are escaped
}

// DANGER: dangerouslySetInnerHTML bypasses protection
// Only use when absolutely necessary and ALWAYS sanitize
import DOMPurify from 'dompurify'

function RichContent({ htmlContent }) {
  // Always sanitize before rendering raw HTML
  const sanitized = DOMPurify.sanitize(htmlContent, {
    ALLOWED_TAGS: ['p', 'b', 'i', 'em', 'strong', 'a', 'ul', 'li'],
    ALLOWED_ATTR: ['href', 'target']
  })

  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />
}

// Never construct URLs from user input without validation
function SafeLink({ userUrl, children }) {
  const isValidUrl = (url) => {
    try {
      const parsed = new URL(url)
      return ['http:', 'https:'].includes(parsed.protocol)
    } catch {
      return false
    }
  }

  if (!isValidUrl(userUrl)) {
    return <span>{children}</span>
  }

  return (
    <a href={userUrl} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  )
}
```

### Content Security Policy (CSP)

```html
<!-- Add CSP headers via meta tag or server headers -->
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self';
           script-src 'self';
           style-src 'self' 'unsafe-inline';
           img-src 'self' data: https:;
           connect-src 'self' https://api.myapp.com;">
```

### Dependency Auditing

```bash
# Check for known vulnerabilities
npm audit

# Fix automatically where possible
npm audit fix

# Use in CI pipeline
npm audit --audit-level=high
```

```json
// package.json - automate auditing
{
  "scripts": {
    "preinstall": "npx npm-force-resolutions",
    "security-check": "npm audit --audit-level=high && npx snyk test"
  }
}
```

## Feature Flags Patterns

Feature flags let you deploy code without exposing unfinished features to all users.

```js
// Simple feature flag implementation
const featureFlags = {
  newCheckout: import.meta.env.VITE_FF_NEW_CHECKOUT === 'true',
  darkMode: import.meta.env.VITE_FF_DARK_MODE === 'true',
  betaFeatures: import.meta.env.VITE_FF_BETA === 'true'
}

// Feature flag context
import { createContext, useContext } from 'react'

const FeatureFlagContext = createContext(featureFlags)

function FeatureFlagProvider({ children, flags }) {
  return (
    <FeatureFlagContext.Provider value={flags}>
      {children}
    </FeatureFlagContext.Provider>
  )
}

function useFeatureFlag(flagName) {
  const flags = useContext(FeatureFlagContext)
  return flags[flagName] ?? false
}

// Usage in components
function CheckoutPage() {
  const useNewCheckout = useFeatureFlag('newCheckout')

  if (useNewCheckout) {
    return <NewCheckoutFlow />
  }

  return <LegacyCheckoutFlow />
}

// Feature gate component
function FeatureGate({ flag, children, fallback = null }) {
  const isEnabled = useFeatureFlag(flag)
  return isEnabled ? children : fallback
}

// Usage
function App() {
  return (
    <div>
      <FeatureGate flag="darkMode">
        <DarkModeToggle />
      </FeatureGate>

      <FeatureGate flag="betaFeatures" fallback={<ComingSoon />}>
        <BetaDashboard />
      </FeatureGate>
    </div>
  )
}
```

## Performance Monitoring with Web Vitals

Web Vitals are Google's metrics for measuring user experience quality.

```bash
npm install web-vitals
```

```js
// src/reportWebVitals.js
import { onCLS, onFID, onFCP, onLCP, onTTFB } from 'web-vitals'

function reportWebVitals(onReport) {
  onCLS(onReport)   // Cumulative Layout Shift
  onFID(onReport)   // First Input Delay
  onFCP(onReport)   // First Contentful Paint
  onLCP(onReport)   // Largest Contentful Paint
  onTTFB(onReport)  // Time to First Byte
}

// Send to your analytics
reportWebVitals((metric) => {
  console.log(metric.name, metric.value)

  // Send to analytics endpoint
  fetch('/api/analytics/vitals', {
    method: 'POST',
    body: JSON.stringify({
      name: metric.name,
      value: metric.value,
      id: metric.id,
      delta: metric.delta
    })
  })
})
```

### Performance Budget

```js
// Establish performance budgets and alert on regression
const PERFORMANCE_BUDGETS = {
  LCP: 2500,   // < 2.5 seconds
  FID: 100,    // < 100 milliseconds
  CLS: 0.1,    // < 0.1
  FCP: 1800,   // < 1.8 seconds
  TTFB: 800    // < 800 milliseconds
}

function checkPerformanceBudget(metric) {
  const budget = PERFORMANCE_BUDGETS[metric.name]
  if (budget && metric.value > budget) {
    console.warn(
      `Performance budget exceeded: ${metric.name} = ${metric.value} (budget: ${budget})`
    )
    // Alert your monitoring system
  }
}

reportWebVitals(checkPerformanceBudget)
```

## Wrap-Up: Congratulations!

Congratulations on completing the full 40-day React journey! You have gone from the basics of JavaScript and React components all the way through advanced patterns, performance optimization, testing, accessibility, and production deployment.

### What You Have Learned

Over 40 days, you covered:

- **Days 1-10**: JavaScript fundamentals, React basics, components, props, state, conditionals, and styling
- **Days 11-20**: Events, forms, routing, hooks (useState, useEffect, useRef, useReducer, useContext), lifecycle methods, and higher-order components
- **Days 21-30**: Custom hooks, fetching data, context, projects, and conclusions of the original 30-day course
- **Days 31-36**: Design patterns, performance optimization, advanced state management, error boundaries, testing best practices, and advanced custom hooks
- **Days 37-40**: Concurrent React and Suspense, TypeScript integration, accessibility, and production deployment

### Next Steps

Here are recommended paths to continue your growth as a React developer:

1. **Build a portfolio project**: Apply everything you have learned by building a complete, production-quality application. Choose something you are passionate about.

2. **Contribute to open source**: Find React-based open source projects on GitHub. Start with documentation fixes or small bug fixes to build confidence.

3. **Explore the React ecosystem**: Dive deeper into frameworks like Next.js or Remix that build on top of React and provide server-side rendering, file-based routing, and more.

4. **Learn backend development**: Pair your React skills with a backend (Node.js, Python, Go) to become a full-stack developer.

5. **Stay current**: Follow the React team blog, attend conferences (React Conf, React Summit), and join community Discord servers and forums.

6. **Teach others**: Writing blog posts, creating tutorials, or mentoring beginners will deepen your own understanding.

7. **Practice consistently**: Build small projects regularly. Even 30 minutes of coding each day compounds into significant growth over time.

Remember: the best developers are not those who know everything, but those who never stop learning. Keep building, keep experimenting, and keep pushing yourself outside your comfort zone.

Happy coding!

# Exercises

## Exercises: Level 1

1. Create a production build of a React Vite project. Examine the output in the `dist/` folder and identify the main bundle, vendor chunks, and CSS files.
2. Set up environment variables for development and production environments. Access them in your React code and display the current environment name in the footer.
3. Add `react-helmet-async` to an existing project and set up dynamic page titles and meta descriptions for at least three routes.
4. Install `web-vitals` and log all Core Web Vitals metrics to the console. Identify which metrics your application scores well on.
5. Run `npm audit` on one of your projects and document the findings. Fix any high-severity vulnerabilities.

## Exercises: Level 2

1. Set up a GitHub Actions CI/CD pipeline that runs linting, tests, and builds on every pull request. Add a deployment step that deploys to Vercel or Netlify on merge to main.
2. Integrate Sentry (free tier) into a React application. Create an error boundary that reports to Sentry and test it by triggering an intentional error.
3. Create a Dockerfile for a React application using multi-stage builds. Include an nginx configuration that handles SPA routing, gzip compression, and proper cache headers.
4. Implement a feature flag system using React Context. Create flags for at least three features and demonstrate toggling them on and off.
5. Analyze your application bundle using `rollup-plugin-visualizer`. Identify the three largest dependencies and implement at least one optimization (code splitting, lighter alternative, or tree shaking).

## Exercises: Level 3

1. Build a complete production deployment pipeline that includes: automated testing, bundle size checks with budgets (fail CI if bundles exceed limits), preview deployments for PRs, and production deployment with rollback capability.
2. Implement a comprehensive monitoring solution that tracks Web Vitals, JavaScript errors, API response times, and user interactions. Create a dashboard component that displays these metrics.
3. Create a fully containerized development and production environment using Docker Compose with: a React frontend (with hot reload in dev), a Node.js API server, a PostgreSQL database, and an nginx reverse proxy.
4. Implement an advanced security setup including: CSP headers, XSS sanitization library, CSRF protection, rate limiting on the client side, and automated dependency vulnerability scanning in CI.
5. Build a complete progressive web app with: offline support using service workers, background sync for form submissions, push notifications, app install prompts, and a cache invalidation strategy for updates.

[<< Day 39](../39_Day_Accessibility/39_accessibility.md)
