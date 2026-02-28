const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const nextPieceCanvas = document.getElementById('nextPieceCanvas');
const nextPieceContext = nextPieceCanvas.getContext('2d');
const holdPieceCanvas = document.getElementById('holdPieceCanvas');
const holdPieceContext = holdPieceCanvas.getContext('2d');
const backgroundMusic = document.getElementById('background-music');
const rotateSound = document.getElementById('rotateSound');
const lineSound = document.getElementById('lineSound');
const gameoverSound = document.getElementById('gameoverSound');

const soundToggle = document.getElementById('sound-toggle');
const musicToggle = document.getElementById('music-toggle');

const startButton = document.getElementById('start-button');
const resetButton = document.getElementById('reset-button');
const saveScoreButton = document.getElementById('save-score');
const gameOverScreen = document.getElementById('game-over');
const scoreElement = document.getElementById('score');
const linesElement = document.getElementById('lines');
const levelElement = document.getElementById('level');
const finalScoreElement = document.getElementById('final-score');
const finalLinesElement = document.getElementById('final-lines');
const finalLevelElement = document.getElementById('final-level');
const finalDurationElement = document.getElementById('final-duration');
const gameMessage = document.getElementById('game-message');

const arenaWidth = 10;
const arenaHeight = 20;
const blockSize = 30;

canvas.width = arenaWidth * blockSize;
canvas.height = arenaHeight * blockSize;
nextPieceCanvas.width = 4 * blockSize;
nextPieceCanvas.height = 4 * blockSize;
holdPieceCanvas.width = 4 * blockSize;
holdPieceCanvas.height = 4 * blockSize;

context.scale(blockSize, blockSize);
nextPieceContext.scale(blockSize, blockSize);
holdPieceContext.scale(blockSize, blockSize);

let gamePaused = false;
let gameOver = false;
let dropCounter = 0;
let dropInterval = 600;
let lastTime = 0;
let nextPiece = createPiece('ILJOTSZ'[Math.random() * 7 | 0]);
let heldPiece = null;
let canHold = true;
let comboCount = 0;
let gameStartTime = Date.now();

const arena = createMatrix(arenaWidth, arenaHeight);
const player = {
    pos: { x: 0, y: 0 },
    matrix: null,
    score: 0,
    lines: 0,
    level: 1,
};

const colors = [
    null,
    '#FF0D72',
    '#0000FE',
    '#FFFF01',
    '#FF7D00',
    '#3877ff',
    '#3d9900',
    '#e02d2d',
];

const defaultControls = {
    left: 'a',
    right: 'd',
    down: 's',
    rotate: ' ',
    hardDrop: 'w',
    hold: 'c',
};

let customControls = JSON.parse(localStorage.getItem('tetrisControls')) || defaultControls;
let soundEnabled = true;
let musicEnabled = true;

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece(type) {
    if (type === 'T') return [[0, 0, 0], [1, 1, 1], [0, 1, 0]];
    if (type === 'O') return [[2, 2], [2, 2]];
    if (type === 'L') return [[0, 3, 0], [0, 3, 0], [0, 3, 3]];
    if (type === 'J') return [[0, 4, 0], [0, 4, 0], [4, 4, 0]];
    if (type === 'I') return [[0, 5, 0, 0], [0, 5, 0, 0], [0, 5, 0, 0], [0, 5, 0, 0]];
    if (type === 'S') return [[0, 6, 6], [6, 6, 0], [0, 0, 0]];
    if (type === 'Z') return [[7, 7, 0], [0, 7, 7], [0, 0, 0]];
    return [[1]];
}

function lightenColor(color, amount) {
    const [r, g, b] = color.match(/\w\w/g).map((c) => parseInt(c, 16));
    return `rgb(${Math.min(255, r + amount)}, ${Math.min(255, g + amount)}, ${Math.min(255, b + amount)})`;
}

function darkenColor(color, amount) {
    const [r, g, b] = color.match(/\w\w/g).map((c) => parseInt(c, 16));
    return `rgb(${Math.max(0, r - amount)}, ${Math.max(0, g - amount)}, ${Math.max(0, b - amount)})`;
}

function drawMatrix(matrix, offset, ctx = context, { ghost = false } = {}) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const baseColor = colors[value];
                const lighterColor = lightenColor(baseColor, 50);
                const darkerColor = darkenColor(baseColor, 50);
                const localBlockSize = 1;
                const offsetX = x + offset.x;
                const offsetY = y + offset.y;

                ctx.save();
                if (ghost) {
                    ctx.globalAlpha = 0.3;
                }

                ctx.fillStyle = baseColor;
                ctx.fillRect(offsetX, offsetY, localBlockSize, localBlockSize);

                ctx.fillStyle = lighterColor;
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY);
                ctx.lineTo(offsetX + localBlockSize, offsetY);
                ctx.lineTo(offsetX + localBlockSize * 0.7, offsetY + localBlockSize * 0.3);
                ctx.lineTo(offsetX + localBlockSize * 0.3, offsetY + localBlockSize * 0.3);
                ctx.closePath();
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY);
                ctx.lineTo(offsetX, offsetY + localBlockSize);
                ctx.lineTo(offsetX + localBlockSize * 0.3, offsetY + localBlockSize * 0.7);
                ctx.lineTo(offsetX + localBlockSize * 0.3, offsetY + localBlockSize * 0.3);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = darkerColor;
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY + localBlockSize);
                ctx.lineTo(offsetX + localBlockSize, offsetY + localBlockSize);
                ctx.lineTo(offsetX + localBlockSize * 0.7, offsetY + localBlockSize * 0.7);
                ctx.lineTo(offsetX + localBlockSize * 0.3, offsetY + localBlockSize * 0.7);
                ctx.closePath();
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(offsetX + localBlockSize, offsetY);
                ctx.lineTo(offsetX + localBlockSize, offsetY + localBlockSize);
                ctx.lineTo(offsetX + localBlockSize * 0.7, offsetY + localBlockSize * 0.7);
                ctx.lineTo(offsetX + localBlockSize * 0.7, offsetY + localBlockSize * 0.3);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        });
    });
}

function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);

    drawMatrix(arena, { x: 0, y: 0 });
    const ghostPos = getGhostPosition();
    drawMatrix(player.matrix, ghostPos, context, { ghost: true });
    drawMatrix(player.matrix, player.pos);
}

function drawMiniMatrix(matrix, ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 4, 4);

    if (!matrix) return;

    const xOffset = Math.floor((4 - matrix[0].length) / 2);
    const yOffset = Math.floor((4 - matrix.length) / 2);
    drawMatrix(matrix, { x: xOffset, y: yOffset }, ctx);
}

function drawNextPiece() {
    drawMiniMatrix(nextPiece, nextPieceContext);
}

function drawHoldPiece() {
    drawMiniMatrix(heldPiece, holdPieceContext);
}

function merge(arenaMatrix, currentPlayer) {
    currentPlayer.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arenaMatrix[y + currentPlayer.pos.y][x + currentPlayer.pos.x] = value;
            }
        });
    });
}

function collide(arenaMatrix, currentPlayer) {
    const [m, o] = [currentPlayer.matrix, currentPlayer.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 && (arenaMatrix[y + o.y] && arenaMatrix[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }

    if (dir > 0) {
        matrix.forEach((row) => row.reverse());
    } else {
        matrix.reverse();
    }
}

function updateDropInterval() {
    dropInterval = Math.max(100, 600 - (player.level - 1) * 45);
}

function updateLevel() {
    player.level = Math.floor(player.lines / 10) + 1;
    updateDropInterval();
}

function updateHUD() {
    scoreElement.innerText = player.score;
    linesElement.innerText = player.lines;
    levelElement.innerText = player.level;
}

function setMessage(message) {
    gameMessage.innerText = message;
    if (message) {
        setTimeout(() => {
            if (gameMessage.innerText === message) {
                gameMessage.innerText = '';
            }
        }, 1000);
    }
}

function playerReset() {
    player.matrix = nextPiece;
    nextPiece = createPiece('ILJOTSZ'[Math.random() * 7 | 0]);
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
    canHold = true;

    if (collide(arena, player)) {
        endGame();
    } else {
        drawNextPiece();
    }
}

function scoreLineClear(rowsCleared) {
    if (rowsCleared === 0) {
        comboCount = 0;
        return;
    }

    const pointsByClear = [0, 100, 300, 500, 800];
    player.score += (pointsByClear[rowsCleared] || 1200) * player.level;
    comboCount += 1;
    if (comboCount > 1) {
        player.score += comboCount * 50 * player.level;
        setMessage(`Combo x${comboCount}!`);
    } else if (rowsCleared === 4) {
        setMessage('¡Tetris!');
    }
}

function arenaSweep() {
    let rowsCleared = 0;
    outer: for (let y = arena.length - 1; y > 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }

        const row = arena.splice(y, 1)[0].fill(0);
        arena.unshift(row);
        ++y;
        rowsCleared += 1;
    }

    if (rowsCleared > 0) {
        player.lines += rowsCleared;
        scoreLineClear(rowsCleared);
        updateLevel();
        playSound(lineSound);
    } else {
        comboCount = 0;
    }
}

function playerDrop({ softDrop = false } = {}) {
    player.pos.y += 1;
    if (collide(arena, player)) {
        player.pos.y -= 1;
        merge(arena, player);
        arenaSweep();
        playerReset();
    } else if (softDrop) {
        player.score += 1;
    }

    updateHUD();
    dropCounter = 0;
}

function playerHardDrop() {
    let distance = 0;
    while (!collide(arena, player)) {
        player.pos.y += 1;
        distance += 1;
    }

    player.pos.y -= 1;
    distance -= 1;

    if (distance > 0) {
        player.score += distance * 2;
    }

    merge(arena, player);
    arenaSweep();
    playerReset();
    updateHUD();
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
    rotateSound.currentTime = 0;
    playSound(rotateSound);
}

function holdCurrentPiece() {
    if (!canHold || gamePaused || gameOver) {
        return;
    }

    if (!heldPiece) {
        heldPiece = player.matrix;
        playerReset();
    } else {
        const current = player.matrix;
        player.matrix = heldPiece;
        heldPiece = current;
        player.pos.y = 0;
        player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);

        if (collide(arena, player)) {
            endGame();
        }
    }

    canHold = false;
    drawHoldPiece();
    setMessage('Hold usado');
}

function getGhostPosition() {
    const ghost = {
        matrix: player.matrix,
        pos: { x: player.pos.x, y: player.pos.y },
    };

    while (!collide(arena, ghost)) {
        ghost.pos.y += 1;
    }

    ghost.pos.y -= 1;
    return ghost.pos;
}

function togglePause() {
    if (gameOver) return;
    gamePaused = !gamePaused;

    if (gamePaused) {
        startButton.textContent = '▶️';
        setMessage('Pausa');
    } else {
        startButton.textContent = '⏸';
        lastTime = performance.now();
        setMessage('¡Seguimos!');
        update();
    }
}

function getGameDuration() {
    const totalSeconds = Math.floor((Date.now() - gameStartTime) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function restartGame() {
    gameOver = false;
    gamePaused = false;
    player.score = 0;
    player.lines = 0;
    player.level = 1;
    updateDropInterval();
    heldPiece = null;
    comboCount = 0;
    gameStartTime = Date.now();

    arena.forEach((row) => row.fill(0));

    nextPiece = createPiece('ILJOTSZ'[Math.random() * 7 | 0]);
    playerReset();
    drawHoldPiece();
    drawNextPiece();
    updateHUD();

    startButton.textContent = '⏸';
    gameOverScreen.style.display = 'none';
    lastTime = performance.now();
    update();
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

function endGame() {
    gameOver = true;
    gameOverScreen.style.display = 'block';
    finalScoreElement.innerText = player.score;
    finalLinesElement.innerText = player.lines;
    finalLevelElement.innerText = player.level;
    finalDurationElement.innerText = getGameDuration();
    playSound(gameoverSound);
}

function toggleSounds() {
    soundEnabled = !soundEnabled;
    rotateSound.muted = !soundEnabled;
    lineSound.muted = !soundEnabled;
    gameoverSound.muted = !soundEnabled;
    soundToggle.textContent = soundEnabled ? '🔇' : '🔊';
}

function playSound(audio) {
    if (!audio.muted) {
        audio.currentTime = 0;
        audio.play();
    }
}

function loadLeaderboard() {
    fetch('save-score.php', { method: 'GET' })
        .then((response) => response.json())
        .then((scores) => {
            const leaderboard = document.getElementById('leaderboard').querySelector('tbody');
            leaderboard.innerHTML = '';

            scores.forEach((entry, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${entry.playerName}</td>
                    <td>${entry.score}</td>
                    <td>${entry.lines ?? '-'}</td>
                    <td>${entry.level ?? '-'}</td>
                    <td>${entry.duration ?? '-'}</td>
                    <td>${entry.date}</td>
                `;
                leaderboard.appendChild(row);
            });
        })
        .catch((err) => console.error('Error al cargar el leaderboard:', err));
}

function saveGame(playerName) {
    const formData = new FormData();
    formData.append('playerName', playerName);
    formData.append('score', player.score);
    formData.append('lines', player.lines);
    formData.append('level', player.level);
    formData.append('duration', getGameDuration());

    fetch('save-score.php', {
        method: 'POST',
        body: formData,
    })
        .then((response) => {
            if (response.ok) {
                alert('¡Puntuación guardada con éxito!');
                loadLeaderboard();
                restartGame();
            } else {
                alert('Error al guardar la puntuación.');
            }
        })
        .catch((err) => {
            console.error('Error al enviar los datos:', err);
            alert('No se pudo conectar con el servidor.');
        });
}

function initializeControlModal() {
    document.getElementById('configure-controls').addEventListener('click', () => {
        const modal = document.getElementById('controls-modal');
        modal.style.display = 'flex';

        document.getElementById('move-left').value = customControls.left;
        document.getElementById('move-right').value = customControls.right;
        document.getElementById('move-down').value = customControls.down;
        document.getElementById('rotate').value = customControls.rotate;
        document.getElementById('hard-drop').value = customControls.hardDrop;
        document.getElementById('hold-control').value = customControls.hold;
    });

    document.getElementById('cancel-config').addEventListener('click', () => {
        document.getElementById('controls-modal').style.display = 'none';
    });

    document.querySelectorAll('#controls-form input').forEach((input) => {
        input.addEventListener('keydown', (event) => {
            event.preventDefault();
            input.value = event.key;
        });
    });

    document.getElementById('controls-form').addEventListener('submit', (event) => {
        event.preventDefault();

        customControls = {
            left: document.getElementById('move-left').value,
            right: document.getElementById('move-right').value,
            down: document.getElementById('move-down').value,
            rotate: document.getElementById('rotate').value,
            hardDrop: document.getElementById('hard-drop').value,
            hold: document.getElementById('hold-control').value,
        };

        localStorage.setItem('tetrisControls', JSON.stringify(customControls));
        document.getElementById('controls-modal').style.display = 'none';
    });
}

startButton.addEventListener('click', togglePause);
resetButton.addEventListener('click', restartGame);
saveScoreButton.addEventListener('click', () => {
    const playerName = prompt('Ingresa tu nombre para guardar la puntuación:');
    if (playerName) {
        saveGame(playerName);
    }
});

soundToggle.addEventListener('click', toggleSounds);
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

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        togglePause();
        return;
    }

    if (gameOver || gamePaused) return;

    event.preventDefault();

    if (event.key === customControls.left) {
        playerMove(-1);
    } else if (event.key === customControls.right) {
        playerMove(1);
    } else if (event.key === customControls.down) {
        playerDrop({ softDrop: true });
    } else if (event.key === customControls.rotate) {
        playerRotate(1);
    } else if (event.key === customControls.hardDrop) {
        playerHardDrop();
    } else if (event.key === customControls.hold) {
        holdCurrentPiece();
    }
});

window.addEventListener('load', () => {
    if (musicEnabled) {
        backgroundMusic.play();
    }
});

initializeControlModal();
loadLeaderboard();
restartGame();
