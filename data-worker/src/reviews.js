// Our Google review score (stars and how many reviews) from the Google Places API (New), for a small line near the
// valuation forms. Nothing shows until there are at least REVIEWS_MIN reviews (default 5). Needs the secret
// PLACES_KEY (a server key with only the Places API (New) allowed) and the plain variable PLACE_ID (our Google
// Business Profile's place id). Google's terms: show it with the word Google and a link to the reviews, and keep no
// copy beyond a short cache, so this asks Google afresh and our answer is cached for 6 hours only.
import { fetchWithTimeout } from "./util.js";

export const PLACES = "https://places.googleapis.com/v1/places/";

export function parsePlace(j, min) {
  if (!j || typeof j !== "object") return { none: true, why: "error" };
  const rating = Number(j.rating), count = parseInt(j.userRatingCount, 10) || 0;
  if (!(rating >= 1 && rating <= 5) || count < min) return { none: true, why: "few", count };
  const url = /^https:\/\/(maps\.google\.com|www\.google\.com\/maps|maps\.app\.goo\.gl)/.test(String(j.googleMapsUri || "")) ? j.googleMapsUri : "";
  return { rating: Math.round(rating * 10) / 10, count, url };
}

export async function googleReviews(env, fetchImpl) {
  const id = String(env.PLACE_ID || "").trim();
  if (!env.PLACES_KEY || !/^[A-Za-z0-9_-]{10,300}$/.test(id)) return { none: true, why: "off" };
  const min = Math.max(1, parseInt(env.REVIEWS_MIN, 10) || 5);
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PLACES + encodeURIComponent(id), {
      headers: { "X-Goog-Api-Key": env.PLACES_KEY, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri" },
    }, 8000);
    if (!r.ok) return { none: true, why: "error" };
    return parsePlace(await r.json(), min);
  } catch (e) { return { none: true, why: "error" }; }
}
