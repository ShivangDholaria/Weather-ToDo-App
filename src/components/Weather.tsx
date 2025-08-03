import React, { useState } from 'react';
import type { WeatherData } from '../types';

const Weather = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [showPermissionRequest, setShowPermissionRequest] = useState(true);
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [cityInput, setCityInput] = useState('');

  const API_KEY: string | undefined = import.meta.env.VITE_OPENWEATHER_API_KEY;

  // Request location permission and fetch weather data
  const requestLocationPermission = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      return;
    }

    setLoading(true);
    setError(null);

    // Request user's location
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await fetchWeatherData(latitude, longitude);
        setHasPermission(true);
        setShowPermissionRequest(false);
      },
      (error) => {
        setLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setError('Location access denied. Weather information is not available.');
            break;
          case error.POSITION_UNAVAILABLE:
            setError('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            setError('Location request timed out.');
            break;
          default:
            setError('An unknown error occurred while retrieving location.');
            break;
        }
      }
    );
  };

  // Fetch weather data by coordinates
  const fetchWeatherData = async (lat: number, lon: number) => {
    if (!API_KEY) {
      setError('OpenWeatherMap API key is not configured. Please add your API key to the Weather component.');
      setLoading(false);
      return;
    }

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
      console.log('Fetching weather data from:', url.replace(API_KEY, 'API_KEY_HIDDEN'));
      
      const response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Weather API Error:', response.status, errorData);
        
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
        } else if (response.status === 404) {
          throw new Error('Location not found.');
        } else {
          throw new Error(`Weather API error (${response.status}): ${response.statusText}`);
        }
      }

      const data = await response.json();
      console.log('Weather data received:', data);
      
      setWeather({
        city: data.name || 'Current Location',
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch weather data. Please try again later.';
      console.error('Fetch weather error:', err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch weather data by city name
  const fetchWeatherByCity = async (cityName: string) => {
    if (!API_KEY) {
      setError('OpenWeatherMap API key is not configured. Please add your API key to the Weather component.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`;
      console.log('Fetching weather data for city:', cityName);
      
      const response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Weather API Error:', response.status, errorData);
        
        if (response.status === 401) {
          throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
        } else if (response.status === 404) {
          throw new Error('City not found. Please check the spelling and try again.');
        } else {
          throw new Error(`Weather API error (${response.status}): ${response.statusText}`);
        }
      }

      const data = await response.json();
      console.log('Weather data received for city:', data);
      
      setWeather({
        city: data.name,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
      });
      setShowCitySearch(false);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch weather data. Please try again later.';
      console.error('Fetch weather by city error:', err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) {
      fetchWeatherByCity(cityInput.trim());
    }
  };

  // Early return for hidden state
  if (!hasPermission && !weather && !showPermissionRequest && !showCitySearch) {
    return null;
  }

  // Content and styling based on state
  const renderContent = () => {
    if (loading) {
      return {
        bgClass: "bg-gradient-to-r from-gray-50 to-blue-50 border-gray-200",
        content: (
          <div className="animate-pulse">
            <div className="flex items-center mb-4">
              <div className="h-6 w-6 bg-gray-300 rounded-full mr-3"></div>
              <div className="h-4 bg-gray-300 rounded w-32"></div>
            </div>
            <div className="space-y-3">
              <div className="h-8 bg-gray-300 rounded w-24"></div>
              <div className="h-4 bg-gray-300 rounded w-40"></div>
            </div>
          </div>
        )
      };
    }
    
    if (error) {
      return {
        bgClass: "bg-gradient-to-r from-red-50 to-orange-50 border-red-200",
        content: (
          <>
            <div className="flex items-center mb-3">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="ml-3 text-lg font-semibold text-red-900">Weather Unavailable</h3>
            </div>
            <p className="text-red-700 text-sm leading-relaxed">{error}</p>
            {error.includes('API key') && (
              <div className="mt-4 p-3 bg-white rounded-lg border border-red-200">
                <p className="text-sm text-red-600">
                  💡 <strong>Setup Required:</strong> Get your free API key from{' '}
                  <a
                    href="https://openweathermap.org/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-red-800 transition-colors"
                  >
                    OpenWeatherMap
                  </a>
                </p>
              </div>
            )}
          </>
        )
      };
    }
    
    if (showCitySearch) {
      return {
        bgClass: "bg-gradient-to-r from-green-50 to-blue-50 border-green-200",
        content: (
          <>
            <div className="flex items-center mb-3">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="ml-3 text-lg font-semibold text-green-900">Search Weather by City</h3>
            </div>
            <p className="text-green-700 mb-4 text-sm leading-relaxed">
              Enter a city name to get current weather conditions for that location.
            </p>
            <form onSubmit={handleCitySearch} className="space-y-3">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="Enter city name (e.g., London, New York, Tokyo)"
                  className="flex-1 px-5 py-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white text-base"
                />
                <button
                  type="submit"
                  disabled={!cityInput.trim() || loading}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-medium shadow-md text-base"
                >
                  {loading ? '🔄' : '🔍'} Search
                </button>
              </div>
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}
            </form>
            <div className="flex justify-between mt-6">
              <button
                onClick={() => {
                  setShowCitySearch(false);
                  setShowPermissionRequest(true);
                  setCityInput('');
                  setError(null);
                }}
                className="px-4 py-2 text-base text-blue-600 hover:text-blue-800 underline transition-colors font-medium"
              >
                ← Back to location options
              </button>
              <button
                onClick={() => {
                  setShowCitySearch(false);
                  setShowPermissionRequest(false);
                }}
                className="px-4 py-2 text-base text-gray-500 hover:text-gray-700 transition-colors font-medium"
              >
                Skip weather
              </button>
            </div>
          </>
        )
      };
    }
    
    if (showPermissionRequest && !hasPermission) {
      return {
        bgClass: "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200",
        content: (
          <>
            <div className="flex items-center mb-3">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.002 4.002 0 003 15z" />
                </svg>
              </div>
              <h3 className="ml-3 text-lg font-semibold text-blue-900">Weather Information</h3>
            </div>
            <p className="text-blue-700 mb-4 text-sm leading-relaxed">
              Get current weather conditions to help plan your day alongside your tasks.
            </p>
            <div className="flex flex-col gap-4">
              <button
                onClick={requestLocationPermission}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md font-medium text-base"
              >
                🌤️ Use My Location
              </button>
              <button
                onClick={() => {
                  setShowCitySearch(true);
                  setShowPermissionRequest(false);
                }}
                className="px-6 py-3 bg-white text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors font-medium text-base"
              >
                🏙️ Search by City
              </button>
              <button
                onClick={() => setShowPermissionRequest(false)}
                className="px-6 py-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-medium text-base"
              >
                Skip Weather
              </button>
            </div>
          </>
        )
      };
    }
    
    // Weather display state
    return {
      bgClass: "bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700",
      textClass: "text-white",
      shadowClass: "shadow-lg",
      content: (
        <>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <svg className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.002 4.002 0 003 15z" />
              </svg>
              <h3 className="text-lg font-semibold">Current Weather</h3>
            </div>
            <button
              onClick={() => {
                setShowCitySearch(true);
                setShowPermissionRequest(false);
                setCityInput('');
                setError(null);
              }}
              className="px-4 py-2 text-sm bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-all duration-200 transform hover:scale-105 font-medium"
              title="Change location"
            >
              🔄 Change
            </button>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="text-right">
              <p className="text-lg font-medium">{weather?.city}</p>
              <p className="text-xs text-blue-100 opacity-75">📍 Current Location</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline">
              <span className="text-4xl font-bold">{weather?.temperature}</span>
              <span className="text-xl ml-1 text-blue-100">°C</span>
            </div>
            <div className="text-right">
              <p className="text-blue-100 capitalize font-medium text-lg">
                {weather?.description}
              </p>
              <p className="text-xs text-blue-200 opacity-75 mt-1">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </p>
            </div>
          </div>
        </>
      )
    };
  };

  const { bgClass, textClass = "", shadowClass = "shadow-sm", content } = renderContent();

  return (
    <div className={`${bgClass} border rounded-xl p-6 ${shadowClass} ${textClass}`}>
      {content}
    </div>
  );
};

export default Weather;
