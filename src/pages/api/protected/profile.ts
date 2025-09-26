import type { NextApiRequest, NextApiResponse } from 'next';
import { withAuth, withSecurityHeaders, compose } from '@/utils/middleware';
import type { AuthenticatedRequest } from '@/utils/middleware';

/**
 * 👤 API Protégée - Profil Utilisateur
 * 
 * Cette API est un exemple parfait d'endpoint sécurisé qui ne peut être
 * accessible qu'aux utilisateurs authentifiés. Elle démontre :
 * 
 * 🔒 Sécurité implémentée :
 * - Authentification JWT obligatoire
 * - Validation du token à chaque requête
 * - En-têtes de sécurité automatiques
 * - Protection contre les attaques communes
 * 
 * 📊 Données retournées :
 * - Informations complètes du profil utilisateur
 * - Statistiques de compte
 * - Préférences utilisateur
 * - Historique de connexion (simulé)
 * 
 * 🎯 Cas d'usage :
 * - Page de profil utilisateur
 * - Dashboard personnalisé
 * - Paramètres de compte
 */

interface ProfileResponse {
  success: boolean;
  message: string;
  profile?: {
    // 👤 Informations personnelles
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: 'admin' | 'user';
      isEmailVerified: boolean;
      createdAt: string;
      updatedAt: string;
    };
    // 📊 Statistiques du compte
    stats: {
      loginCount: number;
      lastLoginAt: string;
      accountAge: string;
      sessionsActive: number;
    };
    // ⚙️ Préférences utilisateur
    preferences: {
      theme: 'light' | 'dark' | 'auto';
      language: string;
      notifications: boolean;
      twoFactorEnabled: boolean;
    };
    // 🔐 Informations de sécurité
    security: {
      passwordLastChanged: string;
      loginAttempts: number;
      trustedDevices: number;
    };
  };
  error?: string;
}

/**
 * 🛡️ Handler principal de l'API protégée
 * 
 * Cette fonction est automatiquement protégée par le middleware withAuth
 * qui vérifie le token JWT avant d'autoriser l'accès.
 */
async function profileHandler(
  req: AuthenticatedRequest,
  res: NextApiResponse<ProfileResponse>
) {
  // 🔍 Vérification de la méthode HTTP - Seul GET est autorisé
  if (req.method !== 'GET') {
    console.warn(`❌ Tentative d'accès au profil avec méthode ${req.method} refusée`);
    return res.status(405).json({
      success: false,
      message: 'Méthode non autorisée - Utilisez GET',
    });
  }

  try {
    // 🎯 L'utilisateur est déjà disponible grâce au middleware withAuth
    const user = req.user;
    
    console.log(`📊 Récupération du profil pour l'utilisateur: ${user.email}`);

    // 📅 Calcul de l'âge du compte de manière humaine
    const accountCreated = new Date(user.createdAt);
    const now = new Date();
    const accountAgeMs = now.getTime() - accountCreated.getTime();
    const accountAgeDays = Math.floor(accountAgeMs / (1000 * 60 * 60 * 24));
    
    let accountAge: string;
    if (accountAgeDays === 0) {
      accountAge = "Créé aujourd'hui ! 🎉";
    } else if (accountAgeDays === 1) {
      accountAge = "Créé hier";
    } else if (accountAgeDays < 30) {
      accountAge = `Créé il y a ${accountAgeDays} jours`;
    } else if (accountAgeDays < 365) {
      const months = Math.floor(accountAgeDays / 30);
      accountAge = `Créé il y a ${months} mois`;
    } else {
      const years = Math.floor(accountAgeDays / 365);
      accountAge = `Créé il y a ${years} an${years > 1 ? 's' : ''}`;
    }

    // 🎲 Génération de données simulées réalistes pour la démo
    // En production, ces données viendraient de votre vraie base de données
    const simulatedStats = {
      loginCount: Math.floor(Math.random() * 50) + 10, // Entre 10 et 60 connexions
      lastLoginAt: new Date().toISOString(), // Dernière connexion = maintenant
      accountAge,
      sessionsActive: user.role === 'admin' ? 2 : 1, // Les admins ont souvent plusieurs sessions
    };

    const simulatedPreferences = {
      theme: 'auto' as const, // Thème automatique par défaut
      language: 'fr-FR', // Français par défaut
      notifications: true, // Notifications activées
      twoFactorEnabled: user.role === 'admin', // 2FA obligatoire pour les admins
    };

    const simulatedSecurity = {
      passwordLastChanged: user.updatedAt,
      loginAttempts: 0, // Aucune tentative échouée récente
      trustedDevices: Math.floor(Math.random() * 3) + 1, // Entre 1 et 4 appareils
    };

    // 📦 Construction de la réponse complète
    const profileData = {
      user,
      stats: simulatedStats,
      preferences: simulatedPreferences,
      security: simulatedSecurity,
    };

    console.log(`✅ Profil récupéré avec succès pour ${user.firstName} ${user.lastName}`);

    // 🎉 Retour des données du profil
    return res.status(200).json({
      success: true,
      message: `Bienvenue ${user.firstName} ! Voici votre profil complet.`,
      profile: profileData,
    });

  } catch (error) {
    // 🚨 Gestion des erreurs inattendues
    console.error('💥 Erreur lors de la récupération du profil:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur lors de la récupération du profil',
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    });
  }
}

/**
 * 🔧 Export du handler avec tous les middlewares de sécurité
 * 
 * Cette composition de middlewares garantit :
 * 1. En-têtes de sécurité (CORS, XSS, etc.)
 * 2. Authentification JWT obligatoire
 * 3. Validation de l'utilisateur
 * 4. Gestion automatique des erreurs
 */
export default compose(
  withSecurityHeaders,
  withAuth
)(profileHandler);

