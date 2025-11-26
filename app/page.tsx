'use client'

import { useEffect, useRef, useState } from 'react'

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu')
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = 800
    canvas.height = 600

    // Game objects
    const player = {
      x: canvas.width / 2 - 25,
      y: canvas.height - 80,
      width: 50,
      height: 50,
      speed: 5,
      dx: 0
    }

    const bullets: Array<{ x: number; y: number; width: number; height: number; speed: number }> = []
    const enemies: Array<{ x: number; y: number; width: number; height: number; speed: number }> = []
    const particles: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }> = []

    let animationId: number
    let spawnTimer = 0
    let currentScore = 0
    let keys: { [key: string]: boolean } = {}

    // Input handling
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key] = true
      if (e.key === ' ' && gameState === 'playing') {
        e.preventDefault()
        shootBullet()
      }
      if (e.key === 'Enter' && gameState !== 'playing') {
        startGame()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    // Game functions
    const shootBullet = () => {
      bullets.push({
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 15,
        speed: 7
      })
    }

    const spawnEnemy = () => {
      const size = 40
      enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        speed: 2 + Math.random() * 2
      })
    }

    const createExplosion = (x: number, y: number, color: string) => {
      for (let i = 0; i < 15; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          life: 30,
          color
        })
      }
    }

    const checkCollision = (rect1: any, rect2: any) => {
      return rect1.x < rect2.x + rect2.width &&
             rect1.x + rect1.width > rect2.x &&
             rect1.y < rect2.y + rect2.height &&
             rect1.y + rect1.height > rect2.y
    }

    const updatePlayer = () => {
      if (keys['ArrowLeft'] || keys['a']) player.dx = -player.speed
      else if (keys['ArrowRight'] || keys['d']) player.dx = player.speed
      else player.dx = 0

      player.x += player.dx

      if (player.x < 0) player.x = 0
      if (player.x + player.width > canvas.width) player.x = canvas.width - player.width
    }

    const updateBullets = () => {
      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed
        if (bullets[i].y < -bullets[i].height) {
          bullets.splice(i, 1)
        }
      }
    }

    const updateEnemies = () => {
      for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].y += enemies[i].speed

        // Check collision with player
        if (checkCollision(player, enemies[i])) {
          createExplosion(enemies[i].x + enemies[i].width / 2, enemies[i].y + enemies[i].height / 2, '#ff4444')
          endGame()
          return
        }

        // Check collision with bullets
        for (let j = bullets.length - 1; j >= 0; j--) {
          if (checkCollision(bullets[j], enemies[i])) {
            createExplosion(enemies[i].x + enemies[i].width / 2, enemies[i].y + enemies[i].height / 2, '#44ff44')
            enemies.splice(i, 1)
            bullets.splice(j, 1)
            currentScore += 10
            setScore(currentScore)
            break
          }
        }

        if (enemies[i] && enemies[i].y > canvas.height) {
          enemies.splice(i, 1)
        }
      }
    }

    const updateParticles = () => {
      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].x += particles[i].vx
        particles[i].y += particles[i].vy
        particles[i].life--
        if (particles[i].life <= 0) {
          particles.splice(i, 1)
        }
      }
    }

    const drawPlayer = () => {
      ctx.fillStyle = '#00ffff'
      ctx.beginPath()
      ctx.moveTo(player.x + player.width / 2, player.y)
      ctx.lineTo(player.x, player.y + player.height)
      ctx.lineTo(player.x + player.width, player.y + player.height)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.fillRect(player.x + player.width / 2 - 3, player.y + 15, 6, 10)
    }

    const drawBullets = () => {
      ctx.fillStyle = '#ffff00'
      bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height)
        ctx.shadowBlur = 10
        ctx.shadowColor = '#ffff00'
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height)
        ctx.shadowBlur = 0
      })
    }

    const drawEnemies = () => {
      enemies.forEach(enemy => {
        ctx.fillStyle = '#ff0000'
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 3, enemy.y + enemy.height / 3, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(enemy.x + 2 * enemy.width / 3, enemy.y + enemy.height / 3, 5, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    const drawParticles = () => {
      particles.forEach(particle => {
        ctx.fillStyle = particle.color
        ctx.globalAlpha = particle.life / 30
        ctx.fillRect(particle.x, particle.y, 3, 3)
        ctx.globalAlpha = 1
      })
    }

    const drawStars = () => {
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 50; i++) {
        const x = (i * 123.456) % canvas.width
        const y = ((i * 789.012 + Date.now() * 0.01) % canvas.height)
        ctx.fillRect(x, y, 1, 1)
      }
    }

    const drawUI = () => {
      ctx.fillStyle = '#ffffff'
      ctx.font = '24px Arial'
      ctx.fillText(`Score: ${currentScore}`, 20, 40)
      ctx.fillText(`High Score: ${highScore}`, 20, 70)
    }

    const gameLoop = () => {
      if (gameState !== 'playing') return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      drawStars()
      updatePlayer()
      updateBullets()
      updateEnemies()
      updateParticles()

      drawPlayer()
      drawBullets()
      drawEnemies()
      drawParticles()
      drawUI()

      spawnTimer++
      if (spawnTimer > 60) {
        spawnEnemy()
        spawnTimer = 0
      }

      animationId = requestAnimationFrame(gameLoop)
    }

    const startGame = () => {
      player.x = canvas.width / 2 - 25
      player.y = canvas.height - 80
      bullets.length = 0
      enemies.length = 0
      particles.length = 0
      currentScore = 0
      spawnTimer = 0
      setScore(0)
      setGameState('playing')
      gameLoop()
    }

    const endGame = () => {
      setGameState('gameover')
      if (currentScore > highScore) {
        setHighScore(currentScore)
      }
      cancelAnimationFrame(animationId)
    }

    const drawMenu = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawStars()

      ctx.fillStyle = '#00ffff'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('SPACE DEFENDER', canvas.width / 2, canvas.height / 2 - 50)

      ctx.fillStyle = '#ffffff'
      ctx.font = '24px Arial'
      ctx.fillText('Press ENTER to Start', canvas.width / 2, canvas.height / 2 + 20)
      ctx.fillText('Arrow Keys or A/D to Move', canvas.width / 2, canvas.height / 2 + 60)
      ctx.fillText('SPACE to Shoot', canvas.width / 2, canvas.height / 2 + 100)

      if (highScore > 0) {
        ctx.fillStyle = '#ffff00'
        ctx.fillText(`High Score: ${highScore}`, canvas.width / 2, canvas.height / 2 + 150)
      }
    }

    const drawGameOver = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawStars()

      ctx.fillStyle = '#ff4444'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 50)

      ctx.fillStyle = '#ffffff'
      ctx.font = '32px Arial'
      ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 10)

      ctx.font = '24px Arial'
      ctx.fillText('Press ENTER to Play Again', canvas.width / 2, canvas.height / 2 + 70)
    }

    if (gameState === 'menu') {
      drawMenu()
    } else if (gameState === 'gameover') {
      drawGameOver()
    } else {
      gameLoop()
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      cancelAnimationFrame(animationId)
    }
  }, [gameState, score, highScore])

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, #000000, #1a1a2e)',
    }}>
      <canvas
        ref={canvasRef}
        style={{
          border: '2px solid #00ffff',
          boxShadow: '0 0 20px rgba(0, 255, 255, 0.5)',
        }}
      />
    </div>
  )
}
