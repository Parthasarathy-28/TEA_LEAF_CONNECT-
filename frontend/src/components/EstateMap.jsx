import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Phone, Award, PackageCheck } from 'lucide-react';

// Custom Map Marker Icon fix for Leaflet in React
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const EstateMap = ({ teaLots = [], onSelectLot }) => {
  // Center map on Assam / East India by default
  const defaultCenter = [26.8, 92.5];
  const defaultZoom = 6;

  return (
    <div className="w-full h-[450px] rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 relative">
      <MapContainer center={defaultCenter} zoom={defaultZoom} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {teaLots.map((lot) => {
          const lat = lot.gps_lat || (lot.district === 'Darjeeling' ? 26.88 : 27.47);
          const lng = lot.gps_lng || (lot.district === 'Darjeeling' ? 88.27 : 94.91);

          return (
            <Marker key={lot.id} position={[lat, lng]} icon={customIcon}>
              <Popup className="custom-popup">
                <div className="p-1 space-y-2 min-w-[200px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-tea-100 text-tea-800">
                      {lot.district}
                    </span>
                    {lot.organic === 1 && (
                      <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5">
                        <Award className="w-3 h-3" /> Organic
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 leading-tight">{lot.estate_name}</h4>
                  <p className="text-xs text-slate-600">Farmer: {lot.farmer_name}</p>
                  
                  <div className="bg-slate-50 p-2 rounded-lg text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Grade:</span>
                      <span className="font-semibold text-slate-800">{lot.grade}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Quantity:</span>
                      <span className="font-semibold text-slate-800">{lot.quantity_kg} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Price:</span>
                      <span className="font-bold text-tea-700">₹{lot.price_per_kg}/kg</span>
                    </div>
                  </div>

                  {onSelectLot && (
                    <button
                      onClick={() => onSelectLot(lot)}
                      className="w-full mt-2 py-1.5 bg-tea-600 hover:bg-tea-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                    >
                      View Full Listing Specs
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
