const DROPBOX_CONFIG = {
    APP_KEY: 'heav30hcsuw0cnz',
    APP_SECRET: 'wwdhr4s4roffgba',
    INITIAL_ACCESS_TOKEN: 'sl.u.AGBFB4BR9Ix_pVy6cedd8xQR8AjtXoTYDrZCVEMAkliFPiRMmyZjqnllPQIMA-ZRk8pRflUTUJJgC0bu1rtrIi8n3lVvlwjks1YtmyygnlakrS3QkBPHVorKw0zOO57ZHOZzYw0mPa-3GDxJRUiV9WXAZza9T1QJy4_dB-SQHwyvHVpSmO8ocMPzhCnuikZMHIy-7e5Y-PrCcQTVan4REb4PYmx-CkfTxqVlt60LLWqzIg9pY6SdXSw64Tw6s0p5b1WxG-ekgmPKV3tCAL8LLemQS9JSeF8NQeISiwVN2Tx59frrI_MleOH93dsEIVkEgWlvCEr6K073xOZ5q2p9fGq1MjgpyMp6Sa0TjcKpNeDIkEPlBPXBfQE3ToqAQnwTmdHC2U_X1AaXagrNYLcncxhYCP6Ilwu13BH--Fis4gCYKjyJReIUtOv3384k7cJFtWTTT37HZEHpj5RlNvA0G7BQvHHRqBm2mSlASJQMgjdL-MJoOdtpEyaVJ4BSymUvr5u05IFk3kKvlpOr_neS8lcL0-IF5hkQqqXSk3GG0apEM8_2cVTHzxELyO9JhYQEGBlAHys9ZMvNBzA8mu_Vk7dJUvIEMGbWqOQb5XrASd4Islh1PUDrXPtn3E2LxRK2HOLVQTWCtQsvtXI3Bq6zQp73dGE6J8FhWKvS7p6SlNf7urrA2aKzTqoQmS5S8hie3qAA-dx6jWIf4mj13YlenvVCQmo6rjmkNu1ljqj-A0UWDIqoirRV3uK3g4UN65OybNHt7ZSvNlQByfg3Bdmlko8x1l0sCQuYvoujsN9TbRaqJAEUR5SQgLwoW54AjbAN9uf_olg49Hmw0uQelanKj9xFEA3GsED-YTq_wafpxy3OUcystUCNqMxlSTiw8-LJX61Wat4bWiKjQ-zK4bzILwgK-EvTkpjLNAiUt538vLuhFqiYMHjDkDCtmb3tuU5g6_aDvncHfA6r03X9hpgoXak4gQ1Co9Wo1JblEZBV9nDt1IQtRB4kDNfzcVX7FeHidWugE3v0fnlDpARKMi4rNLfctWm6pkOKuv-kJawHOErAZlKF8bpYqVaXUlzpqhUpLD_SDBsmE_lLLcKuAB7F4itvOt_eV0SrZqZbkwn641E3t7-qYIvzlrk6X43916_yYDaFu9d4jROtvOxBr-IjACL15HS5otlCKJCBQ0TabTjQPaBd4QgXv5yqJarAfwDCc9BWv3TuVLqf4VIkRMLnsOYfge9Qv9PyGWsEy_f5E5M0q1OGZoiVG8UiAP5EwYseRl0V0GxyLxRpW7nY2Mos7MIr',
    INITIAL_REFRESH_TOKEN: 'kJDTvWU6IqsAAAAAAAAAAa_R2uh_lkjlrTL873-5LOfSgyJsf_JIZfOelhmA2Lqk',
    TOKEN_EXPIRY: 14400
};

class DropboxAuth {
    constructor() {
        this.initializeTokens();
    }

    initializeTokens() {
        const stored = localStorage.getItem('dropbox_tokens');
        const isNewConnection = !stored;
        
        if (!stored) {
            const tokens = {
                access_token: DROPBOX_CONFIG.INITIAL_ACCESS_TOKEN,
                refresh_token: DROPBOX_CONFIG.INITIAL_REFRESH_TOKEN,
                expires_at: Date.now() + (DROPBOX_CONFIG.TOKEN_EXPIRY * 1000)
            };
            localStorage.setItem('dropbox_tokens', JSON.stringify(tokens));
            console.log('✓ Dropbox connected successfully!');
        } else {
            console.log('✓ Using existing Dropbox connection');
        }
        
        // Show connection notification on every page load
        setTimeout(() => {
            if (typeof window.showNotification === 'function') {
                if (isNewConnection) {
                    window.showNotification('Dropbox Connected', 'Successfully connected to Dropbox', 'success');
                } else {
                    window.showNotification('Dropbox Ready', 'Connected to Dropbox', 'success');
                }
            }
        }, 3000); // Changed from 2000 to 3000 for 3 seconds
    }

    getTokens() {
        const stored = localStorage.getItem('dropbox_tokens');
        return stored ? JSON.parse(stored) : null;
    }

    saveTokens(tokens) {
        const tokenData = {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token || this.getTokens()?.refresh_token,
            expires_at: Date.now() + (tokens.expires_in * 1000)
        };
        localStorage.setItem('dropbox_tokens', JSON.stringify(tokenData));
    }

    async refreshAccessToken() {
        const tokens = this.getTokens();
        
        if (!tokens || !tokens.refresh_token) {
            throw new Error('No refresh token available');
        }

        try {
            const response = await fetch('https://api.dropboxapi.com/oauth2/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    grant_type: 'refresh_token',
                    refresh_token: tokens.refresh_token,
                    client_id: DROPBOX_CONFIG.APP_KEY,
                    client_secret: DROPBOX_CONFIG.APP_SECRET
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error_description || 'Token refresh failed');
            }

            const newTokens = await response.json();
            this.saveTokens(newTokens);
            
            console.log('Access token refreshed successfully');
            return newTokens.access_token;
        } catch (error) {
            console.error('Token refresh error:', error);
            throw error;
        }
    }

    async getValidAccessToken() {
        const tokens = this.getTokens();
        
        if (!tokens) {
            throw new Error('No tokens available');
        }

        const now = Date.now();
        const bufferTime = 5 * 60 * 1000;
        
        if (now >= (tokens.expires_at - bufferTime)) {
            console.log('Token expired or expiring soon, refreshing...');
            return await this.refreshAccessToken();
        }

        return tokens.access_token;
    }

    async makeDropboxRequest(url, options = {}) {
        try {
            const accessToken = await this.getValidAccessToken();
            
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...options.headers,
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (response.status === 401) {
                console.log('Received 401, attempting token refresh...');
                const newToken = await this.refreshAccessToken();
                
                return await fetch(url, {
                    ...options,
                    headers: {
                        ...options.headers,
                        'Authorization': `Bearer ${newToken}`
                    }
                });
            }

            return response;
        } catch (error) {
            console.error('Dropbox request error:', error);
            throw error;
        }
    }
}

const dropboxAuth = new DropboxAuth();

// Example function to upload a document to Dropbox
async function uploadDocumentToDropbox(file) {
    const url = 'https://content.dropboxapi.com/2/files/upload';
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/octet-stream',
            'Dropbox-API-Arg': JSON.stringify({
                path: `/uploads/${file.name}`,
                mode: 'add',
                autorename: true,
                mute: false
            })
        },
        body: file
    };

    try {
        const response = await dropboxAuth.makeDropboxRequest(url, options);
        if (response.ok) {
            window.showNotification('Upload Complete', 'Document uploaded successfully', 'success');
        } else {
            window.showNotification('Upload Failed', 'Could not upload document', 'error');
        }
    } catch (error) {
        window.showNotification('Upload Error', error.message, 'error');
    }
}
