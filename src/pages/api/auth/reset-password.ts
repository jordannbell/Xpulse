import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { dbUtils } from '@/utils/database';
import { generateResetToken } from '@/utils/auth';
import type { AuthResponse } from '@/types/auth';

// Schéma de validation pour la réinitialisation de mot de passe
const resetPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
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
    const validatedData = resetPasswordSchema.parse(req.body);
    const { email } = validatedData;

    // Rechercher l'utilisateur par email
    const user = await dbUtils.findUserByEmail(email);
    
    // Pour des raisons de sécurité, on renvoie toujours un message de succès
    // même si l'email n'existe pas (pour éviter l'énumération d'emails)
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'Si cet email existe dans notre système, vous recevrez un lien de réinitialisation',
      });
    }

    // Générer le token de réinitialisation
    const resetToken = generateResetToken(email);

    // En production, vous devriez :
    // 1. Sauvegarder le token dans la base de données avec une expiration
    // 2. Envoyer un email avec le lien de réinitialisation
    // 3. Le lien devrait pointer vers une page de réinitialisation avec le token

    // Pour la démonstration, on log le token (NE PAS FAIRE EN PRODUCTION)
    console.log(`Token de réinitialisation pour ${email}: ${resetToken}`);
    console.log(`Lien de réinitialisation: ${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/auth-reset?token=${resetToken}`);

    // Simuler l'envoi d'email
    await simulateEmailSending(email, resetToken);

    // Réponse de succès
    return res.status(200).json({
      success: true,
      message: 'Si cet email existe dans notre système, vous recevrez un lien de réinitialisation',
    });

  } catch (error) {
    console.error('Erreur lors de la réinitialisation:', error);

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

// Fonction pour simuler l'envoi d'email (remplacer par un vrai service d'email en production)
async function simulateEmailSending(email: string, resetToken: string): Promise<void> {
  // En production, utilisez un service comme SendGrid, Mailgun, ou AWS SES
  const resetLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/auth-reset?token=${resetToken}`;
  
  console.log(`
    ===== EMAIL DE RÉINITIALISATION =====
    À: ${email}
    Sujet: Réinitialisation de votre mot de passe
    
    Bonjour,
    
    Vous avez demandé la réinitialisation de votre mot de passe.
    Cliquez sur le lien suivant pour créer un nouveau mot de passe :
    
    ${resetLink}
    
    Ce lien expire dans 1 heure.
    
    Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
    
    Cordialement,
    L'équipe Xpulse
    =====================================
  `);
  
  // Simuler un délai d'envoi
  await new Promise(resolve => setTimeout(resolve, 100));
}
