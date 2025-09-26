import type { NextApiRequest, NextApiResponse } from 'next';
import { dbUtils } from '@/utils/database';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    console.log('Testing database...');
    
    // Test des statistiques
    const stats = dbUtils.getStats();
    console.log('Database stats:', stats);
    
    // Test de recherche d'utilisateur admin
    const adminUser = await dbUtils.findUserByEmail('admin@xpulse.com');
    console.log('Admin user found:', adminUser ? 'Yes' : 'No');
    
    // Test de recherche d'utilisateur test
    const testUser = await dbUtils.findUserByEmail('test@example.com');
    console.log('Test user found:', testUser ? 'Yes' : 'No');
    
    return res.status(200).json({
      success: true,
      stats,
      adminUser: adminUser ? {
        id: adminUser.id,
        email: adminUser.email,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: adminUser.role,
        isEmailVerified: adminUser.isEmailVerified
      } : null,
      testUser: testUser ? {
        id: testUser.id,
        email: testUser.email,
        firstName: testUser.firstName,
        lastName: testUser.lastName,
        role: testUser.role,
        isEmailVerified: testUser.isEmailVerified
      } : null
    });
    
  } catch (error) {
    console.error('Database test error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

