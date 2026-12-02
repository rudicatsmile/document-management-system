import { getAppUrl } from "@/lib/env";

function ambilHostname(nilai: string | null): string | null {
  if (!nilai) return null;
  const pertama = nilai.split(",")[0]?.trim();
  if (!pertama) return null;
  try {
    if (pertama.includes("://")) {
      return new URL(pertama).hostname.toLowerCase();
    }
    return pertama.replace(/:\d+$/, "").toLowerCase();
  } catch {
    return null;
  }
}

/** Memeriksa apakah Origin permintaan cocok dengan host aplikasi atau APP_URL di balik reverse proxy cPanel. */
export function verifikasiOriginPermintaan(request: Request): boolean {
  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    return true;
  }

  const originHost = ambilHostname(originHeader);
  if (!originHost) {
    return false;
  }

  const kandidatHost = new Set<string>();
  const appHost = ambilHostname(getAppUrl());
  if (appHost) kandidatHost.add(appHost);

  for (const headerName of ["x-forwarded-host", "x-original-host", "host"]) {
    const h = ambilHostname(request.headers.get(headerName));
    if (h) kandidatHost.add(h);
  }

  return kandidatHost.has(originHost);
}

/** Mendeteksi apakah permintaan berasal dari koneksi HTTPS (termasuk di balik proxy cPanel). */
export function apakahRequestHttps(request: Request): boolean {
  if (getAppUrl().startsWith("https://")) {
    return true;
  }
  const proto = request.headers.get("x-forwarded-proto") ?? "";
  const origin = request.headers.get("origin") ?? "";
  const referer = request.headers.get("referer") ?? "";
  return (
    proto.includes("https") ||
    origin.startsWith("https://") ||
    referer.startsWith("https://") ||
    request.url.startsWith("https://")
  );
}

/** Menentukan origin publik aplikasi dari header proxy cPanel atau APP_URL untuk tautan QR Code. */
export function ambilOriginPublik(headersObj: Headers): string {
  const rawHost =
    headersObj.get("x-forwarded-host") ??
    headersObj.get("x-original-host") ??
    headersObj.get("host");
  const hostPertama = rawHost?.split(",")[0]?.trim();
  if (hostPertama) {
    const rawProto = headersObj.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const proto =
      rawProto === "https" || rawProto === "http"
        ? rawProto
        : getAppUrl().startsWith("https://")
          ? "https"
          : "http";
    return `${proto}://${hostPertama}`;
  }
  return getAppUrl().replace(/\/+$/, "");
}
