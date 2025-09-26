import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { dbUtils } from '@/utils/database';
import { verifyPassword, generateToken } from '@/utils/auth';
import type { AuthResponse } from '@/types/auth';

// Schéma de validation pour la connexion
const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
  rememberMe: z.boolean().optional(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AuthResponse>
) {
  // Vérifier que c'est une requête POST
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Méthode non autorisée',
    });
  }

  try {
    // Valider les données d'entrée
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    console.log('Login attempt for:', email);

    // Rechercher l'utilisateur par email
    const user = await dbUtils.findUserByEmail(email);
    
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await verifyPassword(password, user.hashedPassword);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      });
    }

    // Vérifier si l'email est vérifié
    if (!user.isEmailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Veuillez vérifier votre email avant de vous connecter',
      });
    }

    // Générer le token JWT
    const { hashedPassword, ...userWithoutPassword } = user;
    const token = generateToken(userWithoutPassword);

    // Mettre à jour la dernière connexion
    await dbUtils.updateUser(user.id, {
      updatedAt: new Date().toISOString(),
    });

    // Réponse de succès
    return res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      user: userWithoutPassword,
      token,
    });

  } catch (error) {
    console.error('Erreur lors de la connexion:', error);

    // Erreur de validation Zod
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues[0]?.message || 'Données invalides',
      });
    }

    // Erreur générique
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
    });
  }
}
