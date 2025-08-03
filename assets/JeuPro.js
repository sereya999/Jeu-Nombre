// Variables du jeu
        let mysteryNumber;
        let attempts;
        let maxAttempts;
        let minRange;
        let maxRange;
        let difficulty;
        let timer;
        let startTime;
        let gameActive = false;
        let score = 0;
        
        // Meilleurs scores
        let highScores = JSON.parse(localStorage.getItem('highScores')) || {
            easy: [],
            medium: [],
            hard: []
        };
        
        // Éléments DOM
        const difficultySelector = document.getElementById('difficultySelector');
        const gameArea = document.getElementById('gameArea');
        const guessInput = document.getElementById('guessInput');
        const guessButton = document.getElementById('guessButton');
        const restartButton = document.getElementById('restartButton');
        const messageDiv = document.getElementById('message');
        const attemptsSpan = document.getElementById('attempts');
        const timerSpan = document.getElementById('timer');
        const scoreSpan = document.getElementById('score');
        const rangeInfo = document.getElementById('rangeInfo');
        const highScoresDiv = document.getElementById('highScores');
        const highScoresList = document.getElementById('highScoresList');
        
        // Paramètres de difficulté
        const difficultySettings = {
            easy: {
                range: [1, 50],
                maxAttempts: 10,
                timePenalty: 5
            },
            medium: {
                range: [1, 100],
                maxAttempts: 8,
                timePenalty: 10
            },
            hard: {
                range: [1, 200],
                maxAttempts: 6,
                timePenalty: 15
            }
        };
        
        // Démarrer une nouvelle partie
        function startGame(selectedDifficulty) {
            difficulty = selectedDifficulty;
            const settings = difficultySettings[difficulty];
            
            minRange = settings.range[0];
            maxRange = settings.range[1];
            maxAttempts = settings.maxAttempts;
            
            mysteryNumber = Math.floor(Math.random() * (maxRange - minRange + 1)) + minRange;
            attempts = 0;
            score = 0;
            gameActive = true;
            
            // Mettre à jour l'interface
            difficultySelector.classList.add('hidden');
            gameArea.classList.remove('hidden');
            highScoresDiv.classList.add('hidden');
            rangeInfo.textContent = `Nombre entre ${minRange} et ${maxRange}`;
            attemptsSpan.textContent = attempts;
            scoreSpan.textContent = score;
            messageDiv.textContent = '';
            messageDiv.className = '';
            guessInput.value = '';
            guessInput.disabled = false;
            guessButton.disabled = false;
            restartButton.classList.add('hidden');
            
            // Démarrer le chronomètre
            startTimer();
            
            console.log(`Nombre mystère (${difficulty}):`, mysteryNumber); // Pour débogage
        }
        
        // Démarrer le chronomètre
        function startTimer() {
            startTime = new Date();
            clearInterval(timer);
            timer = setInterval(updateTimer, 100);
        }
        
        // Mettre à jour le chronomètre
        function updateTimer() {
            const currentTime = new Date();
            const elapsedTime = (currentTime - startTime) / 1000; // en secondes
            timerSpan.textContent = elapsedTime.toFixed(1) + 's';
        }
        
        // Arrêter le chronomètre
        function stopTimer() {
            clearInterval(timer);
            gameActive = false;
        }
        
        // Calculer le score
        function calculateScore() {
            const currentTime = new Date();
            const elapsedTime = (currentTime - startTime) / 1000; // en secondes
            
            // Base score (plus c'est rapide, mieux c'est)
            let baseScore = 10000 / (elapsedTime + 1);
            
            // Bonus pour moins de tentatives
            const attemptBonus = (maxAttempts - attempts) * 50;
            
            // Malus selon la difficulté
            const difficultyMultiplier = difficulty === 'easy' ? 0.7 : difficulty === 'medium' ? 1 : 1.5;
            
            // Score final
            score = Math.floor((baseScore + attemptBonus) * difficultyMultiplier);
            
            return score;
        }
        
        // Vérifier la proposition du joueur
        function checkGuess() {
            if (!gameActive) return;
            
            const userGuess = parseInt(guessInput.value);
            
            // Validation
            if (isNaN(userGuess) || userGuess < minRange || userGuess > maxRange) {
                showMessage(`Veuillez entrer un nombre entre ${minRange} et ${maxRange} !`, 'error');
                return;
            }
            
            attempts++;
            attemptsSpan.textContent = attempts;
            
            if (userGuess === mysteryNumber) {
                // Victoire
                const score = calculateScore();
                scoreSpan.textContent = score;
                stopTimer();
                
                // Ajouter au tableau des scores
                addHighScore(score);
                
                let victoryMessage = `Bravo ! Vous avez trouvé en ${attempts} tentative(s) ! `;
                if (attempts === 1) {
                    victoryMessage += "🎉 C'est un coup de maître !";
                } else if (attempts <= Math.floor(maxAttempts/2)) {
                    victoryMessage += "👏 Excellent !";
                } else if (attempts <= maxAttempts) {
                    victoryMessage += "👍 Bien joué !";
                }
                
                victoryMessage += `<br>Votre score: ${score} points`;
                showMessage(victoryMessage, 'success');
                
                guessInput.disabled = true;
                guessButton.disabled = true;
                restartButton.classList.remove('hidden');
            } else {
                // Donner un indice
                if (attempts >= maxAttempts) {
                    stopTimer();
                    showMessage(`Désolé, vous avez épuisé vos ${maxAttempts} tentatives.<br>Le nombre mystère était ${mysteryNumber}.`, 'error');
                    guessInput.disabled = true;
                    guessButton.disabled = true;
                    restartButton.classList.remove('hidden');
                } else {
                    const hint = userGuess < mysteryNumber ? "Trop petit !" : "Trop grand !";
                    const remainingAttempts = maxAttempts - attempts;
                    const plural = remainingAttempts > 1 ? "s" : "";
                    
                    showMessage(`${hint}<br>Il vous reste ${remainingAttempts} tentative${plural}.`, 'hint');
                    
                    // Animation visuelle
                    guessInput.style.borderColor = userGuess < mysteryNumber ? "#f39c12" : "#e74c3c";
                    setTimeout(() => {
                        guessInput.style.borderColor = "#ddd";
                    }, 300);
                }
            }
            
            guessInput.value = '';
            guessInput.focus();
        }
        
        // Afficher un message
        function showMessage(msg, type) {
            messageDiv.innerHTML = msg;
            messageDiv.className = type;
        }
        
        // Ajouter un score au tableau des meilleurs scores
        function addHighScore(score) {
            const scoreEntry = {
                score: score,
                date: new Date().toLocaleDateString(),
                attempts: attempts,
                time: timerSpan.textContent
            };
            
            highScores[difficulty].push(scoreEntry);
            highScores[difficulty].sort((a, b) => b.score - a.score);
            highScores[difficulty] = highScores[difficulty].slice(0, 5); // Garder seulement les 5 meilleurs
            
            // Sauvegarder dans le localStorage
            localStorage.setItem('highScores', JSON.stringify(highScores));
        }
        
        // Afficher le tableau des meilleurs scores
        function showHighScores() {
            gameArea.classList.add('hidden');
            difficultySelector.classList.add('hidden');
            highScoresDiv.classList.remove('hidden');
            
            highScoresList.innerHTML = '';
            
            // Afficher les scores par difficulté
            ['easy', 'medium', 'hard'].forEach(diff => {
                const diffName = diff === 'easy' ? 'Facile' : diff === 'medium' ? 'Moyen' : 'Difficile';
                const li = document.createElement('li');
                li.innerHTML = `<strong>${diffName}</strong>`;
                highScoresList.appendChild(li);
                
                if (highScores[diff].length === 0) {
                    const item = document.createElement('li');
                    item.textContent = "Aucun score enregistré";
                    highScoresList.appendChild(item);
                } else {
                    highScores[diff].forEach((score, index) => {
                        const item = document.createElement('li');
                        item.innerHTML = `
                            <span>${index + 1}. ${score.score} pts</span>
                            <span>${score.attempts} tentatives</span>
                            <span>${score.time}</span>
                            <span>${score.date}</span>
                        `;
                        highScoresList.appendChild(item);
                    });
                }
            });
        }
        
        // Revenir au sélecteur de difficulté
        function showDifficultySelector() {
            highScoresDiv.classList.add('hidden');
            difficultySelector.classList.remove('hidden');
        }
        
        // Événements
        guessButton.addEventListener('click', checkGuess);
        restartButton.addEventListener('click', () => startGame(difficulty));
        
        // Permettre de valider avec la touche Entrée
        guessInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkGuess();
            }
        });
        
        // Afficher les meilleurs scores au démarrage
        showHighScores();
    