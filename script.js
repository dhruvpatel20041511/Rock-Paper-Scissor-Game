// =====================================================
//  Rock Paper Scissors – Rock Paper Scissor Arena
//  Mode Selection · PvC Logic · PvP Logic
// =====================================================
(function () {
    'use strict';

    // ─────────────────────────────────────────
    //  Constants
    // ─────────────────────────────────────────
    const EMOJI_MAP = { rock: '🪨', paper: '📄', scissors: '✂️' };
    const OPTIONS   = ['rock', 'paper', 'scissors'];
    const WINS      = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
    const DESCRIPTIONS = {
        rock_scissors:   'Rock smashes Scissors!',
        scissors_rock:   'Rock smashes Scissors!',
        paper_rock:      'Paper covers Rock!',
        rock_paper:      'Paper covers Rock!',
        scissors_paper:  'Scissors cuts Paper!',
        paper_scissors:  'Scissors cuts Paper!',
    };

    // ─────────────────────────────────────────
    //  Session
    // ─────────────────────────────────────────
    let session = {};
    try { session = JSON.parse(localStorage.getItem('rps_session')) || {}; } catch {}

    // ─────────────────────────────────────────
    //  UI References
    // ─────────────────────────────────────────
    const modeScreen      = document.getElementById('mode-screen');
    const gameContainer   = document.getElementById('game-container');
    const pvcSection      = document.getElementById('pvc-section');
    const pvpSection      = document.getElementById('pvp-section');

    // Mode screen
    const btnModePvc      = document.getElementById('btn-mode-pvc');
    const btnModePvp      = document.getElementById('btn-mode-pvp');
    const btnLogoutMode   = document.getElementById('btn-logout-mode');
    const userNameMode    = document.getElementById('user-ingamename-mode');

    // Game header
    const btnBack         = document.getElementById('btn-back-to-mode');
    const modeBadge       = document.getElementById('mode-badge');
    const userNameBar     = document.getElementById('user-ingamename');
    const btnLogout       = document.getElementById('btn-logout');

    // PvC elements
    const playerScoreEl   = document.getElementById('player-score');
    const computerScoreEl = document.getElementById('computer-score');
    const roundCountEl    = document.getElementById('round-count');
    const playerEmojiEl   = document.getElementById('player-emoji');
    const computerEmojiEl = document.getElementById('computer-emoji');
    const resultBanner    = document.getElementById('result-banner');
    const resultText      = document.getElementById('result-text');
    const resultDetail    = document.getElementById('result-detail');
    const historyList     = document.getElementById('history-list');
    const historyEmpty    = document.getElementById('history-empty');
    const btnReset        = document.getElementById('btn-reset');
    const choiceBtns      = document.querySelectorAll('#pvc-section .choice-btn');
    const playerScoreCard = document.getElementById('player-score-card');
    const cpuScoreCard    = document.getElementById('computer-score-card');

    // PvP elements
    const pvpP1ScoreEl    = document.getElementById('pvp-p1-score');
    const pvpP2ScoreEl    = document.getElementById('pvp-p2-score');
    const pvpRoundEl      = document.getElementById('pvp-round');
    const pvpP1Emoji      = document.getElementById('pvp-p1-emoji');
    const pvpP2Emoji      = document.getElementById('pvp-p2-emoji');
    const pvpResultBanner = document.getElementById('pvp-result-banner');
    const pvpResultText   = document.getElementById('pvp-result-text');
    const pvpResultDetail = document.getElementById('pvp-result-detail');
    const pvpTurnBox      = document.getElementById('pvp-turn-box');
    const pvpTurnAvatar   = document.getElementById('pvp-turn-avatar');
    const pvpTurnLabel    = document.getElementById('pvp-turn-label');
    const pvpTurnHint     = document.getElementById('pvp-turn-hint');
    const pvpChoicesLabel = document.getElementById('pvp-choices-label');
    const pvpChoicesSection = document.getElementById('pvp-choices-section');
    const pvpChoiceBtns   = document.querySelectorAll('#pvp-section .choice-btn');
    const pvpHandoff      = document.getElementById('pvp-handoff');
    const pvpHandoffIcon  = document.getElementById('pvp-handoff-icon');
    const pvpHandoffTitle = document.getElementById('pvp-handoff-title');
    const pvpHandoffSub   = document.getElementById('pvp-handoff-sub');
    const pvpHandoffBtn   = document.getElementById('pvp-handoff-btn');
    const pvpHistorySection = document.getElementById('pvp-history-section');
    const pvpHistoryList  = document.getElementById('pvp-history-list');
    const pvpHistoryEmpty = document.getElementById('pvp-history-empty');
    const pvpBtnReset     = document.getElementById('pvp-btn-reset');
    const pvpArenaP1Label = document.getElementById('pvp-arena-p1-label');
    const pvpArenaP2Label = document.getElementById('pvp-arena-p2-label');
    const pvpP1ScoreCard  = document.getElementById('pvp-p1-score-card');
    const pvpP2ScoreCard  = document.getElementById('pvp-p2-score-card');

    // ─────────────────────────────────────────
    //  Fill session names
    // ─────────────────────────────────────────
    const displayName = session.inGameName || session.name || 'Player';
    if (userNameMode) userNameMode.textContent = displayName;
    if (userNameBar)  userNameBar.textContent  = displayName;

    // ─────────────────────────────────────────
    //  Mode Switching
    // ─────────────────────────────────────────
    let currentMode = null; // 'pvc' | 'pvp'

    function enterMode(mode) {
        currentMode = mode;

        modeScreen.classList.add('hidden');
        gameContainer.classList.remove('hidden');

        if (mode === 'pvc') {
            pvcSection.classList.remove('hidden');
            pvpSection.classList.add('hidden');

            modeBadge.textContent = '🤖 vs CPU';
            modeBadge.className   = 'mode-badge mode-badge-pvc';
            document.getElementById('game-subtitle').textContent =
                'Battle the computer – press R, P, S to pick!';

            loadPvcState();
        } else {
            pvcSection.classList.add('hidden');
            pvpSection.classList.remove('hidden');

            modeBadge.textContent = '🧑‍🤝‍🧑 PvP';
            modeBadge.className   = 'mode-badge mode-badge-pvp';
            document.getElementById('game-subtitle').textContent =
                'Pass the device between turns — no peeking!';

            initPvp();
        }
    }

    function returnToModeScreen() {
        gameContainer.classList.add('hidden');
        modeScreen.classList.remove('hidden');
        currentMode = null;
    }

    btnModePvc.addEventListener('click', () => enterMode('pvc'));
    btnModePvp.addEventListener('click', () => enterMode('pvp'));
    btnBack.addEventListener('click', returnToModeScreen);

    // Keyboard shortcut on mode screen
    document.addEventListener('keydown', e => {
        if (!modeScreen.classList.contains('hidden')) {
            if (e.key === '1') enterMode('pvc');
            if (e.key === '2') enterMode('pvp');
        }
    });

    // ─────────────────────────────────────────
    //  Logout
    // ─────────────────────────────────────────
    function doLogout() {
        localStorage.removeItem('rps_session');
        localStorage.removeItem('rps_game_state');
        window.location.href = 'auth.html';
    }
    btnLogout?.addEventListener('click', doLogout);
    btnLogoutMode?.addEventListener('click', doLogout);

    // ─────────────────────────────────────────
    //  Utilities
    // ─────────────────────────────────────────
    function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

    function determineWinner(p1, p2) {
        if (p1 === p2) return { outcome: 'tie', winner: null, detail: "It's a Tie!!!" };
        if (WINS[p1] === p2) return { outcome: 'p1', winner: 'Player 1', detail: DESCRIPTIONS[`${p1}_${p2}`] };
        return                      { outcome: 'p2', winner: 'Player 2', detail: DESCRIPTIONS[`${p1}_${p2}`] };
    }

    function pulseScore(card) {
        card.classList.remove('pulse');
        void card.offsetWidth;
        card.classList.add('pulse');
        setTimeout(() => card.classList.remove('pulse'), 600);
    }

    function fireConfetti() {
        const canvas = document.createElement('canvas');
        canvas.id = 'confetti-canvas';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;

        const colors = ['#a855f7','#6366f1','#22d3ee','#ec4899','#34d399','#fbbf24'];
        const parts  = Array.from({ length: 90 }, () => ({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 100,
            w: 6 + Math.random() * 6,
            h: 4 + Math.random() * 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            vy: 2 + Math.random() * 3,
            vx: (Math.random() - 0.5) * 4,
            rot: Math.random() * 360,
            rs: (Math.random() - 0.5) * 10,
            opacity: 1,
        }));

        let frame = 0;
        const max = 120;
        (function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            frame++;
            for (const p of parts) {
                p.x  += p.vx; p.y += p.vy; p.vy += 0.05; p.rot += p.rs;
                if (frame > max * 0.6) p.opacity = Math.max(0, 1 - (frame - max * 0.6) / (max * 0.4));
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot * Math.PI / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            }
            if (frame < max) requestAnimationFrame(animate);
            else canvas.remove();
        })();
    }

    async function arenaReveal(leftEl, rightEl, leftChoice, rightChoice) {
        leftEl.textContent  = '❓';
        rightEl.textContent = '❓';
        leftEl.classList.add('shake');
        rightEl.classList.add('shake');
        await sleep(600);
        leftEl.classList.remove('shake');
        rightEl.classList.remove('shake');
        leftEl.textContent  = EMOJI_MAP[leftChoice];
        rightEl.textContent = EMOJI_MAP[rightChoice];
        leftEl.classList.add('reveal');
        rightEl.classList.add('reveal');
        await sleep(500);
        leftEl.classList.remove('reveal');
        rightEl.classList.remove('reveal');
    }

    // ═══════════════════════════════════════════
    //  PvC GAME
    // ═══════════════════════════════════════════
    let pvcState = {
        playerScore: 0, computerScore: 0, round: 0,
        history: [], isAnimating: false,
    };

    function pvcShowResult(outcome, message, detail) {
        resultBanner.className = 'result-banner ' + outcome;
        resultText.textContent  = message;
        resultDetail.textContent = detail;
        resultBanner.style.animation = 'none';
        void resultBanner.offsetWidth;
        resultBanner.style.animation = '';
    }

    function pvcAddHistory(round, pc, cc, outcome) {
        if (historyEmpty) historyEmpty.style.display = 'none';
        const item = document.createElement('div');
        const lbl  = outcome === 'win' ? 'WIN' : outcome === 'lose' ? 'LOSS' : 'TIE';
        item.className = `history-item ${outcome}-item`;
        item.innerHTML = `
            <span class="history-round">#${round}</span>
            <span class="history-moves">${EMOJI_MAP[pc]} vs ${EMOJI_MAP[cc]}</span>
            <span class="history-result">${lbl}</span>`;
        historyList.insertBefore(item, historyList.firstChild);
    }

    async function pvcPlayRound(playerChoice) {
        if (pvcState.isAnimating) return;
        pvcState.isAnimating = true;
        choiceBtns.forEach(b => b.classList.add('disabled'));
        choiceBtns.forEach(b => b.classList.toggle('selected', b.dataset.choice === playerChoice));

        const cpuChoice = OPTIONS[Math.floor(Math.random() * 3)];
        const result    = WINS[playerChoice] === cpuChoice
            ? { outcome: 'win', message: '🎉 You Win!', detail: DESCRIPTIONS[`${playerChoice}_${cpuChoice}`] }
            : playerChoice === cpuChoice
            ? { outcome: 'tie', message: "🤝 It's a Tie!", detail: 'Great minds think alike!' }
            : { outcome: 'lose', message: '😔 You Lose!', detail: DESCRIPTIONS[`${playerChoice}_${cpuChoice}`] };

        await arenaReveal(playerEmojiEl, computerEmojiEl, playerChoice, cpuChoice);

        pvcState.round++;
        if (result.outcome === 'win')  { pvcState.playerScore++;   pulseScore(playerScoreCard); fireConfetti(); }
        if (result.outcome === 'lose') { pvcState.computerScore++; pulseScore(cpuScoreCard); }

        playerScoreEl.textContent   = pvcState.playerScore;
        computerScoreEl.textContent = pvcState.computerScore;
        roundCountEl.textContent    = pvcState.round;

        pvcShowResult(result.outcome, result.message, result.detail);
        pvcAddHistory(pvcState.round, playerChoice, cpuChoice, result.outcome);

        pvcState.history.push({ round: pvcState.round, playerChoice, cpuChoice, outcome: result.outcome });
        savePvcState();

        await sleep(300);
        choiceBtns.forEach(b => { b.classList.remove('disabled', 'selected'); });
        pvcState.isAnimating = false;
    }

    function pvcReset() {
        pvcState = { playerScore: 0, computerScore: 0, round: 0, history: [], isAnimating: false };
        playerScoreEl.textContent = computerScoreEl.textContent = roundCountEl.textContent = '0';
        playerEmojiEl.textContent = computerEmojiEl.textContent = '❓';
        resultBanner.className = 'result-banner hidden';
        historyList.innerHTML = '';
        const em = document.createElement('p');
        em.className = 'history-empty'; em.id = 'history-empty';
        em.textContent = 'No battles yet — make your first move!';
        historyList.appendChild(em);
        choiceBtns.forEach(b => b.classList.remove('disabled', 'selected'));
        clearPvcState();
    }

    function savePvcState() {
        localStorage.setItem('rps_game_state', JSON.stringify(pvcState));
    }

    function clearPvcState() {
        localStorage.removeItem('rps_game_state');
    }

    function loadPvcState() {
        try {
            const d = JSON.parse(localStorage.getItem('rps_game_state'));
            if (d && d.history && d.history.length > 0) {
                pvcState.playerScore   = d.playerScore   || 0;
                pvcState.computerScore = d.computerScore || 0;
                pvcState.round         = d.round         || 0;
                pvcState.history       = d.history       || [];

                playerScoreEl.textContent   = pvcState.playerScore;
                computerScoreEl.textContent = pvcState.computerScore;
                roundCountEl.textContent    = pvcState.round;

                if (historyEmpty) historyEmpty.style.display = 'none';
                for (const e of pvcState.history) {
                    const item = document.createElement('div');
                    const lbl  = e.outcome === 'win' ? 'WIN' : e.outcome === 'lose' ? 'LOSS' : 'TIE';
                    item.className = `history-item ${e.outcome}-item`;
                    item.innerHTML = `
                        <span class="history-round">#${e.round}</span>
                        <span class="history-moves">${EMOJI_MAP[e.playerChoice]} vs ${EMOJI_MAP[e.cpuChoice]}</span>
                        <span class="history-result">${lbl}</span>`;
                    item.style.animation = 'none';
                    historyList.insertBefore(item, historyList.firstChild);
                }

                const last = pvcState.history[pvcState.history.length - 1];
                playerEmojiEl.textContent   = EMOJI_MAP[last.playerChoice];
                computerEmojiEl.textContent = EMOJI_MAP[last.cpuChoice];

                const r = WINS[last.playerChoice] === last.cpuChoice
                    ? { outcome: 'win', message: '🎉 You Win!', detail: DESCRIPTIONS[`${last.playerChoice}_${last.cpuChoice}`] }
                    : last.playerChoice === last.cpuChoice
                    ? { outcome: 'tie', message: "🤝 It's a Tie!", detail: 'Great minds think alike!' }
                    : { outcome: 'lose', message: '😔 You Lose!', detail: DESCRIPTIONS[`${last.playerChoice}_${last.cpuChoice}`] };
                pvcShowResult(r.outcome, r.message, r.detail);
            }
        } catch {}
    }

    // PvC events
    choiceBtns.forEach(btn => btn.addEventListener('click', () => pvcPlayRound(btn.dataset.choice)));
    btnReset?.addEventListener('click', pvcReset);

    // Keyboard (only when PvC is active)
    document.addEventListener('keydown', e => {
        if (currentMode !== 'pvc') return;
        const k = e.key.toLowerCase();
        if (k === 'r' || k === '1') pvcPlayRound('rock');
        else if (k === 'p' || k === '2') pvcPlayRound('paper');
        else if (k === 's' || k === '3') pvcPlayRound('scissors');
    });

    // ═══════════════════════════════════════════
    //  PvP GAME
    // ═══════════════════════════════════════════
    let pvp = {
        p1Score: 0, p2Score: 0, round: 0,
        p1Choice: null, currentTurn: 1,
        history: [], isAnimating: false,
    };

    const PVP_PLAYERS = [
        { label: 'Player 1', avatar: '🧑', hint: 'Pick your weapon secretly, then hand device to Player 2!' },
        { label: 'Player 2', avatar: '🧑', hint: 'Pick your weapon secretly!' },
    ];

    function initPvp() {
        pvp = { p1Score: 0, p2Score: 0, round: 0, p1Choice: null, currentTurn: 1, history: [], isAnimating: false };

        // Reset UI
        pvpP1ScoreEl.textContent = pvpP2ScoreEl.textContent = pvpRoundEl.textContent = '0';
        pvpP1Emoji.textContent   = pvpP2Emoji.textContent = '❓';
        pvpResultBanner.className = 'result-banner hidden';

        pvpHandoff.classList.add('hidden');
        pvpChoicesSection.classList.remove('hidden');
        pvpTurnBox.style.display = '';

        pvpHistorySection.classList.add('hidden');
        pvpHistoryList.innerHTML = '';
        const em = document.createElement('p');
        em.className = 'history-empty'; em.id = 'pvp-history-empty';
        em.textContent = 'No battles yet — start playing!';
        pvpHistoryList.appendChild(em);

        setPvpTurn(1);
    }

    function setPvpTurn(turn) {
        pvp.currentTurn = turn;
        const info = PVP_PLAYERS[turn - 1];
        pvpTurnAvatar.textContent = info.avatar;
        pvpTurnLabel.textContent  = `${info.label}'s Turn`;
        pvpTurnHint.textContent   = info.hint;
        pvpChoicesLabel.textContent = `${info.label} — make your move:`;
        pvpChoiceBtns.forEach(b => b.classList.remove('disabled', 'selected'));
    }

    pvpChoiceBtns.forEach(btn => btn.addEventListener('click', async () => {
        if (pvp.isAnimating) return;
        const choice = btn.dataset.choice;

        if (pvp.currentTurn === 1) {
            // Player 1 has picked — show handoff screen
            pvp.p1Choice = choice;
            pvpChoiceBtns.forEach(b => b.classList.add('disabled'));
            pvpChoicesSection.classList.add('hidden');
            pvpTurnBox.style.display = 'none';

            pvpHandoffIcon.textContent  = '✅';
            pvpHandoffTitle.textContent = 'Player 1 has chosen!';
            pvpHandoffSub.textContent   = "Pass the device to Player 2 — don't peek at the screen!";
            pvpHandoffBtn.querySelector('.btn-text').textContent = "I'm Player 2 — Ready!";
            pvpHandoff.classList.remove('hidden');

        } else {
            // Player 2 has picked — resolve round
            pvp.isAnimating = true;
            pvpChoiceBtns.forEach(b => b.classList.add('disabled'));
            pvpHandoff.classList.add('hidden');
            pvpTurnBox.style.display = '';

            const p2Choice = choice;
            const { outcome, winner, detail } = determineWinner(pvp.p1Choice, p2Choice);
            pvp.round++;

            await arenaReveal(pvpP1Emoji, pvpP2Emoji, pvp.p1Choice, p2Choice);

            if (outcome === 'p1')  { pvp.p1Score++; pulseScore(pvpP1ScoreCard); fireConfetti(); }
            if (outcome === 'p2')  { pvp.p2Score++; pulseScore(pvpP2ScoreCard); fireConfetti(); }

            pvpP1ScoreEl.textContent = pvp.p1Score;
            pvpP2ScoreEl.textContent = pvp.p2Score;
            pvpRoundEl.textContent   = pvp.round;

            const resultClass = outcome === 'tie' ? 'tie' : outcome === 'p1' ? 'win' : 'lose';
            const resultMsg   = outcome === 'tie' ? "🤝 It's a Tie!" : `🏆 ${winner} Wins!`;
            pvpResultBanner.className = 'result-banner ' + resultClass;
            pvpResultText.textContent  = resultMsg;
            pvpResultDetail.textContent = detail;
            pvpResultBanner.style.animation = 'none';
            void pvpResultBanner.offsetWidth;
            pvpResultBanner.style.animation = '';

            // Add to log
            pvpHistorySection.classList.remove('hidden');
            if (document.getElementById('pvp-history-empty')) {
                document.getElementById('pvp-history-empty').style.display = 'none';
            }
            const histItem = document.createElement('div');
            histItem.className = `history-item ${resultClass}-item`;
            const histLbl = outcome === 'tie' ? 'TIE' : outcome === 'p1' ? 'P1 WIN' : 'P2 WIN';
            histItem.innerHTML = `
                <span class="history-round">#${pvp.round}</span>
                <span class="history-moves">${EMOJI_MAP[pvp.p1Choice]} vs ${EMOJI_MAP[p2Choice]}</span>
                <span class="history-result">${histLbl}</span>`;
            pvpHistoryList.insertBefore(histItem, pvpHistoryList.firstChild);

            pvp.history.push({ round: pvp.round, p1: pvp.p1Choice, p2: p2Choice, outcome });

            // Setup next round
            await sleep(400);
            pvp.p1Choice     = null;
            pvp.isAnimating  = false;

            pvpHandoffIcon.textContent  = '🔄';
            pvpHandoffTitle.textContent = `Round ${pvp.round} done!`;
            pvpHandoffSub.textContent   = 'Ready for the next round? Pass back to Player 1.';
            pvpHandoffBtn.querySelector('.btn-text').textContent = "I'm Player 1 — Next Round!";
            pvpHandoff.classList.remove('hidden');
            pvpChoicesSection.classList.add('hidden');
            pvpTurnBox.style.display = 'none';
        }
    }));

    // Handoff button — transition between turns / rounds
    pvpHandoffBtn.addEventListener('click', () => {
        pvpHandoff.classList.add('hidden');
        pvpChoicesSection.classList.remove('hidden');
        pvpTurnBox.style.display = '';

        // If Player 1 already chose, it's Player 2's turn now.
        // Otherwise it's a new round — start with Player 1.
        if (pvp.p1Choice !== null) {
            setPvpTurn(2);
        } else {
            setPvpTurn(1);
        }
    });

    // PvP Reset
    pvpBtnReset?.addEventListener('click', initPvp);

})();
