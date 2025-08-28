const boardEl = document.querySelector('.board');
const statusEl = document.querySelector('.status');
const modeEl = document.getElementById('mode');
const restartBtn = document.getElementById('restart');

let board = Array(9).fill(null);
let xIsNext = true;
let winningLine = null;
let mode = 'pvp';

const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function calculateWinner(b) {
  for (let [a,b1,c] of LINES) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
      return {winner: b[a], line:[a,b1,c]};
    }
  }
  return null;
}

function isBoardFull(b) {
  return b.every(Boolean);
}

function renderBoard() {
  boardEl.innerHTML = '';
  board.forEach((mark,i)=>{
    const square = document.createElement('div');
    square.className = 'square';
    if (winningLine && winningLine.includes(i)) square.classList.add('winning');
    square.textContent = mark ? mark : '';
    square.addEventListener('click', ()=>handleClick(i));
    boardEl.appendChild(square);
  });
}

function handleClick(i){
  if (board[i] || calculateWinner(board)) return;
  board[i] = xIsNext ? 'X':'O';
  xIsNext = !xIsNext;
  updateGame();
}

function updateGame(){
  const result = calculateWinner(board);
  if (result){
    statusEl.textContent = result.winner + ' wins!';
    winningLine = result.line;
  } else if (isBoardFull(board)){
    statusEl.textContent = 'Draw';
    winningLine = null;
  } else {
    winningLine = null;
    statusEl.textContent = (xIsNext? 'X':'O') + ' to move';
    if (mode !== 'pvp' && !xIsNext) setTimeout(makeComputerMove, 300);
  }
  renderBoard();
}

function makeComputerMove(){
  if (calculateWinner(board) || isBoardFull(board)) return;
  if (mode === 'easy'){
    const avail = board.map((v,i)=>v?null:i).filter(v=>v!==null);
    const choice = avail[Math.floor(Math.random()*avail.length)];
    board[choice] = 'O';
  } else if (mode === 'hard'){
    const move = bestMoveMinimax(board,'O');
    if (move!==null) board[move]='O';
  }
  xIsNext = true;
  updateGame();
}

function bestMoveMinimax(b,player){
  const opponent = player==='X'?'O':'X';
  function minimax(boardState, currentPlayer){
    const win = calculateWinner(boardState);
    if (win){
      if (win.winner===player) return {score:10};
      if (win.winner===opponent) return {score:-10};
    }
    if (isBoardFull(boardState)) return {score:0};
    const moves=[];
    for (let i=0;i<9;i++){
      if(!boardState[i]){
        const move={};
        move.index=i;
        boardState[i]=currentPlayer;
        const res = minimax(boardState,currentPlayer==='X'?'O':'X');
        move.score=res.score;
        boardState[i]=null;
        moves.push(move);
      }
    }
    let bestMove;
    if(currentPlayer===player){
      let bestScore=-Infinity;
      moves.forEach((m)=>{if(m.score>bestScore){bestScore=m.score;bestMove=m;}});
    } else {
      let bestScore=Infinity;
      moves.forEach((m)=>{if(m.score<bestScore){bestScore=m.score;bestMove=m;}});
    }
    return bestMove;
  }
  const copy=b.slice();
  const move=minimax(copy,player);
  return move?move.index:null;
}

function restart(){
  board=Array(9).fill(null);
  xIsNext=true;
  winningLine=null;
  statusEl.textContent='X goes first';
  renderBoard();
}

modeEl.addEventListener('change',()=>{
  mode=modeEl.value;
  restart();
});

restartBtn.addEventListener('click',restart);

renderBoard();
