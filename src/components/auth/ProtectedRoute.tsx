import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
  redirectTo?: string;
  fallback?: React.ReactNode;
}

/**
 * Composant pour protéger les routes qui nécessitent une authentification
 * @param children - Les composants enfants à rendre si l'utilisateur est authentifié
 * @param requiredRole - Le rôle requis pour accéder à la route (optionnel)
 * @param redirectTo - L'URL de redirection si l'utilisateur n'est pas authentifié
 * @param fallback - Composant à afficher pendant le chargement
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  redirectTo = '/auth-login',
  fallback = <LoadingSpinner />,
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Attendre que le chargement soit terminé
    if (isLoading) return;

    // Rediriger si non authentifié
    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Vérifier le rôle si requis
    if (requiredRole && user?.role !== requiredRole) {
      // Rediriger vers une page d'accès refusé ou le dashboard
      router.push('/dashboard-projects');
      return;
    }
  }, [isAuthenticated, isLoading, user, requiredRole, router, redirectTo]);

  // Afficher le fallback pendant le chargement
  if (isLoading) {
    return <>{fallback}</>;
  }

  // Afficher le fallback si non authentifié (pendant la redirection)
  if (!isAuthenticated) {
    return <>{fallback}</>;
  }

  // Vérifier le rôle si requis
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Accès refusé</h1>
          <p className="text-muted-500 mb-4">
            Vous n'avez pas les permissions nécessaires pour accéder à cette page.
          </p>
          <button
            onClick={() => router.push('/dashboard-projects')}
            className="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600"
          >
            Retour au dashboard
          </button>
        </div>
      </div>
    );
  }

  // Rendre les enfants si tout est OK
  return <>{children}</>;
};

/**
 * Composant de chargement par défaut
 */
const LoadingSpinner: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
      <p className="text-muted-500">Vérification de l'authentification...</p>
    </div>
  </div>
);

/**
 * HOC pour protéger une page entière
 * @param WrappedComponent - Le composant de page à protéger
 * @param options - Options de protection
 * @returns Le composant protégé
 */
export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: {
    requiredRole?: 'admin' | 'user';
    redirectTo?: string;
  } = {}
) {
  const AuthenticatedComponent: React.FC<P> = (props) => {
    return (
      <ProtectedRoute
        requiredRole={options.requiredRole}
        redirectTo={options.redirectTo}
      >
        <WrappedComponent {...props} />
      </ProtectedRoute>
    );
  };

  // Préserver le nom du composant pour le debugging
  AuthenticatedComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name})`;

  return AuthenticatedComponent;
}

/**
 * Hook pour vérifier les permissions
 * @param requiredRole - Le rôle requis
 * @returns Un objet avec les informations de permission
 */
export function usePermissions(requiredRole?: 'admin' | 'user') {
  const { user, isAuthenticated, isLoading } = useAuth();

  const hasPermission = React.useMemo(() => {
    if (!isAuthenticated || !user) return false;
    if (!requiredRole) return true;
    return user.role === requiredRole || user.role === 'admin'; // Admin a tous les droits
  }, [isAuthenticated, user, requiredRole]);

  const isAdmin = React.useMemo(() => {
    return isAuthenticated && user?.role === 'admin';
  }, [isAuthenticated, user]);

  const isUser = React.useMemo(() => {
    return isAuthenticated && user?.role === 'user';
  }, [isAuthenticated, user]);

  return {
    hasPermission,
    isAdmin,
    isUser,
    isLoading,
    user,
  };
}

