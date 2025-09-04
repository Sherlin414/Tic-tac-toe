const board = document.getElementById("board");
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("reset");
const winLine = document.getElementById("win-line");
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let currentPlayer = "X";
let gameActive = true;
let gameState = ["", "", "", "", "", "", "", "", ""];
let lastWinCombo = null;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const winningCombinations = [
  [0,1,2], [3,4,5], [6,7,8],
  [0,3,6], [1,4,7], [2,5,8],
  [0,4,8], [2,4,6]
];

function handleClick(e) {
  const index = e.target.dataset.index;
  if (gameState[index] !== "" || !gameActive) return;

  gameState[index] = currentPlayer;
  e.target.textContent = currentPlayer;
  e.target.classList.add(currentPlayer);

  const combo = checkWinner();
  if (combo) {
    statusText.textContent = `🎉 Player ${currentPlayer} Wins!`;
    gameActive = false;
    drawWinLine(combo);
    launchFireworks();
    return;
  }

  if (!gameState.includes("")) {
    statusText.textContent = "😮 It's a Draw!";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s Turn`;
}

function checkWinner() {
  for (const combo of winningCombinations) {
    const [a, b, c] = combo;
    if (
      gameState[a] &&
      gameState[a] === gameState[b] &&
      gameState[a] === gameState[c]
    ) {
      combo.forEach(i => cells[i].classList.add("win"));
      lastWinCombo = combo;
      return combo;
    }
  }
  return null;
}

function drawWinLine(combo) {
  const start = cells[combo[0]];
  const end   = cells[combo[2]];

  const x1 = start.offsetLeft + start.offsetWidth / 2;
  const y1 = start.offsetTop  + start.offsetHeight / 2;
  const x2 = end.offsetLeft   + end.offsetWidth / 2;
  const y2 = end.offsetTop    + end.offsetHeight / 2;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  const angleDeg = Math.atan2(dy, dx) * 180 / Math.PI;

  const color = currentPlayer === "X" ? "#ff0040" : "#00eaff";
  winLine.style.setProperty("--line-color", color);
  winLine.style.background = color;
  winLine.style.boxShadow  = `0 0 18px ${color}, 0 0 36px ${color}`;

  winLine.style.left = `${x1}px`;
  winLine.style.top  = `${y1}px`;
  winLine.style.transform = `rotate(${angleDeg}deg)`;
  winLine.style.width = `${length}px`;
  winLine.classList.add("show");
}


let fireworks = [];
function launchFireworks() {
  for (let i = 0; i < 6; i++) {
    fireworks.push(new Firework(Math.random() * canvas.width, canvas.height));
  }
}

class Firework {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.color = `hsl(${Math.random()*360},100%,60%)`;
    this.radius = 2;
    this.velocityY = -(Math.random()*5 + 7);
    this.exploded = false;
    this.particles = [];
  }
  update() {
    if (!this.exploded) {
      this.y += this.velocityY;
      this.velocityY += 0.2;
      if (this.velocityY >= -2) this.explode();
    } else {
      this.particles.forEach(p => p.update());
    }
  }
  explode() {
    this.exploded = true;
    for (let i = 0; i < 40; i++) {
      this.particles.push(new Particle(this.x, this.y, this.color));
    }
  }
  draw() {
    if (!this.exploded) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
      ctx.fillStyle = this.color;
      ctx.fill();
    } else {
      this.particles.forEach(p => p.draw());
    }
  }
}

class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = 2;
    this.life = 100;
    this.velocityX = (Math.random()-0.5)*6;
    this.velocityY = (Math.random()-0.5)*6;
  }
  update() {
    this.x += this.velocityX;
    this.y += this.velocityY;
    this.life--;
  }
  draw() {
    if (this.life > 0) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }
}

function animate() {
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  fireworks.forEach((fw,i) => {
    fw.update();
    fw.draw();
    if (fw.exploded && fw.particles.every(p => p.life <= 0)) {
      fireworks.splice(i,1);
    }
  });
  requestAnimationFrame(animate);
}
animate();

function resetGame() {
  currentPlayer = "X";
  gameActive = true;
  gameState = ["", "", "", "", "", "", "", "", ""];
  lastWinCombo = null;
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("X","O","win");
  });
  statusText.textContent = "Player X's Turn";
  winLine.classList.remove("show");
  winLine.style.width = 0;
}

cells.forEach(cell => cell.addEventListener("click", handleClick));
resetBtn.addEventListener("click", resetGame);
