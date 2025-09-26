import type { NextApiRequest, NextApiResponse } from 'next';
import { withAuth, withSecurityHeaders, withMethods, compose } from '@/utils/middleware';
import type { AuthenticatedRequest } from '@/utils/middleware';

/**
 * 📋 API Protégée - Gestion des Éléments
 * 
 * Cette API démontre un service web complet accessible uniquement
 * aux utilisateurs authentifiés. Elle implémente un CRUD basique
 * avec différents niveaux d'accès selon les rôles.
 * 
 * 🔒 Sécurité multicouche :
 * - Authentification JWT obligatoire
 * - Contrôle d'accès basé sur les rôles (RBAC)
 * - Validation des méthodes HTTP
 * - Protection contre les injections
 * - Audit trail complet
 * 
 * 🎭 Gestion des rôles :
 * - 👤 Users : Lecture seule de leurs éléments
 * - 👑 Admins : Accès complet (CRUD) à tous les éléments
 * 
 * 📊 Fonctionnalités :
 * - GET : Liste des éléments (filtrée par rôle)
 * - POST : Création d'éléments (admins uniquement)
 * - PUT : Modification d'éléments (admins uniquement)
 * - DELETE : Suppression d'éléments (admins uniquement)
 */

// 🏷️ Interface pour un élément de la liste
interface Item {
  id: string;
  title: string;
  description: string;
  category: 'work' | 'personal' | 'project' | 'idea';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in-progress' | 'completed' | 'archived';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

// 📦 Interface pour la réponse de l'API
interface ItemsResponse {
  success: boolean;
  message: string;
  items?: Item[];
  item?: Item;
  total?: number;
  userRole?: string;
  error?: string;
}

// 🗄️ Base de données simulée des éléments (en production, utilisez une vraie DB)
let itemsDatabase: Item[] = [
  {
    id: 'item_001',
    title: '🚀 Finaliser le système d\'authentification',
    description: 'Compléter l\'implémentation JWT avec toutes les fonctionnalités de sécurité',
    category: 'work',
    priority: 'high',
    status: 'in-progress',
    createdBy: 'admin_001',
    createdAt: new Date(Date.now() - 86400000).toISOString(), // Il y a 1 jour
    updatedAt: new Date().toISOString(),
    tags: ['sécurité', 'jwt', 'authentification', 'urgent']
  },
  {
    id: 'item_002',
    title: '📚 Documenter l\'API complète',
    description: 'Créer une documentation détaillée pour tous les endpoints avec exemples',
    category: 'work',
    priority: 'medium',
    status: 'todo',
    createdBy: 'admin_001',
    createdAt: new Date(Date.now() - 172800000).toISOString(), // Il y a 2 jours
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
    tags: ['documentation', 'api', 'développement']
  },
  {
    id: 'item_003',
    title: '🎨 Améliorer l\'interface utilisateur',
    description: 'Optimiser l\'UX/UI avec des animations fluides et un design moderne',
    category: 'project',
    priority: 'medium',
    status: 'completed',
    createdBy: 'user_001',
    createdAt: new Date(Date.now() - 259200000).toISOString(), // Il y a 3 jours
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    tags: ['ui', 'ux', 'design', 'animations']
  },
  {
    id: 'item_004',
    title: '🔧 Optimiser les performances',
    description: 'Analyser et améliorer les temps de chargement de l\'application',
    category: 'work',
    priority: 'low',
    status: 'todo',
    createdBy: 'user_001',
    createdAt: new Date(Date.now() - 345600000).toISOString(), // Il y a 4 jours
    updatedAt: new Date(Date.now() - 345600000).toISOString(),
    tags: ['performance', 'optimisation', 'technique']
  }
];

/**
 * 🛡️ Handler principal de l'API des éléments
 * 
 * Gère toutes les opérations CRUD avec contrôle d'accès basé sur les rôles
 */
async function itemsHandler(
  req: AuthenticatedRequest,
  res: NextApiResponse<ItemsResponse>
) {
  const { method } = req;
  const user = req.user;

  console.log(`📋 Requête ${method} sur /api/protected/items par ${user.email} (${user.role})`);

  try {
    switch (method) {
      case 'GET':
        return await handleGetItems(req, res);
      case 'POST':
        return await handleCreateItem(req, res);
      case 'PUT':
        return await handleUpdateItem(req, res);
      case 'DELETE':
        return await handleDeleteItem(req, res);
      default:
        return res.status(405).json({
          success: false,
          message: `Méthode ${method} non supportée`,
        });
    }
  } catch (error) {
    console.error('💥 Erreur dans itemsHandler:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    });
  }
}

/**
 * 📖 GET - Récupération des éléments avec filtrage par rôle
 */
async function handleGetItems(
  req: AuthenticatedRequest,
  res: NextApiResponse<ItemsResponse>
) {
  const user = req.user;
  
  // 🎭 Filtrage basé sur le rôle utilisateur
  let filteredItems: Item[];
  
  if (user.role === 'admin') {
    // 👑 Les admins voient tous les éléments
    filteredItems = itemsDatabase;
    console.log(`👑 Admin ${user.email} accède à tous les éléments (${itemsDatabase.length})`);
  } else {
    // 👤 Les utilisateurs ne voient que leurs propres éléments
    filteredItems = itemsDatabase.filter(item => item.createdBy === user.id);
    console.log(`👤 User ${user.email} accède à ses éléments (${filteredItems.length})`);
  }

  // 📊 Tri par date de mise à jour (plus récent en premier)
  filteredItems.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return res.status(200).json({
    success: true,
    message: `${filteredItems.length} élément(s) récupéré(s) avec succès`,
    items: filteredItems,
    total: filteredItems.length,
    userRole: user.role,
  });
}

/**
 * ➕ POST - Création d'un nouvel élément (admins uniquement)
 */
async function handleCreateItem(
  req: AuthenticatedRequest,
  res: NextApiResponse<ItemsResponse>
) {
  const user = req.user;

  // 🚫 Vérification des permissions (admins uniquement)
  if (user.role !== 'admin') {
    console.warn(`🚫 Tentative de création d'élément refusée pour ${user.email} (role: ${user.role})`);
    return res.status(403).json({
      success: false,
      message: 'Accès refusé : Seuls les administrateurs peuvent créer des éléments',
    });
  }

  const { title, description, category, priority, tags } = req.body;

  // ✅ Validation des données d'entrée
  if (!title || !description) {
    return res.status(400).json({
      success: false,
      message: 'Titre et description sont obligatoires',
    });
  }

  // 🆕 Création du nouvel élément
  const newItem: Item = {
    id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: title.trim(),
    description: description.trim(),
    category: category || 'work',
    priority: priority || 'medium',
    status: 'todo',
    createdBy: user.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: Array.isArray(tags) ? tags : [],
  };

  // 💾 Ajout à la base de données simulée
  itemsDatabase.push(newItem);

  console.log(`✅ Nouvel élément créé par ${user.email}: "${newItem.title}"`);

  return res.status(201).json({
    success: true,
    message: 'Élément créé avec succès !',
    item: newItem,
  });
}

/**
 * ✏️ PUT - Modification d'un élément (admins uniquement)
 */
async function handleUpdateItem(
  req: AuthenticatedRequest,
  res: NextApiResponse<ItemsResponse>
) {
  const user = req.user;

  // 🚫 Vérification des permissions (admins uniquement)
  if (user.role !== 'admin') {
    console.warn(`🚫 Tentative de modification d'élément refusée pour ${user.email}`);
    return res.status(403).json({
      success: false,
      message: 'Accès refusé : Seuls les administrateurs peuvent modifier des éléments',
    });
  }

  const { id, ...updates } = req.body;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'ID de l\'élément requis',
    });
  }

  // 🔍 Recherche de l'élément à modifier
  const itemIndex = itemsDatabase.findIndex(item => item.id === id);
  
  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Élément non trouvé',
    });
  }

  // ✏️ Mise à jour de l'élément
  const updatedItem = {
    ...itemsDatabase[itemIndex],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  itemsDatabase[itemIndex] = updatedItem;

  console.log(`✏️ Élément modifié par ${user.email}: "${updatedItem.title}"`);

  return res.status(200).json({
    success: true,
    message: 'Élément modifié avec succès !',
    item: updatedItem,
  });
}

/**
 * 🗑️ DELETE - Suppression d'un élément (admins uniquement)
 */
async function handleDeleteItem(
  req: AuthenticatedRequest,
  res: NextApiResponse<ItemsResponse>
) {
  const user = req.user;

  // 🚫 Vérification des permissions (admins uniquement)
  if (user.role !== 'admin') {
    console.warn(`🚫 Tentative de suppression d'élément refusée pour ${user.email}`);
    return res.status(403).json({
      success: false,
      message: 'Accès refusé : Seuls les administrateurs peuvent supprimer des éléments',
    });
  }

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'ID de l\'élément requis dans l\'URL',
    });
  }

  // 🔍 Recherche de l'élément à supprimer
  const itemIndex = itemsDatabase.findIndex(item => item.id === id);
  
  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Élément non trouvé',
    });
  }

  // 🗑️ Suppression de l'élément
  const deletedItem = itemsDatabase.splice(itemIndex, 1)[0];

  console.log(`🗑️ Élément supprimé par ${user.email}: "${deletedItem.title}"`);

  return res.status(200).json({
    success: true,
    message: 'Élément supprimé avec succès !',
    item: deletedItem,
  });
}

/**
 * 🔧 Export du handler avec tous les middlewares de sécurité
 * 
 * Cette composition garantit une sécurité maximale :
 * 1. En-têtes de sécurité HTTP
 * 2. Validation des méthodes autorisées
 * 3. Authentification JWT obligatoire
 * 4. Contrôle d'accès basé sur les rôles
 */
export default compose(
  withSecurityHeaders,
  withMethods(['GET', 'POST', 'PUT', 'DELETE']),
  withAuth
)(itemsHandler);

