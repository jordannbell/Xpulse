import type { NextApiRequest, NextApiResponse } from 'next';
import { dbUtils } from '@/utils/database';
import { verifyToken } from '@/utils/auth';
import type { AuthResponse } from '@/types/auth';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AuthResponse>
) {
  // Vérifier que c'est une requête GET
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      message: 'Méthode non autorisée',
    });
  }

  try {
    // Récupérer le token depuis l'en-tête Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification manquant',
      });
    }

    const token = authHeader.substring(7); // Enlever "Bearer "

    // Vérifier et décoder le token
    const payload = verifyToken(token);
    
    if (!payload) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification invalide',
      });
    }

    // Rechercher l'utilisateur par ID
    const user = await dbUtils.findUserById(payload.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Réponse de succès avec les données utilisateur
    return res.status(200).json({
      success: true,
      message: 'Données utilisateur récupérées',
      user,
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des données utilisateur:', error);

    // Erreur générique
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
    });
  }
}
