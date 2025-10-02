const documentsGrid = document.getElementById('documentsGrid');
const fileUpload = document.getElementById('fileUpload');
const previewModal = document.getElementById('previewModal');
const previewContent = document.getElementById('previewContent');

const DOCUMENTS_FOLDER = '';

function showMessage(message, isError = false) {
    documentsGrid.innerHTML = `
        <div class="loading-message">
            <i class="fas fa-${isError ? 'exclamation-circle' : 'info-circle'}"></i>
            <p>${message}</p>
        </div>
    `;
}

async function loadDocuments() {
    try {
        const folderPath = DOCUMENTS_FOLDER || '';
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
                showMessage('Folder not found. Files will be uploaded to root folder.', false);
                documentsGrid.innerHTML = `
                    <div class="loading-message">
                        <i class="fas fa-folder-open"></i>
                        <p>No documents found. Upload your first document!</p>
                    </div>
                `;
            } else {
                throw new Error(data.error_summary || 'Failed to load documents');
            }
            return;
        }

        displayDocuments(data.entries.filter(entry => entry['.tag'] === 'file'));
    } catch (error) {
        showMessage(`Error: ${error.message}. Please check your Dropbox connection.`, true);
        console.error('Error loading documents:', error);
    }
}

function displayDocuments(files) {
    const documentFiles = files.filter(file => {
        const ext = file.name.toLowerCase();
        return ext.match(/\.(pdf|doc|docx|txt|xls|xlsx|ppt|pptx|csv|rtf|odt)$/);
    });

    if (documentFiles.length === 0) {
        documentsGrid.innerHTML = `
            <div class="loading-message">
                <i class="fas fa-folder-open"></i>
                <p>No documents found. Upload your first document!</p>
            </div>
        `;
        return;
    }

    documentsGrid.innerHTML = documentFiles.map(file => `
        <div class="document-card">
            <div style="text-align: center; margin-bottom: 15px;">
                <i class="fas fa-file-alt" style="font-size: 48px; color: var(--primary-red);"></i>
            </div>
            <h3 style="margin-bottom: 10px; font-size: 16px; word-break: break-word;">${file.name}</h3>
            <div style="display: flex; gap: 10px; margin-top: 15px;">
                <button onclick="previewDocument('${file.path_display}')" style="flex: 1; padding: 8px; background: var(--primary-red); border: none; border-radius: 5px; color: white; cursor: pointer;">
                    <i class="fas fa-eye"></i> Preview
                </button>
                <button onclick="downloadDocument('${file.path_display}', '${file.name}')" style="flex: 1; padding: 8px; background: var(--dark-red); border: none; border-radius: 5px; color: white; cursor: pointer;">
                    <i class="fas fa-download"></i> Download
                </button>
                <button onclick="deleteDocument('${file.path_display}')" style="padding: 8px 12px; background: #666; border: none; border-radius: 5px; color: white; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

async function previewDocument(path) {
    previewContent.innerHTML = '<p style="text-align: center;">Loading preview...</p>';
    previewModal.style.display = 'block';
    
    previewContent.innerHTML = `
        <p style="color: var(--primary-red);">Preview functionality requires additional setup.</p>
        <p>Document path: ${path}</p>
    `;
}

async function downloadDocument(path, name) {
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

async function deleteDocument(path) {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
        const response = await dropboxAuth.makeDropboxRequest('https://api.dropboxapi.com/2/files/delete_v2', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ path })
        });

        if (!response.ok) throw new Error('Delete failed');

        loadDocuments();
    } catch (error) {
        alert('Delete failed. Please try again.');
        console.error('Delete error:', error);
    }
}

if (fileUpload) {
    fileUpload.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        showMessage('Uploading document...', false);

        try {
            const uploadPath = DOCUMENTS_FOLDER ? `${DOCUMENTS_FOLDER}/${file.name}` : `/${file.name}`;
            console.log('Uploading document to path:', uploadPath);
            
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
            
            loadDocuments();
            fileUpload.value = '';
        } catch (error) {
            if (typeof window.showNotification === 'function') {
                window.showNotification('Upload Failed', error.message, 'error');
            } else {
                alert(`Upload failed: ${error.message}`);
            }
            console.error('Upload error:', error);
            loadDocuments();
        }
    });
}

document.querySelector('.modal-close')?.addEventListener('click', () => {
    previewModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === previewModal) {
        previewModal.style.display = 'none';
    }
});

loadDocuments();
