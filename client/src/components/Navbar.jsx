import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SproutLogo } from './Icons';

const LANGUAGES = [
  { code: 'en', label: 'EN', title: 'English' },
  { code: 'hi', label: 'हिं', title: 'हिंदी' },
  { code: 'te', label: 'తె', title: 'తెలుగు' }
];

const Navbar = ({ compact = false }) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const activeLang = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);

  const navLinks = [
    { to: '/', label: t('home') },
    { to: '/farmer', label: t('find_equipment') },
    { to: '/owner', label: t('owner_dashboard') }
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-stone-200/80">
      <div
        className={`${
          compact ? 'px-4 sm:px-6 h-16' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px]'
        } flex items-center justify-between gap-4`}
      >
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-900 to-emerald-700 text-emerald-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition">
            <SproutLogo className="w-5 h-5" />
          </div>
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-stone-900">
            {t('app_name')}
          </span>
        </Link>

        {/* Center nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-1 bg-stone-100/80 p-1 rounded-full border border-stone-200/70">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Language switcher */}
        <div
          className="inline-flex items-center bg-stone-100/90 p-1 rounded-full border border-stone-200/80 shrink-0"
          role="group"
          aria-label="Language selector"
        >
          {LANGUAGES.map((lang) => {
            const isActive = activeLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                title={lang.title}
                onClick={() => i18n.changeLanguage(lang.code)}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-900 text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
