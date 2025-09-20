class WhackAMoleGame {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameRunning = false;
        this.moleSpeed = 1000; // 地鼠出现速度（毫秒）
        this.gameTimer = null;
        this.moleTimer = null;
        
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.startBtn = document.getElementById('startBtn');
        this.moles = document.querySelectorAll('.mole');
        this.holes = document.querySelectorAll('.hole');
        
        this.init();
    }
    
    init() {
        this.startBtn.addEventListener('click', () => this.startGame());
        
        // 为每个地鼠添加点击事件
        this.moles.forEach(mole => {
            mole.addEventListener('click', (e) => this.whackMole(e));
        });
    }
    
    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.score = 0;
        this.timeLeft = 30;
        this.startBtn.textContent = '游戏进行中...';
        this.startBtn.disabled = true;
        
        this.updateDisplay();
        this.startTimer();
        this.startMoleSpawning();
    }
    
    startTimer() {
        this.gameTimer = setInterval(() => {
            this.timeLeft--;
            this.timeElement.textContent = this.timeLeft;
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }
    
    startMoleSpawning() {
        this.spawnMole();
        this.moleTimer = setInterval(() => {
            if (this.gameRunning) {
                this.spawnMole();
            }
        }, this.moleSpeed);
    }
    
    spawnMole() {
        // 随机选择一个地鼠洞
        const randomHole = Math.floor(Math.random() * this.holes.length);
        const mole = this.holes[randomHole].querySelector('.mole');
        
        // 如果地鼠已经在显示，选择另一个
        if (mole.classList.contains('show')) {
            const availableHoles = Array.from(this.holes).filter(hole => 
                !hole.querySelector('.mole').classList.contains('show')
            );
            if (availableHoles.length > 0) {
                const newRandomHole = Math.floor(Math.random() * availableHoles.length);
                const newMole = availableHoles[newRandomHole].querySelector('.mole');
                this.showMole(newMole);
            }
        } else {
            this.showMole(mole);
        }
    }
    
    showMole(mole) {
        mole.classList.add('show');
        
        // 随机显示时间（1-3秒）
        const showTime = Math.random() * 2000 + 1000;
        
        setTimeout(() => {
            if (mole.classList.contains('show')) {
                mole.classList.remove('show');
            }
        }, showTime);
    }
    
    whackMole(event) {
        if (!this.gameRunning) return;
        
        const mole = event.target;
        
        // 检查是否击中了显示的地鼠
        if (mole.classList.contains('show') && !mole.classList.contains('hit')) {
            mole.classList.add('hit');
            mole.classList.remove('show');
            
            // 增加分数
            this.score += 10;
            this.updateDisplay();
            
            // 播放击中动画后移除hit类
            setTimeout(() => {
                mole.classList.remove('hit');
            }, 300);
            
            // 随着分数增加，提高游戏难度
            if (this.score > 0 && this.score % 50 === 0) {
                this.increaseDifficulty();
            }
        }
    }
    
    increaseDifficulty() {
        // 减少地鼠出现间隔
        this.moleSpeed = Math.max(500, this.moleSpeed - 100);
        
        // 重新设置地鼠生成器
        clearInterval(this.moleTimer);
        this.startMoleSpawning();
        
        // 显示难度提升提示
        this.showDifficultyNotification();
    }
    
    showDifficultyNotification() {
        const notification = document.createElement('div');
        notification.textContent = '难度提升！';
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #ff6b6b;
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            font-size: 1.2em;
            font-weight: bold;
            z-index: 1000;
            animation: fadeInOut 1s ease-in-out;
        `;
        
        // 添加CSS动画
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes fadeInOut {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                    50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 1000);
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.timeElement.textContent = this.timeLeft;
    }
    
    endGame() {
        this.gameRunning = false;
        clearInterval(this.gameTimer);
        clearInterval(this.moleTimer);
        
        // 隐藏所有地鼠
        this.moles.forEach(mole => {
            mole.classList.remove('show');
            mole.classList.remove('hit');
        });
        
        // 重置按钮
        this.startBtn.textContent = '开始游戏';
        this.startBtn.disabled = false;
        
        // 显示游戏结果
        this.showGameResult();
    }
    
    showGameResult() {
        let resultMessage = '';
        let resultClass = '';
        
        if (this.score >= 200) {
            resultMessage = '太棒了！你是打地鼠大师！';
            resultClass = 'excellent';
        } else if (this.score >= 100) {
            resultMessage = '做得很好！继续努力！';
            resultClass = 'good';
        } else if (this.score >= 50) {
            resultMessage = '不错的成绩！';
            resultClass = 'average';
        } else {
            resultMessage = '加油！多练习会更好！';
            resultClass = 'poor';
        }
        
        const resultDiv = document.createElement('div');
        resultDiv.className = `game-result ${resultClass}`;
        resultDiv.innerHTML = `
            <h2>游戏结束！</h2>
            <p>你的最终分数：${this.score}</p>
            <p>${resultMessage}</p>
            <button onclick="this.parentElement.remove()">关闭</button>
        `;
        
        // 添加结果样式
        if (!document.querySelector('#result-styles')) {
            const style = document.createElement('style');
            style.id = 'result-styles';
            style.textContent = `
                .game-result {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background: white;
                    padding: 30px;
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                    z-index: 1000;
                    text-align: center;
                    min-width: 300px;
                }
                
                .game-result h2 {
                    margin-bottom: 15px;
                    color: #333;
                }
                
                .game-result p {
                    margin: 10px 0;
                    font-size: 1.1em;
                }
                
                .game-result button {
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 15px;
                    font-size: 1em;
                }
                
                .game-result button:hover {
                    background: #5a6fd8;
                }
                
                .game-result.excellent h2 {
                    color: #27ae60;
                }
                
                .game-result.good h2 {
                    color: #f39c12;
                }
                
                .game-result.average h2 {
                    color: #3498db;
                }
                
                .game-result.poor h2 {
                    color: #e74c3c;
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(resultDiv);
    }
}

// 游戏初始化
document.addEventListener('DOMContentLoaded', () => {
    new WhackAMoleGame();
});