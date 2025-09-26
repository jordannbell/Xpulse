import React, { useState } from 'react';
import { dbUtils } from '@/utils/database';
import { verifyPassword } from '@/utils/auth';

export default function TestAuth() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      console.log('Testing login for:', email);
      
      // Rechercher l'utilisateur
      const user = await dbUtils.findUserByEmail(email);
      console.log('User found:', user ? 'Yes' : 'No');
      
      if (!user) {
        setResult(`❌ Utilisateur non trouvé pour ${email}`);
        return;
      }
      
      // Vérifier le mot de passe
      const isValid = await verifyPassword(password, user.hashedPassword);
      console.log('Password valid:', isValid);
      
      if (isValid) {
        setResult(`✅ Connexion réussie pour ${user.firstName} ${user.lastName} (${user.role})`);
      } else {
        setResult(`❌ Mot de passe incorrect pour ${email}`);
      }
    } catch (error) {
      console.error('Test error:', error);
      setResult(`❌ Erreur: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testDatabase = async () => {
    setLoading(true);
    try {
      const stats = dbUtils.getStats();
      console.log('Database stats:', stats);
      setResult(`📊 Base de données: ${stats.totalUsers} utilisateurs, ${stats.verifiedUsers} vérifiés, ${stats.adminUsers} admins`);
    } catch (error) {
      console.error('Database test error:', error);
      setResult(`❌ Erreur base de données: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6">🔧 Test du Système d'Authentification</h1>
        
        <div className="space-y-4">
          <button
            onClick={() => testDatabase()}
            disabled={loading}
            className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Test en cours...' : 'Tester la Base de Données'}
          </button>
          
          <button
            onClick={() => testLogin('admin@xpulse.com', 'Admin123!')}
            disabled={loading}
            className="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? 'Test en cours...' : 'Tester Admin (admin@xpulse.com / Admin123!)'}
          </button>
          
          <button
            onClick={() => testLogin('test@example.com', 'Test123!')}
            disabled={loading}
            className="w-full bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:opacity-50"
          >
            {loading ? 'Test en cours...' : 'Tester User (test@example.com / Test123!)'}
          </button>
          
          <button
            onClick={() => testLogin('admin@xpulse.com', 'WrongPassword')}
            disabled={loading}
            className="w-full bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:opacity-50"
          >
            {loading ? 'Test en cours...' : 'Tester Mauvais Mot de Passe'}
          </button>
        </div>
        
        {result && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Résultat du Test:</h3>
            <p className="text-sm font-mono">{result}</p>
          </div>
        )}
        
        <div className="mt-6 text-sm text-gray-600">
          <p><strong>Instructions:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>Ouvrez la console du navigateur (F12) pour voir les logs détaillés</li>
            <li>Testez chaque bouton pour vérifier le fonctionnement</li>
            <li>La base de données est simulée en mémoire</li>
          </ul>
        </div>
        
        <div className="mt-4 text-center">
          <a href="/auth-login" className="text-blue-500 hover:underline">
            → Aller à la page de connexion
          </a>
        </div>
      </div>
    </div>
  );
}

