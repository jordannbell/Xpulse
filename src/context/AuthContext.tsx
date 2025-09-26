import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import type { 
  User, 
  AuthState, 
  LoginCredentials, 
  RegisterCredentials, 
  ResetPasswordCredentials,
  AuthResponse 
} from '@/types/auth';

// Interface pour le contexte d'authentification
interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => void;
  resetPassword: (credentials: ResetPasswordCredentials) => Promise<boolean>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

// Création du contexte
const AuthContext = createContext<AuthContextType | null>(null);

// Clé pour le stockage local
const TOKEN_STORAGE_KEY = 'auth_token';
const USER_STORAGE_KEY = 'auth_user';

// Provider du contexte d'authentification
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const router = useRouter();

  // Fonction pour mettre à jour l'état d'authentification
  const updateAuthState = (updates: Partial<AuthState>) => {
    setAuthState(prev => ({ ...prev, ...updates }));
  };

  // Fonction pour sauvegarder les données d'authentification
  const saveAuthData = (user: User, token: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    updateAuthState({
      user,
      isAuthenticated: true,
      error: null,
    });
  };

  // Fonction pour nettoyer les données d'authentification
  const clearAuthData = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    updateAuthState({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  };

  // Fonction de connexion
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      updateAuthState({ isLoading: true, error: null });

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data: AuthResponse = await response.json();

      if (data.success && data.user && data.token) {
        saveAuthData(data.user, data.token);
        toast.success('Connexion réussie !');
        
        // Redirection vers le dashboard
        router.push('/dashboard-projects');
        return true;
      } else {
        updateAuthState({ error: data.message, isLoading: false });
        toast.error(data.message || 'Erreur de connexion');
        return false;
      }
    } catch (error) {
      const errorMessage = 'Erreur de connexion au serveur';
      updateAuthState({ error: errorMessage, isLoading: false });
      toast.error(errorMessage);
      return false;
    }
  };

  // Fonction d'inscription
  const register = async (credentials: RegisterCredentials): Promise<boolean> => {
    try {
      updateAuthState({ isLoading: true, error: null });

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data: AuthResponse = await response.json();

      if (data.success && data.user && data.token) {
        saveAuthData(data.user, data.token);
        toast.success('Inscription réussie ! Bienvenue !');
        
        // Redirection vers le dashboard
        router.push('/dashboard-projects');
        return true;
      } else {
        updateAuthState({ error: data.message, isLoading: false });
        toast.error(data.message || 'Erreur lors de l\'inscription');
        return false;
      }
    } catch (error) {
      const errorMessage = 'Erreur de connexion au serveur';
      updateAuthState({ error: errorMessage, isLoading: false });
      toast.error(errorMessage);
      return false;
    }
  };

  // 🚪 Fonction de déconnexion sécurisée et complète
  const logout = async () => {
    try {
      // 🔍 Récupération du token pour notifier le serveur
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      
      if (token) {
        // 📡 Notification du serveur de la déconnexion (optionnel mais recommandé)
        // Ceci permet de logger les déconnexions et préparer une blacklist si nécessaire
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
          console.log('✅ Serveur notifié de la déconnexion');
        } catch (error) {
          // 🤷‍♂️ Si le serveur ne répond pas, on continue quand même la déconnexion
          console.warn('⚠️ Impossible de notifier le serveur, déconnexion locale uniquement:', error);
        }
      }

      // 🧹 Nettoyage complet des données d'authentification
      clearAuthData();
      
      // 🎉 Notification utilisateur avec un message chaleureux
      toast.success('Déconnexion réussie ! À bientôt ! 👋');
      
      // 🔄 Redirection vers la page de connexion
      router.push('/auth-login');
      
    } catch (error) {
      // 🚨 En cas d'erreur, on force quand même la déconnexion locale
      console.error('💥 Erreur lors de la déconnexion:', error);
      clearAuthData();
      toast.error('Déconnexion forcée suite à une erreur');
      router.push('/auth-login');
    }
  };

  // Fonction de réinitialisation de mot de passe
  const resetPassword = async (credentials: ResetPasswordCredentials): Promise<boolean> => {
    try {
      updateAuthState({ isLoading: true, error: null });

      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data: AuthResponse = await response.json();

      if (data.success) {
        updateAuthState({ isLoading: false });
        toast.success('Email de réinitialisation envoyé !');
        return true;
      } else {
        updateAuthState({ error: data.message, isLoading: false });
        toast.error(data.message || 'Erreur lors de la réinitialisation');
        return false;
      }
    } catch (error) {
      const errorMessage = 'Erreur de connexion au serveur';
      updateAuthState({ error: errorMessage, isLoading: false });
      toast.error(errorMessage);
      return false;
    }
  };

  // Fonction pour rafraîchir les données utilisateur
  const refreshUser = async () => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) return;

      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data: AuthResponse = await response.json();

      if (data.success && data.user) {
        updateAuthState({ user: data.user });
      } else {
        // Token invalide, déconnexion
        clearAuthData();
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement des données utilisateur:', error);
      clearAuthData();
    }
  };

  // Fonction pour effacer les erreurs
  const clearError = () => {
    updateAuthState({ error: null });
  };

  // Effet pour initialiser l'authentification au chargement
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        const userStr = localStorage.getItem(USER_STORAGE_KEY);

        if (token && userStr) {
          const user = JSON.parse(userStr);
          updateAuthState({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
          
          // Vérifier la validité du token
          refreshUser();
        } else {
          updateAuthState({ isLoading: false });
        }
      } catch (error) {
        console.error('Erreur lors de l\'initialisation de l\'authentification:', error);
        clearAuthData();
        updateAuthState({ isLoading: false });
      }
    };

    initializeAuth();
  }, []);

  // Valeur du contexte
  const contextValue: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    resetPassword,
    refreshUser,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook pour utiliser le contexte d'authentification
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  
  return context;
};

// Hook pour protéger les routes
export const useAuthGuard = (redirectTo: string = '/auth-login') => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading };
};
