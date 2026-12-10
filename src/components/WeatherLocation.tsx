import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  AlertTriangle,
  Bookmark,
  CloudRain,
  Compass,
  Droplets,
  ExternalLink,
  Loader2,
  MapPin,
  RotateCcw,
  Sun,
  Wind,
} from 'lucide-react';
import {
  LocationSelection,
  SavedRecommendation,
  WeatherResponsePayload,
} from '../types/krishi';
import { INDIAN_STATES_DATA } from '../data/indianRegions';
import { getLanguageByCode } from '../data/translations';
import { safeParseJsonResponse } from '../utils/media';

interface WeatherAdvicePayload {
  irrigationAdvice: string;
  fertilizerTiming: string;
  rainCropProtection: string;
  harvestingPrecautions: string;
  pestDiseaseRiskAlerts: string[];
  extremeWeatherAlerts: Array<{
    type: string;
    severity: string;
    message: string;
  }>;
}

interface WeatherLocationProps {
  location: LocationSelection;
  onUpdateLocation: (loc: LocationSelection) => void;
  languageCode: string;
  farmerCrops: string[];
  onSaveOffline: (rec: SavedRecommendation) => void;
}

function MapCenterSync({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map?.panTo({ lat, lng });
  }, [map, lat, lng]);
  return null;
}

export function WeatherLocation({
  location,
  onUpdateLocation,
  languageCode,
  farmerCrops,
  onSaveOffline,
}: WeatherLocationProps) {
  const activeLang = getLanguageByCode(languageCode);
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [geoStatus, setGeoStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherResponsePayload | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [advice, setAdvice] = useState<WeatherAdvicePayload | null>(null);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [adviceError, setAdviceError] = useState<string | null>(null);
  const [savedOffline, setSavedOffline] = useState(false);

  // Manual form state
  const [selectedState, setSelectedState] = useState(location.state || 'Punjab');
  const [selectedDistrict, setSelectedDistrict] = useState(location.district || 'Ludhiana');
  const [selectedBlock, setSelectedBlock] = useState(location.block || 'Jagraon');
  const [villageName, setVillageName] = useState(location.village || '');

  // Marker InfoWindow ref & state (per gmp-framework-react)
  const [markerRef, markerEl] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  const lastWeatherKeyRef = useRef<string | null>(null);

  const fetchWeather = useCallback(
    async (lat: number, lng: number, force = false) => {
      const key = `${lat.toFixed(3)},${lng.toFixed(3)},${languageCode}`;
      if (!force && lastWeatherKeyRef.current === key) return;
      lastWeatherKeyRef.current = key;

      setWeatherLoading(true);
      setWeatherError(null);
      setAdvice(null);
      setAdviceError(null);

      try {
        const res = await fetch(
          `/api/weather?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&lang=${encodeURIComponent(languageCode)}`
        );
        const data = await safeParseJsonResponse<WeatherResponsePayload & { error?: string }>(
          res,
          'Could not load meteorological data.'
        );
        if (!res.ok) {
          throw new Error(data.error || 'Could not load meteorological data.');
        }
        setWeather(data);
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Weather fetch failed.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [languageCode]
  );

  useEffect(() => {
    void fetchWeather(location.latitude, location.longitude);
  }, [location.latitude, location.longitude, fetchWeather]);

  const requestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('denied');
      setGeoMessage('GPS geolocation is unavailable in this browser. Please select your State and District below.');
      return;
    }

    setGeoStatus('requesting');
    setGeoMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGeoStatus('granted');

        let resolved = {
          formattedAddress: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
          state: '',
          district: '',
          locality: '',
        };
        try {
          const r = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
          if (r.ok) {
            resolved = (await r.json()) as typeof resolved;
          }
        } catch {
          // Use coordinate label if reverse geocode fails
        }

        onUpdateLocation({
          mode: 'gps',
          latitude: lat,
          longitude: lng,
          state: resolved.state || location.state,
          district: resolved.district || location.district,
          block: resolved.locality || '',
          village: resolved.locality || '',
          formattedAddress: resolved.formattedAddress,
        });
      },
      (err) => {
        setGeoStatus('denied');
        setGeoMessage(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was declined. Please select your State, District, Block, and Village manually below.'
            : 'Unable to acquire GPS signal. Please choose your location manually below.'
        );
      },
      { enableHighAccuracy: false, timeout: 9000 }
    );
  };

  const stateEntry =
    INDIAN_STATES_DATA.find((s) => s.state === selectedState) || INDIAN_STATES_DATA[0];
  const districtEntry =
    stateEntry.districts.find((d) => d.name === selectedDistrict) || stateEntry.districts[0];

  const handleApplyManualLocation = () => {
    const newLoc: LocationSelection = {
      mode: 'manual',
      latitude: districtEntry.lat,
      longitude: districtEntry.lng,
      state: stateEntry.state,
      district: districtEntry.name,
      block: selectedBlock || districtEntry.sampleBlocks[0] || '',
      village: villageName.trim(),
      formattedAddress: [villageName.trim(), selectedBlock, districtEntry.name, stateEntry.state, 'India']
        .filter(Boolean)
        .join(', '),
    };
    onUpdateLocation(newLoc);
    void fetchWeather(newLoc.latitude, newLoc.longitude, true);
  };

  const handleMapClickLocation = async (lat: number, lng: number) => {
    setInfoOpen(true);
    setSelectedDayIdx(0);
    let resolved = {
      formattedAddress: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
      state: '',
      district: '',
      locality: '',
    };
    try {
      const r = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
      if (r.ok) {
        resolved = (await r.json()) as typeof resolved;
      }
    } catch {
      // Fall back to coordinate label
    }
    const newLoc: LocationSelection = {
      mode: 'gps',
      latitude: lat,
      longitude: lng,
      state: resolved.state || location.state,
      district: resolved.district || location.district,
      block: resolved.locality || '',
      village: resolved.locality || '',
      formattedAddress: resolved.formattedAddress,
    };
    onUpdateLocation(newLoc);
    void fetchWeather(lat, lng, true);
  };

  const generateFarmingAdvice = async () => {
    if (!weather) return;
    setAdviceLoading(true);
    setAdviceError(null);
    setSavedOffline(false);

    try {
      const res = await fetch('/api/weather-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weatherData: weather,
          locationName: location.formattedAddress,
          crops: farmerCrops,
          language: activeLang.name,
        }),
      });
      const data = await safeParseJsonResponse<WeatherAdvicePayload & { error?: string }>(
        res,
        'Could not generate AI weather advice.'
      );
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI weather advice.');
      }
      setAdvice(data);
    } catch (err) {
      setAdviceError(err instanceof Error ? err.message : 'Weather advice failed.');
    } finally {
      setAdviceLoading(false);
    }
  };

  const handleSaveOffline = () => {
    if (!weather) return;
    onSaveOffline({
      id: `wx-save-${Date.now()}`,
      date: new Date().toISOString(),
      source: 'Weather',
      title: `Weather Advisory — ${location.district}, ${location.state}`,
      content: [
        `Observed Temp: ${weather.currentObservation.temperatureC}°C, Humidity: ${weather.currentObservation.humidityPercent}%, Wind: ${weather.currentObservation.windSpeedKmh} km/h`,
        advice
          ? `Irrigation: ${advice.irrigationAdvice}\nFertilizer Timing: ${advice.fertilizerTiming}\nRain Protection: ${advice.rainCropProtection}\nHarvesting: ${advice.harvestingPrecautions}`
          : '7-day forecast saved.',
      ].join('\n\n'),
    });
    setSavedOffline(true);
  };

  // Compute deterministic weather risk thresholds from real readings
  const maxForecastTemp = Math.max(
    ...(weather?.dailyForecast.map((d) => d.maxTempC ?? -99) || [-99])
  );
  const maxForecastRain = Math.max(
    ...(weather?.dailyForecast.map((d) => d.rainMm ?? 0) || [0])
  );
  const total7DayRain = (weather?.dailyForecast || []).reduce((sum, d) => sum + (d.rainMm || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#14532D]/12 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#65A30D] mb-1">
            Hyperlocal Meteorological Intelligence
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14532D] tracking-tight">
            Smart Weather & Location Tracker
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">
            Active Farm Location: <strong className="text-[#14532D]">{location.formattedAddress}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={requestGpsLocation}
          disabled={geoStatus === 'requesting'}
          className="px-5 py-2.5 bg-[#14532D] text-[#FAFAF0] text-sm font-semibold rounded-xl hover:bg-[#166534] inline-flex items-center gap-2 cursor-pointer min-h-[44px] self-start"
        >
          {geoStatus === 'requesting' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Compass className="w-4 h-4" />
          )}
          <span>Use Device GPS Location</span>
        </button>
      </div>

      {geoMessage && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm">
          {geoMessage}
        </div>
      )}

      {/* Location Selector + Interactive Google Map */}
      <div className="grid lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#14532D]/12 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#65A30D]" />
            <span>Manual Location (State / District / Block / Village)</span>
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="wx-state" className="block text-xs font-semibold text-[#14532D] mb-1">
                State
              </label>
              <select
                id="wx-state"
                value={stateEntry.state}
                onChange={(e) => {
                  const st = INDIAN_STATES_DATA.find((x) => x.state === e.target.value);
                  if (st) {
                    setSelectedState(st.state);
                    setSelectedDistrict(st.districts[0]?.name || '');
                    setSelectedBlock(st.districts[0]?.sampleBlocks[0] || '');
                  }
                }}
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
              >
                {INDIAN_STATES_DATA.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="wx-dist" className="block text-xs font-semibold text-[#14532D] mb-1">
                District
              </label>
              <select
                id="wx-dist"
                value={districtEntry.name}
                onChange={(e) => {
                  setSelectedDistrict(e.target.value);
                  const d = stateEntry.districts.find((x) => x.name === e.target.value);
                  setSelectedBlock(d?.sampleBlocks[0] || '');
                }}
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
              >
                {stateEntry.districts.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="wx-block" className="block text-xs font-semibold text-[#14532D] mb-1">
                Block / Tehsil
              </label>
              <input
                id="wx-block"
                type="text"
                list="block-suggestions"
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value)}
                placeholder="Enter block"
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
              />
              <datalist id="block-suggestions">
                {districtEntry.sampleBlocks.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="wx-village" className="block text-xs font-semibold text-[#14532D] mb-1">
                Village / Gram Panchayat
              </label>
              <input
                id="wx-village"
                type="text"
                value={villageName}
                onChange={(e) => setVillageName(e.target.value)}
                placeholder="Enter village name"
                className="w-full bg-[#FAFAF0] border border-[#14532D]/20 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplyManualLocation}
            className="w-full py-3 bg-[#EAB308] text-[#14532D] font-bold text-sm rounded-xl hover:bg-[#FACC15] transition-colors cursor-pointer min-h-[44px]"
          >
            Update Farm Location & Weather
          </button>

          <p className="text-xs text-[#1F2937]/65 font-mono tabular-nums">
            Agro-Climatic Zone: {stateEntry.agroZone} · Coordinates: {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E
          </p>
        </div>

        {/* Interactive Google Map */}
        <div className="lg:col-span-7 space-y-2">
          {mapsApiKey ? (
            <>
              <div className="w-full h-[360px] rounded-2xl overflow-hidden border border-[#14532D]/15 bg-[#E7EFE3]">
                <APIProvider apiKey={mapsApiKey} libraries={['marker']} language="en" region="IN">
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={{ lat: location.latitude, lng: location.longitude }}
                    defaultZoom={10}
                    gestureHandling="greedy"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    onClick={(ev) => {
                      const latLng = ev.detail.latLng;
                      if (latLng) {
                        void handleMapClickLocation(latLng.lat, latLng.lng);
                      }
                    }}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <MapCenterSync lat={location.latitude} lng={location.longitude} />
                    <AdvancedMarker
                      ref={markerRef}
                      position={{ lat: location.latitude, lng: location.longitude }}
                      onClick={() => setInfoOpen(true)}
                      title={location.formattedAddress}
                    >
                      <Pin background="#14532D" borderColor="#0B2E19" glyphColor="#EAB308" />
                    </AdvancedMarker>
                    {infoOpen && markerEl && (
                      <InfoWindow anchor={markerEl} onCloseClick={() => setInfoOpen(false)}>
                        <div className="text-xs text-[#1F2937] p-1">
                          <strong className="text-[#14532D] block">{location.district || 'Selected Farm'}</strong>
                          <span>{location.formattedAddress}</span>
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                </APIProvider>
              </div>
              <p className="text-xs text-[#1F2937]/70">
                Tip: Click anywhere on the map to pin your exact field and refresh live weather.
              </p>
            </>
          ) : (
            <div className="w-full h-[360px] rounded-2xl border border-[#14532D]/15 bg-[#E7EFE3] flex flex-col items-center justify-center p-6 text-center">
              <MapPin className="w-8 h-8 text-[#14532D] mb-2" />
              <p className="font-display font-bold text-[#14532D]">
                {location.formattedAddress}
              </p>
              <p className="text-xs text-[#1F2937]/70 mt-1">
                Google Maps API key not configured; coordinate weather tracking remains active.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Weather Observations vs Forecast */}
      {weatherLoading && (
        <div className="p-8 bg-white rounded-2xl border border-[#14532D]/12 flex items-center gap-3 text-sm text-[#14532D]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Fetching confirmed current observations and 7-day forecast...</span>
        </div>
      )}

      {weatherError && (
        <div role="alert" className="p-5 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-900">
          {weatherError}
        </div>
      )}

      {weather && !weatherLoading && (
        <div className="space-y-8">
          {/* Extreme Threshold Warnings + Official Public Alerts */}
          {(maxForecastTemp >= 40 ||
            maxForecastRain >= 35 ||
            (total7DayRain === 0 && (weather.currentObservation.humidityPercent ?? 50) < 30) ||
            weather.publicAlerts.length > 0) && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg font-bold text-amber-950 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-700" />
                <span>Extreme Weather & Crop Risk Alerts</span>
              </h2>
              {maxForecastTemp >= 40 && (
                <p className="text-sm text-amber-950">
                  <strong>Heatwave Alert (Forecast):</strong> Peak daytime temperature projected up to{' '}
                  <span className="font-mono tabular-nums">{maxForecastTemp}°C</span>. Schedule light evening irrigation and avoid foliar sprays at midday.
                </p>
              )}
              {maxForecastRain >= 35 && (
                <p className="text-sm text-amber-950">
                  <strong>Heavy Rainfall Warning (Forecast):</strong> Single-day rainfall up to{' '}
                  <span className="font-mono tabular-nums">{maxForecastRain} mm</span> projected. Clear field drainage channels and postpone fertilizer broadcasting.
                </p>
              )}
              {total7DayRain === 0 && (weather.currentObservation.humidityPercent ?? 50) < 30 && (
                <p className="text-sm text-amber-950">
                  <strong>Dry Spell / Drought Risk (Forecast):</strong> Zero rainfall projected over 7 days with low atmospheric humidity. Prioritize mulching and moisture conservation.
                </p>
              )}
              {weather.publicAlerts.map((alert) => (
                <div key={alert.id} className="pt-2 border-t border-amber-200 text-xs sm:text-sm text-amber-950">
                  <div className="font-semibold">
                    {alert.title} ({alert.severity}) — {alert.areaName}
                  </div>
                  <p className="mt-0.5">{alert.description}</p>
                  {alert.dataSource?.name && (
                    <p className="mt-1 text-xs">
                      Source:{' '}
                      <a
                        href={alert.dataSource.authorityUri || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-semibold"
                      >
                        {alert.dataSource.name}
                      </a>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* CONFIRMED CURRENT OBSERVATION */}
          <section className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#14532D]/10 mb-5">
              <div>
                <p className="text-xs font-semibold text-[#14532D]">
                  Confirmed Weather Observation (Not Forecast)
                </p>
                <h2 className="font-display text-xl font-bold text-[#14532D]">
                  Current Field Conditions · {weather.currentObservation.conditionText}
                </h2>
              </div>
              <span className="text-xs text-[#1F2937]/65 font-mono tabular-nums">
                Source: {weather.provider} · Observed {new Date(weather.currentObservation.observedAt).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 tabular-nums">
              <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <Sun className="w-4 h-4 text-[#EAB308] mb-1.5" />
                <div className="text-xs text-[#1F2937]/70">Temperature</div>
                <div className="font-mono text-2xl font-semibold text-[#14532D] mt-0.5">
                  {weather.currentObservation.temperatureC ?? '--'}°C
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <Droplets className="w-4 h-4 text-[#14532D] mb-1.5" />
                <div className="text-xs text-[#1F2937]/70">Humidity</div>
                <div className="font-mono text-2xl font-semibold text-[#14532D] mt-0.5">
                  {weather.currentObservation.humidityPercent ?? '--'}%
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <CloudRain className="w-4 h-4 text-[#14532D] mb-1.5" />
                <div className="text-xs text-[#1F2937]/70">Observed Rain</div>
                <div className="font-mono text-2xl font-semibold text-[#14532D] mt-0.5">
                  {weather.currentObservation.rainfallMm} mm
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <Wind className="w-4 h-4 text-[#14532D] mb-1.5" />
                <div className="text-xs text-[#1F2937]/70">Wind Speed</div>
                <div className="font-mono text-2xl font-semibold text-[#14532D] mt-0.5">
                  {weather.currentObservation.windSpeedKmh ?? '--'} km/h
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                <Sun className="w-4 h-4 text-[#65A30D] mb-1.5" />
                <div className="text-xs text-[#1F2937]/70">Cloud Cover</div>
                <div className="font-mono text-2xl font-semibold text-[#14532D] mt-0.5">
                  {weather.currentObservation.cloudCoverPercent ?? '--'}%
                </div>
              </div>
            </div>
          </section>

          {/* 7-DAY FORECAST */}
          <section className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#14532D]/10 mb-5">
              <div>
                <p className="text-xs font-semibold text-[#65A30D]">
                  Projected Meteorological Forecast (Subject to Change)
                </p>
                <h2 className="font-display text-xl font-bold text-[#14532D]">
                  7-Day Agricultural Outlook
                </h2>
              </div>
              <a
                href="https://mausam.imd.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#14532D] hover:underline inline-flex items-center gap-1"
              >
                <span>IMD Official Bulletins</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 tabular-nums">
              {weather.dailyForecast.map((day, idx) => {
                const isSelected = idx === selectedDayIdx;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => setSelectedDayIdx(idx)}
                    className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#14532D] text-[#FAFAF0] border-[#14532D]'
                        : 'bg-[#FAFAF0] text-[#1F2937] border-[#14532D]/10 hover:border-[#14532D]'
                    }`}
                  >
                    <div>
                      <div className={`font-semibold ${isSelected ? 'text-[#EAB308]' : 'text-[#14532D]'}`}>
                        {new Date(day.date).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </div>
                      <div className={`mt-1 ${isSelected ? 'text-[#FAFAF0]/85' : 'text-[#1F2937]/70'}`}>
                        {day.conditionText}
                      </div>
                    </div>
                    <div
                      className={`mt-3 pt-2 border-t space-y-1 font-mono ${
                        isSelected ? 'border-[#FAFAF0]/20' : 'border-[#14532D]/10'
                      }`}
                    >
                      <div className={`font-semibold ${isSelected ? 'text-white' : 'text-[#14532D]'}`}>
                        {day.maxTempC ?? '--'}° / {day.minTempC ?? '--'}°C
                      </div>
                      <div className={isSelected ? 'text-[#FAFAF0]/80' : 'text-[#1F2937]/75'}>
                        Rain: {day.rainMm} mm ({day.rainProbPercent}%)
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {weather.dailyForecast[selectedDayIdx] && (() => {
              const sel = weather.dailyForecast[selectedDayIdx];
              const goodSprayWindow = (sel.rainProbPercent ?? 0) < 35 && (sel.windSpeedKmh ?? 10) <= 15 && (sel.maxTempC ?? 30) < 38;
              return (
                <div className="mt-4 p-4 rounded-xl bg-[#F4F6EA] border border-[#14532D]/12 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs sm:text-sm tabular-nums">
                  <div className="space-y-1">
                    <div className="font-semibold text-[#14532D]">
                      {new Date(sel.date).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}{' '}
                      · {sel.conditionText}
                    </div>
                    <div className="text-[#1F2937]/80 font-mono text-xs">
                      High/Low: {sel.maxTempC ?? '--'}° / {sel.minTempC ?? '--'}°C · Rain: {sel.rainMm} mm ({sel.rainProbPercent}%) · Humidity: {sel.humidityPercent ?? '--'}% · Wind: {sel.windSpeedKmh ?? '--'} km/h
                    </div>
                  </div>
                  <div
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 ${
                      goodSprayWindow
                        ? 'bg-[#E7EFE3] text-[#14532D]'
                        : 'bg-amber-100 text-amber-950'
                    }`}
                  >
                    {goodSprayWindow
                      ? 'Field Action: Favorable morning spray & field work window'
                      : 'Field Action: Hold foliar spraying — rain, high heat, or wind risk'}
                  </div>
                </div>
              );
            })()}
          </section>

          {/* AI Farming Recommendations Based on Live Weather */}
          <section className="bg-white rounded-2xl border border-[#14532D]/12 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#14532D]">
                  AI Farming Recommendations for This Weather
                </h2>
                <p className="text-xs text-[#1F2937]/70 mt-0.5">
                  Interpreted in {activeLang.name} for {farmerCrops.length ? farmerCrops.join(', ') : 'general crops'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={generateFarmingAdvice}
                  disabled={adviceLoading}
                  className="px-5 py-2.5 bg-[#EAB308] text-[#14532D] font-bold text-sm rounded-xl hover:bg-[#FACC15] inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
                >
                  {adviceLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{adviceLoading ? 'Interpreting Weather...' : 'Get AI Farming Advice'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveOffline}
                  className="px-4 py-2.5 border border-[#14532D]/20 text-[#14532D] text-xs sm:text-sm font-semibold rounded-xl hover:bg-[#14532D]/5 inline-flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>{savedOffline ? 'Saved Offline' : 'Save Offline'}</span>
                </button>
              </div>
            </div>

            {adviceError && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3">
                <span>{adviceError}</span>
                <button
                  type="button"
                  disabled={adviceLoading}
                  onClick={generateFarmingAdvice}
                  className="px-3.5 py-2 bg-[#14532D] text-[#FAFAF0] text-xs font-semibold rounded-lg hover:bg-[#166534] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry Advice</span>
                </button>
              </div>
            )}

            {advice && (
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Best Time for Irrigation</div>
                  <p className="text-[#1F2937]/85">{advice.irrigationAdvice}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Fertilizer & Spray Timing</div>
                  <p className="text-[#1F2937]/85">{advice.fertilizerTiming}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Rain & Drainage Protection</div>
                  <p className="text-[#1F2937]/85">{advice.rainCropProtection}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAF0] border border-[#14532D]/10">
                  <div className="text-xs font-semibold text-[#65A30D] mb-1">Harvesting Precautions</div>
                  <p className="text-[#1F2937]/85">{advice.harvestingPrecautions}</p>
                </div>
                {advice.pestDiseaseRiskAlerts.length > 0 && (
                  <div className="sm:col-span-2 p-4 rounded-xl bg-[#F4F6EA] border border-[#14532D]/12">
                    <div className="text-xs font-semibold text-[#14532D] mb-1.5">
                      Weather-Linked Pest & Disease Risk Alerts
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-[#1F2937]/85">
                      {advice.pestDiseaseRiskAlerts.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
