import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken } from './auth';
import { dbUtils } from './database';
import type { User } from '@/types/auth';

// Interface pour les requêtes authentifiées
export interface AuthenticatedRequest extends NextApiRequest {
  user: User;
}

// Type pour les handlers d'API authentifiés
export type AuthenticatedHandler = (
  req: AuthenticatedRequest,
  res: NextApiResponse
) => Promise<void> | void;

/**
 * Middleware pour authentifier les requêtes API
 * @param handler - Le handler à protéger
 * @returns Le handler protégé
 */
export function withAuth(handler: AuthenticatedHandler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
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

      // Ajouter l'utilisateur à la requête
      (req as AuthenticatedRequest).user = user;

      // Appeler le handler original
      return handler(req as AuthenticatedRequest, res);

    } catch (error) {
      console.error('Erreur dans le middleware d\'authentification:', error);
      
      return res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
      });
    }
  };
}

/**
 * Middleware pour vérifier les rôles d'utilisateur
 * @param roles - Les rôles autorisés
 * @param handler - Le handler à protéger
 * @returns Le handler protégé
 */
export function withRole(roles: string[], handler: AuthenticatedHandler) {
  return withAuth(async (req: AuthenticatedRequest, res: NextApiResponse) => {
    // Vérifier si l'utilisateur a le bon rôle
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé : permissions insuffisantes',
      });
    }

    // Appeler le handler original
    return handler(req, res);
  });
}

/**
 * Middleware pour limiter le taux de requêtes (rate limiting)
 * Simple implémentation en mémoire - en production, utilisez Redis
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function withRateLimit(maxRequests: number = 10, windowMs: number = 60000) {
  return (handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
      const clientIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown';
      const key = `${clientIp}:${req.url}`;
      const now = Date.now();
      
      const record = rateLimitMap.get(key);
      
      if (!record || now > record.resetTime) {
        // Nouveau window ou window expiré
        rateLimitMap.set(key, {
          count: 1,
          resetTime: now + windowMs,
        });
      } else if (record.count >= maxRequests) {
        // Limite atteinte
        return res.status(429).json({
          success: false,
          message: 'Trop de requêtes. Veuillez réessayer plus tard.',
        });
      } else {
        // Incrémenter le compteur
        record.count++;
      }

      // Nettoyer les anciens enregistrements (simple garbage collection)
      if (Math.random() < 0.01) { // 1% de chance de nettoyer
        const entries = Array.from(rateLimitMap.entries());
        for (const [k, v] of entries) {
          if (now > v.resetTime) {
            rateLimitMap.delete(k);
          }
        }
      }

      return handler(req, res);
    };
  };
}

/**
 * Middleware pour valider les méthodes HTTP
 * @param methods - Les méthodes autorisées
 * @param handler - Le handler à protéger
 * @returns Le handler protégé
 */
export function withMethods(methods: string[], handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    if (!req.method || !methods.includes(req.method)) {
      return res.status(405).json({
        success: false,
        message: 'Méthode non autorisée',
      });
    }

    return handler(req, res);
  };
}

/**
 * Middleware pour ajouter des en-têtes de sécurité
 * @param handler - Le handler à protéger
 * @returns Le handler protégé
 */
export function withSecurityHeaders(handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // En-têtes de sécurité
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // CORS pour les API
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGINS || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Gérer les requêtes OPTIONS (preflight)
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    return handler(req, res);
  };
}

/**
 * Composer plusieurs middlewares
 * @param middlewares - Les middlewares à composer
 * @returns Le middleware composé
 */
export function compose(...middlewares: Array<(handler: any) => any>) {
  return (handler: any) => {
    return middlewares.reduceRight((acc, middleware) => middleware(acc), handler);
  };
}
