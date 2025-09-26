// Attendre que le DOM soit chargé
document.addEventListener('DOMContentLoaded', function() {
    // Récupérer le bouton de téléchargement
    const downloadBtn = document.getElementById('downloadBtn');
    const buttonText = downloadBtn.querySelector('.button-text');
    const buttonIcon = downloadBtn.querySelector('.button-icon');
    
    // URL du fichier à télécharger (lien Google Drive)
    const downloadUrl = 'https://drive.google.com/file/d/1iNiMfyj5uRBmsZtbxWcS-BxuPgltSZmL/view?usp=sharing';
    
    // Fonction pour simuler le téléchargement
    function simulateDownload() {
        console.log('Début du téléchargement...');
        
        // Ajouter la classe de chargement
        downloadBtn.classList.add('loading');
        buttonText.textContent = 'Téléchargement en cours...';
        
        // Simuler un délai de téléchargement
        setTimeout(() => {
            console.log('Tentative de téléchargement avec URL:', downloadUrl);
            
            // Méthode 1: Téléchargement direct
            try {
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = 'test-zipper.zip';
                link.style.display = 'none';
                
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                console.log('Téléchargement déclenché');
            } catch (error) {
                console.error('Erreur téléchargement:', error);
                
                // Méthode 2: Ouverture dans un nouvel onglet si la première échoue
                window.open(downloadUrl, '_blank');
            }
            
            // Afficher le succès
            downloadBtn.classList.remove('loading');
            downloadBtn.classList.add('success');
            buttonText.textContent = 'Téléchargement réussi !';
            
            // Changer l'icône pour un checkmark
            buttonIcon.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
            
            // Rediriger vers la page de remerciement après 2 secondes
            setTimeout(() => {
                window.location.href = 'merci.html';
            }, 2000);
            
        }, 1500); // Délai de 1.5 secondes pour simuler le téléchargement
    }
    
    // Gestionnaire d'événement pour le clic sur le bouton
    downloadBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Vérifier si le bouton n'est pas déjà en cours de chargement
        if (!downloadBtn.classList.contains('loading')) {
            simulateDownload();
        }
    });
    
    // Animation d'entrée pour la carte
    const downloadCard = document.querySelector('.download-card');
    downloadCard.style.opacity = '0';
    downloadCard.style.transform = 'translateY(30px)';
    
    setTimeout(() => {
        downloadCard.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        downloadCard.style.opacity = '1';
        downloadCard.style.transform = 'translateY(0)';
    }, 100);
    
    // Ajouter des effets de hover sur les éléments interactifs
    const fileInfo = document.querySelector('.file-info');
    
    fileInfo.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.02)';
        this.style.transition = 'transform 0.3s ease';
    });
    
    fileInfo.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
    
    // Fonction pour mettre à jour la date de dernière mise à jour
    function updateLastModified() {
        const today = new Date();
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        const formattedDate = today.toLocaleDateString('fr-FR', options);
        
        const lastModifiedElement = document.querySelector('.info-value:last-child');
        if (lastModifiedElement) {
            lastModifiedElement.textContent = formattedDate;
        }
    }
    
    // Mettre à jour la date au chargement
    updateLastModified();
    
    // Ajouter un effet de ripple au clic sur le bouton
    downloadBtn.addEventListener('click', function(e) {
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
});

// Ajouter les styles CSS pour l'effet ripple
const style = document.createElement('style');
style.textContent = `
    .download-button {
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
`;
document.head.appendChild(style);
