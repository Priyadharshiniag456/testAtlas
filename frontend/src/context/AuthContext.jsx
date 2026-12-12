import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { decodeJwtPayload, isTokenValid } from '../utils/jwt';

const AuthContext = createContext(null);

const PROFILE_CACHE_KEY = 'nutrify_user_profiles';
const TARGET_PREFS_KEY = 'nutrify_daily_targets';

const DEFAULT_TARGETS = {
  calories: 2100,
  protein: 110,
  carbs: 240,
  fats: 65,
};

function readProfileCache(email) {
  if (!email) return null;
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[email.toLowerCase()] || null;
  } catch {
    return null;
  }
}

function writeProfileCache(email, profile) {
  if (!email || !profile) return;
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[email.toLowerCase()] = {
      ...(map[email.toLowerCase()] || {}),
      ...profile,
    };
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    return isTokenValid(stored) ? stored : null;
  });

  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!isTokenValid(stored)) return null;
    const payload = decodeJwtPayload(stored);
    const cached = readProfileCache(payload?.email);
    return {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      ...cached,
    };
  });

  const [targets, setTargets] = useState(() => {
    try {
      const saved = localStorage.getItem(TARGET_PREFS_KEY);
      return saved ? { ...DEFAULT_TARGETS, ...JSON.parse(saved) } : DEFAULT_TARGETS;
    } catch {
      return DEFAULT_TARGETS;
    }
  });

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('nutrify:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('nutrify:unauthorized', handleUnauthorized);
  }, [logout]);

  const loginWithToken = useCallback((jwtToken, extraUser = null) => {
    const payload = decodeJwtPayload(jwtToken);
    if (!payload || !payload.id) {
      throw new Error('Invalid authentication token received from server.');
    }
    localStorage.setItem(TOKEN_STORAGE_KEY, jwtToken);
    setToken(jwtToken);
    const cached = readProfileCache(payload.email);
    const mergedUser = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      ...cached,
      ...(extraUser && typeof extraUser === 'object' ? extraUser : {}),
    };
    if (mergedUser.email && mergedUser.name) {
      writeProfileCache(mergedUser.email, { name: mergedUser.name });
    }
    setUser(mergedUser);
    return mergedUser;
  }, []);

  const cacheRegisteredProfile = useCallback((profileData) => {
    if (!profileData?.email) return;
    const { password: _ignored, ...safeProfile } = profileData;
    writeProfileCache(profileData.email, safeProfile);
  }, []);

  const syncUserFromBackendRecord = useCallback((populatedUser) => {
    if (!populatedUser || typeof populatedUser !== 'object') return;
    const email = populatedUser.email;
    const profileFields = {
      name: populatedUser.name,
      age: populatedUser.age,
      height: populatedUser.height,
      weight: populatedUser.weight,
      role: populatedUser.role,
      email: populatedUser.email,
    };
    if (email) {
      writeProfileCache(email, profileFields);
    }
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        ...profileFields,
      };
    });
  }, []);

  const updateTargetPreferences = useCallback((nextTargets) => {
    setTargets((prev) => {
      const merged = { ...prev, ...nextTargets };
      try {
        localStorage.setItem(TARGET_PREFS_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage errors
      }
      return merged;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user?.id),
        isAdmin: user?.role === 'admin',
        targets,
        loginWithToken,
        logout,
        cacheRegisteredProfile,
        syncUserFromBackendRecord,
        updateTargetPreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
