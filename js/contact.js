const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    
    contactStatus.textContent = 'Sending your message...';
    contactStatus.className = 'status-message';
    
    try {
        const response = await fetch(contactForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            contactStatus.textContent = 'Message sent successfully! I will get back to you soon.';
            contactStatus.className = 'status-message success';
            contactForm.reset();
        } else {
            throw new Error('Form submission failed');
        }
    } catch (error) {
        contactStatus.textContent = 'Oops! There was a problem sending your message. Please try again.';
        contactStatus.className = 'status-message error';
    }
    
    setTimeout(() => {
        contactStatus.textContent = '';
        contactStatus.className = 'status-message';
    }, 5000);
});
