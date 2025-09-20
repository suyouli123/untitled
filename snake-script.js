class UltimateSnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.levelElement = document.getElementById('level');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.gameStatus = document.getElementById('gameStatus');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.finalScoreElement = document.getElementById('finalScore');
        
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        this.snake = [{x: 10, y: 10}];
        this.food = {};
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.level = 1;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        this.baseSpeed = 150;
        this.currentSpeed = this.baseSpeed;
        
        // 粒子系统
        this.particles = [];
        this.backgroundParticles = [];
        
        // 音效系统
        this.soundEnabled = true;
        this.musicEnabled = true;
        this.audioContext = null;
        
        // 特效
        this.screenShake = 0;
        this.rainbowMode = false;
        this.rainbowOffset = 0;
        
        this.initializeGame();
        this.setupEventListeners();
        this.initializeAudio();
        this.createBackgroundParticles();
        this.updateDisplay();
        this.startBackgroundAnimation();
    }
    
    initializeGame() {
        this.snake = [{x: 10, y: 10}];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.level = 1;
        this.currentSpeed = this.baseSpeed;
        this.rainbowMode = false;
        this.generateFood();
        this.updateDisplay();
        this.updateGameStatus('准备开始', 'fa-play-circle');
        this.gameOverlay.style.display = 'flex';
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning || this.gamePaused) return;
            
            const keyMap = {
                'ArrowUp': {dx: 0, dy: -1},
                'ArrowDown': {dx: 0, dy: 1},
                'ArrowLeft': {dx: -1, dy: 0},
                'ArrowRight': {dx: 1, dy: 0},
                'w': {dx: 0, dy: -1},
                's': {dx: 0, dy: 1},
                'a': {dx: -1, dy: 0},
                'd': {dx: 1, dy: 0}
            };
            
            const action = keyMap[e.key];
            if (action) {
                // 防止蛇反向移动
                if (action.dx !== 0 && this.dx !== -action.dx) {
                    this.dx = action.dx;
                    this.dy = action.dy;
                    this.playSound('move');
                }
                else if (action.dy !== 0 && this.dy !== -action.dy) {
                    this.dx = action.dx;
                    this.dy = action.dy;
                    this.playSound('move');
                }
            }
        });
        
        // 按钮事件
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());
        
        // 移动端控制
        document.getElementById('upBtn').addEventListener('click', () => this.changeDirection(0, -1));
        document.getElementById('downBtn').addEventListener('click', () => this.changeDirection(0, 1));
        document.getElementById('leftBtn').addEventListener('click', () => this.changeDirection(-1, 0));
        document.getElementById('rightBtn').addEventListener('click', () => this.changeDirection(1, 0));
        
        // 音效控制
        document.getElementById('musicBtn').addEventListener('click', () => this.toggleMusic());
        document.getElementById('soundBtn').addEventListener('click', () => this.toggleSound());
        
        // 标签页切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });
        
        // 触摸滑动控制
        this.setupTouchControls();
    }
    
    setupTouchControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        
        this.canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            if (!this.gameRunning || this.gamePaused) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // 水平滑动
                if (deltaX > 50 && this.dx !== -1) {
                    this.changeDirection(1, 0);
                } else if (deltaX < -50 && this.dx !== 1) {
                    this.changeDirection(-1, 0);
                }
            } else {
                // 垂直滑动
                if (deltaY > 50 && this.dy !== -1) {
                    this.changeDirection(0, 1);
                } else if (deltaY < -50 && this.dy !== 1) {
                    this.changeDirection(0, -1);
                }
            }
        });
    }
    
    initializeAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('音频上下文初始化失败');
        }
    }
    
    createBackgroundParticles() {
        for (let i = 0; i < 50; i++) {
            this.backgroundParticles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.1
            });
        }
    }
    
    changeDirection(dx, dy) {
        if (!this.gameRunning || this.gamePaused) return;
        
        if (this.dy !== -dy && this.dx !== -dx) {
            this.dx = dx;
            this.dy = dy;
            this.playSound('move');
        }
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            this.gameOverlay.style.display = 'none';
            this.updateGameStatus('游戏进行中', 'fa-play');
            
            this.gameLoop = setInterval(() => {
                this.update();
                this.draw();
            }, this.currentSpeed);
            
            this.updateButtonStates();
            this.playSound('start');
            this.playBackgroundMusic();
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            clearInterval(this.gameLoop);
            this.updateGameStatus('游戏暂停', 'fa-pause');
            document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-play"></i><span>继续</span>';
            this.playSound('pause');
        } else {
            this.gameLoop = setInterval(() => {
                this.update();
                this.draw();
            }, this.currentSpeed);
            this.updateGameStatus('游戏进行中', 'fa-play');
            document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-pause"></i><span>暂停</span>';
            this.playSound('resume');
        }
    }
    
    resetGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        clearInterval(this.gameLoop);
        
        this.updateButtonStates();
        this.particles = [];
        this.screenShake = 0;
        this.rainbowMode = false;
        this.stopBackgroundMusic();
        
        document.getElementById('pauseBtn').innerHTML = '<i class="fas fa-pause"></i><span>暂停</span>';
        this.initializeGame();
        this.draw();
    }
    
    restartGame() {
        this.closeModal();
        this.resetGame();
        setTimeout(() => this.startGame(), 100);
    }
    
    closeModal() {
        this.gameOverModal.classList.remove('show');
    }
    
    updateButtonStates() {
        document.getElementById('startBtn').disabled = this.gameRunning;
        document.getElementById('pauseBtn').disabled = !this.gameRunning;
    }
    
    update() {
        if (!this.gameRunning || this.gamePaused) return;
        
        // 如果蛇还没有开始移动，不进行游戏逻辑更新
        if (this.dx === 0 && this.dy === 0) {
            return;
        }
        
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查碰撞墙壁
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver('撞墙了！');
            return;
        }
        
        // 检查碰撞自己
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver('撞到自己了！');
                return;
            }
        }
        
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.eatFood();
        } else {
            this.snake.pop();
        }
        
        // 更新粒子
        this.updateParticles();
        
        // 更新背景粒子
        this.updateBackgroundParticles();
        
        // 更新彩虹模式
        if (this.rainbowMode) {
            this.rainbowOffset += 0.1;
        }
        
        // 减少屏幕震动
        if (this.screenShake > 0) {
            this.screenShake -= 0.5;
        }
    }
    
    eatFood() {
        this.score += 10;
        this.createFoodParticles();
        this.playSound('eat');
        this.screenShake = 10;
        
        // 检查升级
        const newLevel = Math.floor(this.score / 50) + 1;
        if (newLevel > this.level) {
            this.levelUp();
        }
        
        this.updateDisplay();
        this.generateFood();
        
        // 特殊效果
        if (this.score % 100 === 0) {
            this.activateRainbowMode();
        }
    }
    
    levelUp() {
        this.level++;
        this.currentSpeed = Math.max(50, this.baseSpeed - (this.level - 1) * 10);
        
        // 重新设置游戏循环速度
        if (this.gameRunning && !this.gamePaused) {
            clearInterval(this.gameLoop);
            this.gameLoop = setInterval(() => {
                this.update();
                this.draw();
            }, this.currentSpeed);
        }
        
        this.playSound('levelup');
        this.createLevelUpParticles();
    }
    
    activateRainbowMode() {
        this.rainbowMode = true;
        setTimeout(() => {
            this.rainbowMode = false;
        }, 5000);
        this.playSound('powerup');
    }
    
    createFoodParticles() {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.food.x * this.gridSize + this.gridSize / 2,
                y: this.food.y * this.gridSize + this.gridSize / 2,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 1,
                decay: 0.02,
                size: Math.random() * 4 + 2,
                color: `hsl(${Math.random() * 360}, 100%, 50%)`
            });
        }
    }
    
    createLevelUpParticles() {
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1,
                decay: 0.01,
                size: Math.random() * 6 + 3,
                color: `hsl(${Math.random() * 60 + 40}, 100%, 50%)`
            });
        }
    }
    
    createExplosionParticles(x, y) {
        for (let i = 0; i < 30; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                life: 1,
                decay: 0.015,
                size: Math.random() * 5 + 2,
                color: `hsl(${Math.random() * 60}, 100%, 50%)`
            });
        }
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vx *= 0.98;
            particle.vy *= 0.98;
            particle.life -= particle.decay;
            return particle.life > 0;
        });
    }
    
    updateBackgroundParticles() {
        this.backgroundParticles.forEach(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
        });
    }
    
    generateFood() {
        do {
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y));
    }
    
    draw() {
        // 应用屏幕震动
        if (this.screenShake > 0) {
            this.ctx.save();
            this.ctx.translate(
                (Math.random() - 0.5) * this.screenShake,
                (Math.random() - 0.5) * this.screenShake
            );
        }
        
        // 清空画布
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景粒子
        this.drawBackgroundParticles();
        
        // 绘制网格
        this.drawGrid();
        
        // 绘制食物
        this.drawFood();
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制粒子
        this.drawParticles();
        
        if (this.screenShake > 0) {
            this.ctx.restore();
        }
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawBackgroundParticles() {
        this.backgroundParticles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    drawSnake() {
        this.snake.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            
            if (index === 0) {
                // 蛇头
                this.drawSnakeHead(x, y);
            } else {
                // 蛇身
                this.drawSnakeSegment(x, y, index);
            }
        });
    }
    
    drawSnakeHead(x, y) {
        const gradient = this.ctx.createRadialGradient(
            x + this.gridSize / 2, y + this.gridSize / 2, 0,
            x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize / 2
        );
        
        if (this.rainbowMode) {
            const hue = (this.rainbowOffset * 50) % 360;
            gradient.addColorStop(0, `hsl(${hue}, 100%, 60%)`);
            gradient.addColorStop(1, `hsl(${hue + 60}, 100%, 40%)`);
        } else {
            gradient.addColorStop(0, '#00d4ff');
            gradient.addColorStop(1, '#667eea');
        }
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
        
        // 发光效果
        this.ctx.shadowColor = this.rainbowMode ? `hsl(${(this.rainbowOffset * 50) % 360}, 100%, 50%)` : '#00d4ff';
        this.ctx.shadowBlur = 10;
        this.ctx.fillRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
        this.ctx.shadowBlur = 0;
        
        // 绘制眼睛
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(x + 5, y + 5, 3, 3);
        this.ctx.fillRect(x + 12, y + 5, 3, 3);
        
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(x + 6, y + 6, 1, 1);
        this.ctx.fillRect(x + 13, y + 6, 1, 1);
    }
    
    drawSnakeSegment(x, y, index) {
        const opacity = Math.max(0.3, 1 - (index * 0.05));
        const gradient = this.ctx.createRadialGradient(
            x + this.gridSize / 2, y + this.gridSize / 2, 0,
            x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize / 2
        );
        
        if (this.rainbowMode) {
            const hue = (this.rainbowOffset * 50 + index * 30) % 360;
            gradient.addColorStop(0, `hsla(${hue}, 100%, 60%, ${opacity})`);
            gradient.addColorStop(1, `hsla(${hue + 60}, 100%, 40%, ${opacity})`);
        } else {
            gradient.addColorStop(0, `rgba(118, 75, 162, ${opacity})`);
            gradient.addColorStop(1, `rgba(102, 126, 234, ${opacity})`);
        }
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
    }
    
    drawFood() {
        const x = this.food.x * this.gridSize;
        const y = this.food.y * this.gridSize;
        
        // 食物发光效果
        const glowSize = Math.sin(Date.now() * 0.005) * 3 + 8;
        const gradient = this.ctx.createRadialGradient(
            x + this.gridSize / 2, y + this.gridSize / 2, 0,
            x + this.gridSize / 2, y + this.gridSize / 2, glowSize
        );
        
        gradient.addColorStop(0, 'rgba(255, 107, 157, 0.8)');
        gradient.addColorStop(0.5, 'rgba(255, 107, 157, 0.4)');
        gradient.addColorStop(1, 'rgba(255, 107, 157, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x - glowSize + this.gridSize / 2, y - glowSize + this.gridSize / 2, glowSize * 2, glowSize * 2);
        
        // 食物主体
        this.ctx.fillStyle = '#ff6b9d';
        this.ctx.beginPath();
        this.ctx.arc(x + this.gridSize / 2, y + this.gridSize / 2, this.gridSize / 2 - 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 食物高光
        this.ctx.fillStyle = '#ff9a9e';
        this.ctx.beginPath();
        this.ctx.arc(x + this.gridSize / 2 - 2, y + this.gridSize / 2 - 2, 3, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = 10;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
        this.levelElement.textContent = this.level;
    }
    
    updateGameStatus(text, icon) {
        this.gameStatus.innerHTML = `<i class="fas ${icon}"></i><span>${text}</span>`;
    }
    
    gameOver(reason) {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        
        this.createExplosionParticles(
            this.snake[0].x * this.gridSize + this.gridSize / 2,
            this.snake[0].y * this.gridSize + this.gridSize / 2
        );
        
        this.playSound('gameover');
        this.stopBackgroundMusic();
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.updateDisplay();
        }
        
        this.finalScoreElement.textContent = this.score;
        this.gameOverModal.classList.add('show');
        
        this.updateButtonStates();
    }
    
    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        const btn = document.getElementById('musicBtn');
        
        if (this.musicEnabled) {
            btn.classList.add('active');
            if (this.gameRunning && !this.gamePaused) {
                this.playBackgroundMusic();
            }
        } else {
            btn.classList.remove('active');
            this.stopBackgroundMusic();
        }
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const btn = document.getElementById('soundBtn');
        
        if (this.soundEnabled) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    }
    
    playSound(type) {
        if (!this.soundEnabled || !this.audioContext) return;
        
        const frequencies = {
            'move': 200,
            'eat': 400,
            'gameover': 150,
            'start': 300,
            'pause': 250,
            'resume': 350,
            'levelup': 500,
            'powerup': 600
        };
        
        const frequency = frequencies[type] || 300;
        const duration = type === 'gameover' ? 0.5 : 0.1;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    playBackgroundMusic() {
        if (!this.musicEnabled || !this.audioContext) return;
        
        // 这里可以添加背景音乐逻辑
        // 由于浏览器限制，需要用户交互后才能播放音频
    }
    
    stopBackgroundMusic() {
        // 停止背景音乐
    }
    
    startBackgroundAnimation() {
        const animate = () => {
            if (!this.gameRunning || this.gamePaused) {
                this.draw();
            }
            requestAnimationFrame(animate);
        };
        animate();
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new UltimateSnakeGame();
});