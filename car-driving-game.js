// 3D汽车驾驶模拟游戏
class CarDrivingGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.car = null;
        this.environment = null;
        this.physics = null;
        this.controls = null;
        this.gameState = 'loading'; // loading, menu, playing, paused

        // 车辆物理属性
        this.carPhysics = {
            velocity: new THREE.Vector3(),
            acceleration: 0,
            maxSpeed: 120,
            maxReverseSpeed: -40,
            accelerationRate: 30,
            decelerationRate: 20,
            brakeRate: 60,
            turnSpeed: 0,
            maxTurnSpeed: 2.5,
            turnAcceleration: 1.5,
            currentSpeed: 0,
            rpm: 0,
            gear: 'P',
            drifting: false
        };

        // 相机系统
        this.cameraSystem = {
            mode: 'follow', // follow, orbit, cockpit
            offset: new THREE.Vector3(0, 5, 10),
            lookAt: new THREE.Vector3(),
            smoothness: 0.1
        };

        // 输入控制
        this.input = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            brake: false,
            space: false
        };

        // 初始化游戏
        this.init();
    }

    async init() {
        try {
            this.setupScene();
            this.setupCamera();
            this.setupRenderer();
            this.setupLighting();
            this.setupPhysics();
            this.createEnvironment();
            await this.createCar();
            this.setupControls();
            this.setupUI();
            this.setupEventListeners();

            // 隐藏加载界面
            document.getElementById('loading').style.display = 'none';
            document.getElementById('instructions').style.display = 'block';
            document.getElementById('controls').style.display = 'block';
            document.getElementById('speedometer').style.display = 'block';
            document.getElementById('minimap').style.display = 'block';

            this.gameState = 'menu';
            this.animate();
        } catch (error) {
            console.error('游戏初始化失败:', error);
            document.getElementById('loading').innerHTML = '<div>游戏加载失败，请刷新页面重试</div>';
        }
    }

    setupScene() {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // 天蓝色背景
        this.scene.fog = new THREE.Fog(0x87CEEB, 100, 1000);

        // 添加坐标轴辅助
        const axesHelper = new THREE.AxesHelper(100);
        this.scene.add(axesHelper);
    }

    setupCamera() {
        // 创建透视相机
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        // 设置相机初始位置
        this.camera.position.set(0, 10, 20);
        this.camera.lookAt(0, 0, 0);
    }

    setupRenderer() {
        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('gameCanvas'),
            antialias: true
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
    }

    setupLighting() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        // 主方向光（太阳）
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(100, 100, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 500;
        directionalLight.shadow.camera.left = -100;
        directionalLight.shadow.camera.right = 100;
        directionalLight.shadow.camera.top = 100;
        directionalLight.shadow.camera.bottom = -100;
        this.scene.add(directionalLight);

        // 半球光（天空和地面反射）
        const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x8B4513, 0.6);
        this.scene.add(hemisphereLight);
    }

    setupPhysics() {
        // 简单的物理引擎
        this.physics = {
            gravity: new THREE.Vector3(0, -9.81, 0),
            friction: 0.95,
            airResistance: 0.99,
            collisionBounds: []
        };
    }

    createEnvironment() {
        this.environment = new THREE.Group();

        // 创建地面
        this.createGround();

        // 创建道路系统
        this.createRoadSystem();

        // 创建建筑物
        this.createBuildings();

        // 创建装饰物体
        this.createDecorations();

        this.scene.add(this.environment);
    }

    createGround() {
        // 地面几何体
        const groundGeometry = new THREE.PlaneGeometry(1000, 1000);
        const groundMaterial = new THREE.MeshLambertMaterial({
            color: 0x3a7d44,
            side: THREE.DoubleSide
        });

        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.environment.add(ground);

        // 添加地形起伏
        const vertices = groundGeometry.attributes.position.array;
        for (let i = 0; i < vertices.length; i += 3) {
            vertices[i + 2] = Math.random() * 2; // 轻微的地形起伏
        }
        groundGeometry.attributes.position.needsUpdate = true;
        groundGeometry.computeVertexNormals();
    }

    createRoadSystem() {
        const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });

        // 主干道
        const mainRoadGeometry = new THREE.PlaneGeometry(20, 500);
        const mainRoad = new THREE.Mesh(mainRoadGeometry, roadMaterial);
        mainRoad.rotation.x = -Math.PI / 2;
        mainRoad.position.y = 0.1;
        mainRoad.receiveShadow = true;
        this.environment.add(mainRoad);

        // 道路标线
        const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lineGeometry = new THREE.PlaneGeometry(0.5, 10);

        for (let i = -200; i < 200; i += 20) {
            const line = new THREE.Mesh(lineGeometry, lineMaterial);
            line.rotation.x = -Math.PI / 2;
            line.position.set(0, 0.11, i);
            this.environment.add(line);
        }

        // 创建交叉路口
        const crossRoadGeometry = new THREE.PlaneGeometry(500, 20);
        const crossRoad = new THREE.Mesh(crossRoadGeometry, roadMaterial);
        crossRoad.rotation.x = -Math.PI / 2;
        crossRoad.position.y = 0.1;
        crossRoad.receiveShadow = true;
        this.environment.add(crossRoad);

        // 添加物理碰撞边界
        this.physics.collisionBounds.push(
            { position: new THREE.Vector3(-15, 0, 0), size: new THREE.Vector3(5, 10, 500) },
            { position: new THREE.Vector3(15, 0, 0), size: new THREE.Vector3(5, 10, 500) }
        );
    }

    createBuildings() {
        const buildingColors = [0x8B4513, 0x696969, 0x2F4F4F, 0x556B2F];

        for (let i = 0; i < 20; i++) {
            const height = Math.random() * 80 + 20;
            const width = Math.random() * 30 + 15;
            const depth = Math.random() * 30 + 15;

            const buildingGeometry = new THREE.BoxGeometry(width, height, depth);
            const buildingMaterial = new THREE.MeshLambertMaterial({
                color: buildingColors[Math.floor(Math.random() * buildingColors.length)]
            });

            const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
            building.position.set(
                (Math.random() - 0.5) * 400,
                height / 2,
                (Math.random() - 0.5) * 400
            );
            building.castShadow = true;
            building.receiveShadow = true;

            // 避免在道路上生成建筑物
            if (Math.abs(building.position.x) > 30 || Math.abs(building.position.z) > 30) {
                this.environment.add(building);

                // 添加碰撞边界
                this.physics.collisionBounds.push({
                    position: building.position,
                    size: new THREE.Vector3(width, height, depth)
                });
            }
        }
    }

    createDecorations() {
        // 创建树木
        for (let i = 0; i < 50; i++) {
            const tree = this.createTree();
            tree.position.set(
                (Math.random() - 0.5) * 400,
                0,
                (Math.random() - 0.5) * 400
            );

            // 避免在道路上放置树木
            if (Math.abs(tree.position.x) > 15 || Math.abs(tree.position.z) > 15) {
                this.environment.add(tree);
            }
        }

        // 创建路灯
        for (let i = -200; i < 200; i += 30) {
            const streetLight = this.createStreetLight();
            streetLight.position.set(12, 0, i);
            this.environment.add(streetLight);

            const streetLight2 = this.createStreetLight();
            streetLight2.position.set(-12, 0, i);
            streetLight2.rotation.y = Math.PI;
            this.environment.add(streetLight2);
        }
    }

    createTree() {
        const tree = new THREE.Group();

        // 树干
        const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, 4);
        const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 2;
        trunk.castShadow = true;
        tree.add(trunk);

        // 树叶
        const leavesGeometry = new THREE.SphereGeometry(3, 8, 6);
        const leavesMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves.position.y = 5;
        leaves.castShadow = true;
        tree.add(leaves);

        return tree;
    }

    createStreetLight() {
        const light = new THREE.Group();

        // 灯柱
        const poleGeometry = new THREE.CylinderGeometry(0.2, 0.2, 6);
        const poleMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.y = 3;
        pole.castShadow = true;
        light.add(pole);

        // 灯光
        const lightBulbGeometry = new THREE.SphereGeometry(0.3);
        const lightBulbMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: 0.5
        });
        const lightBulb = new THREE.Mesh(lightBulbGeometry, lightBulbMaterial);
        lightBulb.position.set(0, 6, 0);
        light.add(lightBulb);

        // 点光源
        const pointLight = new THREE.PointLight(0xffff00, 0.5, 20);
        pointLight.position.set(0, 6, 0);
        light.add(pointLight);

        return light;
    }

    async createCar() {
        this.car = new THREE.Group();

        // 车身
        this.createCarBody();

        // 车轮
        this.createWheels();

        // 车灯
        this.createCarLights();

        // 设置初始位置
        this.car.position.set(0, 1, 0);
        this.scene.add(this.car);

        // 创建小地图中的车辆标记
        this.createMinimapElements();
    }

    createCarBody() {
        const carGroup = new THREE.Group();

        // 主体
        const bodyGeometry = new THREE.BoxGeometry(4, 1.5, 8);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0xff0000,
            metalness: 0.6,
            roughness: 0.4
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1;
        body.castShadow = true;
        carGroup.add(body);

        // 车顶
        const roofGeometry = new THREE.BoxGeometry(3.5, 1, 4);
        const roofMaterial = new THREE.MeshPhongMaterial({
            color: 0xcc0000,
            metalness: 0.6,
            roughness: 0.4
        });
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.set(0, 2, -1);
        roof.castShadow = true;
        carGroup.add(roof);

        // 车窗
        const windowGeometry = new THREE.BoxGeometry(3.2, 0.8, 2);
        const windowMaterial = new THREE.MeshPhongMaterial({
            color: 0x333333,
            transparent: true,
            opacity: 0.7
        });
        const windowFront = new THREE.Mesh(windowGeometry, windowMaterial);
        windowFront.position.set(0, 2, -3);
        carGroup.add(windowFront);

        // 前挡风玻璃
        const windshieldGeometry = new THREE.BoxGeometry(3.2, 1, 0.1);
        const windshield = new THREE.Mesh(windshieldGeometry, windowMaterial);
        windshield.position.set(0, 1.8, -4.5);
        windshield.rotation.x = 0.3;
        carGroup.add(windshield);

        this.car.add(carGroup);
    }

    createWheels() {
        const wheelGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16);
        const wheelMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });

        // 四个车轮
        const wheelPositions = [
            { x: -1.5, y: 0.5, z: 2.5 },
            { x: 1.5, y: 0.5, z: 2.5 },
            { x: -1.5, y: 0.5, z: -2.5 },
            { x: 1.5, y: 0.5, z: -2.5 }
        ];

        wheelPositions.forEach((pos, index) => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.position.set(pos.x, pos.y, pos.z);
            wheel.rotation.z = Math.PI / 2;
            wheel.castShadow = true;

            // 轮毂
            const rimGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.35, 16);
            const rimMaterial = new THREE.MeshPhongMaterial({
                color: 0x888888,
                metalness: 0.8,
                roughness: 0.2
            });
            const rim = new THREE.Mesh(rimGeometry, rimMaterial);
            rim.rotation.z = Math.PI / 2;
            wheel.add(rim);

            this.car.add(wheel);
            this.car.wheels = this.car.wheels || [];
            this.car.wheels.push(wheel);
        });
    }

    createCarLights() {
        // 前灯
        const headlightGeometry = new THREE.BoxGeometry(0.8, 0.4, 0.2);
        const headlightMaterial = new THREE.MeshPhongMaterial({
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: 0.3
        });

        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(-1.2, 1, -4.2);
        this.car.add(leftHeadlight);

        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(1.2, 1, -4.2);
        this.car.add(rightHeadlight);

        // 前灯光源
        const headlight1 = new THREE.SpotLight(0xffffff, 1, 30, Math.PI / 6, 0.5);
        headlight1.position.set(-1.2, 1, -4.2);
        headlight1.target.position.set(-1.2, 1, -10);
        this.car.add(headlight1);
        this.car.add(headlight1.target);

        const headlight2 = new THREE.SpotLight(0xffffff, 1, 30, Math.PI / 6, 0.5);
        headlight2.position.set(1.2, 1, -4.2);
        headlight2.target.position.set(1.2, 1, -10);
        this.car.add(headlight2);
        this.car.add(headlight2.target);

        // 尾灯
        const taillightGeometry = new THREE.BoxGeometry(0.6, 0.3, 0.1);
        const taillightMaterial = new THREE.MeshPhongMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 0.2
        });

        const leftTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
        leftTaillight.position.set(-1.2, 1, 4.2);
        this.car.add(leftTaillight);

        const rightTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
        rightTaillight.position.set(1.2, 1, 4.2);
        this.car.add(rightTaillight);
    }

    setupControls() {
        // 键盘控制
        this.keys = {};

        document.addEventListener('keydown', (event) => {
            this.keys[event.code] = true;
            this.handleInput(event.code, true);
        });

        document.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;
            this.handleInput(event.code, false);
        });

        // 相机控制
        this.setupCameraControls();
    }

    handleInput(code, pressed) {
        switch (code) {
            case 'KeyW':
            case 'ArrowUp':
                this.input.forward = pressed;
                break;
            case 'KeyS':
            case 'ArrowDown':
                this.input.backward = pressed;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                this.input.left = pressed;
                break;
            case 'KeyD':
            case 'ArrowRight':
                this.input.right = pressed;
                break;
            case 'Space':
                this.input.brake = pressed;
                break;
            case 'KeyC':
                if (pressed) this.switchCamera();
                break;
            case 'Enter':
                if (pressed && this.gameState === 'menu') {
                    this.startGame();
                }
                break;
        }
    }

    setupCameraControls() {
        // 第三人称跟随相机
        this.cameraSystem.follow = () => {
            if (!this.car) return;

            const targetPosition = new THREE.Vector3();
            const carPosition = this.car.position.clone();

            switch (this.cameraSystem.mode) {
                case 'follow':
                    targetPosition.copy(carPosition);
                    targetPosition.add(this.cameraSystem.offset);
                    break;
                case 'cockpit':
                    targetPosition.copy(carPosition);
                    targetPosition.y += 2;
                    targetPosition.z += 2;
                    break;
                case 'orbit':
                    const time = Date.now() * 0.001;
                    targetPosition.set(
                        carPosition.x + Math.cos(time) * 15,
                        carPosition.y + 10,
                        carPosition.z + Math.sin(time) * 15
                    );
                    break;
            }

            // 平滑过渡
            this.camera.position.lerp(targetPosition, this.cameraSystem.smoothness);

            // 相机看向点
            const lookAtTarget = carPosition.clone();
            lookAtTarget.y += 1;
            this.camera.lookAt(lookAtTarget);
        };
    }

    switchCamera() {
        const modes = ['follow', 'cockpit', 'orbit'];
        const currentIndex = modes.indexOf(this.cameraSystem.mode);
        this.cameraSystem.mode = modes[(currentIndex + 1) % modes.length];
    }

    startGame() {
        this.gameState = 'playing';
        document.getElementById('controls').style.display = 'none';
    }

    updatePhysics(deltaTime) {
        if (this.gameState !== 'playing' || !this.car) return;

        const dt = Math.min(deltaTime, 0.1); // 限制最大时间步长

        // 更新加速度
        if (this.input.forward) {
            this.carPhysics.acceleration = this.carPhysics.accelerationRate;
            this.carPhysics.gear = 'D';
        } else if (this.input.backward) {
            this.carPhysics.acceleration = -this.carPhysics.accelerationRate;
            this.carPhysics.gear = 'R';
        } else {
            this.carPhysics.acceleration = 0;
            if (this.carPhysics.currentSpeed > 0) {
                this.carPhysics.gear = 'N';
            }
        }

        // 应用刹车
        if (this.input.brake) {
            this.carPhysics.acceleration = -this.carPhysics.brakeRate;
            this.carPhysics.gear = 'P';
        }

        // 更新速度
        this.carPhysics.velocity.x += Math.sin(this.car.rotation.y) * this.carPhysics.acceleration * dt;
        this.carPhysics.velocity.z += Math.cos(this.car.rotation.y) * this.carPhysics.acceleration * dt;

        // 应用摩擦力和空气阻力
        this.carPhysics.velocity.multiplyScalar(this.physics.friction);
        this.carPhysics.velocity.multiplyScalar(this.physics.airResistance);

        // 限制最大速度
        this.carPhysics.currentSpeed = Math.sqrt(
            this.carPhysics.velocity.x * this.carPhysics.velocity.x +
            this.carPhysics.velocity.z * this.carPhysics.velocity.z
        );

        if (this.carPhysics.currentSpeed > this.carPhysics.maxSpeed) {
            const ratio = this.carPhysics.maxSpeed / this.carPhysics.currentSpeed;
            this.carPhysics.velocity.multiplyScalar(ratio);
        } else if (this.carPhysics.currentSpeed > Math.abs(this.carPhysics.maxReverseSpeed) &&
                   this.carPhysics.acceleration < 0) {
            const ratio = Math.abs(this.carPhysics.maxReverseSpeed) / this.carPhysics.currentSpeed;
            this.carPhysics.velocity.multiplyScalar(ratio);
        }

        // 更新转向
        if (this.carPhysics.currentSpeed > 0.1) {
            if (this.input.left) {
                this.carPhysics.turnSpeed = Math.max(
                    this.carPhysics.turnSpeed - this.carPhysics.turnAcceleration * dt,
                    -this.carPhysics.maxTurnSpeed
                );
            } else if (this.input.right) {
                this.carPhysics.turnSpeed = Math.min(
                    this.carPhysics.turnSpeed + this.carPhysics.turnAcceleration * dt,
                    this.carPhysics.maxTurnSpeed
                );
            } else {
                this.carPhysics.turnSpeed *= 0.9; // 转向回正
            }
        } else {
            this.carPhysics.turnSpeed *= 0.8;
        }

        // 更新车辆位置
        this.car.position.add(this.carPhysics.velocity.clone().multiplyScalar(dt));
        this.car.rotation.y += this.carPhysics.turnSpeed * dt;

        // 碰撞检测
        this.checkCollisions();

        // 更新车轮旋转
        if (this.car.wheels) {
            this.car.wheels.forEach(wheel => {
                wheel.rotation.x += this.carPhysics.currentSpeed * dt * 0.1;
            });
        }

        // 更新RPM
        this.carPhysics.rpm = Math.abs(this.carPhysics.currentSpeed) * 10;

        // 边界检查
        this.enforceBoundaries();
    }

    checkCollisions() {
        const carBox = new THREE.Box3().setFromObject(this.car);

        this.physics.collisionBounds.forEach(bound => {
            const boundBox = new THREE.Box3().setFromCenterAndSize(
                bound.position,
                bound.size
            );

            if (carBox.intersectsBox(boundBox)) {
                // 简单的碰撞响应 - 反弹
                const direction = this.car.position.clone().sub(bound.position).normalize();
                this.car.position.add(direction.multiplyScalar(0.1));
                this.carPhysics.velocity.multiplyScalar(-0.5);
            }
        });
    }

    enforceBoundaries() {
        const boundary = 200;
        if (Math.abs(this.car.position.x) > boundary) {
            this.car.position.x = Math.sign(this.car.position.x) * boundary;
            this.carPhysics.velocity.x *= -0.5;
        }
        if (Math.abs(this.car.position.z) > boundary) {
            this.car.position.z = Math.sign(this.car.position.z) * boundary;
            this.carPhysics.velocity.z *= -0.5;
        }
    }

    setupUI() {
        this.speedElement = document.getElementById('speed');
        this.gearElement = document.getElementById('gear');
        this.rpmElement = document.getElementById('rpm');

        // 设置小地图
        this.setupMinimap();
    }

    setupMinimap() {
        this.minimapCanvas = document.getElementById('minimap');
        this.minimapCtx = this.minimapCanvas.getContext('2d');
        this.minimapCanvas.width = 200;
        this.minimapCanvas.height = 200;
    }

    createMinimapElements() {
        this.minimapElements = {
            car: { x: 100, y: 100, size: 4 }
        };
    }

    updateMinimap() {
        if (!this.minimapCtx || !this.car) return;

        this.minimapCtx.clearRect(0, 0, 200, 200);

        // 绘制背景
        this.minimapCtx.fillStyle = '#222';
        this.minimapCtx.fillRect(0, 0, 200, 200);

        // 绘制道路
        this.minimapCtx.fillStyle = '#333';
        this.minimapCtx.fillRect(90, 0, 20, 200);
        this.minimapCtx.fillRect(0, 90, 200, 20);

        // 绘制车辆
        const carX = 100 + (this.car.position.x / 200) * 80;
        const carY = 100 - (this.car.position.z / 200) * 80;

        this.minimapCtx.save();
        this.minimapCtx.translate(carX, carY);
        this.minimapCtx.rotate(-this.car.rotation.y);
        this.minimapCtx.fillStyle = '#ff0000';
        this.minimapCtx.fillRect(-3, -2, 6, 4);
        this.minimapCtx.restore();
    }

    updateUI() {
        if (this.speedElement) {
            this.speedElement.textContent = Math.round(this.carPhysics.currentSpeed);
        }
        if (this.gearElement) {
            this.gearElement.textContent = this.carPhysics.gear;
        }
        if (this.rpmElement) {
            this.rpmElement.textContent = Math.round(this.carPhysics.rpm);
        }
    }

    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const deltaTime = 0.016; // 假设60fps

        this.updatePhysics(deltaTime);
        this.updateCamera();
        this.updateUI();
        this.updateMinimap();

        this.renderer.render(this.scene, this.camera);
    }

    updateCamera() {
        if (this.cameraSystem.follow) {
            this.cameraSystem.follow();
        }
    }
}

// 游戏启动
window.addEventListener('load', () => {
    const game = new CarDrivingGame();
});