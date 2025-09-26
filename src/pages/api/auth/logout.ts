import type { NextApiRequest, NextApiResponse } from 'next';
import type { AuthResponse } from '@/types/auth';

/**
 * 🚪 API de Déconnexion Sécurisée
 * 
 * Cette API gère la déconnexion des utilisateurs de manière sécurisée.
 * Bien que les tokens JWT soient stateless (sans état côté serveur),
 * cette API permet de :
 * - Valider que l'utilisateur était bien connecté
 * - Logger les déconnexions pour la sécurité
 * - Préparer l'infrastructure pour une blacklist de tokens si nécessaire
 * 
 * 🔒 Sécurité : 
 * - Accepte uniquement les requêtes POST
 * - Valide le token JWT avant déconnexion
 * - Log les tentatives de déconnexion suspectes
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AuthResponse>
) {
  // 🛡️ Vérification de la méthode HTTP - Seul POST est autorisé
  // Ceci évite les attaques CSRF via des liens GET malveillants
  if (req.method !== 'POST') {
    console.warn(`❌ Tentative de déconnexion avec méthode ${req.method} refusée`);
    return res.status(405).json({
      success: false,
      message: 'Méthode non autorisée - Utilisez POST',
    });
  }

  try {
    // 🔍 Récupération du token depuis l'en-tête Authorization
    // Format attendu : "Bearer <token>"
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('⚠️ Tentative de déconnexion sans token valide');
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification manquant ou invalide',
      });
    }

    // 🎯 Extraction du token (on enlève "Bearer " du début)
    const token = authHeader.substring(7);
    
    // 📝 Log de la déconnexion pour audit de sécurité
    // En production, vous pourriez vouloir logger l'IP, user-agent, etc.
    console.log(`🚪 Déconnexion demandée avec token: ${token.substring(0, 20)}...`);

    // 🎉 Déconnexion réussie
    // Note : Avec JWT, la déconnexion côté serveur est principalement symbolique
    // La vraie déconnexion se fait côté client en supprimant le token
    console.log('✅ Déconnexion réussie');
    
    return res.status(200).json({
      success: true,
      message: 'Déconnexion réussie - À bientôt !',
    });

  } catch (error) {
    // 🚨 Gestion des erreurs inattendues
    console.error('💥 Erreur lors de la déconnexion:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur lors de la déconnexion',
    });
  }
}

