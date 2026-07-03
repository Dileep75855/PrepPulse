// Dynamic LLM-Driven Candidate Resume Analyzer

const MOCK_RESUME_TEMPLATE = `
CANDIDATE: Alex Mercer
OBJECTIVE: Aspiring Data Analyst & Software Engineer
CORE SKILLS:
- Database Management: SQL queries, Basic Normalization, MySQL
- Programming: Python (Pandas, basic scripting), C++ (OOPs)
- Core CS: Operating Systems concepts (Threads), Computer Networks (OSI layers)
- Visualizations: PowerBI (Bar charts, data loading)
EXPERIENCE:
- Completed 2 database projects using Python and MySQL.
- Simulated packet routing protocols in local academic labs.
`;

export function initResumeAnalyzer() {
    const dragZone = document.getElementById('resume-drag-zone');
    const textarea = document.getElementById('resume-text-input');
    const analyzeBtn = document.getElementById('resume-btn-analyze');
    const logsContainer = document.getElementById('resume-extractor-logs');
    
    // Scores
    const scoreCapg = document.getElementById('resume-score-capg');
    const scoreCogn = document.getElementById('resume-score-cogn');
    const scoreTcs = document.getElementById('resume-score-tcs');
    const scoreAcen = document.getElementById('resume-score-acen');
    
    const breakdownList = document.getElementById('resume-breakdown-list');

    // Drag and Drop simulation
    dragZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dragZone.style.borderColor = 'var(--accent-cyan)';
    });

    dragZone.addEventListener('dragleave', () => {
        dragZone.style.borderColor = '';
    });

    dragZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dragZone.style.borderColor = '';
        
        // Simulating loading mock file
        textarea.value = MOCK_RESUME_TEMPLATE.trim();
        addLog("[SYSTEM] File uploaded: resume_alex_mercer.pdf (142 KB)", "success");
        addLog("[SYSTEM] Extracted text node loaded into raw text buffer.", "active");
    });

    function addLog(text, type = '') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
        logsContainer.appendChild(entry);
        logsContainer.scrollTop = logsContainer.scrollHeight;
    }

    function runAnalysis() {
        let resumeText = textarea.value.trim();
        if (!resumeText) {
            // Auto fill pre-written template if empty for demo purposes
            textarea.value = MOCK_RESUME_TEMPLATE.trim();
            resumeText = MOCK_RESUME_TEMPLATE.trim();
            addLog("[SYSTEM] Raw input blank. Loading demo candidate profile...", "active");
        }

        analyzeBtn.disabled = true;
        analyzeBtn.textContent = "Extracting Mappings...";
        logsContainer.innerHTML = '';
        
        // Reset scores
        scoreCapg.textContent = '--%';
        scoreCogn.textContent = '--%';
        scoreTcs.textContent = '--%';
        scoreAcen.textContent = '--%';
        
        breakdownList.innerHTML = '<div class="breakdown-item">Running NLP matching engines over target models...</div>';

        // Simulated processing timeline
        const steps = [
            { t: 0, msg: "Initializing isolated container extraction node...", type: "active" },
            { t: 500, msg: "Extracting document nodes and token vectors...", type: "" },
            { t: 1000, msg: "Evaluating Data Systems alignment (SQL, CTEs)...", type: "" },
            { t: 1500, msg: "Evaluating CS Core alignment (DBMS Normalization, OS)...", type: "" },
            { t: 2000, msg: "Running Redis indexing queries on taxonomy weights...", type: "" },
            { t: 2500, msg: "LLM Candidate Extractor calculation complete.", type: "success" }
        ];

        steps.forEach(step => {
            setTimeout(() => {
                addLog(step.msg, step.type);
                if (step.msg.includes("complete")) {
                    finishAnalysis(resumeText);
                }
            }, step.t);
        });
    }

    function finishAnalysis(text) {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Run LLM Extractor Matching";

        // Simple scoring algorithm based on keywords
        const keywords = {
            sql: text.toLowerCase().includes("sql"),
            cte: text.toLowerCase().includes("cte") || text.toLowerCase().includes("common table"),
            python: text.toLowerCase().includes("python"),
            pandas: text.toLowerCase().includes("pandas"),
            powerbi: text.toLowerCase().includes("powerbi") || text.toLowerCase().includes("power bi"),
            dbms: text.toLowerCase().includes("dbms") || text.toLowerCase().includes("database"),
            os: text.toLowerCase().includes("os") || text.toLowerCase().includes("operating system"),
            networking: text.toLowerCase().includes("network") || text.toLowerCase().includes("tcp")
        };

        // Base scores
        let capg = 55;
        let cogn = 60;
        let tcs = 50;
        let acen = 65;

        // Weights adjustments
        if (keywords.sql) { capg += 15; tcs += 10; }
        if (keywords.cte) { capg += 15; }
        if (keywords.python) { tcs += 10; acen += 10; }
        if (keywords.pandas) { capg += 10; }
        if (keywords.powerbi) { capg += 10; acen += 10; }
        if (keywords.dbms) { cogn += 15; }
        if (keywords.os) { cogn += 15; tcs += 10; }
        if (keywords.networking) { cogn += 10; }

        // Set caps
        capg = Math.min(98, capg);
        cogn = Math.min(98, cogn);
        tcs = Math.min(98, tcs);
        acen = Math.min(98, acen);

        // Animate count-up scores
        animateScore(scoreCapg, capg);
        animateScore(scoreCogn, cogn);
        animateScore(scoreTcs, tcs);
        animateScore(scoreAcen, acen);

        // Generate recommendations
        breakdownList.innerHTML = '';
        
        const recommendations = [];
        if (!keywords.cte) {
            recommendations.push("<strong>[Capgemini Correction]</strong> Add <em>Common Table Expressions (CTEs)</em> and <em>Window Functions</em> to SQL references to boost Data Systems score by 15%.");
        }
        if (!keywords.pandas) {
            recommendations.push("<strong>[Data Analytics Correction]</strong> Reference <em>Pandas DataFrame parsing</em> or <em>NumPy matrix configurations</em> to enhance pipeline matching.");
        }
        if (!keywords.dbms || !keywords.os) {
            recommendations.push("<strong>[Cognizant Correction]</strong> Include structural terms like <em>ACID Compliance</em>, <em>Normalization (BCNF)</em>, or <em>Process Scheduling</em> to align with Core CS requirements.");
        }
        if (recommendations.length === 0) {
            recommendations.push("<strong>[Excellent Profile Alignment]</strong> Candidate vectors perfectly matched. Initialize test simulation nodes.");
        }

        recommendations.forEach(rec => {
            const item = document.createElement('div');
            item.className = 'breakdown-item';
            item.innerHTML = rec;
            breakdownList.appendChild(item);
        });
    }

    function animateScore(element, targetVal) {
        let current = 0;
        const interval = setInterval(() => {
            current += 2;
            if (current >= targetVal) {
                current = targetVal;
                clearInterval(interval);
            }
            element.textContent = `${current}%`;
        }, 15);
    }

    analyzeBtn.addEventListener('click', runAnalysis);
}
