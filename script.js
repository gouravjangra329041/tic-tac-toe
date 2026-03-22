const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset-btn');
const toggleModeBtn = document.getElementById('toggle-mode-btn');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let vsAI = false;
const winCombos = [

  [0,1,2],[3,4,5],[6,7,8],

  [0,3,6],[1,4,7],[2,5,8],

  [0,4,8],[2,4,6]
];

function createBoard() {
  boardEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.classList.add('cell');
    cell.dataset.index = i;
    cell.addEventListener('click', handleCellClick);
    boardEl.appendChild(cell);
  }
}

function updateBoard() {
  for (let i = 0; i < 9; i++) {
    const cell = boardEl.children[i];
    cell.textContent = board[i];
    cell.classList.remove('win');
    if (board[i] === 'X') cell.style.color = '#7f5af0';
    else if (board[i] === 'O') cell.style.color = '#f25f4c';
    else cell.style.color = '#e0e0e0';
  }
}

function checkResult() {
  for (const [a, b, c] of winCombos) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (!board.includes('')) return { winner: null };
  return null;
}

function handleCellClick(e) {
  if (!gameActive) return;
  const index = e.currentTarget.dataset.index;
  if (board[index] !== '') return;
  board[index] = currentPlayer;
  updateBoard();
  const result = checkResult();
  if (result) {
    gameActive = false;
    if (result.winner) {
      result.line.forEach(i => boardEl.children[i].classList.add('win'));
      statusEl.textContent = `Player ${result.winner} wins! 🎉`;
    } 
    else {
      statusEl.textContent = "It's a draw! 🤝";
    }
    return;
  }
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  statusEl.textContent = `Player ${currentPlayer}'s turn`;
  if (vsAI && currentPlayer === 'O') {
    statusEl.textContent = "AI is thinking...";
    setTimeout(aiMove, 500);
  }
}

function aiMove() {
  const best = minimax(board.slice(), 'O');
  if (best.index !== undefined) {
    board[best.index] = 'O';
    updateBoard();
    const result = checkResult();
    if (result) {
      gameActive = false;
      if (result.winner) {
        result.line.forEach(i => boardEl.children[i].classList.add('win'));
        statusEl.textContent = `Player ${result.winner} wins! 🎉`;
      } else {
        statusEl.textContent = "It's a draw! 🤝";
      }
    } 
    else {
      currentPlayer = 'X';
      statusEl.textContent = `Player ${currentPlayer}'s turn`;
    }
  }
}

function minimax(newBoard, player) {
  const empty = newBoard.map((v, i) => v === '' ? i : null).filter(v => v !== null);
  const winner = checkMiniWinner(newBoard);
  if (winner === 'X') return { score: -10 };
  if (winner === 'O') return { score: 10 };
  if (empty.length === 0) return { score: 0 };
  const moves = [];
  for (let i of empty) {
    const move = {};
    move.index = i;
    newBoard[i] = player;
    const result = minimax(newBoard, player === 'O' ? 'X' : 'O');
    move.score = result.score;
    newBoard[i] = '';
    moves.push(move);
  }

  let bestMove;
  if (player === 'O') {
    let max = -Infinity;
    for (let i in moves) {
      if (moves[i].score > max) {
        max = moves[i].score;
        bestMove = i;
      }
    }
  } 
  else {
    let min = Infinity;
    for (let i in moves) {
      if (moves[i].score < min) {
        min = moves[i].score;
        bestMove = i;
      }
    }
  }
  return moves[bestMove];
}

function checkMiniWinner(b) {
  for (const [a, b1, c] of winCombos) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  if (!b.includes('')) return 'draw';
  return null;
}

function resetGame() {
  board = ['', '', '', '', '', '', '', '', ''];
  currentPlayer = 'X';
  gameActive = true;
  statusEl.textContent = `Player ${currentPlayer}'s turn`;
  createBoard();
  updateBoard();
}

function toggleMode() {
  vsAI = !vsAI;
  toggleModeBtn.textContent = vsAI ? 'Single Player' : 'Two Players';
  resetGame();
}

resetBtn.addEventListener('click', resetGame);
toggleModeBtn.addEventListener('click', toggleMode);
createBoard();
updateBoard();