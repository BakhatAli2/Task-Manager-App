/**
 * TaskFlow Pro - Authentication Engine (auth.js)
 */

// 1. LOGIN PROCESSOR
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const loginBtn = e.target.querySelector('button');

    // UI Loading State
    const originalBtnText = loginBtn.innerHTML;
    loginBtn.disabled = true;
    loginBtn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i> Verifying...`;

    setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', email); // Tracking unique user
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = '/dashboard';
        } else {
            loginBtn.disabled = false;
            loginBtn.innerHTML = originalBtnText;
            alert("❌ Access Denied: First Create Account.");
        }
    }, 800); 
});

// 2. SIGNUP PROCESSOR
document.getElementById('signupForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const nationality = document.getElementById('nationality').value;
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;

    let users = JSON.parse(localStorage.getItem('users')) || [];

    if (users.some(u => u.email === email)) {
        alert("This email is already registered!");
        return;
    }

    const newUser = { 
        name: `${firstName} ${lastName}`, 
        email, 
        nationality, 
        phone, 
        password 
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    alert("✅ Account Created Successfully! Please login.");
    window.location.href = '/'; 
});

// 3. SECURITY GUARD
if (window.location.pathname.includes('dashboard') || 
    window.location.pathname.includes('analytics') || 
    window.location.pathname.includes('schedule')) {
    if (!localStorage.getItem('isLoggedIn')) {
        window.location.href = '/';
    }
}