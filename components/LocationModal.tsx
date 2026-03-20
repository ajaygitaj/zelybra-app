
import React, { useState } from 'react';
import { X, MapPin, Search, Navigation, Loader2 } from 'lucide-react';
import { CITY_CATEGORIES, TOP_CITIES } from '../constants';

interface LocationModalProps {
  onSelect: (city: string) => void;
  onClose: () => void;
  currentCity?: string;
}

const CITY_COORDS: Record<string, [number, number]> = {
  'Mumbai': [19.076, 72.877],
  'Delhi NCR': [28.613, 77.209],
  'Bangalore': [12.971, 77.594],
  'Hyderabad': [17.385, 78.486],
  'Chennai': [13.083, 80.270],
  'Kolkata': [22.572, 88.363],
  'Pune': [18.520, 73.856],
  'Ahmedabad': [23.022, 72.571],
  'Jaipur': [26.912, 75.788],
  'Goa': [15.299, 74.124],
};

function findNearestCity(lat: number, lng: number): string {
  let nearest = 'Mumbai', minDist = Infinity;
  for (const [city, [clat, clng]] of Object.entries(CITY_COORDS)) {
    const d = Math.hypot(lat - clat, lng - clng);
    if (d < minDist) { minDist = d; nearest = city; }
  }
  return nearest;
}

const popularCities = [...CITY_CATEGORIES.metros, 'Jaipur', 'Goa'];

const LocationModal: React.FC<LocationModalProps> = ({ onSelect, onClose, currentCity }) => {
  const [query, setQuery] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);

  const searchResults = query.trim()
    ? TOP_CITIES.filter(c => c.value.toLowerCase().includes(query.toLowerCase())).slice(0, 12)
    : [];

  const handleDetect = () => {
    if (!navigator.geolocation) {
      setDetectError('Geolocation is not supported by your browser.');
      return;
    }
    setDetecting(true);
    setDetectError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const city = findNearestCity(coords.latitude, coords.longitude);
        setDetecting(false);
        onSelect(city);
      },
      () => {
        setDetecting(false);
        setDetectError('Could not detect location. Please select a city manually.');
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin size={18} className="text-pink-500" />
              <h2 className="text-xl font-display font-bold text-stone-900">Where's your celebration?</h2>
            </div>
            <p className="text-sm text-stone-500">Find the best vendors in your city</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors flex-shrink-0 ml-4"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Detect my location */}
          <button
            onClick={handleDetect}
            disabled={detecting}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 bg-pink-600 hover:bg-pink-700 disabled:bg-pink-400 text-white rounded-xl font-semibold text-sm transition-all"
          >
            {detecting ? (
              <><Loader2 size={16} className="animate-spin" /> Detecting your location…</>
            ) : (
              <><Navigation size={16} /> Detect my location</>
            )}
          </button>

          {detectError && (
            <p className="text-xs text-red-500 text-center -mt-2">{detectError}</p>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-stone-200" />
            <span className="text-xs text-stone-400 font-medium">or search</span>
            <div className="flex-1 h-px bg-stone-200" />
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search for your city..."
              className="w-full pl-10 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
              autoFocus
            />
          </div>

          {/* Search results */}
          {searchResults.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {searchResults.map(city => (
                <button
                  key={city.value}
                  onClick={() => onSelect(city.value)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-xl border transition-all text-left ${
                    currentCity === city.value
                      ? 'border-pink-400 bg-pink-50 text-pink-700 ring-1 ring-pink-300'
                      : 'border-stone-200 text-stone-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700'
                  }`}
                >
                  {city.value}
                </button>
              ))}
            </div>
          ) : (
            !query && (
              <>
                {/* Popular cities grid */}
                <div>
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Popular Cities</p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {popularCities.map(city => (
                      <button
                        key={city}
                        onClick={() => onSelect(city)}
                        className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border text-center transition-all ${
                          currentCity === city
                            ? 'border-pink-400 bg-pink-50 text-pink-700 ring-1 ring-pink-300'
                            : 'border-stone-200 text-stone-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700'
                        }`}
                      >
                        <MapPin size={16} className={currentCity === city ? 'text-pink-500' : 'text-stone-400'} />
                        <span className="text-xs font-medium leading-tight">{city}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )
          )}

          {query && searchResults.length === 0 && (
            <p className="text-sm text-stone-500 text-center py-4">No cities found for "{query}"</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
