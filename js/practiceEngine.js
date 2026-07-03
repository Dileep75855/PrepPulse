// High-Fidelity Practice Engine & Telemetry Layout

const QUESTION_DATA = {
    statement: "Worker Alpha can complete a targeted deployment routine in 12 days. Worker Beta registers an efficiency scale improvement of exactly 60% relative to Worker Alpha. Compute the precise execution duration required for Worker Beta to process the same payload independently.",
    options: [
        { key: "Alpha", val: "6.5 Operational Target Days" },
        { key: "Beta", val: "7.0 Operational Target Days" },
        { key: "Gamma", val: "7.5 Operational Target Days" },
        { key: "Delta", val: "8.0 Operational Target Days" }
    ],
    correct: "Gamma",
    solution: `
        <p><strong>Efficiency Ratio Analysis:</strong></p>
        <p>Let efficiency of Worker Alpha = <span class="math-formula">100%</span></p>
        <p>Worker Beta Registers an efficiency scale improvement of <span class="math-formula">60%</span> relative to Worker Alpha.</p>
        <p>Thus, efficiency of Worker Beta = <span class="math-formula">100 + 60 = 160%</span></p>
        
        <p class="math-block">\\text{Efficiency Ratio (Alpha : Beta)} = 100 : 160 = 5 : 8</p>
        
        <p><strong>Inverse Proportion Model:</strong></p>
        <p>Since efficiency and time are inversely proportional for the same workload:</p>
        <p class="math-block">\\text{Time Ratio (Alpha : Beta)} = 8 : 5</p>
        
        <p>Given that Worker Alpha requires <span class="math-formula">12 Days</span>:</p>
        <p class="math-block">8\\text{ units} = 12\\text{ Days} \\implies 1\\text{ unit} = 1.5\\text{ Days}</p>
        <p class="math-block">\\text{Target duration for Beta} = 5 \\times 1.5 = 7.5\\text{ Days}</p>
        
        <p>Therefore, the selection is confirmed as <strong style="color: var(--accent-teal);">Option Gamma (7.5 Days)</strong>.</p>
    `
};

export function initPracticeEngine() {
    const optionsWrapper = document.getElementById('practice-options-wrapper');
    const transmitBtn = document.getElementById('practice-btn-transmit');
    const stashBtn = document.getElementById('practice-btn-stash');
    const nextBtn = document.getElementById('practice-btn-next');
    const solutionDrawer = document.getElementById('practice-solution-drawer');
    const solutionBody = document.getElementById('practice-solution-body');
    const timeStat = document.getElementById('practice-stat-time');
    const accStat = document.getElementById('practice-stat-acc');
    const solvedStat = document.getElementById('practice-stat-solved');

    let selectedOption = null;
    let isSubmitted = false;
    let secondsElapsed = 134; // 2 mins 14s initial
    let overallAccuracy = 83;
    let solvedCount = 11;
    let totalAttempts = 13;

    // Timer Interval
    setInterval(() => {
        if (isSubmitted) return; // Freeze timer once submitted
        secondsElapsed++;
        const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
        const secs = String(secondsElapsed % 60).padStart(2, '0');
        timeStat.textContent = `${mins}:${secs}`;
    }, 1000);

    function renderOptions() {
        optionsWrapper.innerHTML = '';
        QUESTION_DATA.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            if (selectedOption === opt.key) {
                btn.classList.add('selected');
            }
            
            btn.innerHTML = `
                <div class="option-marker">${opt.key}</div>
                <span>${opt.val}</span>
            `;

            btn.addEventListener('click', () => {
                if (isSubmitted) return;
                selectedOption = opt.key;
                renderOptions();
            });

            optionsWrapper.appendChild(btn);
        });
    }

    transmitBtn.addEventListener('click', () => {
        if (isSubmitted) return;
        if (!selectedOption) {
            alert('Please select an option before transmitting progress.');
            return;
        }

        isSubmitted = true;
        totalAttempts++;
        solvedCount++;
        solvedStat.textContent = `${solvedCount}/45`;

        // Check correctness
        const optionBtns = document.querySelectorAll('.option-btn');
        optionBtns.forEach(btn => {
            const marker = btn.querySelector('.option-marker').textContent;
            if (marker === QUESTION_DATA.correct) {
                btn.style.borderColor = 'var(--success)';
                btn.style.background = 'rgba(16, 185, 129, 0.08)';
            } else if (marker === selectedOption) {
                btn.style.borderColor = 'var(--error)';
                btn.style.background = 'rgba(239, 68, 68, 0.08)';
            }
        });

        if (selectedOption === QUESTION_DATA.correct) {
            overallAccuracy = Math.round(((overallAccuracy * (totalAttempts - 1)) + 100) / totalAttempts);
            transmitBtn.textContent = 'Transmission Successful (Correct)';
            transmitBtn.style.background = 'var(--success)';
        } else {
            overallAccuracy = Math.round((overallAccuracy * (totalAttempts - 1)) / totalAttempts);
            transmitBtn.textContent = 'Transmission Failed (Incorrect)';
            transmitBtn.style.background = 'var(--error)';
        }
        
        accStat.textContent = `${overallAccuracy}%`;
        transmitBtn.disabled = true;
        stashBtn.disabled = true;

        // Deploy solution analytics drawer
        solutionBody.innerHTML = QUESTION_DATA.solution;
        solutionDrawer.classList.add('active');
        nextBtn.style.display = 'inline-flex';
    });

    stashBtn.addEventListener('click', () => {
        if (isSubmitted) return;
        alert('Question 12 stashed in Redis storage. You can re-evaluate at the end of the session.');
        stashBtn.textContent = 'Stashed in Redis';
        stashBtn.disabled = true;
    });

    nextBtn.addEventListener('click', () => {
        alert('You have completed this demo question. Additional vectors are locked under the Enterprise membership layer.');
    });

    // Toggle solution drawer collapse manually by clicking header
    document.querySelector('.solution-header-drawer').addEventListener('click', () => {
        if (isSubmitted) {
            solutionDrawer.classList.toggle('active');
        }
    });

    // Initial render
    renderOptions();
}
