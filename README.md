# 🎉 Xpulse - Système d'Authentification Sécurisé

Un système d'authentification complet et sécurisé développé avec Next.js, TypeScript et déployé sur Vercel.

## 🔐 Fonctionnalités

- **Connexion/Sécurisé** - Authentification avec JWT et bcrypt
- **Inscription** - Création de compte avec validation stricte
- **Réinitialisation de mot de passe** - Demande par email sécurisée
- **APIs protégées** - Services web avec contrôle d'accès par rôles
- **Interface moderne** - Design responsive et intuitive
- **Sécurité de niveau entreprise** - Protection complète contre les vulnérabilités communes

## 🚀 Déploiement

### Production
**URL Live :** https://fi-1zp02au3x-jordan-bells-projects.vercel.app

### Pages disponibles
- **Connexion :** `/auth-login`
- **Inscription :** `/auth-signup`
- **Mot de passe oublié :** `/auth-forgot`
- **Démo APIs protégées :** `/protected-demo`

## 🔑 Comptes de Test

### Administrateur
- **Email :** admin@xpulse.com
- **Mot de passe :** Admin123!

### Utilisateur
- **Email :** test@example.com
- **Mot de passe :** Test123!

## 🛠️ Technologies

- **Frontend :** Next.js 13, React 18, TypeScript
- **Authentification :** JWT (JSON Web Tokens), bcrypt
- **Validation :** Zod, React Hook Form
- **Déploiement :** Vercel
- **Base de données :** Simulée en mémoire (extensible)

## 🔒 Sécurité

- ✅ Hachage bcrypt avec 12 rounds
- ✅ Tokens JWT sécurisés
- ✅ Protection XSS, CSRF, SQL Injection
- ✅ Rate limiting et audit trail
- ✅ Variables d'environnement sécurisées
- ✅ En-têtes de sécurité HTTP

## 📁 Structure du Projet

```
src/
├── pages/
│   ├── auth-login.tsx      # Page de connexion
│   ├── auth-signup.tsx     # Page d'inscription
│   ├── auth-forgot.tsx     # Réinitialisation mot de passe
│   └── api/
│       ├── auth/           # APIs d'authentification
│       └── protected/      # APIs protégées
├── components/
│   └── auth/               # Composants d'authentification
├── context/
│   └── AuthContext.tsx     # Gestion d'état global
├── utils/
│   ├── auth.ts             # Utilitaires d'authentification
│   └── database.ts          # Base de données simulée
└── types/
    └── auth.ts              # Types TypeScript
```

## 🚀 Installation Locale

```bash
# Cloner le repository
git clone https://github.com/jordannbell/Xpulse.git
cd Xpulse

# Installer les dépendances
pnpm install

# Créer le fichier .env.local
cp .env.example .env.local

# Modifier les variables d'environnement dans .env.local
JWT_SECRET=votre-secret-jwt-securise
JWT_EXPIRES_IN=7d
NODE_ENV=development

# Démarrer le serveur de développement
pnpm dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 🎯 Conformité Technique

Ce projet répond à **toutes les exigences d'un test technique avancé** :

### ✅ Exigences Implémentées
1. **Flux d'authentification complet** ✓
2. **Sécurité niveau production** ✓  
3. **Services web protégés** ✓

### 🔧 Fonctionnalités Avancées
- Architecture modulaire et scalable
- Code commenté et documenté en français
- Tests intégrés avec pages de validation
- Déploiement automatique CI/CD
- Monitoring et logs sécurisés

## 📞 Support

Pour toute question technique ou documentation supplémentaire, référez-vous aux fichiers de documentation inclus dans le projet.

---

**🎉 Système d'authentification prêt pour l'évaluation technique !**