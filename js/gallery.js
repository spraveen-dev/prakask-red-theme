const galleryGrid = document.getElementById('galleryGrid');
const galleryUpload = document.getElementById('galleryUpload');
const galleryModal = document.getElementById('galleryModal');
const galleryPreview = document.getElementById('galleryPreview');

const GALLERY_FOLDER = '';

function showGalleryMessage(message, isError = false) {
    galleryGrid.innerHTML = `
        <div class="loading-message">
            <i class="fas fa-${isError ? 'exclamation-circle' : 'info-circle'}"></i>
            <p>${message}</p>
        </div>
    `;
}

async function loadGallery() {
    try {
        const folderPath = GALLERY_FOLDER || '';
        const response = await dropboxAuth.makeDropboxRequest('https://api.dropboxapi.com/2/files/list_folder', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                path: folderPath,
                recursive: false,
                include_deleted: false
            })
        });

        const data = await response.json();
        
        if (!response.ok) {
            console.error('Dropbox API Error:', data);
            if (data.error && data.error['.tag'] === 'path' && data.error.path['.tag'] === 'not_found') {
                showGalleryMessage('Folder not found. Files will be uploaded to root folder.', false);
                galleryGrid.innerHTML = `
                    <div class="loading-message">
                        <i class="fas fa-images"></i>
                        <p>No media found. Upload your first photo or video!</p>
                    </div>
                `;
            } else {
                throw new Error(data.error_summary || 'Failed to load gallery');
            }
            return;
        }

        displayGallery(data.entries.filter(entry => entry['.tag'] === 'file'));
    } catch (error) {
        showGalleryMessage(`Error: ${error.message}. Please check your Dropbox connection.`, true);
        console.error('Error loading gallery:', error);
    }
}

function displayGallery(files) {
    const mediaFiles = files.filter(file => {
        const ext = file.name.toLowerCase();
        return ext.match(/\.(jpg|jpeg|png|gif|mp4|webm|mov)$/);
    });

    if (mediaFiles.length === 0) {
        galleryGrid.innerHTML = `
            <div class="loading-message">
                <i class="fas fa-images"></i>
                <p>No media found. Upload your first photo or video!</p>
            </div>
        `;
        return;
    }

    galleryGrid.innerHTML = mediaFiles.map(file => {
        const isVideo = file.name.match(/\.(mp4|webm|mov)$/i);
        const icon = isVideo ? 'fa-video' : 'fa-image';
        
        return `
            <div class="gallery-item">
                <div style="text-align: center; margin-bottom: 15px;">
                    <i class="fas ${icon}" style="font-size: 48px; color: var(--primary-red);"></i>
                </div>
                <h3 style="margin-bottom: 10px; font-size: 14px; word-break: break-word;">${file.name}</h3>
                <div style="display: flex; gap: 10px; margin-top: 15px;">
                    <button onclick="previewMedia('${file.path_display}', ${isVideo})" style="flex: 1; padding: 8px; background: var(--primary-red); border: none; border-radius: 5px; color: white; cursor: pointer;">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button onclick="downloadMedia('${file.path_display}', '${file.name}')" style="flex: 1; padding: 8px; background: var(--dark-red); border: none; border-radius: 5px; color: white; cursor: pointer;">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="deleteMedia('${file.path_display}')" style="padding: 8px 12px; background: #666; border: none; border-radius: 5px; color: white; cursor: pointer;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

async function previewMedia(path, isVideo) {
    galleryPreview.innerHTML = '<p style="text-align: center;">Loading...</p>';
    galleryModal.style.display = 'block';
    
    try {
        const response = await dropboxAuth.makeDropboxRequest('https://content.dropboxapi.com/2/files/download', {
            method: 'POST',
            headers: {
                'Dropbox-API-Arg': JSON.stringify({ path })
            }
        });

        if (!response.ok) throw new Error('Failed to load media');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        if (isVideo) {
            galleryPreview.innerHTML = `
                <video controls style="max-width: 100%; max-height: 70vh;">
                    <source src="${url}" type="${blob.type}">
                    Your browser does not support video playback.
                </video>
            `;
        } else {
            galleryPreview.innerHTML = `
                <img src="${url}" style="max-width: 100%; max-height: 70vh; object-fit: contain;">
            `;
        }
    } catch (error) {
        galleryPreview.innerHTML = `
            <p style="color: var(--primary-red);">Failed to load media preview.</p>
            <p>${error.message}</p>
        `;
        console.error('Preview error:', error);
    }
}

async function downloadMedia(path, name) {
    try {
        const response = await dropboxAuth.makeDropboxRequest('https://content.dropboxapi.com/2/files/download', {
            method: 'POST',
            headers: {
                'Dropbox-API-Arg': JSON.stringify({ path })
            }
        });

        if (!response.ok) throw new Error('Download failed');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        alert('Download failed. Please try again.');
        console.error('Download error:', error);
    }
}

async function deleteMedia(path) {
    if (!confirm('Are you sure you want to delete this media?')) return;

    try {
        const response = await dropboxAuth.makeDropboxRequest('https://api.dropboxapi.com/2/files/delete_v2', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ path })
        });

        if (!response.ok) throw new Error('Delete failed');

        loadGallery();
    } catch (error) {
        alert('Delete failed. Please try again.');
        console.error('Delete error:', error);
    }
}

if (galleryUpload) {
    galleryUpload.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        showGalleryMessage('Uploading media...', false);

        try {
            const uploadPath = GALLERY_FOLDER ? `${GALLERY_FOLDER}/${file.name}` : `/${file.name}`;
            console.log('Uploading to path:', uploadPath);
            
            const response = await dropboxAuth.makeDropboxRequest('https://content.dropboxapi.com/2/files/upload', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/octet-stream',
                    'Dropbox-API-Arg': JSON.stringify({
                        path: uploadPath,
                        mode: 'add',
                        autorename: true
                    })
                },
                body: file
            });

            console.log('Upload response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Upload error response:', errorText);
                let errorMsg = 'Upload failed';
                try {
                    const errorData = JSON.parse(errorText);
                    errorMsg = errorData.error_summary || errorMsg;
                } catch (e) {
                    errorMsg = errorText || errorMsg;
                }
                throw new Error(errorMsg);
            }

            const result = await response.json();
            console.log('Upload successful:', result);
            
            if (typeof window.showNotification === 'function') {
                window.showNotification('Upload Successful', `${file.name} uploaded to Dropbox!`, 'success');
            }
            
            loadGallery();
            galleryUpload.value = '';
        } catch (error) {
            if (typeof window.showNotification === 'function') {
                window.showNotification('Upload Failed', error.message, 'error');
            } else {
                alert(`Upload failed: ${error.message}`);
            }
            console.error('Upload error:', error);
            loadGallery();
        }
    });
}

galleryModal.querySelector('.modal-close')?.addEventListener('click', () => {
    galleryModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === galleryModal) {
        galleryModal.style.display = 'none';
    }
});

loadGallery();
