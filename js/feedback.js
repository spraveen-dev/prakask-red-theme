const feedbackForm = document.getElementById('feedbackForm');
const feedbackStatus = document.getElementById('feedbackStatus');

feedbackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(feedbackForm);
    
    feedbackStatus.textContent = 'Sending your feedback...';
    feedbackStatus.className = 'status-message';
    
    try {
        const response = await fetch(feedbackForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            feedbackStatus.textContent = 'Thank you for your feedback! We appreciate it.';
            feedbackStatus.className = 'status-message success';
            feedbackForm.reset();
        } else {
            throw new Error('Form submission failed');
        }
    } catch (error) {
        feedbackStatus.textContent = 'Oops! There was a problem sending your feedback. Please try again.';
        feedbackStatus.className = 'status-message error';
    }
    
    setTimeout(() => {
        feedbackStatus.textContent = '';
        feedbackStatus.className = 'status-message';
    }, 5000);
});
