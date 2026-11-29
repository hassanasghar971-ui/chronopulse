export const REGIONS = [
  "Asia", "Middle East", "Europe", "Africa", "North America", "South America", "Oceania",
] as const;
export type Region = (typeof REGIONS)[number];

export interface City {
  slug: string;
  city: string;
  country: string;
  tz: string; // IANA time zone id
  region: Region;
  lat: number;
  lon: number;
  note: string;
}

const c = (
  slug: string, city: string, country: string, tz: string,
  region: Region, lat: number, lon: number, note: string,
): City => ({ slug, city, country, tz, region, lat, lon, note });

export const CITIES: readonly City[] = [
  // Asia
  c("karachi", "Karachi", "Pakistan", "Asia/Karachi", "Asia", 24.86, 67.01, "Pakistan's largest city and busiest seaport. All of Pakistan follows one time zone, Pakistan Standard Time (UTC+5)."),
  c("lahore", "Lahore", "Pakistan", "Asia/Karachi", "Asia", 31.55, 74.34, "The capital of Punjab province keeps the same clock time as the rest of Pakistan: UTC+5 all year."),
  c("islamabad", "Islamabad", "Pakistan", "Asia/Karachi", "Asia", 33.68, 73.05, "Pakistan's federal capital shares its time with Karachi and Lahore, so there is no internal time difference."),
  c("delhi", "New Delhi", "India", "Asia/Kolkata", "Asia", 28.61, 77.21, "India uses a single time zone for the whole country, India Standard Time at UTC+5:30, and does not observe daylight saving time."),
  c("mumbai", "Mumbai", "India", "Asia/Kolkata", "Asia", 19.08, 72.88, "India's financial capital runs on India Standard Time (UTC+5:30), a half-hour offset shared by the entire country."),
  c("dhaka", "Dhaka", "Bangladesh", "Asia/Dhaka", "Asia", 23.81, 90.41, "Bangladesh follows Bangladesh Standard Time (UTC+6) and does not currently use daylight saving time."),
  c("kathmandu", "Kathmandu", "Nepal", "Asia/Kathmandu", "Asia", 27.72, 85.32, "Nepal is one of very few countries with a 45-minute offset: Nepal Time is UTC+5:45."),
  c("beijing", "Beijing", "China", "Asia/Shanghai", "Asia", 39.9, 116.41, "All of China uses one official time, China Standard Time (UTC+8), even though the country spans five geographic time zones."),
  c("hong-kong", "Hong Kong", "China", "Asia/Hong_Kong", "Asia", 22.32, 114.17, "Hong Kong keeps UTC+8 all year and does not use daylight saving time."),
  c("tokyo", "Tokyo", "Japan", "Asia/Tokyo", "Asia", 35.68, 139.69, "Japan uses Japan Standard Time (UTC+9) nationwide and does not observe daylight saving time."),
  c("seoul", "Seoul", "South Korea", "Asia/Seoul", "Asia", 37.57, 126.98, "South Korea uses Korea Standard Time (UTC+9) all year round."),
  c("singapore", "Singapore", "Singapore", "Asia/Singapore", "Asia", 1.35, 103.82, "Singapore uses UTC+8, an offset it adopted in 1982 to line up with its neighbours."),
  c("bangkok", "Bangkok", "Thailand", "Asia/Bangkok", "Asia", 13.76, 100.5, "Thailand uses Indochina Time (UTC+7) and does not observe daylight saving time."),
  c("jakarta", "Jakarta", "Indonesia", "Asia/Jakarta", "Asia", -6.21, 106.85, "Indonesia spans three time zones; Jakarta is on Western Indonesia Time (UTC+7)."),
  c("manila", "Manila", "Philippines", "Asia/Manila", "Asia", 14.6, 120.98, "The Philippines uses Philippine Standard Time (UTC+8) with no daylight saving changes."),
  c("kuala-lumpur", "Kuala Lumpur", "Malaysia", "Asia/Kuala_Lumpur", "Asia", 3.14, 101.69, "Malaysia uses a single time zone, UTC+8, across both the peninsula and Borneo."),

  // Middle East
  c("dubai", "Dubai", "United Arab Emirates", "Asia/Dubai", "Middle East", 25.2, 55.27, "The UAE uses Gulf Standard Time (UTC+4) all year and does not observe daylight saving time."),
  c("riyadh", "Riyadh", "Saudi Arabia", "Asia/Riyadh", "Middle East", 24.71, 46.68, "Saudi Arabia uses Arabia Standard Time (UTC+3) year-round, with no daylight saving changes."),
  c("makkah", "Makkah", "Saudi Arabia", "Asia/Riyadh", "Middle East", 21.42, 39.83, "Makkah follows Arabia Standard Time (UTC+3), the same as Riyadh. Prayer times shift through the year even though the clock does not."),
  c("doha", "Doha", "Qatar", "Asia/Qatar", "Middle East", 25.29, 51.53, "Qatar uses Arabia Standard Time (UTC+3) and does not change its clocks during the year."),
  c("tehran", "Tehran", "Iran", "Asia/Tehran", "Middle East", 35.69, 51.39, "Iran uses UTC+3:30, a half-hour offset. The country stopped moving its clocks for daylight saving time in 2022."),
  c("istanbul", "Istanbul", "Turkey", "Europe/Istanbul", "Middle East", 41.01, 28.98, "Turkey adopted permanent UTC+3 in 2016, so Istanbul no longer changes its clocks in spring or autumn."),

  // Europe
  c("london", "London", "United Kingdom", "Europe/London", "Europe", 51.51, -0.13, "The UK uses Greenwich Mean Time (UTC+0) in winter and British Summer Time (UTC+1) from late March to late October."),
  c("paris", "Paris", "France", "Europe/Paris", "Europe", 48.86, 2.35, "France uses Central European Time (UTC+1) in winter and Central European Summer Time (UTC+2) in summer."),
  c("berlin", "Berlin", "Germany", "Europe/Berlin", "Europe", 52.52, 13.4, "Germany follows Central European Time (UTC+1) and moves to summer time (UTC+2) on the last Sunday of March."),
  c("madrid", "Madrid", "Spain", "Europe/Madrid", "Europe", 40.42, -3.7, "Mainland Spain uses Central European Time even though it lies geographically in line with the UK and Portugal."),
  c("rome", "Rome", "Italy", "Europe/Rome", "Europe", 41.9, 12.5, "Italy uses Central European Time (UTC+1) and Central European Summer Time (UTC+2)."),
  c("moscow", "Moscow", "Russia", "Europe/Moscow", "Europe", 55.76, 37.62, "Moscow has used UTC+3 year-round since 2014. Russia as a whole spans eleven time zones."),
  c("dublin", "Dublin", "Ireland", "Europe/Dublin", "Europe", 53.35, -6.26, "Ireland uses Greenwich Mean Time in winter and Irish Standard Time (UTC+1) in summer."),
  c("lisbon", "Lisbon", "Portugal", "Europe/Lisbon", "Europe", 38.72, -9.14, "Mainland Portugal uses Western European Time (UTC+0) in winter and Western European Summer Time (UTC+1) in summer."),

  // Africa
  c("cairo", "Cairo", "Egypt", "Africa/Cairo", "Africa", 30.04, 31.24, "Egypt uses Eastern European Time (UTC+2) and brought back daylight saving time in 2023."),
  c("lagos", "Lagos", "Nigeria", "Africa/Lagos", "Africa", 6.52, 3.38, "Nigeria uses West Africa Time (UTC+1) throughout the year."),
  c("nairobi", "Nairobi", "Kenya", "Africa/Nairobi", "Africa", -1.29, 36.82, "Kenya uses East Africa Time (UTC+3) and does not observe daylight saving time."),
  c("johannesburg", "Johannesburg", "South Africa", "Africa/Johannesburg", "Africa", -26.2, 28.05, "South Africa uses South Africa Standard Time (UTC+2) all year, with no daylight saving."),

  // North America
  c("new-york", "New York", "United States", "America/New_York", "North America", 40.71, -74.01, "New York follows Eastern Time: UTC-5 in winter and UTC-4 during daylight saving time."),
  c("los-angeles", "Los Angeles", "United States", "America/Los_Angeles", "North America", 34.05, -118.24, "Los Angeles uses Pacific Time: UTC-8 in winter and UTC-7 during daylight saving time."),
  c("chicago", "Chicago", "United States", "America/Chicago", "North America", 41.88, -87.63, "Chicago uses Central Time: UTC-6 in winter and UTC-5 during daylight saving time."),
  c("denver", "Denver", "United States", "America/Denver", "North America", 39.74, -104.99, "Denver uses Mountain Time: UTC-7 in winter and UTC-6 during daylight saving time."),
  c("anchorage", "Anchorage", "United States", "America/Anchorage", "North America", 61.22, -149.9, "Alaska Time is UTC-9 in winter and UTC-8 during daylight saving time."),
  c("honolulu", "Honolulu", "United States", "Pacific/Honolulu", "North America", 21.31, -157.86, "Hawaii stays on UTC-10 all year and does not observe daylight saving time."),
  c("toronto", "Toronto", "Canada", "America/Toronto", "North America", 43.65, -79.38, "Toronto uses Eastern Time and follows the same daylight saving schedule as the United States."),
  c("vancouver", "Vancouver", "Canada", "America/Vancouver", "North America", 49.28, -123.12, "Vancouver uses Pacific Time, UTC-8 in winter and UTC-7 in summer."),
  c("mexico-city", "Mexico City", "Mexico", "America/Mexico_City", "North America", 19.43, -99.13, "Most of Mexico stopped daylight saving time in 2022, so Mexico City now stays on UTC-6 all year."),

  // South America
  c("sao-paulo", "São Paulo", "Brazil", "America/Sao_Paulo", "South America", -23.55, -46.63, "Brazil ended daylight saving time in 2019, so São Paulo stays on UTC-3 year-round."),
  c("buenos-aires", "Buenos Aires", "Argentina", "America/Argentina/Buenos_Aires", "South America", -34.6, -58.38, "Argentina uses UTC-3 all year and does not observe daylight saving time."),
  c("bogota", "Bogotá", "Colombia", "America/Bogota", "South America", 4.71, -74.07, "Colombia uses UTC-5 throughout the year, with no daylight saving."),
  c("lima", "Lima", "Peru", "America/Lima", "South America", -12.05, -77.04, "Peru uses UTC-5 all year and does not change its clocks."),
  c("santiago", "Santiago", "Chile", "America/Santiago", "South America", -33.45, -70.67, "Chile observes daylight saving time in the southern-hemisphere summer, so its clocks move opposite to Europe and North America."),

  // Oceania
  c("sydney", "Sydney", "Australia", "Australia/Sydney", "Oceania", -33.87, 151.21, "Sydney observes daylight saving time from October to April, when it is on UTC+11 instead of UTC+10."),
  c("melbourne", "Melbourne", "Australia", "Australia/Melbourne", "Oceania", -37.81, 144.96, "Melbourne follows the same Australian Eastern time and daylight saving schedule as Sydney."),
  c("perth", "Perth", "Australia", "Australia/Perth", "Oceania", -31.95, 115.86, "Western Australia stays on UTC+8 all year and does not use daylight saving time."),
  c("auckland", "Auckland", "New Zealand", "Pacific/Auckland", "Oceania", -36.85, 174.76, "New Zealand uses UTC+12 in winter and UTC+13 during daylight saving time, so it is among the first places to start each new day."),
];

export const CITY_BY_SLUG: ReadonlyMap<string, City> = new Map(CITIES.map((x) => [x.slug, x]));
export const getCity = (slug: string) => CITY_BY_SLUG.get(slug);
export const cityLabel = (x: City) => `${x.city}, ${x.country}`;
export const CITIES_SORTED: readonly City[] = [...CITIES].sort((a, b) => a.city.localeCompare(b.city));

export const DEFAULT_CITY_SLUGS: readonly string[] = [
  "beijing", "berlin", "mexico-city", "karachi", "lahore", "islamabad", "dubai", "riyadh",
  "london", "new-york", "tokyo", "sydney", "istanbul", "toronto", "seoul", "moscow",
];

export function coordsLabel(x: City) {
  return `${Math.abs(x.lat).toFixed(2)}° ${x.lat >= 0 ? "N" : "S"}, ${Math.abs(x.lon).toFixed(2)}° ${x.lon >= 0 ? "E" : "W"}`;
}

// ---------- search ----------
const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[_/\-.,]+/g, " ");

const COUNTRY_ALIASES: Record<string, string> = {
  "United States": "usa us america",
  "United Kingdom": "uk britain england",
  "United Arab Emirates": "uae emirates",
  "South Korea": "korea",
  "Saudi Arabia": "ksa",
};

const INDEX = CITIES.map((x) => ({
  x,
  words: norm(`${x.city} ${x.country} ${x.tz} ${COUNTRY_ALIASES[x.country] ?? ""}`).split(/\s+/).filter(Boolean),
  name: norm(x.city),
}));

/** Word-prefix matching: "new yo" finds New York; "usa" finds US cities; "asia" finds Asia/* zones. */
export function searchCities(query: string): City[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return INDEX.filter(({ words }) => terms.every((t) => words.some((w) => w.startsWith(t))))
    .sort((a, b) => Number(b.name.startsWith(terms[0])) - Number(a.name.startsWith(terms[0])))
    .map((r) => r.x);
}

/** Nearest cities by rough distance, for internal linking. */
export function relatedCities(from: City, limit = 8): City[] {
  const d = (x: City) => (x.lat - from.lat) ** 2 + ((x.lon - from.lon) * Math.cos((from.lat * Math.PI) / 180)) ** 2;
  return CITIES.filter((x) => x.slug !== from.slug && x.tz !== from.tz || (x.slug !== from.slug && x.country === from.country))
    .sort((a, b) => d(a) - d(b))
    .slice(0, limit);
}
