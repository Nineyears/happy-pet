/**
 * useWeather.ts
 * 接入 wttr.in 免费天气 API，无需 apiKey。
 * 格式：https://wttr.in/{city}?format=j1（JSON）
 */

import { useEffect } from 'react';
import { usePetStore } from '../store/usePetStore';

const WEATHER_ICONS: Record<number, string> = {
  113: '☀️',  // Sunny
  116: '⛅',  // Partly Cloudy
  119: '☁️',  // Cloudy
  122: '☁️',  // Overcast
  143: '🌫️',  // Mist
  176: '🌦️',  // Patchy rain
  185: '🌧️',  // Patchy sleet
  200: '⛈️',  // Thundery outbreaks
  227: '🌨️',  // Blowing snow
  230: '❄️',  // Blizzard
  248: '🌫️',  // Fog
  260: '🌫️',  // Freezing fog
  263: '🌦️',  // Light drizzle
  266: '🌧️',  // Drizzle
  281: '🌨️',  // Freezing drizzle
  284: '🌨️',  // Heavy freezing drizzle
  293: '🌦️',  // Light rain
  296: '🌧️',  // Light rain
  299: '🌧️',  // Moderate rain
  302: '🌧️',  // Moderate rain
  305: '🌧️',  // Heavy rain
  308: '⛈️',  // Heavy rain
  311: '🌨️',  // Light sleet
  314: '🌨️',  // Moderate or heavy sleet
  317: '🌨️',  // Light sleet showers
  320: '🌨️',  // Moderate or heavy sleet showers
  323: '🌨️',  // Patchy light snow
  326: '🌨️',  // Light snow
  329: '❄️',  // Patchy moderate snow
  332: '❄️',  // Moderate snow
  335: '❄️',  // Patchy heavy snow
  338: '❄️',  // Heavy snow
  350: '🌨️',  // Ice pellets
  353: '🌦️',  // Light rain shower
  356: '🌧️',  // Moderate or heavy rain shower
  359: '⛈️',  // Torrential rain shower
  362: '🌨️',  // Light sleet showers
  365: '🌨️',  // Moderate or heavy sleet showers
  368: '🌨️',  // Light snow showers
  371: '❄️',  // Moderate or heavy snow showers
  374: '🌨️',  // Light showers of ice pellets
  377: '🌨️',  // Moderate or heavy showers of ice pellets
  386: '⛈️',  // Patchy light rain with thunder
  389: '⛈️',  // Moderate or heavy rain with thunder
  392: '⛈️',  // Patchy light snow with thunder
  395: '⛈️',  // Moderate or heavy snow with thunder
};

function getIcon(code: number): string {
  return WEATHER_ICONS[code] ?? '🌡️';
}

export function useWeather(city = '北京') {
  const setWeatherText = usePetStore((s) => s.setWeatherText);

  useEffect(() => {
    let cancelled = false;

    async function fetchWeather() {
      try {
        // wttr.in 支持中文城市名，format=j1 返回 JSON
        const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1&lang=zh`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('network error');
        const data = await res.json();

        const current = data?.current_condition?.[0];
        if (!current || cancelled) return;

        const temp = current.temp_C;
        const code = Number(current.weatherCode);
        const icon = getIcon(code);
        const desc = current.lang_zh?.[0]?.value ?? current.weatherDesc?.[0]?.value ?? '';

        setWeatherText(`${icon} ${city} ${temp}°C ${desc}`);
      } catch {
        // 网络失败：保持上次文本不变，不弹错误
        if (!cancelled) setWeatherText('🌡️ 天气获取失败');
      }
    }

    fetchWeather();
    const timer = setInterval(fetchWeather, 30 * 60 * 1000); // 每 30 分钟刷新

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [city, setWeatherText]);
}
