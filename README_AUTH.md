# 🔐 Guide d'Utilisation - Système d'Authentification Xpulse

## 🚀 Démarrage Rapide

### 1. Installation
```bash
# Cloner le projet
git clone <repository-url>
cd xpulse

# Installer les dépendances
pnpm install
```

### 2. Configuration
```bash
# Copier le fichier d'environnement
cp env.example .env.local

# Modifier les variables selon vos besoins
# JWT_SECRET doit être changé en production !
```

### 3. Lancement
```bash
# Démarrer le serveur de développement
pnpm dev

# Accéder à l'application
# http://localhost:3000
```

## 🎯 Comptes de Test

### Administrateur
- **Email** : `admin@xpulse.com`
- **Mot de passe** : `Admin123!`
- **Permissions** : Accès complet

### Utilisateur Standard
- **Email** : `test@example.com`
- **Mot de passe** : `Test123!`
- **Permissions** : Accès utilisateur

## 📱 Pages Disponibles

| Page | URL | Description | Protection |
|------|-----|-------------|------------|
| Connexion | `/auth-login` | Formulaire de connexion | Public |
| Inscription | `/auth-signup` | Création de compte | Public |
| Mot de passe oublié | `/auth-forgot` | Réinitialisation | Public |
| Démonstration | `/auth-demo` | Tableau de bord de test | Protégée |
| Dashboard | `/dashboard-projects` | Interface principale | Protégée |

## 🔧 Fonctionnalités Clés

### ✅ Sécurité
- **JWT** avec expiration automatique
- **Bcrypt** pour le hachage des mots de passe
- **Validation Zod** côté client et serveur
- **Rate limiting** anti-brute force
- **Protection CSRF/XSS**

### ✅ Expérience Utilisateur
- **Validation en temps réel** des formulaires
- **Messages d'erreur** clairs et localisés
- **Indicateurs de chargement** animés
- **Notifications toast** pour les actions
- **Design responsive** mobile-first

### ✅ Gestion des États
- **Contexte React** pour l'authentification
- **Persistance** avec localStorage
- **Refresh automatique** des données
- **Protection des routes** automatique

## 🛡️ Critères de Mot de Passe

Pour créer un compte, le mot de passe doit contenir :
- **8 caractères minimum**
- **1 majuscule** (A-Z)
- **1 minuscule** (a-z)
- **1 chiffre** (0-9)
- **1 caractère spécial** (!@#$%^&*...)

## 🔄 Flux d'Authentification

### Connexion
1. Saisie email/mot de passe
2. Validation côté client
3. Envoi sécurisé vers API
4. Vérification en base
5. Génération token JWT
6. Stockage local et redirection

### Inscription
1. Formulaire complet
2. Validation stricte du mot de passe
3. Vérification unicité email
4. Hachage sécurisé du mot de passe
5. Création utilisateur
6. Connexion automatique

### Réinitialisation
1. Saisie de l'email
2. Génération token temporaire
3. Envoi email (simulé en dev)
4. Lien de réinitialisation
5. Nouveau mot de passe

## 🎨 Personnalisation

### Thème et Couleurs
Le système utilise le design system existant de Xpulse :
- **Couleurs** : Variables CSS personnalisables
- **Composants** : Réutilisation des éléments existants
- **Responsive** : Breakpoints Tailwind
- **Mode sombre** : Support automatique

### Messages et Textes
Tous les textes sont en français et facilement modifiables :
- **Validation** : Messages d'erreur dans les schémas Zod
- **Interface** : Textes dans les composants React
- **Notifications** : Messages toast personnalisables

## 🔍 Débogage

### Logs de Développement
```bash
# Tokens de réinitialisation (console)
# Vérifiez la console pour les liens de test

# Erreurs d'authentification
# Consultez les DevTools Network pour les détails API
```

### Problèmes Courants

**Erreur "Token invalide"**
- Vérifiez que JWT_SECRET est défini
- Le token peut avoir expiré (7 jours par défaut)

**Problème de CORS**
- Vérifiez ALLOWED_ORIGINS dans .env.local
- Assurez-vous que l'URL correspond

**Erreur de validation**
- Vérifiez les critères de mot de passe
- Consultez les messages d'erreur détaillés

## 🚀 Déploiement

### Variables d'Environnement Production
```env
JWT_SECRET=your-production-secret-minimum-32-characters
JWT_EXPIRES_IN=7d
NEXT_PUBLIC_BASE_URL=https://your-domain.com
SMTP_HOST=your-smtp-server
SMTP_USER=your-email
SMTP_PASS=your-password
```

### Checklist de Sécurité
- [ ] JWT_SECRET unique et complexe
- [ ] HTTPS activé en production
- [ ] Variables d'environnement sécurisées
- [ ] Base de données réelle configurée
- [ ] Service d'email configuré
- [ ] Monitoring et logs activés

## 📚 API Endpoints

### Authentification
```
POST /api/auth/login      # Connexion
POST /api/auth/register   # Inscription
POST /api/auth/reset-password # Réinitialisation
GET  /api/auth/me         # Profil utilisateur
```

### Exemples de Requêtes

**Connexion**
```json
POST /api/auth/login
{
  "email": "admin@xpulse.com",
  "password": "Admin123!",
  "rememberMe": true
}
```

**Inscription**
```json
POST /api/auth/register
{
  "email": "nouveau@example.com",
  "password": "MonMotDePasse123!",
  "firstName": "Jean",
  "lastName": "Dupont",
  "acceptTerms": true
}
```

## 🤝 Contribution

### Structure du Code
- **Types** : `src/types/auth.ts`
- **Utilitaires** : `src/utils/auth.ts`
- **Contexte** : `src/context/AuthContext.tsx`
- **Composants** : `src/components/auth/`
- **Pages** : `src/pages/auth-*.tsx`
- **API** : `src/pages/api/auth/`

### Standards de Code
- **TypeScript** strict activé
- **ESLint** pour la qualité
- **Prettier** pour le formatage
- **Commentaires** en français
- **Nommage** explicite et cohérent

---

**Système prêt à l'emploi ! 🎉**

Pour toute question ou support, consultez la documentation complète dans `AUTHENTICATION_SYSTEM.md`.

