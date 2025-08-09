// AWS リージョンステータス監視 - データ定義

// リージョン定義
const REGIONS = [
    {
        id: 'ap-northeast-1',
        name: '東京',
        displayName: 'アジアパシフィック (東京)',
        timezone: 'Asia/Tokyo',
        flag: '🇯🇵'
    },
    {
        id: 'ap-northeast-3',
        name: '大阪',
        displayName: 'アジアパシフィック (大阪)',
        timezone: 'Asia/Tokyo',
        flag: '🇯🇵'
    },
    {
        id: 'ap-northeast-4',
        name: '台湾',
        displayName: 'アジアパシフィック (台湾)',
        timezone: 'Asia/Taipei',
        flag: '🇹🇼'
    }
];

// 全AWSサービス定義（カテゴリ別）
const AWS_SERVICES = [
    // Compute
    { id: 'ec2', name: 'Amazon EC2', displayName: 'Elastic Compute Cloud', category: 'Compute', icon: 'fas fa-server' },
    { id: 'lambda', name: 'AWS Lambda', displayName: 'Serverless Computing', category: 'Compute', icon: 'fas fa-bolt' },
    { id: 'ecs', name: 'Amazon ECS', displayName: 'Elastic Container Service', category: 'Compute', icon: 'fab fa-docker' },
    { id: 'eks', name: 'Amazon EKS', displayName: 'Elastic Kubernetes Service', category: 'Compute', icon: 'fas fa-dharmachakra' },
    { id: 'batch', name: 'AWS Batch', displayName: 'Batch Computing', category: 'Compute', icon: 'fas fa-tasks' },
    { id: 'fargate', name: 'AWS Fargate', displayName: 'Serverless Containers', category: 'Compute', icon: 'fas fa-cube' },
    
    // Storage
    { id: 's3', name: 'Amazon S3', displayName: 'Simple Storage Service', category: 'Storage', icon: 'fas fa-hdd' },
    { id: 'ebs', name: 'Amazon EBS', displayName: 'Elastic Block Store', category: 'Storage', icon: 'fas fa-database' },
    { id: 'efs', name: 'Amazon EFS', displayName: 'Elastic File System', category: 'Storage', icon: 'fas fa-folder-open' },
    { id: 'fsx', name: 'Amazon FSx', displayName: 'Fully Managed File Systems', category: 'Storage', icon: 'fas fa-file-archive' },
    
    // Database
    { id: 'rds', name: 'Amazon RDS', displayName: 'Relational Database Service', category: 'Database', icon: 'fas fa-database' },
    { id: 'dynamodb', name: 'Amazon DynamoDB', displayName: 'NoSQL Database', category: 'Database', icon: 'fas fa-table' },
    { id: 'elasticache', name: 'Amazon ElastiCache', displayName: 'In-Memory Caching', category: 'Database', icon: 'fas fa-memory' },
    { id: 'redshift', name: 'Amazon Redshift', displayName: 'Data Warehouse', category: 'Database', icon: 'fas fa-warehouse' },
    { id: 'aurora', name: 'Amazon Aurora', displayName: 'MySQL and PostgreSQL Compatible', category: 'Database', icon: 'fas fa-star' },
    
    // Networking
    { id: 'vpc', name: 'Amazon VPC', displayName: 'Virtual Private Cloud', category: 'Networking', icon: 'fas fa-network-wired' },
    { id: 'cloudfront', name: 'Amazon CloudFront', displayName: 'Content Delivery Network', category: 'Networking', icon: 'fas fa-globe' },
    { id: 'route53', name: 'Amazon Route 53', displayName: 'DNS Web Service', category: 'Networking', icon: 'fas fa-route' },
    { id: 'elb', name: 'Elastic Load Balancing', displayName: 'Load Balancer', category: 'Networking', icon: 'fas fa-balance-scale' },
    { id: 'apigateway', name: 'AWS API Gateway', displayName: 'API Management', category: 'Networking', icon: 'fas fa-door-open' },
    
    // Security & Identity
    { id: 'iam', name: 'AWS IAM', displayName: 'Identity and Access Management', category: 'Security', icon: 'fas fa-user-shield' },
    { id: 'cognito', name: 'Amazon Cognito', displayName: 'User Identity and Data Sync', category: 'Security', icon: 'fas fa-users' },
    { id: 'kms', name: 'AWS KMS', displayName: 'Key Management Service', category: 'Security', icon: 'fas fa-key' },
    { id: 'secrets-manager', name: 'AWS Secrets Manager', displayName: 'Secrets Management', category: 'Security', icon: 'fas fa-lock' },
    
    // Monitoring & Management
    { id: 'cloudwatch', name: 'Amazon CloudWatch', displayName: 'Monitoring & Observability', category: 'Management', icon: 'fas fa-chart-line' },
    { id: 'cloudtrail', name: 'AWS CloudTrail', displayName: 'API Logging', category: 'Management', icon: 'fas fa-shoe-prints' },
    { id: 'config', name: 'AWS Config', displayName: 'Configuration Management', category: 'Management', icon: 'fas fa-cogs' },
    { id: 'systems-manager', name: 'AWS Systems Manager', displayName: 'Operations Management', category: 'Management', icon: 'fas fa-tools' },
    
    // Application Integration
    { id: 'sns', name: 'Amazon SNS', displayName: 'Simple Notification Service', category: 'Integration', icon: 'fas fa-bell' },
    { id: 'sqs', name: 'Amazon SQS', displayName: 'Simple Queue Service', category: 'Integration', icon: 'fas fa-list' },
    { id: 'eventbridge', name: 'Amazon EventBridge', displayName: 'Event Bus', category: 'Integration', icon: 'fas fa-exchange-alt' },
    { id: 'step-functions', name: 'AWS Step Functions', displayName: 'Serverless Workflow', category: 'Integration', icon: 'fas fa-project-diagram' },
    
    // Analytics
    { id: 'kinesis', name: 'Amazon Kinesis', displayName: 'Real-time Data Streaming', category: 'Analytics', icon: 'fas fa-stream' },
    { id: 'athena', name: 'Amazon Athena', displayName: 'Interactive Query Service', category: 'Analytics', icon: 'fas fa-search' },
    { id: 'glue', name: 'AWS Glue', displayName: 'ETL Service', category: 'Analytics', icon: 'fas fa-link' },
    
    // Machine Learning
    { id: 'sagemaker', name: 'Amazon SageMaker', displayName: 'Machine Learning Platform', category: 'ML', icon: 'fas fa-brain' },
    { id: 'bedrock', name: 'Amazon Bedrock', displayName: 'Generative AI Service', category: 'ML', icon: 'fas fa-robot' },
    { id: 'rekognition', name: 'Amazon Rekognition', displayName: 'Image and Video Analysis', category: 'ML', icon: 'fas fa-eye' },
    
    // Developer Tools
    { id: 'codecommit', name: 'AWS CodeCommit', displayName: 'Source Control', category: 'DevTools', icon: 'fab fa-git-alt' },
    { id: 'codebuild', name: 'AWS CodeBuild', displayName: 'Build Service', category: 'DevTools', icon: 'fas fa-hammer' },
    { id: 'codedeploy', name: 'AWS CodeDeploy', displayName: 'Deployment Service', category: 'DevTools', icon: 'fas fa-rocket' },
    { id: 'codepipeline', name: 'AWS CodePipeline', displayName: 'CI/CD Pipeline', category: 'DevTools', icon: 'fas fa-code-branch' }
];

// リージョン別サービス対応表
const REGION_SERVICE_AVAILABILITY = {
    'ap-northeast-1': { // 東京
        available: [
            'ec2', 's3', 'rds', 'lambda', 'cloudfront', 'dynamodb', 'ecs', 'eks', 
            'batch', 'fargate', 'ebs', 'efs', 'fsx', 'elasticache', 'redshift', 'aurora',
            'vpc', 'route53', 'elb', 'apigateway', 'iam', 'cognito', 'kms', 'secrets-manager',
            'cloudwatch', 'cloudtrail', 'config', 'systems-manager', 'sns', 'sqs', 
            'eventbridge', 'step-functions', 'kinesis', 'athena', 'glue', 'sagemaker',
            'bedrock', 'rekognition', 'codecommit', 'codebuild', 'codedeploy', 'codepipeline'
        ],
        limited: [], // 制限付きで利用可能
        unavailable: [] // 利用不可
    },
    'ap-northeast-3': { // 大阪
        available: [
            'ec2', 's3', 'rds', 'lambda', 'dynamodb', 'ecs', 'fargate', 'ebs', 'efs',
            'elasticache', 'vpc', 'elb', 'iam', 'kms', 'cloudwatch', 'cloudtrail', 
            'sns', 'sqs', 'kinesis'
        ],
        limited: ['eks', 'redshift', 'aurora', 'sagemaker'], // 一部機能制限
        unavailable: [
            'batch', 'fsx', 'route53', 'apigateway', 'cognito', 'secrets-manager',
            'config', 'systems-manager', 'eventbridge', 'step-functions', 'athena', 
            'glue', 'bedrock', 'rekognition', 'codecommit', 'codebuild', 'codedeploy', 
            'codepipeline', 'cloudfront'
        ]
    },
    'ap-northeast-4': { // 台湾
        available: [
            'ec2', 's3', 'rds', 'lambda', 'dynamodb', 'ecs', 'fargate', 'ebs',
            'vpc', 'elb', 'iam', 'kms', 'cloudwatch', 'sns', 'sqs'
        ],
        limited: ['elasticache', 'cloudtrail'], // 一部機能制限
        unavailable: [
            'eks', 'batch', 'efs', 'fsx', 'redshift', 'aurora', 'cloudfront',
            'route53', 'apigateway', 'cognito', 'secrets-manager', 'config',
            'systems-manager', 'eventbridge', 'step-functions', 'kinesis', 'athena',
            'glue', 'sagemaker', 'bedrock', 'rekognition', 'codecommit', 'codebuild',
            'codedeploy', 'codepipeline'
        ]
    }
};

// サービスステータス定義
const SERVICE_STATUS = {
    OPERATIONAL: 'operational',    // 正常
    DEGRADED: 'degraded',         // 性能低下
    OUTAGE: 'outage'              // 障害発生
};

// 障害ステータス定義
const INCIDENT_STATUS = {
    INVESTIGATING: 'investigating',  // 調査中
    IDENTIFIED: 'identified',        // 原因特定
    MONITORING: 'monitoring',        // 監視中
    RESOLVED: 'resolved'             // 解決済み
};

// 障害重要度定義
const INCIDENT_SEVERITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
};

// カテゴリ定義（日本語表示用）
const CATEGORIES = {
    'Compute': { name: 'コンピューティング', icon: 'fas fa-microchip' },
    'Storage': { name: 'ストレージ', icon: 'fas fa-hdd' },
    'Database': { name: 'データベース', icon: 'fas fa-database' },
    'Networking': { name: 'ネットワーキング', icon: 'fas fa-network-wired' },
    'Security': { name: 'セキュリティ', icon: 'fas fa-shield-alt' },
    'Management': { name: '管理・監視', icon: 'fas fa-chart-bar' },
    'Integration': { name: 'アプリケーション統合', icon: 'fas fa-plug' },
    'Analytics': { name: 'アナリティクス', icon: 'fas fa-chart-pie' },
    'ML': { name: '機械学習', icon: 'fas fa-brain' },
    'DevTools': { name: '開発者ツール', icon: 'fas fa-code' }
};

// ステータス表示用設定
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
    outage: {
        label: '障害発生',
        class: 'status-outage',
        icon: 'fas fa-times-circle',
        color: '#dc3545'
    },
    limited: {
        label: '制限付き',
        class: 'status-limited',
        icon: 'fas fa-info-circle',
        color: '#17a2b8'
    },
    unavailable: {
        label: '利用不可',
        class: 'status-unavailable',
        icon: 'fas fa-ban',
        color: '#6c757d'
    }
};

// 障害ステータス表示用設定
const INCIDENT_STATUS_CONFIG = {
    investigating: {
        label: '調査中',
        class: 'incident-investigating',
        icon: 'fas fa-search',
        color: '#ffc107'
    },
    identified: {
        label: '原因特定',
        class: 'incident-identified',
        icon: 'fas fa-exclamation',
        color: '#fd7e14'
    },
    monitoring: {
        label: '監視中',
        class: 'incident-monitoring',
        icon: 'fas fa-eye',
        color: '#17a2b8'
    },
    resolved: {
        label: '解決済み',
        class: 'incident-resolved',
        icon: 'fas fa-check',
        color: '#28a745'
    }
};

// 古いDataUtilsオブジェクトは削除済み - クラス版を使用
/**
 * DataUtilsクラス
 * データ操作のユーティリティメソッドを提供
 */
class DataUtils {
    /**
     * サービスIDからサービス情報を取得
     */
    static getServiceById(serviceId) {
        return AWS_SERVICES.find(service => service.id === serviceId);
    }

    /**
     * リージョンIDからリージョン情報を取得
     */
    static getRegionById(regionId) {
        return REGIONS.find(region => region.id === regionId);
    }

    /**
     * 指定リージョンで利用可能なサービスを取得
     */
    static getAvailableServicesForRegion(regionId) {
        return REGION_SERVICE_AVAILABILITY[regionId] || {
            available: [],
            limited: [],
            unavailable: []
        };
    }

    /**
     * 現在のJST時刻を取得
     */
    static getCurrentJSTTime() {
        const now = new Date();
        const jstTime = new Date(now.getTime() + (9 * 60 * 60 * 1000)); // UTC+9
        return jstTime.toLocaleString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'Asia/Tokyo'
        });
    }

    /**
     * 日時をJST形式でフォーマット
     */
    static formatJSTTime(date) {
        if (!date) return '';
        
        const targetDate = new Date(date);
        return targetDate.toLocaleString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Tokyo'
        });
    }

    /**
     * サービス名を日本語で取得
     */
    static getServiceDisplayName(serviceId) {
        const service = this.getServiceById(serviceId);
        if (!service) return serviceId.toUpperCase();
        
        // 日本語名がある場合は併記、ない場合は英語名のみ
        const japaneseName = this.getJapaneseServiceName(serviceId);
        if (japaneseName && japaneseName !== service.name) {
            return `${service.name} (${japaneseName})`;
        }
        return service.name;
    }

    /**
     * サービスの日本語名を取得
     */
    static getJapaneseServiceName(serviceId) {
        const serviceNames = {
            'ec2': 'Elastic Compute Cloud',
            'lambda': 'サーバーレスコンピューティング',
            's3': 'Simple Storage Service',
            'rds': 'リレーショナルデータベース',
            'dynamodb': 'NoSQLデータベース',
            'vpc': 'Virtual Private Cloud',
            'cloudfront': 'コンテンツ配信ネットワーク',
            'route53': 'DNSウェブサービス',
            'elb': 'ロードバランサー',
            'iam': 'アイデンティティ・アクセス管理',
            'cloudwatch': '監視・可観測性',
            'sns': 'Simple Notification Service',
            'sqs': 'Simple Queue Service',
            'kinesis': 'リアルタイムデータストリーミング',
            'sagemaker': '機械学習プラットフォーム'
        };
        
        return serviceNames[serviceId] || null;
    }

    /**
     * カテゴリ名を日本語で取得
     */
    static getCategoryDisplayName(categoryId) {
        return CATEGORIES[categoryId]?.name || categoryId;
    }

    /**
     * リージョン名を日本語で取得
     */
    static getRegionDisplayName(regionId) {
        const region = this.getRegionById(regionId);
        return region ? region.displayName : regionId;
    }

    /**
     * サービスのアイコンを取得
     */
    static getServiceIcon(serviceId) {
        const service = this.getServiceById(serviceId);
        if (service && service.icon) {
            return service.icon;
        }
        
        // カテゴリベースのデフォルトアイコン
        const categoryIcons = {
            'Compute': 'fas fa-microchip',
            'Storage': 'fas fa-hdd',
            'Database': 'fas fa-database',
            'Networking': 'fas fa-network-wired',
            'Security': 'fas fa-shield-alt',
            'Management': 'fas fa-cogs',
            'Integration': 'fas fa-plug',
            'Analytics': 'fas fa-chart-bar',
            'ML': 'fas fa-brain',
            'DevTools': 'fas fa-code'
        };
        
        if (service && service.category) {
            return categoryIcons[service.category] || 'fas fa-cube';
        }
        
        return 'fas fa-cube';
    }

    /**
     * 時間の差分を計算（人間が読みやすい形式）
     */
    static getTimeAgo(date) {
        const now = new Date();
        const targetDate = new Date(date);
        const diffMs = now - targetDate;
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMinutes < 1) {
            return 'たった今';
        } else if (diffMinutes < 60) {
            return `${diffMinutes}分前`;
        } else if (diffHours < 24) {
            return `${diffHours}時間前`;
        } else if (diffDays < 7) {
            return `${diffDays}日前`;
        } else {
            return this.formatJSTTime(date);
        }
    }

    /**
     * データの妥当性をチェック
     */
    static validateServiceData(service) {
        return service && 
               typeof service.id === 'string' && 
               typeof service.name === 'string' && 
               typeof service.category === 'string';
    }

    /**
     * データの妥当性をチェック（リージョン）
     */
    static validateRegionData(region) {
        return region && 
               typeof region.id === 'string' && 
               typeof region.name === 'string' && 
               typeof region.displayName === 'string';
    }

    /**
     * カテゴリ別にサービスをグループ化
     */
    static getServicesByCategory(regionId, category = null) {
        const availability = this.getAvailableServicesForRegion(regionId);
        const allServices = [...availability.available, ...availability.limited];
        
        let services = AWS_SERVICES.filter(service => 
            allServices.includes(service.id)
        );

        if (category) {
            services = services.filter(service => service.category === category);
        }

        return services;
    }

    /**
     * サービスの利用可能性を判定
     */
    static getServiceAvailability(serviceId, regionId) {
        const availability = REGION_SERVICE_AVAILABILITY[regionId];
        if (!availability) return 'unavailable';

        if (availability.available.includes(serviceId)) {
            return 'available';
        } else if (availability.limited.includes(serviceId)) {
            return 'limited';
        } else {
            return 'unavailable';
        }
    }

    /**
     * 時刻のみフォーマット
     */
    static formatJSTTimeOnly(date) {
        return new Date(date).toLocaleString('ja-JP', {
            timeZone: 'Asia/Tokyo',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * 日付のみフォーマット
     */
    static formatJSTDateOnly(date) {
        return new Date(date).toLocaleString('ja-JP', {
            timeZone: 'Asia/Tokyo',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    /**
     * 相対時間表示
     */
    static formatRelativeTime(date) {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days > 0) {
            return `${days}日前`;
        } else if (hours > 0) {
            return `${hours}時間前`;
        } else if (minutes > 0) {
            return `${minutes}分前`;
        } else {
            return '今';
        }
    }

    /**
     * 継続時間をフォーマット
     */
    static formatDuration(startTime, endTime = null) {
        const end = endTime ? new Date(endTime) : new Date();
        const start = new Date(startTime);
        const diff = end - start;
        
        const minutes = Math.floor(diff / (1000 * 60));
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
     * タイムゾーン情報を取得
     */
    static getTimezoneInfo() {
        const now = new Date();
        const jstOffset = 9; // JST = UTC+9
        const localOffset = -now.getTimezoneOffset() / 60;
        
        return {
            jst: {
                name: '日本標準時',
                abbreviation: 'JST',
                offset: '+09:00',
                offsetHours: jstOffset
            },
            local: {
                name: Intl.DateTimeFormat().resolvedOptions().timeZone,
                offset: localOffset >= 0 ? `+${localOffset.toString().padStart(2, '0')}:00` : `${localOffset.toString().padStart(3, '0')}:00`,
                offsetHours: localOffset
            },
            isDifferent: jstOffset !== localOffset
        };
    }

    /**
     * 現在時刻を複数タイムゾーンで表示
     */
    static getCurrentTimeMultiZone() {
        const now = new Date();
        const timezoneInfo = this.getTimezoneInfo();
        
        return {
            jst: {
                time: this.getCurrentJSTTime(),
                timezone: 'JST',
                offset: '+09:00'
            },
            local: timezoneInfo.isDifferent ? {
                time: now.toLocaleString('ja-JP'),
                timezone: timezoneInfo.local.name,
                offset: timezoneInfo.local.offset
            } : null
        };
    }
}