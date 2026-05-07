'use client';

import { useEffect, useState } from 'react';
import { MapPin, Search, Loader2 } from 'lucide-react';

interface LocationPickerProps {
  lat?: number | null;
  lng?: number | null;
  onChange: (lat: number, lng: number) => void;
  className?: string;
  defaultCenter?: [number, number];
}

export function LocationPicker({ lat, lng, onChange, className = 'h-[300px] w-full', defaultCenter = [-1.9441, 30.0619] }: LocationPickerProps) {
  const [mapReady, setMapReady] = useState(false);
  const [modules, setModules] = useState<{ L: any; RL: any } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    Promise.all([
      import('leaflet'),
      import('react-leaflet'),
      import('leaflet/dist/leaflet.css'),
    ]).then(([L, RL]) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
      setModules({ L, RL });
      setMapReady(true);
    });
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);

    try {
      // 1. Check for Google Maps URL or raw coordinates
      const googleMapsMatch = searchQuery.match(/q=(-?\d+\.\d+),(-?\d+\.\d+)/) || 
                             searchQuery.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      const rawCoordsMatch = searchQuery.match(/^(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)$/);

      if (googleMapsMatch) {
        const lat = parseFloat(googleMapsMatch[1]);
        const lng = parseFloat(googleMapsMatch[2]);
        onChange(lat, lng);
        setIsSearching(false);
        return;
      }

      if (rawCoordsMatch) {
        const lat = parseFloat(rawCoordsMatch[1]);
        const lng = parseFloat(rawCoordsMatch[2]);
        onChange(lat, lng);
        setIsSearching(false);
        return;
      }

      // 2. Fallback to Nominatim API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=rw&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        onChange(parseFloat(data[0].lat), parseFloat(data[0].lon));
      } else {
        alert("Location not found. Please try a different name or paste exact coordinates.");
      }
    } catch (error) {
      console.error("Search error:", error);
      alert("An error occurred while searching. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  if (!mapReady || !modules) {
    return (
      <div className={`flex items-center justify-center bg-gray-50 rounded-md border ${className}`}>
        <div className="flex flex-col items-center gap-2 text-gray-400">
          <MapPin className="w-5 h-5 animate-bounce" />
          <span className="text-sm">Loading map...</span>
        </div>
      </div>
    );
  }

  const { RL } = modules;
  const { MapContainer, TileLayer, Marker, useMapEvents, useMap } = RL;

  const currentPos: [number, number] | null = lat && lng ? [lat, lng] : null;

  function LocationMarker() {
    useMapEvents({
      click(e: any) {
        onChange(e.latlng.lat, e.latlng.lng);
      },
    });

    const map = useMap();
    useEffect(() => {
      if (currentPos) {
        map.setView(currentPos, map.getZoom());
      }
    }, [map]);

    return currentPos === null ? null : <Marker position={currentPos} />;
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search name or paste Google Maps/WhatsApp location link..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--med-primary)] focus:border-transparent transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={isSearching}
          className="px-4 py-2 bg-[var(--med-primary)] text-white text-sm font-medium rounded-lg hover:bg-[var(--med-primary)]/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-sm"
        >
          {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Map */}
      <div className={className}>
        <MapContainer center={currentPos || defaultCenter} zoom={13} className="h-full w-full rounded-md z-0 border">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker />
        </MapContainer>
        <div className="mt-2 text-xs text-gray-500 flex justify-between items-center">
          <span>Click on the map to set the exact coordinates manually.</span>
          {lat && lng && (
            <span className="font-mono text-[var(--med-primary)] bg-[var(--med-primary)]/5 px-2 py-0.5 rounded">
              {lat.toFixed(6)}, {lng.toFixed(6)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
