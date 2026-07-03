// PostgreSQL Schema Viewer Module

const SCHEMA_DATA = {
    users: {
        desc: "Core Account Entities storing credentials and creation timestamps.",
        columns: [
            { name: "id", type: "SERIAL", key: "PK", nullability: "NOT NULL" },
            { name: "name", type: "VARCHAR(100)", key: "", nullability: "NOT NULL" },
            { name: "email", type: "VARCHAR(150)", key: "UNIQUE", nullability: "NOT NULL" },
            { name: "password_hash", type: "VARCHAR(255)", key: "", nullability: "NOT NULL" },
            { name: "created_at", type: "TIMESTAMP WITH TZ", key: "", nullability: "DEFAULT NOW()" }
        ],
        rows: [
            { id: 1, name: "Alex Mercer", email: "alex@preppulse.io", password_hash: "$2b$12$eX8m7p...", created_at: "2026-06-01" },
            { id: 2, name: "Sarah Connor", email: "sarah@preppulse.io", password_hash: "$2b$12$Kx9r8z...", created_at: "2026-06-15" },
            { id: 3, name: "Bruce Wayne", email: "bruce@preppulse.io", password_hash: "$2b$12$vN9k7p...", created_at: "2026-07-01" }
        ]
    },
    subscriptions: {
        desc: "Access Entitlement Subsystem mapping users to specific billing tiers.",
        columns: [
            { name: "id", type: "SERIAL", key: "PK", nullability: "NOT NULL" },
            { name: "user_id", type: "INT", key: "FK -> users(id)", nullability: "ON DELETE CASCADE" },
            { name: "tier_level", type: "VARCHAR(50)", key: "", nullability: "NOT NULL" },
            { name: "expires_at", type: "TIMESTAMP WITH TZ", key: "", nullability: "NOT NULL" },
            { name: "is_active", type: "BOOLEAN", key: "", nullability: "DEFAULT TRUE" }
        ],
        rows: [
            { id: 1, user_id: 1, tier_level: "Premium Elite Console", expires_at: "2027-06-01", is_active: "true" },
            { id: 2, user_id: 2, tier_level: "Basic Assessment Portal", expires_at: "2026-12-15", is_active: "true" },
            { id: 3, user_id: 3, tier_level: "Premium Elite Console", expires_at: "2027-07-01", is_active: "true" }
        ]
    },
    questions: {
        desc: "Question Storage Array hosting multiple choice categories and solutions.",
        columns: [
            { name: "id", type: "SERIAL", key: "PK", nullability: "NOT NULL" },
            { name: "category", type: "VARCHAR(100)", key: "", nullability: "NOT NULL" },
            { name: "company_tag", type: "VARCHAR(100)", key: "INDEXED", nullability: "NOT NULL" },
            { name: "problem_statement", type: "TEXT", key: "", nullability: "NOT NULL" },
            { name: "options", type: "JSONB", key: "", nullability: "NOT NULL" },
            { name: "correct_option", type: "CHAR(1)", key: "", nullability: "NOT NULL" },
            { name: "text_solution", type: "TEXT", key: "", nullability: "NULLABLE" },
            { name: "video_url_id", type: "VARCHAR(100)", key: "", nullability: "NULLABLE" }
        ],
        rows: [
            { id: 12, category: "Quant", company_tag: "Capgemini", problem_statement: "Worker Alpha can complete...", options: '{"A":"6.5","B":"7.0","C":"7.5","D":"8.0"}', correct_option: "C", text_solution: "Efficiency ratio...", video_url_id: "vid_quant_12" },
            { id: 13, category: "DBMS", company_tag: "Cognizant", problem_statement: "Explain normalization steps...", options: '{"A":"1NF","B":"2NF","C":"3NF","D":"BCNF"}', correct_option: "D", text_solution: "Normal forms...", video_url_id: "vid_dbms_13" }
        ]
    },
    user_progress: {
        desc: "Performance Telemetry tracking user attempts, correctness, and solved times.",
        columns: [
            { name: "user_id", type: "INT", key: "FK -> users(id)", nullability: "NOT NULL" },
            { name: "question_id", type: "INT", key: "FK -> questions(id)", nullability: "NOT NULL" },
            { name: "is_correct", type: "BOOLEAN", key: "", nullability: "DEFAULT TRUE" },
            { name: "solved_at", type: "TIMESTAMP WITH TZ", key: "", nullability: "DEFAULT NOW()" }
        ],
        rows: [
            { user_id: 1, question_id: 12, is_correct: "true", solved_at: "2026-07-03" },
            { user_id: 1, question_id: 13, is_correct: "false", solved_at: "2026-07-03" }
        ]
    }
};

export function initSchemaViewer() {
    const tableButtons = document.querySelectorAll('.table-list-btn');
    const tableTitle = document.getElementById('schema-table-title');
    const tableDesc = document.getElementById('schema-table-desc');
    const columnsWrapper = document.getElementById('schema-columns-wrapper');
    
    // SQL terminal elements
    const sqlInput = document.getElementById('schema-sql-input');
    const runSqlBtn = document.getElementById('schema-btn-execute-sql');
    const sqlResult = document.getElementById('schema-sql-result');

    function renderTableInfo(tableName) {
        const table = SCHEMA_DATA[tableName];
        if (!table) return;

        tableTitle.textContent = `TABLE: ${tableName}`;
        tableDesc.textContent = table.desc;

        // Render Columns Grid
        columnsWrapper.innerHTML = `
            <div class="col-header">Column Name</div>
            <div class="col-header">DataType</div>
            <div class="col-header">Key Attribute</div>
            <div class="col-header">Nullability / Default</div>
        `;

        table.columns.forEach(col => {
            const nameDiv = document.createElement('div');
            nameDiv.className = 'col-row col-name';
            nameDiv.textContent = col.name;

            const typeDiv = document.createElement('div');
            typeDiv.className = 'col-row col-type';
            typeDiv.textContent = col.type;

            const keyDiv = document.createElement('div');
            keyDiv.className = 'col-row col-key';
            keyDiv.textContent = col.key || '—';

            const nullDiv = document.createElement('div');
            nullDiv.className = 'col-row';
            nullDiv.textContent = col.nullability;

            columnsWrapper.appendChild(nameDiv);
            columnsWrapper.appendChild(typeDiv);
            columnsWrapper.appendChild(keyDiv);
            columnsWrapper.appendChild(nullDiv);
        });
    }

    // Table buttons toggles
    tableButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tableButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const tableName = btn.getAttribute('data-table');
            renderTableInfo(tableName);
        });
    });

    // Mock SQL Query Runner
    function executeSQLQuery(queryText) {
        const cleanQuery = queryText.trim().replace(/;$/, '').toLowerCase();
        
        if (!cleanQuery.startsWith('select') && !cleanQuery.startsWith('explain')) {
            sqlResult.innerHTML = `<div class="sql-result-empty" style="color: var(--error)">Only SELECT query strings or EXPLAIN analyses are permitted in this console simulation.</div>`;
            return;
        }

        // EXPLAIN ANALYZE
        if (cleanQuery.includes('explain')) {
            sqlResult.innerHTML = `
                <table class="sql-result-table">
                    <thead>
                        <tr><th>QUERY PLAN INDICATOR (INDEXED OPTIMIZATION)</th></tr>
                    </thead>
                    <tbody>
                        <tr><td>Index Scan using idx_questions_company_lookup on questions (cost=0.15..8.27 rows=1 width=324)</td></tr>
                        <tr><td>&nbsp;&nbsp;Index Cond: (company_tag = 'Capgemini'::text)</td></tr>
                        <tr><td>Planning Time: 0.082 ms</td></tr>
                        <tr><td>Execution Time: 0.124 ms</td></tr>
                    </tbody>
                </table>
            `;
            return;
        }

        // SELECT matches
        let targetTable = null;
        if (cleanQuery.includes('from users')) targetTable = 'users';
        else if (cleanQuery.includes('from subscriptions')) targetTable = 'subscriptions';
        else if (cleanQuery.includes('from questions')) targetTable = 'questions';
        else if (cleanQuery.includes('from user_progress')) targetTable = 'user_progress';

        if (!targetTable) {
            sqlResult.innerHTML = `<div class="sql-result-empty" style="color: var(--warning)">Table mapping error: Table not recognized in raw schema array.</div>`;
            return;
        }

        const data = SCHEMA_DATA[targetTable];
        let filterActive = cleanQuery.includes('where');
        let limitActive = cleanQuery.includes('limit');
        
        let selectColumns = [];
        if (cleanQuery.includes('select *')) {
            selectColumns = data.columns.map(c => c.name);
        } else {
            // Extract custom columns
            const match = cleanQuery.match(/select\s+(.+?)\s+from/);
            if (match && match[1]) {
                selectColumns = match[1].split(',').map(s => s.trim());
            } else {
                selectColumns = data.columns.map(c => c.name);
            }
        }

        // Render table results
        let headersHTML = selectColumns.map(col => `<th>${col}</th>`).join('');
        let rowsHTML = '';

        let itemsToRender = [...data.rows];

        // Basic filter mock overrides
        if (filterActive) {
            if (cleanQuery.includes("tier_level = 'premium'")) {
                itemsToRender = itemsToRender.filter(r => r.tier_level.includes("Premium"));
            } else if (cleanQuery.includes("is_active = true")) {
                itemsToRender = itemsToRender.filter(r => r.is_active === "true");
            }
        }

        if (limitActive) {
            const limitMatch = cleanQuery.match(/limit\s+(\d+)/);
            if (limitMatch && limitMatch[1]) {
                const limitVal = parseInt(limitMatch[1]);
                itemsToRender = itemsToRender.slice(0, limitVal);
            }
        }

        if (itemsToRender.length === 0) {
            sqlResult.innerHTML = `<div class="sql-result-empty">Query returned 0 matches.</div>`;
            return;
        }

        itemsToRender.forEach(row => {
            let cellsHTML = selectColumns.map(col => {
                let cellVal = row[col];
                if (cellVal === undefined) cellVal = "—";
                // JSON formatter fallback
                if (typeof cellVal === 'object') cellVal = JSON.stringify(cellVal);
                return `<td>${cellVal}</td>`;
            }).join('');
            rowsHTML += `<tr>${cellsHTML}</tr>`;
        });

        sqlResult.innerHTML = `
            <table class="sql-result-table">
                <thead><tr>${headersHTML}</tr></thead>
                <tbody>${rowsHTML}</tbody>
            </table>
        `;
    }

    runSqlBtn.addEventListener('click', () => {
        executeSQLQuery(sqlInput.value);
    });

    // SQL Shortcuts bindings
    document.querySelectorAll('.sql-shortcut-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const sql = btn.getAttribute('data-sql');
            sqlInput.value = sql;
            executeSQLQuery(sql);
        });
    });

    // Custom search events listeners (maps search to tables schema select)
    document.addEventListener('search-schema', (e) => {
        const query = e.detail;
        let matchedTable = null;

        if (query.includes('subscription')) matchedTable = 'subscriptions';
        else if (query.includes('question')) matchedTable = 'questions';
        else if (query.includes('progress') || query.includes('telemetry')) matchedTable = 'user_progress';
        else matchedTable = 'users';

        // Toggle table button click
        const btn = document.querySelector(`.table-list-btn[data-table="${matchedTable}"]`);
        if (btn) btn.click();
    });

    // Initial render
    renderTableInfo('users');
    executeSQLQuery(sqlInput.value);
}
