const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Serve static files seamlessly directly from public root directory
app.use(express.static(path.join(__dirname, 'public')));
// Fallback setup specifically tracking js folders up inside structure cleanly
app.use('/js', express.static(path.join(__dirname, 'public', 'js')));

// 1. Home Base Endpoint Route (Maps directly to Root Core)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'login.html'));
});

// 2. Signup Page Mapping Execution Pipeline Routing
app.get(['/signup', '/signup.html'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'signup.html'));
});

// 3. User Operational Core Dashboard Layout Engine
app.get(['/dashboard', '/dashboard.html'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'dashboard.html'));
});

// 4. Analytics Strategy Evaluation Layout Core Page
app.get(['/analytics', '/analytics.html'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'analytics.html'));
});

// 5. Calendar Scheduling Activity System Component Page
app.get(['/schedule', '/schedule.html'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pages', 'schedule.html'));
});

// Server Initialization
app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`✅ TaskFlow Pro Node Cluster Engine Online!`);
    console.log(`🚀 Access Portal URL: http://localhost:${PORT}`);
    console.log(`==================================================\n`);
});