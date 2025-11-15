// Configuration du canvas
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Variables du jeu
let score = 0;
let lives = 3;
let gameRunning = false;
let animationId;

// Configuration de la balle
const ball = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    dx: 3,
    dy: -3,
    radius: 8,
    speed: 3
};

// Configuration de la raquette
const paddle = {
    width: 100,
    height: 15,
    x: (canvas.width - 100) / 2,
    speed: 7
};

// Configuration des briques
const brick = {
    rowCount: 5,
    columnCount: 9,
    width: 75,
    height: 20,
    padding: 10,
    offsetTop: 60,
    offsetLeft: 35
};

// Création du tableau de briques
let bricks = [];

// Contrôles
let rightPressed = false;
let leftPressed = false;
let mouseX = 0;

// Initialisation des briques
function initBricks() {
    bricks = [];
    for (let c = 0; c < brick.columnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brick.rowCount; r++) {
            bricks[c][r] = {
                x: 0,
                y: 0,
                status: 1,
                color: getColorForRow(r)
            };
        }
    }
}

// Couleurs pour les briques
function getColorForRow(row) {
    const colors = ['#FF6B6B', '#FFA500', '#FFD700', '#4ECDC4', '#45B7D1'];
    return colors[row % colors.length];
}

// Dessin de la balle
function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF';
    ctx.fill();
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.closePath();
}

// Dessin de la raquette
function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddle.x, canvas.height - paddle.height - 10, paddle.width, paddle.height, 5);
    ctx.fillStyle = '#00FF00';
    ctx.fill();
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.closePath();
}

// Dessin des briques
function drawBricks() {
    for (let c = 0; c < brick.columnCount; c++) {
        for (let r = 0; r < brick.rowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brickX = c * (brick.width + brick.padding) + brick.offsetLeft;
                const brickY = r * (brick.height + brick.padding) + brick.offsetTop;
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;

                ctx.beginPath();
                ctx.roundRect(brickX, brickY, brick.width, brick.height, 3);
                ctx.fillStyle = bricks[c][r].color;
                ctx.fill();
                ctx.strokeStyle = '#FFF';
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.closePath();
            }
        }
    }
}

// Détection de collision avec les briques
function collisionDetection() {
    for (let c = 0; c < brick.columnCount; c++) {
        for (let r = 0; r < brick.rowCount; r++) {
            const b = bricks[c][r];
            if (b.status === 1) {
                if (ball.x > b.x &&
                    ball.x < b.x + brick.width &&
                    ball.y > b.y &&
                    ball.y < b.y + brick.height) {
                    ball.dy = -ball.dy;
                    b.status = 0;
                    score += 10;
                    updateScore();

                    // Vérifier si toutes les briques sont détruites
                    if (score === brick.rowCount * brick.columnCount * 10) {
                        victory();
                    }
                }
            }
        }
    }
}

// Mise à jour du score
function updateScore() {
    document.getElementById('score').textContent = score;
}

// Mise à jour des vies
function updateLives() {
    document.getElementById('lives').textContent = lives;
}

// Mouvement de la balle
function moveBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Collision avec les murs gauche et droit
    if (ball.x + ball.dx > canvas.width - ball.radius || ball.x + ball.dx < ball.radius) {
        ball.dx = -ball.dx;
    }

    // Collision avec le mur du haut
    if (ball.y + ball.dy < ball.radius) {
        ball.dy = -ball.dy;
    }

    // Collision avec la raquette
    if (ball.y + ball.dy > canvas.height - ball.radius - paddle.height - 10) {
        if (ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
            // Calculer l'angle de rebond en fonction de l'endroit où la balle touche la raquette
            const hitPos = (ball.x - paddle.x) / paddle.width;
            const angle = (hitPos - 0.5) * Math.PI / 3; // Angle entre -60° et 60°
            const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
            ball.dx = speed * Math.sin(angle);
            ball.dy = -speed * Math.cos(angle);
        } else if (ball.y + ball.dy > canvas.height - ball.radius) {
            // La balle est tombée
            lives--;
            updateLives();

            if (lives === 0) {
                gameOver();
            } else {
                resetBall();
            }
        }
    }
}

// Mouvement de la raquette
function movePaddle() {
    if (rightPressed && paddle.x < canvas.width - paddle.width) {
        paddle.x += paddle.speed;
    } else if (leftPressed && paddle.x > 0) {
        paddle.x -= paddle.speed;
    }
}

// Réinitialisation de la balle
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height - 30;
    ball.dx = 3;
    ball.dy = -3;
}

// Victoire
function victory() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    const message = document.getElementById('message');
    message.textContent = 'Victoire! Score: ' + score;
    message.className = 'message victory';
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('restartBtn').style.display = 'inline-block';
}

// Game Over
function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    const message = document.getElementById('message');
    message.textContent = 'Game Over! Score: ' + score;
    message.className = 'message defeat';
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('restartBtn').style.display = 'inline-block';
}

// Boucle principale du jeu
function draw() {
    // Effacer le canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dessiner les éléments
    drawBricks();
    drawBall();
    drawPaddle();

    // Détection de collision
    collisionDetection();

    // Mouvements
    moveBall();
    movePaddle();

    // Continuer l'animation
    if (gameRunning) {
        animationId = requestAnimationFrame(draw);
    }
}

// Gestion des événements clavier
document.addEventListener('keydown', (e) => {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        rightPressed = true;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        leftPressed = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        rightPressed = false;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        leftPressed = false;
    }
});

// Gestion de la souris
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const relativeX = e.clientX - rect.left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddle.x = relativeX - paddle.width / 2;
        // Empêcher la raquette de sortir du canvas
        if (paddle.x < 0) paddle.x = 0;
        if (paddle.x + paddle.width > canvas.width) paddle.x = canvas.width - paddle.width;
    }
});

// Démarrer le jeu
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('message').textContent = '';
        draw();
    }
}

// Recommencer le jeu
function restartGame() {
    score = 0;
    lives = 3;
    updateScore();
    updateLives();
    initBricks();
    resetBall();
    document.getElementById('restartBtn').style.display = 'none';
    document.getElementById('message').textContent = '';
    startGame();
}

// Événements des boutons
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', restartGame);

// Initialisation
initBricks();
drawBricks();
drawBall();
drawPaddle();
updateScore();
updateLives();
