/**
 * 🛡️ Page de Démonstration des APIs Protégées
 * 
 * Cette page démontre l'utilisation complète des services web sécurisés
 * accessibles uniquement aux utilisateurs authentifiés. Elle illustre :
 * 
 * 🔒 Sécurité en action :
 * - Accès conditionnel basé sur l'authentification
 * - Gestion des rôles utilisateur (admin vs user)
 * - Appels d'API avec tokens JWT
 * - Gestion d'erreurs sécurisée
 * 
 * 🎯 Fonctionnalités démontrées :
 * - Récupération du profil utilisateur
 * - Gestion d'une liste d'éléments avec CRUD
 * - Interface différenciée selon les permissions
 * - Feedback utilisateur en temps réel
 */

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import UserMenu from '@/components/auth/UserMenu';
import { useAuth } from '@/context/AuthContext';
import MinimalLayout from '@/layouts/Minimal';
import Card from '@/components/elements/base/card/Card';
import Button from '@/components/elements/base/button/Button';
import Input from '@/components/elements/form/input/Input';
import toast from 'react-hot-toast';

// 🏷️ Interfaces TypeScript pour une meilleure sécurité de type
interface UserProfile {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'admin' | 'user';
    isEmailVerified: boolean;
    createdAt: string;
    updatedAt: string;
  };
  stats: {
    loginCount: number;
    lastLoginAt: string;
    accountAge: string;
    sessionsActive: number;
  };
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    notifications: boolean;
    twoFactorEnabled: boolean;
  };
  security: {
    passwordLastChanged: string;
    loginAttempts: number;
    trustedDevices: number;
  };
}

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

/**
 * 🎭 Composant Principal de la Page Protégée
 * 
 * Ce composant est automatiquement protégé par ProtectedRoute
 * et ne s'affiche que pour les utilisateurs authentifiés.
 */
function ProtectedDemoPage() {
  // 🎣 Hooks pour la gestion d'état
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  
  // 📝 État pour le formulaire de création d'élément
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    category: 'work' as const,
    priority: 'medium' as const,
  });

  // 🚀 Chargement initial des données au montage du composant
  useEffect(() => {
    loadInitialData();
  }, []);

  /**
   * 📊 Chargement des Données Initiales
   * 
   * Récupère le profil utilisateur et la liste des éléments
   * en parallèle pour optimiser les performances.
   */
  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // 🔑 Récupération du token d'authentification
      const token = localStorage.getItem('auth_token');
      if (!token) {
        toast.error('Token d\'authentification manquant');
        return;
      }

      // 📡 Appels API en parallèle pour de meilleures performances
      const [profileResponse, itemsResponse] = await Promise.all([
        fetch('/api/protected/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
        fetch('/api/protected/items', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })
      ]);

      // 🔍 Vérification des réponses et traitement des données
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        if (profileData.success) {
          setProfile(profileData.profile);
          console.log('✅ Profil chargé avec succès');
        }
      } else {
        console.warn('⚠️ Erreur lors du chargement du profil:', profileResponse.status);
      }

      if (itemsResponse.ok) {
        const itemsData = await itemsResponse.json();
        if (itemsData.success) {
          setItems(itemsData.items || []);
          console.log(`✅ ${itemsData.items?.length || 0} éléments chargés`);
        }
      } else {
        console.warn('⚠️ Erreur lors du chargement des éléments:', itemsResponse.status);
      }

    } catch (error) {
      console.error('💥 Erreur lors du chargement initial:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  /**
   * ➕ Création d'un Nouvel Élément
   * 
   * Fonction disponible uniquement pour les administrateurs.
   * Démontre la gestion des permissions côté client.
   */
  const createItem = async () => {
    // 🚫 Vérification des permissions côté client
    if (user?.role !== 'admin') {
      toast.error('Seuls les administrateurs peuvent créer des éléments');
      return;
    }

    // ✅ Validation des données
    if (!newItem.title.trim() || !newItem.description.trim()) {
      toast.error('Titre et description sont obligatoires');
      return;
    }

    try {
      setCreating(true);
      
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/protected/items', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newItem),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // 🎉 Succès : mise à jour de la liste et reset du formulaire
        setItems(prev => [data.item, ...prev]);
        setNewItem({ title: '', description: '', category: 'work', priority: 'medium' });
        toast.success('Élément créé avec succès !');
        console.log('✅ Nouvel élément créé:', data.item.title);
      } else {
        toast.error(data.message || 'Erreur lors de la création');
      }

    } catch (error) {
      console.error('💥 Erreur lors de la création:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setCreating(false);
    }
  };

  /**
   * 🎨 Fonction utilitaire pour les couleurs de priorité
   */
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  /**
   * 🎨 Fonction utilitaire pour les couleurs de statut
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'todo': return 'text-gray-600 bg-gray-100';
      case 'archived': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // 🔄 Affichage du loader pendant le chargement initial
  if (loading) {
    return (
      <MinimalLayout title="Chargement..." color="muted">
        <main className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
            <p className="text-muted-500">Chargement des données sécurisées...</p>
          </div>
        </main>
      </MinimalLayout>
    );
  }

  return (
    <MinimalLayout title="APIs Protégées - Démonstration" color="muted">
      <Head>
        <title>Démonstration des APIs Protégées - Xpulse</title>
        <meta name="description" content="Démonstration des services web sécurisés accessibles aux utilisateurs authentifiés" />
      </Head>

      <main className="min-h-screen bg-muted-50 dark:bg-muted-900">
        {/* 🎯 En-tête avec menu utilisateur */}
        <header className="bg-white dark:bg-muted-800 shadow-sm border-b border-muted-200 dark:border-muted-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-muted-800 dark:text-muted-100">
                  🛡️ APIs Protégées - Démonstration
                </h1>
              </div>
              <UserMenu />
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* 👤 Section Profil Utilisateur */}
            <div className="lg:col-span-1">
              <Card shape="smooth" color="contrast" className="p-6">
                <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
                  👤 Profil Utilisateur
                </h2>
                
                {profile ? (
                  <div className="space-y-4">
                    {/* Informations de base */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium">
                        {profile.user.firstName.charAt(0)}{profile.user.lastName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-muted-800 dark:text-muted-100">
                          {profile.user.firstName} {profile.user.lastName}
                        </p>
                        <p className="text-sm text-muted-500">{profile.user.email}</p>
                      </div>
                    </div>

                    {/* Statistiques */}
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="text-center p-3 bg-muted-50 dark:bg-muted-800 rounded-lg">
                        <p className="text-2xl font-bold text-primary-600">{profile.stats.loginCount}</p>
                        <p className="text-xs text-muted-500">Connexions</p>
                      </div>
                      <div className="text-center p-3 bg-muted-50 dark:bg-muted-800 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{profile.stats.sessionsActive}</p>
                        <p className="text-xs text-muted-500">Sessions</p>
                      </div>
                    </div>

                    {/* Informations détaillées */}
                    <div className="pt-4 space-y-2 text-sm">
                      <p><strong>Âge du compte :</strong> {profile.stats.accountAge}</p>
                      <p><strong>Rôle :</strong> 
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          profile.user.role === 'admin' 
                            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        }`}>
                          {profile.user.role === 'admin' ? '👑 Administrateur' : '👤 Utilisateur'}
                        </span>
                      </p>
                      <p><strong>2FA :</strong> 
                        <span className={`ml-2 ${profile.preferences.twoFactorEnabled ? 'text-green-600' : 'text-orange-600'}`}>
                          {profile.preferences.twoFactorEnabled ? '✅ Activé' : '⚠️ Désactivé'}
                        </span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-500">Impossible de charger le profil</p>
                  </div>
                )}
              </Card>
            </div>

            {/* 📋 Section Gestion des Éléments */}
            <div className="lg:col-span-2">
              <Card shape="smooth" color="contrast" className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100">
                    📋 Gestion des Éléments
                  </h2>
                  <span className="text-sm text-muted-500">
                    {items.length} élément{items.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* 🔧 Formulaire de création (admins uniquement) */}
                {user?.role === 'admin' && (
                  <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-3">
                      ➕ Créer un nouvel élément (Admin uniquement)
                    </h3>
                    <div className="space-y-3">
                      <Input
                        placeholder="Titre de l'élément"
                        value={newItem.title}
                        onChange={(e) => setNewItem(prev => ({ ...prev, title: e.target.value }))}
                      />
                      <Input
                        placeholder="Description détaillée"
                        value={newItem.description}
                        onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                      />
                      <div className="flex gap-2">
                        <select
                          className="flex-1 px-3 py-2 border border-muted-200 rounded-lg"
                          value={newItem.category}
                          onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value as any }))}
                        >
                          <option value="work">🏢 Travail</option>
                          <option value="personal">👤 Personnel</option>
                          <option value="project">🚀 Projet</option>
                          <option value="idea">💡 Idée</option>
                        </select>
                        <select
                          className="flex-1 px-3 py-2 border border-muted-200 rounded-lg"
                          value={newItem.priority}
                          onChange={(e) => setNewItem(prev => ({ ...prev, priority: e.target.value as any }))}
                        >
                          <option value="low">🟢 Faible</option>
                          <option value="medium">🟡 Moyenne</option>
                          <option value="high">🟠 Haute</option>
                          <option value="urgent">🔴 Urgente</option>
                        </select>
                      </div>
                      <Button
                        onClick={createItem}
                        disabled={creating || !newItem.title.trim() || !newItem.description.trim()}
                        color="primary"
                        variant="solid"
                        className="w-full"
                      >
                        {creating ? 'Création...' : 'Créer l\'élément'}
                      </Button>
                    </div>
                  </div>
                )}

                {/* 📝 Liste des éléments */}
                <div className="space-y-4">
                  {items.length > 0 ? (
                    items.map((item) => (
                      <div key={item.id} className="p-4 border border-muted-200 dark:border-muted-700 rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-muted-800 dark:text-muted-100">
                            {item.title}
                          </h3>
                          <div className="flex gap-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(item.priority)}`}>
                              {item.priority}
                            </span>
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-600 dark:text-muted-400 mb-3">
                          {item.description}
                        </p>
                        <div className="flex justify-between items-center text-xs text-muted-500">
                          <span>📁 {item.category}</span>
                          <span>🕒 {new Date(item.updatedAt).toLocaleDateString('fr-FR')}</span>
                        </div>
                        {item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {item.tags.map((tag, index) => (
                              <span key={index} className="px-2 py-1 text-xs bg-muted-100 dark:bg-muted-800 text-muted-600 dark:text-muted-400 rounded">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">📋</div>
                      <p className="text-muted-500 mb-2">Aucun élément trouvé</p>
                      <p className="text-sm text-muted-400">
                        {user?.role === 'admin' 
                          ? 'Créez votre premier élément avec le formulaire ci-dessus'
                          : 'Les éléments créés par les administrateurs apparaîtront ici'
                        }
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* 🔒 Section Informations de Sécurité */}
          <Card shape="smooth" color="contrast" className="p-6 mt-8">
            <h2 className="text-lg font-semibold text-muted-800 dark:text-muted-100 mb-4">
              🔒 Sécurité des APIs Démontrée
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-green-600 text-xl">🔐</span>
                </div>
                <h3 className="font-medium text-muted-800 dark:text-muted-100">JWT Sécurisé</h3>
                <p className="text-sm text-muted-500">Tokens signés et vérifiés</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 text-xl">🛡️</span>
                </div>
                <h3 className="font-medium text-muted-800 dark:text-muted-100">RBAC</h3>
                <p className="text-sm text-muted-500">Contrôle d'accès par rôles</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-purple-600 text-xl">🔍</span>
                </div>
                <h3 className="font-medium text-muted-800 dark:text-muted-100">Validation</h3>
                <p className="text-sm text-muted-500">Données validées côté serveur</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-orange-600 text-xl">📊</span>
                </div>
                <h3 className="font-medium text-muted-800 dark:text-muted-100">Audit</h3>
                <p className="text-sm text-muted-500">Logs de sécurité complets</p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </MinimalLayout>
  );
}

/**
 * 🔧 Export du composant avec protection d'authentification
 * 
 * ProtectedRoute s'assure que seuls les utilisateurs authentifiés
 * peuvent accéder à cette page et ses APIs sécurisées.
 */
export default function ProtectedDemo() {
  return (
    <ProtectedRoute>
      <ProtectedDemoPage />
    </ProtectedRoute>
  );
}

