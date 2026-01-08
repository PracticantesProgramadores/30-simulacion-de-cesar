// Variables del juego
let gameState = {
    currentScreen: 'start',
    currentLevel: 1,
    score: 0,
    timeLeft: 0,
    timer: null,
    attempts: 0,
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    totalPairs: 0,
    gameActive: false,
    levelTimes: [0, 120, 90, 75] // Tiempos para cada nivel (0 = sin tiempo límite en nivel 1)
};

// Configuración de niveles
const levelConfig = {
    1: {
        pairs: 4,
        timeLimit: 0, // Sin tiempo límite
        figures: ['círculo', 'cuadrado', 'triángulo', 'rectángulo']
    },
    2: {
        pairs: 6,
        timeLimit: 120, // 2 minutos
        figures: ['círculo', 'cuadrado', 'triángulo', 'rectángulo', 'rombo', 'pentágono']
    },
    3: {
        pairs: 8,
        timeLimit: 90, // 1.5 minutos
        figures: ['círculo', 'cuadrado', 'triángulo', 'rectángulo', 'rombo', 'pentágono', 'hexágono', 'trapecio']
    }
};

// Características de cada figura
const figureProperties = {
    'círculo': 'No tiene lados ni vértices',
    'cuadrado': 'Tiene 4 lados iguales y 4 ángulos rectos',
    'triángulo': 'Tiene 3 lados y 3 vértices',
    'rectángulo': 'Tiene 4 lados con ángulos rectos',
    'rombo': 'Tiene 4 lados iguales, ángulos opuestos iguales',
    'pentágono': 'Tiene 5 lados y 5 vértices',
    'hexágono': 'Tiene 6 lados y 6 vértices',
    'trapecio': 'Tiene 4 lados, solo 2 lados paralelos'
};

// Inicialización del juego
document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos del DOM
    const startScreen = document.getElementById('startScreen');
    const instructionsScreen = document.getElementById('instructionsScreen');
    const gameScreen = document.getElementById('gameScreen');
    const resultScreen = document.getElementById('resultScreen');
    
    // Botones de navegación
    document.getElementById('playButton').addEventListener('click', startGame);
    document.getElementById('instructionsButton').addEventListener('click', showInstructions);
    document.getElementById('backButton').addEventListener('click', showStartScreen);
    document.getElementById('restartButton').addEventListener('click', restartLevel);
    document.getElementById('menuButton').addEventListener('click', showStartScreen);
    document.getElementById('nextLevelButton').addEventListener('click', nextLevel);
    document.getElementById('playAgainButton').addEventListener('click', restartLevel);
    document.getElementById('resultMenuButton').addEventListener('click', showStartScreen);
    
    // Inicializar con la pantalla de inicio
    showScreen('start');
});

// Mostrar pantalla específica
function showScreen(screenName) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Mostrar la pantalla solicitada
    document.getElementById(screenName + 'Screen').classList.add('active');
    gameState.currentScreen = screenName;
    
    // Configurar la pantalla de juego si es necesario
    if (screenName === 'game') {
        setupGame();
    }
}

// Mostrar pantalla de inicio
function showStartScreen() {
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    showScreen('start');
}

// Mostrar pantalla de instrucciones
function showInstructions() {
    showScreen('instructions');
}

// Iniciar juego
function startGame() {
    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.attempts = 0;
    showScreen('game');
}

// Configurar el juego según el nivel actual
function setupGame() {
    const level = levelConfig[gameState.currentLevel];
    
    // Reiniciar estado del juego
    gameState.cards = [];
    gameState.flippedCards = [];
    gameState.matchedPairs = 0;
    gameState.totalPairs = level.pairs;
    gameState.gameActive = true;
    
    // Configurar tiempo según nivel
    gameState.timeLeft = level.timeLimit;
    updateTimerDisplay();
    
    // Si el nivel 1 no tiene tiempo límite, mostrar "--:--"
    if (gameState.currentLevel === 1) {
        document.getElementById('timerDisplay').textContent = "--:--";
    } else {
        // Iniciar temporizador para niveles con tiempo
        if (gameState.timer) {
            clearInterval(gameState.timer);
        }
        gameState.timer = setInterval(updateTimer, 1000);
    }
    
    // Actualizar displays
    document.getElementById('levelDisplay').textContent = gameState.currentLevel;
    document.getElementById('scoreDisplay').textContent = gameState.score;
    document.getElementById('attemptsDisplay').textContent = gameState.attempts;
    
    // Crear cartas para el nivel actual
    createCards();
    
    // Configurar contenedor de cartas según el nivel
    const cardsContainer = document.getElementById('cardsContainer');
    cardsContainer.className = 'cards-container level-' + gameState.currentLevel;
    
    // Limpiar mensajes
    document.getElementById('messageBox').className = 'message-box';
    document.getElementById('messageBox').textContent = '';
    
    // Mostrar mensaje inicial
    showMessage(`Nivel ${gameState.currentLevel}: Encuentra las ${level.pairs} parejas`, 'info');
}

// Crear las cartas para el nivel actual
function createCards() {
    const level = levelConfig[gameState.currentLevel];
    const cardsContainer = document.getElementById('cardsContainer');
    
    // Limpiar contenedor
    cardsContainer.innerHTML = '';
    
    // Crear array de cartas
    gameState.cards = [];
    
    // Para cada figura en el nivel, crear un par de cartas
    level.figures.forEach(figure => {
        // Carta con la figura
        gameState.cards.push({
            id: figure,
            type: 'figure',
            content: figure,
            matched: false
        });
        
        // Carta con la descripción
        gameState.cards.push({
            id: figure,
            type: 'description',
            content: figureProperties[figure],
            matched: false
        });
    });
    
    // Mezclar las cartas
    shuffleArray(gameState.cards);
    
    // Crear elementos HTML para cada carta
    gameState.cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.dataset.index = index;
        
        cardElement.innerHTML = `
            <div class="card-inner">
                <div class="card-front">
                    ${card.type === 'figure' ? createFigureHTML(card.content) : createDescriptionHTML(card.content)}
                </div>
                <div class="card-back">
                    <i class="fas fa-question"></i>
                </div>
            </div>
        `;
        
        cardElement.addEventListener('click', () => flipCard(index));
        cardsContainer.appendChild(cardElement);
    });
}

// Crear HTML para una figura geométrica
function createFigureHTML(figureName) {
    let shapeHTML = '';
    
    switch(figureName) {
        case 'círculo':
            shapeHTML = '<div class="shape shape-circle"></div>';
            break;
        case 'cuadrado':
            shapeHTML = '<div class="shape shape-square"></div>';
            break;
        case 'triángulo':
            shapeHTML = '<div class="shape shape-triangle"></div>';
            break;
        case 'rectángulo':
            shapeHTML = '<div class="shape shape-rectangle"></div>';
            break;
        case 'rombo':
            shapeHTML = '<div class="shape shape-rhombus"></div>';
            break;
        case 'pentágono':
            shapeHTML = '<div class="shape shape-pentagon"></div>';
            break;
        case 'hexágono':
            shapeHTML = '<div class="shape shape-hexagon"></div>';
            break;
        case 'trapecio':
            shapeHTML = '<div class="shape shape-trapezoid"></div>';
            break;
    }
    
    return `
        ${shapeHTML}
        <div class="shape-name">${figureName.charAt(0).toUpperCase() + figureName.slice(1)}</div>
    `;
}

// Crear HTML para una descripción
function createDescriptionHTML(description) {
    return `
        <div class="description-text">${description}</div>
    `;
}

// Mezclar array (algoritmo Fisher-Yates)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Voltear una carta
function flipCard(index) {
    // Si el juego no está activo o ya hay 2 cartas volteadas, no hacer nada
    if (!gameState.gameActive || 
        gameState.flippedCards.length >= 2 || 
        gameState.cards[index].matched || 
        gameState.flippedCards.includes(index)) {
        return;
    }
    
    // Voltear la carta
    const cardElement = document.querySelector(`.card[data-index="${index}"]`);
    cardElement.classList.add('flipped');
    
    // Agregar a cartas volteadas
    gameState.flippedCards.push(index);
    
    // Si hay 2 cartas volteadas, verificar si coinciden
    if (gameState.flippedCards.length === 2) {
        gameState.attempts++;
        document.getElementById('attemptsDisplay').textContent = gameState.attempts;
        
        // Verificar coincidencia después de un breve retraso
        setTimeout(checkMatch, 800);
    }
}

// Verificar si las cartas volteadas coinciden
function checkMatch() {
    const [index1, index2] = gameState.flippedCards;
    const card1 = gameState.cards[index1];
    const card2 = gameState.cards[index2];
    
    // Si las cartas tienen el mismo id (misma figura)
    if (card1.id === card2.id) {
        // Pareja correcta
        card1.matched = true;
        card2.matched = true;
        
        // Marcar cartas como emparejadas
        document.querySelector(`.card[data-index="${index1}"]`).classList.add('matched');
        document.querySelector(`.card[data-index="${index2}"]`).classList.add('matched');
        
        // Incrementar contador de parejas
        gameState.matchedPairs++;
        
        // Añadir puntos
        gameState.score += 10;
        document.getElementById('scoreDisplay').textContent = gameState.score;
        
        // Mostrar mensaje
        showMessage(`¡Correcto! +10 puntos`, 'success');
        
        // Verificar si se completó el nivel
        if (gameState.matchedPairs === gameState.totalPairs) {
            levelComplete();
        }
    } else {
        // Pareja incorrecta
        gameState.score = Math.max(0, gameState.score - 2);
        document.getElementById('scoreDisplay').textContent = gameState.score;
        
        // Mostrar mensaje
        showMessage(`No coinciden. -2 puntos`, 'error');
        
        // Voltear las cartas nuevamente después de un breve retraso
        setTimeout(() => {
            document.querySelector(`.card[data-index="${index1}"]`).classList.remove('flipped');
            document.querySelector(`.card[data-index="${index2}"]`).classList.remove('flipped');
        }, 1000);
    }
    
    // Limpiar cartas volteadas
    gameState.flippedCards = [];
}

// Actualizar el temporizador
function updateTimer() {
    if (gameState.timeLeft > 0) {
        gameState.timeLeft--;
        updateTimerDisplay();
        
        // Cambiar color cuando el tiempo sea bajo
        const timerDisplay = document.getElementById('timerDisplay');
        if (gameState.timeLeft <= 30) {
            timerDisplay.style.color = '#FF0000';
            timerDisplay.style.animation = 'pulse 1s infinite';
        } else if (gameState.timeLeft <= 60) {
            timerDisplay.style.color = '#FF5722';
        }
    } else {
        // Tiempo agotado
        timeUp();
    }
}

// Actualizar display del temporizador
function updateTimerDisplay() {
    const minutes = Math.floor(gameState.timeLeft / 60);
    const seconds = gameState.timeLeft % 60;
    const timerDisplay = document.getElementById('timerDisplay');
    
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Tiempo agotado
function timeUp() {
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    gameState.gameActive = false;
    showTimeUpScreen();
}

// Nivel completado
function levelComplete() {
    if (gameState.timer && gameState.currentLevel !== 1) {
        clearInterval(gameState.timer);
    }
    
    gameState.gameActive = false;
    
    // Calcular bonus por tiempo restante (solo para niveles con tiempo)
    let timeBonus = 0;
    if (gameState.currentLevel > 1) {
        timeBonus = Math.floor(gameState.timeLeft / 3);
        gameState.score += timeBonus;
    }
    
    // Bonus por intentos
    const attemptBonus = Math.max(0, 50 - (gameState.attempts * 2));
    gameState.score += attemptBonus;
    
    // Mostrar pantalla de resultados
    showResultScreen(timeBonus, attemptBonus);
}

// Mostrar pantalla de resultados
function showResultScreen(timeBonus, attemptBonus) {
    // Configurar datos en la pantalla de resultados
    document.getElementById('resultLevel').textContent = gameState.currentLevel;
    document.getElementById('resultScore').textContent = gameState.score;
    document.getElementById('resultMatches').textContent = `${gameState.matchedPairs}/${gameState.totalPairs}`;
    
    // Mostrar tiempo usado
    if (gameState.currentLevel === 1) {
        document.getElementById('resultTime').textContent = 'Sin límite';
    } else {
        const timeUsed = levelConfig[gameState.currentLevel].timeLimit - gameState.timeLeft;
        const minutes = Math.floor(timeUsed / 60);
        const seconds = timeUsed % 60;
        document.getElementById('resultTime').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // Configurar mensaje según el nivel
    let message = '';
    const maxLevel = Math.max(...Object.keys(levelConfig).map(n => Number(n)));
    if (gameState.currentLevel < maxLevel) {
        message = `¡Nivel ${gameState.currentLevel} completado! `;
        if (timeBonus > 0) message += `Bonus por tiempo: +${timeBonus} puntos. `;
        if (attemptBonus > 0) message += `Bonus por intentos: +${attemptBonus} puntos. `;
        message += `¿Listo para el siguiente nivel?`;
        document.getElementById('nextLevelButton').style.display = 'inline-block';
    } else {
        message = `¡Felicidades! Has completado todos los niveles. `;
        if (timeBonus > 0) message += `Bonus por tiempo: +${timeBonus} puntos. `;
        if (attemptBonus > 0) message += `Bonus por intentos: +${attemptBonus} puntos. `;
        message += `¡Eres un experto en geometría!`;
        document.getElementById('nextLevelButton').style.display = 'none';
    }
    
    document.getElementById('resultMessage').textContent = message;
    document.getElementById('resultTitle').textContent = gameState.currentLevel < maxLevel ? 
        `¡Nivel ${gameState.currentLevel} Completado!` : '¡Juego Completado!';
    
    // Cambiar icono si es el último nivel
    if (gameState.currentLevel === maxLevel) {
        document.getElementById('resultIcon').innerHTML = '<i class="fas fa-crown"></i>';
    }
    
    // Mostrar pantalla de resultados
    showScreen('result');
}

// Mostrar resultados cuando se agota el tiempo (pausa y opciones)
function showTimeUpScreen() {
    const levelLimit = levelConfig[gameState.currentLevel].timeLimit;
    const timeUsed = levelLimit;
    const minutes = Math.floor(timeUsed / 60);
    const seconds = timeUsed % 60;
    document.getElementById('resultLevel').textContent = gameState.currentLevel;
    document.getElementById('resultScore').textContent = gameState.score;
    document.getElementById('resultMatches').textContent = `${gameState.matchedPairs}/${gameState.totalPairs}`;
    document.getElementById('resultTime').textContent = `${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
    const maxLevel = Math.max(...Object.keys(levelConfig).map(n => Number(n)));
    const isLast = gameState.currentLevel >= maxLevel;
    document.getElementById('resultTitle').textContent = 'Tiempo agotado';
    document.getElementById('resultIcon').innerHTML = '<i class="fas fa-hourglass-end"></i>';
    const msg = isLast
        ? 'Se acabó el tiempo en el último nivel. El juego ha terminado.'
        : 'Se acabó el tiempo. Puedes pasar al siguiente nivel o reintentar este.';
    document.getElementById('resultMessage').textContent = msg;
    document.getElementById('nextLevelButton').style.display = isLast ? 'none' : 'inline-block';
    showScreen('result');
}
// Siguiente nivel
function nextLevel() {
    const maxLevel = Math.max(...Object.keys(levelConfig).map(n => Number(n)));
    if (gameState.currentLevel < maxLevel) {
        gameState.currentLevel++;
        showScreen('game');
    }
}

// Reiniciar nivel
function restartLevel() {
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    showScreen('game');
}

// Mostrar mensaje en el juego
function showMessage(text, type) {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = text;
    messageBox.className = 'message-box ' + type;
}

// Función para reiniciar completamente el juego
function resetGame() {
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    gameState = {
        currentScreen: 'start',
        currentLevel: 1,
        score: 0,
        timeLeft: 0,
        timer: null,
        attempts: 0,
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        totalPairs: 0,
        gameActive: false
    };
    
    showScreen('start');
}
