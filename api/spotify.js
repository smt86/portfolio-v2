/**
 * Recent Spotify tracks for the /now music list, served at /api/spotify.
 * Runs as a Vercel serverless function so the secrets stay on the server.
 */

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API = "https://api.spotify.com/v1/me/player";
const FETCH_COUNT = 15;
const SHOW_COUNT = 5;
// Twice the 48px display size
const MIN_COVER_WIDTH = 96;

// Cached between requests
let cachedToken = null;

const getAccessToken = async (env) => {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;

  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = env;
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
    throw new Error("Spotify environment variables are not set");
  }

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: SPOTIFY_REFRESH_TOKEN }),
  });
  if (!res.ok) throw new Error(`Spotify token refresh failed: ${res.status}`);

  const data = await res.json();
  // Refresh a minute before it expires
  cachedToken = { value: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return cachedToken.value;
};

// Smallest image that is still sharp
const pickCover = (images = []) => {
  const sharpEnough = images.filter((img) => (img.width ?? 0) >= MIN_COVER_WIDTH);
  return (sharpEnough.at(-1) ?? images[0])?.url ?? "";
};

// Returns the tracks shown on the page; exported so other hosts can reuse it
export const getTracks = async (env) => {
  const token = await getAccessToken(env);
  const headers = { Authorization: `Bearer ${token}` };
  const [currentRes, recentRes] = await Promise.all([
    fetch(`${API}/currently-playing`, { headers }),
    fetch(`${API}/recently-played?limit=${FETCH_COUNT}`, { headers }),
  ]);
  if (!recentRes.ok) throw new Error(`Spotify recently-played failed: ${recentRes.status}`);

  const tracks = [];

  // Empty response when nothing is playing
  if (currentRes.status === 200) {
    const current = await currentRes.json();
    if (current?.is_playing && current.currently_playing_type === "track" && current.item) {
      tracks.push({ track: current.item, nowPlaying: true });
    }
  }

  const recent = await recentRes.json();
  for (const item of recent?.items ?? []) {
    if (item?.track) tracks.push({ track: item.track, nowPlaying: false });
  }

  // Skip repeats of the same song
  const seen = new Set();
  const unique = [];
  for (const { track, nowPlaying } of tracks) {
    const key = track.id ?? `${track.name}::${track.artists[0]?.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({
      name: track.name,
      artist: track.artists.map((artist) => artist.name).join(", "),
      image: pickCover(track.album?.images),
      url: track.external_urls?.spotify ?? "",
      nowPlaying,
    });
    if (unique.length >= SHOW_COUNT) break;
  }
  return unique;
};

// Plain Node handler, also used by the dev server
export default async function handler(_req, res) {
  res.setHeader("Content-Type", "application/json");
  try {
    const tracks = await getTracks(process.env);
    // Cache at the CDN for 30s
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=30, stale-while-revalidate=30");
    res.statusCode = 200;
    res.end(JSON.stringify({ tracks }));
  } catch (error) {
    console.error("[api/spotify] Could not load Spotify tracks:", error);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 502;
    res.end(JSON.stringify({ tracks: [] }));
  }
}
