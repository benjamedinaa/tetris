// Referencia al canvas principal y al de la próxima pieza
const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const nextPieceCanvas = document.getElementById('nextPieceCanvas');
const nextPieceContext = nextPieceCanvas.getContext('2d');
const backgroundMusic = document.getElementById('background-music');
const rotateSound = document.getElementById('rotateSound');
const lineSound = document.getElementById('lineSound');
const gameoverSound = document.getElementById('gameoverSound');

const soundToggle = document.getElementById('sound-toggle');
const musicToggle = document.getElementById('music-toggle');


// Ajuste del tamaño del canvas y del área de juego
const arenaWidth = 10;
const arenaHeight = 20;
const blockSize = 30; // Ajustamos el tamaño del bloque para que sea más grande en pantalla

canvas.width = arenaWidth * blockSize;
canvas.height = arenaHeight * blockSize;

nextPieceCanvas.width = 4 * blockSize; // Canvas para mostrar la próxima pieza
nextPieceCanvas.height = 4 * blockSize;

context.scale(blockSize, blockSize);
nextPieceContext.scale(blockSize, blockSize);

// Variables para control del juego
let gamePaused = false;
let gameInterval = null;
let gameOver = false;
let dropCounter = 0;
let dropInterval = 600;
let lastTime = 0;
let nextPiece = createPiece('ILJOTSZ'[Math.random() * 7 | 0]);

const arena = createMatrix(arenaWidth, arenaHeight);
const player = {
    pos: {x: 0, y: 0},
    matrix: null,
    score: 0,
};

const colors = [
    null,
    '#FF0D72', // T - Rosa
    '#0000FE', // O - Azul oscuro
    '#FFFF01', // L - Amarillo
    '#FF7D00', // J - Naranja
    '#3877ff', // I - Celeste
    '#3d9900', // S - Verde
    '#e02d2d'  // Z - ROjo
];

function lightenColor(color, amount) {
    const [r, g, b] = color.match(/\w\w/g).map((c) => parseInt(c, 16));
    const newR = Math.min(255, r + amount);  // Aclarar el color
    const newG = Math.min(255, g + amount);
    const newB = Math.min(255, b + amount);
    return `rgb(${newR}, ${newG}, ${newB})`;
}

function darkenColor(color, amount) {
    const [r, g, b] = color.match(/\w\w/g).map((c) => parseInt(c, 16));
    const newR = Math.max(0, r - amount);  // Oscurecer el color
    const newG = Math.max(0, g - amount);
    const newB = Math.max(0, b - amount);
    return `rgb(${newR}, ${newG}, ${newB})`;
}

function drawMatrix(matrix, offset, ctx = context) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const baseColor = colors[value];

                // Colores calculados
                const lighterColor = lightenColor(baseColor, 50); // Luz
                const darkerColor = darkenColor(baseColor, 50);   // Sombra

                const blockSize = 1; // Tamaño del bloque
                const offsetX = x + offset.x;
                const offsetY = y + offset.y;

                // --- Relleno central (base) ---
                ctx.fillStyle = baseColor;
                ctx.fillRect(offsetX, offsetY, blockSize, blockSize);

                // --- Borde superior (luz) ---
                ctx.fillStyle = lighterColor;
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY); 
                ctx.lineTo(offsetX + blockSize, offsetY); 
                ctx.lineTo(offsetX + blockSize * 0.7, offsetY + blockSize * 0.3);
                ctx.lineTo(offsetX + blockSize * 0.3, offsetY + blockSize * 0.3);
                ctx.closePath();
                ctx.fill();

                // --- Borde izquierdo (luz) ---
                ctx.fillStyle = lighterColor;
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY); 
                ctx.lineTo(offsetX, offsetY + blockSize); 
                ctx.lineTo(offsetX + blockSize * 0.3, offsetY + blockSize * 0.7); 
                ctx.lineTo(offsetX + blockSize * 0.3, offsetY + blockSize * 0.3);
                ctx.closePath();
                ctx.fill();

                // --- Borde inferior (sombra) ---
                ctx.fillStyle = darkerColor;
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY + blockSize);
                ctx.lineTo(offsetX + blockSize, offsetY + blockSize);
                ctx.lineTo(offsetX + blockSize * 0.7, offsetY + blockSize * 0.7); 
                ctx.lineTo(offsetX + blockSize * 0.3, offsetY + blockSize * 0.7);
                ctx.closePath();
                ctx.fill();

                // --- Borde derecho (sombra) ---
                ctx.fillStyle = darkerColor;
                ctx.beginPath();
                ctx.moveTo(offsetX + blockSize, offsetY); 
                ctx.lineTo(offsetX + blockSize, offsetY + blockSize); 
                ctx.lineTo(offsetX + blockSize * 0.7, offsetY + blockSize * 0.7); 
                ctx.lineTo(offsetX + blockSize * 0.7, offsetY + blockSize * 0.3);
                ctx.closePath();
                ctx.fill();
            }
        });
    });
}

// Elementos del DOM
const startButton = document.getElementById('start-button');
const resetButton = document.getElementById("reset-button");
const saveScoreButton = document.getElementById("save-score");
const gameOverScreen = document.getElementById("game-over");
const scoreElement = document.getElementById("score");
const finalScoreElement = document.getElementById("final-score");

startButton.addEventListener('click', togglePause);

// --- Funciones del juego ---
function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece(type) {
    if (type === 'T') {
        return [
            [0, 0, 0],
            [1, 1, 1],
            [0, 1, 0],
        ];
    } else if (type === 'O') {
        return [
            [2, 2],
            [2, 2],
        ];
    } else if (type === 'L') {
        return [
            [0, 3, 0],
            [0, 3, 0],
            [0, 3, 3],
        ];
    } else if (type === 'J') {
        return [
            [0, 4, 0],
            [0, 4, 0],
            [4, 4, 0],
        ];
    } else if (type === 'I') {
        return [
            [0, 5, 0, 0],
            [0, 5, 0, 0],
            [0, 5, 0, 0],
            [0, 5, 0, 0],
        ];
    } else if (type === 'S') {
        return [
            [0, 6, 6],
            [6, 6, 0],
            [0, 0, 0],
        ];
    } else if (type === 'Z') {
        return [
            [7, 7, 0],
            [0, 7, 7],
            [0, 0, 0],
        ];
    }
}

function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);

    drawMatrix(arena, {x: 0, y: 0});
    drawMatrix(player.matrix, player.pos);
}

function drawNextPiece() {
    nextPieceContext.fillStyle = '#000';
    nextPieceContext.fillRect(0, 0, nextPieceCanvas.width, nextPieceCanvas.height);

    drawMatrix(nextPiece, {x: 0, y: 0}, nextPieceContext);
}

function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [
                matrix[x][y],
                matrix[y][x],
            ] = [
                matrix[y][x],
                matrix[x][y],
            ];
        }
    }

    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}


function playerReset() {
    player.matrix = nextPiece;
    nextPiece = createPiece('ILJOTSZ'[Math.random() * 7 | 0]);
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);

    if (collide(arena, player)) {
        endGame();
    } else {
        drawNextPiece();
    }
}

function playerDrop() {
    player.pos.y++;
    if (collide(arena, player)) {
        player.pos.y--;
        merge(arena, player);
        playerReset();
        arenaSweep();
        updateScore();
    }
    dropCounter = 0;
}

function playerMove(offset) {
    player.pos.x += offset;
    if (collide(arena, player)) {
        player.pos.x -= offset;
    }
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
    rotateSound.currentTime = 0; // Reiniciar sonido si ya está reproduciéndose
    rotateSound.play(); // Reproducir sonido de rotación
}

function updateScore() {
    scoreElement.innerText = player.score;
}

function restartGame() {
    gameOver = false;
    player.score = 0;
    updateScore();
    arena.forEach(row => row.fill(0));
    playerReset();
    gameOverScreen.style.display = 'none';
    lastTime = 0; // Reiniciar el tiempo para evitar deltaTime grande
    update();
}

// Función para pausar/reanudar el juego
function togglePause() {
    if (gameOver) return; // No permite alternar si el juego ha terminado
    gamePaused = !gamePaused; // Cambiar estado de pausa

    if (gamePaused) {
        startButton.textContent = "▶️"; // Cambiar texto del botón a "Reanudar"
    } else {
        startButton.textContent = "⏸"; // Cambiar texto del botón a "Pausar"
        lastTime = performance.now(); // Reiniciar lastTime para evitar deltaTime grande
        update(); // Reanudar el juego
    }
}


// Listener para el botón
startButton.addEventListener('click', togglePause);

// Función para barrer la arena y eliminar líneas completas
function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = arena.length - 1; y > 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }

        // Eliminar la línea completa
        const row = arena.splice(y, 1)[0].fill(0);
        arena.unshift(row);
        ++y;

        // Llamar a la función que maneja el sonido de línea completada
        completeLine();

        // Actualizar el puntaje
        player.score += rowCount * 10;
        rowCount *= 2;
    }
}

function update(time = 0) {
    if (gameOver || gamePaused) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }

    draw();
    requestAnimationFrame(update);
}

// --- Event Listeners ---
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        togglePause(); // Vincula Escape al mismo comportamiento del botón
    }

    // Evitar acciones predeterminadas para otras teclas
    event.preventDefault();

    if (gameOver || gamePaused) return;

    event.preventDefault(); // Evitar acciones predeterminadas

    if (event.key === customControls.left) {
        playerMove(-1);
    } else if (event.key === customControls.right) {
        playerMove(1);
    } else if (event.key === customControls.down) {
        playerDrop();
    } else if (event.key === customControls.rotate) {
        playerRotate(1);
    }
});



startButton.addEventListener("click", togglePause);
resetButton.addEventListener("click", restartGame);
saveScoreButton.addEventListener("click", () => {
    const playerName = prompt("Ingresa tu nombre para guardar la puntuación:");
    if (playerName) {
        saveGame(playerName, player.score, new Date().toLocaleString());
    }
});

function loadLeaderboard() {
    fetch('save-score.php', { method: 'GET' })
        .then(response => response.json())
        .then(scores => {
            const leaderboard = document.getElementById('leaderboard').querySelector('tbody');
            leaderboard.innerHTML = ''; // Limpiar contenido previo

            scores.forEach((entry, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${entry.playerName}</td>
                    <td>${entry.score}</td>
                    <td>${entry.date}</td>
                `;
                leaderboard.appendChild(row);
            });
        })
        .catch(err => console.error('Error al cargar el leaderboard:', err));
}

// Llamar al cargar el juego
loadLeaderboard();

// Actualizar después de guardar una puntuación
function saveGame(playerName, score, date) {
    const formData = new FormData();
    formData.append('playerName', playerName);
    formData.append('score', score);
    formData.append('date', date);

    fetch('save-score.php', {
        method: 'POST',
        body: formData
    })
        .then(response => {
            if (response.ok) {
                alert('¡Puntuación guardada con éxito!');
                loadLeaderboard(); // Recargar el leaderboard
                restartGame();
            } else {
                alert('Error al guardar la puntuación.');
            }
        })
        .catch(err => {
            console.error('Error al enviar los datos:', err);
            alert('No se pudo conectar con el servidor.');
        });
}

// Reproducir el sonido de rotación
function rotatePiece() {
    console.log('Rotar pieza');
    playSound(rotateSound); // Reproducir sonido de rotación
}

// Función para manejar línea completada
function completeLine() {
    console.log('Línea completada');
    playSound(lineSound); // Reproducir sonido de línea completada
}

// Función para finalizar el juego
function endGame() {
    gameOver = true;
    gameOverScreen.style.display = 'block';
    finalScoreElement.innerText = player.score;
    console.log('Fin del juego');
    playSound(gameoverSound);  // Reproducir sonido de Game Over
}

let soundEnabled = true; // Estado de los efectos de sonido
let musicEnabled = true; // Estado de la música de fondo

// Función para manejar el muteo de sonidos
function toggleSounds() {
    soundEnabled = !soundEnabled;
    rotateSound.muted = !soundEnabled;
    lineSound.muted = !soundEnabled;
    gameoverSound.muted = !soundEnabled;

    // Cambiar el texto del botón según el estado
    soundToggle.textContent = soundEnabled ? '🔇' : '🔊';
}

// Funciones del juego que reproducen sonidos
function playSound(audio) {
    if (!audio.muted) {
        audio.currentTime = 0; // Reiniciar el sonido
        audio.play();
    }
}

// Manejar el botón de efectos de sonido
soundToggle.addEventListener('click', toggleSounds);

// Manejar el botón de música
musicToggle.addEventListener('click', () => {
    musicEnabled = !musicEnabled;
    if (musicEnabled) {
        backgroundMusic.play();
        musicToggle.textContent = '🔕';
    } else {
        backgroundMusic.pause();
        musicToggle.textContent = '🎵';
    }
});

// Iniciar la música de fondo automáticamente al cargar la página
window.addEventListener('load', () => {
    if (musicEnabled) {
        backgroundMusic.play();
    }
});



const defaultControls = {
    left: 'a',
    right: 'd',
    down: 's',
    rotate: ' ',
};

let customControls = JSON.parse(localStorage.getItem('tetrisControls')) || defaultControls;

// Función para abrir el modal
document.getElementById('configure-controls').addEventListener('click', () => {
    const modal = document.getElementById('controls-modal');
    modal.style.display = 'flex';

    // Rellenar los inputs con los controles actuales
    document.getElementById('move-left').value = customControls.left;
    document.getElementById('move-right').value = customControls.right;
    document.getElementById('move-down').value = customControls.down;
    document.getElementById('rotate').value = customControls.rotate;
});

// Función para cerrar el modal sin guardar
document.getElementById('cancel-config').addEventListener('click', () => {
    document.getElementById('controls-modal').style.display = 'none';
});

// Manejar entradas de teclado en los inputs
document.querySelectorAll('#controls-form input').forEach(input => {
    input.addEventListener('focus', () => {
        input.addEventListener('keydown', (event) => {
            input.value = event.key;
            input.blur(); // Evitar múltiples capturas
        });
    });
});

// Guardar nuevos controles
document.getElementById('controls-form').addEventListener('submit', (event) => {
    event.preventDefault();

    customControls = {
        left: document.getElementById('move-left').value,
        right: document.getElementById('move-right').value,
        down: document.getElementById('move-down').value,
        rotate: document.getElementById('rotate').value,
    };

    localStorage.setItem('tetrisControls', JSON.stringify(customControls));
    document.getElementById('controls-modal').style.display = 'none';
});

// Inicializar el juego
playerReset();
updateScore();
update();
