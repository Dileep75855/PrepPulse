// Career Upskilling Roadmaps Module

const ROADMAPS_DATA = {
    analytics: [
        {
            id: 'analytics-p1',
            title: 'Phase 1: Relational Query Architecture (SQL)',
            desc: 'Advanced querying, JOINs, CTEs, Window functions & optimization.',
            topics: [
                'Advanced Querying Syntax (SELECT, GROUP BY, HAVING)',
                'Multi-Table JOIN Mechanics (INNER, OUTER, CROSS, SELF JOIN)',
                'Common Table Expressions (CTEs) & Recursive Queries',
                'Correlated and Nested Subqueries',
                'Window Functions (ROW_NUMBER, DENSE_RANK, LEAD, LAG, SUM OVER)',
                'Query Index Tuning & Execution Plan Analysis'
            ]
        },
        {
            id: 'analytics-p2',
            title: 'Phase 2: Automated Pipeline Programming (Python)',
            desc: 'Data engineering pipelines, NumPy, Pandas matrix manipulations.',
            topics: [
                'Analytical Environments (Jupyter, VS Code setup)',
                'Pandas DataFrame Parsing & Filtering',
                'NumPy Matrix Configurations & Linear Algebra',
                'Data Cleaning & Deduplication Routines',
                'File Formats Integration (CSV, JSON, Parquet, SQL export)'
            ]
        },
        {
            id: 'analytics-p3',
            title: 'Phase 3: Visual Intelligence & Dashboards',
            desc: 'Semantic modeling inside PowerBI, DAX measures, dashboards.',
            topics: [
                'Semantic Data Modeling inside PowerBI',
                'Dimensional Modeling (Star/Snowflake Schemas)',
                'Custom DAX Metrics (CALCULATE, FILTER, time intelligence)',
                'Complex Parameter Grouping & Slicers',
                'Dashboard Rendering & Mobile View optimization'
            ]
        }
    ],
    cs: [
        {
            id: 'cs-p1',
            title: 'Database Management Systems (DBMS)',
            desc: 'Relational logic, normalization theory, transactions.',
            topics: [
                'ACID Compliance & Transaction Control (Commit, Rollback)',
                'Normalization Tiers (1NF, 2NF, 3NF, BCNF)',
                'Transaction Isolation States & Anomalies (Dirty Read, Phantom Read)',
                'Concurrency Control Protocols (2PL, Timestamp ordering)',
                'Database Indexes (B-Trees, Hash indexes)'
            ]
        },
        {
            id: 'cs-p2',
            title: 'Operating Systems (OS)',
            desc: 'Process concurrency scheduling, memory, deadlocks.',
            topics: [
                'Process Scheduling Algorithms (FCFS, SJF, Round Robin, SRTF)',
                'Deadlock Prevention & Recovery (Bankers Algorithm)',
                'Virtual Memory Segmentation & Paging',
                'Thread Synchronization & Semaphores',
                'Page Replacement Policies (FIFO, LRU, Optimal)'
            ]
        },
        {
            id: 'cs-p3',
            title: 'Computer Networks (CN)',
            desc: 'OSI structural stack, routing protocols, handshakes.',
            topics: [
                'Deep Packet Routing Protocols (OSPF, BGP, RIP)',
                'OSI Layer Architectures & Encapsulation Flow',
                'Full TCP/IP Structural Handshakes (3-way handshake, teardown)',
                'IP Addressing, Subnetting & CIDR notation',
                'Application Protocols Mechanics (HTTP/S, DNS, SMTP, DHCP)'
            ]
        }
    ]
};

// Track user progress state in localStorage
let userProgress = JSON.parse(localStorage.getItem('preppulse_roadmap_progress')) || {};

export function initRoadmaps() {
    const nodesContainer = document.getElementById('roadmap-nodes-container');
    const analyticsBtn = document.getElementById('track-btn-analytics');
    const csBtn = document.getElementById('track-btn-cs');
    const sidebarTitle = document.getElementById('roadmap-active-node-title');
    const sidebarDesc = document.getElementById('roadmap-active-node-desc');
    const topicList = document.getElementById('roadmap-topic-list');
    
    let activeTrack = 'analytics';
    let activeNodeId = null;

    function saveProgress() {
        localStorage.setItem('preppulse_roadmap_progress', JSON.stringify(userProgress));
        updateProgressMetrics();
    }

    function updateProgressMetrics() {
        const trackData = ROADMAPS_DATA[activeTrack];
        let totalTopics = 0;
        let checkedTopics = 0;
        let completedPhasesCount = 0;

        trackData.forEach(phase => {
            let phaseCompleted = true;
            phase.topics.forEach(topic => {
                totalTopics++;
                const key = `${activeTrack}_${phase.id}_${topic}`;
                if (userProgress[key]) {
                    checkedTopics++;
                } else {
                    phaseCompleted = false;
                }
            });
            if (phaseCompleted) completedPhasesCount++;
        });

        // Compute percentage
        const percentage = totalTopics > 0 ? Math.round((checkedTopics / totalTopics) * 100) : 0;
        
        // Update SVG circle
        const circleBar = document.getElementById('roadmap-circle-bar');
        const circumference = 2 * Math.PI * 50; // 314.16
        const offset = circumference - (percentage / 100) * circumference;
        circleBar.style.strokeDashoffset = offset;

        // Update texts
        document.getElementById('roadmap-progress-percent').textContent = `${percentage}%`;
        document.getElementById('roadmap-progress-summary').textContent = `${completedPhasesCount} of ${trackData.length} phases completed`;

        // Update node card checkmarks
        trackData.forEach(phase => {
            const nodeEl = document.getElementById(`node-card-${phase.id}`);
            if (!nodeEl) return;

            let allChecked = true;
            phase.topics.forEach(t => {
                if (!userProgress[`${activeTrack}_${phase.id}_${t}`]) {
                    allChecked = false;
                }
            });

            if (allChecked) {
                nodeEl.classList.add('completed');
                nodeEl.querySelector('.node-status').innerHTML = '&#10003;';
            } else {
                nodeEl.classList.remove('completed');
                nodeEl.querySelector('.node-status').innerHTML = '&bull;';
            }
        });
    }

    function renderSyllabus(phase) {
        sidebarTitle.textContent = phase.title;
        sidebarDesc.textContent = phase.desc;
        topicList.innerHTML = '';

        phase.topics.forEach(topic => {
            const key = `${activeTrack}_${phase.id}_${topic}`;
            const isChecked = !!userProgress[key];

            const item = document.createElement('div');
            item.className = `topic-item ${isChecked ? 'checked' : ''}`;
            item.innerHTML = `
                <span>${topic}</span>
                <div class="checkbox-wrap">
                    ${isChecked ? '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" style="color: var(--bg-primary)"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
                </div>
            `;

            // Toggle item state
            item.addEventListener('click', () => {
                userProgress[key] = !userProgress[key];
                if (userProgress[key]) {
                    item.classList.add('checked');
                    item.querySelector('.checkbox-wrap').innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" style="color: var(--bg-primary)"><polyline points="20 6 9 17 4 12"></polyline></svg>';
                } else {
                    item.classList.remove('checked');
                    item.querySelector('.checkbox-wrap').innerHTML = '';
                    delete userProgress[key];
                }
                saveProgress();
            });

            topicList.appendChild(item);
        });
    }

    function renderTrack() {
        const trackData = ROADMAPS_DATA[activeTrack];
        nodesContainer.innerHTML = '';

        trackData.forEach((phase, index) => {
            const card = document.createElement('div');
            card.id = `node-card-${phase.id}`;
            card.className = `roadmap-node glass-card ${phase.id === activeNodeId ? 'active' : ''}`;
            
            // Layout styling classes
            if (index === 0) card.classList.add('top-node');
            else card.classList.add('mid-node');

            card.innerHTML = `
                <div class="node-info">
                    <h4>${phase.title.split('—')[0].split(':')[1]?.trim() || phase.title}</h4>
                    <p>Phase ${index + 1} &bull; ${phase.topics.length} Syllabus items</p>
                </div>
                <div class="node-status">&bull;</div>
            `;

            card.addEventListener('click', () => {
                // Remove active class from previous
                document.querySelectorAll('.roadmap-node').forEach(n => n.classList.remove('active'));
                card.classList.add('active');
                activeNodeId = phase.id;
                renderSyllabus(phase);
            });

            nodesContainer.appendChild(card);
        });

        // Set first node as active initially if none selected
        if (trackData.length > 0) {
            activeNodeId = trackData[0].id;
            const firstNode = document.getElementById(`node-card-${activeNodeId}`);
            if (firstNode) firstNode.classList.add('active');
            renderSyllabus(trackData[0]);
        }

        updateProgressMetrics();
    }

    // Toggle track buttons
    analyticsBtn.addEventListener('click', () => {
        if (activeTrack !== 'analytics') {
            activeTrack = 'analytics';
            analyticsBtn.classList.add('active');
            csBtn.classList.remove('active');
            renderTrack();
        }
    });

    csBtn.addEventListener('click', () => {
        if (activeTrack !== 'cs') {
            activeTrack = 'cs';
            csBtn.classList.add('active');
            analyticsBtn.classList.remove('active');
            renderTrack();
        }
    });

    // Custom search event handler from search bar queries
    document.addEventListener('search-roadmap', (e) => {
        const target = e.detail;
        if (target === 'sql' && activeTrack !== 'analytics') {
            activeTrack = 'analytics';
            analyticsBtn.classList.add('active');
            csBtn.classList.remove('active');
            renderTrack();
        }
    });

    // Initial render
    renderTrack();
}
