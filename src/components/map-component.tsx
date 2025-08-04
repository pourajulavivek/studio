
'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, memo } from 'react';

// leaflet-default-icon-path is not configured properly, so we have to set the icon path manually
// see: https://github.com/PaulLeCam/react-leaflet/issues/453
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

type MapProps = {
    farmers: {
        id: string;
        name: string;
        coords: [number, number];
    }[];
};

const MapComponent = ({ farmers }: MapProps) => {
    useEffect(() => {
        // This effect runs only once on mount to configure the default icon
        // It's safe to run this multiple times, but we only need it once.
        const LDefaultIcon = L.Icon.Default.prototype as any;
        if (LDefaultIcon._getIconUrl) {
            delete LDefaultIcon._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: iconRetinaUrl.src,
                iconUrl: iconUrl.src,
                shadowUrl: shadowUrl.src,
            });
        }
    }, []);

    const defaultPosition: [number, number] = [20.5937, 78.9629]; // Centered on India

    return (
        <MapContainer center={defaultPosition} zoom={5} scrollWheelZoom={false} style={{ height: '100%', width: '100%', borderRadius: 'inherit' }}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {farmers.map(farmer => (
                 <Marker key={farmer.id} position={farmer.coords}>
                    <Popup>
                        {farmer.name}
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

// Wrap component in React.memo to prevent re-renders when parent state changes.
// This is the key to preventing the "Map container is already initialized" error.
export default memo(MapComponent);
