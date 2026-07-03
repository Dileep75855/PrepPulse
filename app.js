// PrepPulse Main Coordinator & SPA Router
import { initJamConsole } from './js/jamConsole.js';
import { initPracticeEngine } from './js/practiceEngine.js';
import { initResumeAnalyzer } from './js/resumeAnalyzer.js';
import { initCodeCompiler } from './js/codeCompiler.js';
import { initSchemaViewer } from './js/schemaViewer.js';
import { initRoadmaps } from './js/roadmapEngine.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation Routing Handler
    const navItems = document.querySelectorAll('.nav-item');
    const viewPanels = document.querySelectorAll('.view-panel');
    const searchBar = document.getElementById('header-search-bar');

    function switchView(viewId) {
        // Toggle Active Panel
        viewPanels.forEach(panel => {
            if (panel.id === `view-${viewId}`) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        });

        // Toggle Sidebar Active State
        navItems.forEach(item => {
            if (item.getAttribute('data-view') === viewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Scroll to top of content
        document.querySelector('.main-content').scrollTop = 0;
    }

    // Bind sidebar clicks
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewId = item.getAttribute('data-view');
            switchView(viewId);
        });
    });

    // Bind Taxonomy selector cards on dashboard
    document.querySelectorAll('.tax-card').forEach(card => {
        card.addEventListener('click', () => {
            const route = card.getAttribute('data-route');
            switchView(route);
        });
    });

    // 2. Ticker and Live Telemetry Animation
    const activeUsersEl = document.getElementById('sidebar-active-users');
    let activeUsers = 124192;

    setInterval(() => {
        // Mock slight changes to users count
        const fluctuation = Math.floor(Math.random() * 21) - 10; // -10 to +10
        activeUsers += fluctuation;
        activeUsersEl.textContent = activeUsers.toLocaleString();
    }, 3000);

    // 3. Global Search Event Simulation
    searchBar.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = searchBar.value.trim().toLowerCase();
            if (!query) return;

            // Route search to appropriate sections
            if (query.includes('sql') || query.includes('join') || query.includes('window') || query.includes('cte')) {
                switchView('roadmaps');
                // Dispatch event to track analytics sql phase
                document.dispatchEvent(new CustomEvent('search-roadmap', { detail: 'sql' }));
            } else if (query.includes('dbms') || query.includes('schema') || query.includes('table') || query.includes('user')) {
                switchView('schema');
                document.dispatchEvent(new CustomEvent('search-schema', { detail: query }));
            } else if (query.includes('jam') || query.includes('present') || query.includes('soft') || query.includes('communication')) {
                switchView('jam');
            } else if (query.includes('resume') || query.includes('anal') || query.includes('profile')) {
                switchView('resume');
            } else if (query.includes('compile') || query.includes('code') || query.includes('python') || query.includes('go')) {
                switchView('compiler');
            } else {
                switchView('practice');
            }
            searchBar.value = '';
        }
    });

    // Hero banner actions
    document.getElementById('hero-btn-membership').addEventListener('click', () => {
        switchView('schema'); // Take them to schema/entitlement db to see subscription tier!
    });
    
    document.getElementById('hero-btn-benchmark').addEventListener('click', () => {
        switchView('practice'); // Starts testing node
    });

    // Dispatch buttons on dispatch feed
    document.querySelectorAll('.btn-apply-dispatch').forEach(btn => {
        btn.addEventListener('click', () => {
            switchView('resume'); // To upload resume and check matching first!
        });
    });

    document.querySelectorAll('.btn-blueprint-dispatch').forEach(btn => {
        btn.addEventListener('click', () => {
            switchView('roadmaps'); // Redirect to roadmaps details
        });
    });

    // 4. Modules Initializations
    initJamConsole();
    initPracticeEngine();
    initResumeAnalyzer();
    initCodeCompiler();
    initSchemaViewer();
    initRoadmaps();
});
