import { useEffect } from 'react'; // Needed for the update logic
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// --- NEW HELPER COMPONENT ---
// This handles moving the map when the "center" prop changes
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

// --- MAIN COMPONENT ---
// Now accepting 'center' as a prop
const Map = ({ equipmentList, center }) => {
  // Default to Hyderabad if no center is passed
  const displayCenter = center || [17.3850, 78.4867];

  const getWhatsAppLink = (phone, name, rate) => {
    if (!phone) return '#';
    let cleanNumber = phone.replace(/\D/g, ''); 
    if (cleanNumber.length === 10) {
      cleanNumber = '91' + cleanNumber;
    }
    const message = `Hello! I am interested in renting your ${name} (₹${rate}/hr). Is it available?`;
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <MapContainer center={displayCenter} zoom={10} style={{ height: "100%", width: "100%" }}>
      {/* This invisible component updates the view when 'center' changes */}
      <RecenterMap center={center} />

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {equipmentList.map((item) => (
        <Marker 
          key={item._id} 
          position={[
            item.location.coordinates[1], 
            item.location.coordinates[0]
          ]}
        >
          <Popup>
            <div style={{ minWidth: '200px' }}>
              <h3 style={{ margin: '0 0 5px 0' }}>{item.name}</h3>
              <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#555' }}>
                {item.description}
              </p>
              
              <div style={{ marginBottom: '10px' }}>
                <strong>Rate:</strong> ₹{item.hourlyRate}/hr <br/>
                <small>Phone: {item.ownerPhone}</small>
              </div>

              <a 
                href={getWhatsAppLink(item.ownerPhone, item.name, item.hourlyRate)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  backgroundColor: '#25D366', 
                  color: 'white',
                  textAlign: 'center',
                  padding: '8px',
                  borderRadius: '5px',
                  textDecoration: 'none',
                  fontWeight: 'bold'
                }}
              >
                Chat on WhatsApp 💬
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default Map;