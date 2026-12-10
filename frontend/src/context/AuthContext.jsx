import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('es_token'));

  useEffect(() => {
    if (!localStorage.getItem('es_token')) return;
    authApi.me().then(setOrg).catch(() => localStorage.removeItem('es_token')).finally(() => setLoading(false));
  }, []);

  const signIn = useCallback((token, organization) => {
    localStorage.setItem('es_token', token);
    setOrg(organization);
  }, []);
  const signOut = useCallback(() => {
    localStorage.removeItem('es_token');
    setOrg(null);
  }, []);

  return <AuthContext.Provider value={{ org, setOrg, loading, signIn, signOut }}>{children}</AuthContext.Provider>;
}
