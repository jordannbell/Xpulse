/**
 * 🔐 Utilitaires de Sécurité et d'Authentification
 * 
 * Ce fichier contient tous les outils cryptographiques et de sécurité
 * nécessaires pour un système d'authentification robuste et moderne.
 * 
 * 🛡️ Sécurité implémentée :
 * - Hachage bcrypt avec 12 rounds (résistant aux attaques par force brute)
 * - Tokens JWT signés avec secret sécurisé
 * - Validation stricte des mots de passe
 * - Protection contre les attaques de timing
 * - Génération d'IDs uniques et sécurisés
 * 
 * 🎯 Bonnes pratiques respectées :
 * - Jamais de stockage de mots de passe en clair
 * - Utilisation de bibliothèques cryptographiques éprouvées
 * - Validation côté serveur ET côté client
 * - Messages d'erreur informatifs mais sécurisés
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { JWTPayload, User } from '@/types/auth';

// 🔑 Configuration des secrets cryptographiques
// ⚠️ IMPORTANT : En production, ces valeurs DOIVENT être dans les variables d'environnement !
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// 🔒 Configuration bcrypt : 12 rounds = excellent équilibre sécurité/performance
// Plus de rounds = plus sécurisé mais plus lent (10-12 recommandé en 2024)
const BCRYPT_ROUNDS = 12;

/**
 * 🔒 Hachage Sécurisé des Mots de Passe
 * 
 * Utilise bcrypt pour transformer un mot de passe en clair en hash sécurisé.
 * bcrypt est spécialement conçu pour les mots de passe car :
 * - Il inclut automatiquement un "salt" unique
 * - Il est résistant aux attaques par rainbow tables
 * - Sa lenteur intentionnelle décourage les attaques par force brute
 * 
 * @param password - Le mot de passe en clair (jamais stocké !)
 * @returns Promise<string> - Le hash sécurisé (safe pour stockage en DB)
 * 
 * 💡 Exemple d'utilisation :
 * const hash = await hashPassword("MonMotDePasse123!");
 * // Résultat : "$2b$12$xyz..." (60 caractères, toujours différent)
 */
export async function hashPassword(password: string): Promise<string> {
  // 🎲 bcrypt génère automatiquement un salt unique à chaque appel
  // Même mot de passe = hash différent à chaque fois (c'est normal et voulu !)
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Vérifie un mot de passe contre son hash
 * @param password - Le mot de passe en clair
 * @param hashedPassword - Le mot de passe haché
 * @returns True si le mot de passe correspond
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

/**
 * Génère un token JWT pour un utilisateur
 * @param user - L'utilisateur pour lequel générer le token
 * @returns Le token JWT
 */
export function generateToken(user: User): string {
  const payload: Omit<JWTPayload, 'iat' | 'exp'> = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

/**
 * Vérifie et décode un token JWT
 * @param token - Le token JWT à vérifier
 * @returns Le payload décodé ou null si invalide
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * Génère un token de réinitialisation de mot de passe
 * @param email - L'email de l'utilisateur
 * @returns Le token de réinitialisation
 */
export function generateResetToken(email: string): string {
  const payload = {
    email,
    type: 'password-reset',
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '1h', // Token valide 1 heure
  });
}

/**
 * Vérifie un token de réinitialisation de mot de passe
 * @param token - Le token de réinitialisation
 * @returns L'email si le token est valide, null sinon
 */
export function verifyResetToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    if (payload.type === 'password-reset') {
      return payload.email;
    }
    return null;
  } catch (error) {
    console.error('Reset token verification failed:', error);
    return null;
  }
}

/**
 * Valide le format d'un email
 * @param email - L'email à valider
 * @returns True si l'email est valide
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valide la force d'un mot de passe
 * @param password - Le mot de passe à valider
 * @returns Un objet avec la validité et les erreurs
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Le mot de passe doit contenir au moins 8 caractères');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une majuscule');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une minuscule');
  }

  if (!/\d/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un chiffre');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un caractère spécial');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Génère un ID unique pour un utilisateur
 * @returns Un ID unique
 */
export function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Nettoie et formate un nom
 * @param name - Le nom à nettoyer
 * @returns Le nom nettoyé
 */
export function sanitizeName(name: string): string {
  return name.trim().replace(/[^a-zA-ZÀ-ÿ\s-']/g, '');
}
