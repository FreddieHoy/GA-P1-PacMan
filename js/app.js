const width = 20
const pillTime = 6000
const ghostStepTime = 300
const chompTime = 650
const boxExit = 111
const ghostHome = 170
const ghostBox = new Set([148, 149, 150, 151, 168, 169, 170, 171])
const warps = { 141: 157, 158: 142 }
const directions = [-1, -width, 1, width]

const keyMoves = {
  ArrowLeft: { step: -1, sprite: 'pacmanLeft', button: '.left' },
  ArrowUp: { step: -width, sprite: 'pacmanUp', button: '.up' },
  ArrowRight: { step: 1, sprite: 'pacmanRight', button: '.right' },
  ArrowDown: { step: width, sprite: 'pacmanDown', button: '.down' }
}
const pacSprites = Object.values(keyMoves).map(move => move.sprite)

// 0 empty, 1 wall, 2 food, 3 PacMan, 5 pill, 6 warp, 4/7/8/9 ghosts
const layout = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  1, 2, 2, 2, 2, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 2, 2, 2, 1,
  1, 2, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 2, 1,
  1, 2, 1, 2, 2, 2, 2, 1, 2, 2, 2, 2, 1, 2, 2, 2, 2, 1, 2, 1,
  1, 2, 1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1, 2, 1,
  1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1,
  1, 1, 1, 2, 1, 2, 1, 1, 1, 0, 0, 1, 1, 1, 2, 1, 2, 1, 1, 1,
  1, 6, 6, 2, 1, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 1, 2, 6, 6, 1,
  1, 1, 1, 2, 1, 2, 1, 1, 8, 7, 4, 9, 1, 1, 2, 1, 2, 1, 1, 1,
  1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1,
  1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1,
  1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1,
  1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1,
  1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 2, 1, 1,
  1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1,
  1, 2, 1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1, 2, 1,
  1, 2, 1, 2, 5, 2, 2, 1, 2, 2, 2, 2, 1, 2, 2, 5, 2, 1, 2, 1,
  1, 2, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 2, 1,
  1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1,
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1
]
const tileClasses = { 1: 'wall', 2: 'food', 3: 'pacmanRight', 5: 'pill', 6: 'warp' }

const ghosts = [
  { code: 4, className: 'ghostOne' },
  { code: 7, className: 'ghostTwo' },
  { code: 8, className: 'ghostThree' },
  { code: 9, className: 'ghostFour' }
]
const ghostClasses = ['ghostFlee', 'ghostDead', ...ghosts.map(ghost => ghost.className)]

const deathSound = new Audio('sounds/pacman_death.wav')

const grid = document.querySelector('.grid')
const startButton = document.querySelector('.start')
const infoBox = document.querySelector('.infoBox')
const scoreDisplay = document.querySelector('.score')
const timerDisplay = document.querySelector('.timer')
const highScoreDisplay = document.querySelector('.highScore')

const squares = layout.map(() => {
  const square = document.createElement('div')
  grid.appendChild(square)
  return square
})

let playing = false
let pacIndex = 0
let score = 0
let time = 0
let foodLeft = 0
let highScore = 0
let highScoreTime = 0
let timers = []
let pillTimer = null

function setUpBoard() {
  layout.forEach((code, i) => {
    squares[i].className = 'gridSquare'
    if (tileClasses[code]) squares[i].classList.add(tileClasses[code])
  })
  pacIndex = layout.indexOf(3)
  foodLeft = layout.filter(code => code === 2).length
  ghosts.forEach(ghost => {
    ghost.index = layout.indexOf(ghost.code)
    ghost.lastDirection = 0
    ghost.mode = 'chase'
  })
  drawGhosts()
  score = 0
  time = 0
  scoreDisplay.textContent = score
  timerDisplay.textContent = time
}

function startGame() {
  if (playing) return
  setUpBoard()
  playing = true
  startButton.textContent = 'RUN!'
  infoBox.textContent = 'nice m8'
  timers = [
    setInterval(moveGhosts, ghostStepTime),
    setInterval(countUp, 1000),
    setInterval(chomp, chompTime)
  ]
}

function endGame(message) {
  playing = false
  timers.forEach(clearInterval)
  clearTimeout(pillTimer)
  squares[pacIndex].classList.remove(...pacSprites)
  startButton.textContent = 'Play Again?'
  infoBox.textContent = message
  if (score > highScore) {
    highScore = score
    highScoreTime = time
  }
  highScoreDisplay.textContent = `${highScore}ps in ${highScoreTime}s`
}

function countUp() {
  time++
  timerDisplay.textContent = time
}

function chomp() {
  new Audio('sounds/pacman_chomp.wav').play()
}

function addPoints(points) {
  score += points
  scoreDisplay.textContent = score
}

function flashButton(selector) {
  const button = document.querySelector(selector)
  button.classList.add('active')
  setTimeout(() => button.classList.remove('active'), 100)
}

function movePacMan(event) {
  const move = keyMoves[event.key]
  if (!playing || !move) return
  flashButton(move.button)

  let target = pacIndex + move.step
  if (squares[target].classList.contains('wall')) target = pacIndex
  target = warps[target] ?? target

  squares[pacIndex].classList.remove(...pacSprites)
  pacIndex = target
  const square = squares[pacIndex]
  square.classList.add(move.sprite)

  if (square.classList.contains('food')) {
    square.classList.remove('food')
    foodLeft--
    addPoints(10)
  }
  if (square.classList.contains('pill')) {
    square.classList.remove('pill')
    eatPill()
  }
  checkCollisions()
  if (playing && foodLeft === 0) endGame('YOU WIN!')
}

function eatPill() {
  eraseGhosts()
  ghosts.forEach(ghost => {
    ghost.mode = 'flee'
    stepGhost(ghost, -ghost.lastDirection)
  })
  drawGhosts()
  clearTimeout(pillTimer)
  pillTimer = setTimeout(endPill, pillTime)
}

function endPill() {
  eraseGhosts()
  ghosts.forEach(ghost => {
    ghost.mode = 'chase'
  })
  drawGhosts()
  checkCollisions()
}

function checkCollisions() {
  for (const ghost of ghosts) {
    if (!playing || ghost.index !== pacIndex) continue
    if (ghost.mode === 'chase') {
      deathSound.play()
      endGame('PacMan Died.')
    } else if (ghost.mode === 'flee') {
      eatGhost(ghost)
    }
  }
}

function eatGhost(ghost) {
  addPoints(200)
  infoBox.textContent = 'Ghost +200 Points'
  eraseGhosts()
  ghost.mode = 'dead'
  stepGhost(ghost, -ghost.lastDirection)
  drawGhosts()
}

function ghostClass(ghost) {
  if (ghost.mode === 'flee') return 'ghostFlee'
  if (ghost.mode === 'dead') return 'ghostDead'
  return ghost.className
}

function eraseGhosts() {
  ghosts.forEach(ghost => squares[ghost.index].classList.remove(...ghostClasses))
}

function drawGhosts() {
  ghosts.forEach(ghost => squares[ghost.index].classList.add(ghostClass(ghost)))
}

function stepGhost(ghost, direction) {
  ghost.index += direction
  ghost.lastDirection = direction
}

function moveGhosts() {
  eraseGhosts()
  ghosts.forEach(ghost => stepGhost(ghost, chooseDirection(ghost)))
  drawGhosts()
  checkCollisions()
}

function chooseDirection(ghost) {
  const open = directions.filter(direction => {
    const square = squares[ghost.index + direction]
    return !square.classList.contains('wall') && !square.classList.contains('warp')
  })
  const forward = open.filter(direction => direction !== -ghost.lastDirection)
  const positions = (forward.length ? forward : open).map(direction => ghost.index + direction)
  return chooseTarget(ghost, positions) - ghost.index
}

function nearest(positions, distance) {
  return positions.reduce((best, position) => (distance(position) < distance(best) ? position : best))
}

function chooseTarget(ghost, positions) {
  if (ghostBox.has(ghost.index)) return nearest(positions, position => Math.abs(position - boxExit))
  if (ghost.mode === 'flee') return nearest(positions, position => -Math.abs(position - pacIndex))
  if (ghost.mode === 'dead') return nearest(positions, position => Math.abs(position - ghostHome))

  // Index distance alone favours up/down moves and column distance alone favours
  // left/right; picking one at random each step chases PacMan along a direct route.
  const byIndex = nearest(positions, position => Math.abs(position - pacIndex))
  const byColumn = nearest(positions, position => Math.abs((position % width) - (pacIndex % width)))
  return Math.random() < 0.5 ? byIndex : byColumn
}

document.addEventListener('keydown', event => {
  if (event.key in keyMoves || event.key === ' ') event.preventDefault()
})
document.addEventListener('keyup', movePacMan)
startButton.addEventListener('click', startGame)

setUpBoard()
infoBox.textContent = 'Click ↑'
