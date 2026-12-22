import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import {
  ArrowRightIcon,
  GlobeIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TractorIcon,
  WheatIcon
} from '../components/Icons';

const Home = () => {
  const { t } = useTranslation();

  const highlights = [
    {
      icon: ShieldCheckIcon,
      title: t('trust_direct_title'),
      desc: t('trust_direct_desc')
    },
    {
      icon: MapPinIcon,
      title: t('trust_map_title'),
      desc: t('trust_map_desc')
    },
    {
      icon: GlobeIcon,
      title: t('trust_lang_title'),
      desc: t('trust_lang_desc')
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
      <Navbar />

      {/* Hero Section */}
      <main className="relative flex-1 overflow-hidden">
        {/* Soft ambient gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-hero-grid opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-amber-200/35 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs sm:text-sm font-semibold shadow-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t('hero_badge')}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-900 leading-[1.08]">
                {t('hero_title')}
              </h1>

              <p className="text-lg sm:text-xl text-stone-600 leading-relaxed max-w-xl">
                {t('hero_subtitle')}
              </p>

              {/* Quick actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/farmer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-900 text-white font-semibold text-sm sm:text-base shadow-sm hover:bg-emerald-800 hover:shadow-md transition-all active:scale-[0.98]"
                >
                  {t('find_equipment')}
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
                <Link
                  to="/owner"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-stone-800 font-semibold text-sm sm:text-base border border-stone-200 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all active:scale-[0.98]"
                >
                  {t('list_now')}
                </Link>
              </div>
            </div>

            {/* Right Role Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Owner Card */}
              <Link
                to="/owner"
                className="group relative bg-white rounded-3xl p-7 border border-stone-200/90 shadow-sm hover:shadow-xl hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[280px]"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-800 flex items-center justify-center mb-6 group-hover:scale-105 group-hover:bg-emerald-900 group-hover:text-white transition-all duration-300">
                    <TractorIcon className="w-7 h-7" />
                  </div>
                  <h2 className="text-2xl font-bold text-stone-900 tracking-tight mb-2.5">
                    {t('i_have_equipment')}
                  </h2>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {t('owner_card_desc')}
                  </p>
                </div>

                <div className="mt-8 inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-emerald-900 text-white text-sm font-semibold group-hover:bg-emerald-800 transition">
                  <span>{t('list_now')}</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              {/* Farmer Card */}
              <Link
                to="/farmer"
                className="group relative bg-white rounded-3xl p-7 border border-stone-200/90 shadow-sm hover:shadow-xl hover:border-amber-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[280px]"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center mb-6 group-hover:scale-105 group-hover:bg-amber-500 group-hover:text-white transition-all duration-300">
                    <WheatIcon className="w-7 h-7" />
                  </div>
                  <h2 className="text-2xl font-bold text-stone-900 tracking-tight mb-2.5">
                    {t('i_need_rent')}
                  </h2>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {t('farmer_card_desc')}
                  </p>
                </div>

                <div className="mt-8 inline-flex items-center justify-between w-full px-4 py-3 rounded-xl bg-amber-500 text-stone-950 text-sm font-semibold group-hover:bg-amber-400 transition">
                  <span>{t('find_equipment')}</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </div>
          </div>

          {/* Trust / Feature Strip */}
          <div className="mt-16 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-5">
            {highlights.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white/80 backdrop-blur-sm border border-stone-200/80 rounded-2xl p-6 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-sm mb-1">{title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-stone-500">
          <p className="font-medium text-stone-600">
            {t('app_name')} · {t('connect_grow')}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            {t('made_for_india')}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
