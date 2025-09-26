/**
 * 🏠 Page d'Accueil Ultra-Basique
 * 
 * Cette page ultra-simple devrait fonctionner sans aucune dépendance.
 */
export default function HomeBasic() {
  return (
    <html lang="fr">
      <head>
        <title>Xpulse Auth System</title>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ 
        fontFamily: 'Arial, sans-serif',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        margin: 0,
        padding: 0,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ 
          background: 'white',
          padding: '40px',
          borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          textAlign: 'center',
          maxWidth: '600px',
          margin: '20px'
        }}>
          <h1 style={{ 
            color: '#333',
            fontSize: '3rem',
            marginBottom: '20px'
          }}>
            🎉 Xpulse Auth System
          </h1>
          
          <p style={{ 
            color: '#666',
            fontSize: '1.2rem',
            marginBottom: '30px'
          }}>
            Système d'authentification sécurisé déployé avec succès !
          </p>
          
          <div style={{ 
            background: '#e8f5e8',
            padding: '10px 20px',
            borderRadius: '20px',
            color: '#2d5a2d',
            display: 'inline-block',
            marginBottom: '30px'
          }}>
            ✅ Déploiement Vercel réussi
          </div>
          
          <div style={{ marginTop: '30px' }}>
            <h2 style={{ color: '#333', marginBottom: '20px' }}>
              🔗 Pages Disponibles
            </h2>
            
            <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <a 
                href="/auth-login"
                style={{
                  background: '#4CAF50',
                  color: 'white',
                  padding: '15px 25px',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  display: 'block'
                }}
              >
                🔐 Connexion
              </a>
              
              <a 
                href="/auth-signup"
                style={{
                  background: '#2196F3',
                  color: 'white',
                  padding: '15px 25px',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  display: 'block'
                }}
              >
                📝 Inscription
              </a>
              
              <a 
                href="/auth-forgot"
                style={{
                  background: '#FF9800',
                  color: 'white',
                  padding: '15px 25px',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  display: 'block'
                }}
              >
                🔄 Mot de passe oublié
              </a>
              
              <a 
                href="/protected-demo"
                style={{
                  background: '#9C27B0',
                  color: 'white',
                  padding: '15px 25px',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  display: 'block'
                }}
              >
                🛡️ APIs Protégées
              </a>
            </div>
          </div>
          
          <div style={{ 
            background: '#f5f5f5',
            padding: '20px',
            borderRadius: '5px',
            marginTop: '30px',
            textAlign: 'left'
          }}>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>
              🔑 Comptes de Test
            </h3>
            <p style={{ color: '#666', margin: '5px 0', fontSize: '14px' }}>
              <strong>Admin:</strong> admin@xpulse.com / Admin123!
            </p>
            <p style={{ color: '#666', margin: '5px 0', fontSize: '14px' }}>
              <strong>User:</strong> test@example.com / Test123!
            </p>
          </div>
          
          <p style={{ 
            color: '#999',
            fontSize: '14px',
            marginTop: '30px'
          }}>
            Framework: Next.js + TypeScript + Vercel
          </p>
        </div>
      </body>
    </html>
  );
}
