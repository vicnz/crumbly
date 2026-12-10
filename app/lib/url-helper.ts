export function normalizeOrigin(value: string): string {
  const trimmed = value.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  return new URL(withProtocol).origin;
}

export function getVercelAppOrigin(request: Request): string {
  // 1. Explicit production/app URL wins if configured
  if (process.env.APP_URL) {
    return normalizeOrigin(process.env.APP_URL);
  }

  // 2. In Vercel production, prefer the project production URL when available
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  ) {
    return normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  }

  // 3. On Vercel preview/other deployments, use the deployment URL
  if (process.env.VERCEL_URL) {
    return normalizeOrigin(process.env.VERCEL_URL);
  }

  // 4. Local development fallback (e.g., http://localhost:3000 or http://localhost:5173)
  return new URL(request.url).origin;
}

export function getSafeNextPath(
  rawNext: string | null | undefined,
  fallback = "/",
): string {
  if (!rawNext) return fallback;

  // Must start with a single `/` and not `//` (protocol-relative open redirect)
  if (!rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return fallback;
  }

  return rawNext;
}
