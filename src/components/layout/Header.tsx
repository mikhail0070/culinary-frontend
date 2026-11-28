import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../ui/Button';
import { useAuthStore } from '../../store/authStore';

export const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const initialSearch = location.pathname === '/' ? searchParams.get('q') || '' : '';
  const [searchValue, setSearchValue] = useState(initialSearch);

  const handleSearch = () => {
    const value = searchValue.trim();
    navigate(value ? `/?q=${encodeURIComponent(value)}` : '/');
    setIsMobileMenuOpen(false);
  };

  const navLink = (path: string, text: string) => (
    <Link
      to={path}
      onClick={() => { setIsMobileMenuOpen(false); setIsProfileMenuOpen(false); }}
      className={`font-medium transition-colors ${
        location.pathname === path ? 'text-brand' : 'text-gray-200 hover:text-white'
      }`}
    >
      {text}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50">
      <div className="absolute inset-0 bg-gray-900/95 backdrop-blur-xl border-b border-gray-700 shadow-[0_4px_30px_rgba(0,0,0,0.3)] -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex justify-between items-center h-20 gap-4">
          
          {/* Логотип */}
          <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold text-white hover:opacity-80 transition-opacity flex-shrink-0">
            <span className="text-3xl">🍳</span>
            <span className="hidden sm:block">Кулинар</span>
          </Link>

          {/* Поиск для десктопа */}
          <div className="flex-1 max-w-md hidden md:flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Найти рецепт..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/10 border border-white/10 text-white focus:bg-white/20 focus:ring-2 focus:ring-brand/50 outline-none transition-all text-sm placeholder-gray-400"
              />
              <span className="absolute left-4 top-2.5 text-gray-400 text-lg">🔍</span>
            </div>
            <Button onClick={handleSearch} className="px-4 py-2.5 rounded-full text-sm">Найти</Button>
          </div>

          {/* Навигация для десктопа */}
          <nav className="hidden lg:flex gap-6 items-center">
            {navLink('/', 'Главная')}
            {user && user.role !== 'Admin' && (
              <>
                {navLink('/add-recipe', 'Добавить')}
                {navLink('/my-recipes', 'Мои рецепты')}
              </>
            )}
            {user?.role === 'Admin' && navLink('/admin', '⚙️ Админка')}
          </nav>

          {/* Профиль для десктопа */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-2 text-gray-200 text-sm font-medium">
                  <span className="text-lg">👤</span>{user.username}
                </div>
                <Button onClick={() => { logout(); navigate('/'); }} className="px-5 py-2.5 text-sm bg-brand hover:bg-orange-600 text-white border-none">
                  Выйти
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-200 font-medium hover:text-white whitespace-nowrap">Войти</Link>
                <Link to="/register"><Button className="px-5 py-2.5 text-sm bg-brand border-none">Регистрация</Button></Link>
              </>
            )}
          </div>

          {/* МОБИЛЬНАЯ ШАПКА */}
          <div className="flex lg:hidden items-center gap-4 relative">
            
            {/* Иконка Главной (видна всегда) */}
            <Link to="/" className="text-2xl text-gray-300 hover:text-white" title="Главная">
              🏠
            </Link>

            {/* Иконки для пользователя */}
            {user && user.role !== 'Admin' && (
              <>
                <Link to="/add-recipe" className="text-2xl text-gray-300 hover:text-white" title="Добавить рецепт">
                  ➕
                </Link>
                <Link to="/my-recipes" className="text-2xl text-gray-300 hover:text-white" title="Мои рецепты">
                  📖
                </Link>
              </>
            )}

            {/* Админка для админа */}
            {user?.role === 'Admin' && (
              <Link to="/admin" className="text-2xl text-gray-300 hover:text-white" title="Админка">
                ⚙️
              </Link>
            )}
            
            {/* Иконка профиля (открывает мини-меню) */}
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="text-xl text-gray-300 hover:text-white flex items-center"
                >
                  👤
                </button>
                
                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-10 w-48 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 p-4 z-50 animate-in fade-in zoom-in-95">
                    <div className="text-white text-sm font-medium mb-3 truncate">
                      {user.username}
                    </div>
                    <Button 
                      onClick={() => { logout(); navigate('/'); setIsProfileMenuOpen(false); }} 
                      className="w-full bg-red-500 hover:bg-red-600 text-white border-none py-2"
                    >
                      Выйти
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="text-sm text-gray-300 hover:text-white">Войти</Link>
            )}

            {/* Бургер (теперь отвечает только за поиск) */}
            <button 
              className="text-white text-3xl focus:outline-none"
              onClick={() => {
                setIsMobileMenuOpen(!isMobileMenuOpen);
                setIsProfileMenuOpen(false);
              }}
            >
              {isMobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {/* БУРГЕР-МЕНЮ (Теперь это просто выпадающая строка поиска) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-20 left-0 w-full bg-gray-900 border-b border-gray-700 shadow-2xl px-4 py-4 z-50 animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Найти рецепт..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 px-4 py-3 rounded-xl bg-gray-800 text-white border border-gray-700 outline-none"
            />
            <Button onClick={handleSearch} className="px-5 py-3">🔍</Button>
          </div>
          
          {/* Если пользователь не залогинен, можно оставить кнопку регистрации */}
          {!user && (
            <div className="mt-4">
              <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="bg-brand text-white border-none w-full py-3">Зарегистрироваться</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};