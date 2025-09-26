import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

/**
 * 🏠 Page d'Accueil Simple pour Test
 * 
 * Cette page simple permet de tester que l'application fonctionne
 * sans dépendances complexes.
 */
export default function HomeSimple() {
  return (
    <>
      <Head>
        <title>Xpulse Auth System - Test</title>
        <meta name="description" content="Système d'authentification sécurisé" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-4 text-center">
          {/* 🎉 En-tête de bienvenue */}
          <div className="mb-12">
            <h1 className="text-6xl font-bold text-gray-800 dark:text-white mb-4">
              🎉 Xpulse Auth System
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Système d'authentification sécurisé déployé avec succès !
            </p>
            <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              ✅ Déploiement Vercel réussi
            </div>
          </div>

          {/* 🔐 Navigation vers l'authentification */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <Link 
              href="/auth-login"
              className="group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-4xl mb-4">🔐</div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                Connexion
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Connectez-vous à votre compte
              </p>
            </Link>

            <Link 
              href="/auth-signup"
              className="group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                Inscription
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Créez un nouveau compte
              </p>
            </Link>

            <Link 
              href="/auth-forgot"
              className="group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-4xl mb-4">🔄</div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                Mot de passe oublié
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Réinitialisez votre mot de passe
              </p>
            </Link>

            <Link 
              href="/protected-demo"
              className="group p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="text-4xl mb-4">🛡️</div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                APIs Protégées
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Démonstration des services sécurisés
              </p>
            </Link>
          </div>

          {/* 🔑 Comptes de test */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
              🔑 Comptes de Test
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  👑 Administrateur
                </h3>
                <p className="text-sm text-blue-600 dark:text-blue-300">
                  <strong>Email:</strong> admin@xpulse.com<br/>
                  <strong>Mot de passe:</strong> Admin123!
                </p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">
                  👤 Utilisateur
                </h3>
                <p className="text-sm text-green-600 dark:text-green-300">
                  <strong>Email:</strong> test@example.com<br/>
                  <strong>Mot de passe:</strong> Test123!
                </p>
              </div>
            </div>
          </div>

          {/* 📊 Informations techniques */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              📊 Informations Techniques
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <strong>Framework:</strong> Next.js 13
              </div>
                <div>
                <strong>Authentification:</strong> JWT + bcrypt
              </div>
              <div>
                <strong>Déploiement:</strong> Vercel
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

