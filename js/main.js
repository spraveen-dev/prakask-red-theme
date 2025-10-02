const PASSWORD_KEY = 'site_authenticated';

function showNotification(title, message, type = 'success') {
    let container = document.querySelector('.notification-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'notification-container';
        document.body.appendChild(container);
    }

    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle'
    };

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${icons[type] || 'info-circle'}"></i>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
    `;

    container.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

window.showNotification = showNotification;

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname !== '/index.html' && 
        window.location.pathname !== '/' && 
        sessionStorage.getItem(PASSWORD_KEY) !== 'true') {
        window.location.href = 'index.html';
        return;
    }

    const navToggle = document.getElementById('navToggle');
    const navClose = document.getElementById('navClose');
    const sidebar = document.getElementById('sidebar');
    const navToggleIcon = navToggle?.querySelector('i');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            const isActive = sidebar.classList.toggle('active');
            if (navToggleIcon) {
                if (isActive) {
                    navToggleIcon.classList.remove('fa-bars');
                    navToggleIcon.classList.add('fa-times');
                } else {
                    navToggleIcon.classList.remove('fa-times');
                    navToggleIcon.classList.add('fa-bars');
                }
            }
        });
    }

    if (navClose) {
        navClose.addEventListener('click', () => {
            sidebar.classList.remove('active');
            if (navToggleIcon) {
                navToggleIcon.classList.remove('fa-times');
                navToggleIcon.classList.add('fa-bars');
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (sidebar && sidebar.classList.contains('active') && 
            !sidebar.contains(e.target) && 
            !navToggle.contains(e.target)) {
            sidebar.classList.remove('active');
            if (navToggleIcon) {
                navToggleIcon.classList.remove('fa-times');
                navToggleIcon.classList.add('fa-bars');
            }
        }
    });

});
