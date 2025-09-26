// Attendre que le DOM soit chargé
document.addEventListener('DOMContentLoaded', function() {
    // Récupérer le bouton de retour
    const backBtn = document.getElementById('backBtn');
    
    // Fonction pour créer des confettis
    function createConfetti() {
        const colors = ['#48bb78', '#38a169', '#2f855a', '#667eea', '#764ba2'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDelay = Math.random() * 3 + 's';
                confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
                
                document.body.appendChild(confetti);
                
                // Supprimer le confetti après l'animation
                setTimeout(() => {
                    if (confetti.parentNode) {
                        confetti.parentNode.removeChild(confetti);
                    }
                }, 5000);
            }, i * 100);
        }
    }
    
    // Lancer les confettis après un délai
    setTimeout(() => {
        createConfetti();
    }, 2000);
    
    // Gestionnaire d'événement pour le bouton de retour
    backBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Ajouter une classe de chargement
        backBtn.classList.add('loading');
        backBtn.querySelector('.button-text').textContent = 'Retour en cours...';
        
        // Simuler un délai puis rediriger
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    });
    
    // Ajouter un effet de ripple au clic sur le bouton
    backBtn.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
    
    // Animation d'entrée pour les éléments
    const elements = document.querySelectorAll('.content > *');
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 800 + (index * 200));
    });
    
    // Effet de parallaxe subtil sur le fond
    document.addEventListener('mousemove', function(e) {
        const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
        const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
        
        document.body.style.backgroundPosition = `${moveX}px ${moveY}px`;
    });
    
    // Ajouter des styles CSS pour l'effet ripple
    const style = document.createElement('style');
    style.textContent = `
        .back-button {
            position: relative;
            overflow: hidden;
        }
        
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: scale(0);
            animation: ripple-animation 0.6s linear;
            pointer-events: none;
        }
        
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        .loading {
            opacity: 0.7;
            pointer-events: none;
        }
        
        .loading .button-text {
            animation: pulse 1.5s ease-in-out infinite;
        }
        
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
    `;
    document.head.appendChild(style);
    
    // Message de bienvenue dans la console
    console.log('🎉 Merci d\'avoir téléchargé le fichier ! ');
    
    // Ajouter un effet de vibration subtile sur le checkmark
    const checkmark = document.querySelector('.checkmark');
    if (checkmark) {
        setTimeout(() => {
            checkmark.style.animation = 'checkmarkAnimation 1s ease-out 0.5s both, pulse 2s ease-in-out 2s infinite, vibrate 0.3s ease-in-out 3s';
        }, 1000);
    }
    
    // Ajouter l'animation de vibration
    const vibrateStyle = document.createElement('style');
    vibrateStyle.textContent = `
        @keyframes vibrate {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-2px); }
            75% { transform: translateX(2px); }
        }
    `;
    document.head.appendChild(vibrateStyle);
});
