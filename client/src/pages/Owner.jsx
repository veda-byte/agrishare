import { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { OpenStreetMapProvider } from 'leaflet-geosearch';
import Navbar from '../components/Navbar';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  LayersIcon,
  LocateIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  SpinnerIcon,
  TractorIcon,
  TrashIcon,
  UploadIcon,
  XIcon
} from '../components/Icons';

const EQUIPMENT_TYPES = ['Tractor', 'Harvester', 'Rotavator'];

const INITIAL_FORM = {
  name: '',
  type: 'Tractor',
  hourlyRate: '',
  ownerPhone: '',
  description: '',
  address: '',
  latitude: '',
  longitude: ''
};

const Owner = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('add');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text: string }
  const [locLoading, setLocLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [myPhone, setMyPhone] = useState('');
  const [myListings, setMyListings] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status) setStatus(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setImageFile(file);
  };

  const clearImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setImageFile(null);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatus({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }
    setLocLoading(true);
    setStatus(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setFormData((prev) => ({
          ...prev,
          latitude: p.coords.latitude,
          longitude: p.coords.longitude,
          address: prev.address || 'GPS Location Detected'
        }));
        setLocLoading(false);
      },
      () => {
        setStatus({ type: 'error', text: 'Could not detect GPS location. Try searching your village or city.' });
        setLocLoading(false);
      }
    );
  };

  const handleAddressSearch = async () => {
    if (!formData.address.trim()) return;
    setLocLoading(true);
    try {
      const provider = new OpenStreetMapProvider();
      const results = await provider.search({ query: formData.address });
      if (results && results.length > 0) {
        setFormData((prev) => ({
          ...prev,
          latitude: results[0].y,
          longitude: results[0].x
        }));
        setStatus(null);
      }
    } catch (err) {
      console.error(err);
    }
    setLocLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.latitude || !formData.longitude) {
      setStatus({ type: 'error', text: t('location_required') });
      return;
    }
    setSubmitting(true);
    setStatus(null);
    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    if (imageFile) data.append('image', imageFile);

    try {
      await axios.post('http://localhost:5000/api/equipment', data);
      setStatus({ type: 'success', text: t('listed_success') });
      setFormData(INITIAL_FORM);
      setImageFile(null);
    } catch (err) {
      console.error(err);
      setStatus({
        type: 'error',
        text: typeof err.response?.data === 'string' && err.response.data.trim()
          ? err.response.data
          : t('listed_error')
      });
    }
    setSubmitting(false);
  };

  const fetchMyListings = async (e) => {
    if (e) e.preventDefault();
    if (!myPhone.trim()) return;
    setSearchLoading(true);
    setHasSearched(true);
    try {
      const res = await axios.get('http://localhost:5000/api/equipment');
      const cleaned = myPhone.trim();
      const myItems = (Array.isArray(res.data) ? res.data : []).filter(
        (item) => item.ownerPhone === cleaned
      );
      setMyListings(myItems);
    } catch (err) {
      console.error(err);
    }
    setSearchLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('delete_confirm'))) return;
    try {
      await axios.delete(`http://localhost:5000/api/equipment/${id}`);
      setMyListings((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete listing.');
    }
  };

  const hasCoordinates = Boolean(formData.latitude && formData.longitude);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Page Header + Segmented Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">
              {t('owner_dashboard')}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-stone-500">
              {t('owner_subtitle')}
            </p>
          </div>

          <div className="inline-flex bg-stone-200/70 p-1 rounded-2xl border border-stone-200/90 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'add'
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <PlusIcon className="w-4 h-4" />
              {t('add_equipment')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'manage'
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayersIcon className="w-4 h-4" />
              {t('manage_listings')}
            </button>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 sm:p-8 lg:p-10">
          {activeTab === 'add' ? (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              {/* Left Column: Details */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                    <TractorIcon className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg font-bold text-stone-900">{t('details')}</h2>
                </div>

                {/* Equipment Name */}
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                    {t('name')}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t('name_placeholder')}
                    className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                    required
                  />
                </div>

                {/* Equipment Type Chips */}
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-2">
                    {t('type')}
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {EQUIPMENT_TYPES.map((type) => {
                      const isSelected = formData.type === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, type }))}
                          className={`py-2.5 px-3 rounded-xl text-sm font-semibold border transition-all ${
                            isSelected
                              ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs'
                              : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rate + Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                      {t('rate')}
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-stone-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        name="hourlyRate"
                        min="0"
                        value={formData.hourlyRate}
                        onChange={handleChange}
                        placeholder="500"
                        className="w-full pl-8 pr-12 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-stone-400">
                        {t('per_hr')}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                      {t('phone')}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">
                        +91
                      </span>
                      <input
                        type="text"
                        name="ownerPhone"
                        value={formData.ownerPhone}
                        onChange={handleChange}
                        placeholder={t('phone_placeholder')}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                    {t('description')}
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder={t('description_placeholder')}
                    className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition resize-none"
                  />
                </div>
              </div>

              {/* Right Column: Location & Photo */}
              <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
                <div className="space-y-6">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                      <MapPinIcon className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-bold text-stone-900">{t('location_media')}</h2>
                  </div>

                  {/* Location Box */}
                  <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-4 space-y-3">
                    <label className="block text-sm font-semibold text-stone-700">
                      {t('location')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        onBlur={handleAddressSearch}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddressSearch();
                          }
                        }}
                        placeholder={t('search_placeholder')}
                        className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                      />
                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locLoading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs transition shrink-0 disabled:opacity-60"
                      >
                        {locLoading ? (
                          <SpinnerIcon className="w-4 h-4" />
                        ) : (
                          <LocateIcon className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">{t('gps')}</span>
                      </button>
                    </div>

                    {hasCoordinates && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold">
                        <CheckCircleIcon className="w-3.5 h-3.5" />
                        <span>
                          {t('gps_set')} ({Number(formData.latitude).toFixed(3)},{' '}
                          {Number(formData.longitude).toFixed(3)})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Photo Upload Dropzone */}
                  <div>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                      id="fileUpload"
                    />
                    <label
                      htmlFor="fileUpload"
                      className={`group relative flex flex-col items-center justify-center rounded-2xl transition-all cursor-pointer overflow-hidden ${
                        imagePreview
                          ? 'h-52 border border-stone-200 bg-stone-100 shadow-xs'
                          : 'h-48 border-2 border-dashed border-stone-300 bg-stone-50/70 hover:bg-emerald-50/40 hover:border-emerald-400'
                      }`}
                    >
                      {imagePreview ? (
                        <>
                          <img
                            src={imagePreview}
                            alt="Selected equipment preview"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-stone-900 text-xs font-semibold shadow-sm border border-stone-200/80 group-hover:bg-emerald-900 group-hover:text-white group-hover:border-emerald-900 transition">
                            {t('change_photo')}
                          </span>
                          <button
                            type="button"
                            onClick={clearImage}
                            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-stone-900/75 hover:bg-stone-900 text-white flex items-center justify-center transition shadow-sm"
                            aria-label="Remove photo"
                          >
                            <XIcon className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="text-center px-6 py-4">
                          <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-stone-200 text-emerald-700 flex items-center justify-center mb-3 shadow-xs">
                            <UploadIcon className="w-5 h-5" />
                          </div>
                          <p className="text-sm font-semibold text-stone-800">
                            {t('upload_photo')}
                          </p>
                          <p className="text-xs text-stone-400 mt-1">{t('upload_hint')}</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Submit + Status Banner */}
                <div className="space-y-3 pt-2">
                  {status && (
                    <div
                      className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm font-medium ${
                        status.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      {status.type === 'success' ? (
                        <CheckCircleIcon className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      ) : (
                        <AlertCircleIcon className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      )}
                      <span>{status.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-base py-3.5 px-6 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.99] disabled:opacity-70"
                  >
                    {submitting && <SpinnerIcon className="w-4 h-4" />}
                    <span>{t('submit_list')}</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* Manage Listings Tab */
            <div className="max-w-3xl mx-auto">
              <form onSubmit={fetchMyListings} className="flex flex-col sm:flex-row gap-3 mb-8">
                <div className="relative flex-1">
                  <SearchIcon className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder={t('search_phone')}
                    value={myPhone}
                    onChange={(e) => setMyPhone(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-stone-50 border border-stone-200 text-sm sm:text-base text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="inline-flex items-center justify-center gap-2 bg-emerald-900 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm sm:text-base shadow-xs transition shrink-0 disabled:opacity-60"
                >
                  {searchLoading && <SpinnerIcon className="w-4 h-4" />}
                  {t('search_btn')}
                </button>
              </form>

              {!hasSearched ? (
                <div className="text-center py-12 px-4 rounded-2xl bg-stone-50 border border-dashed border-stone-200">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-stone-200 text-stone-400 flex items-center justify-center mb-3">
                    <LayersIcon className="w-5 h-5" />
                  </div>
                  <p className="text-sm text-stone-500 max-w-sm mx-auto">{t('manage_prompt')}</p>
                </div>
              ) : searchLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-24 rounded-2xl bg-stone-100 animate-pulse" />
                  ))}
                </div>
              ) : myListings.length > 0 ? (
                <div className="space-y-3.5">
                  {myListings.map((item) => (
                    <div
                      key={item._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-50/70 border border-stone-200/90 hover:bg-white hover:shadow-sm transition"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                          {item.image ? (
                            <img
                              src={`http://localhost:5000/uploads/${item.image}`}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <TractorIcon className="w-7 h-7" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-stone-900 text-base truncate">
                            {item.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-500">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold">
                              {item.type}
                            </span>
                            <span className="font-bold text-stone-800">
                              ₹{item.hourlyRate}
                              {t('per_hr')}
                            </span>
                            {item.address && (
                              <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                                <MapPinIcon className="w-3 h-3 shrink-0" />
                                {item.address}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600 text-sm font-semibold transition shrink-0"
                      >
                        <TrashIcon className="w-4 h-4" />
                        {t('delete')}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 px-4 rounded-2xl bg-stone-50 border border-stone-200/80">
                  <p className="text-sm font-medium text-stone-600">{t('no_listings_found')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Owner;
