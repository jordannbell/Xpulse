import React from 'react';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute, usePermissions } from '@/components/auth/ProtectedRoute';
import UserMenu from '@/components/auth/UserMenu';
import MinimalLayout from '@/layouts/Minimal';
import Card from '@/components/elements/base/card/Card';
import Button from '@/components/elements/base/button/Button';

/**
 * Page de démonstration du système d'authentification
 * Cette page montre les différentes fonctionnalités d'authentification implémentées
 */
function AuthDemoPage() {
  const { user, logout } = useAuth();
  const { hasPermission, isAdmin, isUser } = usePermissions();

  return (
    <MinimalLayout title="Démonstration d'authentification" color="muted">
      <Head>
        <title>Démonstration d'authentification - Xpulse</title>
        <meta name="description" content="Page de démonstration du système d'authentification sécurisé" />
      </Head>

      <main className="min-h-screen bg-muted-50 dark:bg-muted-900">
        {/* En-tête avec menu utilisateur */}
        <header className="bg-white dark:bg-muted-800 shadow-sm border-b border-muted-200 dark:border-muted-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-muted-800 dark:text-muted-100">
                  Xpulse - Démonstration d'authentification
                </h1>
              </div>
              <UserMenu />
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Informations utilisateur */}
            <Card shape="smooth" color="contrast" className="p-6">
              <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
                Informations utilisateur
              </h2>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium">
                    {user?.firstName.charAt(0)}{user?.lastName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-muted-800 dark:text-muted-100">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-sm text-muted-500">{user?.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div>
                    <p className="text-sm font-medium text-muted-600 dark:text-muted-400">Rôle</p>
                    <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                      user?.role === 'admin' 
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }`}>
                      {user?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                    </span>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-600 dark:text-muted-400">Email vérifié</p>
                    <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                      user?.isEmailVerified 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {user?.isEmailVerified ? 'Vérifié' : 'Non vérifié'}
                    </span>
                  </div>
                </div>

                <div className="pt-4">
                  <p className="text-sm font-medium text-muted-600 dark:text-muted-400 mb-2">Dates</p>
                  <div className="text-xs text-muted-500 space-y-1">
                    <p>Créé le : {new Date(user?.createdAt || '').toLocaleDateString('fr-FR')}</p>
                    <p>Mis à jour le : {new Date(user?.updatedAt || '').toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Permissions et fonctionnalités */}
            <Card shape="smooth" color="contrast" className="p-6">
              <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
                Permissions et fonctionnalités
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted-50 dark:bg-muted-800 rounded-lg">
                  <span className="text-sm font-medium text-muted-700 dark:text-muted-300">
                    Accès utilisateur standard
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    hasPermission 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {hasPermission ? 'Autorisé' : 'Refusé'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted-50 dark:bg-muted-800 rounded-lg">
                  <span className="text-sm font-medium text-muted-700 dark:text-muted-300">
                    Permissions administrateur
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isAdmin 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {isAdmin ? 'Autorisé' : 'Refusé'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted-50 dark:bg-muted-800 rounded-lg">
                  <span className="text-sm font-medium text-muted-700 dark:text-muted-300">
                    Utilisateur standard
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isUser 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {isUser ? 'Oui' : 'Non'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Fonctionnalités de sécurité */}
            <Card shape="smooth" color="contrast" className="p-6">
              <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
                Fonctionnalités de sécurité implémentées
              </h2>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    Authentification JWT sécurisée
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    Hachage des mots de passe avec bcrypt
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    Validation des données avec Zod
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    Protection des routes côté client et serveur
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    Gestion des rôles et permissions
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    Rate limiting sur les API
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-muted-700 dark:text-muted-300">
                    En-têtes de sécurité HTTP
                  </span>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <Card shape="smooth" color="contrast" className="p-6">
              <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
                Actions disponibles
              </h2>
              
              <div className="space-y-3">
                <Button
                  color="primary"
                  variant="solid"
                  className="w-full"
                  onClick={() => window.location.href = '/dashboard-projects'}
                >
                  Accéder au Dashboard
                </Button>
                
                {isAdmin && (
                  <Button
                    color="warning"
                    variant="solid"
                    className="w-full"
                    onClick={() => alert('Fonctionnalité d\'administration (à implémenter)')}
                  >
                    Panneau d'administration
                  </Button>
                )}
                
                <Button
                  color="muted"
                  variant="solid"
                  className="w-full"
                  onClick={() => window.location.href = '/auth-forgot'}
                >
                  Tester la réinitialisation de mot de passe
                </Button>
                
                <Button
                  color="danger"
                  variant="solid"
                  className="w-full"
                  onClick={logout}
                >
                  Se déconnecter
                </Button>
              </div>
            </Card>
          </div>

          {/* Informations techniques */}
          <Card shape="smooth" color="contrast" className="p-6 mt-8">
            <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
              Informations techniques
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-medium text-muted-700 dark:text-muted-300 mb-2">Technologies utilisées</h3>
                <ul className="text-sm text-muted-600 dark:text-muted-400 space-y-1">
                  <li>• Next.js 13 (Pages Router)</li>
                  <li>• TypeScript</li>
                  <li>• React Hook Form + Zod</li>
                  <li>• JWT (jsonwebtoken)</li>
                  <li>• bcryptjs</li>
                  <li>• React Hot Toast</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-muted-700 dark:text-muted-300 mb-2">Sécurité</h3>
                <ul className="text-sm text-muted-600 dark:text-muted-400 space-y-1">
                  <li>• Tokens JWT sécurisés</li>
                  <li>• Mots de passe hachés</li>
                  <li>• Validation stricte des données</li>
                  <li>• Protection CSRF</li>
                  <li>• Rate limiting</li>
                  <li>• En-têtes de sécurité</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-muted-700 dark:text-muted-300 mb-2">Fonctionnalités</h3>
                <ul className="text-sm text-muted-600 dark:text-muted-400 space-y-1">
                  <li>• Connexion / Inscription</li>
                  <li>• Réinitialisation de mot de passe</li>
                  <li>• Gestion des rôles</li>
                  <li>• Protection des routes</li>
                  <li>• Persistance de session</li>
                  <li>• Interface utilisateur moderne</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </MinimalLayout>
  );
}

/**
 * Page exportée avec protection d'authentification
 */
export default function AuthDemo() {
  return (
    <ProtectedRoute>
      <AuthDemoPage />
    </ProtectedRoute>
  );
}

