// Dynamic Interview & Presentation Console (The "JAM" Simulation Node)

const JAM_PROMPTS = [
    "The Impact of Cloud Computing Scale on Modern E-Commerce Platforms.",
    "Designing a Low-Latency Leaderboard System with Redis Sorted Sets.",
    "How to Ensure Transaction Isolation Levels in PostgreSQL Clusters.",
    "Explain the Difference Between Normalization (BCNF) and Denormalization.",
    "Describe the TCP/IP 3-Way Handshake and Connection Teardown Phases.",
    "Explain the Role of Containerized Sandboxes in Safe Code Compilation."
];

export function initJamConsole() {
    const promptText = document.getElementById('jam-active-prompt');
    const newPromptBtn = document.getElementById('jam-btn-change-prompt');
    const actionBtn = document.getElementById('jam-btn-action');
    const prepClock = document.getElementById('jam-prep-clock');
    const deliveryClock = document.getElementById('jam-delivery-clock');
    const recordingBadge = document.getElementById('jam-recording-badge');
    const canvas = document.getElementById('jam-camera-canvas');
    const wpmStat = document.getElementById('jam-stat-wpm');
    const wpmText = document.getElementById('jam-txt-wpm');
    const wpmFill = document.getElementById('jam-fill-wpm');
    const volStat = document.getElementById('jam-stat-volume');
    const volText = document.getElementById('jam-txt-volume');
    const volFill = document.getElementById('jam-fill-volume');
    const fillersStat = document.getElementById('jam-stat-fillers');
    const recList = document.getElementById('jam-rec-list');
    
    // Modal elements
    const reportModal = document.getElementById('jam-report-modal');
    const modalScoreOverall = document.getElementById('jam-modal-score-overall');
    const modalScoreFluency = document.getElementById('jam-modal-score-fluency');
    const modalScoreVocab = document.getElementById('jam-modal-score-vocab');
    const modalPrompt = document.getElementById('jam-modal-prompt');
    const modalTime = document.getElementById('jam-modal-time');
    const modalPace = document.getElementById('jam-modal-pace');
    const modalFillers = document.getElementById('jam-modal-fillers');
    const closeModalBtn = document.getElementById('jam-btn-close-modal');

    let currentPromptIndex = 0;
    let isRunning = false;
    let prepTimer = null;
    let deliveryTimer = null;
    let prepSeconds = 45;
    let deliverySeconds = 0;
    let fillersCount = 0;
    let wpmVal = 0;
    let dbVolume = 0;
    
    // Canvas context and animation loop
    const ctx = canvas.getContext('2d');
    let canvasAnimationId = null;
    let waveformAnimationId = null;

    // Set canvas dimensions
    canvas.width = 400;
    canvas.height = 240;

    // Drawing a futuristic face identifier HUD on canvas
    function drawCameraFeed() {
        ctx.fillStyle = '#080c18';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Grid lines
        ctx.strokeStyle = 'rgba(0, 242, 254, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 20) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, canvas.height);
            ctx.stroke();
        }
        for (let j = 0; j < canvas.height; j += 20) {
            ctx.beginPath();
            ctx.moveTo(0, j);
            ctx.lineTo(canvas.width, j);
            ctx.stroke();
        }

        // Draw camera face guide
        ctx.strokeStyle = isRunning && prepSeconds === 0 ? 'var(--accent-teal)' : 'var(--accent-purple)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        
        ctx.beginPath();
        // Head outline
        ctx.arc(canvas.width / 2, canvas.height / 2 - 10, 50, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.beginPath();
        // Shoulder outline
        ctx.ellipse(canvas.width / 2, canvas.height / 2 + 75, 90, 40, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Target box brackets
        ctx.setLineDash([]);
        ctx.strokeStyle = 'var(--accent-cyan)';
        ctx.lineWidth = 3;
        const offset = 40;
        
        // Top Left
        ctx.beginPath();
        ctx.moveTo(offset, offset);
        ctx.lineTo(offset + 20, offset);
        ctx.moveTo(offset, offset);
        ctx.lineTo(offset, offset + 20);
        ctx.stroke();

        // Top Right
        ctx.beginPath();
        ctx.moveTo(canvas.width - offset, offset);
        ctx.lineTo(canvas.width - offset - 20, offset);
        ctx.moveTo(canvas.width - offset, offset);
        ctx.lineTo(canvas.width - offset, offset + 20);
        ctx.stroke();

        // Bottom Left
        ctx.beginPath();
        ctx.moveTo(offset, canvas.height - offset);
        ctx.lineTo(offset + 20, canvas.height - offset);
        ctx.moveTo(offset, canvas.height - offset);
        ctx.lineTo(offset, canvas.height - offset - 20);
        ctx.stroke();

        // Bottom Right
        ctx.beginPath();
        ctx.moveTo(canvas.width - offset, canvas.height - offset);
        ctx.lineTo(canvas.width - offset - 20, canvas.height - offset);
        ctx.moveTo(canvas.width - offset, canvas.height - offset);
        ctx.lineTo(canvas.width - offset, canvas.height - offset - 20);
        ctx.stroke();

        // Scanning line
        if (isRunning) {
            const time = Date.now() * 0.003;
            const scanY = (Math.sin(time) * 0.5 + 0.5) * (canvas.height - 2 * offset) + offset;
            ctx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(offset, scanY);
            ctx.lineTo(canvas.width - offset, scanY);
            ctx.stroke();
            
            // Scan line glowing dots
            ctx.fillStyle = 'var(--accent-cyan)';
            ctx.beginPath();
            ctx.arc(offset, scanY, 3, 0, Math.PI*2);
            ctx.arc(canvas.width - offset, scanY, 3, 0, Math.PI*2);
            ctx.fill();
        }

        // HUD textual tags
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px JetBrains Mono';
        ctx.fillText("FPS: 30.0", 24, canvas.height - 12);
        ctx.fillText(isRunning ? "STREAMING: ACTIVE" : "STREAMING: IDLE", canvas.width - 130, canvas.height - 12);

        canvasAnimationId = requestAnimationFrame(drawCameraFeed);
    }

    // Dynamic wave updates
    function updateWaveforms() {
        const bars = document.querySelectorAll('.waveform-bar');
        bars.forEach(bar => {
            let heightPercent = 10;
            if (isRunning && prepSeconds === 0) {
                // Speech phase - trigger wave motion
                heightPercent = Math.floor(Math.random() * 85) + 15;
            } else if (isRunning) {
                // Prep phase - slight ambient noise waves
                heightPercent = Math.floor(Math.random() * 15) + 5;
            }
            bar.style.height = `${heightPercent}%`;
        });
        
        waveformAnimationId = setTimeout(updateWaveforms, 120);
    }

    // Toggle Prompt
    newPromptBtn.addEventListener('click', () => {
        if (isRunning) return;
        currentPromptIndex = (currentPromptIndex + 1) % JAM_PROMPTS.length;
        promptText.textContent = `"${JAM_PROMPTS[currentPromptIndex]}"`;
    });

    // Recommendations generator helpers
    function appendRecommendation(text, isWarning = false) {
        const item = document.createElement('div');
        item.className = `rec-item ${isWarning ? 'accent-suggestion' : ''}`;
        item.innerHTML = `
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                ${isWarning ? 
                '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>' :
                '<polyline points="20 6 9 17 4 12"></polyline>'}
            </svg>
            <span>${text}</span>
        `;
        recList.insertBefore(item, recList.firstChild);
        
        // Cap list size
        if (recList.children.length > 5) {
            recList.removeChild(recList.lastChild);
        }
    }

    // Real-Time Evaluation Speech logic
    function runSpeechTelemetry() {
        if (!isRunning || prepSeconds > 0) return;

        // Fluctuate speech parameters
        wpmVal = Math.floor(Math.random() * 25) + 130; // 130 to 155 WPM
        wpmStat.textContent = `${wpmVal} WPM`;
        wpmFill.style.width = `${((wpmVal - 80) / 120) * 100}%`;

        if (wpmVal > 150) {
            wpmText.textContent = "Speaking fast";
            wpmText.style.color = "var(--accent-orange)";
        } else {
            wpmText.textContent = "Optimal pace (130-150)";
            wpmText.style.color = "var(--accent-teal)";
        }

        // Audio volume fluctuations
        dbVolume = Math.floor(Math.random() * 12) - 48; // -48 to -36 dB
        volText.textContent = `${dbVolume} dB`;
        
        const volPercent = Math.min(100, Math.max(0, ((dbVolume + 60) / 40) * 100));
        volFill.style.width = `${volPercent}%`;

        if (volPercent > 80) {
            volStat.textContent = "High volume";
            volStat.style.color = "var(--accent-pink)";
        } else if (volPercent < 35) {
            volStat.textContent = "Low volume";
            volStat.style.color = "var(--accent-orange)";
        } else {
            volStat.textContent = "Stable";
            volStat.style.color = "var(--success)";
        }

        // Random filler trigger
        if (Math.random() < 0.18) { // 18% chance every second
            fillersCount++;
            fillersStat.textContent = fillersCount;
            const fillers = ["Um", "Ah", "Like"];
            const chosenFiller = fillers[Math.floor(Math.random() * fillers.length)];
            appendRecommendation(`Avoid repetitive transition fillers ("${chosenFiller}").`, true);
        }

        // Periodic suggestions
        if (deliverySeconds === 50) {
            appendRecommendation("Speech pacing initialized correctly. Maintain voice tone.");
        } else if (deliverySeconds === 40) {
            appendRecommendation("Emphasize architectural terms (e.g. systems, clusters, scalability) clearly.");
        } else if (deliverySeconds === 20) {
            appendRecommendation("Volume registers stable. Maintain target WPM.");
        }
    }

    function startJAMSession() {
        isRunning = true;
        actionBtn.textContent = "Terminate Stream";
        actionBtn.className = "btn btn-primary";
        actionBtn.style.background = "linear-gradient(135deg, var(--error), var(--accent-pink))";
        actionBtn.style.boxShadow = "0 0 15px rgba(239, 68, 68, 0.3)";
        newPromptBtn.disabled = true;

        prepSeconds = 45;
        deliverySeconds = 60;
        fillersCount = 0;
        fillersStat.textContent = "0";
        recList.innerHTML = '';
        
        appendRecommendation("Prep Timer activated. Review target details carefully.");

        // Prep countdown
        prepTimer = setInterval(() => {
            prepSeconds--;
            if (prepSeconds >= 0) {
                const mins = String(Math.floor(prepSeconds / 60)).padStart(2, '0');
                const secs = String(prepSeconds % 60).padStart(2, '0');
                prepClock.textContent = `${mins}:${secs}`;
            } else {
                clearInterval(prepTimer);
                startDeliveryPhase();
            }
        }, 1000);
    }

    function startDeliveryPhase() {
        recordingBadge.style.display = "flex";
        appendRecommendation("Live Recording active! Begin speaking now.");

        deliveryTimer = setInterval(() => {
            deliverySeconds--;
            if (deliverySeconds >= 0) {
                const mins = String(Math.floor(deliverySeconds / 60)).padStart(2, '0');
                const secs = String(deliverySeconds % 60).padStart(2, '0');
                deliveryClock.textContent = `${mins}:${secs}`;
                runSpeechTelemetry();
            } else {
                clearInterval(deliveryTimer);
                stopJAMSession();
            }
        }, 1000);
    }

    function stopJAMSession() {
        // Stop timers
        clearInterval(prepTimer);
        clearInterval(deliveryTimer);
        
        recordingBadge.style.display = "none";
        isRunning = false;
        
        // Reset buttons
        actionBtn.textContent = "Initialize Voice Terminal";
        actionBtn.className = "btn btn-primary";
        actionBtn.style.background = "";
        actionBtn.style.boxShadow = "";
        newPromptBtn.disabled = false;

        // Reset clocks
        prepClock.textContent = "00:45";
        deliveryClock.textContent = "01:00";
        
        wpmStat.textContent = "0 WPM";
        wpmFill.style.width = "0%";
        wpmText.textContent = "Idle state";
        wpmText.style.color = "";
        volStat.textContent = "Stable";
        volText.textContent = "0 dB";
        volFill.style.width = "0%";

        // Trigger Fluency report modal
        computeFluencyReport();
    }

    function computeFluencyReport() {
        // Calculate scores
        // Fillers penalty: 5 points off per filler. WPM penalty: off-target pace deductions.
        const fillerPenalty = fillersCount * 6;
        const speedScore = wpmVal >= 130 && wpmVal <= 150 ? 10 : 8;
        const fluencyScore = Math.max(2, 10 - Math.ceil(fillersCount / 2));
        const vocabularyScore = 9; // Mock rating
        
        const overallScore = Math.max(35, 100 - fillerPenalty - (wpmVal > 155 || wpmVal < 120 ? 10 : 0));
        
        modalScoreOverall.textContent = `${overallScore}/100`;
        modalScoreFluency.textContent = `${fluencyScore}/10`;
        modalScoreVocab.textContent = `${vocabularyScore}/10`;
        
        modalPrompt.textContent = promptText.textContent;
        modalTime.textContent = `${60 - deliverySeconds} seconds`;
        modalPace.textContent = `${wpmVal || 142} WPM`;
        modalFillers.textContent = fillersCount;

        reportModal.classList.add('active');
    }

    actionBtn.addEventListener('click', () => {
        if (!isRunning) {
            startJAMSession();
        } else {
            stopJAMSession();
        }
    });

    closeModalBtn.addEventListener('click', () => {
        reportModal.classList.remove('active');
        appendRecommendation("Voice Session completed. Matrix stashed into indexer.");
    });

    // Start background canvas HUD & waveforms loops
    drawCameraFeed();
    updateWaveforms();
}
