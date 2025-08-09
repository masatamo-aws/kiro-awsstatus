// AWS リージョンステータス監視 - メインアプリケーション

/**
 * ThemeManagerクラス
 * ダークモード・ライトモードの切り替えを管理
 */
class ThemeManager {
    constructor() {
        this.currentTheme = this.getStoredTheme() || this.getPreferredTheme();
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupEventListeners();
        this.updateThemeToggle();
    }

    /**
     * 保存されたテーマを取得
     */
    getStoredTheme() {
        return localStorage.getItem('theme');
    }

    /**
     * システム設定に基づく推奨テーマを取得
     */
    getPreferredTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    /**
     * テーマを適用
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
        localStorage.setItem('theme', theme);
        
        // ページタイトルにテーマ情報を反映
        const titleSuffix = theme === 'dark' ? ' (ダークモード)' : '';
        if (!document.title.includes('(ダークモード)') && !document.title.includes('(ライトモード)')) {
            document.title += titleSuffix;
        } else {
            document.title = document.title.replace(/ \((ダーク|ライト)モード\)/, titleSuffix);
        }
    }

    /**
     * テーマを切り替え
     */
    toggleTheme(theme) {
        this.applyTheme(theme);
        this.updateThemeToggle();
        
        // テーマ変更をアナウンス（スクリーンリーダー用）
        this.announceThemeChange(theme);
    }

    /**
     * テーマ切り替えボタンの状態を更新
     */
    updateThemeToggle() {
        const lightModeBtn = document.getElementById('lightMode');
        const darkModeBtn = document.getElementById('darkMode');
        
        if (lightModeBtn && darkModeBtn) {
            lightModeBtn.checked = this.currentTheme === 'light';
            darkModeBtn.checked = this.currentTheme === 'dark';
        }
    }

    /**
     * テーマ変更をアナウンス
     */
    announceThemeChange(theme) {
        const message = theme === 'dark' ? 'ダークモードに切り替えました' : 'ライトモードに切り替えました';
        
        // aria-live領域を作成してアナウンス
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        // 3秒後に削除
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 3000);
    }

    /**
     * イベントリスナーを設定
     */
    setupEventListeners() {
        // テーマ切り替えボタンのイベント
        document.addEventListener('change', (e) => {
            if (e.target.name === 'theme') {
                this.toggleTheme(e.target.value);
            }
        });

        // システムテーマ変更の監視
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                // ユーザーが手動でテーマを設定していない場合のみ自動切り替え
                if (!this.getStoredTheme()) {
                    const newTheme = e.matches ? 'dark' : 'light';
                    this.toggleTheme(newTheme);
                }
            });
        }
    }

    /**
     * 現在のテーマを取得
     */
    getCurrentTheme() {
        return this.currentTheme;
    }
}

/**
 * RegionSelectorコンポーネント
 * リージョン選択UIとイベント処理を担当
 */
class RegionSelector {
    constructor(containerId, onRegionChange) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`RegionSelector: 要素が見つかりません (ID: ${containerId})`);
        }
        
        if (!REGIONS) {
            throw new Error('RegionSelector: REGIONSが定義されていません');
        }
        
        this.currentRegion = 'ap-northeast-1'; // デフォルトは東京
        this.regions = REGIONS;
        this.onRegionChange = onRegionChange;
        
        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    render() {
        const html = this.regions.map(region => `
            <button 
                class="region-btn ${region.id === this.currentRegion ? 'active' : ''}" 
                data-region="${region.id}"
                type="button"
                role="radio"
                aria-checked="${region.id === this.currentRegion}"
                aria-label="${region.displayName}を選択"
                tabindex="${region.id === this.currentRegion ? '0' : '-1'}"
            >
                <span class="flag" aria-hidden="true">${region.flag}</span>
                <div>
                    <div class="fw-bold">${t('region.' + region.name.toLowerCase())}</div>
                    <small class="text-muted">${t('region.' + region.name.toLowerCase() + '.full')}</small>
                </div>
            </button>
        `).join('');

        this.container.innerHTML = html;
        this.setupKeyboardNavigation();
    }

    setupEventListeners() {
        this.container.addEventListener('click', (e) => {
            const regionBtn = e.target.closest('.region-btn');
            if (regionBtn) {
                const regionId = regionBtn.dataset.region;
                this.selectRegion(regionId);
            }
        });
    }

    /**
     * キーボードナビゲーションを設定
     */
    setupKeyboardNavigation() {
        this.container.addEventListener('keydown', (e) => {
            const currentBtn = e.target.closest('.region-btn');
            if (!currentBtn) return;

            const buttons = Array.from(this.container.querySelectorAll('.region-btn'));
            const currentIndex = buttons.indexOf(currentBtn);

            switch (e.key) {
                case 'ArrowUp':
                case 'ArrowLeft':
                    e.preventDefault();
                    const prevIndex = currentIndex > 0 ? currentIndex - 1 : buttons.length - 1;
                    this.focusButton(buttons[prevIndex]);
                    break;
                case 'ArrowDown':
                case 'ArrowRight':
                    e.preventDefault();
                    const nextIndex = currentIndex < buttons.length - 1 ? currentIndex + 1 : 0;
                    this.focusButton(buttons[nextIndex]);
                    break;
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    const regionId = currentBtn.dataset.region;
                    this.selectRegion(regionId);
                    break;
                case 'Home':
                    e.preventDefault();
                    this.focusButton(buttons[0]);
                    break;
                case 'End':
                    e.preventDefault();
                    this.focusButton(buttons[buttons.length - 1]);
                    break;
            }
        });
    }

    /**
     * ボタンにフォーカスを設定
     */
    focusButton(button) {
        // 全てのボタンのtabindexを-1に
        this.container.querySelectorAll('.region-btn').forEach(btn => {
            btn.tabIndex = -1;
        });
        
        // 選択されたボタンのtabindexを0に
        button.tabIndex = 0;
        button.focus();
    }

    selectRegion(regionId) {
        if (regionId === this.currentRegion) return;

        // 前の選択を解除
        const prevActive = this.container.querySelector('.region-btn.active');
        if (prevActive) {
            prevActive.classList.remove('active');
            prevActive.setAttribute('aria-checked', 'false');
            prevActive.tabIndex = -1;
        }

        // 新しい選択をアクティブに
        const newActive = this.container.querySelector(`[data-region="${regionId}"]`);
        if (newActive) {
            newActive.classList.add('active');
            newActive.setAttribute('aria-checked', 'true');
            newActive.tabIndex = 0;
        }

        this.currentRegion = regionId;
        
        // リージョン表示を更新
        this.updateRegionDisplay();
        
        // スクリーンリーダー用のアナウンス
        this.announceRegionChange(regionId);
        
        // コールバック実行
        if (this.onRegionChange) {
            this.onRegionChange(regionId);
        }
    }

    /**
     * リージョン変更をスクリーンリーダーにアナウンス
     */
    announceRegionChange(regionId) {
        const region = DataUtils.getRegionById(regionId);
        if (region) {
            const announcement = t('region.selected', { 
                region: t('region.' + region.name.toLowerCase() + '.full')
            });
            this.createAriaLiveAnnouncement(announcement);
        }
    }

    /**
     * ARIA Live領域でアナウンスを作成
     */
    createAriaLiveAnnouncement(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        // 少し遅延してから削除
        setTimeout(() => {
            if (announcement.parentNode) {
                announcement.parentNode.removeChild(announcement);
            }
        }, 1000);
    }

    updateRegionDisplay() {
        const region = DataUtils.getRegionById(this.currentRegion);
        const displayElement = document.getElementById('currentRegionDisplay');
        if (displayElement && region) {
            displayElement.textContent = t('region.current', { 
                region: t('region.' + region.name.toLowerCase()) 
            });
        }
    }

    getCurrentRegion() {
        return DataUtils.getRegionById(this.currentRegion);
    }

    getCurrentRegionId() {
        return this.currentRegion;
    }
}

/**
 * DataServiceクラス
 * データ取得・管理・キャッシュを担当
 */
class DataService {
    constructor() {
        this.cache = new Map();
        this.lastUpdate = new Date();
        this.regionServiceMap = new Map();
        
        this.init();
    }

    init() {
        // リージョン別サービスマップを初期化
        Object.keys(REGION_SERVICE_AVAILABILITY).forEach(regionId => {
            this.regionServiceMap.set(regionId, REGION_SERVICE_AVAILABILITY[regionId]);
        });
    }

    /**
     * 指定リージョンの全サービスステータスを取得
     */
    async fetchAllServicesStatus(regionId) {
        console.log(`fetchAllServicesStatus開始: regionId=${regionId}`);
        const cacheKey = `services_${regionId}`;
        
        // キャッシュチェック（5分以内）
        if (this.isCacheValid(cacheKey)) {
            console.log('キャッシュからデータを返します');
            return this.getCachedData(cacheKey);
        }

        try {
            console.log('モックデータを生成中...');
            // モックデータを生成
            const services = this.generateMockServiceData(regionId);
            console.log(`生成されたサービス数: ${services.length}`);
            
            // キャッシュに保存
            this.setCachedData(cacheKey, services);
            console.log('データをキャッシュに保存しました');
            
            return services;
        } catch (error) {
            console.error('サービスステータス取得エラー:', error);
            console.error('エラースタック:', error.stack);
            
            // エラー時はキャッシュデータを返す
            const cachedData = this.getCachedData(cacheKey);
            if (cachedData) {
                console.log('エラー時にキャッシュデータを返します');
                return cachedData;
            }
            
            throw error;
        }
    }

    /**
     * カテゴリ別サービスステータスを取得
     */
    async fetchServicesByCategory(regionId, category) {
        const allServices = await this.fetchAllServicesStatus(regionId);
        return allServices.filter(service => service.category === category);
    }

    /**
     * 障害・メンテナンス情報を取得
     */
    async fetchIncidents(regionId) {
        const cacheKey = `incidents_${regionId}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.getCachedData(cacheKey);
        }

        try {
            const incidents = this.generateMockIncidentData(regionId);
            this.setCachedData(cacheKey, incidents);
            return incidents;
        } catch (error) {
            console.error('障害情報取得エラー:', error);
            const cachedData = this.getCachedData(cacheKey);
            return cachedData || [];
        }
    }

    /**
     * リージョンで利用可能なサービス一覧を取得
     */
    getAvailableServicesForRegion(regionId) {
        return DataUtils.getAvailableServicesForRegion(regionId);
    }

    /**
     * サービスがリージョンで利用可能かチェック
     */
    isServiceAvailableInRegion(serviceId, regionId) {
        const availability = this.regionServiceMap.get(regionId);
        if (!availability) return false;
        
        return availability.available.includes(serviceId) || 
               availability.limited.includes(serviceId);
    }

    /**
     * モックサービスデータを生成
     */
    generateMockServiceData(regionId) {
        console.log(`generateMockServiceData開始: regionId=${regionId}`);
        
        try {
            const availability = DataUtils.getAvailableServicesForRegion(regionId);
            console.log('利用可能性データ:', availability);
            
            const services = [];

            // 利用可能なサービス
            console.log(`利用可能なサービス数: ${availability.available.length}`);
            availability.available.forEach(serviceId => {
                const serviceInfo = DataUtils.getServiceById(serviceId);
                if (serviceInfo) {
                    services.push({
                        ...serviceInfo,
                        status: this.getRandomStatus(['operational', 'operational', 'operational', 'degraded']),
                        region: regionId,
                        lastUpdated: new Date(),
                        availability: 'available'
                    });
                } else {
                    console.warn(`サービス情報が見つかりません: ${serviceId}`);
                }
            });

            // 制限付きサービス
            console.log(`制限付きサービス数: ${availability.limited.length}`);
            availability.limited.forEach(serviceId => {
                const serviceInfo = DataUtils.getServiceById(serviceId);
                if (serviceInfo) {
                    services.push({
                        ...serviceInfo,
                        status: this.getRandomStatus(['operational', 'degraded']),
                        region: regionId,
                        lastUpdated: new Date(),
                        availability: 'limited'
                    });
                } else {
                    console.warn(`サービス情報が見つかりません: ${serviceId}`);
                }
            });

            console.log(`生成されたサービス総数: ${services.length}`);
            return services.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
            console.error('generateMockServiceDataエラー:', error);
            console.error('エラースタック:', error.stack);
            throw error;
        }
    }

    /**
     * モック障害データを生成
     */
    generateMockIncidentData(regionId) {
        const region = DataUtils.getRegionById(regionId);
        const incidents = [];
        const availability = DataUtils.getAvailableServicesForRegion(regionId);
        const availableServices = [...availability.available, ...availability.limited];
        
        // リージョン別の障害パターンを定義
        const regionIncidentPatterns = this.getRegionIncidentPatterns(regionId);
        
        // 過去7日間のランダムな障害を生成
        const incidentCount = Math.floor(Math.random() * 8) + 3; // 3-10件
        
        for (let i = 0; i < incidentCount; i++) {
            const pattern = regionIncidentPatterns[Math.floor(Math.random() * regionIncidentPatterns.length)];
            const incident = this.generateIncidentFromPattern(pattern, regionId, region, availableServices, i);
            incidents.push(incident);
        }

        // 現在進行中の障害を1-2件追加（低確率）
        if (Math.random() < 0.3) {
            const ongoingIncident = this.generateOngoingIncident(regionId, region, availableServices, incidents.length);
            incidents.push(ongoingIncident);
        }

        return incidents.sort((a, b) => b.startTime - a.startTime);
    }

    /**
     * リージョン別の障害パターンを取得
     */
    getRegionIncidentPatterns(regionId) {
        const commonPatterns = [
            {
                type: 'network',
                titleTemplate: 'ネットワーク接続の問題',
                descriptionTemplate: 'ネットワーク接続で一時的な問題が発生し、一部のサービスでレスポンス時間が増加していました。',
                services: ['ec2', 'rds', 'elb'],
                severity: ['medium', 'high'],
                duration: [30, 180] // 30分-3時間
            },
            {
                type: 'storage',
                titleTemplate: 'ストレージサービスの遅延',
                descriptionTemplate: 'ストレージサービスで読み書き操作の遅延が発生していました。',
                services: ['s3', 'ebs', 'efs'],
                severity: ['low', 'medium'],
                duration: [15, 120]
            },
            {
                type: 'compute',
                titleTemplate: 'コンピューティングサービスの問題',
                descriptionTemplate: 'コンピューティングサービスで新しいインスタンスの起動に遅延が発生していました。',
                services: ['ec2', 'lambda', 'ecs'],
                severity: ['medium', 'high'],
                duration: [45, 240]
            },
            {
                type: 'database',
                titleTemplate: 'データベースサービスの接続問題',
                descriptionTemplate: 'データベースサービスで接続エラーが断続的に発生していました。',
                services: ['rds', 'dynamodb', 'elasticache'],
                severity: ['high', 'critical'],
                duration: [60, 300]
            },
            {
                type: 'maintenance',
                titleTemplate: '定期メンテナンス',
                descriptionTemplate: 'システムの定期メンテナンスを実施しました。',
                services: ['*'], // 任意のサービス
                severity: ['low'],
                duration: [120, 480] // 2-8時間
            }
        ];

        // リージョン固有のパターンを追加
        const regionSpecificPatterns = {
            'ap-northeast-1': [ // 東京
                {
                    type: 'regional',
                    titleTemplate: '東京リージョン - 高負荷による遅延',
                    descriptionTemplate: '東京リージョンで高負荷により一部サービスで遅延が発生していました。',
                    services: ['ec2', 's3', 'cloudfront'],
                    severity: ['medium'],
                    duration: [30, 120]
                }
            ],
            'ap-northeast-3': [ // 大阪
                {
                    type: 'regional',
                    titleTemplate: '大阪リージョン - サービス制限',
                    descriptionTemplate: '大阪リージョンで一部サービスの利用に制限が発生していました。',
                    services: ['ec2', 's3'],
                    severity: ['low', 'medium'],
                    duration: [60, 180]
                }
            ],
            'ap-northeast-4': [ // 台湾
                {
                    type: 'regional',
                    titleTemplate: '台湾リージョン - 接続問題',
                    descriptionTemplate: '台湾リージョンで外部接続に問題が発生していました。',
                    services: ['ec2', 's3'],
                    severity: ['medium', 'high'],
                    duration: [45, 200]
                }
            ]
        };

        return [...commonPatterns, ...(regionSpecificPatterns[regionId] || [])];
    }

    /**
     * パターンから障害を生成
     */
    generateIncidentFromPattern(pattern, regionId, region, availableServices, index) {
        // 開始時刻を生成（過去7日間）
        const daysAgo = Math.floor(Math.random() * 7);
        const startTime = new Date();
        startTime.setDate(startTime.getDate() - daysAgo);
        startTime.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

        // 影響を受けるサービスを選択
        let affectedServices;
        if (pattern.services.includes('*')) {
            // ランダムに1-3個のサービスを選択
            const count = Math.floor(Math.random() * 3) + 1;
            affectedServices = this.getRandomServices(availableServices, count);
        } else {
            // パターンで指定されたサービスから選択
            const patternServices = pattern.services.filter(s => availableServices.includes(s));
            affectedServices = patternServices.length > 0 ? 
                this.getRandomServices(patternServices, Math.min(patternServices.length, 2)) :
                this.getRandomServices(availableServices, 1);
        }

        // 重要度を選択
        const severity = this.getRandomStatus(pattern.severity);

        // 継続時間を生成
        const durationMinutes = Math.floor(Math.random() * (pattern.duration[1] - pattern.duration[0])) + pattern.duration[0];
        const endTime = new Date(startTime.getTime() + durationMinutes * 60000);

        // ステータスを決定（過去の障害なので大部分は解決済み）
        const status = this.getRandomStatus(['resolved', 'resolved', 'resolved', 'monitoring']);

        // サービス名を取得
        const serviceNames = affectedServices.map(serviceId => {
            const service = DataUtils.getServiceById(serviceId);
            return service ? service.name : serviceId.toUpperCase();
        });

        return {
            id: `incident_${regionId}_${Date.now()}_${index}`,
            title: pattern.type === 'maintenance' ? 
                `${serviceNames[0]} - ${pattern.titleTemplate}` :
                `${serviceNames.join(', ')} - ${pattern.titleTemplate}`,
            description: pattern.descriptionTemplate,
            status: status,
            severity: severity,
            affectedServices: affectedServices,
            region: regionId,
            startTime: startTime,
            endTime: status === 'resolved' ? endTime : null,
            lastUpdated: new Date(Math.max(startTime.getTime(), endTime.getTime()))
        };
    }

    /**
     * 進行中の障害を生成
     */
    generateOngoingIncident(regionId, region, availableServices, index) {
        const now = new Date();
        const startTime = new Date(now.getTime() - Math.floor(Math.random() * 120) * 60000); // 過去2時間以内

        const ongoingPatterns = [
            {
                title: 'API レスポンス時間の増加',
                description: 'APIサービスでレスポンス時間が通常より長くなっています。調査を継続中です。',
                services: ['apigateway', 'lambda'],
                severity: 'medium'
            },
            {
                title: 'データベース接続の断続的な問題',
                description: 'データベースサービスで断続的な接続問題が発生しています。監視を強化しています。',
                services: ['rds', 'dynamodb'],
                severity: 'high'
            },
            {
                title: 'ストレージアクセスの遅延',
                description: 'ストレージサービスでアクセス遅延が報告されています。原因を調査中です。',
                services: ['s3', 'ebs'],
                severity: 'medium'
            }
        ];

        const pattern = ongoingPatterns[Math.floor(Math.random() * ongoingPatterns.length)];
        const patternServices = pattern.services.filter(s => availableServices.includes(s));
        const affectedServices = patternServices.length > 0 ? patternServices : [availableServices[0]];

        return {
            id: `incident_ongoing_${regionId}_${Date.now()}_${index}`,
            title: `${affectedServices.map(s => DataUtils.getServiceById(s)?.name || s).join(', ')} - ${pattern.title}`,
            description: pattern.description,
            status: Math.random() < 0.7 ? 'investigating' : 'monitoring',
            severity: pattern.severity,
            affectedServices: affectedServices,
            region: regionId,
            startTime: startTime,
            endTime: null,
            lastUpdated: new Date()
        };
    }

    /**
     * ランダムにサービスを選択
     */
    getRandomServices(services, count) {
        const shuffled = [...services].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, Math.min(count, services.length));
    }

    /**
     * より現実的な障害データを生成（特定の日付用）
     */
    generateRealisticIncidentData(regionId, date) {
        const region = DataUtils.getRegionById(regionId);
        const incidents = [];
        
        // 特定の日付に基づいた障害パターン
        const dayOfWeek = date.getDay();
        const hour = date.getHours();
        
        // 平日の業務時間は障害が多い傾向
        const incidentProbability = (dayOfWeek >= 1 && dayOfWeek <= 5 && hour >= 9 && hour <= 17) ? 0.3 : 0.1;
        
        if (Math.random() < incidentProbability) {
            const incident = this.generateIncidentFromPattern(
                this.getRegionIncidentPatterns(regionId)[0],
                regionId,
                region,
                DataUtils.getAvailableServicesForRegion(regionId).available,
                0
            );
            incident.startTime = new Date(date);
            incidents.push(incident);
        }
        
        return incidents;
    }

    /**
     * ランダムステータスを取得
     */
    getRandomStatus(options) {
        return options[Math.floor(Math.random() * options.length)];
    }

    /**
     * キャッシュデータを取得
     */
    getCachedData(key) {
        const cached = this.cache.get(key);
        return cached ? cached.data : null;
    }

    /**
     * キャッシュにデータを保存
     */
    setCachedData(key, data) {
        this.cache.set(key, {
            data: data,
            timestamp: new Date()
        });
    }

    /**
     * キャッシュが有効かチェック（5分以内）
     */
    isCacheValid(key) {
        const cached = this.cache.get(key);
        if (!cached) return false;
        
        const now = new Date();
        const diff = now - cached.timestamp;
        return diff < 300000; // 5分 = 300,000ms
    }

    /**
     * キャッシュをクリア
     */
    clearCache() {
        this.cache.clear();
    }
}

/**
 * ServiceStatusDisplayコンポーネント
 * サービスステータス表示を担当
 */
class ServiceStatusDisplay {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`ServiceStatusDisplay: 要素が見つかりません (ID: ${containerId})`);
        }
        
        this.loadingIndicator = document.getElementById('loadingIndicator');
        if (!this.loadingIndicator) {
            console.warn('ServiceStatusDisplay: loadingIndicator要素が見つかりません');
        }
        
        this.services = [];
        this.filteredServices = [];
        this.currentCategory = null;
    }

    /**
     * サービス一覧を表示
     */
    renderServices(services, category = null) {
        this.services = services || [];
        this.currentCategory = category;
        
        // カテゴリでフィルタリング
        this.filteredServices = category ? 
            this.services.filter(service => service.category === category) : 
            this.services;
        
        this.hideLoading();
        
        if (this.filteredServices.length === 0) {
            this.showEmptyState(category);
            return;
        }

        const html = this.filteredServices.map(service => this.createServiceCard(service)).join('');
        this.container.innerHTML = `
            <div class="service-grid" role="grid" aria-label="サービス一覧">
                ${html}
            </div>
        `;
        this.container.classList.remove('d-none');
        
        // フェードインアニメーション
        this.container.classList.add('fade-in');
        
        // サービス数をアナウンス
        this.announceServiceCount();
    }

    /**
     * カテゴリ別にサービスを表示
     */
    renderServicesByCategory(services) {
        this.services = services || [];
        this.currentCategory = null;
        this.filteredServices = this.services;
        
        const grouped = this.groupServicesByCategory(services);
        let html = '';

        Object.keys(grouped).forEach(category => {
            const categoryInfo = CATEGORIES[category];
            const categoryServices = grouped[category];
            
            html += `
                <div class="category-section mb-4" data-category="${category}">
                    <h6 class="category-header mb-3" id="category-${category}">
                        <i class="${categoryInfo.icon}" aria-hidden="true"></i>
                        ${categoryInfo.name} (${categoryServices.length})
                    </h6>
                    <div class="service-grid" role="grid" aria-labelledby="category-${category}">
                        ${categoryServices.map(service => this.createServiceCard(service)).join('')}
                    </div>
                </div>
            `;
        });

        this.container.innerHTML = html;
        this.container.classList.remove('d-none');
        this.hideLoading();
        
        // サービス数をアナウンス
        this.announceServiceCount();
    }

    /**
     * サービスカードを作成
     */
    createServiceCard(service) {
        const statusKey = service.availability === 'limited' ? 'limited' : service.status;
        const statusConfig = STATUS_CONFIG[statusKey];
        const statusLabel = t('status.' + statusKey);
        const lastUpdated = i18n.formatDate(service.lastUpdated, { 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const statusDescription = t('status.desc.' + statusKey);
        const categoryName = t('category.' + service.category.toLowerCase());

        return `
            <div class="service-item" 
                 data-service="${service.id}"
                 role="article"
                 tabindex="0"
                 aria-label="${service.name} - ${statusLabel}"
                 aria-describedby="service-${service.id}-desc">
                <div class="service-header">
                    <div class="service-info">
                        <div class="service-name">
                            <i class="${service.icon}" aria-hidden="true"></i>
                            ${service.name}
                        </div>
                        <div class="service-description">${service.displayName}</div>
                        <div class="service-category">${categoryName}</div>
                    </div>
                    <span class="status-badge ${statusConfig.class}" 
                          role="status" 
                          aria-label="${t('a11y.status')}: ${statusLabel}">
                        <i class="${statusConfig.icon}" aria-hidden="true"></i>
                        ${statusLabel}
                    </span>
                </div>
                <div class="service-footer mt-2">
                    <small class="text-muted">${t('service.last.updated')}: ${lastUpdated}</small>
                    <div id="service-${service.id}-desc" class="visually-hidden">
                        ${service.name}は${statusDescription}。カテゴリ: ${categoryName}。${t('service.last.updated')}: ${lastUpdated}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * ステータスの詳細説明を取得
     */
    getStatusDescription(status, availability) {
        const statusKey = availability === 'limited' ? 'limited' : status;
        return t('status.desc.' + statusKey);
    }

    /**
     * サービスをカテゴリ別にグループ化
     */
    groupServicesByCategory(services) {
        return services.reduce((groups, service) => {
            const category = service.category;
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(service);
            return groups;
        }, {});
    }

    /**
     * カテゴリでフィルタリング
     */
    filterByCategory(category) {
        this.renderServices(this.services, category);
    }

    /**
     * 特定サービスのステータスを更新
     */
    updateServiceStatus(serviceId, status) {
        const serviceElement = this.container.querySelector(`[data-service="${serviceId}"]`);
        if (serviceElement) {
            const statusBadge = serviceElement.querySelector('.status-badge');
            const statusConfig = STATUS_CONFIG[status];
            
            if (statusBadge && statusConfig) {
                statusBadge.className = `status-badge ${statusConfig.class}`;
                statusBadge.innerHTML = `<i class="${statusConfig.icon}"></i> ${statusConfig.label}`;
            }
        }
    }

    /**
     * ローディング表示
     */
    showLoading() {
        this.loadingIndicator.classList.remove('d-none');
        this.container.classList.add('d-none');
    }

    /**
     * ローディング非表示
     */
    hideLoading() {
        this.loadingIndicator.classList.add('d-none');
    }

    /**
     * 空の状態を表示
     */
    showEmptyState(category = null) {
        const message = category ? 
            t('service.empty.category', { category: t('category.' + category.toLowerCase()) }) :
            t('service.empty');
            
        this.container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-info-circle fa-2x text-muted mb-3"></i>
                <p class="text-muted">${message}</p>
                ${category ? `<button class="btn btn-outline-primary btn-sm" onclick="window.awsStatusMonitor.categoryFilter.resetFilter()">${t('service.show.all')}</button>` : ''}
            </div>
        `;
        this.container.classList.remove('d-none');
    }

    /**
     * サービス数をアナウンス
     */
    announceServiceCount() {
        const count = this.filteredServices.length;
        const message = this.currentCategory ? 
            t('category.showing', { 
                category: t('category.' + this.currentCategory.toLowerCase()), 
                count: count 
            }) :
            t('category.all.showing', { count: count });
        
        // ARIA Live領域でアナウンス
        this.createAriaLiveAnnouncement(message);
    }

    /**
     * ARIA Live領域でアナウンスを作成
     */
    createAriaLiveAnnouncement(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            if (announcement.parentNode) {
                announcement.parentNode.removeChild(announcement);
            }
        }, 1000);
    }

    /**
     * 現在表示中のサービス一覧を取得
     */
    getDisplayedServices() {
        return this.filteredServices;
    }

    /**
     * 現在のカテゴリを取得
     */
    getCurrentCategory() {
        return this.currentCategory;
    }

    /**
     * エラー表示
     */
    showError(message) {
        this.container.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                ${message}
            </div>
        `;
        this.container.classList.remove('d-none');
        this.hideLoading();
    }
}

/**
 * ResponsiveLayoutManagerクラス
 * レスポンシブレイアウト制御を担当
 */
class ResponsiveLayoutManager {
    constructor() {
        this.currentBreakpoint = '';
        this.layoutContainer = document.getElementById('mainLayout');
        if (!this.layoutContainer) {
            console.warn('ResponsiveLayoutManager: mainLayout要素が見つかりません');
        }
        
        this.breakpoints = {
            sm: 576,
            md: 768,
            lg: 992,
            xl: 1200,
            xxl: 1400
        };
        
        this.init();
    }

    init() {
        this.detectBreakpoint();
        this.applyLayout(this.currentBreakpoint);
        this.setupResizeListener();
        this.optimizeForTouch();
        
        // 画面向き変更の監視
        if (screen.orientation) {
            screen.orientation.addEventListener('change', () => {
                this.handleOrientationChange();
            });
        } else {
            // 古いブラウザ対応
            window.addEventListener('orientationchange', () => {
                setTimeout(() => this.handleOrientationChange(), 100);
            });
        }
    }

    /**
     * 現在のブレークポイントを検出
     */
    detectBreakpoint() {
        const width = window.innerWidth;
        let breakpoint = 'xs';

        if (width >= this.breakpoints.xxl) {
            breakpoint = 'xxl';
        } else if (width >= this.breakpoints.xl) {
            breakpoint = 'xl';
        } else if (width >= this.breakpoints.lg) {
            breakpoint = 'lg';
        } else if (width >= this.breakpoints.md) {
            breakpoint = 'md';
        } else if (width >= this.breakpoints.sm) {
            breakpoint = 'sm';
        }

        this.currentBreakpoint = breakpoint;
        return breakpoint;
    }

    /**
     * ブレークポイントに応じたレイアウトを適用
     */
    applyLayout(breakpoint) {
        if (!this.layoutContainer) return;

        // 既存のレイアウトクラスを削除
        this.layoutContainer.classList.remove(
            'layout-desktop', 'layout-tablet', 'layout-mobile'
        );

        // ブレークポイントに応じてレイアウトクラスを追加
        switch (breakpoint) {
            case 'lg':
            case 'xl':
            case 'xxl':
                this.layoutContainer.classList.add('layout-desktop');
                this.applyDesktopLayout();
                break;
            case 'md':
                this.layoutContainer.classList.add('layout-tablet');
                this.applyTabletLayout();
                break;
            case 'sm':
            case 'xs':
            default:
                this.layoutContainer.classList.add('layout-mobile');
                this.applyMobileLayout();
                break;
        }

        // カスタムイベントを発火
        this.dispatchLayoutChangeEvent(breakpoint);
    }

    /**
     * デスクトップレイアウトを適用
     */
    applyDesktopLayout() {
        // 3カラムレイアウト
        const regionSidebar = document.getElementById('regionSidebar');
        const serviceMain = document.getElementById('serviceMain');
        const incidentSidebar = document.getElementById('incidentSidebar');

        if (regionSidebar) regionSidebar.style.display = 'block';
        if (serviceMain) serviceMain.style.display = 'block';
        if (incidentSidebar) incidentSidebar.style.display = 'block';

        // ボタンサイズを通常に
        this.resetButtonSizes();
        
        // サービスグリッドを最適化
        this.optimizeServiceGrid('desktop');
    }

    /**
     * タブレットレイアウトを適用
     */
    applyTabletLayout() {
        // 2カラムレイアウト
        const regionSidebar = document.getElementById('regionSidebar');
        const serviceMain = document.getElementById('serviceMain');
        const incidentSidebar = document.getElementById('incidentSidebar');

        if (regionSidebar) regionSidebar.style.display = 'block';
        if (serviceMain) serviceMain.style.display = 'block';
        if (incidentSidebar) incidentSidebar.style.display = 'block';

        // ボタンサイズを中程度に
        this.adjustButtonSizes('medium');
        
        // サービスグリッドを最適化
        this.optimizeServiceGrid('tablet');
    }

    /**
     * モバイルレイアウトを適用
     */
    applyMobileLayout() {
        // 1カラムレイアウト
        const regionSidebar = document.getElementById('regionSidebar');
        const serviceMain = document.getElementById('serviceMain');
        const incidentSidebar = document.getElementById('incidentSidebar');

        if (regionSidebar) regionSidebar.style.display = 'block';
        if (serviceMain) serviceMain.style.display = 'block';
        if (incidentSidebar) incidentSidebar.style.display = 'block';

        // タッチフレンドリーなボタンサイズに
        this.optimizeForTouch();
        
        // サービスグリッドを最適化
        this.optimizeServiceGrid('mobile');
        
        // モバイル専用の調整
        this.applyMobileOptimizations();
    }

    /**
     * サービスグリッドを最適化
     */
    optimizeServiceGrid(layout) {
        const serviceGrids = document.querySelectorAll('.service-grid');
        
        serviceGrids.forEach(grid => {
            grid.classList.remove('grid-desktop', 'grid-tablet', 'grid-mobile');
            grid.classList.add(`grid-${layout}`);
        });
    }

    /**
     * タッチデバイス向けの最適化
     */
    optimizeForTouch() {
        // タッチデバイスの検出
        const isTouchDevice = 'ontouchstart' in window || 
                             navigator.maxTouchPoints > 0 || 
                             navigator.msMaxTouchPoints > 0;

        if (isTouchDevice) {
            document.body.classList.add('touch-device');
            
            // ボタンサイズを44px以上に調整
            const buttons = document.querySelectorAll('button, .btn');
            buttons.forEach(btn => {
                if (!btn.classList.contains('btn-touch')) {
                    btn.classList.add('btn-touch');
                }
            });

            // リージョンボタンのタッチ最適化
            const regionBtns = document.querySelectorAll('.region-btn');
            regionBtns.forEach(btn => {
                btn.style.minHeight = '44px';
                btn.style.padding = '12px 16px';
            });
        }
    }

    /**
     * ボタンサイズを調整
     */
    adjustButtonSizes(size) {
        const buttons = document.querySelectorAll('.btn');
        
        buttons.forEach(btn => {
            btn.classList.remove('btn-sm', 'btn-lg', 'btn-touch');
            
            switch (size) {
                case 'small':
                    btn.classList.add('btn-sm');
                    break;
                case 'large':
                    btn.classList.add('btn-lg');
                    break;
                case 'touch':
                    btn.classList.add('btn-touch');
                    break;
                case 'medium':
                default:
                    // デフォルトサイズ
                    break;
            }
        });
    }

    /**
     * ボタンサイズをリセット
     */
    resetButtonSizes() {
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
            btn.classList.remove('btn-sm', 'btn-lg', 'btn-touch');
        });
    }

    /**
     * モバイル専用の最適化
     */
    applyMobileOptimizations() {
        // ヘッダーの調整
        const header = document.querySelector('header h1');
        if (header) {
            header.style.fontSize = '1.5rem';
        }

        // カードの余白調整
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.style.marginBottom = '1rem';
        });

        // 障害履歴の高さ制限
        const incidentList = document.querySelector('.incident-list');
        if (incidentList) {
            incidentList.style.maxHeight = '300px';
            incidentList.style.overflowY = 'auto';
        }
    }

    /**
     * 画面向き変更時の処理
     */
    handleOrientationChange() {
        // 少し遅延させてから処理（向き変更の完了を待つ）
        setTimeout(() => {
            const newBreakpoint = this.detectBreakpoint();
            
            if (newBreakpoint !== this.currentBreakpoint) {
                this.applyLayout(newBreakpoint);
            }
            
            // 横向きスマートフォンの特別処理
            if (this.currentBreakpoint === 'xs' || this.currentBreakpoint === 'sm') {
                this.handleLandscapeMobile();
            }
            
            // レイアウト変更イベントを発火
            this.dispatchOrientationChangeEvent();
        }, 150);
    }

    /**
     * 横向きモバイルの処理
     */
    handleLandscapeMobile() {
        const isLandscape = window.innerWidth > window.innerHeight;
        
        if (isLandscape) {
            // 横向き時の調整
            const serviceGrids = document.querySelectorAll('.service-grid');
            serviceGrids.forEach(grid => {
                grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
            });
            
            // 障害履歴の高さをさらに制限
            const incidentList = document.querySelector('.incident-list');
            if (incidentList) {
                incidentList.style.maxHeight = '250px';
            }
        } else {
            // 縦向き時は元に戻す
            const serviceGrids = document.querySelectorAll('.service-grid');
            serviceGrids.forEach(grid => {
                grid.style.gridTemplateColumns = '';
            });
        }
    }

    /**
     * リサイズリスナーを設定
     */
    setupResizeListener() {
        let resizeTimeout;
        
        window.addEventListener('resize', () => {
            // デバウンス処理（頻繁なリサイズイベントを制御）
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                const newBreakpoint = this.detectBreakpoint();
                
                if (newBreakpoint !== this.currentBreakpoint) {
                    this.applyLayout(newBreakpoint);
                }
            }, 100);
        });
    }

    /**
     * レイアウト変更イベントを発火
     */
    dispatchLayoutChangeEvent(breakpoint) {
        const event = new CustomEvent('layoutChange', {
            detail: {
                breakpoint: breakpoint,
                previousBreakpoint: this.currentBreakpoint
            }
        });
        
        window.dispatchEvent(event);
    }

    /**
     * 画面向き変更イベントを発火
     */
    dispatchOrientationChangeEvent() {
        const event = new CustomEvent('orientationChange', {
            detail: {
                breakpoint: this.currentBreakpoint,
                isLandscape: window.innerWidth > window.innerHeight
            }
        });
        
        window.dispatchEvent(event);
    }

    /**
     * 現在のブレークポイントを取得
     */
    getCurrentBreakpoint() {
        return this.currentBreakpoint;
    }

    /**
     * 特定のブレークポイント以上かチェック
     */
    isBreakpointUp(breakpoint) {
        const breakpointValues = {
            xs: 0,
            sm: this.breakpoints.sm,
            md: this.breakpoints.md,
            lg: this.breakpoints.lg,
            xl: this.breakpoints.xl,
            xxl: this.breakpoints.xxl
        };
        
        const currentValue = breakpointValues[this.currentBreakpoint] || 0;
        const targetValue = breakpointValues[breakpoint] || 0;
        
        return currentValue >= targetValue;
    }

    /**
     * 特定のブレークポイント以下かチェック
     */
    isBreakpointDown(breakpoint) {
        return !this.isBreakpointUp(breakpoint);
    }
}

/**
 * ServiceCategoryFilterコンポーネント
 * サービスカテゴリフィルタリングを担当
 */
class ServiceCategoryFilter {
    constructor(containerId, onFilterChange) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`ServiceCategoryFilter: 要素が見つかりません (ID: ${containerId})`);
        }
        
        if (!CATEGORIES) {
            throw new Error('ServiceCategoryFilter: CATEGORIESが定義されていません');
        }
        
        this.categories = Object.keys(CATEGORIES);
        this.activeCategory = null; // null = 全て表示
        this.onFilterChange = onFilterChange;
        this.services = [];
        
        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    /**
     * カテゴリタブUIを表示
     */
    render() {
        const allCount = this.services.length;
        
        const html = `
            <div class="category-tabs" role="tablist" aria-label="サービスカテゴリフィルター">
                <button 
                    class="category-tab ${this.activeCategory === null ? 'active' : ''}" 
                    data-category=""
                    role="tab"
                    aria-selected="${this.activeCategory === null}"
                    aria-controls="services-panel"
                    tabindex="${this.activeCategory === null ? '0' : '-1'}"
                >
                    <i class="fas fa-th-large" aria-hidden="true"></i>
                    すべて (${allCount})
                </button>
                ${this.categories.map(category => {
                    const categoryInfo = CATEGORIES[category];
                    const count = this.getServiceCountByCategory(category);
                    const isActive = this.activeCategory === category;
                    
                    return `
                        <button 
                            class="category-tab ${isActive ? 'active' : ''}" 
                            data-category="${category}"
                            role="tab"
                            aria-selected="${isActive}"
                            aria-controls="services-panel"
                            tabindex="${isActive ? '0' : '-1'}"
                        >
                            <i class="${categoryInfo.icon}" aria-hidden="true"></i>
                            ${categoryInfo.name} (${count})
                        </button>
                    `;
                }).join('')}
            </div>
        `;

        this.container.innerHTML = html;
        this.setupKeyboardNavigation();
    }

    /**
     * イベントリスナーを設定
     */
    setupEventListeners() {
        this.container.addEventListener('click', (e) => {
            const tab = e.target.closest('.category-tab');
            if (tab) {
                const category = tab.dataset.category || null;
                this.filterServices(category);
            }
        });
    }

    /**
     * キーボードナビゲーションを設定
     */
    setupKeyboardNavigation() {
        this.container.addEventListener('keydown', (e) => {
            const currentTab = e.target.closest('.category-tab');
            if (!currentTab) return;

            const tabs = Array.from(this.container.querySelectorAll('.category-tab'));
            const currentIndex = tabs.indexOf(currentTab);

            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    const prevIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
                    this.focusTab(tabs[prevIndex]);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    const nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
                    this.focusTab(tabs[nextIndex]);
                    break;
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    const category = currentTab.dataset.category || null;
                    this.filterServices(category);
                    break;
                case 'Home':
                    e.preventDefault();
                    this.focusTab(tabs[0]);
                    break;
                case 'End':
                    e.preventDefault();
                    this.focusTab(tabs[tabs.length - 1]);
                    break;
            }
        });
    }

    /**
     * タブにフォーカスを設定
     */
    focusTab(tab) {
        // 全てのタブのtabindexを-1に
        this.container.querySelectorAll('.category-tab').forEach(t => {
            t.tabIndex = -1;
            t.setAttribute('aria-selected', 'false');
        });
        
        // 選択されたタブのtabindexを0に
        tab.tabIndex = 0;
        tab.setAttribute('aria-selected', 'true');
        tab.focus();
    }

    /**
     * サービスをフィルタリング
     */
    filterServices(category) {
        if (category === this.activeCategory) return;

        // 前のアクティブタブを解除
        const prevActive = this.container.querySelector('.category-tab.active');
        if (prevActive) {
            prevActive.classList.remove('active');
            prevActive.setAttribute('aria-selected', 'false');
            prevActive.tabIndex = -1;
        }

        // 新しいアクティブタブを設定
        const newActive = this.container.querySelector(`[data-category="${category || ''}"]`);
        if (newActive) {
            newActive.classList.add('active');
            newActive.setAttribute('aria-selected', 'true');
            newActive.tabIndex = 0;
        }

        this.activeCategory = category;
        
        // フィルタリング結果をアナウンス
        this.announceFilterChange(category);
        
        // コールバック実行
        if (this.onFilterChange) {
            this.onFilterChange(category);
        }
    }

    /**
     * カテゴリ別サービス数を取得
     */
    getServiceCountByCategory(category) {
        return this.services.filter(service => service.category === category).length;
    }

    /**
     * サービスデータを更新
     */
    updateServices(services) {
        this.services = services || [];
        this.render();
    }

    /**
     * フィルターをリセット
     */
    resetFilter() {
        this.filterServices(null);
    }

    /**
     * 現在のアクティブカテゴリを取得
     */
    getActiveCategory() {
        return this.activeCategory;
    }

    /**
     * フィルター変更をアナウンス
     */
    announceFilterChange(category) {
        const categoryName = category ? CATEGORIES[category].name : 'すべてのサービス';
        const count = category ? this.getServiceCountByCategory(category) : this.services.length;
        const message = `${categoryName}を表示中。${count}件のサービスがあります。`;
        
        // ARIA Live領域でアナウンス
        this.createAriaLiveAnnouncement(message);
    }

    /**
     * ARIA Live領域でアナウンスを作成
     */
    createAriaLiveAnnouncement(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            if (announcement.parentNode) {
                announcement.parentNode.removeChild(announcement);
            }
        }, 1000);
    }

    /**
     * カテゴリ情報を取得
     */
    getCategoryInfo(category) {
        return CATEGORIES[category] || null;
    }

    /**
     * 利用可能なカテゴリ一覧を取得
     */
    getAvailableCategories() {
        const availableCategories = new Set();
        this.services.forEach(service => {
            availableCategories.add(service.category);
        });
        return Array.from(availableCategories);
    }

    /**
     * カテゴリの有効/無効を切り替え
     */
    toggleCategoryEnabled(category, enabled) {
        const tab = this.container.querySelector(`[data-category="${category}"]`);
        if (tab) {
            if (enabled) {
                tab.removeAttribute('disabled');
                tab.classList.remove('disabled');
            } else {
                tab.setAttribute('disabled', 'true');
                tab.classList.add('disabled');
            }
        }
    }

    /**
     * フィルター状態を保存
     */
    saveFilterState() {
        try {
            localStorage.setItem('aws-status-filter', JSON.stringify({
                activeCategory: this.activeCategory,
                timestamp: Date.now()
            }));
        } catch (error) {
            console.warn('フィルター状態の保存に失敗:', error);
        }
    }

    /**
     * フィルター状態を復元
     */
    restoreFilterState() {
        try {
            const saved = localStorage.getItem('aws-status-filter');
            if (saved) {
                const state = JSON.parse(saved);
                // 24時間以内の状態のみ復元
                if (Date.now() - state.timestamp < 24 * 60 * 60 * 1000) {
                    this.filterServices(state.activeCategory);
                }
            }
        } catch (error) {
            console.warn('フィルター状態の復元に失敗:', error);
        }
    }
}

/**
 * IncidentHistoryコンポーネント
 * 障害・メンテナンス履歴表示を担当
 */
class IncidentHistory {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            throw new Error(`IncidentHistory: 要素が見つかりません (ID: ${containerId})`);
        }
        
        this.incidents = [];
        this.currentRegion = null;
        this.sortOrder = 'desc'; // desc: 新しい順, asc: 古い順
        this.filterStatus = null; // null: 全て, 'resolved', 'investigating', etc.
        
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    /**
     * イベントリスナーを設定
     */
    setupEventListeners() {
        // ソート・フィルター用のイベントリスナーを設定
        this.container.addEventListener('click', (e) => {
            if (e.target.closest('.incident-sort-btn')) {
                this.toggleSortOrder();
            }
            
            if (e.target.closest('.incident-filter-btn')) {
                this.showFilterMenu();
            }
            
            if (e.target.closest('.incident-item')) {
                const incidentId = e.target.closest('.incident-item').dataset.incidentId;
                this.showIncidentDetails(incidentId);
            }
        });
    }

    /**
     * 障害・メンテナンス履歴を表示
     */
    renderIncidents(incidents, regionId) {
        this.incidents = incidents || [];
        this.currentRegion = regionId;
        
        if (this.incidents.length === 0) {
            this.showEmptyState();
            return;
        }

        // フィルタリングとソート
        const filteredIncidents = this.filterIncidents(this.incidents);
        const sortedIncidents = this.sortIncidents(filteredIncidents);

        const html = `
            <div class="incident-header mb-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="incident-stats">
                        <small class="text-muted">
                            ${sortedIncidents.length}件の履歴
                            ${this.filterStatus ? `(${INCIDENT_STATUS_CONFIG[this.filterStatus].label}のみ)` : ''}
                        </small>
                    </div>
                    <div class="incident-controls">
                        <button class="btn btn-sm btn-outline-secondary incident-sort-btn" 
                                title="並び順を変更" 
                                aria-label="並び順を${this.sortOrder === 'desc' ? '古い順' : '新しい順'}に変更">
                            <i class="fas fa-sort-amount-${this.sortOrder === 'desc' ? 'down' : 'up'}"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-secondary incident-filter-btn ms-1" 
                                title="フィルター" 
                                aria-label="ステータスでフィルター">
                            <i class="fas fa-filter"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="incident-list" role="log" aria-label="障害・メンテナンス履歴">
                ${sortedIncidents.map(incident => this.createIncidentCard(incident)).join('')}
            </div>
        `;

        this.container.innerHTML = html;
        
        // アクセシビリティ用のアナウンス
        this.announceIncidentUpdate(sortedIncidents.length);
    }

    /**
     * 障害カードを作成
     */
    createIncidentCard(incident) {
        const statusConfig = INCIDENT_STATUS_CONFIG[incident.status] || INCIDENT_STATUS_CONFIG.investigating;
        const startTime = DataUtils.formatJSTTime(incident.startTime);
        const duration = this.calculateDuration(incident);
        const severity = this.getSeverityDisplay(incident.severity);

        return `
            <div class="incident-item incident-${incident.status}" 
                 data-incident-id="${incident.id}"
                 role="article"
                 tabindex="0"
                 aria-label="${incident.title} - ${statusConfig.label}">
                
                <div class="incident-content">
                    <div class="incident-title-row">
                        <h6 class="incident-title mb-1">${incident.title}</h6>
                        <span class="incident-severity severity-${incident.severity}" 
                              aria-label="重要度: ${severity}">
                            ${severity}
                        </span>
                    </div>
                    
                    <div class="incident-meta mb-2">
                        <div class="incident-status-info">
                            <span class="incident-status status-${incident.status}" 
                                  role="status" 
                                  aria-label="ステータス: ${statusConfig.label}">
                                <i class="${statusConfig.icon}" aria-hidden="true"></i>
                                ${statusConfig.label}
                            </span>
                            <span class="incident-time text-muted ms-2">
                                <i class="fas fa-clock" aria-hidden="true"></i>
                                ${startTime}
                            </span>
                        </div>
                        ${duration ? `<div class="incident-duration text-muted">${duration}</div>` : ''}
                    </div>
                    
                    <div class="incident-description">
                        ${incident.description}
                    </div>
                    
                    ${incident.affectedServices && incident.affectedServices.length > 0 ? `
                        <div class="incident-services mt-2">
                            <small class="text-muted">影響サービス:</small>
                            <div class="affected-services">
                                ${incident.affectedServices.map(serviceId => {
                                    const service = DataUtils.getServiceById(serviceId);
                                    if (service) {
                                        return `
                                            <span class="service-tag">
                                                <i class="${service.icon || 'fas fa-cube'}" aria-hidden="true"></i>
                                                ${service.name}
                                            </span>
                                        `;
                                    } else {
                                        // サービスが見つからない場合のフォールバック
                                        return `
                                            <span class="service-tag">
                                                <i class="fas fa-cube" aria-hidden="true"></i>
                                                ${serviceId.toUpperCase()}
                                            </span>
                                        `;
                                    }
                                }).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
                
                <div class="incident-actions">
                    <button class="btn btn-sm btn-outline-primary" 
                            onclick="event.stopPropagation(); window.awsStatusMonitor.incidentHistory.showIncidentDetails('${incident.id}')">
                        <i class="fas fa-info-circle"></i>
                        詳細
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * 障害の継続時間を計算
     */
    calculateDuration(incident) {
        if (!incident.endTime) {
            if (incident.status === 'resolved') {
                return null; // 解決済みだが終了時刻不明
            }
            // 進行中の場合は現在時刻までの経過時間
            const now = new Date();
            const duration = now - incident.startTime;
            return this.formatDuration(duration);
        }
        
        const duration = incident.endTime - incident.startTime;
        return this.formatDuration(duration);
    }

    /**
     * 継続時間をフォーマット
     */
    formatDuration(milliseconds) {
        const minutes = Math.floor(milliseconds / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) {
            return `${days}日${hours % 24}時間`;
        } else if (hours > 0) {
            return `${hours}時間${minutes % 60}分`;
        } else {
            return `${minutes}分`;
        }
    }

    /**
     * 重要度の表示を取得
     */
    getSeverityDisplay(severity) {
        const severityMap = {
            'low': '低',
            'medium': '中',
            'high': '高',
            'critical': '緊急'
        };
        return severityMap[severity] || '不明';
    }

    /**
     * 障害をフィルタリング
     */
    filterIncidents(incidents) {
        if (!this.filterStatus) {
            return incidents;
        }
        return incidents.filter(incident => incident.status === this.filterStatus);
    }

    /**
     * 障害をソート
     */
    sortIncidents(incidents) {
        return [...incidents].sort((a, b) => {
            const timeA = a.startTime.getTime();
            const timeB = b.startTime.getTime();
            return this.sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
        });
    }

    /**
     * リージョンで障害をフィルタリング
     */
    filterIncidentsByRegion(regionId) {
        return this.incidents.filter(incident => incident.region === regionId);
    }

    /**
     * ソート順を切り替え
     */
    toggleSortOrder() {
        this.sortOrder = this.sortOrder === 'desc' ? 'asc' : 'desc';
        this.renderIncidents(this.incidents, this.currentRegion);
        
        // ソート変更をアナウンス
        const orderText = this.sortOrder === 'desc' ? '新しい順' : '古い順';
        this.announceChange(`並び順を${orderText}に変更しました`);
    }

    /**
     * フィルターメニューを表示
     */
    showFilterMenu() {
        const filterOptions = [
            { value: null, label: 'すべて' },
            { value: 'investigating', label: '調査中' },
            { value: 'monitoring', label: '監視中' },
            { value: 'resolved', label: '解決済み' }
        ];

        const menuHtml = filterOptions.map(option => `
            <button class="dropdown-item ${this.filterStatus === option.value ? 'active' : ''}" 
                    onclick="window.awsStatusMonitor.incidentHistory.setFilter('${option.value || ''}')">
                ${option.label}
                ${this.filterStatus === option.value ? '<i class="fas fa-check ms-2"></i>' : ''}
            </button>
        `).join('');

        // 簡易ドロップダウンメニューを表示
        this.showDropdownMenu(menuHtml);
    }

    /**
     * フィルターを設定
     */
    setFilter(status) {
        this.filterStatus = status || null;
        this.renderIncidents(this.incidents, this.currentRegion);
        
        // フィルター変更をアナウンス
        const filterText = status ? INCIDENT_STATUS_CONFIG[status].label : 'すべて';
        this.announceChange(`フィルターを${filterText}に設定しました`);
    }

    /**
     * 障害詳細を表示
     */
    showIncidentDetails(incidentId) {
        const incident = this.incidents.find(i => i.id === incidentId);
        if (!incident) return;

        const statusConfig = INCIDENT_STATUS_CONFIG[incident.status];
        const startTime = DataUtils.formatJSTTime(incident.startTime);
        const endTime = incident.endTime ? DataUtils.formatJSTTime(incident.endTime) : null;
        const duration = this.calculateDuration(incident);

        const detailsHtml = `
            <div class="bottom-sheet-handle"></div>
            <div class="incident-details">
                <h5 class="incident-details-title">
                    <i class="${statusConfig.icon}"></i>
                    ${incident.title}
                </h5>
                
                <div class="incident-details-meta mb-3">
                    <div class="row">
                        <div class="col-6">
                            <strong>ステータス:</strong><br>
                            <span class="incident-status status-${incident.status}">
                                <i class="${statusConfig.icon}"></i>
                                ${statusConfig.label}
                            </span>
                        </div>
                        <div class="col-6">
                            <strong>重要度:</strong><br>
                            <span class="incident-severity severity-${incident.severity}">
                                ${this.getSeverityDisplay(incident.severity)}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div class="incident-details-timeline mb-3">
                    <h6>タイムライン</h6>
                    <ul class="timeline">
                        <li>
                            <strong>開始:</strong> ${startTime}
                        </li>
                        ${endTime ? `<li><strong>終了:</strong> ${endTime}</li>` : ''}
                        ${duration ? `<li><strong>継続時間:</strong> ${duration}</li>` : ''}
                    </ul>
                </div>
                
                <div class="incident-details-description mb-3">
                    <h6>詳細</h6>
                    <p>${incident.description}</p>
                </div>
                
                ${incident.affectedServices && incident.affectedServices.length > 0 ? `
                    <div class="incident-details-services mb-3">
                        <h6>影響を受けたサービス</h6>
                        <div class="affected-services-list">
                            ${incident.affectedServices.map(serviceId => {
                                const service = DataUtils.getServiceById(serviceId);
                                if (service) {
                                    return `
                                        <div class="service-item-small">
                                            <i class="${service.icon || 'fas fa-cube'}"></i>
                                            <span>${service.name}</span>
                                            <small class="text-muted">${service.displayName}</small>
                                        </div>
                                    `;
                                } else {
                                    // サービスが見つからない場合のフォールバック
                                    return `
                                        <div class="service-item-small">
                                            <i class="fas fa-cube"></i>
                                            <span>${serviceId.toUpperCase()}</span>
                                            <small class="text-muted">不明なサービス</small>
                                        </div>
                                    `;
                                }
                            }).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <button class="btn btn-primary btn-touch w-100 mt-3" 
                        onclick="window.awsStatusMonitor.hideBottomSheet()">
                    閉じる
                </button>
            </div>
        `;

        // メインアプリのshowBottomSheetメソッドを使用
        if (window.awsStatusMonitor && window.awsStatusMonitor.showBottomSheet) {
            window.awsStatusMonitor.showBottomSheet(detailsHtml);
        }
    }

    /**
     * 空の状態を表示
     */
    showEmptyState() {
        this.container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-check-circle fa-2x text-success mb-3"></i>
                <p class="text-muted">過去7日間に障害・メンテナンス情報はありません。</p>
                <small class="text-muted">すべてのサービスが正常に動作しています。</small>
            </div>
        `;
    }

    /**
     * ドロップダウンメニューを表示
     */
    showDropdownMenu(html) {
        // 簡易実装 - 実際のプロジェクトではより堅牢な実装が必要
        const existingMenu = document.querySelector('.incident-dropdown-menu');
        if (existingMenu) {
            existingMenu.remove();
        }

        const menu = document.createElement('div');
        menu.className = 'incident-dropdown-menu dropdown-menu show';
        menu.innerHTML = html;
        menu.style.position = 'absolute';
        menu.style.zIndex = '1000';

        document.body.appendChild(menu);

        // 外側クリックで閉じる
        const closeMenu = (e) => {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        };
        setTimeout(() => document.addEventListener('click', closeMenu), 100);
    }

    /**
     * 変更をアナウンス
     */
    announceChange(message) {
        // ARIA Live領域でアナウンス
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            if (announcement.parentNode) {
                announcement.parentNode.removeChild(announcement);
            }
        }, 1000);
    }

    /**
     * 障害更新をアナウンス
     */
    announceIncidentUpdate(count) {
        const message = `障害・メンテナンス履歴を更新しました。${count}件の履歴があります。`;
        this.announceChange(message);
    }

    /**
     * 現在の障害一覧を取得
     */
    getIncidents() {
        return this.incidents;
    }

    /**
     * 特定ステータスの障害数を取得
     */
    getIncidentCountByStatus(status) {
        return this.incidents.filter(incident => incident.status === status).length;
    }

    /**
     * 進行中の障害数を取得
     */
    getActiveIncidentCount() {
        return this.incidents.filter(incident => 
            incident.status === 'investigating' || incident.status === 'monitoring'
        ).length;
    }
}

/**
 * AutoRefreshManagerクラス
 * 自動更新制御を担当
 */
class AutoRefreshManager {
    constructor(onRefresh, options = {}) {
        this.onRefresh = onRefresh;
        this.intervalId = null;
        this.refreshInterval = options.refreshInterval || 300000; // 5分 = 300,000ms
        this.isActive = false;
        this.isPaused = false;
        this.retryCount = 0;
        this.maxRetries = options.maxRetries || 3;
        this.retryDelay = options.retryDelay || 5000; // 5秒
        this.lastRefreshTime = null;
        this.refreshHistory = [];
        this.visibilityChangeHandler = null;
        
        this.init();
    }

    init() {
        this.setupVisibilityChangeListener();
        this.setupNetworkStatusListener();
        this.setupUserActivityListener();
    }

    /**
     * 自動更新を開始
     */
    startAutoRefresh() {
        if (this.isActive) {
            console.warn('自動更新は既に開始されています');
            return;
        }

        this.isActive = true;
        this.isPaused = false;
        this.scheduleNextRefresh();
        
        console.log(`自動更新を開始しました (間隔: ${this.refreshInterval / 1000}秒)`);
        this.announceRefreshStatus('自動更新を開始しました');
    }

    /**
     * 自動更新を停止
     */
    stopAutoRefresh() {
        if (!this.isActive) {
            console.warn('自動更新は既に停止されています');
            return;
        }

        this.isActive = false;
        this.clearRefreshTimer();
        
        console.log('自動更新を停止しました');
        this.announceRefreshStatus('自動更新を停止しました');
    }

    /**
     * 自動更新を一時停止
     */
    pauseAutoRefresh() {
        if (!this.isActive || this.isPaused) return;

        this.isPaused = true;
        this.clearRefreshTimer();
        
        console.log('自動更新を一時停止しました');
        this.announceRefreshStatus('自動更新を一時停止しました');
    }

    /**
     * 自動更新を再開
     */
    resumeAutoRefresh() {
        if (!this.isActive || !this.isPaused) return;

        this.isPaused = false;
        this.scheduleNextRefresh();
        
        console.log('自動更新を再開しました');
        this.announceRefreshStatus('自動更新を再開しました');
    }

    /**
     * 次の更新をスケジュール
     */
    scheduleNextRefresh() {
        if (!this.isActive || this.isPaused) return;

        this.clearRefreshTimer();
        
        this.intervalId = setTimeout(() => {
            this.performRefresh();
        }, this.refreshInterval);
    }

    /**
     * 更新タイマーをクリア
     */
    clearRefreshTimer() {
        if (this.intervalId) {
            clearTimeout(this.intervalId);
            this.intervalId = null;
        }
    }

    /**
     * 手動更新を実行
     */
    async manualRefresh() {
        console.log('手動更新を実行中...');
        
        // 自動更新タイマーをリセット
        if (this.isActive) {
            this.clearRefreshTimer();
        }
        
        try {
            await this.performRefresh(true);
            
            // 手動更新後は自動更新タイマーを再開
            if (this.isActive && !this.isPaused) {
                this.scheduleNextRefresh();
            }
            
            return { success: true };
        } catch (error) {
            console.error('手動更新エラー:', error);
            return { success: false, error };
        }
    }

    /**
     * 更新を実行
     */
    async performRefresh(isManual = false) {
        const refreshStartTime = Date.now();
        
        try {
            console.log(`${isManual ? '手動' : '自動'}更新を実行中...`);
            
            // 更新実行
            if (this.onRefresh) {
                await this.onRefresh();
            }
            
            // 成功時の処理
            this.lastRefreshTime = new Date();
            this.retryCount = 0;
            
            const refreshDuration = Date.now() - refreshStartTime;
            this.addRefreshHistory({
                timestamp: this.lastRefreshTime,
                type: isManual ? 'manual' : 'auto',
                success: true,
                duration: refreshDuration
            });
            
            console.log(`${isManual ? '手動' : '自動'}更新が完了しました (${refreshDuration}ms)`);
            
            // 次の自動更新をスケジュール
            if (!isManual && this.isActive && !this.isPaused) {
                this.scheduleNextRefresh();
            }
            
        } catch (error) {
            console.error(`${isManual ? '手動' : '自動'}更新エラー:`, error);
            
            const refreshDuration = Date.now() - refreshStartTime;
            this.addRefreshHistory({
                timestamp: new Date(),
                type: isManual ? 'manual' : 'auto',
                success: false,
                duration: refreshDuration,
                error: error.message
            });
            
            // 自動更新の場合はリトライ処理
            if (!isManual) {
                await this.handleRefreshError(error);
            } else {
                throw error;
            }
        }
    }

    /**
     * 更新エラーを処理
     */
    async handleRefreshError(error) {
        this.retryCount++;
        
        if (this.retryCount <= this.maxRetries) {
            console.log(`更新エラー - リトライ ${this.retryCount}/${this.maxRetries} (${this.retryDelay / 1000}秒後)`);
            
            // 指数バックオフでリトライ間隔を増加
            const delay = this.retryDelay * Math.pow(2, this.retryCount - 1);
            
            setTimeout(() => {
                if (this.isActive && !this.isPaused) {
                    this.performRefresh();
                }
            }, delay);
            
        } else {
            console.error(`更新エラー - 最大リトライ回数に達しました: ${error.message}`);
            this.announceRefreshStatus('更新に失敗しました。しばらく後に再試行します。');
            
            // 長い間隔で再試行
            setTimeout(() => {
                if (this.isActive && !this.isPaused) {
                    this.retryCount = 0;
                    this.scheduleNextRefresh();
                }
            }, this.refreshInterval * 2);
        }
    }

    /**
     * ページ可視性変更リスナーを設定
     */
    setupVisibilityChangeListener() {
        this.visibilityChangeHandler = () => {
            if (document.hidden) {
                // ページが非表示になった時は一時停止
                if (this.isActive && !this.isPaused) {
                    this.pauseAutoRefresh();
                    this.wasActiveBefore = true;
                }
            } else {
                // ページが表示された時は再開
                if (this.wasActiveBefore && this.isActive && this.isPaused) {
                    this.resumeAutoRefresh();
                    this.wasActiveBefore = false;
                    
                    // 長時間非表示だった場合は即座に更新
                    const timeSinceLastRefresh = this.lastRefreshTime ? 
                        Date.now() - this.lastRefreshTime.getTime() : 
                        this.refreshInterval;
                    
                    if (timeSinceLastRefresh > this.refreshInterval) {
                        this.manualRefresh();
                    }
                }
            }
        };
        
        document.addEventListener('visibilitychange', this.visibilityChangeHandler);
    }

    /**
     * ネットワーク状態リスナーを設定
     */
    setupNetworkStatusListener() {
        if ('navigator' in window && 'onLine' in navigator) {
            const handleOnline = () => {
                console.log('ネットワーク接続が復旧しました');
                if (this.isActive && this.isPaused) {
                    this.resumeAutoRefresh();
                    // 接続復旧時は即座に更新
                    this.manualRefresh();
                }
            };
            
            const handleOffline = () => {
                console.log('ネットワーク接続が切断されました');
                if (this.isActive && !this.isPaused) {
                    this.pauseAutoRefresh();
                }
            };
            
            window.addEventListener('online', handleOnline);
            window.addEventListener('offline', handleOffline);
        }
    }

    /**
     * ユーザーアクティビティリスナーを設定
     */
    setupUserActivityListener() {
        let lastActivityTime = Date.now();
        const activityThreshold = 30 * 60 * 1000; // 30分
        
        const updateActivity = () => {
            lastActivityTime = Date.now();
        };
        
        const checkActivity = () => {
            const timeSinceActivity = Date.now() - lastActivityTime;
            
            if (timeSinceActivity > activityThreshold) {
                // 長時間非アクティブの場合は更新間隔を延長
                if (this.isActive && !this.isPaused) {
                    console.log('ユーザー非アクティブのため更新間隔を延長します');
                    this.clearRefreshTimer();
                    this.intervalId = setTimeout(() => {
                        this.performRefresh();
                    }, this.refreshInterval * 2);
                }
            }
        };
        
        // ユーザーアクティビティを監視
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, updateActivity, { passive: true });
        });
        
        // 定期的にアクティビティをチェック
        setInterval(checkActivity, 5 * 60 * 1000); // 5分間隔
    }

    /**
     * 更新履歴を追加
     */
    addRefreshHistory(entry) {
        this.refreshHistory.unshift(entry);
        
        // 履歴は最新50件まで保持
        if (this.refreshHistory.length > 50) {
            this.refreshHistory = this.refreshHistory.slice(0, 50);
        }
    }

    /**
     * 更新間隔を変更
     */
    setRefreshInterval(interval) {
        if (interval < 30000) { // 最小30秒
            console.warn('更新間隔は30秒以上である必要があります');
            return false;
        }
        
        this.refreshInterval = interval;
        
        // アクティブな場合はタイマーを再設定
        if (this.isActive && !this.isPaused) {
            this.clearRefreshTimer();
            this.scheduleNextRefresh();
        }
        
        console.log(`更新間隔を${interval / 1000}秒に変更しました`);
        return true;
    }

    /**
     * 次回更新までの残り時間を取得
     */
    getTimeUntilNextRefresh() {
        if (!this.isActive || this.isPaused || !this.lastRefreshTime) {
            return null;
        }
        
        const timeSinceLastRefresh = Date.now() - this.lastRefreshTime.getTime();
        const timeUntilNext = Math.max(0, this.refreshInterval - timeSinceLastRefresh);
        
        return timeUntilNext;
    }

    /**
     * 更新状態を取得
     */
    getRefreshStatus() {
        return {
            isActive: this.isActive,
            isPaused: this.isPaused,
            refreshInterval: this.refreshInterval,
            lastRefreshTime: this.lastRefreshTime,
            retryCount: this.retryCount,
            timeUntilNextRefresh: this.getTimeUntilNextRefresh(),
            refreshHistory: this.refreshHistory.slice(0, 10) // 最新10件
        };
    }

    /**
     * 更新統計を取得
     */
    getRefreshStats() {
        const recentHistory = this.refreshHistory.slice(0, 20);
        const successCount = recentHistory.filter(h => h.success).length;
        const failureCount = recentHistory.length - successCount;
        const avgDuration = recentHistory.length > 0 ? 
            recentHistory.reduce((sum, h) => sum + h.duration, 0) / recentHistory.length : 0;
        
        return {
            totalRefreshes: this.refreshHistory.length,
            recentSuccessRate: recentHistory.length > 0 ? (successCount / recentHistory.length) * 100 : 0,
            recentFailures: failureCount,
            averageDuration: Math.round(avgDuration),
            lastRefreshTime: this.lastRefreshTime
        };
    }

    /**
     * 更新状態をアナウンス
     */
    announceRefreshStatus(message) {
        // ARIA Live領域でアナウンス
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'visually-hidden';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            if (announcement.parentNode) {
                announcement.parentNode.removeChild(announcement);
            }
        }, 1000);
    }

    /**
     * クリーンアップ
     */
    destroy() {
        this.stopAutoRefresh();
        
        if (this.visibilityChangeHandler) {
            document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
        }
        
        // イベントリスナーの削除
        window.removeEventListener('online', this.handleOnline);
        window.removeEventListener('offline', this.handleOffline);
        
        console.log('AutoRefreshManagerが破棄されました');
    }
}
/**

 * メインアプリケーションクラス
 * 全コンポーネントを統合・管理
 */
class AWSRegionStatusMonitor {
    constructor() {
        this.themeManager = new ThemeManager();
        this.dataService = new DataService();
        this.regionSelector = null;
        this.serviceDisplay = null;
        this.categoryFilter = null;
        this.incidentHistory = null;
        this.autoRefreshManager = null;
        this.layoutManager = null;
        this.currentRegion = 'ap-northeast-1';
        
        // 非同期初期化を実行
        this.init().catch(error => {
            console.error('アプリケーション初期化エラー:', error);
            this.showGlobalError('アプリケーションの初期化に失敗しました');
        });
    }

    async init() {
        try {
            console.log('アプリケーション初期化を開始します...');
            
            // コンポーネント初期化
            console.log('コンポーネントを初期化中...');
            this.initializeComponents();
            console.log('コンポーネント初期化完了');
            
            // フィルター状態を復元（コンポーネント初期化後）
            if (this.categoryFilter && typeof this.categoryFilter.restoreFilterState === 'function') {
                console.log('フィルター状態を復元中...');
                this.categoryFilter.restoreFilterState();
                console.log('フィルター状態復元完了');
            }
            
            // 初期データ読み込み
            console.log('初期データを読み込み中...');
            await this.loadInitialData();
            console.log('初期データ読み込み完了');
            
            // イベントリスナー設定
            console.log('イベントリスナーを設定中...');
            this.setupEventListeners();
            console.log('イベントリスナー設定完了');
            
            // 最終更新時刻を表示
            console.log('最終更新時刻を更新中...');
            this.updateLastUpdateTime();
            console.log('最終更新時刻更新完了');
            
            // パフォーマンス最適化を実行
            console.log('パフォーマンス最適化を実行中...');
            this.optimizePerformance();
            console.log('パフォーマンス最適化完了');
            
            // 自動更新を開始
            if (this.autoRefreshManager && typeof this.autoRefreshManager.startAutoRefresh === 'function') {
                console.log('自動更新を開始中...');
                this.autoRefreshManager.startAutoRefresh();
                console.log('自動更新開始完了');
            }
            
            console.log('AWS リージョンステータス監視アプリが初期化されました');
        } catch (error) {
            console.error('アプリケーション初期化エラー:', error);
            console.error('エラースタック:', error.stack);
            this.showGlobalError(`アプリケーションの初期化に失敗しました: ${error.message}`);
        }
    }

    /**
     * コンポーネントを初期化
     */
    initializeComponents() {
        try {
            // ResponsiveLayoutManagerを初期化
            console.log('ResponsiveLayoutManagerを初期化中...');
            this.layoutManager = new ResponsiveLayoutManager();
            console.log('ResponsiveLayoutManager初期化完了');
            
            // RegionSelectorを初期化
            console.log('RegionSelectorを初期化中...');
            this.regionSelector = new RegionSelector('regionSelector', (regionId) => {
                this.onRegionChange(regionId);
            });
            console.log('RegionSelector初期化完了');

            // ServiceStatusDisplayを初期化
            console.log('ServiceStatusDisplayを初期化中...');
            this.serviceDisplay = new ServiceStatusDisplay('statusContainer');
            console.log('ServiceStatusDisplay初期化完了');
            
            // ServiceCategoryFilterを初期化
            console.log('ServiceCategoryFilterを初期化中...');
            this.categoryFilter = new ServiceCategoryFilter('categoryFilterContainer', (category) => {
                this.onCategoryChange(category);
            });
            console.log('ServiceCategoryFilter初期化完了');
            
            // IncidentHistoryを初期化
            console.log('IncidentHistoryを初期化中...');
            this.incidentHistory = new IncidentHistory('incidentsContainer');
            console.log('IncidentHistory初期化完了');
        
            // AutoRefreshManagerを初期化
            console.log('AutoRefreshManagerを初期化中...');
            this.autoRefreshManager = new AutoRefreshManager(
                () => this.performAutoRefresh(),
                {
                    refreshInterval: 300000, // 5分
                    maxRetries: 3,
                    retryDelay: 5000
                }
            );
            console.log('AutoRefreshManager初期化完了');
            
            // タッチフレンドリーUIを初期化
            console.log('タッチフレンドリーUIを初期化中...');
            this.initializeTouchUI();
            console.log('タッチフレンドリーUI初期化完了');
            
            // アクセシビリティ機能を初期化
            console.log('アクセシビリティ機能を初期化中...');
            this.initializeAccessibility();
            console.log('アクセシビリティ機能初期化完了');
            
            // 統合テスト機能を初期化（開発環境のみ）
            console.log('統合テスト機能を初期化中...');
            this.initializeIntegrationTests();
            console.log('統合テスト機能初期化完了');
            
        } catch (error) {
            console.error('コンポーネント初期化エラー:', error);
            console.error('エラースタック:', error.stack);
            throw new Error(`コンポーネント初期化に失敗しました: ${error.message}`);
        }
    }

    /**
     * 初期データを読み込み
     */
    async loadInitialData() {
        await this.loadRegionData(this.currentRegion);
    }

    /**
     * イベントリスナーを設定
     */
    setupEventListeners() {
        // 更新ボタン
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.refreshData();
            });
        }

        // ウィンドウリサイズ対応
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    /**
     * リージョン変更時の処理
     */
    async onRegionChange(regionId) {
        this.currentRegion = regionId;
        await this.loadRegionData(regionId);
        this.updateAlertSummary();
    }

    /**
     * 指定リージョンのデータを読み込み
     */
    async loadRegionData(regionId) {
        console.log(`loadRegionData開始: regionId=${regionId}`);
        try {
            console.log('ローディング表示を開始');
            this.serviceDisplay.showLoading();
            
            console.log('サービスステータスを取得中...');
            // サービスステータスを取得
            const services = await this.dataService.fetchAllServicesStatus(regionId);
            console.log(`取得したサービス数: ${services.length}`);
            
            console.log('カテゴリフィルターのサービスデータを更新中...');
            // カテゴリフィルターのサービスデータを更新
            this.categoryFilter.updateServices(services);
            
            console.log('サービス表示を更新中...');
            // 現在のフィルター状態に応じて表示
            const activeCategory = this.categoryFilter.getActiveCategory();
            if (activeCategory) {
                console.log(`アクティブカテゴリでフィルタリング: ${activeCategory}`);
                this.serviceDisplay.filterByCategory(activeCategory);
            } else {
                console.log('カテゴリ別にサービスを表示');
                this.serviceDisplay.renderServicesByCategory(services);
            }
            
            console.log('障害・メンテナンス履歴を読み込み中...');
            // 障害・メンテナンス履歴を読み込み
            await this.loadIncidentHistory(regionId);
            
            console.log('アラートサマリーを更新中...');
            // アラートサマリーを更新
            this.updateAlertSummary(services);
            
            console.log('最終更新時刻を更新中...');
            // 最終更新時刻を更新
            this.updateLastUpdateTime();
            
            console.log('loadRegionData完了');
        } catch (error) {
            console.error('リージョンデータ読み込みエラー:', error);
            console.error('エラースタック:', error.stack);
            this.serviceDisplay.showError('データの読み込みに失敗しました');
        }
    }

    /**
     * カテゴリ変更時の処理
     */
    onCategoryChange(category) {
        // サービス表示をフィルタリング
        this.serviceDisplay.filterByCategory(category);
        
        // フィルター状態を保存
        this.categoryFilter.saveFilterState();
        
        // アラートサマリーを更新（フィルター後のサービスで）
        const displayedServices = this.serviceDisplay.getDisplayedServices();
        this.updateAlertSummary(displayedServices);
    }

    /**
     * 障害・メンテナンス履歴を読み込み
     */
    async loadIncidentHistory(regionId) {
        try {
            const incidents = await this.dataService.fetchIncidents(regionId);
            this.incidentHistory.renderIncidents(incidents, regionId);
        } catch (error) {
            console.error('障害履歴読み込みエラー:', error);
            // エラー時は空の状態を表示
            this.incidentHistory.showEmptyState();
        }
    }

    /**
     * データを手動更新
     */
    async refreshData() {
        try {
            const result = await this.autoRefreshManager.manualRefresh();
            
            if (result.success) {
                this.showTemporaryMessage('データを更新しました', 'success');
                this.announceStatusUpdate('データの更新が完了しました');
            } else {
                throw result.error;
            }
            
        } catch (error) {
            console.error('手動更新エラー:', error);
            this.showTemporaryMessage('データの更新に失敗しました', 'error');
            this.announceError('データの更新に失敗しました');
            this.handleRefreshError(error);
        }
    }

    /**
     * 自動更新を実行
     */
    async performAutoRefresh() {
        const refreshBtn = document.getElementById('refreshBtn');
        const refreshIcon = refreshBtn?.querySelector('i');
        
        try {
            // 更新状態の表示
            this.showRefreshIndicator(true);
            if (refreshIcon) {
                refreshIcon.classList.add('refresh-animation');
            }
            
            // キャッシュをクリア
            this.dataService.clearCache();
            
            // データを再読み込み
            await this.loadRegionData(this.currentRegion);
            
            // 成功時の処理
            this.hideRefreshIndicator();
            this.updateRefreshStatus('success');
            
        } catch (error) {
            console.error('自動更新エラー:', error);
            this.hideRefreshIndicator();
            this.updateRefreshStatus('error', error.message);
            throw error; // AutoRefreshManagerのエラーハンドリングに委ねる
            
        } finally {
            if (refreshIcon) {
                refreshIcon.classList.remove('refresh-animation');
            }
        }
    }

    /**
     * アラートサマリーを更新
     */
    updateAlertSummary(services = null) {
        if (!services) return;
        
        // 問題のあるサービスを分類
        const problemServices = this.categorizeProblems(services);
        
        // ヘッダーのアラートサマリーを更新
        this.updateHeaderAlert(problemServices);
        
        // 詳細なアラート表示を更新
        this.updateDetailedAlerts(problemServices);
        
        // ページタイトルにアラート情報を追加
        this.updatePageTitle(problemServices);
        
        // ファビコンを更新
        this.updateFavicon(problemServices);
    }

    /**
     * 問題のあるサービスを分類
     */
    categorizeProblems(services) {
        const outageServices = services.filter(service => service.status === 'outage');
        const degradedServices = services.filter(service => service.status === 'degraded');
        const limitedServices = services.filter(service => service.availability === 'limited');
        
        return {
            outage: outageServices,
            degraded: degradedServices,
            limited: limitedServices,
            total: outageServices.length + degradedServices.length,
            hasProblems: outageServices.length > 0 || degradedServices.length > 0,
            hasCritical: outageServices.length > 0,
            severity: this.calculateSeverity(outageServices.length, degradedServices.length)
        };
    }

    /**
     * 問題の重要度を計算
     */
    calculateSeverity(outageCount, degradedCount) {
        if (outageCount >= 3) return 'critical';
        if (outageCount >= 1) return 'high';
        if (degradedCount >= 5) return 'medium';
        if (degradedCount >= 1) return 'low';
        return 'none';
    }

    /**
     * ヘッダーのアラート表示を更新
     */
    updateHeaderAlert(problemServices) {
        const alertSummary = document.getElementById('alertSummary');
        const alertCount = document.getElementById('alertCount');
        
        if (!alertSummary || !alertCount) return;
        
        if (problemServices.hasProblems) {
            alertCount.textContent = problemServices.total;
            alertSummary.classList.remove('d-none');
            
            // 重要度に応じてスタイルを変更
            alertSummary.className = `alert-summary severity-${problemServices.severity}`;
            
            // アイコンを重要度に応じて変更
            const icon = alertSummary.querySelector('i');
            if (icon) {
                icon.className = this.getAlertIcon(problemServices.severity);
            }
            
            // ツールチップを追加
            const tooltipText = this.generateAlertTooltip(problemServices);
            alertSummary.title = tooltipText;
            alertSummary.setAttribute('aria-label', tooltipText);
            
        } else {
            alertSummary.classList.add('d-none');
        }
    }

    /**
     * 詳細なアラート表示を更新
     */
    updateDetailedAlerts(problemServices) {
        // 既存の詳細アラートを削除
        const existingAlert = document.querySelector('.detailed-alert');
        if (existingAlert) {
            existingAlert.remove();
        }
        
        if (!problemServices.hasProblems) return;
        
        // 詳細アラートを作成
        const detailedAlert = this.createDetailedAlert(problemServices);
        
        // ヘッダーの下に挿入
        const header = document.querySelector('header');
        if (header && header.nextSibling) {
            header.parentNode.insertBefore(detailedAlert, header.nextSibling);
        }
    }

    /**
     * 詳細アラートを作成
     */
    createDetailedAlert(problemServices) {
        const alert = document.createElement('div');
        alert.className = `detailed-alert alert-${problemServices.severity}`;
        
        const alertContent = `
            <div class="detailed-alert-content">
                <div class="alert-icon">
                    <i class="${this.getAlertIcon(problemServices.severity)}"></i>
                </div>
                <div class="alert-text">
                    <div class="alert-title">
                        ${this.getAlertTitle(problemServices)}
                    </div>
                    <div class="alert-description">
                        ${this.getAlertDescription(problemServices)}
                    </div>
                </div>
                <div class="alert-actions">
                    <button class="btn btn-sm btn-outline-light" onclick="this.parentElement.parentElement.parentElement.remove()">
                        <i class="fas fa-times"></i>
                        ${t('app.close')}
                    </button>
                </div>
            </div>
            <div class="alert-services">
                ${this.generateAffectedServicesList(problemServices)}
            </div>
        `;
        
        alert.innerHTML = alertContent;
        
        // アニメーション効果
        alert.style.opacity = '0';
        alert.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            alert.style.transition = 'all 0.3s ease';
            alert.style.opacity = '1';
            alert.style.transform = 'translateY(0)';
        }, 100);
        
        return alert;
    }

    /**
     * アラートアイコンを取得
     */
    getAlertIcon(severity) {
        const icons = {
            critical: 'fas fa-exclamation-triangle',
            high: 'fas fa-exclamation-circle',
            medium: 'fas fa-exclamation',
            low: 'fas fa-info-circle',
            none: 'fas fa-check-circle'
        };
        return icons[severity] || icons.none;
    }

    /**
     * アラートタイトルを取得
     */
    getAlertTitle(problemServices) {
        if (problemServices.outage.length > 0) {
            return t('alert.outage.title', { count: problemServices.outage.length });
        } else if (problemServices.degraded.length > 0) {
            return t('alert.degraded.title', { count: problemServices.degraded.length });
        }
        return t('alert.no.problems');
    }

    /**
     * アラート説明を取得
     */
    getAlertDescription(problemServices) {
        const descriptions = [];
        
        if (problemServices.outage.length > 0) {
            descriptions.push(t('alert.outage.desc', { count: problemServices.outage.length }));
        }
        
        if (problemServices.degraded.length > 0) {
            descriptions.push(t('alert.degraded.desc', { count: problemServices.degraded.length }));
        }
        
        return descriptions.join(' ');
    }

    /**
     * アラートツールチップを生成
     */
    generateAlertTooltip(problemServices) {
        const parts = [];
        
        if (problemServices.outage.length > 0) {
            parts.push(`${t('status.outage')}: ${problemServices.outage.length}件`);
        }
        
        if (problemServices.degraded.length > 0) {
            parts.push(`${t('status.degraded')}: ${problemServices.degraded.length}件`);
        }
        
        return parts.join(', ');
    }

    /**
     * 影響を受けたサービス一覧を生成
     */
    generateAffectedServicesList(problemServices) {
        const allProblems = [...problemServices.outage, ...problemServices.degraded];
        
        if (allProblems.length === 0) return '';
        
        const servicesList = allProblems.slice(0, 6).map(service => {
            const statusClass = service.status === 'outage' ? 'text-danger' : 'text-warning';
            return `
                <span class="affected-service ${statusClass}">
                    <i class="${service.icon}"></i>
                    ${service.name}
                </span>
            `;
        }).join('');
        
        const moreCount = allProblems.length - 6;
        const moreText = moreCount > 0 ? `<span class="more-services">他${moreCount}件</span>` : '';
        
        return `
            <div class="affected-services-list">
                <small class="text-muted">${t('incident.affected.services')}:</small>
                <div class="services-tags">
                    ${servicesList}
                    ${moreText}
                </div>
            </div>
        `;
    }

    /**
     * ページタイトルを更新
     */
    updatePageTitle(problemServices) {
        const baseTitle = t('app.title');
        
        if (problemServices.hasProblems) {
            const alertText = problemServices.hasCritical ? 
                `⚠️ ${problemServices.total}件の問題` : 
                `⚠ ${problemServices.total}件の問題`;
            document.title = `${alertText} - ${baseTitle}`;
        } else {
            document.title = baseTitle;
        }
    }

    /**
     * ファビコンを更新
     */
    updateFavicon(problemServices) {
        let faviconUrl = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">☁️</text></svg>';
        
        if (problemServices.hasCritical) {
            faviconUrl = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🔴</text></svg>';
        } else if (problemServices.hasProblems) {
            faviconUrl = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🟡</text></svg>';
        }
        
        // 既存のファビコンを更新
        let favicon = document.querySelector('link[rel="icon"]');
        if (!favicon) {
            favicon = document.createElement('link');
            favicon.rel = 'icon';
            document.head.appendChild(favicon);
        }
        favicon.href = faviconUrl;
    }

    /**
     * アラート通知を表示
     */
    showAlertNotification(problemServices) {
        // ブラウザ通知が許可されている場合
        if (Notification.permission === 'granted') {
            const title = this.getAlertTitle(problemServices);
            const body = this.getAlertDescription(problemServices);
            
            const notification = new Notification(title, {
                body: body,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: 'aws-status-alert',
                renotify: true
            });
            
            // 5秒後に自動的に閉じる
            setTimeout(() => notification.close(), 5000);
        }
    }

    /**
     * 通知許可を要求
     */
    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.showTemporaryMessage(t('notification.enabled'), 'success');
                }
            });
        }
    }

    /**
     * ステータス変更アニメーションを実行
     */
    animateStatusChange(serviceElement, oldStatus, newStatus) {
        if (!serviceElement) return;
        
        const statusBadge = serviceElement.querySelector('.status-badge');
        if (!statusBadge) return;
        
        // 変更アニメーションを追加
        statusBadge.classList.add('status-changing');
        
        // パルス効果を追加
        if (newStatus === 'outage') {
            statusBadge.classList.add('pulse-danger');
        } else if (newStatus === 'degraded') {
            statusBadge.classList.add('pulse-warning');
        }
        
        // サービスカード全体にも効果を追加
        serviceElement.classList.add('status-updated');
        
        // アニメーションを一定時間後に削除
        setTimeout(() => {
            statusBadge.classList.remove('status-changing', 'pulse-danger', 'pulse-warning');
            serviceElement.classList.remove('status-updated');
        }, 2000);
    }

    /**
     * 新しい問題の発生をアニメーション表示
     */
    animateNewProblem(serviceElement) {
        if (!serviceElement) return;
        
        // 注意を引くアニメーション
        serviceElement.classList.add('new-problem');
        
        // 振動効果（対応ブラウザのみ）
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
        
        // アニメーションを削除
        setTimeout(() => {
            serviceElement.classList.remove('new-problem');
        }, 3000);
    }

    /**
     * 問題解決のアニメーション表示
     */
    animateProblemResolved(serviceElement) {
        if (!serviceElement) return;
        
        // 解決アニメーション
        serviceElement.classList.add('problem-resolved');
        
        // 成功効果
        const successIcon = document.createElement('div');
        successIcon.className = 'success-overlay';
        successIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
        
        serviceElement.style.position = 'relative';
        serviceElement.appendChild(successIcon);
        
        // アニメーション後にクリーンアップ
        setTimeout(() => {
            serviceElement.classList.remove('problem-resolved');
            if (successIcon.parentNode) {
                successIcon.parentNode.removeChild(successIcon);
            }
        }, 2000);
    }

    /**
     * ローディング状態のアニメーション
     */
    showLoadingAnimation(element) {
        if (!element) return;
        
        element.classList.add('loading-shimmer');
        
        // シマー効果を追加
        const shimmer = document.createElement('div');
        shimmer.className = 'shimmer-overlay';
        element.style.position = 'relative';
        element.appendChild(shimmer);
        
        return () => {
            element.classList.remove('loading-shimmer');
            if (shimmer.parentNode) {
                shimmer.parentNode.removeChild(shimmer);
            }
        };
    }

    /**
     * カウントアップアニメーション
     */
    animateCountUp(element, startValue, endValue, duration = 1000) {
        if (!element) return;
        
        const startTime = performance.now();
        const difference = endValue - startValue;
        
        const updateCount = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // イージング関数（ease-out）
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(startValue + (difference * easeOut));
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(updateCount);
            }
        };
        
        requestAnimationFrame(updateCount);
    }

    /**
     * ステータス変更の検出と通知
     */
    detectStatusChanges(oldServices, newServices) {
        if (!oldServices || !newServices) return;
        
        const changes = [];
        
        newServices.forEach(newService => {
            const oldService = oldServices.find(s => s.id === newService.id);
            
            if (oldService && oldService.status !== newService.status) {
                changes.push({
                    service: newService,
                    oldStatus: oldService.status,
                    newStatus: newService.status,
                    isWorsening: this.isStatusWorsening(oldService.status, newService.status),
                    isImproving: this.isStatusImproving(oldService.status, newService.status)
                });
            }
        });
        
        // 変更をアニメーション表示
        changes.forEach(change => {
            const serviceElement = document.querySelector(`[data-service="${change.service.id}"]`);
            
            if (change.isWorsening) {
                this.animateNewProblem(serviceElement);
            } else if (change.isImproving) {
                this.animateProblemResolved(serviceElement);
            }
            
            this.animateStatusChange(serviceElement, change.oldStatus, change.newStatus);
        });
        
        // 重要な変更があれば通知
        const criticalChanges = changes.filter(c => c.isWorsening && c.newStatus === 'outage');
        if (criticalChanges.length > 0) {
            this.showCriticalAlert(criticalChanges);
        }
        
        return changes;
    }

    /**
     * ステータスが悪化しているかチェック
     */
    isStatusWorsening(oldStatus, newStatus) {
        const statusPriority = {
            'operational': 0,
            'degraded': 1,
            'outage': 2
        };
        
        return statusPriority[newStatus] > statusPriority[oldStatus];
    }

    /**
     * ステータスが改善しているかチェック
     */
    isStatusImproving(oldStatus, newStatus) {
        const statusPriority = {
            'operational': 0,
            'degraded': 1,
            'outage': 2
        };
        
        return statusPriority[newStatus] < statusPriority[oldStatus];
    }

    /**
     * 緊急アラートを表示
     */
    showCriticalAlert(criticalChanges) {
        const alertElement = document.createElement('div');
        alertElement.className = 'critical-alert-overlay';
        
        const serviceNames = criticalChanges.map(c => c.service.name).join(', ');
        
        alertElement.innerHTML = `
            <div class="critical-alert-content">
                <div class="critical-alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="critical-alert-text">
                    <h4>緊急: サービス障害が発生しました</h4>
                    <p>${serviceNames}で障害が発生しています。</p>
                </div>
                <div class="critical-alert-actions">
                    <button class="btn btn-light" onclick="this.parentElement.parentElement.parentElement.remove()">
                        確認
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(alertElement);
        
        // フェードイン効果
        setTimeout(() => {
            alertElement.classList.add('show');
        }, 100);
        
        // 振動フィードバック
        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200, 100, 200]);
        }
        
        // 音声通知（ユーザーが許可している場合）
        this.playAlertSound();
        
        // 10秒後に自動的に閉じる
        setTimeout(() => {
            if (alertElement.parentNode) {
                alertElement.classList.remove('show');
                setTimeout(() => {
                    if (alertElement.parentNode) {
                        alertElement.parentNode.removeChild(alertElement);
                    }
                }, 300);
            }
        }, 10000);
    }

    /**
     * アラート音を再生
     */
    playAlertSound() {
        try {
            // Web Audio APIを使用してアラート音を生成
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.warn('アラート音の再生に失敗しました:', error);
        }
    }

    /**
     * パフォーマンス監視とアニメーション最適化
     */
    optimizeAnimations() {
        // Intersection Observer を使用してビューポート外の要素のアニメーションを停止
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-viewport');
                } else {
                    entry.target.classList.remove('in-viewport');
                }
            });
        });
        
        // すべてのサービスアイテムを監視
        document.querySelectorAll('.service-item').forEach(item => {
            observer.observe(item);
        });
        
        // 動きを減らす設定の確認
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.body.classList.add('reduced-motion');
        }
    }

    /**
     * 最終更新時刻を更新
     */
    updateLastUpdateTime() {
        const timeElement = document.getElementById('lastUpdateTime');
        if (timeElement) {
            const now = new Date();
            timeElement.textContent = i18n.formatDate(now, { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit'
            });
            timeElement.title = i18n.formatDate(now, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        }
    }

    /**
     * タッチフレンドリーUIを初期化
     */
    initializeTouchUI() {
        // タッチデバイスの検出
        this.detectTouchDevice();
        
        // タッチイベントの設定
        this.setupTouchEvents();
        
        // 振動フィードバックの設定
        this.setupHapticFeedback();
        
        // スワイプジェスチャーの設定
        this.setupSwipeGestures();
    }

    /**
     * タッチデバイスを検出
     */
    detectTouchDevice() {
        const isTouchDevice = 'ontouchstart' in window || 
                             navigator.maxTouchPoints > 0 || 
                             navigator.msMaxTouchPoints > 0;

        if (isTouchDevice) {
            document.body.classList.add('touch-device');
            this.isTouchDevice = true;
        } else {
            this.isTouchDevice = false;
        }
    }

    /**
     * タッチイベントを設定
     */
    setupTouchEvents() {
        if (!this.isTouchDevice) return;

        // タッチリップル効果
        document.addEventListener('touchstart', (e) => {
            const button = e.target.closest('.btn-touch');
            if (button) {
                this.createRippleEffect(button, e);
            }
        });

        // 長押し検出
        let longPressTimer;
        document.addEventListener('touchstart', (e) => {
            const element = e.target.closest('.service-item');
            if (element) {
                longPressTimer = setTimeout(() => {
                    this.handleLongPress(element, e);
                }, 500);
            }
        });

        document.addEventListener('touchend', () => {
            clearTimeout(longPressTimer);
        });

        document.addEventListener('touchmove', () => {
            clearTimeout(longPressTimer);
        });
    }

    /**
     * リップル効果を作成
     */
    createRippleEffect(button, event) {
        const rect = button.getBoundingClientRect();
        const touch = event.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: scale(0);
            animation: ripple 0.6s linear;
            left: ${x - 10}px;
            top: ${y - 10}px;
            width: 20px;
            height: 20px;
            pointer-events: none;
        `;

        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);

        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }

    /**
     * 長押し処理
     */
    handleLongPress(element, event) {
        if (this.isTouchDevice && navigator.vibrate) {
            navigator.vibrate(50); // 50ms振動
        }

        // サービス詳細情報を表示（例）
        const serviceId = element.dataset.service;
        if (serviceId) {
            this.showServiceDetails(serviceId);
        }
    }

    /**
     * 振動フィードバックを設定
     */
    setupHapticFeedback() {
        if (!this.isTouchDevice || !navigator.vibrate) return;

        // ボタンタップ時の軽い振動
        document.addEventListener('touchstart', (e) => {
            const button = e.target.closest('button, .btn');
            if (button && !button.disabled) {
                navigator.vibrate(10); // 10ms軽い振動
            }
        });

        // エラー時の振動
        window.addEventListener('error', () => {
            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100]); // エラーパターン
            }
        });
    }

    /**
     * スワイプジェスチャーを設定
     */
    setupSwipeGestures() {
        if (!this.isTouchDevice) return;

        let startX, startY, startTime;
        const threshold = 50; // スワイプ判定の最小距離
        const timeThreshold = 300; // スワイプ判定の最大時間

        document.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            startTime = Date.now();
        });

        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;

            const touch = e.changedTouches[0];
            const endX = touch.clientX;
            const endY = touch.clientY;
            const endTime = Date.now();

            const deltaX = endX - startX;
            const deltaY = endY - startY;
            const deltaTime = endTime - startTime;

            // 時間チェック
            if (deltaTime > timeThreshold) return;

            // 距離チェック
            if (Math.abs(deltaX) > threshold && Math.abs(deltaX) > Math.abs(deltaY)) {
                if (deltaX > 0) {
                    this.handleSwipeRight();
                } else {
                    this.handleSwipeLeft();
                }
            } else if (Math.abs(deltaY) > threshold && Math.abs(deltaY) > Math.abs(deltaX)) {
                if (deltaY > 0) {
                    this.handleSwipeDown();
                } else {
                    this.handleSwipeUp();
                }
            }

            startX = startY = null;
        });
    }

    /**
     * 右スワイプ処理
     */
    handleSwipeRight() {
        // 前のリージョンに切り替え
        const regions = REGIONS;
        const currentIndex = regions.findIndex(r => r.id === this.currentRegion);
        if (currentIndex > 0) {
            const prevRegion = regions[currentIndex - 1];
            this.regionSelector.selectRegion(prevRegion.id);
        }
    }

    /**
     * 左スワイプ処理
     */
    handleSwipeLeft() {
        // 次のリージョンに切り替え
        const regions = REGIONS;
        const currentIndex = regions.findIndex(r => r.id === this.currentRegion);
        if (currentIndex < regions.length - 1) {
            const nextRegion = regions[currentIndex + 1];
            this.regionSelector.selectRegion(nextRegion.id);
        }
    }

    /**
     * 上スワイプ処理
     */
    handleSwipeUp() {
        // ページトップにスクロール
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /**
     * 下スワイプ処理
     */
    handleSwipeDown() {
        // データを更新
        this.refreshData();
    }

    /**
     * サービス詳細情報を表示
     */
    showServiceDetails(serviceId) {
        const service = DataUtils.getServiceById(serviceId);
        if (!service) return;

        // ボトムシートで詳細情報を表示
        this.showBottomSheet(`
            <div class="bottom-sheet-handle"></div>
            <h5><i class="${service.icon}"></i> ${service.name}</h5>
            <p class="text-muted">${service.displayName}</p>
            <p><strong>カテゴリ:</strong> ${CATEGORIES[service.category].name}</p>
            <p><strong>現在のリージョン:</strong> ${DataUtils.getRegionById(this.currentRegion).name}</p>
            <button class="btn btn-primary btn-touch w-100 mt-3" onclick="window.awsStatusMonitor.hideBottomSheet()">
                閉じる
            </button>
        `);
    }

    /**
     * ボトムシートを表示
     */
    showBottomSheet(content) {
        // オーバーレイを作成
        const overlay = document.createElement('div');
        overlay.className = 'touch-overlay';
        overlay.onclick = () => this.hideBottomSheet();

        // ボトムシートを作成
        const bottomSheet = document.createElement('div');
        bottomSheet.className = 'bottom-sheet';
        bottomSheet.innerHTML = content;

        document.body.appendChild(overlay);
        document.body.appendChild(bottomSheet);

        // アニメーション表示
        setTimeout(() => {
            overlay.classList.add('show');
            bottomSheet.classList.add('show');
        }, 10);

        this.currentBottomSheet = { overlay, bottomSheet };
    }

    /**
     * ボトムシートを非表示
     */
    hideBottomSheet() {
        if (!this.currentBottomSheet) return;

        const { overlay, bottomSheet } = this.currentBottomSheet;

        overlay.classList.remove('show');
        bottomSheet.classList.remove('show');

        setTimeout(() => {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            if (bottomSheet.parentNode) bottomSheet.parentNode.removeChild(bottomSheet);
        }, 300);

        this.currentBottomSheet = null;
    }

    /**
     * スナックバーを表示
     */
    showSnackbar(message, duration = 3000) {
        const snackbar = document.createElement('div');
        snackbar.className = 'snackbar';
        snackbar.textContent = message;

        document.body.appendChild(snackbar);

        setTimeout(() => snackbar.classList.add('show'), 10);

        setTimeout(() => {
            snackbar.classList.remove('show');
            setTimeout(() => {
                if (snackbar.parentNode) {
                    snackbar.parentNode.removeChild(snackbar);
                }
            }, 300);
        }, duration);
    }

    /**
     * アクセシビリティ機能を初期化
     */
    initializeAccessibility() {
        // キーボードナビゲーションの検出
        this.setupKeyboardDetection();
        
        // フォーカス管理
        this.setupFocusManagement();
        
        // ARIA Live領域の管理
        this.setupAriaLive();
        
        // ショートカットキーの設定
        this.setupKeyboardShortcuts();
    }

    /**
     * キーボード使用の検出
     */
    setupKeyboardDetection() {
        let isUsingKeyboard = false;

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                isUsingKeyboard = true;
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            isUsingKeyboard = false;
            document.body.classList.remove('keyboard-navigation');
        });
    }

    /**
     * フォーカス管理を設定
     */
    setupFocusManagement() {
        // サービスカードのキーボードナビゲーション
        document.addEventListener('keydown', (e) => {
            const serviceItem = e.target.closest('.service-item');
            if (!serviceItem) return;

            switch (e.key) {
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    // サービス詳細を表示
                    const serviceId = serviceItem.dataset.service;
                    if (serviceId) {
                        this.showServiceDetails(serviceId);
                    }
                    break;
                case 'Escape':
                    // フォーカスを外す
                    serviceItem.blur();
                    break;
            }
        });

        // モーダル・ボトムシートのフォーカストラップ
        this.setupFocusTrap();
    }

    /**
     * フォーカストラップを設定
     */
    setupFocusTrap() {
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;

            const bottomSheet = document.querySelector('.bottom-sheet.show');
            if (!bottomSheet) return;

            const focusableElements = bottomSheet.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );

            if (focusableElements.length === 0) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }

    /**
     * ARIA Live領域を設定
     */
    setupAriaLive() {
        // ステータス更新のアナウンス
        this.statusAnnouncer = this.createAriaLiveRegion('polite');
        
        // エラーのアナウンス
        this.errorAnnouncer = this.createAriaLiveRegion('assertive');
    }

    /**
     * ARIA Live領域を作成
     */
    createAriaLiveRegion(politeness) {
        const region = document.createElement('div');
        region.setAttribute('aria-live', politeness);
        region.setAttribute('aria-atomic', 'true');
        region.className = 'visually-hidden';
        document.body.appendChild(region);
        return region;
    }

    /**
     * ステータス変更をアナウンス
     */
    announceStatusUpdate(message) {
        if (this.statusAnnouncer) {
            this.statusAnnouncer.textContent = message;
        }
    }

    /**
     * エラーをアナウンス
     */
    announceError(message) {
        if (this.errorAnnouncer) {
            this.errorAnnouncer.textContent = message;
        }
    }

    /**
     * キーボードショートカットを設定
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + R: データ更新
            if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
                e.preventDefault();
                this.refreshData();
                this.announceStatusUpdate('データを更新しています');
            }

            // Ctrl/Cmd + 1-3: リージョン切り替え
            if ((e.ctrlKey || e.metaKey) && ['1', '2', '3'].includes(e.key)) {
                e.preventDefault();
                const regionIndex = parseInt(e.key) - 1;
                if (REGIONS[regionIndex]) {
                    this.regionSelector.selectRegion(REGIONS[regionIndex].id);
                }
            }

            // Escape: モーダル・ボトムシートを閉じる
            if (e.key === 'Escape') {
                this.hideBottomSheet();
            }

            // F1: ヘルプ表示
            if (e.key === 'F1') {
                e.preventDefault();
                this.showKeyboardHelp();
            }
        });
    }

    /**
     * キーボードヘルプを表示
     */
    showKeyboardHelp() {
        const helpContent = `
            <div class="bottom-sheet-handle"></div>
            <h5><i class="fas fa-keyboard"></i> キーボードショートカット</h5>
            <div class="keyboard-help-content">
                <h6>基本操作</h6>
                <ul>
                    <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: 要素間の移動</li>
                    <li><kbd>Enter</kbd> / <kbd>Space</kbd>: ボタンの実行、詳細表示</li>
                    <li><kbd>Escape</kbd>: モーダルを閉じる</li>
                </ul>
                
                <h6>リージョン選択</h6>
                <ul>
                    <li><kbd>↑</kbd> / <kbd>↓</kbd>: リージョン間の移動</li>
                    <li><kbd>Ctrl+1</kbd>: 東京リージョン</li>
                    <li><kbd>Ctrl+2</kbd>: 大阪リージョン</li>
                    <li><kbd>Ctrl+3</kbd>: 台湾リージョン</li>
                </ul>
                
                <h6>その他</h6>
                <ul>
                    <li><kbd>Ctrl+R</kbd>: データ更新</li>
                    <li><kbd>F1</kbd>: このヘルプを表示</li>
                </ul>
            </div>
            <button class="btn btn-primary btn-touch w-100 mt-3" onclick="window.awsStatusMonitor.hideBottomSheet()">
                閉じる
            </button>
        `;
        
        this.showBottomSheet(helpContent);
    }

    /**
     * データ更新時のアクセシビリティ対応
     */
    async refreshData() {
        const refreshBtn = document.getElementById('refreshBtn');
        const refreshIcon = refreshBtn.querySelector('i');
        
        try {
            // アニメーション開始
            refreshIcon.classList.add('refresh-animation');
            refreshBtn.disabled = true;
            refreshBtn.setAttribute('aria-label', '更新中...');
            
            // スクリーンリーダーにアナウンス
            this.announceStatusUpdate('データを更新しています');
            
            // キャッシュをクリア
            this.dataService.clearCache();
            
            // データを再読み込み
            await this.loadRegionData(this.currentRegion);
            
            // 成功メッセージ
            this.showTemporaryMessage('データを更新しました', 'success');
            this.announceStatusUpdate('データの更新が完了しました');
            
        } catch (error) {
            console.error('データ更新エラー:', error);
            this.showTemporaryMessage('データの更新に失敗しました', 'error');
            this.announceError('データの更新に失敗しました');
        } finally {
            // アニメーション終了
            refreshIcon.classList.remove('refresh-animation');
            refreshBtn.disabled = false;
            refreshBtn.setAttribute('aria-label', '更新');
        }
    }

    /**
     * 更新インジケーターを表示
     */
    showRefreshIndicator(isVisible) {
        const indicator = this.getOrCreateRefreshIndicator();
        
        if (isVisible) {
            indicator.classList.add('show');
            indicator.setAttribute('aria-label', '自動更新中');
        } else {
            indicator.classList.remove('show');
        }
    }

    /**
     * 更新インジケーターを非表示
     */
    hideRefreshIndicator() {
        this.showRefreshIndicator(false);
    }

    /**
     * 更新インジケーターを取得または作成
     */
    getOrCreateRefreshIndicator() {
        let indicator = document.getElementById('refreshIndicator');
        
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'refreshIndicator';
            indicator.className = 'refresh-indicator';
            indicator.innerHTML = `
                <div class="spinner-border spinner-border-sm text-primary" role="status">
                    <span class="visually-hidden">更新中...</span>
                </div>
            `;
            
            const header = document.querySelector('header .container-fluid');
            if (header) {
                header.appendChild(indicator);
            }
        }
        
        return indicator;
    }

    /**
     * 更新ステータスを更新
     */
    updateRefreshStatus(status, message = null) {
        const statusElement = this.getOrCreateStatusElement();
        const timeElement = document.getElementById('lastUpdateTime');
        
        switch (status) {
            case 'success':
                statusElement.className = 'refresh-status success';
                statusElement.innerHTML = '<i class="fas fa-check-circle"></i> 更新完了';
                if (timeElement) {
                    timeElement.textContent = DataUtils.getCurrentJSTTime().split(' ')[1];
                }
                break;
                
            case 'error':
                statusElement.className = 'refresh-status error';
                statusElement.innerHTML = '<i class="fas fa-exclamation-triangle"></i> 更新失敗';
                if (message) {
                    statusElement.title = message;
                }
                break;
                
            case 'updating':
                statusElement.className = 'refresh-status updating';
                statusElement.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> 更新中';
                break;
                
            default:
                statusElement.className = 'refresh-status';
                statusElement.innerHTML = '';
        }
        
        // 一定時間後にステータスをクリア
        if (status !== 'updating') {
            setTimeout(() => {
                statusElement.className = 'refresh-status';
                statusElement.innerHTML = '';
            }, 3000);
        }
    }

    /**
     * ステータス要素を取得または作成
     */
    getOrCreateStatusElement() {
        let statusElement = document.getElementById('refreshStatus');
        
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'refreshStatus';
            statusElement.className = 'refresh-status';
            
            const lastUpdateElement = document.getElementById('lastUpdateTime');
            if (lastUpdateElement && lastUpdateElement.parentNode) {
                lastUpdateElement.parentNode.appendChild(statusElement);
            }
        }
        
        return statusElement;
    }

    /**
     * 更新エラーを処理
     */
    handleRefreshError(error) {
        // エラーの種類に応じた処理
        if (error.name === 'NetworkError' || error.message.includes('fetch')) {
            this.showNetworkErrorMessage();
        } else if (error.name === 'TimeoutError') {
            this.showTimeoutErrorMessage();
        } else {
            this.showGenericErrorMessage(error.message);
        }
        
        // エラー統計を更新
        this.updateErrorStats(error);
    }

    /**
     * ネットワークエラーメッセージを表示
     */
    showNetworkErrorMessage() {
        this.showErrorBanner(
            'ネットワーク接続に問題があります',
            'インターネット接続を確認してください。自動的に再試行します。',
            'network'
        );
    }

    /**
     * タイムアウトエラーメッセージを表示
     */
    showTimeoutErrorMessage() {
        this.showErrorBanner(
            'サーバーの応答が遅くなっています',
            'しばらく待ってから再試行してください。',
            'timeout'
        );
    }

    /**
     * 一般的なエラーメッセージを表示
     */
    showGenericErrorMessage(message) {
        this.showErrorBanner(
            'データの取得に失敗しました',
            message || '予期しないエラーが発生しました。',
            'generic'
        );
    }

    /**
     * エラーバナーを表示
     */
    showErrorBanner(title, message, type) {
        // 既存のエラーバナーを削除
        const existingBanner = document.querySelector('.error-banner');
        if (existingBanner) {
            existingBanner.remove();
        }
        
        const banner = document.createElement('div');
        banner.className = `error-banner error-${type}`;
        banner.innerHTML = `
            <div class="error-content">
                <div class="error-icon">
                    <i class="fas fa-${this.getErrorIcon(type)}"></i>
                </div>
                <div class="error-text">
                    <div class="error-title">${title}</div>
                    <div class="error-message">${message}</div>
                </div>
                <button class="error-close" onclick="this.parentElement.remove()" aria-label="エラーメッセージを閉じる">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // ヘッダーの下に挿入
        const header = document.querySelector('header');
        if (header && header.nextSibling) {
            header.parentNode.insertBefore(banner, header.nextSibling);
        }
        
        // 10秒後に自動的に削除
        setTimeout(() => {
            if (banner.parentNode) {
                banner.remove();
            }
        }, 10000);
    }

    /**
     * エラータイプに応じたアイコンを取得
     */
    getErrorIcon(type) {
        const icons = {
            network: 'wifi',
            timeout: 'clock',
            generic: 'exclamation-triangle'
        };
        return icons[type] || 'exclamation-triangle';
    }

    /**
     * エラー統計を更新
     */
    updateErrorStats(error) {
        if (!this.errorStats) {
            this.errorStats = {
                total: 0,
                network: 0,
                timeout: 0,
                generic: 0,
                lastError: null
            };
        }
        
        this.errorStats.total++;
        this.errorStats.lastError = {
            message: error.message,
            timestamp: new Date(),
            type: error.name
        };
        
        if (error.name === 'NetworkError') {
            this.errorStats.network++;
        } else if (error.name === 'TimeoutError') {
            this.errorStats.timeout++;
        } else {
            this.errorStats.generic++;
        }
    }

    /**
     * 自動更新の設定を変更
     */
    setAutoRefreshInterval(minutes) {
        const milliseconds = minutes * 60 * 1000;
        const success = this.autoRefreshManager.setRefreshInterval(milliseconds);
        
        if (success) {
            this.showTemporaryMessage(`自動更新間隔を${minutes}分に変更しました`, 'success');
        } else {
            this.showTemporaryMessage('更新間隔は0.5分以上である必要があります', 'error');
        }
        
        return success;
    }

    /**
     * 自動更新を一時停止/再開
     */
    toggleAutoRefresh() {
        const status = this.autoRefreshManager.getRefreshStatus();
        
        if (status.isPaused) {
            this.autoRefreshManager.resumeAutoRefresh();
            this.showTemporaryMessage('自動更新を再開しました', 'success');
        } else {
            this.autoRefreshManager.pauseAutoRefresh();
            this.showTemporaryMessage('自動更新を一時停止しました', 'info');
        }
    }

    /**
     * 更新統計を表示
     */
    showRefreshStats() {
        const stats = this.autoRefreshManager.getRefreshStats();
        const status = this.autoRefreshManager.getRefreshStatus();
        
        const statsHtml = `
            <div class="bottom-sheet-handle"></div>
            <h5><i class="fas fa-chart-line"></i> 更新統計</h5>
            
            <div class="stats-grid">
                <div class="stat-item">
                    <div class="stat-value">${stats.totalRefreshes}</div>
                    <div class="stat-label">総更新回数</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${stats.recentSuccessRate.toFixed(1)}%</div>
                    <div class="stat-label">成功率</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${stats.averageDuration}ms</div>
                    <div class="stat-label">平均時間</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${Math.round((status.timeUntilNextRefresh || 0) / 1000)}秒</div>
                    <div class="stat-label">次回更新まで</div>
                </div>
            </div>
            
            <div class="mt-3">
                <h6>設定</h6>
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <span>自動更新間隔</span>
                    <select class="form-select form-select-sm" style="width: auto;" 
                            onchange="window.awsStatusMonitor.setAutoRefreshInterval(this.value)">
                        <option value="1" ${status.refreshInterval === 60000 ? 'selected' : ''}>1分</option>
                        <option value="5" ${status.refreshInterval === 300000 ? 'selected' : ''}>5分</option>
                        <option value="10" ${status.refreshInterval === 600000 ? 'selected' : ''}>10分</option>
                        <option value="30" ${status.refreshInterval === 1800000 ? 'selected' : ''}>30分</option>
                    </select>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-primary" 
                            onclick="window.awsStatusMonitor.toggleAutoRefresh()">
                        ${status.isPaused ? '再開' : '一時停止'}
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" 
                            onclick="window.awsStatusMonitor.refreshData()">
                        手動更新
                    </button>
                </div>
            </div>
            
            <button class="btn btn-primary btn-touch w-100 mt-3" 
                    onclick="window.awsStatusMonitor.hideBottomSheet()">
                閉じる
            </button>
        `;
        
        this.showBottomSheet(statsHtml);
    }

    /**
     * 統合テスト機能を初期化
     */
    initializeIntegrationTests() {
        // 開発環境でのみ有効化
        if (this.isDevelopmentMode()) {
            this.setupTestingTools();
            this.setupPerformanceMonitoring();
            this.setupErrorTracking();
            this.setupDebugConsole();
        }
    }

    /**
     * 開発環境かどうかを判定
     */
    isDevelopmentMode() {
        return location.hostname === 'localhost' || 
               location.hostname === '127.0.0.1' || 
               location.search.includes('debug=true');
    }

    /**
     * テストツールを設定
     */
    setupTestingTools() {
        // グローバルテストオブジェクトを作成
        window.awsStatusTest = {
            // コンポーネントテスト
            testRegionSelector: () => this.testRegionSelector(),
            testServiceDisplay: () => this.testServiceDisplay(),
            testCategoryFilter: () => this.testCategoryFilter(),
            testIncidentHistory: () => this.testIncidentHistory(),
            testAutoRefresh: () => this.testAutoRefresh(),
            
            // データテスト
            testDataService: () => this.testDataService(),
            testMockData: () => this.testMockData(),
            
            // UIテスト
            testResponsiveLayout: () => this.testResponsiveLayout(),
            testAccessibility: () => this.testAccessibility(),
            testAlerts: () => this.testAlerts(),
            
            // パフォーマンステスト
            testPerformance: () => this.testPerformance(),
            
            // 統合テスト
            runAllTests: () => this.runAllTests(),
            
            // ユーティリティ
            simulateError: (type) => this.simulateError(type),
            simulateStatusChange: () => this.simulateStatusChange(),
            generateTestData: (count) => this.generateTestData(count)
        };

        console.log('🧪 統合テストツールが利用可能です: window.awsStatusTest');
    }

    /**
     * パフォーマンス監視を設定
     */
    setupPerformanceMonitoring() {
        this.performanceMetrics = {
            loadTime: 0,
            renderTime: 0,
            updateTime: 0,
            memoryUsage: 0,
            errors: []
        };

        // ページロード時間を測定
        window.addEventListener('load', () => {
            this.performanceMetrics.loadTime = performance.now();
            console.log(`📊 ページロード時間: ${this.performanceMetrics.loadTime.toFixed(2)}ms`);
        });

        // メモリ使用量を定期的に監視
        if (performance.memory) {
            setInterval(() => {
                this.performanceMetrics.memoryUsage = performance.memory.usedJSHeapSize;
            }, 30000); // 30秒間隔
        }
    }

    /**
     * エラー追跡を設定
     */
    setupErrorTracking() {
        window.addEventListener('error', (event) => {
            this.logError('JavaScript Error', event.error);
        });

        window.addEventListener('unhandledrejection', (event) => {
            this.logError('Unhandled Promise Rejection', event.reason);
        });
    }

    /**
     * デバッグコンソールを設定
     */
    setupDebugConsole() {
        // デバッグ情報を表示するパネルを作成
        const debugPanel = document.createElement('div');
        debugPanel.id = 'debugPanel';
        debugPanel.className = 'debug-panel';
        debugPanel.innerHTML = `
            <div class="debug-header">
                <h6>🔧 Debug Console</h6>
                <button class="btn btn-sm btn-outline-secondary" onclick="this.parentElement.parentElement.classList.toggle('collapsed')">
                    <i class="fas fa-minus"></i>
                </button>
            </div>
            <div class="debug-content">
                <div class="debug-tabs">
                    <button class="debug-tab active" data-tab="performance">Performance</button>
                    <button class="debug-tab" data-tab="errors">Errors</button>
                    <button class="debug-tab" data-tab="tests">Tests</button>
                </div>
                <div class="debug-panels">
                    <div class="debug-panel-content active" id="debug-performance">
                        <div id="performanceMetrics"></div>
                    </div>
                    <div class="debug-panel-content" id="debug-errors">
                        <div id="errorLog"></div>
                    </div>
                    <div class="debug-panel-content" id="debug-tests">
                        <button class="btn btn-sm btn-primary" onclick="window.awsStatusTest.runAllTests()">Run All Tests</button>
                        <div id="testResults"></div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(debugPanel);

        // タブ切り替え機能
        debugPanel.addEventListener('click', (e) => {
            if (e.target.classList.contains('debug-tab')) {
                const tabName = e.target.dataset.tab;
                this.switchDebugTab(tabName);
            }
        });

        // パフォーマンス情報を定期更新
        setInterval(() => {
            this.updateDebugInfo();
        }, 5000);
    }

    /**
     * デバッグタブを切り替え
     */
    switchDebugTab(tabName) {
        // タブの切り替え
        document.querySelectorAll('.debug-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // パネルの切り替え
        document.querySelectorAll('.debug-panel-content').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`debug-${tabName}`).classList.add('active');
    }

    /**
     * デバッグ情報を更新
     */
    updateDebugInfo() {
        const performanceElement = document.getElementById('performanceMetrics');
        if (performanceElement) {
            const metrics = this.getPerformanceMetrics();
            performanceElement.innerHTML = `
                <div class="metric">Load Time: ${metrics.loadTime}ms</div>
                <div class="metric">Memory Usage: ${metrics.memoryUsage}MB</div>
                <div class="metric">Active Services: ${metrics.activeServices}</div>
                <div class="metric">Cache Size: ${metrics.cacheSize}</div>
                <div class="metric">Auto Refresh: ${metrics.autoRefreshStatus}</div>
            `;
        }
    }

    /**
     * パフォーマンスメトリクスを取得
     */
    getPerformanceMetrics() {
        return {
            loadTime: this.performanceMetrics.loadTime.toFixed(2),
            memoryUsage: performance.memory ? 
                (performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(2) : 'N/A',
            activeServices: this.serviceDisplay?.services?.length || 0,
            cacheSize: this.dataService?.cache?.size || 0,
            autoRefreshStatus: this.autoRefreshManager?.getRefreshStatus()?.isActive ? 'Active' : 'Inactive'
        };
    }

    /**
     * エラーをログに記録
     */
    logError(type, error) {
        const errorInfo = {
            type: type,
            message: error.message || error,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };

        this.performanceMetrics.errors.push(errorInfo);
        console.error(`🚨 ${type}:`, error);

        // デバッグパネルのエラーログを更新
        const errorLogElement = document.getElementById('errorLog');
        if (errorLogElement) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-entry';
            errorDiv.innerHTML = `
                <div class="error-time">${new Date(errorInfo.timestamp).toLocaleTimeString()}</div>
                <div class="error-type">${errorInfo.type}</div>
                <div class="error-message">${errorInfo.message}</div>
            `;
            errorLogElement.insertBefore(errorDiv, errorLogElement.firstChild);
        }
    }

    /**
     * 全テストを実行
     */
    async runAllTests() {
        console.log('🧪 統合テストを開始します...');
        const testResults = [];

        try {
            // 各コンポーネントのテスト
            testResults.push(await this.testRegionSelector());
            testResults.push(await this.testServiceDisplay());
            testResults.push(await this.testCategoryFilter());
            testResults.push(await this.testIncidentHistory());
            testResults.push(await this.testDataService());
            testResults.push(await this.testResponsiveLayout());
            testResults.push(await this.testAccessibility());
            testResults.push(await this.testPerformance());

            // 結果をまとめる
            const passed = testResults.filter(r => r.passed).length;
            const total = testResults.length;
            
            console.log(`✅ テスト完了: ${passed}/${total} passed`);
            
            // デバッグパネルに結果を表示
            this.displayTestResults(testResults);
            
            return { passed, total, results: testResults };
            
        } catch (error) {
            console.error('❌ テスト実行中にエラーが発生しました:', error);
            this.logError('Test Execution Error', error);
            return { passed: 0, total: 0, error: error.message };
        }
    }

    /**
     * テスト結果を表示
     */
    displayTestResults(results) {
        const testResultsElement = document.getElementById('testResults');
        if (!testResultsElement) return;

        const html = results.map(result => `
            <div class="test-result ${result.passed ? 'passed' : 'failed'}">
                <div class="test-name">${result.name}</div>
                <div class="test-status">${result.passed ? '✅ PASS' : '❌ FAIL'}</div>
                ${result.message ? `<div class="test-message">${result.message}</div>` : ''}
                <div class="test-duration">${result.duration}ms</div>
            </div>
        `).join('');

        testResultsElement.innerHTML = html;
    }

    /**
     * RegionSelectorのテスト
     */
    async testRegionSelector() {
        const startTime = performance.now();
        
        try {
            // リージョン選択のテスト
            const regions = REGIONS;
            const currentRegion = this.regionSelector.getCurrentRegionId();
            
            // 各リージョンに切り替えてテスト
            for (const region of regions) {
                this.regionSelector.selectRegion(region.id);
                await new Promise(resolve => setTimeout(resolve, 100));
                
                if (this.regionSelector.getCurrentRegionId() !== region.id) {
                    throw new Error(`リージョン切り替えに失敗: ${region.id}`);
                }
            }
            
            // 元のリージョンに戻す
            this.regionSelector.selectRegion(currentRegion);
            
            return {
                name: 'RegionSelector',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'RegionSelector',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * ServiceDisplayのテスト
     */
    async testServiceDisplay() {
        const startTime = performance.now();
        
        try {
            const testServices = this.generateTestData(10);
            
            // サービス表示のテスト
            this.serviceDisplay.renderServices(testServices);
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const renderedServices = document.querySelectorAll('.service-item');
            if (renderedServices.length !== testServices.length) {
                throw new Error(`サービス表示数が不正: expected ${testServices.length}, got ${renderedServices.length}`);
            }
            
            return {
                name: 'ServiceDisplay',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'ServiceDisplay',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * CategoryFilterのテスト
     */
    async testCategoryFilter() {
        const startTime = performance.now();
        
        try {
            const categories = Object.keys(CATEGORIES);
            
            // 各カテゴリでフィルタリングをテスト
            for (const category of categories) {
                this.categoryFilter.filterServices(category);
                await new Promise(resolve => setTimeout(resolve, 50));
                
                if (this.categoryFilter.getActiveCategory() !== category) {
                    throw new Error(`カテゴリフィルターが正しく設定されていません: ${category}`);
                }
            }
            
            // フィルターをリセット
            this.categoryFilter.resetFilter();
            
            return {
                name: 'CategoryFilter',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'CategoryFilter',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * IncidentHistoryのテスト
     */
    async testIncidentHistory() {
        const startTime = performance.now();
        
        try {
            const testIncidents = this.dataService.generateMockIncidentData('ap-northeast-1');
            
            // 障害履歴表示のテスト
            this.incidentHistory.renderIncidents(testIncidents, 'ap-northeast-1');
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const renderedIncidents = document.querySelectorAll('.incident-item');
            if (renderedIncidents.length !== testIncidents.length) {
                throw new Error(`障害履歴表示数が不正: expected ${testIncidents.length}, got ${renderedIncidents.length}`);
            }
            
            return {
                name: 'IncidentHistory',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'IncidentHistory',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * DataServiceのテスト
     */
    async testDataService() {
        const startTime = performance.now();
        
        try {
            // データ取得のテスト
            const services = await this.dataService.fetchAllServicesStatus('ap-northeast-1');
            const incidents = await this.dataService.fetchIncidents('ap-northeast-1');
            
            if (!services || services.length === 0) {
                throw new Error('サービスデータの取得に失敗');
            }
            
            if (!incidents || incidents.length === 0) {
                throw new Error('障害データの取得に失敗');
            }
            
            // キャッシュのテスト
            const cachedServices = await this.dataService.fetchAllServicesStatus('ap-northeast-1');
            if (JSON.stringify(services) !== JSON.stringify(cachedServices)) {
                throw new Error('キャッシュが正しく動作していません');
            }
            
            return {
                name: 'DataService',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'DataService',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * レスポンシブレイアウトのテスト
     */
    async testResponsiveLayout() {
        const startTime = performance.now();
        
        try {
            const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl'];
            
            for (const breakpoint of breakpoints) {
                // ブレークポイントをシミュレート
                this.layoutManager.currentBreakpoint = breakpoint;
                this.layoutManager.applyLayout(breakpoint);
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            
            return {
                name: 'ResponsiveLayout',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'ResponsiveLayout',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * アクセシビリティのテスト
     */
    async testAccessibility() {
        const startTime = performance.now();
        
        try {
            // ARIA属性のチェック
            const elementsWithAriaLabel = document.querySelectorAll('[aria-label]');
            const elementsWithRole = document.querySelectorAll('[role]');
            
            if (elementsWithAriaLabel.length === 0) {
                throw new Error('ARIA labelが設定されていません');
            }
            
            if (elementsWithRole.length === 0) {
                throw new Error('Roleが設定されていません');
            }
            
            // キーボードナビゲーションのテスト
            const focusableElements = document.querySelectorAll('button, [tabindex="0"]');
            if (focusableElements.length === 0) {
                throw new Error('フォーカス可能な要素がありません');
            }
            
            return {
                name: 'Accessibility',
                passed: true,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'Accessibility',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * パフォーマンステスト
     */
    async testPerformance() {
        const startTime = performance.now();
        
        try {
            const metrics = this.getPerformanceMetrics();
            
            // メモリ使用量チェック（100MB以下）
            if (parseFloat(metrics.memoryUsage) > 100) {
                throw new Error(`メモリ使用量が多すぎます: ${metrics.memoryUsage}MB`);
            }
            
            // レンダリング時間チェック
            const renderStart = performance.now();
            const testServices = this.generateTestData(50);
            this.serviceDisplay.renderServices(testServices);
            const renderTime = performance.now() - renderStart;
            
            if (renderTime > 1000) {
                throw new Error(`レンダリング時間が長すぎます: ${renderTime}ms`);
            }
            
            return {
                name: 'Performance',
                passed: true,
                message: `Render time: ${renderTime.toFixed(2)}ms, Memory: ${metrics.memoryUsage}MB`,
                duration: performance.now() - startTime
            };
            
        } catch (error) {
            return {
                name: 'Performance',
                passed: false,
                message: error.message,
                duration: performance.now() - startTime
            };
        }
    }

    /**
     * テストデータを生成
     */
    generateTestData(count) {
        const services = [];
        const categories = Object.keys(CATEGORIES);
        const statuses = ['operational', 'degraded', 'outage'];
        
        for (let i = 0; i < count; i++) {
            services.push({
                id: `test-service-${i}`,
                name: `Test Service ${i}`,
                displayName: `Test Service ${i} Description`,
                category: categories[i % categories.length],
                status: statuses[i % statuses.length],
                icon: 'fas fa-cog',
                region: 'ap-northeast-1',
                lastUpdated: new Date(),
                availability: 'available'
            });
        }
        
        return services;
    }

    /**
     * エラーをシミュレート
     */
    simulateError(type = 'network') {
        switch (type) {
            case 'network':
                this.handleRefreshError(new Error('Network connection failed'));
                break;
            case 'timeout':
                this.handleRefreshError(new Error('Request timeout'));
                break;
            case 'generic':
                this.handleRefreshError(new Error('Generic error occurred'));
                break;
            default:
                throw new Error('Unknown error type');
        }
    }

    /**
     * ステータス変更をシミュレート
     */
    simulateStatusChange() {
        const services = this.serviceDisplay.services;
        if (services && services.length > 0) {
            const randomService = services[Math.floor(Math.random() * services.length)];
            const statuses = ['operational', 'degraded', 'outage'];
            const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
            
            const oldStatus = randomService.status;
            randomService.status = newStatus;
            
            // ステータス変更をアニメーション表示
            const serviceElement = document.querySelector(`[data-service="${randomService.id}"]`);
            this.animateStatusChange(serviceElement, oldStatus, newStatus);
            
            console.log(`🔄 ${randomService.name}: ${oldStatus} → ${newStatus}`);
        }
    }

    /**
     * パフォーマンス最適化を実行
     */
    optimizePerformance() {
        // 遅延読み込みの設定
        this.setupLazyLoading();
        
        // 仮想スクロールの設定
        this.setupVirtualScrolling();
        
        // メモリ管理の最適化
        this.optimizeMemoryUsage();
        
        // DOM操作の最適化
        this.optimizeDOMOperations();
        
        // イベントリスナーの最適化
        this.optimizeEventListeners();
        
        // アニメーションの最適化
        this.optimizeAnimations();
        
        // キャッシュ戦略の最適化
        this.optimizeCaching();
        
        console.log('🚀 パフォーマンス最適化が完了しました');
    }

    /**
     * 遅延読み込みを設定
     */
    setupLazyLoading() {
        // Intersection Observer を使用して画面外の要素の読み込みを遅延
        this.lazyLoadObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    
                    // 遅延読み込み対象の処理
                    if (element.dataset.lazyLoad) {
                        this.loadLazyContent(element);
                        this.lazyLoadObserver.unobserve(element);
                    }
                }
            });
        }, {
            rootMargin: '50px' // 50px手前で読み込み開始
        });
    }

    /**
     * 遅延コンテンツを読み込み
     */
    loadLazyContent(element) {
        const contentType = element.dataset.lazyLoad;
        
        switch (contentType) {
            case 'incidents':
                this.loadIncidentHistory(this.currentRegion);
                break;
            case 'stats':
                this.loadStatistics();
                break;
            default:
                console.warn('Unknown lazy load content type:', contentType);
        }
    }

    /**
     * 仮想スクロールを設定
     */
    setupVirtualScrolling() {
        // 大量のサービス表示時の仮想スクロール
        this.virtualScrollConfig = {
            itemHeight: 120, // サービスカードの高さ
            containerHeight: 600, // 表示領域の高さ
            buffer: 5 // 前後に表示する追加アイテム数
        };
    }

    /**
     * 仮想スクロールでサービスを表示
     */
    renderServicesVirtual(services) {
        if (services.length < 20) {
            // 少数の場合は通常表示
            return this.serviceDisplay.renderServices(services);
        }

        const container = this.serviceDisplay.container;
        const scrollContainer = document.createElement('div');
        scrollContainer.className = 'virtual-scroll-container';
        scrollContainer.style.height = `${this.virtualScrollConfig.containerHeight}px`;
        scrollContainer.style.overflowY = 'auto';

        const content = document.createElement('div');
        content.className = 'virtual-scroll-content';
        content.style.height = `${services.length * this.virtualScrollConfig.itemHeight}px`;

        const viewport = document.createElement('div');
        viewport.className = 'virtual-scroll-viewport';

        scrollContainer.appendChild(content);
        content.appendChild(viewport);
        container.innerHTML = '';
        container.appendChild(scrollContainer);

        // スクロールイベントでアイテムを動的に表示
        let lastScrollTop = 0;
        scrollContainer.addEventListener('scroll', () => {
            const scrollTop = scrollContainer.scrollTop;
            const startIndex = Math.floor(scrollTop / this.virtualScrollConfig.itemHeight);
            const endIndex = Math.min(
                startIndex + Math.ceil(this.virtualScrollConfig.containerHeight / this.virtualScrollConfig.itemHeight) + this.virtualScrollConfig.buffer,
                services.length
            );

            // パフォーマンス向上のため、スクロール方向をチェック
            const scrollDirection = scrollTop > lastScrollTop ? 'down' : 'up';
            lastScrollTop = scrollTop;

            this.renderVisibleItems(services, startIndex, endIndex, viewport, scrollDirection);
        });

        // 初期表示
        this.renderVisibleItems(services, 0, Math.min(10, services.length), viewport, 'down');
    }

    /**
     * 表示中のアイテムをレンダリング
     */
    renderVisibleItems(services, startIndex, endIndex, viewport, scrollDirection) {
        const fragment = document.createDocumentFragment();
        
        for (let i = startIndex; i < endIndex; i++) {
            const service = services[i];
            const serviceElement = document.createElement('div');
            serviceElement.className = 'service-item virtual-item';
            serviceElement.style.transform = `translateY(${i * this.virtualScrollConfig.itemHeight}px)`;
            serviceElement.innerHTML = this.serviceDisplay.createServiceCard(service);
            fragment.appendChild(serviceElement);
        }

        // 既存のアイテムをクリアして新しいアイテムを追加
        viewport.innerHTML = '';
        viewport.appendChild(fragment);
    }

    /**
     * メモリ使用量を最適化
     */
    optimizeMemoryUsage() {
        // 定期的なガベージコレクション促進
        setInterval(() => {
            this.cleanupUnusedData();
        }, 300000); // 5分間隔

        // メモリ使用量の監視
        if (performance.memory) {
            setInterval(() => {
                const memoryUsage = performance.memory.usedJSHeapSize / 1024 / 1024;
                if (memoryUsage > 100) { // 100MB以上の場合
                    console.warn(`⚠️ メモリ使用量が多くなっています: ${memoryUsage.toFixed(2)}MB`);
                    this.forceCleanup();
                }
            }, 60000); // 1分間隔
        }
    }

    /**
     * 未使用データをクリーンアップ
     */
    cleanupUnusedData() {
        // 古いキャッシュデータを削除
        if (this.dataService && this.dataService.cache) {
            const now = Date.now();
            const maxAge = 600000; // 10分

            for (const [key, value] of this.dataService.cache.entries()) {
                if (now - value.timestamp > maxAge) {
                    this.dataService.cache.delete(key);
                }
            }
        }

        // 古いエラーログを削除
        if (this.performanceMetrics && this.performanceMetrics.errors) {
            this.performanceMetrics.errors = this.performanceMetrics.errors.slice(-50); // 最新50件のみ保持
        }

        // 古いリフレッシュ履歴を削除
        if (this.autoRefreshManager) {
            const status = this.autoRefreshManager.getRefreshStatus();
            if (status.refreshHistory && status.refreshHistory.length > 100) {
                status.refreshHistory = status.refreshHistory.slice(-50);
            }
        }
    }

    /**
     * 強制クリーンアップ
     */
    forceCleanup() {
        // 即座にクリーンアップを実行
        this.cleanupUnusedData();
        
        // DOM要素の不要な参照を削除
        this.cleanupDOMReferences();
        
        // イベントリスナーの重複を削除
        this.cleanupEventListeners();
        
        console.log('🧹 強制クリーンアップを実行しました');
    }

    /**
     * DOM操作を最適化
     */
    optimizeDOMOperations() {
        // DocumentFragment を使用したバッチ更新
        this.useBatchUpdates = true;
        
        // DOM更新のデバウンス
        this.domUpdateQueue = [];
        this.domUpdateTimer = null;
        
        // 仮想DOM風の差分更新
        this.enableDiffUpdates = true;
    }

    /**
     * バッチでDOM更新を実行
     */
    batchDOMUpdate(updateFunction) {
        if (this.useBatchUpdates) {
            this.domUpdateQueue.push(updateFunction);
            
            if (this.domUpdateTimer) {
                clearTimeout(this.domUpdateTimer);
            }
            
            this.domUpdateTimer = setTimeout(() => {
                const fragment = document.createDocumentFragment();
                
                this.domUpdateQueue.forEach(update => {
                    update(fragment);
                });
                
                // 一度にDOMに適用
                document.body.appendChild(fragment);
                
                this.domUpdateQueue = [];
                this.domUpdateTimer = null;
            }, 16); // 次のフレームで実行
        } else {
            updateFunction();
        }
    }

    /**
     * イベントリスナーを最適化
     */
    optimizeEventListeners() {
        // イベント委譲を使用
        this.setupEventDelegation();
        
        // パッシブリスナーを使用
        this.setupPassiveListeners();
        
        // デバウンス処理を追加
        this.setupDebouncedListeners();
    }

    /**
     * イベント委譲を設定
     */
    setupEventDelegation() {
        // サービスカードのクリックイベントを委譲
        document.addEventListener('click', (e) => {
            const serviceItem = e.target.closest('.service-item');
            if (serviceItem) {
                this.handleServiceClick(serviceItem);
            }
            
            const regionBtn = e.target.closest('.region-btn');
            if (regionBtn) {
                this.handleRegionClick(regionBtn);
            }
        });
    }

    /**
     * パッシブリスナーを設定
     */
    setupPassiveListeners() {
        // スクロールイベントをパッシブに
        document.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
        document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: true });
    }

    /**
     * デバウンス処理を設定
     */
    setupDebouncedListeners() {
        // リサイズイベントのデバウンス
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        });
    }

    /**
     * キャッシュ戦略を最適化
     */
    optimizeCaching() {
        // LRU キャッシュの実装
        this.setupLRUCache();
        
        // プリフェッチ戦略
        this.setupPrefetching();
        
        // キャッシュ圧縮（将来の実装予定）
        // this.setupCacheCompression();
    }

    /**
     * LRUキャッシュを設定
     */
    setupLRUCache() {
        const maxCacheSize = 50;
        
        if (this.dataService && this.dataService.cache) {
            const originalSet = this.dataService.cache.set.bind(this.dataService.cache);
            const originalGet = this.dataService.cache.get.bind(this.dataService.cache);
            
            this.dataService.cache.set = (key, value) => {
                // キャッシュサイズ制限
                if (this.dataService.cache.size >= maxCacheSize) {
                    const firstKey = this.dataService.cache.keys().next().value;
                    this.dataService.cache.delete(firstKey);
                }
                
                return originalSet(key, value);
            };
            
            this.dataService.cache.get = (key) => {
                const value = originalGet(key);
                if (value) {
                    // アクセス時刻を更新（LRU）
                    this.dataService.cache.delete(key);
                    this.dataService.cache.set(key, value);
                }
                return value;
            };
        }
    }

    /**
     * プリフェッチを設定
     */
    setupPrefetching() {
        // アイドル時間にデータをプリフェッチ
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                this.prefetchData();
            });
        } else {
            setTimeout(() => {
                this.prefetchData();
            }, 5000);
        }
    }

    /**
     * データをプリフェッチ
     */
    async prefetchData() {
        try {
            // 他のリージョンのデータを事前に取得
            const otherRegions = REGIONS.filter(r => r.id !== this.currentRegion);
            
            for (const region of otherRegions) {
                await this.dataService.fetchAllServicesStatus(region.id);
                await this.dataService.fetchIncidents(region.id);
                
                // CPU負荷を避けるため少し待機
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            console.log('📦 プリフェッチが完了しました');
        } catch (error) {
            console.warn('プリフェッチ中にエラーが発生しました:', error);
        }
    }

    /**
     * Lighthouse スコア最適化
     */
    optimizeForLighthouse() {
        // First Contentful Paint の最適化
        this.optimizeFCP();
        
        // Largest Contentful Paint の最適化
        this.optimizeLCP();
        
        // Cumulative Layout Shift の最適化
        this.optimizeCLS();
        
        // First Input Delay の最適化
        this.optimizeFID();
    }

    /**
     * First Contentful Paint を最適化
     */
    optimizeFCP() {
        // 重要なCSS をインライン化
        const criticalCSS = `
            body { font-family: system-ui, -apple-system, sans-serif; }
            .loading-spinner { display: flex; justify-content: center; align-items: center; height: 200px; }
        `;
        
        const style = document.createElement('style');
        style.textContent = criticalCSS;
        document.head.insertBefore(style, document.head.firstChild);
    }

    /**
     * Largest Contentful Paint を最適化
     */
    optimizeLCP() {
        // 重要な画像の preload
        const preloadLinks = [
            // 必要に応じて重要な画像のURLを追加
        ];
        
        preloadLinks.forEach(href => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = href;
            document.head.appendChild(link);
        });
    }

    /**
     * Cumulative Layout Shift を最適化
     */
    optimizeCLS() {
        // 画像とコンテナのサイズを事前に指定
        const containers = document.querySelectorAll('.service-grid, .incident-list');
        containers.forEach(container => {
            if (!container.style.minHeight) {
                container.style.minHeight = '200px';
            }
        });
    }

    /**
     * First Input Delay を最適化
     */
    optimizeFID() {
        // 重い処理を Web Workers に移譲
        if ('Worker' in window) {
            this.setupWebWorkers();
        }
        
        // 長時間実行される処理を分割
        this.setupTaskScheduling();
    }

    /**
     * Web Workers を設定
     */
    setupWebWorkers() {
        try {
            const workerCode = `
                self.onmessage = function(e) {
                    const { type, data } = e.data;
                    
                    switch (type) {
                        case 'processData':
                            const result = processLargeDataSet(data);
                            self.postMessage({ type: 'dataProcessed', result });
                            break;
                    }
                };
                
                function processLargeDataSet(data) {
                    // 重い処理をここで実行
                    return data.map(item => ({ ...item, processed: true }));
                }
            `;
            
            const blob = new Blob([workerCode], { type: 'application/javascript' });
            this.dataWorker = new Worker(URL.createObjectURL(blob));
            
            this.dataWorker.onmessage = (e) => {
                const { type, result } = e.data;
                if (type === 'dataProcessed') {
                    this.handleProcessedData(result);
                }
            };
            
        } catch (error) {
            console.warn('Web Worker の初期化に失敗しました:', error);
        }
    }

    /**
     * タスクスケジューリングを設定
     */
    setupTaskScheduling() {
        this.taskQueue = [];
        this.isProcessingTasks = false;
    }

    /**
     * タスクをスケジュール
     */
    scheduleTask(task, priority = 'normal') {
        this.taskQueue.push({ task, priority, timestamp: Date.now() });
        
        if (!this.isProcessingTasks) {
            this.processTaskQueue();
        }
    }

    /**
     * タスクキューを処理
     */
    async processTaskQueue() {
        this.isProcessingTasks = true;
        
        while (this.taskQueue.length > 0) {
            // 優先度順にソート
            this.taskQueue.sort((a, b) => {
                const priorityOrder = { high: 3, normal: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            });
            
            const { task } = this.taskQueue.shift();
            
            try {
                await task();
            } catch (error) {
                console.error('タスク実行エラー:', error);
            }
            
            // 次のタスクまで少し待機（UI をブロックしないため）
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        
        this.isProcessingTasks = false;
    }

    /**
     * ウィンドウリサイズ処理
     */
    handleResize() {
        // ResponsiveLayoutManagerが自動的に処理
    }

    /**
     * スクロール処理
     */
    handleScroll(e) {
        // パフォーマンス最適化のため最小限の処理
    }

    /**
     * タッチ開始処理
     */
    handleTouchStart(e) {
        // タッチイベントの最適化処理
    }

    /**
     * タッチ移動処理
     */
    handleTouchMove(e) {
        // タッチイベントの最適化処理
    }

    /**
     * サービスクリック処理
     */
    handleServiceClick(serviceItem) {
        const serviceId = serviceItem.dataset.service;
        if (serviceId) {
            this.showServiceDetails(serviceId);
        }
    }

    /**
     * リージョンクリック処理
     */
    handleRegionClick(regionBtn) {
        const regionId = regionBtn.dataset.region;
        if (regionId) {
            this.regionSelector.selectRegion(regionId);
        }
    }

    /**
     * DOM参照をクリーンアップ
     */
    cleanupDOMReferences() {
        // 不要なDOM参照を削除
        this.unusedElements = null;
        this.cachedElements = new WeakMap();
    }

    /**
     * イベントリスナーをクリーンアップ
     */
    cleanupEventListeners() {
        // 重複したイベントリスナーを削除
        // 実装は複雑になるため、必要に応じて追加
    }

    /**
     * 処理済みデータを処理
     */
    handleProcessedData(data) {
        // Web Worker から返されたデータを処理
        console.log('Web Worker からデータを受信しました:', data.length);
    }

    /**
     * 一時的なメッセージを表示
     */
    showTemporaryMessage(message, type = 'info') {
        // 簡単なトースト通知を実装
        const toast = document.createElement('div');
        toast.className = `alert alert-${type === 'success' ? 'success' : 'danger'} position-fixed`;
        toast.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'}"></i>
            ${message}
        `;
        
        document.body.appendChild(toast);
        
        // 3秒後に削除
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }

    /**
     * グローバルエラーを表示
     */
    showGlobalError(message) {
        const container = document.querySelector('.container-fluid');
        if (container) {
            container.innerHTML = `
                <div class="alert alert-danger text-center" role="alert">
                    <i class="fas fa-exclamation-triangle fa-2x mb-3"></i>
                    <h4>エラーが発生しました</h4>
                    <p>${message}</p>
                    <button class="btn btn-primary" onclick="location.reload()">
                        <i class="fas fa-redo"></i> ページを再読み込み
                    </button>
                </div>
            `;
        }
    }
}

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM読み込み完了');
    
    // グローバルエラーハンドラー
    window.addEventListener('error', (event) => {
        console.error('グローバルエラー:', event.error);
        console.error('エラー詳細:', {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            error: event.error
        });
    });

    window.addEventListener('unhandledrejection', (event) => {
        console.error('未処理のPromise拒否:', event.reason);
        console.error('Promise拒否詳細:', event);
    });

    try {
        console.log('アプリケーション初期化開始');
        
        // 依存関係チェック
        if (typeof window.t === 'undefined') {
            throw new Error('i18n.js が正しく読み込まれていません');
        }
        console.log('✓ i18n.js 読み込み確認');
        
        if (typeof REGIONS === 'undefined') {
            throw new Error('REGIONS が定義されていません');
        }
        console.log('✓ REGIONS 定義確認');
        
        if (typeof AWS_SERVICES === 'undefined') {
            throw new Error('AWS_SERVICES が定義されていません');
        }
        console.log('✓ AWS_SERVICES 定義確認');
        
        if (typeof DataUtils === 'undefined') {
            throw new Error('DataUtils が定義されていません');
        }
        console.log('✓ DataUtils 定義確認');
        
        // アプリケーション開始
        console.log('AWSRegionStatusMonitor インスタンス作成中...');
        window.awsStatusMonitor = new AWSRegionStatusMonitor();
        console.log('✓ AWSRegionStatusMonitor インスタンス作成完了');
        
        console.log('アプリケーション初期化実行中...');
        window.awsStatusMonitor.init().then(() => {
            console.log('✓ アプリケーション初期化完了');
        }).catch(error => {
            console.error('✗ アプリケーション初期化エラー:', error);
            console.error('エラースタック:', error.stack);
        });
        
    } catch (error) {
        console.error('✗ アプリケーション開始エラー:', error);
        console.error('エラースタック:', error.stack);
        
        // エラー表示
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            right: 20px;
            background: #ffebee;
            color: #c62828;
            padding: 20px;
            border-radius: 5px;
            border: 1px solid #ef5350;
            z-index: 9999;
            font-family: monospace;
        `;
        errorDiv.innerHTML = `
            <h3>アプリケーション初期化エラー</h3>
            <p><strong>エラー:</strong> ${error.message}</p>
            <p><strong>詳細:</strong> ブラウザのコンソールを確認してください。</p>
            <button onclick="this.parentElement.remove()" style="margin-top: 10px; padding: 5px 10px;">閉じる</button>
        `;
        document.body.appendChild(errorDiv);
    }
});