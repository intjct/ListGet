export function faviconUrl(domain: string, size = 64): string {
  return `https://www.google.com/s2/favicons?sz=${size}&domain=${encodeURIComponent(domain)}`;
}

const KNOWN_DOMAINS: Record<string, string> = {
  netflix: "netflix.com",
  spotify: "spotify.com",
  youtube: "youtube.com",
  "youtube premium": "youtube.com",
  "chatgpt plus": "openai.com",
  chatgpt: "openai.com",
  openai: "openai.com",
  icloud: "icloud.com",
  "icloud+": "icloud.com",
  apple: "apple.com",
  "disney+": "disneyplus.com",
  disney: "disneyplus.com",
  "amazon prime": "amazon.com",
  prime: "amazon.com",
  "hbo max": "max.com",
  max: "max.com",
  "apple music": "apple.com",
  "apple tv+": "apple.com",
  canva: "canva.com",
  notion: "notion.so",
  "adobe creative cloud": "adobe.com",
  adobe: "adobe.com",
  dropbox: "dropbox.com",
  "google one": "google.com",
  line: "line.me",
  tiktok: "tiktok.com",
  shopee: "shopee.co.th",
  lazada: "lazada.co.th",
  grab: "grab.com",
};

export function guessDomain(serviceName: string): string {
  const key = serviceName.trim().toLowerCase();
  if (KNOWN_DOMAINS[key]) return KNOWN_DOMAINS[key];
  const slug = key.replace(/[^a-z0-9]+/g, "");
  return slug ? `${slug}.com` : "";
}
