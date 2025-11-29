/**
 * IELTS Pro - Complete Application
 * Database, AI, Auth, Payments, Live Sessions
 */

// ==================== DATABASE ====================
const DB = {
    prefix: 'ielts_',
    
    get(key) {
        try { return JSON.parse(localStorage.getItem(this.prefix + key)); } 
        catch { return null; }
    },
    
    set(key, val) {
        localStorage.setItem(this.prefix + key, JSON.stringify(val));
    },
    
    init() {
        if (!this.get('init')) {
            this.set('init', true);
            this.set('users', []);
            this.set('videos', [
                { id: 1, title: 'IELTS Listening Section 1', category: 'listening', duration: '15:30', views: 1250, premium: false, url: '' },
                { id: 2, title: 'Reading Strategies', category: 'reading', duration: '22:45', views: 980, premium: false, url: '' },
                { id: 3, title: 'Writing Task 2 Essay', category: 'writing', duration: '28:15', views: 2100, premium: true, url: '' },
                { id: 4, title: 'Speaking Part 2 Tips', category: 'speaking', duration: '18:20', views: 1560, premium: true, url: '' },
            ]);
            this.set('materials', [
                { id: 1, name: 'Cambridge IELTS 18', type: 'pdf', size: '15.2 MB', downloads: 1250, url: '' },
                { id: 2, name: 'Listening Audio Pack', type: 'audio', size: '45 MB', downloads: 890, url: '' },
            ]);
            this.set('sessions', []);
            this.set('payments', []);
            this.set('tests', []);
            this.set('settings', {
                geminiKey: '',
                openaiKey: '',
                aiProvider: 'gemini',
                aiEnabled: true,
                voiceEnabled: true,
                clickMerchant: '',
                clickService: '',
                clickSecret: '',
                paymeMerchant: '',
                paymeKey: '',
                premiumPrice: 199000
            });
        }
    },
    
    // Users
    register(name, email, password) {
        const users = this.get('users') || [];
        if (users.find(u => u.email === email)) {
            return { success: false, error: 'Email allaqachon ro\'yxatdan o\'tgan' };
        }
        const user = {
            id: 'u_' + Date.now(),
            name, email,
            password: btoa(password),
            role: email === 'admin@ielts.uz' ? 'admin' : 'user',
            isPremium: false,
            createdAt: new Date().toISOString()
        };
        users.push(user);
        this.set('users', users);
        this.setUser(user);
        return { success: true, user };
    },
    
    login(email, password) {
        const users = this.get('users') || [];
        const user = users.find(u => u.email === email && u.password === btoa(password));
        if (!user) return { success: false, error: 'Email yoki parol noto\'g\'ri' };
        this.setUser(user);
        return { success: true, user };
    },
    
    setUser(user) {
        const safe = { ...user };
        delete safe.password;
        this.set('currentUser', safe);
    },
    
    getUser() { return this.get('currentUser'); },
    
    logout() { localStorage.removeItem(this.prefix + 'currentUser'); },
    
    updateUser(id, data) {
        const users = this.get('users') || [];
        const idx = users.findIndex(u => u.id === id);
        if (idx > -1) {
            users[idx] = { ...users[idx], ...data };
            this.set('users', users);
            const current = this.getUser();
            if (current?.id === id) this.setUser(users[idx]);
        }
    },
    
    getUsers() { return this.get('users') || []; },
    
    // Videos
    getVideos() { return this.get('videos') || []; },
    addVideo(video) {
        const videos = this.getVideos();
        video.id = Date.now();
        video.views = 0;
        videos.push(video);
        this.set('videos', videos);
        return video;
    },
    deleteVideo(id) {
        this.set('videos', this.getVideos().filter(v => v.id !== id));
    },
    
    // Materials
    getMaterials() { return this.get('materials') || []; },
    addMaterial(mat) {
        const materials = this.getMaterials();
        mat.id = Date.now();
        mat.downloads = 0;
        materials.push(mat);
        this.set('materials', materials);
        return mat;
    },
    deleteMaterial(id) {
        this.set('materials', this.getMaterials().filter(m => m.id !== id));
    },
    
    // Sessions
    getSessions() { return this.get('sessions') || []; },
    createSession(data) {
        const sessions = this.getSessions();
        const session = {
            id: 's_' + Date.now(),
            code: Math.random().toString(36).substr(2, 6).toUpperCase(),
            ...data,
            participants: [],
            isActive: true,
            createdAt: new Date().toISOString()
        };
        sessions.push(session);
        this.set('sessions', sessions);
        return session;
    },
    joinSession(code, user) {
        const sessions = this.getSessions();
        const session = sessions.find(s => s.code === code && s.isActive);
        if (!session) return { success: false, error: 'Session topilmadi' };
        if (!session.participants.find(p => p.id === user.id)) {
            session.participants.push({ ...user, joinedAt: new Date().toISOString(), isMuted: false, isAllowed: true });
            this.set('sessions', sessions);
        }
        return { success: true, session };
    },
    updateSession(id, data) {
        const sessions = this.getSessions();
        const idx = sessions.findIndex(s => s.id === id);
        if (idx > -1) {
            sessions[idx] = { ...sessions[idx], ...data };
            this.set('sessions', sessions);
        }
    },
    kickParticipant(sessionId, oderId) {
        const sessions = this.getSessions();
        const session = sessions.find(s => s.id === sessionId);
        if (session) {
            session.participants = session.participants.filter(p => p.id !== oderId);
            this.set('sessions', sessions);
        }
    },
    
    // Payments
    getPayments() { return this.get('payments') || []; },
    addPayment(payment) {
        const payments = this.getPayments();
        payment.id = 'p_' + Date.now();
        payment.createdAt = new Date().toISOString();
        payments.push(payment);
        this.set('payments', payments);
        return payment;
    },
    
    // Tests
    getTests(userId) {
        return (this.get('tests') || []).filter(t => t.userId === oderId);
    },
    addTest(test) {
        const tests = this.get('tests') || [];
        test.id = 't_' + Date.now();
        test.createdAt = new Date().toISOString();
        tests.push(test);
        this.set('tests', tests);
        return test;
    },
    
    // Settings
    getSettings() { return this.get('settings') || {}; },
    saveSettings(settings) { this.set('settings', settings); },
    
    // Stats
    getStats() {
        const users = this.getUsers();
        const payments = this.getPayments();
        return {
            totalUsers: users.length,
            premiumUsers: users.filter(u => u.isPremium).length,
            totalRevenue: payments.filter(p => p.status === 'success').reduce((s, p) => s + (p.amount || 0), 0),
            totalVideos: this.getVideos().length,
            totalMaterials: this.getMaterials().length
        };
    }
};

// ==================== AI SERVICE ====================
const AI = {
    async chat(message, useVoice = false) {
        const settings = DB.getSettings();
        
        // Try real API if key exists
        if (settings.aiEnabled && settings.geminiKey && settings.aiProvider === 'gemini') {
            try {
                const res = await this.callGemini(message, settings.geminiKey);
                if (useVoice && settings.voiceEnabled) this.speak(res);
                return res;
            } catch (e) { console.log('Gemini error:', e); }
        }
        
        if (settings.aiEnabled && settings.openaiKey) {
            try {
                const res = await this.callOpenAI(message, settings.openaiKey);
                if (useVoice && settings.voiceEnabled) this.speak(res);
                return res;
            } catch (e) { console.log('OpenAI error:', e); }
        }
        
        // Fallback local response
        const res = this.localResponse(message);
        if (useVoice && settings.voiceEnabled) this.speak(res);
        return res;
    },
    
    async callGemini(msg, key) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${key}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `IELTS yordamchisi sifatida javob ber. O'zbek tilida qisqa javob: ${msg}` }] }],
                generationConfig: { maxOutputTokens: 200, temperature: 0.7 }
            })
        });
        const data = await r.json();
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
            return data.candidates[0].content.parts[0].text;
        }
        throw new Error('No response');
    },
    
    async callOpenAI(msg, key) {
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: 'IELTS yordamchisi. O\'zbek tilida qisqa javob ber.' },
                    { role: 'user', content: msg }
                ],
                max_tokens: 200
            })
        });
        const data = await r.json();
        if (data.choices?.[0]?.message?.content) {
            return data.choices[0].message.content;
        }
        throw new Error('No response');
    },
    
    async testKey(provider, key) {
        try {
            if (provider === 'gemini') {
                await this.callGemini('test', key);
            } else {
                await this.callOpenAI('test', key);
            }
            return { success: true };
        } catch (e) {
            return { success: false, error: e.message };
        }
    },
    
    localResponse(msg) {
        const m = msg.toLowerCase();
        if (m.includes('listening')) return 'Listening uchun: kalit so\'zlarga e\'tibor bering, raqamlarni yozing, audio 1 marta eshitiladi.';
        if (m.includes('reading')) return 'Reading: avval savollarni o\'qing, keyin passageda javob qidiring. 20 daqiqa/passage.';
        if (m.includes('writing')) return 'Writing Task 2: Introduction, 2 body paragraph, conclusion. Kamida 250 so\'z.';
        if (m.includes('speaking')) return 'Speaking: to\'xtamang, murakkab grammatika ishlating, misollar keltiring.';
        if (m.includes('band') || m.includes('ball')) return 'Band 7+ uchun: 4 skillni muvozanatli o\'siring. Har kuni 2 soat mashq.';
        return 'IELTS haqida savol bering: Listening, Reading, Writing yoki Speaking.';
    },
    
    speak(text) {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = 'uz-UZ';
            u.rate = 0.9;
            speechSynthesis.speak(u);
        }
    },
    
    stopSpeaking() {
        if ('speechSynthesis' in window) speechSynthesis.cancel();
    }
};

// ==================== AUTH ====================
const Auth = {
    // Google OAuth (requires real client ID for production)
    async googleLogin() {
        // In production, use real Google OAuth
        // For demo, show proper flow
        const clientId = DB.getSettings().googleClientId;
        if (!clientId) {
            toast('Google Client ID sozlanmagan. Admin panelda sozlang.', 'error');
            return { success: false };
        }
        
        // Demo: simulate Google popup
        const email = prompt('Google email kiriting (demo):');
        if (!email || !email.includes('@')) {
            return { success: false };
        }
        
        // Check if user exists
        const users = DB.getUsers();
        let user = users.find(u => u.email === email);
        
        if (!user) {
            // Create new user
            const name = email.split('@')[0];
            const result = DB.register(name, email, 'google_' + Date.now());
            if (result.success) user = result.user;
        } else {
            DB.setUser(user);
        }
        
        return { success: true, user };
    },
    
    async telegramLogin() {
        const code = prompt('Telegram bot kodini kiriting:\n\n@IELTSProBot ga /login yuboring va kodni oling:');
        if (!code || code.length < 4) {
            toast('Noto\'g\'ri kod', 'error');
            return { success: false };
        }
        
        // Validate code (in production, verify with bot API)
        // Demo: accept any 6+ char code
        if (code.length >= 4) {
            const email = 'tg_' + code + '@telegram.user';
            let users = DB.getUsers();
            let user = users.find(u => u.email === email);
            
            if (!user) {
                const result = DB.register('Telegram User', email, 'tg_' + Date.now());
                if (result.success) user = result.user;
            } else {
                DB.setUser(user);
            }
            
            toast('Muvaffaqiyatli kirildi!', 'success');
            return { success: true, user };
        }
        
        return { success: false };
    }
};

// ==================== PAYMENTS ====================
const Payments = {
    async processClick(amount) {
        const settings = DB.getSettings();
        if (!settings.clickMerchant || !settings.clickService) {
            toast('Click sozlanmagan. Admin bilan bog\'laning.', 'error');
            return { success: false };
        }
        
        // Real Click integration URL
        const url = `https://my.click.uz/services/pay?service_id=${settings.clickService}&merchant_id=${settings.clickMerchant}&amount=${amount}&transaction_param=premium_${Date.now()}`;
        
        // Open payment page
        window.open(url, '_blank');
        
        toast('Click sahifasi ochildi. To\'lovni amalga oshiring.', 'info');
        return { success: true, pending: true };
    },
    
    async processPayme(amount) {
        const settings = DB.getSettings();
        if (!settings.paymeMerchant) {
            toast('Payme sozlanmagan. Admin bilan bog\'laning.', 'error');
            return { success: false };
        }
        
        // Real Payme integration
        const encoded = btoa(`m=${settings.paymeMerchant};ac.order_id=premium_${Date.now()};a=${amount * 100}`);
        const url = `https://checkout.paycom.uz/${encoded}`;
        
        window.open(url, '_blank');
        
        toast('Payme sahifasi ochildi. To\'lovni amalga oshiring.', 'info');
        return { success: true, pending: true };
    },
    
    async processCard() {
        toast('Karta to\'lovi hozircha mavjud emas. Click yoki Payme ishlating.', 'info');
        return { success: false };
    },
    
    // Manual activation by admin
    activatePremium(userId) {
        DB.updateUser(userId, { isPremium: true, premiumUntil: new Date(Date.now() + 30*24*60*60*1000).toISOString() });
        DB.addPayment({ oderId: oderId, amount: DB.getSettings().premiumPrice, method: 'manual', status: 'success' });
        return { success: true };
    }
};

// ==================== UTILITIES ====================
function toast(msg, type = 'info') {
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}-circle"></i> ${msg}`;
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3000);
}

function goBack() {
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
}

function checkAuth(redirect = true) {
    const user = DB.getUser();
    if (!user && redirect) {
        window.location.href = 'index.html';
        return null;
    }
    return user;
}

function checkAdmin() {
    const user = DB.getUser();
    if (!user || (user.role !== 'admin' && user.email !== 'admin@ielts.uz')) {
        toast('Faqat admin kira oladi', 'error');
        window.location.href = 'dashboard.html';
        return false;
    }
    return true;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('uz-UZ');
}

function formatMoney(amount) {
    return amount.toLocaleString() + ' so\'m';
}

// File upload helper
function handleFileUpload(input, callback) {
    const file = input.files[0];
    if (!file) return;
    
    // Get file info
    const info = {
        name: file.name.replace(/\.[^/.]+$/, ''),
        originalName: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        type: file.type,
        ext: file.name.split('.').pop().toLowerCase()
    };
    
    // Read as data URL for local storage (demo)
    // In production, upload to server/cloud
    const reader = new FileReader();
    reader.onload = (e) => {
        info.url = e.target.result;
        callback(info);
    };
    reader.readAsDataURL(file);
}

// Initialize
DB.init();
console.log('✅ IELTS Pro App loaded');

