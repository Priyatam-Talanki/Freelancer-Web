# Webwright Studio — Artisan Workshop Journal Website

Webwright Studio is an independent web design and engineering workshop building warm, fast, human-friendly websites, online stores, and custom web applications with transparent fixed INR pricing and 1-year included support.

---

## Key Production Features

- **Cozy Artisan Workshop Journal Aesthetic**: Warm parchment (`#F6F1E7`), cream sheets (`#FBF8F1`), deep espresso ink (`#2B231D`), terracotta (`#A64B2A`), and botanical forest green (`#2F5233`).
- **Liquid-Spring Glassmorphism Dynamic Island Navbar**: Auto-measured spring-morphing frosted capsule that opens and closes smoothly on both desktop and mobile.
- **Scroll-Driven 3D Physics Work Book**: Real pebbled leather & handmade cotton paper textures mapped onto a subdivided 3D inextensible paper mesh (`Three.js`)—opens on scroll, turns curved pages with reading dwell pauses, and closes onto the back cover (with automatic single-page mobile framing and a graceful 2D fallback if WebGL is unavailable).
- **4-Plane Multi-Layer Parallax**: Spring-smoothed ambient background, midground, and staggered card depth planes across all sections.
- **Interactive 30-Second Budget Estimator & FAQ Journal**: Instant itemized INR cost calculator and plain-English client FAQ accordion.
- **Direct WhatsApp Inquiry Workflow**: Pre-formatted project inquiry modal transmitting directly via WhatsApp (`+91 89774 42978`).
- **Production Hardened**: ErrorBoundary recovery, 404 Not Found route, dynamic per-route SEO titles, compressed textures, code-split lazy routes, and Netlify immutable caching + security headers.

---

## Development & Production Commands

```bash
# Start local development server at http://localhost:3000
npm run dev

# Type-check & build production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

## Deployment

Ready for zero-config static deployment on **Netlify**, **Cloudflare Pages**, or **Vercel** (publish directory: `dist`, build command: `npm run build`, preconfigured via `netlify.toml` and `public/_redirects`).
