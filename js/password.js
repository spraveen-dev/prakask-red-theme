const CORRECT_PASSWORD = 'prakash143';
const PASSWORD_KEY = 'site_authenticated';

document.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem(PASSWORD_KEY) === 'true') {
        window.location.href = 'home.html';
        return;
    }

    const form = document.getElementById('passwordForm');
    const passwordInput = document.getElementById('passwordInput');
    const togglePassword = document.getElementById('togglePassword');
    const errorMsg = document.getElementById('errorMsg');

    togglePassword.addEventListener('click', () => {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        togglePassword.innerHTML = type === 'password' 
            ? '<i class="fas fa-eye"></i>' 
            : '<i class="fas fa-eye-slash"></i>';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const enteredPassword = passwordInput.value;

        if (enteredPassword === CORRECT_PASSWORD) {
            sessionStorage.setItem(PASSWORD_KEY, 'true');
            errorMsg.textContent = '';
            
            document.querySelector('.password-container').style.animation = 'slideUp 0.3s ease-out reverse';
            
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 300);
        } else {
            errorMsg.textContent = 'Incorrect password. Please try again.';
            passwordInput.value = '';
            passwordInput.focus();
            
            passwordInput.parentElement.style.animation = 'shake 0.5s ease';
            setTimeout(() => {
                passwordInput.parentElement.style.animation = '';
            }, 500);
        }
    });
});
