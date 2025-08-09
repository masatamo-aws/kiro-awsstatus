// AWS リージョンステータス監視 - 動作確認版

console.log('working.js 読み込み開始');

// 基本データ定義
const REGIONS = [
    // 主要リージョン（日本）
    {
        id: 'ap-northeast-1',
        name: '東京',
        displayName: 'アジアパシフィック (東京)',
        regionCode: 'ap-northeast-1',
        timezone: 'Asia/Tokyo',
        flag: '🇯🇵'
    },
    {
        id: 'ap-northeast-3',
        name: '大阪',
        displayName: 'アジアパシフィック (大阪)',
        regionCode: 'ap-northeast-3',
        timezone: 'Asia/Tokyo',
        flag: '🇯🇵'
    },
    // 米国
    {
        id: 'us-east-1',
        name: 'バージニア北部',
        displayName: '米国東部 (バージニア北部)',
        regionCode: 'us-east-1',
        timezone: 'America/New_York',
        flag: '🇺🇸'
    },
    {
        id: 'us-east-2',
        name: 'オハイオ',
        displayName: '米国東部 (オハイオ)',
        regionCode: 'us-east-2',
        timezone: 'America/New_York',
        flag: '🇺🇸'
    },
    {
        id: 'us-west-1',
        name: 'カリフォルニア北部',
        displayName: '米国西部 (カリフォルニア北部)',
        regionCode: 'us-west-1',
        timezone: 'America/Los_Angeles',
        flag: '🇺🇸'
    },
    {
        id: 'us-west-2',
        name: 'オレゴン',
        displayName: '米国西部 (オレゴン)',
        regionCode: 'us-west-2',
        timezone: 'America/Los_Angeles',
        flag: '🇺🇸'
    },
    // その他のアジアパシフィック
    {
        id: 'ap-northeast-2',
        name: 'ソウル',
        displayName: 'アジアパシフィック (ソウル)',
        regionCode: 'ap-northeast-2',
        timezone: 'Asia/Seoul',
        flag: '🇰🇷'
    },
    {
        id: 'ap-east-1',
        name: '香港',
        displayName: 'アジアパシフィック (香港)',
        regionCode: 'ap-east-1',
        timezone: 'Asia/Hong_Kong',
        flag: '🇭🇰'
    },
    {
        id: 'ap-east-2',
        name: '台湾',
        displayName: 'アジアパシフィック (台湾)',
        regionCode: 'ap-east-2',
        timezone: 'Asia/Taipei',
        flag: '🇹🇼'
    },
    {
        id: 'ap-southeast-1',
        name: 'シンガポール',
        displayName: 'アジアパシフィック (シンガポール)',
        regionCode: 'ap-southeast-1',
        timezone: 'Asia/Singapore',
        flag: '🇸🇬'
    }
];

const AWS_SERVICES = [
    { id: 'ec2', name: 'Amazon EC2', displayName: 'Elastic Compute Cloud', category: 'Compute', icon: 'fas fa-server' },
    { id: 'lambda', name: 'AWS Lambda', displayName: 'Serverless Computing', category: 'Compute', icon: 'fas fa-bolt' },
    { id: 's3', name: 'Amazon S3', displayName: 'Simple Storage Service', category: 'Storage', icon: 'fas fa-hdd' },
    { id: 'rds', name: 'Amazon RDS', displayName: 'Relational Database Service', category: 'Database', icon: 'fas fa-database' },
    { id: 'vpc', name: 'Amazon VPC', displayName: 'Virtual Private Cloud', category: 'Networking', icon: 'fas fa-network-wired' },
    { id: 'iam', name: 'AWS IAM', displayName: 'Identity and Access Management', category: 'Security', icon: 'fas fa-user-shield' },
    { id: 'cloudwatch', name: 'Amazon CloudWatch', displayName: 'Monitoring & Observability', category: 'Management', icon: 'fas fa-chart-line' },
    { id: 'sns', name: 'Amazon SNS', displayName: 'Simple Notification Service', category: 'Integration', icon: 'fas fa-bell' }
];

const REGION_SERVICE_AVAILABILITY = {
    // アジアパシフィック
    'ap-northeast-1': { // 東京
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch', 'sns'],
        limited: [],
        unavailable: []
    },
    'ap-northeast-2': { // ソウル
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch', 'sns'],
        limited: [],
        unavailable: []
    },
    'ap-northeast-3': { // 大阪
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch'],
        limited: ['sns'],
        unavailable: []
    },
    'ap-east-1': { // 香港
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch'],
        limited: ['sns'],
        unavailable: []
    },
    'ap-east-2': { // 台湾
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam'],
        limited: ['cloudwatch'],
        unavailable: ['sns']
    },
    'ap-southeast-1': { // シンガポール
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch', 'sns'],
        limited: [],
        unavailable: []
    },
    // 米国
    'us-east-1': { // バージニア北部
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch', 'sns'],
        limited: [],
        unavailable: []
    },
    'us-east-2': { // オハイオ
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch', 'sns'],
        limited: [],
        unavailable: []
    },
    'us-west-1': { // カリフォルニア北部
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch'],
        limited: ['sns'],
        unavailable: []
    },
    'us-west-2': { // オレゴン
        available: ['ec2', 's3', 'rds', 'lambda', 'vpc', 'iam', 'cloudwatch', 'sns'],
        limited: [],
        unavailable: []
    }
};

const CATEGORIES = {
    'Compute': { name: 'コンピューティング', icon: 'fas fa-microchip' },
    'Storage': { name: 'ストレージ', icon: 'fas fa-hdd' },
    'Database': { name: 'データベース', icon: 'fas fa-database' },
    'Networking': { name: 'ネットワーキング', icon: 'fas fa-network-wired' },
    'Security': { name: 'セキュリティ', icon: 'fas fa-shield-alt' },
    'Management': { name: '管理・監視', icon: 'fas fa-chart-bar' },
    'Integration': { name: 'アプリケーション統合', icon: 'fas fa-plug' }
};

const STATUS_CONFIG = {
    operational: {
        label: '正常',
        class: 'status-operational',
        icon: 'fas fa-check-circle',
        color: '#28a745'
    },
    degraded: {
        label: '性能低下',
        class: 'status-degraded',
        icon: 'fas fa-exclamation-triangle',
        color: '#ffc107'
    },
    limited: {
        label: '制限付き',
        class: 'status-limited',
        icon: 'fas fa-info-circle',
        color: '#17a2b8'
    }
};

console.log('✓ データ定義完了');

// 簡単な翻訳機能
const translations = {
    'status.operational': '正常',
    'status.degraded': '性能低下',
    'status.limited': '制限付き',
    'service.loading': 'ステータス情報を読み込み中...'
};

function t(key) {
    return translations[key] || key;
}

window.t = t;

console.log('✓ 翻訳機能完了');

// DataUtilsクラス
class DataUtils {
    static getServiceById(serviceId) {
        return AWS_SERVICES.find(service => service.id === serviceId);
    }

    static getRegionById(regionId) {
        return REGIONS.find(region => region.id === regionId);
    }

    static getAvailableServicesForRegion(regionId) {
        return REGION_SERVICE_AVAILABILITY[regionId] || {
            available: [],
            limited: [],
            unavailable: []
        };
    }

    static getCurrentJSTTime() {
        return new Date().toLocaleString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'Asia/Tokyo'
        });
    }
}

console.log('✓ DataUtils完了');

// ThemeManagerクラス
class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupEventListeners();
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;
    }

    setupEventListeners() {
        document.addEventListener('change', (e) => {
            if (e.target.name === 'theme') {
                this.applyTheme(e.target.value);
            }
        });
    }
}

console.log('✓ ThemeManager完了');

// DataServiceクラス
class DataService {
    constructor() {
        this.cache = new Map();
    }

    async fetchAllServicesStatus(regionId) {
        console.log(`fetchAllServicesStatus開始: regionId=${regionId}`);
        
        try {
            const availability = DataUtils.getAvailableServicesForRegion(regionId);
            console.log('利用可能性データ:', availability);
            
            const services = [];

            // 利用可能なサービス
            availability.available.forEach(serviceId => {
                const serviceInfo = DataUtils.getServiceById(serviceId);
                if (serviceInfo) {
                    // ランダムにステータスを設定（デモ用）
                    const randomStatus = Math.random();
                    let status = 'operational';
                    if (randomStatus < 0.05) { // 5%の確率で障害
                        status = 'outage';
                    } else if (randomStatus < 0.15) { // 10%の確率で性能低下
                        status = 'degraded';
                    }
                    
                    services.push({
                        ...serviceInfo,
                        status: status,
                        region: regionId,
                        lastUpdated: new Date(),
                        availability: 'available'
                    });
                }
            });

            // 制限付きサービス
            availability.limited.forEach(serviceId => {
                const serviceInfo = DataUtils.getServiceById(serviceId);
                if (serviceInfo) {
                    services.push({
                        ...serviceInfo,
                        status: 'operational',
                        region: regionId,
                        lastUpdated: new Date(),
                        availability: 'limited'
                    });
                }
            });

            console.log(`生成されたサービス総数: ${services.length}`);
            return services.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
            console.error('generateMockServiceDataエラー:', error);
            throw error;
        }
    }
}

console.log('✓ DataService完了');

// ServiceStatusDisplayコンポーネント
class ServiceStatusDisplay {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.services = [];
    }

    showLoading() {
        if (this.loadingIndicator) {
            this.loadingIndicator.classList.remove('d-none');
        }
        if (this.container) {
            this.container.classList.add('d-none');
        }
    }

    hideLoading() {
        if (this.loadingIndicator) {
            this.loadingIndicator.classList.add('d-none');
        }
    }

    renderServicesByCategory(services, filterCategory = null) {
        this.services = services || [];
        this.hideLoading();
        
        if (this.services.length === 0) {
            this.container.innerHTML = '<p class="text-muted">サービス情報がありません。</p>';
            this.container.classList.remove('d-none');
            return;
        }

        // フィルタリング
        let filteredServices = this.services;
        if (filterCategory) {
            filteredServices = this.services.filter(service => service.category === filterCategory);
        }

        if (filteredServices.length === 0) {
            const categoryInfo = CATEGORIES[filterCategory];
            this.container.innerHTML = `
                <div class="empty-state">
                    <i class="${categoryInfo.icon} fa-3x text-muted mb-3"></i>
                    <h5 class="text-muted">${categoryInfo.name}カテゴリにはサービスがありません</h5>
                    <p class="text-muted">このリージョンでは${categoryInfo.name}カテゴリのサービスは利用できません。</p>
                </div>
            `;
            this.container.classList.remove('d-none');
            return;
        }

        if (filterCategory) {
            // 特定カテゴリのみ表示
            const categoryInfo = CATEGORIES[filterCategory];
            const html = `
                <div class="category-section mb-4">
                    <h6 class="category-header mb-3">
                        <i class="${categoryInfo.icon}" aria-hidden="true"></i>
                        ${categoryInfo.name} (${filteredServices.length})
                    </h6>
                    <div class="service-grid">
                        ${filteredServices.map(service => this.createServiceCard(service)).join('')}
                    </div>
                </div>
            `;
            this.container.innerHTML = html;
        } else {
            // カテゴリ別にグループ化
            const grouped = {};
            filteredServices.forEach(service => {
                if (!grouped[service.category]) {
                    grouped[service.category] = [];
                }
                grouped[service.category].push(service);
            });

            let html = '';
            Object.keys(grouped).forEach(category => {
                const categoryInfo = CATEGORIES[category];
                const categoryServices = grouped[category];
                
                html += `
                    <div class="category-section mb-4">
                        <h6 class="category-header mb-3">
                            <i class="${categoryInfo.icon}" aria-hidden="true"></i>
                            ${categoryInfo.name} (${categoryServices.length})
                        </h6>
                        <div class="service-grid">
                            ${categoryServices.map(service => this.createServiceCard(service)).join('')}
                        </div>
                    </div>
                `;
            });
            this.container.innerHTML = html;
        }

        this.container.classList.remove('d-none');
    }

    filterByCategory(category) {
        this.renderServicesByCategory(this.services, category);
    }

    createServiceCard(service) {
        const statusKey = service.availability === 'limited' ? 'limited' : service.status;
        const statusConfig = STATUS_CONFIG[statusKey];
        const statusLabel = t('status.' + statusKey);
        const lastUpdated = service.lastUpdated.toLocaleString('ja-JP', {
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit',
            timeZone: 'Asia/Tokyo'
        });

        return `
            <div class="service-item">
                <div class="service-header">
                    <div class="service-info">
                        <div class="service-name">
                            <i class="${service.icon}" aria-hidden="true"></i>
                            ${service.name}
                        </div>
                        <div class="service-description">${service.displayName}</div>
                    </div>
                    <span class="status-badge ${statusConfig.class}">
                        <i class="${statusConfig.icon}" aria-hidden="true"></i>
                        ${statusLabel}
                    </span>
                </div>
                <div class="service-footer mt-2">
                    <small class="text-muted">最終更新: ${lastUpdated}</small>
                </div>
            </div>
        `;
    }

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

console.log('✓ ServiceStatusDisplay完了');

// ServiceCategoryFilterコンポーネント
class ServiceCategoryFilter {
    constructor(containerId, onFilterChange) {
        this.container = document.getElementById(containerId);
        this.onFilterChange = onFilterChange;
        this.activeCategory = null;
        this.services = [];
        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    updateServices(services) {
        this.services = services || [];
        this.render();
    }

    render() {
        // サービスからカテゴリを抽出
        const categories = [...new Set(this.services.map(service => service.category))];
        const categoryCounts = {};
        
        // カテゴリごとのサービス数をカウント
        categories.forEach(category => {
            categoryCounts[category] = this.services.filter(s => s.category === category).length;
        });

        const html = `
            <div class="category-filter">
                <div class="category-filter-header">
                    <h6 class="mb-2">
                        <i class="fas fa-filter me-2"></i>
                        カテゴリフィルター
                    </h6>
                </div>
                <div class="category-tabs">
                    <button 
                        class="category-tab ${this.activeCategory === null ? 'active' : ''}" 
                        data-category=""
                        type="button"
                    >
                        <i class="fas fa-th-large me-1"></i>
                        すべて
                        <span class="category-count">${this.services.length}</span>
                    </button>
                    ${categories.map(category => {
                        const categoryInfo = CATEGORIES[category] || { name: category, icon: 'fas fa-cube' };
                        return `
                            <button 
                                class="category-tab ${this.activeCategory === category ? 'active' : ''}" 
                                data-category="${category}"
                                type="button"
                            >
                                <i class="${categoryInfo.icon} me-1"></i>
                                ${categoryInfo.name}
                                <span class="category-count">${categoryCounts[category]}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        this.container.innerHTML = html;
    }

    setupEventListeners() {
        this.container.addEventListener('click', (e) => {
            const categoryTab = e.target.closest('.category-tab');
            if (categoryTab) {
                const category = categoryTab.dataset.category || null;
                this.setActiveCategory(category);
            }
        });
    }

    setActiveCategory(category) {
        this.activeCategory = category;
        this.render();
        
        if (this.onFilterChange) {
            this.onFilterChange(category);
        }
    }

    getActiveCategory() {
        return this.activeCategory;
    }

    clearFilter() {
        this.setActiveCategory(null);
    }
}

console.log('✓ ServiceCategoryFilter完了');

// RegionSelectorコンポーネント
class RegionSelector {
    constructor(containerId, onRegionChange) {
        this.container = document.getElementById(containerId);
        this.currentRegion = 'ap-northeast-1';
        this.regions = REGIONS;
        this.onRegionChange = onRegionChange;
        this.init();
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    render() {
        // リージョンを指定された順序でグループ化
        const primaryRegions = this.regions.filter(r => 
            ['ap-northeast-1', 'ap-northeast-3'].includes(r.id)
        );
        const usRegions = this.regions.filter(r => r.id.startsWith('us-'));
        const otherApacRegions = this.regions.filter(r => 
            r.id.startsWith('ap-') && !['ap-northeast-1', 'ap-northeast-3'].includes(r.id)
        );
        
        const renderRegionGroup = (regions, title) => `
            <div class="region-group">
                <h6 class="region-group-title">${title}</h6>
                ${regions.map(region => `
                    <button 
                        class="region-btn ${region.id === this.currentRegion ? 'active' : ''}" 
                        data-region="${region.id}"
                        type="button"
                    >
                        <span class="flag" aria-hidden="true">${region.flag}</span>
                        <div class="region-info">
                            <div class="region-code">${region.regionCode}</div>
                            <div class="region-name">${region.name}リージョン</div>
                            <small class="region-description">${region.displayName}</small>
                        </div>
                    </button>
                `).join('')}
            </div>
        `;

        const html = `
            ${renderRegionGroup(primaryRegions, '主要リージョン（日本）')}
            ${renderRegionGroup(usRegions, '米国')}
            ${renderRegionGroup(otherApacRegions, 'その他のアジアパシフィック')}
        `;

        this.container.innerHTML = html;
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

    selectRegion(regionId) {
        if (regionId === this.currentRegion) return;

        // 前の選択を解除
        const prevActive = this.container.querySelector('.region-btn.active');
        if (prevActive) {
            prevActive.classList.remove('active');
        }

        // 新しい選択をアクティブに
        const newActive = this.container.querySelector(`[data-region="${regionId}"]`);
        if (newActive) {
            newActive.classList.add('active');
        }

        this.currentRegion = regionId;
        
        if (this.onRegionChange) {
            this.onRegionChange(regionId);
        }
    }
}

console.log('✓ RegionSelector完了');

// メインアプリケーションクラス
class AWSRegionStatusMonitor {
    constructor() {
        this.themeManager = new ThemeManager();
        this.dataService = new DataService();
        this.currentRegion = 'ap-northeast-1';
    }

    async init() {
        try {
            console.log('アプリケーション初期化を開始します...');
            
            this.initializeComponents();
            await this.loadInitialData();
            
            console.log('AWS リージョンステータス監視アプリが初期化されました');
        } catch (error) {
            console.error('アプリケーション初期化エラー:', error);
            this.showGlobalError(`アプリケーションの初期化に失敗しました: ${error.message}`);
        }
    }

    initializeComponents() {
        try {
            console.log('RegionSelectorを初期化中...');
            this.regionSelector = new RegionSelector('regionSelector', (regionId) => {
                this.onRegionChange(regionId);
            });

            console.log('ServiceStatusDisplayを初期化中...');
            this.serviceDisplay = new ServiceStatusDisplay('statusContainer');
            
            console.log('ServiceCategoryFilterを初期化中...');
            this.categoryFilter = new ServiceCategoryFilter('categoryFilterContainer', (category) => {
                this.onCategoryChange(category);
            });
            
        } catch (error) {
            console.error('コンポーネント初期化エラー:', error);
            throw new Error(`コンポーネント初期化に失敗しました: ${error.message}`);
        }
    }

    async loadInitialData() {
        await this.loadRegionData(this.currentRegion);
    }

    async onRegionChange(regionId) {
        this.currentRegion = regionId;
        await this.loadRegionData(regionId);
    }

    async loadRegionData(regionId) {
        console.log(`loadRegionData開始: regionId=${regionId}`);
        try {
            console.log('ローディング表示を開始');
            this.serviceDisplay.showLoading();
            
            console.log('サービスステータスを取得中...');
            const services = await this.dataService.fetchAllServicesStatus(regionId);
            console.log(`取得したサービス数: ${services.length}`);
            
            // カテゴリフィルターのサービスデータを更新
            this.categoryFilter.updateServices(services);
            
            console.log('サービス表示を更新中...');
            // 現在のフィルター状態に応じて表示
            const activeCategory = this.categoryFilter.getActiveCategory();
            this.serviceDisplay.renderServicesByCategory(services, activeCategory);
            
            // アラートサマリーを更新
            this.updateAlertSummary(services);
            
            console.log('loadRegionData完了');
        } catch (error) {
            console.error('リージョンデータ読み込みエラー:', error);
            this.serviceDisplay.showError('データの読み込みに失敗しました');
        }
    }

    onCategoryChange(category) {
        console.log(`カテゴリフィルター変更: ${category || 'すべて'}`);
        this.serviceDisplay.filterByCategory(category);
    }

    updateAlertSummary(services) {
        // 問題のあるサービスを抽出
        const degradedServices = services.filter(s => s.status === 'degraded');
        const outageServices = services.filter(s => s.status === 'outage');
        const limitedServices = services.filter(s => s.availability === 'limited');
        
        // 既存のアラートを削除
        const existingAlert = document.querySelector('.alert-banner');
        if (existingAlert) {
            existingAlert.remove();
        }
        
        // 問題がある場合のみアラートを表示
        if (degradedServices.length > 0 || outageServices.length > 0 || limitedServices.length > 0) {
            this.showAlertBanner(degradedServices, outageServices, limitedServices);
        }
    }

    showAlertBanner(degradedServices, outageServices, limitedServices) {
        let alertType = 'warning';
        let alertTitle = '';
        let affectedServices = [];
        let textColor = '#000000';
        let backgroundColor = '#ffc107';
        
        if (outageServices.length > 0) {
            alertType = 'danger';
            alertTitle = `${outageServices.length}件のサービスで障害が発生しています`;
            affectedServices = outageServices;
            textColor = '#ffffff';
            backgroundColor = '#dc3545';
        } else if (degradedServices.length > 0) {
            alertType = 'warning';
            alertTitle = `${degradedServices.length}件のサービスで性能低下が発生しています`;
            affectedServices = degradedServices;
            textColor = '#000000';
            backgroundColor = '#ffc107';
        } else if (limitedServices.length > 0) {
            alertType = 'info';
            alertTitle = `${limitedServices.length}件のサービスが制限付きで利用可能です`;
            affectedServices = limitedServices;
            textColor = '#ffffff';
            backgroundColor = '#17a2b8';
        }
        
        const alertBanner = document.createElement('div');
        alertBanner.className = `alert alert-${alertType} alert-banner`;
        alertBanner.style.cssText = `
            background-color: ${backgroundColor} !important;
            color: ${textColor} !important;
            border-color: ${backgroundColor} !important;
        `;
        
        alertBanner.innerHTML = `
            <div class="d-flex justify-content-between align-items-start" style="color: ${textColor} !important;">
                <div class="flex-grow-1" style="color: ${textColor} !important;">
                    <h6 class="alert-heading mb-2" style="color: ${textColor} !important;">
                        <i class="fas fa-exclamation-triangle me-2" style="color: ${textColor} !important;"></i>
                        ${alertTitle}
                    </h6>
                    <p class="mb-2" style="color: ${textColor} !important;">${affectedServices.length}件のサービスで${alertType === 'danger' ? '障害' : alertType === 'warning' ? '性能低下' : '制限'}が発生中です。</p>
                    <div class="mb-0" style="color: ${textColor} !important;">
                        <strong style="color: ${textColor} !important;">影響サービス:</strong>
                        <div class="affected-services mt-1">
                            ${affectedServices.map(service => `
                                <span class="service-tag service-tag-${alertType}" data-service="${service.id}" style="background-color: ${backgroundColor}; color: ${textColor} !important; border-color: ${backgroundColor};">
                                    <i class="${service.icon} me-1" style="color: ${textColor} !important;"></i>
                                    <span style="color: ${textColor} !important;">${service.name}</span>
                                </span>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <button type="button" class="btn-close" onclick="this.parentElement.parentElement.remove()" style="color: ${textColor} !important;"></button>
            </div>
        `;
        
        // ヘッダーの後に挿入
        const header = document.querySelector('header');
        if (header && header.nextSibling) {
            header.parentNode.insertBefore(alertBanner, header.nextSibling);
        } else {
            document.body.insertBefore(alertBanner, document.body.firstChild);
        }
    }

    showGlobalError(message) {
        console.error('グローバルエラー:', message);
        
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
            <p><strong>エラー:</strong> ${message}</p>
            <button onclick="this.parentElement.remove()" style="margin-top: 10px; padding: 5px 10px;">閉じる</button>
        `;
        document.body.appendChild(errorDiv);
    }
}

console.log('✓ AWSRegionStatusMonitor完了');

// アプリケーション初期化
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM読み込み完了');
    
    try {
        console.log('アプリケーション初期化開始');
        window.awsStatusMonitor = new AWSRegionStatusMonitor();
        window.awsStatusMonitor.init().then(() => {
            console.log('✓ アプリケーション初期化完了');
        }).catch(error => {
            console.error('✗ アプリケーション初期化エラー:', error);
        });
        
    } catch (error) {
        console.error('✗ アプリケーション開始エラー:', error);
    }
});

console.log('✓ working.js 読み込み完了');