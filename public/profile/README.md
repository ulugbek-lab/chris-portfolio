# Authentic portraits

The active portrait is `chris-photo.webp`, converted from the user-supplied `/Users/beki/Downloads/chrisPhoto.jpg`: auto-orientation, proportional resize to 1400px width, WebP quality 88. No facial retouching, generated content, or appearance changes were applied. Original files remain unchanged, and source metadata is not copied into the public WebP.

`src/config/portfolio.ts` controls the active path and hero crop. The About circle uses that same image with a CSS composition crop and the existing grayscale presentation. Pointer tilt is limited to fine-pointer desktop devices and disabled for reduced motion.

The earlier `profile.webp` asset is retained but is no longer the active photograph.

Phase 9 reliability: both placements render through `src/components/profile-image.tsx` using the single configuration path. The pre-compressed WebP is served directly with `next/image` `unoptimized`, bypassing runtime Sharp conversion. No build-time filesystem check or sticky image-error state can suppress the portrait. The hero never animates to zero opacity, and the About avatar has no opacity animation.
