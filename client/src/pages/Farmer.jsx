import { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import Navbar from '../components/Navbar';
import {
  ExternalLinkIcon,
  ListIcon,
  MapIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  TractorIcon,
  WhatsAppIcon,
  XIcon
} from '../components/Icons';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

const EQUIPMENT_TYPES = ['All', 'Tractor', 'Harvester', 'Rotavator'];

const Farmer = () => {
  const { t } = useTranslation();
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', type: 'All', maxRate: '' });
  const [mobileView, setMobileView] = useState('list');

  const defaultCenter = [20.5937, 78.9629];

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.type !== 'All') params.append('type', filters.type);
      if (filters.maxRate) params.append('maxRate', filters.maxRate);
      if (filters.search) params.append('search', filters.search);

      const res = await axios.get(`http://localhost:5000/api/equipment?${params.toString()}`);
      setEquipmentList(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEquipment();
  }, [filters]);

  const hasActiveFilters = Boolean(filters.search || filters.type !== 'All' || filters.maxRate);

  const clearFilters = () => setFilters({ search: '', type: 'All', maxRate: '' });

  const getWhatsAppLink = (phone, name, rate) => {
    const cleanPhone = phone?.replace(/\D/g, '').slice(-10) || '';
    const message = `Hi, is ${name} (₹${rate}/hr) available for rent?`;
    return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const getMapsLink = (loc) =>
    loc?.coordinates
      ? `https://www.google.com/maps/dir/?api=1&destination=${loc.coordinates[1]},${loc.coordinates[0]}`
      : '#';

  const mappedItems = equipmentList.filter(
    (item) => item.location && Array.isArray(item.location.coordinates) && item.location.coordinates.length === 2
  );

  return (
    <div className="h-screen flex flex-col bg-[#FAF9F6] text-stone-900 overflow-hidden">
      <Navbar compact />

      {/* Mobile List / Map Toggle */}
      <div className="md:hidden bg-white border-b border-stone-200 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs font-semibold text-stone-500">
          <span className="text-stone-900 font-bold">{equipmentList.length}</span> {t('items_found')}
        </span>
        <div className="inline-flex bg-stone-100 p-0.5 rounded-full border border-stone-200">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
              mobileView === 'list' ? 'bg-white text-emerald-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            <ListIcon className="w-3.5 h-3.5" />
            {t('list_view')}
          </button>
          <button
            type="button"
            onClick={() => setMobileView('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
              mobileView === 'map' ? 'bg-white text-emerald-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            {t('map_view')}
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: Filter Bar + Scrollable List */}
        <section
          className={`${
            mobileView === 'map' ? 'hidden md:flex' : 'flex'
          } w-full md:w-[58%] lg:w-[56%] flex-col bg-[#FAF9F6] min-w-0`}
        >
          {/* Sticky Filter Header */}
          <div className="bg-white border-b border-stone-200/90 px-4 sm:px-6 py-4 space-y-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search input */}
              <div className="relative flex-1 min-w-[200px]">
                <SearchIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={t('search_placeholder')}
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                />
                {filters.search && (
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, search: '' })}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition"
                    aria-label="Clear search"
                  >
                    <XIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Max Rate input */}
              <div className="relative w-32 sm:w-36 shrink-0">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  placeholder={t('max_rate')}
                  value={filters.maxRate}
                  onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
                  className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                />
              </div>
            </div>

            {/* Category pills + result summary */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {EQUIPMENT_TYPES.map((type) => {
                  const isActive = filters.type === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFilters({ ...filters, type })}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap border ${
                        isActive
                          ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-emerald-300 hover:text-emerald-900'
                      }`}
                    >
                      {type === 'All' ? t('all_types') : type}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="hidden sm:inline text-stone-500 font-medium">
                  <strong className="text-stone-900">{equipmentList.length}</strong> {t('items_found')}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2"
                  >
                    {t('clear_filters')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Scrollable Equipment Feed */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 custom-scrollbar">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                {t('available_nearby')}
              </p>
            </div>

            {loading ? (
              <div className="space-y-4 pb-16">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-stone-200/80 p-3 flex flex-col sm:flex-row gap-4 animate-pulse"
                  >
                    <div className="w-full sm:w-44 h-40 sm:h-36 rounded-xl bg-stone-200/80 shrink-0" />
                    <div className="flex-1 py-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2.5">
                        <div className="h-5 w-2/3 bg-stone-200/80 rounded-lg" />
                        <div className="h-3.5 w-1/2 bg-stone-100 rounded-lg" />
                        <div className="h-6 w-24 bg-stone-200/80 rounded-lg" />
                      </div>
                      <div className="h-10 w-full bg-stone-100 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : equipmentList.length > 0 ? (
              <div className="space-y-4 pb-16">
                {equipmentList.map((item) => (
                  <article
                    key={item._id}
                    className="group bg-white rounded-2xl border border-stone-200/90 p-3 sm:p-3.5 shadow-xs hover:shadow-lg hover:border-emerald-200 transition-all duration-300 flex flex-col sm:flex-row gap-4"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-full sm:w-48 lg:w-52 h-44 sm:h-40 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                      {item.image ? (
                        <img
                          src={`http://localhost:5000/uploads/${item.image}`}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-stone-100 text-emerald-700/70 gap-1.5">
                          <TractorIcon className="w-9 h-9" />
                          <span className="text-[11px] font-semibold text-stone-500">
                            {t('no_image')}
                          </span>
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-emerald-900 text-[11px] font-bold shadow-xs border border-stone-200/60">
                        {item.type}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3
                            className="text-lg font-bold text-stone-900 leading-snug truncate"
                            title={item.name}
                          >
                            {item.name}
                          </h3>
                          <div className="text-right shrink-0">
                            <span className="text-lg font-extrabold text-emerald-900">
                              ₹{item.hourlyRate}
                            </span>
                            <span className="text-xs font-medium text-stone-500">
                              {t('per_hr')}
                            </span>
                          </div>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <a
                            href={getMapsLink(item.location)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-stone-600 hover:text-emerald-800 font-medium transition max-w-full"
                          >
                            <MapPinIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span className="truncate max-w-[200px] sm:max-w-[240px]">
                              {item.address}
                            </span>
                          </a>

                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                            <ShieldCheckIcon className="w-3 h-3" />
                            {t('verified_owner')}
                          </span>
                        </div>

                        {item.description && (
                          <p className="mt-2 text-xs text-stone-500 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="mt-4 flex items-center gap-2.5">
                        <a
                          href={getWhatsAppLink(item.ownerPhone, item.name, item.hourlyRate)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-xs transition active:scale-[0.98]"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                          <span>{t('whatsapp_owner')}</span>
                        </a>
                        <a
                          href={getMapsLink(item.location)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 bg-stone-100 hover:bg-stone-200/80 text-stone-800 font-semibold py-2.5 px-3.5 rounded-xl text-sm transition shrink-0"
                        >
                          <span>{t('get_directions')}</span>
                          <ExternalLinkIcon className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="my-12 max-w-sm mx-auto text-center bg-white rounded-3xl border border-stone-200/80 p-8 shadow-xs">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                  <SearchIcon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-stone-900 mb-1.5">{t('no_results')}</h3>
                <p className="text-sm text-stone-500 mb-5">{t('no_results_hint')}</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 transition"
                  >
                    {t('clear_filters')}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: Interactive Map */}
        <aside
          className={`${
            mobileView === 'list' ? 'hidden md:block' : 'block'
          } w-full md:w-[42%] lg:w-[44%] relative bg-stone-200 border-l border-stone-200/90`}
        >
          <MapContainer center={defaultCenter} zoom={5} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap"
            />
            {mappedItems.map((item) => (
              <Marker
                key={item._id}
                position={[item.location.coordinates[1], item.location.coordinates[0]]}
              >
                <Popup>
                  <div className="w-44 space-y-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                      {item.type}
                    </span>
                    <h3 className="font-bold text-stone-900 text-sm leading-tight">
                      {item.name}
                    </h3>
                    <p className="font-extrabold text-emerald-800 text-sm">
                      ₹{item.hourlyRate}
                      <span className="text-stone-400 font-normal text-xs">{t('per_hr')}</span>
                    </p>
                    <a
                      href={getMapsLink(item.location)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 text-xs font-semibold pt-1"
                    >
                      {t('get_directions')}
                      <ExternalLinkIcon className="w-3 h-3" />
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Floating Map Status Pill */}
          <div className="absolute bottom-5 left-5 z-[1000] bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-stone-200/90 flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <p className="text-xs font-bold text-stone-900 leading-tight">{t('live_map')}</p>
              <p className="text-[11px] text-stone-500">
                {mappedItems.length} {t('showing_loc')}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Farmer;
