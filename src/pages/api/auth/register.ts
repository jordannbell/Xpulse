import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { dbUtils } from '@/utils/database';
import { generateToken, validatePassword, sanitizeName } from '@/utils/auth';
import type { AuthResponse } from '@/types/auth';

// Schéma de validation pour l'inscription
const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  firstName: z.string().min(1, 'Prénom requis').max(50, 'Prénom trop long'),
  lastName: z.string().min(1, 'Nom requis').max(50, 'Nom trop long'),
  acceptTerms: z.boolean().refine(val => val === true, {
    message: 'Vous devez accepter les conditions d\'utilisation',
  }),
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
    const validatedData = registerSchema.parse(req.body);
    const { email, password, firstName, lastName } = validatedData;

    // Valider la force du mot de passe
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: passwordValidation.errors[0] || 'Mot de passe trop faible',
      });
    }

    // Vérifier si l'email existe déjà
    const emailExists = await dbUtils.emailExists(email);
    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: 'Un compte avec cet email existe déjà',
      });
    }

    // Nettoyer et valider les noms
    const cleanFirstName = sanitizeName(firstName);
    const cleanLastName = sanitizeName(lastName);

    if (!cleanFirstName || !cleanLastName) {
      return res.status(400).json({
        success: false,
        message: 'Prénom et nom invalides',
      });
    }

    // Créer le nouvel utilisateur
    const newUser = await dbUtils.createUser({
      email: email.toLowerCase(),
      password,
      firstName: cleanFirstName,
      lastName: cleanLastName,
    });

    // Générer le token JWT
    const token = generateToken(newUser);

    // En production, vous devriez envoyer un email de vérification ici
    // Pour la démonstration, on marque l'email comme vérifié
    await dbUtils.updateUser(newUser.id, {
      isEmailVerified: true,
    });

    // Récupérer l'utilisateur mis à jour
    const updatedUser = await dbUtils.findUserById(newUser.id);

    // Réponse de succès
    return res.status(201).json({
      success: true,
      message: 'Inscription réussie ! Bienvenue !',
      user: updatedUser!,
      token,
    });

  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);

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
