# Pixelora Studio

A browser-based image workspace for Etsy digital product creators.

## Features in this starter
- Upload PNG, JPG and WEBP images
- Canvas dimensions up to 5000 × 5000 px
- Transparent, white, black and custom backgrounds
- Text overlay with font, size and color controls
- Brightness, contrast, rotation and fit controls
- PNG transparent and high-quality JPG export
- Browser-based AI background removal via @imgly/background-removal
- Canvas enlargement using browser resampling (not AI detail reconstruction)

## Run locally
```bash
npm install
npm run dev
```

## Cloudflare Pages build settings
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`

## Current limitations
- Background removal downloads model assets on first use and needs a compatible browser and internet connection.
- Upscaling currently uses browser resampling; AI super-resolution is a future enhancement.
- No login, cloud project storage, batch editor or SVG export yet.
- Normal canvas editing and exports run locally in the browser; there is no unlimited server-side AI quota.
