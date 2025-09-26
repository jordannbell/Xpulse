// Simulation d'une base de données en mémoire pour la démonstration
// En production, vous devriez utiliser une vraie base de données (PostgreSQL, MongoDB, etc.)

import type { User } from '@/types/auth';
import { hashPassword } from './auth';

// Interface pour les données utilisateur stockées
interface StoredUser extends Omit<User, 'id'> {
  id: string;
  hashedPassword: string;
}

// Base de données simulée en mémoire
class InMemoryDatabase {
  private users: Map<string, StoredUser> = new Map();
  private usersByEmail: Map<string, string> = new Map(); // email -> userId
  private initialized = false;

  constructor() {
    // Initialisation avec un utilisateur admin par défaut
    this.initializeDefaultUsers();
  }

  private async initializeDefaultUsers() {
    if (this.initialized) return;
    const adminUser: StoredUser = {
      id: 'admin_001',
      email: 'admin@xpulse.com',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      isEmailVerified: true,
      hashedPassword: await hashPassword('Admin123!'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.users.set(adminUser.id, adminUser);
    this.usersByEmail.set(adminUser.email, adminUser.id);

    const testUser: StoredUser = {
      id: 'user_001',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'user',
      isEmailVerified: true,
      hashedPassword: await hashPassword('Test123!'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.users.set(testUser.id, testUser);
    this.usersByEmail.set(testUser.email, testUser.id);
    
    this.initialized = true;
  }

  // Créer un nouvel utilisateur
  async createUser(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<User> {
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const hashedPassword = await hashPassword(userData.password);
    
    const newUser: StoredUser = {
      id: userId,
      email: userData.email.toLowerCase(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: 'user',
      isEmailVerified: false,
      hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.users.set(userId, newUser);
    this.usersByEmail.set(newUser.email, userId);

    // Retourner l'utilisateur sans le mot de passe
    const { hashedPassword: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  // Trouver un utilisateur par email
  async findUserByEmail(email: string): Promise<(User & { hashedPassword: string }) | null> {
    await this.initializeDefaultUsers();
    const userId = this.usersByEmail.get(email.toLowerCase());
    if (!userId) return null;

    const user = this.users.get(userId);
    return user || null;
  }

  // Trouver un utilisateur par ID
  async findUserById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;

    const { hashedPassword: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Vérifier si un email existe déjà
  async emailExists(email: string): Promise<boolean> {
    await this.initializeDefaultUsers();
    return this.usersByEmail.has(email.toLowerCase());
  }

  // Mettre à jour un utilisateur
  async updateUser(id: string, updates: Partial<Omit<StoredUser, 'id' | 'createdAt'>>): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;

    const updatedUser: StoredUser = {
      ...user,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.users.set(id, updatedUser);

    // Si l'email a changé, mettre à jour l'index
    if (updates.email && updates.email !== user.email) {
      this.usersByEmail.delete(user.email);
      this.usersByEmail.set(updates.email.toLowerCase(), id);
    }

    const { hashedPassword: _, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  // Supprimer un utilisateur
  async deleteUser(id: string): Promise<boolean> {
    const user = this.users.get(id);
    if (!user) return false;

    this.users.delete(id);
    this.usersByEmail.delete(user.email);
    return true;
  }

  // Obtenir tous les utilisateurs (pour l'administration)
  async getAllUsers(): Promise<User[]> {
    const users: User[] = [];
    const userValues = Array.from(this.users.values());
    for (const user of userValues) {
      const { hashedPassword: _, ...userWithoutPassword } = user;
      users.push(userWithoutPassword);
    }
    return users;
  }

  // Statistiques de la base de données
  getStats() {
    return {
      totalUsers: this.users.size,
      verifiedUsers: Array.from(this.users.values()).filter(u => u.isEmailVerified).length,
      adminUsers: Array.from(this.users.values()).filter(u => u.role === 'admin').length,
    };
  }
}

// Instance singleton de la base de données
export const database = new InMemoryDatabase();

// Fonctions utilitaires pour l'API
export const dbUtils = {
  // Créer un utilisateur
  createUser: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => database.createUser(userData),

  // Authentifier un utilisateur
  findUserByEmail: (email: string) => database.findUserByEmail(email),

  // Trouver un utilisateur par ID
  findUserById: (id: string) => database.findUserById(id),

  // Vérifier si un email existe
  emailExists: (email: string) => database.emailExists(email),

  // Mettre à jour un utilisateur
  updateUser: (id: string, updates: any) => database.updateUser(id, updates),

  // Supprimer un utilisateur
  deleteUser: (id: string) => database.deleteUser(id),

  // Obtenir tous les utilisateurs
  getAllUsers: () => database.getAllUsers(),

  // Statistiques
  getStats: () => database.getStats(),
};
