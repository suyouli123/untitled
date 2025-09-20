// 斗地主游戏JavaScript逻辑

// 游戏状态
const GameState = {
    WAITING: 'waiting',
    DEALING: 'dealing',
    CALLING_LANDLORD: 'calling_landlord',
    PLAYING: 'playing',
    GAME_OVER: 'game_over'
};

// 玩家位置
const PlayerPosition = {
    BOTTOM: 'bottom',
    TOP: 'top',
    LEFT: 'left',
    RIGHT: 'right'
};

// 牌型
const CardType = {
    SINGLE: 'single',
    PAIR: 'pair',
    THREE: 'three',
    THREE_WITH_ONE: 'three_with_one',
    THREE_WITH_TWO: 'three_with_two',
    STRAIGHT: 'straight',
    PAIR_STRAIGHT: 'pair_straight',
    THREE_STRAIGHT: 'three_straight',
    BOMB: 'bomb',
    ROCKET: 'rocket',
    INVALID: 'invalid'
};

// 游戏类
class DouDiZhuGame {
    constructor() {
        this.state = GameState.WAITING;
        this.players = {
            bottom: { cards: [], role: null, name: '玩家' },
            top: { cards: [], role: null, name: '电脑1' },
            left: { cards: [], role: null, name: '电脑2' },
            right: { cards: [], role: null, name: '电脑3' }
        };
        this.currentPlayer = PlayerPosition.BOTTOM;
        this.landlordCards = [];
        this.selectedCards = [];
        this.lastPlayedCards = [];
        this.lastPlayedBy = null;
        this.passCount = 0;

        this.debugEnabled = false;
        
        // 游戏统计
        this.gameStats = {
            landlordWins: 0,
            farmerWins: 0,
            totalGames: 0,
            currentGameTime: 0,
            gameTimer: null
        };
        
        // 记牌器
        this.playedCardsTracker = {
            allPlayedCards: [],
            remainingCards: {}
        };
        
        this.init();
    }
    
    // 初始化游戏
    init() {
        this.debugLog('游戏初始化开始...');
        this.bindEvents();
        this.bindDebugEvents();
        this.updateGameStatus('等待开始游戏');
        this.checkButtonStates();
        this.debugLog('游戏初始化完成');
    }

    // 绑定调试事件
    bindDebugEvents() {
        const debugToggle = document.getElementById('debug-toggle');
        const debugClear = document.getElementById('debug-clear');

        if (debugToggle) {
            debugToggle.addEventListener('click', () => {
                const debugPanel = document.getElementById('debug-panel');
                if (debugPanel.style.display === 'none') {
                    debugPanel.style.display = 'block';
                    this.debugEnabled = true;
                    this.debugLog('调试面板已启用');
                } else {
                    debugPanel.style.display = 'none';
                    this.debugEnabled = false;
                }
            });
        }

        if (debugClear) {
            debugClear.addEventListener('click', () => {
                document.getElementById('debug-content').innerHTML = '';
                this.debugLog('调试日志已清除');
            });
        }
    }

    // 调试日志
    debugLog(message) {
        const timestamp = new Date().toLocaleTimeString();
        const logMessage = `[${timestamp}] ${message}`;
        console.log(logMessage);

        if (this.debugEnabled) {
            const debugContent = document.getElementById('debug-content');
            if (debugContent) {
                const logDiv = document.createElement('div');
                logDiv.className = 'debug-log';
                logDiv.textContent = logMessage;
                debugContent.appendChild(logDiv);
                debugContent.scrollTop = debugContent.scrollHeight;
            }
        }
    }

    // 检查按钮状态
    checkButtonStates() {
        const playBtn = document.getElementById('play-cards');
        const passBtn = document.getElementById('pass-turn');
        const callBtn = document.getElementById('call-landlord');
        const passLandlordBtn = document.getElementById('pass-landlord');

        this.debugLog('按钮状态检查:');
        this.debugLog('出牌按钮:', playBtn ? (playBtn.disabled ? '禁用' : '启用') : '未找到');
        this.debugLog('不出按钮:', passBtn ? (passBtn.disabled ? '禁用' : '启用') : '未找到');
        this.debugLog('叫地主按钮:', callBtn ? (callBtn.disabled ? '禁用' : '启用') : '未找到');
        this.debugLog('不叫按钮:', passLandlordBtn ? (passLandlordBtn.disabled ? '禁用' : '启用') : '未找到');
    }
    
    // 绑定事件
    bindEvents() {
        this.debugLog('开始绑定事件...');

        const startBtn = document.getElementById('start-game');
        const callBtn = document.getElementById('call-landlord');
        const passBtn = document.getElementById('pass-landlord');
        const playBtn = document.getElementById('play-cards');
        const passTurnBtn = document.getElementById('pass-turn');

        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.debugLog('开始游戏按钮被点击！');
                this.startGame();
            });
            this.debugLog('开始游戏按钮事件绑定成功');
        } else {
            this.debugLog('错误：开始游戏按钮未找到');
        }
        
        if (callBtn) {
            callBtn.addEventListener('click', () => this.callLandlord(true));
            this.debugLog('叫地主按钮事件绑定成功');
        }
        
        if (passBtn) {
            passBtn.addEventListener('click', () => this.callLandlord(false));
            this.debugLog('不叫按钮事件绑定成功');
        }
        
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.debugLog('出牌按钮被点击！');
                this.debugLog('按钮状态:', playBtn.disabled ? '禁用' : '启用');
                this.debugLog('游戏状态:', this.state, '当前玩家:', this.currentPlayer);
                this.debugLog('选中的牌:', this.selectedCards);
                this.playCards();
            });
            this.debugLog('出牌按钮事件绑定成功');
        } else {
            this.debugLog('错误：出牌按钮未找到');
        }
        
        if (passTurnBtn) {
            passTurnBtn.addEventListener('click', () => this.passTurn());
            this.debugLog('不出按钮事件绑定成功');
        }
        
        this.debugLog('所有事件绑定完成');
    }
    
    // 开始游戏
    startGame() {
        this.debugLog('开始游戏...');
        this.state = GameState.DEALING;
        this.updateGameStatus('发牌中...');
        
        // 重置游戏状态
        this.players.bottom.cards = [];
        this.players.right.cards = [];
        this.players.top.cards = [];
        this.players.left.cards = [];
        this.players.bottom.role = null;
        this.players.right.role = null;
        this.players.top.role = null;
        this.players.left.role = null;
        this.selectedCards = [];
        this.lastPlayedCards = [];
        this.lastPlayedBy = null;
        this.passCount = 0;
        
        // 重置记牌器
        this.resetPlayedCardsTracker();
        
        // 开始游戏计时
        this.startGameTimer();
        
        // 创建一副牌
        const deck = this.createDeck();
        
        // 洗牌
        this.shuffleDeck(deck);
        
        // 发牌
        setTimeout(() => {
            this.debugLog('开始发牌...');
            this.dealCards(deck);
            this.debugLog('发牌完成，进入叫地主阶段');
            this.state = GameState.CALLING_LANDLORD;
            this.updateGameStatus('叫地主阶段');
            this.showLandlordCards();
            this.enableLandlordControls();
            this.debugLog('玩家手牌数量:', this.players.bottom.cards.length);
        }, 1000);
    }
    
    // 创建一副牌
    createDeck() {
        const deck = [];
        const suits = ['♠', '♥', '♣', '♦'];
        const values = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
        
        // 普通牌
        for (let suit of suits) {
            for (let value of values) {
                deck.push({
                    suit: suit,
                    value: value,
                    weight: this.getCardWeight(value),
                    display: value + suit,
                    color: (suit === '♥' || suit === '♦') ? 'red' : 'black'
                });
            }
        }
        
        // 大小王
        deck.push({
            suit: '',
            value: 'joker',
            weight: 16,
            display: '小王',
            color: 'black'
        });
        
        deck.push({
            suit: '',
            value: 'JOKER',
            weight: 17,
            display: '大王',
            color: 'red'
        });
        
        return deck;
    }
    
    // 获取牌的权重
    getCardWeight(value) {
        const weights = {
            '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
            'J': 11, 'Q': 12, 'K': 13, 'A': 14, '2': 15
        };
        return weights[value] || 0;
    }
    
    // 洗牌
    shuffleDeck(deck) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    }
    
    // 发牌
    dealCards(deck) {
        // 留3张地主牌
        this.landlordCards = deck.slice(0, 3);
        
        // 剩余51张牌分给3个玩家
        const playerCards = [
            deck.slice(3, 18),  // 玩家
            deck.slice(18, 33), // 电脑1
            deck.slice(33, 48)  // 电脑2
        ];

        // 电脑3（右）不参与游戏，只是显示
        const rightPlayerCards = deck.slice(48, 51);

        // 分配牌给玩家
        this.players.bottom.cards = playerCards[0];
        this.players.top.cards = playerCards[1];
        this.players.left.cards = playerCards[2];
        this.players.right.cards = rightPlayerCards;
        
        // 排序玩家的牌
        this.sortCards(this.players.bottom.cards);
        this.sortCards(this.players.right.cards);
        this.sortCards(this.players.top.cards);
        this.sortCards(this.players.left.cards);
        
        // 显示牌
        this.displayPlayerCards();
        this.updateCardCounts();
    }
    
    // 排序牌
    sortCards(cards) {
        cards.sort((a, b) => {
            // 先按权重排序
            if (a.weight !== b.weight) {
                return a.weight - b.weight;
            }
            // 权重相同，按花色排序（黑桃、红桃、梅花、方块）
            const suitOrder = { '♠': 0, '♥': 1, '♣': 2, '♦': 3 };
            return suitOrder[a.suit] - suitOrder[b.suit];
        });
    }
    
    // 显示玩家的牌
    displayPlayerCards() {
        this.debugLog('显示玩家牌...');
        // 显示底部玩家的牌（用户）
        this.displayCards('bottom-cards', this.players.bottom.cards, true);

        // 显示其他玩家的牌背面
        this.displayCards('top-cards', this.players.top.cards, false);
        this.displayCards('left-cards', this.players.left.cards, false);
        this.displayCards('right-cards', this.players.right.cards, false);
        this.debugLog('牌显示完成');
    }
    
    // 显示牌
    displayCards(containerId, cards, showFace) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        this.debugLog(`显示${containerId}的牌，数量: ${cards.length}, 显示正面: ${showFace}`);
        
        cards.forEach((card, index) => {
            const cardElement = this.createCardElement(card, showFace);
            // 为牌添加重叠效果
            if (containerId.includes('bottom')) {
                cardElement.style.marginLeft = index > 0 ? '-40px' : '0';
            } else {
                cardElement.style.marginLeft = index > 0 ? '-25px' : '0';
            }
            
            // 添加发牌动画
            if (this.state === GameState.DEALING) {
                cardElement.classList.add('dealing');
                cardElement.style.animationDelay = `${index * 0.1}s`;
            }
            
            if (showFace) {
                cardElement.addEventListener('click', () => this.selectCard(index));
            }
            container.appendChild(cardElement);
        });
        
        this.debugLog(`${containerId}牌显示完成`);
    }
    
    // 创建牌元素
    createCardElement(card, showFace) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        
        if (!showFace) {
            cardDiv.classList.add('card-back');
        } else {
            cardDiv.classList.add(card.color);
            cardDiv.innerHTML = `
                <div class="card-value">${card.value}</div>
                <div class="card-suit">${card.suit}</div>
            `;
        }
        
        return cardDiv;
    }
    
    // 选择牌
    selectCard(index) {
        this.debugLog('选择牌:', index, '游戏状态:', this.state, '当前玩家:', this.currentPlayer);
        if (this.state !== GameState.PLAYING || this.currentPlayer !== PlayerPosition.BOTTOM) {
            this.debugLog('不能选择牌：状态不正确');
            return;
        }

        const cardElement = document.querySelectorAll('#bottom-cards .card')[index];
        if (!cardElement) {
            this.debugLog('找不到牌元素');
            return;
        }

        if (this.selectedCards.includes(index)) {
            // 取消选择
            this.selectedCards = this.selectedCards.filter(i => i !== index);
            cardElement.classList.remove('selected');
            this.debugLog('取消选择牌:', index);
        } else {
            // 选择牌
            this.selectedCards.push(index);
            cardElement.classList.add('selected');
            this.debugLog('选择牌:', index);
        }

        // 检查当前选择的牌是否形成有效牌型
        this.checkSelectedCardsType();
        this.debugLog('当前选中的牌:', this.selectedCards);
    }

    // 检查选中的牌型
    checkSelectedCardsType() {
        if (this.selectedCards.length === 0) {
            this.updateGameStatus('请选择要出的牌');
            return;
        }

        const selectedCardObjects = this.selectedCards.map(index => this.players.bottom.cards[index]);
        const cardType = this.getCardType(selectedCardObjects);

        if (cardType === CardType.INVALID) {
            if (this.selectedCards.length === 1) {
                this.updateGameStatus('单张牌');
            } else if (this.selectedCards.length === 2) {
                this.updateGameStatus('请选择相同点数的牌作为对子');
            } else if (this.selectedCards.length === 3) {
                this.updateGameStatus('请选择3张相同点数的牌');
            } else {
                this.updateGameStatus('无效的牌型组合');
            }
        } else {
            // 显示有效牌型
            const typeNames = {
                [CardType.SINGLE]: '单张',
                [CardType.PAIR]: '对子',
                [CardType.THREE]: '三张',
                [CardType.THREE_WITH_ONE]: '三带一',
                [CardType.THREE_WITH_TWO]: '三带二',
                [CardType.STRAIGHT]: '顺子',
                [CardType.PAIR_STRAIGHT]: '连对',
                [CardType.THREE_STRAIGHT]: '飞机',
                [CardType.BOMB]: '炸弹',
                [CardType.ROCKET]: '火箭'
            };
            this.updateGameStatus(typeNames[cardType] || '有效牌型');
        }
    }
    
    // 显示地主牌
    showLandlordCards() {
        const container = document.getElementById('landlord-cards-container');
        container.innerHTML = '';
        
        this.landlordCards.forEach(card => {
            const cardElement = this.createCardElement(card, true);
            container.appendChild(cardElement);
        });
    }
    
    // 更新牌数显示
    updateCardCounts() {
        document.getElementById('bottom-cards-count').textContent = this.players.bottom.cards.length;
        document.getElementById('top-cards-count').textContent = this.players.top.cards.length;
        document.getElementById('left-cards-count').textContent = this.players.left.cards.length;
        document.getElementById('right-cards-count').textContent = this.players.right.cards.length;
    }
    
    // 启用叫地主控制
    enableLandlordControls() {
        document.getElementById('call-landlord').disabled = false;
        document.getElementById('pass-landlord').disabled = false;
        document.getElementById('play-cards').disabled = true;
        document.getElementById('pass-turn').disabled = true;
    }
    
    // 禁用叫地主控制
    disableLandlordControls() {
        document.getElementById('call-landlord').disabled = true;
        document.getElementById('pass-landlord').disabled = true;
    }
    
    // 叫地主
    callLandlord(call) {
        if (this.state !== GameState.CALLING_LANDLORD) {
            return;
        }
        
        this.disableLandlordControls();
        
        if (call) {
            // 玩家叫地主
            this.players.bottom.role = 'landlord';
            this.players.top.role = 'farmer';
            this.players.left.role = 'farmer';
            this.players.right.role = 'farmer';
            
            // 地主获得地主牌
            this.players.bottom.cards.push(...this.landlordCards);
            this.sortCards(this.players.bottom.cards);
            
            this.updateGameStatus('你是地主，请出牌');
            this.displayPlayerCards();
            this.updateCardCounts();
            this.updatePlayerRoles();
            
            this.state = GameState.PLAYING;
            this.currentPlayer = PlayerPosition.BOTTOM;
            this.enablePlayControls();
        } else {
            // 玩家不叫，智能选择电脑玩家叫地主
            this.selectSmartLandlord();
        }
    }
    
    // 设置地主
    setLandlord(position) {
        const player = this.players[position];
        player.role = 'landlord';
        
        // 设置其他玩家为农民
        Object.keys(this.players).forEach(pos => {
            if (pos !== position) {
                this.players[pos].role = 'farmer';
            }
        });
        
        // 地主获得地主牌
        player.cards.push(...this.landlordCards);
        this.sortCards(player.cards);
        
        this.updateGameStatus(`${player.name}是地主`);
        this.displayPlayerCards();
        this.updateCardCounts();
        this.updatePlayerRoles();
        
        this.state = GameState.PLAYING;
        this.currentPlayer = position;
        
        // 如果是电脑玩家，自动出牌
        if (position !== PlayerPosition.BOTTOM) {
            setTimeout(() => this.computerPlay(), 1000);
        } else {
            this.enablePlayControls();
        }
    }
    
    // 智能选择地主
    selectSmartLandlord() {
        const computerPlayers = [PlayerPosition.TOP, PlayerPosition.LEFT, PlayerPosition.RIGHT];
        const playerScores = [];
        
        // 评估每个电脑玩家的手牌强度
        computerPlayers.forEach(position => {
            const player = this.players[position];
            const score = this.evaluateHandStrength(player.cards);
            playerScores.push({ position, score });
        });
        
        // 按手牌强度排序
        playerScores.sort((a, b) => b.score - a.score);
        
        // 选择手牌最强的玩家作为地主
        const selectedPlayer = playerScores[0].position;
        this.debugLog(`智能选择地主：${this.players[selectedPlayer].name}（手牌强度：${playerScores[0].score}）`);
        
        this.setLandlord(selectedPlayer);
    }
    
    // 评估手牌强度
    evaluateHandStrength(cards) {
        let score = 0;
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 基础分数：大牌权重
        cards.forEach(card => {
            score += card.weight;
        });
        
        // 炸弹和火箭加分
        Object.keys(cardCount).forEach(value => {
            const count = cardCount[value];
            if (count === 4) {
                score += 50; // 炸弹
            } else if (count === 2 && (value === 'joker' || value === 'JOKER')) {
                score += 80; // 火箭
            }
        });
        
        // 三张加分
        Object.keys(cardCount).forEach(value => {
            if (cardCount[value] === 3) {
                score += 15;
            }
        });
        
        // 对子加分
        Object.keys(cardCount).forEach(value => {
            if (cardCount[value] === 2) {
                score += 5;
            }
        });
        
        // 地主牌加分（预估）
        this.landlordCards.forEach(card => {
            score += card.weight * 0.5;
        });
        
        return score;
    }
    
    // 更新玩家角色显示
    updatePlayerRoles() {
        Object.keys(this.players).forEach(position => {
            const roleElement = document.getElementById(`${position}-role`);
            if (roleElement) {
                roleElement.textContent = this.players[position].role === 'landlord' ? '地主' : '农民';
                roleElement.className = `player-role ${this.players[position].role}`;
            }
        });
    }
    
    // 启用出牌控制
    enablePlayControls() {
        const playBtn = document.getElementById('play-cards');
        const passBtn = document.getElementById('pass-turn');

        if (playBtn) {
            playBtn.disabled = false;
            console.log('出牌按钮已启用');
        } else {
            console.error('找不到出牌按钮');
        }

        if (passBtn) {
            passBtn.disabled = false;
            console.log('不出按钮已启用');
        } else {
            console.error('找不到不出按钮');
        }

        this.checkButtonStates();
    }
    
    // 禁用出牌控制
    disablePlayControls() {
        document.getElementById('play-cards').disabled = true;
        document.getElementById('pass-turn').disabled = true;
    }
    
    // 出牌
    playCards() {
        this.debugLog('出牌按钮被点击');
        this.debugLog('游戏状态:', this.state, '当前玩家:', this.currentPlayer);
        this.debugLog('选中的牌:', this.selectedCards);

        if (this.state !== GameState.PLAYING || this.currentPlayer !== PlayerPosition.BOTTOM) {
            this.debugLog('不能出牌：状态不正确');
            return;
        }

        if (this.selectedCards.length === 0) {
            this.updateGameStatus('请选择要出的牌');
            return;
        }
        
        // 获取选中的牌
        const cardsToPlay = this.selectedCards.map(index => this.players.bottom.cards[index]);

        // 验证牌型
        const cardType = this.getCardType(cardsToPlay);
        this.debugLog('牌型验证:', cardsToPlay.map(c => c.display), '牌型:', cardType);
        if (cardType === CardType.INVALID) {
            if (cardsToPlay.length === 1) {
                this.updateGameStatus('单张牌是有效的，请重新尝试');
            } else if (cardsToPlay.length === 2) {
                this.updateGameStatus('请选择相同点数的牌作为对子');
            } else if (cardsToPlay.length === 3) {
                this.updateGameStatus('请选择3张相同点数的牌');
            } else {
                this.updateGameStatus('无效的牌型');
            }
            return;
        }
        
        // 验证是否能出牌
        if (!this.canPlayCards(cardsToPlay, cardType)) {
            this.updateGameStatus('不能出这些牌');
            return;
        }
        
        // 出牌成功
        this.playCardsSuccess(cardsToPlay, PlayerPosition.BOTTOM);
    }
    
    // 出牌成功
    playCardsSuccess(cards, position) {
        // 从手牌中移除
        const player = this.players[position];
        cards.forEach(card => {
            const index = player.cards.findIndex(c => 
                c.value === card.value && c.suit === card.suit
            );
            if (index !== -1) {
                player.cards.splice(index, 1);
            }
        });
        
        // 显示出的牌
        this.displayPlayedCards(cards, position);
        
        // 更新游戏状态
        this.lastPlayedCards = cards;
        this.lastPlayedBy = position;
        this.passCount = 0;
        this.selectedCards = [];
        
        // 检查是否获胜
        if (player.cards.length === 0) {
            this.gameOver(position);
            return;
        }
        
        // 切换到下一个玩家
        this.nextPlayer();
    }
    
    // 显示出的牌
    displayPlayedCards(cards, position) {
        const containerId = `${position}-played-cards`;
        const container = document.getElementById(containerId);

        if (!container) {
            this.debugLog(`错误：找不到出牌容器 ${containerId}`);
            return;
        }

        container.innerHTML = '';

        cards.forEach(card => {
            const cardElement = this.createCardElement(card, true);
            container.appendChild(cardElement);
        });

        this.debugLog(`在 ${position}-played-cards 中显示了 ${cards.length} 张牌`);
    }
    
    // 不出
    passTurn() {
        if (this.state !== GameState.PLAYING || this.currentPlayer !== PlayerPosition.BOTTOM) {
            return;
        }
        
        if (this.lastPlayedBy === PlayerPosition.BOTTOM) {
            this.updateGameStatus('你必须出牌');
            return;
        }
        
        this.passCount++;
        this.updateGameStatus('你选择不出');
        
        // 清除选中的牌
        this.selectedCards = [];
        document.querySelectorAll('#bottom-cards .card').forEach(card => {
            card.classList.remove('selected');
        });
        
        this.nextPlayer();
    }
    
    // 下一个玩家
    nextPlayer() {
        const positions = [PlayerPosition.BOTTOM, PlayerPosition.TOP, PlayerPosition.LEFT, PlayerPosition.RIGHT];
        const currentIndex = positions.indexOf(this.currentPlayer);
        this.currentPlayer = positions[(currentIndex + 1) % 4];
        
        this.displayPlayerCards();
        this.updateCardCounts();
        
        // 如果是电脑玩家，自动出牌
        if (this.currentPlayer !== PlayerPosition.BOTTOM) {
            setTimeout(() => this.computerPlay(), 1000);
        } else {
            this.enablePlayControls();
        }
    }
    
    // 电脑出牌
    computerPlay() {
        const player = this.players[this.currentPlayer];
        
        // 如果已经连续3个人不出，或者上家是自己，必须出牌
        if (this.passCount >= 3 || this.lastPlayedBy === this.currentPlayer) {
            const cardsToPlay = this.findBestCardsToPlay(player.cards, null);
            if (cardsToPlay.length > 0) {
                this.playCardsSuccess(cardsToPlay, this.currentPlayer);
                return;
            }
        }
        
        // 如果上家出牌，判断是否要出牌
        if (this.lastPlayedCards.length > 0 && this.lastPlayedBy !== this.currentPlayer) {
            const lastCardType = this.getCardType(this.lastPlayedCards);
            
            // 如果上家出了炸弹或火箭，优先考虑不出
            if (lastCardType === CardType.BOMB || lastCardType === CardType.ROCKET) {
                // 检查自己是否有更大的炸弹或火箭
                const biggerBomb = this.findBiggerBomb(player.cards, this.lastPlayedCards);
                if (biggerBomb.length > 0) {
                    // 根据角色决定是否出炸弹
                    if (this.shouldPlayBomb(player)) {
                        this.playCardsSuccess(biggerBomb, this.currentPlayer);
                        return;
                    }
                }
                
                // 没有更大的炸弹或者决定不出，则不出
                this.passCount++;
                this.updateGameStatus(`${player.name}选择不出`);
                this.nextPlayer();
                return;
            }
            
            // 尝试找到能打过上家的牌
            const cardsToPlay = this.findBestCardsToPlay(player.cards, this.lastPlayedCards);
            if (cardsToPlay.length > 0) {
                this.playCardsSuccess(cardsToPlay, this.currentPlayer);
                return;
            }
            
            // 检查是否有炸弹可以炸
            const bomb = this.findBomb(player.cards);
            if (bomb.length > 0 && this.shouldPlayBomb(player)) {
                this.playCardsSuccess(bomb, this.currentPlayer);
                return;
            }
        }
        
        // 其他情况，不出牌
        this.passCount++;
        this.updateGameStatus(`${player.name}选择不出`);
        this.nextPlayer();
    }
    
    // 判断是否应该出炸弹
    shouldPlayBomb(player) {
        // 如果是地主，且农民牌数较少，倾向于出炸弹
        if (player.role === 'landlord') {
            const farmerCards = Object.keys(this.players)
                .filter(pos => this.players[pos].role === 'farmer')
                .map(pos => this.players[pos].cards.length);
            
            const minFarmerCards = Math.min(...farmerCards);
            // 如果有农民只剩5张或更少的牌，出炸弹
            return minFarmerCards <= 5;
        } else {
            // 如果是农民，且地主牌数较少，倾向于出炸弹
            const landlord = Object.keys(this.players)
                .find(pos => this.players[pos].role === 'landlord');
            
            if (landlord) {
                const landlordCards = this.players[landlord].cards.length;
                // 如果地主只剩5张或更少的牌，出炸弹
                return landlordCards <= 5;
            }
        }
        
        // 随机决定是否出炸弹
        return Math.random() < 0.3;
    }
    
    // 寻找最佳出牌（改进的AI）
    findBestCardsToPlay(cards, lastPlayedCards) {
        // 如果没有上家出牌，或者上家是自己，出最小的牌
        if (!lastPlayedCards || lastPlayedCards.length === 0) {
            // 优先出单张，除非手牌很多且有对子
            if (cards.length <= 10) {
                return [cards[0]]; // 出最小的单张
            } else {
                // 手牌较多，考虑出对子
                const pair = this.findPair(cards);
                if (pair.length > 0) {
                    return pair;
                }
                return [cards[0]]; // 没有对子，出最小的单张
            }
        }
        
        // 有上家出牌，尝试找到能打过的牌
        const lastCardType = this.getCardType(lastPlayedCards);
        
        // 根据上家牌型，寻找对应能打过的牌
        switch (lastCardType) {
            case CardType.SINGLE:
                return this.findBiggerSingle(cards, lastPlayedCards[0]);
            case CardType.PAIR:
                return this.findBiggerPair(cards, lastPlayedCards);
            case CardType.THREE:
                return this.findBiggerThree(cards, lastPlayedCards);
            case CardType.THREE_WITH_ONE:
                return this.findBiggerThreeWithOne(cards, lastPlayedCards);
            case CardType.THREE_WITH_TWO:
                return this.findBiggerThreeWithTwo(cards, lastPlayedCards);
            case CardType.STRAIGHT:
                return this.findBiggerStraight(cards, lastPlayedCards);
            case CardType.PAIR_STRAIGHT:
                return this.findBiggerPairStraight(cards, lastPlayedCards);
            case CardType.THREE_STRAIGHT:
                return this.findBiggerThreeStraight(cards, lastPlayedCards);
            default:
                return [];
        }
    }
    
    // 寻找更大的单张
    findBiggerSingle(cards, lastCard) {
        for (let card of cards) {
            if (card.weight > lastCard.weight) {
                return [card];
            }
        }
        return [];
    }
    
    // 寻找对子
    findPair(cards) {
        for (let i = 0; i < cards.length - 1; i++) {
            if (cards[i].value === cards[i + 1].value) {
                return [cards[i], cards[i + 1]];
            }
        }
        return [];
    }
    
    // 寻找更大的对子
    findBiggerPair(cards, lastPair) {
        const lastWeight = lastPair[0].weight;
        for (let i = 0; i < cards.length - 1; i++) {
            if (cards[i].value === cards[i + 1].value && cards[i].weight > lastWeight) {
                return [cards[i], cards[i + 1]];
            }
        }
        return [];
    }
    
    // 寻找三张
    findThree(cards) {
        for (let i = 0; i < cards.length - 2; i++) {
            if (cards[i].value === cards[i + 1].value && cards[i + 1].value === cards[i + 2].value) {
                return [cards[i], cards[i + 1], cards[i + 2]];
            }
        }
        return [];
    }
    
    // 寻找更大的三张
    findBiggerThree(cards, lastThree) {
        const lastWeight = lastThree[0].weight;
        for (let i = 0; i < cards.length - 2; i++) {
            if (cards[i].value === cards[i + 1].value && cards[i + 1].value === cards[i + 2].value && 
                cards[i].weight > lastWeight) {
                return [cards[i], cards[i + 1], cards[i + 2]];
            }
        }
        return [];
    }
    
    // 寻找顺子
    findStraight(cards, minLength = 5) {
        if (cards.length < minLength) return [];
        
        // 按权重排序
        const sortedCards = [...cards].sort((a, b) => a.weight - b.weight);
        
        // 寻找连续的牌
        for (let i = 0; i <= sortedCards.length - minLength; i++) {
            // 跳过2和王
            if (sortedCards[i].weight >= 15) continue;
            
            const sequence = [sortedCards[i]];
            
            for (let j = i + 1; j < sortedCards.length; j++) {
                // 检查是否连续
                if (sortedCards[j].weight === sequence[sequence.length - 1].weight + 1) {
                    sequence.push(sortedCards[j]);
                    
                    // 如果达到最小长度，返回
                    if (sequence.length >= minLength) {
                        return sequence;
                    }
                } else if (sortedCards[j].weight !== sequence[sequence.length - 1].weight) {
                    // 不连续且不是重复牌，跳出内层循环
                    break;
                }
            }
        }
        
        return [];
    }
    
    // 寻找更大的顺子
    findBiggerStraight(cards, lastStraight) {
        const lastLength = lastStraight.length;
        const lastMaxWeight = Math.max(...lastStraight.map(c => c.weight));
        
        // 按权重排序
        const sortedCards = [...cards].sort((a, b) => a.weight - b.weight);
        
        // 寻找连续的牌
        for (let i = 0; i <= sortedCards.length - lastLength; i++) {
            // 跳过2和王
            if (sortedCards[i].weight >= 15) continue;
            
            const sequence = [sortedCards[i]];
            
            for (let j = i + 1; j < sortedCards.length; j++) {
                // 检查是否连续
                if (sortedCards[j].weight === sequence[sequence.length - 1].weight + 1) {
                    sequence.push(sortedCards[j]);
                    
                    // 如果达到相同长度，检查是否更大
                    if (sequence.length === lastLength) {
                        const maxWeight = Math.max(...sequence.map(c => c.weight));
                        if (maxWeight > lastMaxWeight) {
                            return sequence;
                        } else {
                            break;
                        }
                    }
                } else if (sortedCards[j].weight !== sequence[sequence.length - 1].weight) {
                    // 不连续且不是重复牌，跳出内层循环
                    break;
                }
            }
        }
        
        return [];
    }
    
    // 寻找连对
    findPairStraight(cards, minLength = 3) {
        if (cards.length < minLength * 2) return [];
        
        // 先找出所有对子
        const pairs = [];
        for (let i = 0; i < cards.length - 1; i++) {
            if (cards[i].value === cards[i + 1].value) {
                pairs.push([cards[i], cards[i + 1]]);
                i++; // 跳过下一张牌
            }
        }
        
        if (pairs.length < minLength) return [];
        
        // 按权重排序
        pairs.sort((a, b) => a[0].weight - b[0].weight);
        
        // 寻找连续的对子
        for (let i = 0; i <= pairs.length - minLength; i++) {
            // 跳过2和王
            if (pairs[i][0].weight >= 15) continue;
            
            const sequence = [pairs[i]];
            
            for (let j = i + 1; j < pairs.length; j++) {
                // 检查是否连续
                if (pairs[j][0].weight === sequence[sequence.length - 1][0].weight + 1) {
                    sequence.push(pairs[j]);
                    
                    // 如果达到最小长度，返回
                    if (sequence.length >= minLength) {
                        return sequence.flat();
                    }
                } else {
                    // 不连续，跳出内层循环
                    break;
                }
            }
        }
        
        return [];
    }
    
    // 寻找更大的连对
    findBiggerPairStraight(cards, lastPairStraight) {
        const lastLength = lastPairStraight.length / 2;
        const lastMaxWeight = Math.max(...lastPairStraight.map(c => c.weight));
        
        // 先找出所有对子
        const pairs = [];
        for (let i = 0; i < cards.length - 1; i++) {
            if (cards[i].value === cards[i + 1].value) {
                pairs.push([cards[i], cards[i + 1]]);
                i++; // 跳过下一张牌
            }
        }
        
        if (pairs.length < lastLength) return [];
        
        // 按权重排序
        pairs.sort((a, b) => a[0].weight - b[0].weight);
        
        // 寻找连续的对子
        for (let i = 0; i <= pairs.length - lastLength; i++) {
            // 跳过2和王
            if (pairs[i][0].weight >= 15) continue;
            
            const sequence = [pairs[i]];
            
            for (let j = i + 1; j < pairs.length; j++) {
                // 检查是否连续
                if (pairs[j][0].weight === sequence[sequence.length - 1][0].weight + 1) {
                    sequence.push(pairs[j]);
                    
                    // 如果达到相同长度，检查是否更大
                    if (sequence.length === lastLength) {
                        const maxWeight = Math.max(...sequence.flat().map(c => c.weight));
                        if (maxWeight > lastMaxWeight) {
                            return sequence.flat();
                        } else {
                            break;
                        }
                    }
                } else {
                    // 不连续，跳出内层循环
                    break;
                }
            }
        }
        
        return [];
    }
    
    // 寻找更大的三带一
    findBiggerThreeWithOne(cards, lastThreeWithOne) {
        const lastThreeValue = this.getMainCardValue(lastThreeWithOne, 3);
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 找出所有三张相同牌
        const triples = [];
        Object.keys(cardCount).forEach(value => {
            if (cardCount[value] === 3) {
                triples.push(value);
            }
        });
        
        // 找出更大的三张相同牌
        for (let tripleValue of triples) {
            const tripleWeight = this.getCardWeight(tripleValue);
            if (tripleWeight > lastThreeValue) {
                // 找出对应的单牌
                const singleCards = cards.filter(card => card.value !== tripleValue);
                if (singleCards.length > 0) {
                    const threeCards = cards.filter(card => card.value === tripleValue).slice(0, 3);
                    return [...threeCards, singleCards[0]];
                }
            }
        }
        
        return [];
    }
    
    // 寻找更大的三带二
    findBiggerThreeWithTwo(cards, lastThreeWithTwo) {
        const lastThreeValue = this.getMainCardValue(lastThreeWithTwo, 3);
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 找出所有三张相同牌
        const triples = [];
        const pairs = [];
        Object.keys(cardCount).forEach(value => {
            if (cardCount[value] === 3) {
                triples.push(value);
            } else if (cardCount[value] === 2) {
                pairs.push(value);
            }
        });
        
        // 找出更大的三张相同牌
        for (let tripleValue of triples) {
            const tripleWeight = this.getCardWeight(tripleValue);
            if (tripleWeight > lastThreeValue) {
                // 找出对应的对子
                for (let pairValue of pairs) {
                    if (pairValue !== tripleValue) {
                        const threeCards = cards.filter(card => card.value === tripleValue).slice(0, 3);
                        const pairCards = cards.filter(card => card.value === pairValue).slice(0, 2);
                        return [...threeCards, ...pairCards];
                    }
                }
            }
        }
        
        return [];
    }
    
    // 寻找更大的飞机
    findBiggerThreeStraight(cards, lastThreeStraight) {
        const lastLength = lastThreeStraight.length;
        const lastMaxValue = this.getMaxTripleValue(lastThreeStraight);
        
        // 检查是否是飞机
        if (!this.checkAirplane(cards)) {
            return [];
        }
        
        // 如果长度不同，不能比较
        if (cards.length !== lastLength) {
            return [];
        }
        
        const myMaxValue = this.getMaxTripleValue(cards);
        if (myMaxValue > lastMaxValue) {
            return cards;
        }
        
        return [];
    }
    
    // 寻找炸弹
    findBomb(cards) {
        for (let i = 0; i < cards.length - 3; i++) {
            if (cards[i].value === cards[i + 1].value && 
                cards[i + 1].value === cards[i + 2].value && 
                cards[i + 2].value === cards[i + 3].value) {
                return [cards[i], cards[i + 1], cards[i + 2], cards[i + 3]];
            }
        }
        
        // 检查火箭
        const jokerIndex = cards.findIndex(c => c.value === 'joker');
        const JOKERIndex = cards.findIndex(c => c.value === 'JOKER');
        
        if (jokerIndex !== -1 && JOKERIndex !== -1) {
            return [cards[jokerIndex], cards[JOKERIndex]];
        }
        
        return [];
    }
    
    // 寻找更大的炸弹
    findBiggerBomb(cards, lastBomb) {
        const lastCardType = this.getCardType(lastBomb);
        
        // 如果上家是火箭，没有更大的牌
        if (lastCardType === CardType.ROCKET) {
            return [];
        }
        
        // 寻找自己的炸弹
        const bombs = [];
        
        // 普通炸弹
        for (let i = 0; i < cards.length - 3; i++) {
            if (cards[i].value === cards[i + 1].value && 
                cards[i + 1].value === cards[i + 2].value && 
                cards[i + 2].value === cards[i + 3].value) {
                bombs.push([cards[i], cards[i + 1], cards[i + 2], cards[i + 3]]);
            }
        }
        
        // 火箭
        const jokerIndex = cards.findIndex(c => c.value === 'joker');
        const JOKERIndex = cards.findIndex(c => c.value === 'JOKER');
        
        if (jokerIndex !== -1 && JOKERIndex !== -1) {
            // 火箭可以打任何炸弹
            return [cards[jokerIndex], cards[JOKERIndex]];
        }
        
        // 如果上家是普通炸弹，找更大的炸弹
        if (lastCardType === CardType.BOMB) {
            const lastWeight = lastBomb[0].weight;
            
            for (let bomb of bombs) {
                if (bomb[0].weight > lastWeight) {
                    return bomb;
                }
            }
        }
        
        return [];
    }
    
    // 获取牌型
    getCardType(cards) {
        const count = cards.length;
        this.debugLog('验证牌型，牌数:', count, '牌:', cards.map(c => c.display));

        if (count === 0) return CardType.INVALID;
        if (count === 1) {
            this.debugLog('单张牌');
            return CardType.SINGLE;
        }
        if (count === 2) {
            this.debugLog('检查2张牌:', cards[0].display, cards[1].display);
            if (cards[0].value === cards[1].value) {
                this.debugLog('对子');
                return CardType.PAIR;
            }
            if (cards[0].value === 'joker' && cards[1].value === 'JOKER') {
                this.debugLog('火箭');
                return CardType.ROCKET;
            }
            this.debugLog('2张不同的牌，无效');
            return CardType.INVALID;
        }
        if (count === 3) {
            this.debugLog('检查3张牌:', cards.map(c => c.display));
            if (cards[0].value === cards[1].value && cards[1].value === cards[2].value) {
                this.debugLog('三张相同');
                return CardType.THREE;
            }
            this.debugLog('3张不同的牌，无效');
            return CardType.INVALID;
        }
        if (count === 4) {
            if (cards[0].value === cards[1].value && cards[1].value === cards[2].value &&
                cards[2].value === cards[3].value) {
                return CardType.BOMB;
            }
            
            // 检查三带一
            const threeWithOne = this.checkThreeWithOne(cards);
            if (threeWithOne) {
                this.debugLog('三带一');
                return CardType.THREE_WITH_ONE;
            }
        }
        
        if (count === 5) {
            // 检查三带二
            const threeWithTwo = this.checkThreeWithTwo(cards);
            if (threeWithTwo) {
                this.debugLog('三带二');
                return CardType.THREE_WITH_TWO;
            }
        }
        
        // 检查顺子（至少5张连续的牌）
        if (count >= 5) {
            const sortedCards = [...cards].sort((a, b) => a.weight - b.weight);
            let isSequence = true;
            
            // 检查是否连续（不包括2和王）
            for (let i = 1; i < sortedCards.length; i++) {
                if (sortedCards[i].weight !== sortedCards[i-1].weight + 1 ||
                    sortedCards[i].weight >= 15) { // 15是2的权重
                    isSequence = false;
                    break;
                }
            }
            
            if (isSequence) {
                this.debugLog('顺子');
                return CardType.STRAIGHT;
            }
        }
        
        // 检查连对（至少3对连续的对子）
        if (count >= 6 && count % 2 === 0) {
            const sortedCards = [...cards].sort((a, b) => a.weight - b.weight);
            const pairs = [];
            
            // 提取所有对子
            for (let i = 0; i < sortedCards.length - 1; i += 2) {
                if (sortedCards[i].value === sortedCards[i+1].value) {
                    pairs.push(sortedCards[i]);
                } else {
                    break;
                }
            }
            
            // 检查对子是否连续（不包括2和王）
            if (pairs.length >= 3 && pairs.length === count / 2) {
                let isPairSequence = true;
                for (let i = 1; i < pairs.length; i++) {
                    if (pairs[i].weight !== pairs[i-1].weight + 1 ||
                        pairs[i].weight >= 15) {
                        isPairSequence = false;
                        break;
                    }
                }
                
                if (isPairSequence) {
                    this.debugLog('连对');
                    return CardType.PAIR_STRAIGHT;
                }
            }
        }
        
        // 检查飞机（连续的三张相同牌序列）
        if (count >= 6 && count % 3 === 0) {
            const airplane = this.checkAirplane(cards);
            if (airplane) {
                this.debugLog('飞机');
                return CardType.THREE_STRAIGHT;
            }
        }
        
        // 检查飞机带翅膀（飞机 + 单牌）
        if (count >= 8) {
            const airplaneWithWings = this.checkAirplaneWithWings(cards);
            if (airplaneWithWings) {
                this.debugLog('飞机带翅膀');
                return CardType.THREE_STRAIGHT; // 暂时用同一个类型，实际应该细分
            }
        }
        
        // 检查四带二（4张相同牌 + 2张单牌）
        if (count === 6) {
            const fourWithTwo = this.checkFourWithTwo(cards);
            if (fourWithTwo) {
                this.debugLog('四带二');
                return CardType.BOMB; // 暂时用炸弹类型，实际应该细分
            }
        }
        
        this.debugLog('无效牌型');
        return CardType.INVALID;
    }
    
    // 判断是否能出牌
    canPlayCards(cards, cardType) {
        // 如果是第一次出牌或者上家是自己，可以出任何牌
        if (this.lastPlayedCards.length === 0 || this.lastPlayedBy === this.currentPlayer) {
            return true;
        }
        
        // 简单判断：牌型相同且牌更大
        const lastCardType = this.getCardType(this.lastPlayedCards);
        
        if (cardType !== lastCardType) {
            // 炸弹可以打任何牌（除了火箭）
            if (cardType === CardType.BOMB && lastCardType !== CardType.ROCKET) {
                return true;
            }
            // 火箭可以打任何牌
            if (cardType === CardType.ROCKET) {
                return true;
            }
            return false;
        }
        
        // 比较牌的大小
        if (cardType === CardType.SINGLE) {
            return cards[0].weight > this.lastPlayedCards[0].weight;
        }
        if (cardType === CardType.PAIR) {
            return cards[0].weight > this.lastPlayedCards[0].weight;
        }
        if (cardType === CardType.THREE) {
            return cards[0].weight > this.lastPlayedCards[0].weight;
        }
        if (cardType === CardType.BOMB) {
            return cards[0].weight > this.lastPlayedCards[0].weight;
        }
        if (cardType === CardType.STRAIGHT) {
            // 顺子比较：张数相同且最大牌更大
            if (cards.length === this.lastPlayedCards.length) {
                const maxCard = Math.max(...cards.map(c => c.weight));
                const lastMaxCard = Math.max(...this.lastPlayedCards.map(c => c.weight));
                return maxCard > lastMaxCard;
            }
            return false;
        }
        if (cardType === CardType.PAIR_STRAIGHT) {
            // 连对比较：对数相同且最大对子更大
            if (cards.length === this.lastPlayedCards.length) {
                const sortedCards = [...cards].sort((a, b) => a.weight - b.weight);
                const lastSortedCards = [...this.lastPlayedCards].sort((a, b) => a.weight - b.weight);
                return sortedCards[sortedCards.length - 1].weight > lastSortedCards[lastSortedCards.length - 1].weight;
            }
            return false;
        }
        if (cardType === CardType.THREE_WITH_ONE) {
            // 三带一比较：主要比较三张相同牌的大小
            if (this.lastPlayedCards.length === 4) {
                const myThree = this.getMainCardValue(cards, 3);
                const lastThree = this.getMainCardValue(this.lastPlayedCards, 3);
                return myThree > lastThree;
            }
            return false;
        }
        if (cardType === CardType.THREE_WITH_TWO) {
            // 三带二比较：主要比较三张相同牌的大小
            if (this.lastPlayedCards.length === 5) {
                const myThree = this.getMainCardValue(cards, 3);
                const lastThree = this.getMainCardValue(this.lastPlayedCards, 3);
                return myThree > lastThree;
            }
            return false;
        }
        if (cardType === CardType.THREE_STRAIGHT) {
            // 飞机比较：飞机长度相同且最大三张牌更大
            if (cards.length === this.lastPlayedCards.length) {
                const myMax = this.getMaxTripleValue(cards);
                const lastMax = this.getMaxTripleValue(this.lastPlayedCards);
                return myMax > lastMax;
            }
            return false;
        }
        
        return false;
    }
    
    // 获取主要牌的值（用于三带一、三带二等）
    getMainCardValue(cards, count) {
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        for (let [value, cnt] of Object.entries(cardCount)) {
            if (cnt === count) {
                return this.getCardWeight(value);
            }
        }
        return 0;
    }
    
    // 获取最大三张牌的值（用于飞机比较）
    getMaxTripleValue(cards) {
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        let maxValue = 0;
        for (let [value, cnt] of Object.entries(cardCount)) {
            if (cnt === 3) {
                const weight = this.getCardWeight(value);
                if (weight > maxValue) {
                    maxValue = weight;
                }
            }
        }
        return maxValue;
    }
    
    // 检查三带一
    checkThreeWithOne(cards) {
        if (cards.length !== 4) return false;
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 检查是否有3张相同和1张单牌
        const counts = Object.values(cardCount);
        return counts.includes(3) && counts.includes(1);
    }
    
    // 检查三带二
    checkThreeWithTwo(cards) {
        if (cards.length !== 5) return false;
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 检查是否有3张相同和1对子
        const counts = Object.values(cardCount);
        return counts.includes(3) && counts.includes(2);
    }
    
    // 检查飞机（连续的三张相同牌）
    checkAirplane(cards) {
        if (cards.length < 6 || cards.length % 3 !== 0) return false;
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 找出所有三张相同牌的点数
        const triples = [];
        Object.keys(cardCount).forEach(value => {
            if (cardCount[value] === 3) {
                triples.push(value);
            }
        });
        
        // 检查是否至少有2个三张相同牌
        if (triples.length < 2) return false;
        
        // 检查三张相同牌是否连续
        triples.sort((a, b) => this.getCardWeight(a) - this.getCardWeight(b));
        
        for (let i = 0; i < triples.length - 1; i++) {
            const currentWeight = this.getCardWeight(triples[i]);
            const nextWeight = this.getCardWeight(triples[i + 1]);
            
            // 检查是否连续（不包括2和王）
            if (nextWeight !== currentWeight + 1 || currentWeight >= 15) {
                return false;
            }
        }
        
        return true;
    }
    
    // 检查飞机带翅膀
    checkAirplaneWithWings(cards) {
        if (cards.length < 8) return false;
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 找出所有三张相同牌的点数
        const triples = [];
        Object.keys(cardCount).forEach(value => {
            if (cardCount[value] === 3) {
                triples.push(value);
            }
        });
        
        // 检查是否至少有2个三张相同牌
        if (triples.length < 2) return false;
        
        // 检查三张相同牌是否连续
        triples.sort((a, b) => this.getCardWeight(a) - this.getCardWeight(b));
        
        for (let i = 0; i < triples.length - 1; i++) {
            const currentWeight = this.getCardWeight(triples[i]);
            const nextWeight = this.getCardWeight(triples[i + 1]);
            
            // 检查是否连续（不包括2和王）
            if (nextWeight !== currentWeight + 1 || currentWeight >= 15) {
                return false;
            }
        }
        
        // 检查剩余的牌是否能组成翅膀
        const wingCards = cards.filter(card => !triples.includes(card.value));
        const wingCount = wingCards.length;
        const tripleCount = triples.length;
        
        // 翅膀数量应该等于三张相同牌的数量
        return wingCount === tripleCount;
    }
    
    // 检查四带二
    checkFourWithTwo(cards) {
        if (cards.length !== 6) return false;
        
        // 统计每个点数的牌数
        const cardCount = {};
        cards.forEach(card => {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        });
        
        // 检查是否有4张相同和2张单牌
        const counts = Object.values(cardCount);
        return counts.includes(4) && counts.filter(c => c === 1).length === 2;
    }
    
    // 游戏结束
    gameOver(winner) {
        this.state = GameState.GAME_OVER;
        const player = this.players[winner];
        
        if (player.role === 'landlord') {
            this.updateGameStatus(`游戏结束！${player.name}（地主）获胜！`);
            this.showWinnerEffect('地主获胜！');
        } else {
            this.updateGameStatus(`游戏结束！农民获胜！${player.name}是最后出牌的农民。`);
            this.showWinnerEffect('农民获胜！');
        }
        
        this.disablePlayControls();
    }
    
    // 显示获胜效果
    showWinnerEffect(message) {
        const winnerDiv = document.createElement('div');
        winnerDiv.className = 'winner-effect';
        winnerDiv.textContent = message;
        document.body.appendChild(winnerDiv);
        
        // 2秒后移除效果
        setTimeout(() => {
            document.body.removeChild(winnerDiv);
        }, 2000);
    }
    
    // 更新游戏状态显示
    updateGameStatus(status) {
        document.getElementById('game-status').textContent = status;
    }
    
    // 开始游戏计时器
    startGameTimer() {
        this.gameStats.currentGameTime = 0;
        this.gameStats.gameTimer = setInterval(() => {
            this.gameStats.currentGameTime++;
            this.updateGameTimer();
        }, 1000);
    }
    
    // 停止游戏计时器
    stopGameTimer() {
        if (this.gameStats.gameTimer) {
            clearInterval(this.gameStats.gameTimer);
            this.gameStats.gameTimer = null;
        }
    }
    
    // 更新游戏计时器显示
    updateGameTimer() {
        const timerElement = document.getElementById('game-timer');
        if (timerElement) {
            const minutes = Math.floor(this.gameStats.currentGameTime / 60);
            const seconds = this.gameStats.currentGameTime % 60;
            timerElement.textContent = `时间: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    // 重置记牌器
    resetPlayedCardsTracker() {
        this.playedCardsTracker.allPlayedCards = [];
        this.playedCardsTracker.remainingCards = {};
        
        // 初始化剩余牌数统计
        const suits = ['♠', '♥', '♣', '♦'];
        const values = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
        
        // 普通牌
        suits.forEach(suit => {
            values.forEach(value => {
                const cardKey = value + suit;
                this.playedCardsTracker.remainingCards[cardKey] = 1;
            });
        });
        
        // 大小王
        this.playedCardsTracker.remainingCards['小王'] = 1;
        this.playedCardsTracker.remainingCards['大王'] = 1;
        
        this.updatePlayedCardsDisplay();
    }
    
    // 记录出牌
    recordPlayedCards(cards) {
        cards.forEach(card => {
            this.playedCardsTracker.allPlayedCards.push(card);
            const cardKey = card.display;
            if (this.playedCardsTracker.remainingCards[cardKey]) {
                this.playedCardsTracker.remainingCards[cardKey]--;
                if (this.playedCardsTracker.remainingCards[cardKey] === 0) {
                    delete this.playedCardsTracker.remainingCards[cardKey];
                }
            }
        });
        
        this.updatePlayedCardsDisplay();
    }
    
    // 更新记牌器显示
    updatePlayedCardsDisplay() {
        const remainingCount = Object.keys(this.playedCardsTracker.remainingCards).length;
        const remainingElement = document.getElementById('remaining-cards');
        if (remainingElement) {
            remainingElement.textContent = `剩余牌数: ${remainingCount}`;
        }
        
        // 更新详细剩余牌数（如果调试面板开启）
        if (this.debugEnabled) {
            const debugContent = document.getElementById('debug-content');
            if (debugContent) {
                const remainingDiv = document.createElement('div');
                remainingDiv.className = 'debug-log';
                remainingDiv.innerHTML = `<strong>剩余牌数:</strong> ${JSON.stringify(this.playedCardsTracker.remainingCards, null, 2)}`;
                debugContent.appendChild(remainingDiv);
                debugContent.scrollTop = debugContent.scrollHeight;
            }
        }
    }
    
    // 更新游戏统计显示
    updateGameStatsDisplay() {
        const statsElement = document.getElementById('game-stats');
        if (statsElement) {
            const winRate = this.gameStats.totalGames > 0 ?
                Math.round((this.gameStats.landlordWins / this.gameStats.totalGames) * 100) : 0;
            
            statsElement.innerHTML = `
                游戏统计: ${this.gameStats.totalGames}局 |
                地主胜: ${this.gameStats.landlordWins} |
                农民胜: ${this.gameStats.farmerWins} |
                地主胜率: ${winRate}%
            `;
        }
    }
}

// 确保DOM完全加载后初始化游戏
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM加载完成，初始化游戏...');
    const game = new DouDiZhuGame();
    window.game = game; // 将游戏实例暴露到全局作用域以便调试
});