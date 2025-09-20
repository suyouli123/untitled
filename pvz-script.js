// 植物类
class Plant {
    constructor(type, row, col, game) {
        // 植物类型
        this.type = type;
        // 植物所在行
        this.row = row;
        // 植物所在列
        this.col = col;
        // 游戏实例
        this.game = game;
        // 植物生命值
        this.health = this.getPlantHealth();
        // 上次动作时间
        this.lastAction = 0;
        // 植物DOM元素
        this.element = this.createElement();
        // 动作定时器
        this.actionInterval = null;
    }

    getPlantHealth() {
        const healthMap = {
            sunflower: 100,
            peashooter: 100,
            wallnut: 300
        };
        return healthMap[this.type] || 100;
    }

    getPlantSVG() {
        const svgMap = {
            sunflower: `
                <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="30" cy="30" r="8" fill="#8B4513"/>
                    <circle cx="30" cy="15" r="6" fill="#FFD700"/>
                    <circle cx="45" cy="30" r="6" fill="#FFD700"/>
                    <circle cx="30" cy="45" r="6" fill="#FFD700"/>
                    <circle cx="15" cy="30" r="6" fill="#FFD700"/>
                    <circle cx="40" cy="20" r="5" fill="#FFA500"/>
                    <circle cx="40" cy="40" r="5" fill="#FFA500"/>
                    <circle cx="20" cy="40" r="5" fill="#FFA500"/>
                    <circle cx="20" cy="20" r="5" fill="#FFA500"/>
                    <circle cx="30" cy="30" r="3" fill="#654321"/>
                </svg>
            `,
            peashooter: `
                <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="30" cy="35" rx="15" ry="20" fill="#228B22"/>
                    <circle cx="25" cy="25" r="3" fill="#000"/>
                    <circle cx="35" cy="25" r="3" fill="#000"/>
                    <rect x="42" y="30" width="15" height="8" fill="#32CD32"/>
                    <circle cx="50" cy="34" r="4" fill="#90EE90"/>
                </svg>
            `,
            wallnut: `
                <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="30" cy="30" rx="20" ry="25" fill="#8B4513"/>
                    <ellipse cx="30" cy="30" rx="18" ry="23" fill="#A0522D"/>
                    <line x1="20" y1="20" x2="25" y2="25" stroke="#654321" stroke-width="2"/>
                    <line x1="40" y1="20" x2="35" y2="25" stroke="#654321" stroke-width="2"/>
                    <line x1="20" y1="40" x2="25" y2="35" stroke="#654321" stroke-width="2"/>
                    <line x1="40" y1="40" x2="35" y2="35" stroke="#654321" stroke-width="2"/>
                </svg>
            `
        };
        return svgMap[this.type] || svgMap.peashooter;
    }

    createElement() {
        const plant = document.createElement('div');
        plant.className = `plant ${this.type}`;
        plant.innerHTML = this.getPlantSVG();
        plant.style.left = `${this.col * 85 + 10}px`;
        plant.style.top = `${this.row * 85 + 10}px`;
        this.game.gameLawn.appendChild(plant);
        
        // 添加idle动画类
        setTimeout(() => {
            plant.classList.add('idle');
        }, 500);
        
        return plant;
    }

    startAction() {
        if (this.type === 'sunflower') {
            this.actionInterval = setInterval(() => {
                this.produceSun();
            }, 10000); // 每10秒产生阳光
        } else if (this.type === 'peashooter') {
            this.actionInterval = setInterval(() => {
                this.shoot();
            }, 2000); // 每2秒射击一次
        }
    }

    /**
     * 产生阳光
     * 由向日葵植物调用，在当前位置生成一个可收集的阳光元素
     * 阳光会在10秒后自动消失，或被玩家点击收集
     */
    produceSun() {
        // 创建阳光DOM元素
        const sun = document.createElement('div');
        sun.className = 'sun';
        
        // 设置阳光的SVG图标
        sun.innerHTML = this.getSunSVG();
        
        // 计算阳光位置：基于植物所在行列的偏移位置
        sun.style.left = `${this.col * 85 + 25}px`;
        sun.style.top = `${this.row * 85 + 25}px`;
        
        // 添加点击事件监听器，点击时调用收集阳光方法
        sun.addEventListener('click', () => this.collectSun(sun));
        
        // 将阳光元素添加到游戏草坪中
        this.game.gameLawn.appendChild(sun);

        // 设置10秒后自动消失的定时器
        setTimeout(() => {
            // 检查阳光元素是否还存在（可能已被收集）
            if (sun.parentNode) {
                sun.parentNode.removeChild(sun);
            }
        }, 10000);
    }

    /**
     * 获取阳光的SVG图标
     * 返回一个50x50像素的SVG图形，包含多层圆形和放射状光线
     * 使用渐变的金黄色调营造阳光效果
     * @returns {string} 阳光SVG的HTML字符串
     */
    getSunSVG() {
        return `
            <svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
                <!-- 外层金黄色圆圈 -->
                <circle cx="25" cy="25" r="12" fill="#FFD700"/>
                <!-- 中层橙色圆圈 -->
                <circle cx="25" cy="25" r="10" fill="#FFA500"/>
                <!-- 内层深橙色圆圈 -->
                <circle cx="25" cy="25" r="8" fill="#FF8C00"/>
                <!-- 太阳光线 - 8个方向的放射线 -->
                <line x1="25" y1="5" x2="25" y2="10" stroke="#FFD700" stroke-width="2"/>
                <line x1="25" y1="40" x2="25" y2="45" stroke="#FFD700" stroke-width="2"/>
                <line x1="5" y1="25" x2="10" y2="25" stroke="#FFD700" stroke-width="2"/>
                <line x1="40" y1="25" x2="45" y2="25" stroke="#FFD700" stroke-width="2"/>
                <line x1="11" y1="11" x2="15" y2="15" stroke="#FFD700" stroke-width="2"/>
                <line x1="35" y1="35" x2="39" y2="39" stroke="#FFD700" stroke-width="2"/>
                <line x1="39" y1="11" x2="35" y2="15" stroke="#FFD700" stroke-width="2"/>
                <line x1="15" y1="35" x2="11" y2="39" stroke="#FFD700" stroke-width="2"/>
            </svg>
        `;
    }

    shoot() {
        // 检查当前行是否有僵尸
        const zombiesInRow = this.game.zombies.filter(zombie => zombie.row === this.row);
        if (zombiesInRow.length > 0) {
            const projectile = new Projectile(this.row, this.col, this.game);
            this.game.projectiles.push(projectile);
        }
    }

    collectSun(sunElement) {
        this.game.sunCount += 25;
        this.game.updateSunDisplay();
        
        // 添加收集动画效果
        const collectEffect = document.createElement('div');
        collectEffect.className = 'sun-collect';
        collectEffect.innerHTML = sunElement.innerHTML;
        collectEffect.style.left = sunElement.style.left;
        collectEffect.style.top = sunElement.style.top;
        this.game.gameLawn.appendChild(collectEffect);
        
        // 移除原阳光
        sunElement.parentNode.removeChild(sunElement);
        
        // 移除收集效果
        setTimeout(() => {
            if (collectEffect.parentNode) {
                collectEffect.parentNode.removeChild(collectEffect);
            }
        }, 800);
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.destroy();
        }
    }

    destroy() {
        if (this.actionInterval) {
            clearInterval(this.actionInterval);
        }
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        const index = this.game.plants.indexOf(this);
        if (index > -1) {
            this.game.plants.splice(index, 1);
        }
    }
}

// 僵尸类
class Zombie {
    constructor(row, game) {
        this.row = row;
        this.game = game;
        this.health = 100;
        this.damage = 10;
        this.speed = 0.5; // 每帧移动的像素
        this.x = 800; // 从右侧开始
        this.element = this.createElement();
        this.targetPlant = null;
    }

    createElement() {
        const zombie = document.createElement('div');
        zombie.className = 'zombie';
        zombie.innerHTML = this.getZombieSVG();
        zombie.style.left = `${this.x}px`;
        zombie.style.top = `${this.row * 85 + 15}px`;
        this.game.gameLawn.appendChild(zombie);
        return zombie;
    }

    getZombieSVG() {
        return `
            <svg viewBox="0 0 50 70" xmlns="http://www.w3.org/2000/svg">
                <!-- 身体 -->
                <rect x="15" y="30" width="20" height="35" fill="#4a4a4a" rx="3"/>
                <!-- 头部 -->
                <rect x="10" y="15" width="30" height="25" fill="#6b6b6b" rx="5"/>
                <!-- 眼睛 -->
                <circle cx="18" cy="22" r="2" fill="#ff0000"/>
                <circle cx="32" cy="22" r="2" fill="#ff0000"/>
                <!-- 嘴巴 -->
                <rect x="20" y="28" width="10" height="3" fill="#000"/>
                <!-- 手臂 -->
                <rect x="8" y="35" width="8" height="20" fill="#6b6b6b" rx="2"/>
                <rect x="34" y="35" width="8" height="20" fill="#6b6b6b" rx="2"/>
                <!-- 腿 -->
                <rect x="17" y="60" width="6" height="10" fill="#4a4a4a"/>
                <rect x="27" y="60" width="6" height="10" fill="#4a4a4a"/>
                <!-- 衣服破损效果 -->
                <rect x="20" y="40" width="3" height="8" fill="#2a2a2a"/>
                <rect x="27" y="45" width="3" height="5" fill="#2a2a2a"/>
            </svg>
        `;
    }

    move() {
        // 检查前方是否有植物
        const plantInPath = this.game.plants.find(plant => 
            plant.row === this.row && 
            Math.abs(plant.col * 85 - this.x) < 50
        );

        if (plantInPath) {
            this.targetPlant = plantInPath;
            this.attack();
        } else {
            this.targetPlant = null;
            this.x -= this.speed;
            this.element.style.left = `${this.x}px`;

            // 检查是否到达左边界
            if (this.x < -50) {
                this.game.gameOver();
            }
        }
    }

    attack() {
        if (this.targetPlant && this.targetPlant.health > 0) {
            this.targetPlant.takeDamage(this.damage);
        }
    }

    takeDamage(damage) {
        this.health -= damage;
        
        // 添加受伤动画效果
        if (this.element) {
            this.element.classList.add('damaged');
            setTimeout(() => {
                if (this.element) {
                    this.element.classList.remove('damaged');
                }
            }, 300);
        }
        
        if (this.health <= 0) {
            this.createExplosion();
            this.destroy();
        }
    }

    createExplosion() {
        const explosion = document.createElement('div');
        explosion.className = 'explosion';
        explosion.innerHTML = `
            <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                <circle cx="30" cy="30" r="25" fill="#ff6b6b" opacity="0.8"/>
                <circle cx="30" cy="30" r="20" fill="#ffa500" opacity="0.6"/>
                <circle cx="30" cy="30" r="15" fill="#ffff00" opacity="0.4"/>
            </svg>
        `;
        explosion.style.left = `${this.x + 25}px`;
        explosion.style.top = `${this.row * 85 + 40}px`;
        this.game.gameLawn.appendChild(explosion);
        
        setTimeout(() => {
            if (explosion.parentNode) {
                explosion.parentNode.removeChild(explosion);
            }
        }, 500);
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        const index = this.game.zombies.indexOf(this);
        if (index > -1) {
            this.game.zombies.splice(index, 1);
        }
    }
}

// 投射物类
class Projectile {
    constructor(row, col, game) {
        this.row = row;
        this.game = game;
        this.x = col * 85 + 50;
        this.damage = 20;
        this.speed = 3;
        this.element = this.createElement();
    }

    createElement() {
        const projectile = document.createElement('div');
        projectile.className = 'projectile';
        projectile.innerHTML = this.getProjectileSVG();
        projectile.style.left = `${this.x}px`;
        projectile.style.top = `${this.row * 85 + 35}px`;
        this.game.gameLawn.appendChild(projectile);
        return projectile;
    }

    getProjectileSVG() {
        return `
            <svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <circle cx="10" cy="10" r="8" fill="#90EE90"/>
                <circle cx="10" cy="10" r="6" fill="#32CD32"/>
                <circle cx="10" cy="10" r="3" fill="#228B22"/>
                <circle cx="12" cy="8" r="2" fill="#ADFF2F" opacity="0.8"/>
            </svg>
        `;
    }

    move() {
        this.x += this.speed;
        this.element.style.left = `${this.x}px`;

        // 检查是否击中僵尸
        const hitZombie = this.game.zombies.find(zombie => 
            zombie.row === this.row && 
            Math.abs(zombie.x - this.x) < 30
        );

        if (hitZombie) {
            this.createHitEffect();
            hitZombie.takeDamage(this.damage);
            this.destroy();
            return;
        }

        // 检查是否超出边界
        if (this.x > 850) {
            this.destroy();
        }
    }

    createHitEffect() {
        const hitEffect = document.createElement('div');
        hitEffect.className = 'explosion';
        hitEffect.innerHTML = `
            <svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
                <circle cx="15" cy="15" r="12" fill="#90EE90" opacity="0.8"/>
                <circle cx="15" cy="15" r="8" fill="#32CD32" opacity="0.6"/>
                <circle cx="15" cy="15" r="4" fill="#228B22" opacity="0.4"/>
            </svg>
        `;
        hitEffect.style.left = `${this.x}px`;
        hitEffect.style.top = `${this.row * 85 + 35}px`;
        this.game.gameLawn.appendChild(hitEffect);
        
        setTimeout(() => {
            if (hitEffect.parentNode) {
                hitEffect.parentNode.removeChild(hitEffect);
            }
        }, 300);
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        const index = this.game.projectiles.indexOf(this);
        if (index > -1) {
            this.game.projectiles.splice(index, 1);
        }
    }
}

// 主游戏类
class PlantsVsZombiesGame {
    constructor() {
        this.sunCount = 50;
        this.waveCount = 1;
        this.gameRunning = false;
        this.selectedPlant = null;
        this.plants = [];
        this.zombies = [];
        this.projectiles = [];
        this.gameTimer = null;
        this.zombieSpawnTimer = null;
        this.sunGenerationTimer = null;
        this.gameLoop = null;

        this.sunCountElement = document.getElementById('sunCount');
        this.waveCountElement = document.getElementById('waveCount');
        this.startBtn = document.getElementById('startBtn');
        this.gameLawn = document.querySelector('.game-lawn');
        this.plantCards = document.querySelectorAll('.plant-card');
        this.lawnCells = document.querySelectorAll('.lawn-cell');

        this.init();
    }

    init() {
        console.log('初始化游戏事件监听器...');
        this.startBtn.addEventListener('click', () => {
            console.log('开始游戏按钮被点击');
            this.startGame();
        });
        
        // 植物卡片点击事件
        this.plantCards.forEach(card => {
            card.addEventListener('click', () => {
                console.log('植物卡片被点击:', card.dataset.plant);
                this.selectPlant(card);
            });
        });

        // 草坪格子点击事件
        this.lawnCells.forEach(cell => {
            cell.addEventListener('click', () => {
                console.log('草坪格子被点击:', cell.dataset.row, cell.dataset.col);
                this.plantSeed(cell);
            });
        });

        // 初始化植物卡片状态
        this.updatePlantCards();
        console.log('游戏事件监听器初始化完成');
        
        // 添加键盘事件监听器
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                console.log('空格键被按下，启动游戏');
                this.startGame();
            }
        });
        
        console.log('键盘事件监听器已添加，按空格键启动游戏');
    }

    startGame() {
        if (this.gameRunning) return;

        this.gameRunning = true;
        this.sunCount = 50;
        this.waveCount = 1;
        this.plants = [];
        this.zombies = [];
        this.projectiles = [];
        
        this.startBtn.textContent = '游戏进行中...';
        this.startBtn.disabled = true;
        
        this.updateDisplay();
        this.startGameLoop();
        this.startZombieSpawning();
        this.startSunGeneration();
    }

    startGameLoop() {
        this.gameLoop = setInterval(() => {
            this.update();
        }, 1000 / 60); // 60 FPS
    }

    update() {
        if (!this.gameRunning) return;

        // 更新僵尸
        this.zombies.forEach(zombie => zombie.move());

        // 更新投射物
        this.projectiles.forEach(projectile => projectile.move());

        // 检查波次完成
        if (this.zombies.length === 0 && this.waveCount < 10) {
            this.nextWave();
        }

        // 检查胜利条件
        if (this.waveCount >= 10 && this.zombies.length === 0) {
            this.victory();
        }
    }

    startZombieSpawning() {
        this.spawnZombie();
        this.zombieSpawnTimer = setInterval(() => {
            if (this.gameRunning) {
                this.spawnZombie();
            }
        }, 8000); // 每8秒生成一个僵尸
    }

    spawnZombie() {
        const row = Math.floor(Math.random() * 5);
        const zombie = new Zombie(row, this);
        this.zombies.push(zombie);
    }

    startSunGeneration() {
        this.sunGenerationTimer = setInterval(() => {
            if (this.gameRunning) {
                this.generateRandomSun();
            }
        }, 15000); // 每15秒生成随机阳光
    }

    generateRandomSun() {
        const sun = document.createElement('div');
        sun.className = 'sun';
        sun.innerHTML = this.getSunSVG();
        sun.style.left = `${Math.random() * 700 + 50}px`;
        sun.style.top = '50px';
        sun.addEventListener('click', () => this.collectRandomSun(sun));
        this.gameLawn.appendChild(sun);

        // 10秒后自动消失
        setTimeout(() => {
            if (sun.parentNode) {
                sun.parentNode.removeChild(sun);
            }
        }, 10000);
    }

    /**
     * 获取阳光的SVG图标
     * 返回一个50x50像素的SVG图形，包含多层圆形和放射状光线
     * 使用渐变的金黄色调营造阳光效果
     * @returns {string} 阳光SVG的HTML字符串
     */
    getSunSVG() {
        return `
            <svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
                <!-- 外层金黄色圆圈 -->
                <circle cx="25" cy="25" r="12" fill="#FFD700"/>
                <!-- 中层橙色圆圈 -->
                <circle cx="25" cy="25" r="10" fill="#FFA500"/>
                <!-- 内层深橙色圆圈 -->
                <circle cx="25" cy="25" r="8" fill="#FF8C00"/>
                <!-- 太阳光线 - 8个方向的放射线 -->
                <line x1="25" y1="5" x2="25" y2="10" stroke="#FFD700" stroke-width="2"/>
                <line x1="25" y1="40" x2="25" y2="45" stroke="#FFD700" stroke-width="2"/>
                <line x1="5" y1="25" x2="10" y2="25" stroke="#FFD700" stroke-width="2"/>
                <line x1="40" y1="25" x2="45" y2="25" stroke="#FFD700" stroke-width="2"/>
                <line x1="11" y1="11" x2="15" y2="15" stroke="#FFD700" stroke-width="2"/>
                <line x1="35" y1="35" x2="39" y2="39" stroke="#FFD700" stroke-width="2"/>
                <line x1="39" y1="11" x2="35" y2="15" stroke="#FFD700" stroke-width="2"/>
                <line x1="15" y1="35" x2="11" y2="39" stroke="#FFD700" stroke-width="2"/>
            </svg>
        `;
    }

    collectRandomSun(sunElement) {
        this.sunCount += 25;
        this.updateSunDisplay();
        
        // 添加收集动画效果
        const collectEffect = document.createElement('div');
        collectEffect.className = 'sun-collect';
        collectEffect.innerHTML = sunElement.innerHTML;
        collectEffect.style.left = sunElement.style.left;
        collectEffect.style.top = sunElement.style.top;
        this.gameLawn.appendChild(collectEffect);
        
        // 移除原阳光
        sunElement.parentNode.removeChild(sunElement);
        
        // 移除收集效果
        setTimeout(() => {
            if (collectEffect.parentNode) {
                collectEffect.parentNode.removeChild(collectEffect);
            }
        }, 800);
    }

    selectPlant(card) {
        if (!this.gameRunning) return;

        const cost = parseInt(card.dataset.cost);
        if (this.sunCount < cost) return;

        // 移除之前的选中状态
        this.plantCards.forEach(c => c.classList.remove('selected'));
        
        // 添加选中状态
        card.classList.add('selected');
        this.selectedPlant = {
            type: card.dataset.plant,
            cost: cost
        };

        // 高亮可种植的格子
        this.highlightPlantableCells();
    }

    highlightPlantableCells() {
        this.lawnCells.forEach(cell => {
            if (!cell.querySelector('.plant')) {
                cell.classList.add('plantable');
            } else {
                cell.classList.add('occupied');
            }
        });
    }

    removeHighlights() {
        this.lawnCells.forEach(cell => {
            cell.classList.remove('plantable', 'occupied');
        });
    }

    plantSeed(cell) {
        if (!this.gameRunning || !this.selectedPlant) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);

        // 检查格子是否已被占用
        const existingPlant = this.plants.find(plant => 
            plant.row === row && plant.col === col
        );
        if (existingPlant) return;

        // 检查阳光是否足够
        if (this.sunCount < this.selectedPlant.cost) return;

        // 扣除阳光
        this.sunCount -= this.selectedPlant.cost;
        this.updateSunDisplay();

        // 创建植物
        const plant = new Plant(this.selectedPlant.type, row, col, this);
        this.plants.push(plant);
        plant.startAction();

        // 重置选择状态
        this.selectedPlant = null;
        this.plantCards.forEach(card => card.classList.remove('selected'));
        this.removeHighlights();
        this.updatePlantCards();
    }

    updatePlantCards() {
        this.plantCards.forEach(card => {
            const cost = parseInt(card.dataset.cost);
            if (this.sunCount < cost) {
                card.classList.add('insufficient');
            } else {
                card.classList.remove('insufficient');
            }
        });
    }

    updateSunDisplay() {
        this.sunCountElement.textContent = this.sunCount;
        this.updatePlantCards();
    }

    updateDisplay() {
        this.sunCountElement.textContent = this.sunCount;
        this.waveCountElement.textContent = this.waveCount;
        this.updatePlantCards();
    }

    nextWave() {
        this.waveCount++;
        this.updateDisplay();
        
        // 显示波次提示
        this.showWaveNotification();
    }

    showWaveNotification() {
        const notification = document.createElement('div');
        notification.textContent = `第 ${this.waveCount} 波僵尸来袭！`;
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #dc3545;
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 1.5em;
            font-weight: bold;
            z-index: 1000;
            animation: fadeInOut 2s ease-in-out;
        `;

        document.body.appendChild(notification);
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 2000);
    }

    gameOver() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        clearInterval(this.zombieSpawnTimer);
        clearInterval(this.sunGenerationTimer);

        this.startBtn.textContent = '开始游戏';
        this.startBtn.disabled = false;

        this.showGameResult('defeat', '游戏结束！僵尸吃掉了你的脑子！');
    }

    victory() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        clearInterval(this.zombieSpawnTimer);
        clearInterval(this.sunGenerationTimer);

        this.startBtn.textContent = '开始游戏';
        this.startBtn.disabled = false;

        this.showGameResult('victory', '恭喜你！成功保卫了家园！');
    }

    showGameResult(type, message) {
        const resultDiv = document.createElement('div');
        resultDiv.className = `game-result ${type}`;
        resultDiv.innerHTML = `
            <h2>${message}</h2>
            <p>存活波次：${this.waveCount}</p>
            <p>剩余阳光：${this.sunCount}</p>
            <button onclick="this.parentElement.remove(); document.querySelector('.game-lawn').innerHTML = '';">关闭</button>
        `;
        
        document.body.appendChild(resultDiv);
    }
}

// 游戏初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('植物大战僵尸游戏初始化...');
    window.gameInstance = new PlantsVsZombiesGame();
    console.log('游戏创建完成');
});

// 添加一些调试函数
window.debugGame = {
    addSun: () => {
        if (window.gameInstance) {
            window.gameInstance.sunCount += 100;
            window.gameInstance.updateSunDisplay();
        }
    },
    spawnZombie: () => {
        if (window.gameInstance && window.gameInstance.gameRunning) {
            const row = Math.floor(Math.random() * 5);
            const zombie = new Zombie(row, window.gameInstance);
            window.gameInstance.zombies.push(zombie);
        }
    }
};