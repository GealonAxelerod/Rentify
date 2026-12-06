import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { mockItems, mockNotifications, mockRentals } from '../data/mockData';
import { apiFetch, isDemoMode } from '../lib/api';
import { getApiErrorMessage } from '../lib/apiErrors';

const AppContext = createContext();

const getStoredUser = () => localStorage.getItem('rentify_user') || sessionStorage.getItem('rentify_user');

// Corrupt or partial storage must never white-screen the app — fall back to a signed-out state.
const parseStoredUser = (saved) => {
  if (!saved) return null;
  try {
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

// Returns true when the stored JWT is present and not yet expired.
// A missing or unparseable expiry is treated as expired so the user is
// asked to sign in again rather than sending a token the backend will reject.
const isTokenValid = () => {
  const expiry = localStorage.getItem('rentify_token_expiry') || sessionStorage.getItem('rentify_token_expiry');
  if (!expiry) return false;
  return new Date(expiry) > new Date();
};

const clearAuthStorage = () => {
  localStorage.removeItem('rentify_user');
  sessionStorage.removeItem('rentify_user');
  localStorage.removeItem('rentify_access_token');
  sessionStorage.removeItem('rentify_access_token');
  localStorage.removeItem('rentify_token_expiry');
  sessionStorage.removeItem('rentify_token_expiry');
};

const readLoginLog = () => {
  try {
    const saved = localStorage.getItem('rentify_login_log');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const writeLoginLog = (log) => {
  try {
    localStorage.setItem('rentify_login_log', JSON.stringify(log));
  } catch {
    // ignore write errors
  }
};

const upsertLoginLog = (email, field, value) => {
  const log = readLoginLog();
  const idx = log.findIndex(e => e.email === email);
  if (idx >= 0) {
    log[idx][field] = value;
  } else {
    log.push({ email, [field]: value });
  }
  writeLoginLog(log);
};

const readStoredFavorites = () => {
  if (!isDemoMode) return new Set();
  try {
    const saved = JSON.parse(localStorage.getItem('rentify_demo_favorites') || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
};
const readStoredRentals = () => {
  if (!isDemoMode) return [];
  try {
    const saved = JSON.parse(localStorage.getItem('rentify_demo_rentals') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};
const readStoredRentalUpdates = () => {
  if (!isDemoMode) return {};
  try {
    const saved = JSON.parse(localStorage.getItem('rentify_demo_rental_updates') || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
};
const readStoredCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('rentify_cart') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export function AppProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(getStoredUser()) && isTokenValid());
  const [user, setUser] = useState(() => isTokenValid() ? parseStoredUser(getStoredUser()) : null);
  const [favorites, setFavorites] = useState(readStoredFavorites);
  const [rentals, setRentals] = useState(() => [
    ...(isDemoMode
      ? [...Object.values(mockRentals).flat(), ...readStoredRentals()].map(rental => ({
        ...rental,
        ...(readStoredRentalUpdates()[String(rental.id)] || {}),
      }))
      : []),
  ]);
  const [notifications, setNotifications] = useState(isDemoMode ? mockNotifications : []);
  const [items, setItems] = useState(isDemoMode ? mockItems : []);
  const [cart, setCart] = useState(readStoredCart);
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem('rentify_theme');
    if (stored === 'dark' || stored === 'light') return stored;
    // Match the pre-paint script in index.html: respect OS preference until the user picks one.
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  });

  useEffect(() => {
    apiFetch('/api/listings')
      .then(async response => {
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Unable to load listings.'));
        }
        return response.json();
      })
      .then(setItems)
      .catch(error => {
        if (isDemoMode) {
          setItems(mockItems);
          return;
        }
        setItems([]);
        console.error('Unable to load listings from the API.', error);
      });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('rentify_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(t => (t === 'dark' ? 'light' : 'dark')), []);

  const login = useCallback(async ({ email, password, remember = true }) => {
    const response = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    let data = {};
    try { data = await response.json(); } catch { /* empty body */ }
    if (!response.ok) throw new Error(data.error || data.message || 'Unable to sign in.');

    // Backend returns PascalCase { User, Token, ExpiresAt }; fall back to camelCase for demo mode
    const resolvedUser = data.User ?? data.user;
    const resolvedToken = data.Token ?? data.token;
    const resolvedExpiry = data.ExpiresAt ?? data.expiresAt;
    setUser(resolvedUser);
    setIsLoggedIn(true);
    localStorage.removeItem('rentify_user');
    sessionStorage.removeItem('rentify_user');
    (remember ? localStorage : sessionStorage).setItem('rentify_user', JSON.stringify(resolvedUser));

    // Store JWT and its expiry for authenticated requests and stale-session detection
    if (resolvedToken) {
      (remember ? localStorage : sessionStorage).setItem('rentify_access_token', resolvedToken);
    }
    if (resolvedExpiry) {
      (remember ? localStorage : sessionStorage).setItem('rentify_token_expiry', resolvedExpiry);
    }
    // Record last login time
    upsertLoginLog(resolvedUser?.email, 'lastLogin', new Date().toISOString());
  }, []);

  // Staff sign-in: same credentials plus the admin-approved staff code.
  // No demo fallback — a staff account only exists through this path.
  const loginStaff = useCallback(async ({ email, password, staffCode, remember = true }) => {
    const response = await apiFetch('/api/auth/staff-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, staffCode }),
    });
    let data = {};
    try { data = await response.json(); } catch { /* empty body */ }
    if (!response.ok) throw new Error(data.error || data.message || 'Unable to sign in as staff.');
    const resolvedUser = data.User ?? data.user;
    if (!resolvedUser) throw new Error('Unable to sign in as staff.');
    setUser({ ...resolvedUser, role: resolvedUser.role || 'Staff' });
    setIsLoggedIn(true);
    localStorage.removeItem('rentify_user');
    sessionStorage.removeItem('rentify_user');
    (remember ? localStorage : sessionStorage).setItem('rentify_user', JSON.stringify(resolvedUser));
    const staffToken = data.Token ?? data.token ?? resolvedUser.token;
    const staffExpiry = data.ExpiresAt ?? data.expiresAt;
    if (staffToken) {
      (remember ? localStorage : sessionStorage).setItem('rentify_access_token', staffToken);
    }
    if (staffExpiry) {
      (remember ? localStorage : sessionStorage).setItem('rentify_token_expiry', staffExpiry);
    }
    upsertLoginLog(resolvedUser.email, 'lastLogin', new Date().toISOString());
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const next = { ...(prev || {}), ...updates };
      if (localStorage.getItem('rentify_user')) {
        localStorage.setItem('rentify_user', JSON.stringify(next));
      } else if (sessionStorage.getItem('rentify_user')) {
        sessionStorage.setItem('rentify_user', JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const response = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: name, email, password }),
    });
    let data = {};
    try { data = await response.json(); } catch { /* empty body */ }
    if (!response.ok) throw new Error(data.error || data.message || 'Unable to create the account.');
    return data.User ?? data.user;
  }, []);

  const logout = useCallback(async () => {
    // Record last logout time before clearing user
    if (user?.email) {
      upsertLoginLog(user.email, 'lastLogout', new Date().toISOString());
    }
    // Tell the backend to invalidate the session before wiping local state.
    // Best-effort: a network failure must not trap the user on the client.
    if (!isDemoMode) {
      try {
        await apiFetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // ignore — local clear always proceeds
      }
    }
    setUser(null);
    setIsLoggedIn(false);
    clearAuthStorage();
  }, [user?.email]);

  // Owner auth shares the same demo credential path — these aliases let
  // owner-facing pages sign in without a separate backend.
  const loginOwner = login;
  const registerOwner = register;

  // Demo message threads are local; there is no server to poll, so this
  // resolves immediately so callers can await it safely.
  const refreshUnreadMessageCount = useCallback(
    async () => notifications.filter(notification => !notification.read).length,
    [notifications],
  );

  const addNotification = useCallback((notification) => {
    setNotifications(prev => [{ id: Date.now(), read: false, ...notification }, ...prev]);
  }, []);

  const deleteNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const toggleFavorite = useCallback((id) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      if (isDemoMode) localStorage.setItem('rentify_demo_favorites', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const addRental = useCallback((rental) => {
    const newRental = {
      ...rental,
      item: rental.itemTitle || rental.item.title,
      itemId: rental.itemId || rental.item.id,
      image: rental.image || rental.item.image,
      startDate: new Date(rental.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      endDate: new Date(rental.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      status: rental.status || 'upcoming',
    };
    setRentals(prev => {
      const next = [newRental, ...prev];
      if (isDemoMode) {
        const demoRentals = next.filter(item => !Object.values(mockRentals).flat().some(sample => sample.id === item.id));
        localStorage.setItem('rentify_demo_rentals', JSON.stringify(demoRentals));
      }
      return next;
    });
  }, []);

  const updateRental = useCallback((id, updates) => {
    setRentals(prev => {
      const next = prev.map(r => r.id === id ? { ...r, ...updates } : r);
      if (isDemoMode) {
        const demoRentals = next.filter(item => !Object.values(mockRentals).flat().some(sample => sample.id === item.id));
        localStorage.setItem('rentify_demo_rentals', JSON.stringify(demoRentals));
        const storedUpdates = readStoredRentalUpdates();
        const rental = next.find(item => String(item.id) === String(id));
        if (rental) {
          storedUpdates[String(id)] = {
            ...storedUpdates[String(id)],
            ...updates,
          };
          localStorage.setItem('rentify_demo_rental_updates', JSON.stringify(storedUpdates));
        }
      }
      return next;
    });
  }, []);

  const isFavorited = useCallback((id) => favorites.has(id), [favorites]);

  const addToCart = useCallback((item) => {
    setCart(prev => {
      if (prev.some(c => c.id === item.id)) return prev;
      const next = [...prev, { ...item, addedAt: Date.now() }];
      localStorage.setItem('rentify_cart', JSON.stringify(next));
      return next;
    });
  }, []);

  const removeFromCart = useCallback((itemId) => {
    setCart(prev => {
      const next = prev.filter(c => c.id !== itemId);
      localStorage.setItem('rentify_cart', JSON.stringify(next));
      return next;
    });
  }, []);

  const isInCart = useCallback((itemId) => cart.some(c => c.id === itemId), [cart]);

  const unreadMessageCount = useMemo(
    () => notifications.filter(n => !n.read).length,
    [notifications],
  );

  const value = useMemo(() => ({
    isLoggedIn, setIsLoggedIn,
    user, setUser, updateUser,
    login, loginOwner, loginStaff, register, registerOwner, logout,
    items,
    unreadMessageCount,
    messageError: null,
    refreshUnreadMessageCount,
    favorites, toggleFavorite, isFavorited,
    rentals, addRental, updateRental,
    notifications, addNotification, deleteNotification,
    markNotificationRead, markAllNotificationsRead, clearNotifications,
    cart, addToCart, removeFromCart, isInCart,
    theme, setTheme, toggleTheme,
  }), [
    isLoggedIn, user, items, unreadMessageCount, favorites, rentals,
    notifications, cart, theme,
    updateUser, login, loginStaff, register, logout,
    refreshUnreadMessageCount, toggleFavorite, isFavorited,
    addRental, updateRental, addNotification, deleteNotification,
    markNotificationRead, markAllNotificationsRead, clearNotifications,
    addToCart, removeFromCart, isInCart, toggleTheme,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
