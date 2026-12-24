"use client";

import { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProvinceOption {
  code: string;
  name: string;
}

interface CityOption {
  code: string;
  name: string;
  provinceCode?: string | null;
  regionCode?: string | null;
}

interface BarangayOption {
  code: string;
  name: string;
  cityCode?: string | null;
  municipalityCode?: string | null;
}

interface KeyedResult<T> {
  key: string;
  items: T[];
  error: string | null;
}

export interface PhAddressSelectProps {
  province: string;
  city: string;
  barangay: string;
  onProvinceChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onBarangayChange: (value: string) => void;
  provinceError?: string;
  cityError?: string;
  barangayError?: string;
  disabled?: boolean;
}

function findMatchingOption<T extends { code: string; name: string }>(
  options: T[],
  target: string,
): T | undefined {
  const normalized = target.trim().toLowerCase();
  if (!normalized) return undefined;
  return options.find(
    (item) =>
      item.name.toLowerCase() === normalized ||
      item.code.toLowerCase() === normalized,
  );
}

export function PhAddressSelect({
  province,
  city,
  barangay,
  onProvinceChange,
  onCityChange,
  onBarangayChange,
  provinceError,
  cityError,
  barangayError,
  disabled = false,
}: PhAddressSelectProps) {
  const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [provincesError, setProvincesError] = useState<string | null>(null);

  const [cityResult, setCityResult] = useState<KeyedResult<CityOption>>({
    key: "",
    items: [],
    error: null,
  });

  const [barangayResult, setBarangayResult] = useState<
    KeyedResult<BarangayOption>
  >({
    key: "",
    items: [],
    error: null,
  });

  // Load provinces once
  useEffect(() => {
    const controller = new AbortController();

    async function loadProvinces() {
      try {
        const res = await fetch("/api/locations?type=provinces", {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("Failed to load provinces");
        }
        const data = (await res.json()) as ProvinceOption[];
        setProvinces(Array.isArray(data) ? data : []);
        setProvincesError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setProvinces([]);
        setProvincesError(
          err instanceof Error ? err.message : "Failed to load provinces",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProvinces(false);
        }
      }
    }

    loadProvinces();
    return () => controller.abort();
  }, []);

  const selectedProvince = useMemo(
    () => findMatchingOption(provinces, province),
    [provinces, province],
  );
  const selectedProvinceCode = selectedProvince?.code ?? "";

  // Load cities when province changes
  useEffect(() => {
    if (!selectedProvinceCode) return;

    const controller = new AbortController();

    async function loadCities() {
      try {
        const url = `/api/locations?type=cities&provinceCode=${encodeURIComponent(selectedProvinceCode)}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error("Failed to load cities");
        }
        const data = (await res.json()) as CityOption[];
        setCityResult({
          key: selectedProvinceCode,
          items: Array.isArray(data) ? data : [],
          error: null,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        setCityResult({
          key: selectedProvinceCode,
          items: [],
          error: err instanceof Error ? err.message : "Failed to load cities",
        });
      }
    }

    loadCities();
    return () => controller.abort();
  }, [selectedProvinceCode]);

  const loadingCities =
    Boolean(selectedProvinceCode) && cityResult.key !== selectedProvinceCode;
  const cities = useMemo(
    () => (cityResult.key === selectedProvinceCode ? cityResult.items : []),
    [cityResult, selectedProvinceCode],
  );
  const citiesError =
    cityResult.key === selectedProvinceCode ? cityResult.error : null;

  const selectedCity = useMemo(
    () => findMatchingOption(cities, city),
    [cities, city],
  );
  const selectedCityCode = selectedCity?.code ?? "";

  // Load barangays when city changes
  useEffect(() => {
    if (!selectedCityCode) return;

    const controller = new AbortController();

    async function loadBarangays() {
      try {
        const url = `/api/locations?type=barangays&cityCode=${encodeURIComponent(selectedCityCode)}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error("Failed to load barangays");
        }
        const data = (await res.json()) as BarangayOption[];
        setBarangayResult({
          key: selectedCityCode,
          items: Array.isArray(data) ? data : [],
          error: null,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        setBarangayResult({
          key: selectedCityCode,
          items: [],
          error:
            err instanceof Error ? err.message : "Failed to load barangays",
        });
      }
    }

    loadBarangays();
    return () => controller.abort();
  }, [selectedCityCode]);

  const loadingBarangays =
    Boolean(selectedCityCode) && barangayResult.key !== selectedCityCode;
  const barangays = useMemo(
    () => (barangayResult.key === selectedCityCode ? barangayResult.items : []),
    [barangayResult, selectedCityCode],
  );
  const barangaysError =
    barangayResult.key === selectedCityCode ? barangayResult.error : null;

  function handleProvinceValueChange(nextValue: string | null) {
    onProvinceChange(nextValue ?? "");
    onCityChange("");
    onBarangayChange("");
  }

  function handleCityValueChange(nextValue: string | null) {
    onCityChange(nextValue ?? "");
    onBarangayChange("");
  }

  function handleBarangayValueChange(nextValue: string | null) {
    onBarangayChange(nextValue ?? "");
  }

  const provincePlaceholder = loadingProvinces
    ? "Loading provinces..."
    : provincesError
      ? "Unable to load"
      : "Select province";

  const cityPlaceholder = !selectedProvinceCode
    ? "Select province first"
    : loadingCities
      ? "Loading cities..."
      : citiesError
        ? "Unable to load"
        : "Select city / municipality";

  const barangayPlaceholder = !selectedCityCode
    ? "Select city first"
    : loadingBarangays
      ? "Loading barangays..."
      : barangaysError
        ? "Unable to load"
        : "Select barangay";

  const resolvedProvinceError = provinceError ?? provincesError ?? undefined;
  const resolvedCityError = cityError ?? citiesError ?? undefined;
  const resolvedBarangayError = barangayError ?? barangaysError ?? undefined;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {/* Province */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-province">
          Province{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Select
          value={province}
          onValueChange={handleProvinceValueChange}
          disabled={disabled || loadingProvinces}
        >
          <SelectTrigger
            id="addr-province"
            className="w-full"
            aria-invalid={Boolean(resolvedProvinceError)}
            aria-describedby={
              resolvedProvinceError ? "addr-province-error" : undefined
            }
          >
            <SelectValue placeholder={provincePlaceholder} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {provinces.map((item) => (
              <SelectItem key={item.code} value={item.name}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {resolvedProvinceError && (
          <p id="addr-province-error" className="text-xs text-destructive">
            {resolvedProvinceError}
          </p>
        )}
      </div>

      {/* City / Municipality */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-city">
          City / Municipality{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Select
          value={city}
          onValueChange={handleCityValueChange}
          disabled={disabled || !selectedProvinceCode || loadingCities}
        >
          <SelectTrigger
            id="addr-city"
            className="w-full"
            aria-invalid={Boolean(resolvedCityError)}
            aria-describedby={resolvedCityError ? "addr-city-error" : undefined}
          >
            <SelectValue placeholder={cityPlaceholder} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {cities.map((item) => (
              <SelectItem key={item.code} value={item.name}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {resolvedCityError && (
          <p id="addr-city-error" className="text-xs text-destructive">
            {resolvedCityError}
          </p>
        )}
      </div>

      {/* Barangay */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-barangay">
          Barangay{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Select
          value={barangay}
          onValueChange={handleBarangayValueChange}
          disabled={disabled || !selectedCityCode || loadingBarangays}
        >
          <SelectTrigger
            id="addr-barangay"
            className="w-full"
            aria-invalid={Boolean(resolvedBarangayError)}
            aria-describedby={
              resolvedBarangayError ? "addr-barangay-error" : undefined
            }
          >
            <SelectValue placeholder={barangayPlaceholder} />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {barangays.map((item) => (
              <SelectItem key={item.code} value={item.name}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {resolvedBarangayError && (
          <p id="addr-barangay-error" className="text-xs text-destructive">
            {resolvedBarangayError}
          </p>
        )}
      </div>
    </div>
  );
}
