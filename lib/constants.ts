/**
 * 🏷️ APP IDENTITY — Change these values to rebrand the app.
 *
 * These are referenced across landing, auth, onboarding, and profile screens.
 * Update them once here and they propagate everywhere.
 *
 * Steps to rebrand:
 *   1. Change APP_NAME, APP_TAGLINE, and APP_DESCRIPTION below
 *   2. Update app.json → expo.name and expo.slug
 *   3. Change ACCENT in lib/theme.ts for color rebrand
 */

/** Display name shown in headers, onboarding, and the landing page. */
export const APP_NAME = 'GlowScan'

/** URL scheme matching expo.scheme in app.json — used for OAuth deep link callbacks. */
export const APP_SCHEME = 'glowscan'

/** Support email shown on the Support screen. */
export const APP_SUPPORT_EMAIL = 'support@glowscan.app'

/** Documentation URL shown on the Support screen. */
export const APP_DOCS_URL = 'https://glowscan.app/docs'

/** One-liner shown on the landing page below the app name. */
export const APP_TAGLINE = 'AI-powered skincare, personalized for you.'

/** Short description used in marketing / onboarding contexts. */
export const APP_DESCRIPTION =
  'Scan your skin with AI, get a detailed analysis covering hydration, acne, pores, texture, elasticity and glow — then follow your personalized daily routine.'
