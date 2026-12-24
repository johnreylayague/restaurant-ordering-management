import "server-only";
import provincesData from "@/features/customers/data/ph-locations/provinces.json";
import citiesData from "@/features/customers/data/ph-locations/cities-municipalities.json";
import barangaysData from "@/features/customers/data/ph-locations/barangays.json";

export interface PhProvince {
  code: string;
  name: string;
}

export interface PhCity {
  code: string;
  name: string;
  provinceCode: string | null;
  regionCode: string | null;
}

export interface PhBarangay {
  code: string;
  name: string;
  cityCode: string | null;
  municipalityCode: string | null;
}

const NCR_REGION_CODE = "130000000";
const NCR_PROVINCE: PhProvince = {
  code: NCR_REGION_CODE,
  name: "Metro Manila",
};

const ALL_PROVINCES: PhProvince[] = [
  NCR_PROVINCE,
  ...(provincesData as PhProvince[]),
].sort((a, b) => a.name.localeCompare(b.name));

const ALL_CITIES = citiesData as PhCity[];
const ALL_BARANGAYS = barangaysData as PhBarangay[];

const CITIES_BY_PROVINCE = new Map<string, PhCity[]>();
for (const city of ALL_CITIES) {
  const key = city.provinceCode
    ? city.provinceCode
    : city.regionCode === NCR_REGION_CODE
      ? NCR_REGION_CODE
      : null;
  if (!key) continue;
  const bucket = CITIES_BY_PROVINCE.get(key);
  if (bucket) {
    bucket.push(city);
  } else {
    CITIES_BY_PROVINCE.set(key, [city]);
  }
}

const BARANGAYS_BY_CITY = new Map<string, PhBarangay[]>();
for (const barangay of ALL_BARANGAYS) {
  const keys = new Set<string>();
  if (barangay.cityCode) keys.add(barangay.cityCode);
  if (barangay.municipalityCode) keys.add(barangay.municipalityCode);
  for (const key of keys) {
    const bucket = BARANGAYS_BY_CITY.get(key);
    if (bucket) {
      bucket.push(barangay);
    } else {
      BARANGAYS_BY_CITY.set(key, [barangay]);
    }
  }
}

const ALLOWED_PROVINCE_NAMES = new Set(["Cebu"]);

const ALLOWED_CITY_CODES = new Set([
  "072217000",
  "072230000",
  "072226000",
  "072250000",
]);

const ALLOWED_BARANGAYS_BY_CITY: Record<string, Set<string>> = {
  "072217000": new Set([
    "Apas",
    "Banilad",
    "Basak Pardo",
    "Capitol Site (Pob.)",
    "Guadalupe",
    "Kasambagan",
    "Lahug (Pob.)",
    "Mabolo",
    "Sambag I (Pob.)",
    "Sambag II (Pob.)",
  ]),
  "072230000": new Set([
    "Bakilid",
    "Banilad",
    "Centro (Pob.)",
    "Guizo",
    "Maguikay",
    "Subangdaku",
    "Tipolo",
  ]),
  "072226000": new Set([
    "Basak",
    "Gun-ob",
    "Mactan",
    "Maribago",
    "Pajo",
    "Pusok",
  ]),
  "072250000": new Set([
    "Bulacao",
    "Lawaan I",
    "Lawaan II",
    "Lawaan III",
    "Poblacion",
    "San Isidro",
  ]),
};

const PROVINCE_CENTERS: Record<string, { latitude: number; longitude: number }> = {
  cebu: { latitude: 10.3157, longitude: 123.8854 },
};

const CITY_CENTERS: Record<string, { latitude: number; longitude: number }> = {
  "cebu city": { latitude: 10.3157, longitude: 123.8854 },
  "city of cebu": { latitude: 10.3157, longitude: 123.8854 },
  "mandaue city": { latitude: 10.3236, longitude: 123.9223 },
  "city of mandaue": { latitude: 10.3236, longitude: 123.9223 },
  "lapu-lapu city": { latitude: 10.3103, longitude: 123.9494 },
  "city of lapu-lapu": { latitude: 10.3103, longitude: 123.9494 },
  "talisay city": { latitude: 10.2447, longitude: 123.8494 },
  "city of talisay": { latitude: 10.2447, longitude: 123.8494 },
};

export function listPhProvinces(): PhProvince[] {
  return ALL_PROVINCES.filter((p) => ALLOWED_PROVINCE_NAMES.has(p.name));
}

export function getServiceAreaCenter(
  province: string,
  city: string,
): { latitude: number; longitude: number } | null {
  const normalizedCity = city.trim().toLowerCase();
  if (normalizedCity && CITY_CENTERS[normalizedCity]) {
    return CITY_CENTERS[normalizedCity];
  }
  const normalizedProvince = province.trim().toLowerCase();
  if (normalizedProvince && PROVINCE_CENTERS[normalizedProvince]) {
    return PROVINCE_CENTERS[normalizedProvince];
  }
  return null;
}

export function listPhCitiesByProvince(provinceCode: string): PhCity[] {
  const normalized = provinceCode.trim();
  if (!normalized) return [];
  const cities = CITIES_BY_PROVINCE.get(normalized) ?? [];
  return cities.filter((c) => ALLOWED_CITY_CODES.has(c.code));
}

export function listPhBarangaysByCity(cityCode: string): PhBarangay[] {
  const normalized = cityCode.trim();
  if (!normalized) return [];
  const allowed = ALLOWED_BARANGAYS_BY_CITY[normalized];
  if (!allowed) return [];
  const barangays = BARANGAYS_BY_CITY.get(normalized) ?? [];
  return barangays.filter((b) => allowed.has(b.name));
}
