// État de l'application
const state = {
    questions: [],
    currentIndex: 0,
    score: 0,
    results: [],
    timer: null,
    timeLeft: 0
};

// Éléments DOM
const screens = {
    start: document.getElementById('start-screen'),
    question: document.getElementById('question-screen'),
    results: document.getElementById('results-screen')
};

const elements = {
    domaine: document.getElementById('domaine'),
    btnStart: document.getElementById('btn-start'),
    loading: document.getElementById('loading'),
    progressFill: document.getElementById('progress-fill'),
    questionNumber: document.getElementById('question-number'),
    timer: document.getElementById('timer'),
    questionText: document.getElementById('question-text'),
    reponse: document.getElementById('reponse'),
    btnNext: document.getElementById('btn-next'),
    scoreValue: document.getElementById('score-value'),
    scoreProgress: document.getElementById('score-progress'),
    scoreTitle: document.getElementById('score-title'),
    scoreSubtitle: document.getElementById('score-subtitle'),
    correctionsList: document.getElementById('corrections-list'),
    btnRestart: document.getElementById('btn-restart')
};

// Utilitaires
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function showLoading(show) {
    elements.loading.classList.toggle('hidden', !show);
    elements.btnStart.disabled = show;
}

function showError(message) {
    alert(`❌ Erreur: ${message}`);
}

// Timer
function startTimer(duration) {
    state.timeLeft = duration;
    updateTimerDisplay();
    
    clearInterval(state.timer);
    state.timer = setInterval(() => {
        state.timeLeft--;
        updateTimerDisplay();
        
        if (state.timeLeft <= 10) {
            elements.timer.classList.add('urgent');
        }
        
        if (state.timeLeft <= 0) {
            clearInterval(state.timer);
            nextQuestion();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(state.timer);
    elements.timer.classList.remove('urgent');
}

function updateTimerDisplay() {
    const mins = Math.floor(state.timeLeft / 60);
    const secs = state.timeLeft % 60;
    elements.timer.textContent = `⏱️ ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Génération des questions
async function genererQuestions(domaine) {
    try {
        const response = await fetch('/api/generer-questions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ domaine })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur serveur');
        }
        
        const data = await response.json();
        return data.questions;
    } catch (error) {
        throw error;
    }
}

// Évaluation avec l'IA
async function evaluerReponse(question, reponseUser, reponseCorrecte) {
    try {
        const response = await fetch('/api/evaluer-reponse', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                question,
                reponse_user: reponseUser,
                reponse_correcte: reponseCorrecte
            })
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors de l\'évaluation');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Erreur évaluation:', error);
        // Fallback: évaluation simple
        return {
            correct: reponseUser.toLowerCase().includes(reponseCorrecte.toLowerCase()),
            feedback: 'Évaluation automatique'
        };
    }
}

// Démarrage du quiz
async function startQuiz() {
    const domaine = elements.domaine.value.trim();
    
    if (!domaine) {
        showError('Veuillez entrer un domaine');
        return;
    }
    
    showLoading(true);
    
    try {
        state.questions = await genererQuestions(domaine);
        state.currentIndex = 0;
        state.score = 0;
        state.results = [];
        
        showScreen('question');
        showQuestion();
    } catch (error) {
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

// Affichage d'une question
function showQuestion() {
    if (state.currentIndex >= state.questions.length) {
        showResults();
        return;
    }
    
    const question = state.questions[state.currentIndex];
    const progress = ((state.currentIndex + 1) / state.questions.length) * 100;
    
    // Mise à jour de l'UI
    elements.progressFill.style.width = `${progress}%`;
    elements.questionNumber.textContent = `Question ${state.currentIndex + 1}/${state.questions.length}`;
    
    // Texte de la question
    let questionText = question.question;
    if (question.type.toLowerCase() === 'qcm' && question.options) {
        questionText += '\n\n' + question.options.join('\n');
    }
    elements.questionText.textContent = questionText;
    
    // Réinitialiser le champ de réponse
    elements.reponse.value = '';
    elements.reponse.focus();
    
    // Démarrer le timer
    const duration = question.type.toLowerCase() === 'qcm' ? 30 : 60;
    startTimer(duration);
}

// Question suivante
async function nextQuestion() {
    stopTimer();
    elements.btnNext.disabled = true;
    
    const question = state.questions[state.currentIndex];
    const reponseUser = elements.reponse.value.trim();
    let correct = false;
    let feedback = '';
    
    if (question.type.toLowerCase() === 'qcm') {
        // QCM: comparaison stricte
        correct = reponseUser.toUpperCase() === question.reponse_correcte.toUpperCase();
        feedback = correct ? 'Bonne réponse !' : 'Réponse incorrecte';
    } else {
        // Question ouverte: évaluation par IA
        const evaluation = await evaluerReponse(
            question.question,
            reponseUser,
            question.reponse_correcte
        );
        correct = evaluation.correct;
        feedback = evaluation.feedback;
    }
    
    if (correct) {
        state.score++;
    }
    
    state.results.push({
        question: question.question,
        type: question.type,
        reponseUser,
        reponseCorrecte: question.reponse_correcte,
        correct,
        feedback
    });
    
    state.currentIndex++;
    elements.btnNext.disabled = false;
    showQuestion();
}

// Affichage des résultats
function showResults() {
    showScreen('results');
    
    const totalQuestions = state.questions.length;
    const percentage = Math.round((state.score / totalQuestions) * 100);
    
    // Animation du score circulaire
    const circumference = 2 * Math.PI * 90;
    const offset = circumference - (percentage / 100) * circumference;
    
    setTimeout(() => {
        elements.scoreProgress.style.strokeDashoffset = offset;
        elements.scoreValue.textContent = `${percentage}%`;
    }, 100);
    
    // Couleur et message selon le score
    let color, title, subtitle;
    if (percentage >= 80) {
        color = '#10b981';
        title = '🎉 Excellent travail !';
        subtitle = `Vous avez obtenu ${state.score}/${totalQuestions} bonnes réponses`;
    } else if (percentage >= 60) {
        color = '#f59e0b';
        title = '👍 Bon travail !';
        subtitle = `Vous avez obtenu ${state.score}/${totalQuestions} bonnes réponses`;
    } else {
        color = '#ef4444';
        title = '💪 Continuez à vous entraîner !';
        subtitle = `Vous avez obtenu ${state.score}/${totalQuestions} bonnes réponses`;
    }
    
    elements.scoreProgress.style.stroke = color;
    elements.scoreTitle.textContent = title;
    elements.scoreSubtitle.textContent = subtitle;
    
    // Affichage des corrections
    elements.correctionsList.innerHTML = state.results.map((result, index) => `
        <div class="correction-item ${result.correct ? 'correct' : 'incorrect'}">
            <div class="correction-header">
                <span class="correction-icon">${result.correct ? '✅' : '❌'}</span>
                <span class="correction-title">Question ${index + 1}</span>
            </div>
            <div class="correction-question">${result.question}</div>
            <div class="correction-answer">
                <strong>Votre réponse :</strong> ${result.reponseUser || '(vide)'}
            </div>
            <div class="correction-answer">
                <strong>Réponse attendue :</strong> ${result.reponseCorrecte}
            </div>
            ${result.feedback ? `<div class="correction-feedback">💡 ${result.feedback}</div>` : ''}
        </div>
    `).join('');
}

// Redémarrage
function restart() {
    stopTimer();
    state.questions = [];
    state.currentIndex = 0;
    state.score = 0;
    state.results = [];
    elements.domaine.value = '';
    showScreen('start');
}

// Event listeners
elements.btnStart.addEventListener('click', startQuiz);
elements.domaine.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') startQuiz();
});

elements.btnNext.addEventListener('click', nextQuestion);
elements.reponse.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') nextQuestion();
});

elements.btnRestart.addEventListener('click', restart);

// Initialisation
console.log('🎓 Application Entretien IA chargée');
