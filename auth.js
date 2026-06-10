// =====================================================
//  Rock Paper Scissor Arena – Auth Logic
//  Login · Signup · Forgot Password
//  Real Email via EmailJS
// =====================================================
(function () {
    'use strict';

    // ─────────────────────────────────────────────────
    //  ★ EMAILJS CONFIGURATION ★
    //
    //  Follow these steps to enable real email sending:
    //
    //  1. Go to https://www.emailjs.com and create a FREE account
    //  2. Add an Email Service (e.g. Gmail) in the dashboard
    //  3. Create 3 Email Templates with these exact template variable names:
    //
    //     Template 1: "OTP Code" (for forgot password)
    //       Subject: "🔐 Your Rock Paper Scissor Arena OTP: {{otp_code}}"
    //       Body:    "Hi {{to_name}}, your verification code is: {{otp_code}}. It expires in 10 minutes."
    //       Variables used: {{to_name}}, {{to_email}}, {{otp_code}}
    //
    //     Template 2: "Welcome" (for signup)
    //       Subject: "⚔️ Welcome to Rock Paper Scissor Arena, {{to_name}}!"
    //       Body:    "Welcome {{to_name}} (aka {{ingame_name}})! Your account has been created. Time to battle!"
    //       Variables used: {{to_name}}, {{to_email}}, {{ingame_name}}
    //
    //     Template 3: "Login Alert" (for login notification)
    //       Subject: "🔔 Rock Paper Scissor Arena Login Alert"
    //       Body:    "Hi {{to_name}}, you just logged in to Rock Paper Scissor Arena at {{login_time}}."
    //       Variables used: {{to_name}}, {{to_email}}, {{login_time}}
    //
    //  4. Copy your IDs below:
    // ─────────────────────────────────────────────────
    const EMAILJS_CONFIG = {
        publicKey: 'vpAX4Ncw6KS9Pr8FS',         // Dashboard → Account → Public Key
        serviceId: 'service_cd8pxn9',         // Dashboard → Email Services → Service ID
        otpTemplateId: 'template_5e0wm33',    // Template for OTP codes
        welcomeTemplateId: 'template_5a6bzxt',// Template for welcome email
        loginTemplateId: 'template_5a6bzxt',  // Template for login alert
    };

    // Check if EmailJS is configured
    const emailjsReady = typeof emailjs !== 'undefined'
        && EMAILJS_CONFIG.publicKey !== 'YOUR_PUBLIC_KEY';

    // Initialize EmailJS
    if (emailjsReady) {
        emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
        console.log('✅ EmailJS initialized');
    } else {
        console.warn(
            '⚠️ EmailJS not configured. Emails will be simulated.\n' +
            '   To enable real emails, update EMAILJS_CONFIG in auth.js.\n' +
            '   See instructions at the top of the file.'
        );
    }

    // ─────────────────────────────────────────
    //  Email sending helper
    // ─────────────────────────────────────────
    async function sendEmail(templateId, templateParams) {
        if (!emailjsReady) {
            console.log('📧 [Simulated Email]', templateId, templateParams);
            return { status: 200, text: 'simulated' };
        }
        try {
            const response = await emailjs.send(
                EMAILJS_CONFIG.serviceId,
                templateId,
                templateParams
            );
            console.log('📧 Email sent:', response.status, response.text);
            return response;
        } catch (err) {
            console.error('❌ Email failed:', err);
            throw err;
        }
    }

    // Specific senders
    async function sendOtpEmail(toName, toEmail, otpCode) {
        return sendEmail(EMAILJS_CONFIG.otpTemplateId, {
            to_name: toName,
            to_email: toEmail,
            otp_code: otpCode,
        });
    }

    async function sendWelcomeEmail(toName, toEmail, inGameName) {
        return sendEmail(EMAILJS_CONFIG.welcomeTemplateId, {
            to_name: toName,
            to_email: toEmail,
            ingame_name: inGameName,
        });
    }

    async function sendLoginEmail(toName, toEmail) {
        const now = new Date();
        const loginTime = now.toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
        return sendEmail(EMAILJS_CONFIG.loginTemplateId, {
            to_name: toName,
            to_email: toEmail,
            login_time: loginTime,
        });
    }

    // ─────────────────────────────────────────
    //  Storage helpers (LocalStorage "DB")
    // ─────────────────────────────────────────
    const DB_KEY = 'rps_users';
    const AUTH_KEY = 'rps_session';

    function getUsers() {
        try { return JSON.parse(localStorage.getItem(DB_KEY)) || []; }
        catch { return []; }
    }
    function saveUsers(users) {
        localStorage.setItem(DB_KEY, JSON.stringify(users));
    }
    function findUser(field, value) {
        return getUsers().find(u => u[field]?.toLowerCase() === value.toLowerCase());
    }

    function setSession(user) {
        localStorage.setItem(AUTH_KEY, JSON.stringify({
            id: user.id,
            name: user.name,
            surname: user.surname,
            inGameName: user.inGameName,
            email: user.email,
        }));
    }

    // ─────────────────────────────────────────
    //  Redirect if already logged in
    // ─────────────────────────────────────────
    if (localStorage.getItem(AUTH_KEY)) {
        window.location.href = 'index.html';
    }

    // ─────────────────────────────────────────
    //  Panel switching
    // ─────────────────────────────────────────
    function showPanel(id) {
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        const target = document.getElementById(id);
        if (target) target.classList.add('active');
    }

    document.getElementById('go-signup-from-login')?.addEventListener('click', () => showPanel('panel-signup'));
    document.getElementById('go-login-from-signup')?.addEventListener('click', () => showPanel('panel-login'));
    document.getElementById('go-forgot')?.addEventListener('click', () => { showPanel('panel-forgot'); resetForgotFlow(); });
    document.getElementById('go-login-from-forgot')?.addEventListener('click', () => showPanel('panel-login'));

    // ─────────────────────────────────────────
    //  Utility: show / clear field error
    // ─────────────────────────────────────────
    function setError(id, msg) {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
        const input = el?.previousElementSibling?.querySelector('.field-input');
        if (input) input.closest('.field-wrap')?.classList.toggle('error-state', !!msg);
    }
    function clearError(id) { setError(id, ''); }

    function setFormError(id, msg) {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = msg;
        el.classList.toggle('hidden', !msg);
    }

    // ─────────────────────────────────────────
    //  Toast
    // ─────────────────────────────────────────
    function showToast(msg, type = 'default', duration = 3000) {
        let toast = document.getElementById('global-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'global-toast';
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
    }

    // ─────────────────────────────────────────
    //  Loading state for buttons
    // ─────────────────────────────────────────
    function setLoading(btnEl, loading) {
        if (!btnEl) return;
        const textEl = btnEl.querySelector('.btn-text');
        if (loading) {
            btnEl.classList.add('loading');
            btnEl._origText = textEl?.textContent;
            if (textEl) textEl.textContent = 'Sending...';
        } else {
            btnEl.classList.remove('loading');
            if (textEl && btnEl._origText) textEl.textContent = btnEl._origText;
        }
    }

    // ─────────────────────────────────────────
    //  Password toggle visibility
    // ─────────────────────────────────────────
    function wireToggle(btnId, inputId) {
        const btn = document.getElementById(btnId);
        const input = document.getElementById(inputId);
        if (!btn || !input) return;
        btn.addEventListener('click', () => {
            const isText = input.type === 'text';
            input.type = isText ? 'password' : 'text';
            btn.textContent = isText ? '👁️' : '🙈';
        });
    }
    wireToggle('toggle-login-pw', 'login-password');
    wireToggle('toggle-signup-pw', 'signup-password');
    wireToggle('toggle-new-pw', 'new-password');

    // ─────────────────────────────────────────
    //  Password strength indicator (signup)
    // ─────────────────────────────────────────
    function addStrengthBar() {
        const input = document.getElementById('signup-password');
        if (!input) return;
        const wrap = input.closest('.field-group');
        const bar = document.createElement('div');
        bar.className = 'pw-strength';
        bar.innerHTML = '<div class="pw-strength-bar" id="pw-bar"></div>';
        const label = document.createElement('span');
        label.className = 'pw-strength-label';
        label.id = 'pw-label';
        wrap.appendChild(bar);
        wrap.appendChild(label);

        input.addEventListener('input', () => {
            const v = input.value;
            let score = 0;
            if (v.length >= 8) score++;
            if (/[A-Z]/.test(v)) score++;
            if (/[0-9]/.test(v)) score++;
            if (/[^a-zA-Z0-9]/.test(v)) score++;

            const barEl = document.getElementById('pw-bar');
            const labelEl = document.getElementById('pw-label');
            const map = [
                { w: '0%', bg: 'transparent', txt: '' },
                { w: '25%', bg: '#f87171', txt: 'Weak' },
                { w: '50%', bg: '#fbbf24', txt: 'Fair' },
                { w: '75%', bg: '#22d3ee', txt: 'Good' },
                { w: '100%', bg: 'linear-gradient(90deg,#34d399,#059669)', txt: 'Strong 🔥' },
            ];
            barEl.style.width = map[score].w;
            barEl.style.background = map[score].bg;
            labelEl.textContent = map[score].txt;
        });
    }
    addStrengthBar();

    // ─────────────────────────────────────────
    //  Validators
    // ─────────────────────────────────────────
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const PHONE_RE = /^\d{7,15}$/;

    function validateLogin() {
        let ok = true;
        const ign = document.getElementById('login-ingamename').value.trim();
        const name = document.getElementById('login-name').value.trim();
        const em = document.getElementById('login-email').value.trim();
        const pw = document.getElementById('login-password').value;

        clearError('err-login-ingamename');
        clearError('err-login-name');
        clearError('err-login-email');
        clearError('err-login-password');
        setFormError('login-form-error', '');

        if (!ign) { setError('err-login-ingamename', 'In-Game Name is required.'); ok = false; }
        if (!name) { setError('err-login-name', 'Name is required.'); ok = false; }
        if (!EMAIL_RE.test(em)) { setError('err-login-email', 'Enter a valid email.'); ok = false; }
        if (!pw) { setError('err-login-password', 'Password is required.'); ok = false; }
        return ok;
    }

    function validateSignup() {
        let ok = true;
        const name = document.getElementById('signup-name').value.trim();
        const surname = document.getElementById('signup-surname').value.trim();
        const ign = document.getElementById('signup-ingamename').value.trim();
        const em = document.getElementById('signup-email').value.trim();
        const pw = document.getElementById('signup-password').value;
        const cpw = document.getElementById('signup-confirm').value;

        ['err-signup-name', 'err-signup-surname', 'err-signup-ingamename',
            'err-signup-email', 'err-signup-password', 'err-signup-confirm'].forEach(clearError);
        setFormError('signup-form-error', '');

        if (!name) { setError('err-signup-name', 'First name is required.'); ok = false; }
        if (!surname) { setError('err-signup-surname', 'Surname is required.'); ok = false; }
        if (!ign) { setError('err-signup-ingamename', 'In-Game Name is required.'); ok = false; }
        if (!EMAIL_RE.test(em)) { setError('err-signup-email', 'Enter a valid email.'); ok = false; }
        if (pw.length < 8) { setError('err-signup-password', 'Password must be at least 8 characters.'); ok = false; }
        if (pw !== cpw) { setError('err-signup-confirm', 'Passwords do not match.'); ok = false; }
        return ok;
    }

    // ─────────────────────────────────────────
    //  Login form
    // ─────────────────────────────────────────
    document.getElementById('form-login')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateLogin()) return;

        const ign = document.getElementById('login-ingamename').value.trim().toLowerCase();
        const name = document.getElementById('login-name').value.trim().toLowerCase();
        const em = document.getElementById('login-email').value.trim().toLowerCase();
        const pw = document.getElementById('login-password').value;

        const users = getUsers();
        const user = users.find(u =>
            u.inGameName.toLowerCase() === ign &&
            u.name.toLowerCase() === name &&
            u.email.toLowerCase() === em &&
            u.password === hashPw(pw)
        );

        if (!user) {
            setFormError('login-form-error', '❌ Invalid credentials. Please check your details.');
            return;
        }

        // Send login alert email
        const loginBtn = document.getElementById('btn-login');
        setLoading(loginBtn, true);

        try {
            await sendLoginEmail(user.name + ' ' + user.surname, user.email);
            showToast('📧 Login alert sent to your email!', 'success');
        } catch {
            // Don't block login if email fails
            console.warn('Login email failed, proceeding anyway.');
        }

        setSession(user);
        showToast('Welcome back, ' + user.inGameName + '! 🎮', 'success');
        setLoading(loginBtn, false);
        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    });

    // ─────────────────────────────────────────
    //  Signup form
    // ─────────────────────────────────────────
    document.getElementById('form-signup')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateSignup()) return;

        const name = document.getElementById('signup-name').value.trim();
        const surname = document.getElementById('signup-surname').value.trim();
        const ign = document.getElementById('signup-ingamename').value.trim();
        const em = document.getElementById('signup-email').value.trim();
        const pw = document.getElementById('signup-password').value;

        const users = getUsers();

        if (users.find(u => u.email.toLowerCase() === em.toLowerCase())) {
            setFormError('signup-form-error', '❌ An account with this email already exists.');
            return;
        }
        if (users.find(u => u.inGameName.toLowerCase() === ign.toLowerCase())) {
            setFormError('signup-form-error', '❌ That In-Game Name is already taken. Try another.');
            return;
        }

        const newUser = {
            id: Date.now().toString(),
            name,
            surname,
            inGameName: ign,
            email: em,
            password: hashPw(pw),
        };

        // Send welcome email
        const signupBtn = document.getElementById('btn-signup');
        setLoading(signupBtn, true);

        try {
            await sendWelcomeEmail(name + ' ' + surname, em, ign);
            showToast('📧 Welcome email sent to ' + em + '!', 'success');
        } catch {
            console.warn('Welcome email failed, proceeding anyway.');
        }

        users.push(newUser);
        saveUsers(users);
        setSession(newUser);

        showToast('Account created! Welcome to the Arena, ' + ign + '! ⚔️', 'success');
        setLoading(signupBtn, false);
        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    });

    // ─────────────────────────────────────────
    //  Forgot Password Flow
    // ─────────────────────────────────────────
    let forgotState = {
        step: 1,
        email: '',
        emailOTP: '',
        verified: { email: false },
    };

    function resetForgotFlow() {
        forgotState = { step: 1, email: '', emailOTP: '', verified: { email: false } };
        showForgotStep(1);
        updateStepDots(1);
        document.getElementById('forgot-email').value = '';
        document.getElementById('forgot-email-otp').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('new-password-confirm').value = '';
        ['err-forgot-email', 'err-forgot-email-otp', 'err-new-password', 'err-new-password-confirm'].forEach(clearError);
        ['forgot-step1-error', 'forgot-step2-error', 'forgot-step3-error'].forEach(id => setFormError(id, ''));
    }

    function showForgotStep(id) {
        document.querySelectorAll('.forgot-step').forEach(s => s.classList.remove('active'));
        const target = document.getElementById('forgot-step-' + id);
        if (target) target.classList.add('active');
    }

    function updateStepDots(activeNum) {
        const dots = document.querySelectorAll('.step');
        const lines = document.querySelectorAll('.step-line');

        const dotIndex = { 1: 0, 2: 1, 3: 2 };
        const active = dotIndex[activeNum] ?? 0;

        dots.forEach((dot, i) => {
            dot.classList.remove('active', 'done');
            if (i < active) dot.classList.add('done');
            if (i === active) dot.classList.add('active');
        });
        lines.forEach((line, i) => {
            line.classList.toggle('done', i < active);
        });
    }

    // Step 1: Send email OTP
    document.getElementById('btn-send-email-otp')?.addEventListener('click', async () => {
        const em = document.getElementById('forgot-email').value.trim();
        clearError('err-forgot-email');
        setFormError('forgot-step1-error', '');

        if (!EMAIL_RE.test(em)) {
            setError('err-forgot-email', 'Enter a valid email address.');
            return;
        }
        const user = findUser('email', em);
        if (!user) {
            setFormError('forgot-step1-error', '❌ No account found with that email.');
            return;
        }

        forgotState.email = em;
        forgotState.emailOTP = generateOTP();

        // Send real OTP email
        const btn = document.getElementById('btn-send-email-otp');
        setLoading(btn, true);

        try {
            await sendOtpEmail(user.name + ' ' + user.surname, em, forgotState.emailOTP);
            showToast('📧 Verification code sent to ' + em + '!', 'success');

            // Clear the demo hint — real email sent
            document.getElementById('email-otp-hint').textContent = '';
        } catch {
            // If email fails, show code as fallback so user isn't stuck
            document.getElementById('email-otp-hint').textContent =
                '(Email failed — fallback code: ' + forgotState.emailOTP + ')';
            showToast('⚠️ Email failed. Using fallback code shown on screen.', 'error', 5000);
        }

        setLoading(btn, false);
        showForgotStep(2);
        updateStepDots(2);
    });

    // Resend email OTP
    document.getElementById('btn-resend-email')?.addEventListener('click', async () => {
        forgotState.emailOTP = generateOTP();
        const user = findUser('email', forgotState.email);
        const fullName = user ? user.name + ' ' + user.surname : 'User';

        try {
            await sendOtpEmail(fullName, forgotState.email, forgotState.emailOTP);
            showToast('📧 New code sent!', 'success');
            document.getElementById('email-otp-hint').textContent = '';
        } catch {
            document.getElementById('email-otp-hint').textContent =
                '(Email failed — fallback code: ' + forgotState.emailOTP + ')';
            showToast('⚠️ Email failed. Fallback code shown.', 'error');
        }
    });

    // Step 2: Verify email OTP
    document.getElementById('btn-verify-email-otp')?.addEventListener('click', () => {
        const entered = document.getElementById('forgot-email-otp').value.trim();
        clearError('err-forgot-email-otp');
        setFormError('forgot-step2-error', '');

        if (entered.length !== 6) {
            setError('err-forgot-email-otp', 'Enter the 6-digit code.');
            return;
        }
        if (entered !== forgotState.emailOTP) {
            setError('err-forgot-email-otp', 'Incorrect code. Please try again.');
            return;
        }

        forgotState.verified.email = true;
        showToast('✅ Email verified!', 'success');
        showForgotStep('3');
        updateStepDots('3');
    });

    // Step 3: Reset password
    document.getElementById('btn-reset-password')?.addEventListener('click', () => {
        const pw = document.getElementById('new-password').value;
        const cpw = document.getElementById('new-password-confirm').value;
        clearError('err-new-password');
        clearError('err-new-password-confirm');
        setFormError('forgot-step3-error', '');

        if (pw.length < 8) {
            setError('err-new-password', 'Password must be at least 8 characters.');
            return;
        }
        if (pw !== cpw) {
            setError('err-new-password-confirm', 'Passwords do not match.');
            return;
        }
        if (!forgotState.verified.email) {
            setFormError('forgot-step3-error', '❌ Verification not complete.');
            return;
        }

        // Update password in storage
        const users = getUsers();
        const idx = users.findIndex(u => u.email.toLowerCase() === forgotState.email.toLowerCase());
        if (idx === -1) {
            setFormError('forgot-step3-error', '❌ Account not found. Please try again.');
            return;
        }
        users[idx].password = hashPw(pw);
        saveUsers(users);

        showToast('🎉 Password reset successfully! Please sign in.', 'success', 4000);
        setTimeout(() => {
            resetForgotFlow();
            showPanel('panel-login');
        }, 1200);
    });

    // ─────────────────────────────────────────
    //  Helpers
    // ─────────────────────────────────────────
    function generateOTP() {
        return String(Math.floor(100000 + Math.random() * 900000));
    }

    // Simple hash (NOT for real production — just obfuscation in localStorage)
    function hashPw(pw) {
        let hash = 0;
        for (let i = 0; i < pw.length; i++) {
            hash = ((hash << 5) - hash) + pw.charCodeAt(i);
            hash |= 0;
        }
        return 'h_' + Math.abs(hash).toString(36) + '_' + pw.length;
    }

    // ─────────────────────────────────────────
    //  OTP digit auto-format
    // ─────────────────────────────────────────
    document.querySelectorAll('.otp-input').forEach(input => {
        input.addEventListener('input', () => {
            input.value = input.value.replace(/\D/g, '').slice(0, 6);
        });
    });

})();
