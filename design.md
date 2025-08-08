# Design Document

## Overview

AWS東京・大阪・台湾リージョンのサービスステータス監視アプリケーションは、フロントエンドのみで動作するSPA（Single Page Application）として設計します。AWS Health APIは有料サポートプランが必要なため、代替として公開されているAWS Status Pageの情報を活用し、モックデータと組み合わせてリアルタイム監視機能を提供します。

## Architecture

### システム構成
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Web Browser   │    │   Static Files   │    │  External APIs  │
│                 │◄──►│                  │◄──►│                 │
│  - HTML/CSS/JS  │    │  - index.html    │    │ - AWS Status    │
│  - Bootstrap UI │    │  - app.js        │    │ - Mock Data     │
│  - Responsive   │    │  - style.css     │    │ - Local Storage │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### データフロー
1. **初期化**: アプリケーション起動時にデフォルトリージョン（東京）のデータを読み込み
2. **リージョン切り替え**: ユーザーがリージョンを選択すると該当データを取得・表示
3. **自動更新**: 5分間隔でバックグラウンド更新を実行
4. **手動更新**: ユーザーが更新ボタンをクリックで即座に更新

## Components and Interfaces

### 1. RegionSelector Component
**責任**: リージョン選択UI
```javascript
class RegionSelector {
  - currentRegion: string
  - regions: Array<Region>
  + selectRegion(regionId: string): void
  + getCurrentRegion(): Region
}
```

### 2. ServiceStatusDisplay Component
**責任**: サービスステータス表示（カテゴリ別グループ化）
```javascript
class ServiceStatusDisplay {
  - services: Array<Service>
  - statusContainer: HTMLElement
  - categoryFilter: string
  + renderServices(services: Array<Service>): void
  + renderServicesByCategory(services: Array<Service>): void
  + updateServiceStatus(serviceId: string, status: ServiceStatus): void
  + getStatusBadgeClass(status: string): string
  + filterByCategory(category: string): void
  + getServicesByRegion(regionId: string): Array<Service>
}
```

### 3. IncidentHistory Component
**責任**: 障害・メンテナンス履歴表示
```javascript
class IncidentHistory {
  - incidents: Array<Incident>
  - incidentsContainer: HTMLElement
  + renderIncidents(incidents: Array<Incident>): void
  + filterIncidentsByRegion(regionId: string): Array<Incident>
}
```

### 4. DataService
**責任**: データ取得・管理（全サービス対応）
```javascript
class DataService {
  - cache: Map<string, any>
  - lastUpdate: Date
  - regionServiceMap: Map<string, Array<string>>
  + fetchAllServicesStatus(regionId: string): Promise<Array<Service>>
  + fetchServicesByCategory(regionId: string, category: string): Promise<Array<Service>>
  + fetchIncidents(regionId: string): Promise<Array<Incident>>
  + getAvailableServicesForRegion(regionId: string): Array<string>
  + getCachedData(key: string): any
  + setCachedData(key: string, data: any): void
  + isServiceAvailableInRegion(serviceId: string, regionId: string): boolean
}
```

### 5. AutoRefreshManager
**責任**: 自動更新制御
```javascript
class AutoRefreshManager {
  - intervalId: number
  - refreshInterval: number = 300000 // 5分
  + startAutoRefresh(): void
  + stopAutoRefresh(): void
  + manualRefresh(): Promise<void>
}
```

## Data Models

### Region Model
```javascript
interface Region {
  id: string;           // 'ap-northeast-1', 'ap-northeast-3', 'ap-northeast-4'
  name: string;         // '東京', '大阪', '台湾'
  displayName: string;  // 'アジアパシフィック (東京)'
  timezone: string;     // 'Asia/Tokyo'
}
```

### Service Model
```javascript
interface Service {
  id: string;           // 'ec2', 's3', 'rds', etc.
  name: string;         // 'Amazon EC2'
  displayName: string;  // 'Elastic Compute Cloud'
  status: ServiceStatus;
  region: string;
  lastUpdated: Date;
  description?: string;
}

enum ServiceStatus {
  OPERATIONAL = 'operational',    // 正常
  DEGRADED = 'degraded',         // 性能低下
  OUTAGE = 'outage'              // 障害発生
}
```

### Incident Model
```javascript
interface Incident {
  id: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  affectedServices: Array<string>;
  region: string;
  startTime: Date;
  endTime?: Date;
  lastUpdated: Date;
}

enum IncidentStatus {
  INVESTIGATING = 'investigating',  // 調査中
  IDENTIFIED = 'identified',        // 原因特定
  MONITORING = 'monitoring',        // 監視中
  RESOLVED = 'resolved'             // 解決済み
}

enum IncidentSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}
```

## Error Handling

### 1. ネットワークエラー処理
- **接続タイムアウト**: 10秒でタイムアウト、リトライ機能付き
- **API エラー**: エラーメッセージを日本語で表示
- **キャッシュフォールバック**: ネットワークエラー時はキャッシュデータを使用

### 2. データ検証
- **レスポンス検証**: 受信データの形式・必須フィールドをチェック
- **サニタイゼーション**: XSS対策のためHTMLエスケープ処理
- **デフォルト値**: 不正データの場合はデフォルト値を使用

### 3. ユーザーフィードバック
```javascript
class ErrorHandler {
  + showError(message: string, type: 'warning' | 'error'): void
  + showNetworkError(): void
  + showDataError(): void
  + clearErrors(): void
}
```

## Testing Strategy

### 1. 単体テスト
- **Jest**: JavaScript単体テスト
- **対象**: DataService, 各Component, ユーティリティ関数
- **カバレッジ**: 80%以上を目標

### 2. 統合テスト
- **Cypress**: E2Eテスト
- **シナリオ**:
  - リージョン切り替え動作
  - 自動更新機能
  - レスポンシブデザイン
  - エラーハンドリング

### 3. パフォーマンステスト
- **Lighthouse**: パフォーマンス測定
- **目標値**:
  - Performance Score: 90+
  - First Contentful Paint: < 2秒
  - Largest Contentful Paint: < 3秒

### 4. アクセシビリティテスト
- **axe-core**: アクセシビリティ検証
- **WCAG 2.1 AA準拠**: 色覚異常対応、キーボード操作対応

## Implementation Details

### 1. 対象AWSサービス（全サービス対応）
```javascript
const AWS_SERVICES = [
  // Compute
  { id: 'ec2', name: 'Amazon EC2', displayName: 'Elastic Compute Cloud', category: 'Compute' },
  { id: 'lambda', name: 'AWS Lambda', displayName: 'Serverless Computing', category: 'Compute' },
  { id: 'ecs', name: 'Amazon ECS', displayName: 'Elastic Container Service', category: 'Compute' },
  { id: 'eks', name: 'Amazon EKS', displayName: 'Elastic Kubernetes Service', category: 'Compute' },
  { id: 'batch', name: 'AWS Batch', displayName: 'Batch Computing', category: 'Compute' },
  { id: 'fargate', name: 'AWS Fargate', displayName: 'Serverless Containers', category: 'Compute' },
  
  // Storage
  { id: 's3', name: 'Amazon S3', displayName: 'Simple Storage Service', category: 'Storage' },
  { id: 'ebs', name: 'Amazon EBS', displayName: 'Elastic Block Store', category: 'Storage' },
  { id: 'efs', name: 'Amazon EFS', displayName: 'Elastic File System', category: 'Storage' },
  { id: 'fsx', name: 'Amazon FSx', displayName: 'Fully Managed File Systems', category: 'Storage' },
  
  // Database
  { id: 'rds', name: 'Amazon RDS', displayName: 'Relational Database Service', category: 'Database' },
  { id: 'dynamodb', name: 'Amazon DynamoDB', displayName: 'NoSQL Database', category: 'Database' },
  { id: 'elasticache', name: 'Amazon ElastiCache', displayName: 'In-Memory Caching', category: 'Database' },
  { id: 'redshift', name: 'Amazon Redshift', displayName: 'Data Warehouse', category: 'Database' },
  { id: 'aurora', name: 'Amazon Aurora', displayName: 'MySQL and PostgreSQL Compatible', category: 'Database' },
  
  // Networking
  { id: 'vpc', name: 'Amazon VPC', displayName: 'Virtual Private Cloud', category: 'Networking' },
  { id: 'cloudfront', name: 'Amazon CloudFront', displayName: 'Content Delivery Network', category: 'Networking' },
  { id: 'route53', name: 'Amazon Route 53', displayName: 'DNS Web Service', category: 'Networking' },
  { id: 'elb', name: 'Elastic Load Balancing', displayName: 'Load Balancer', category: 'Networking' },
  { id: 'apigateway', name: 'AWS API Gateway', displayName: 'API Management', category: 'Networking' },
  
  // Security & Identity
  { id: 'iam', name: 'AWS IAM', displayName: 'Identity and Access Management', category: 'Security' },
  { id: 'cognito', name: 'Amazon Cognito', displayName: 'User Identity and Data Sync', category: 'Security' },
  { id: 'kms', name: 'AWS KMS', displayName: 'Key Management Service', category: 'Security' },
  { id: 'secrets-manager', name: 'AWS Secrets Manager', displayName: 'Secrets Management', category: 'Security' },
  
  // Monitoring & Management
  { id: 'cloudwatch', name: 'Amazon CloudWatch', displayName: 'Monitoring & Observability', category: 'Management' },
  { id: 'cloudtrail', name: 'AWS CloudTrail', displayName: 'API Logging', category: 'Management' },
  { id: 'config', name: 'AWS Config', displayName: 'Configuration Management', category: 'Management' },
  { id: 'systems-manager', name: 'AWS Systems Manager', displayName: 'Operations Management', category: 'Management' },
  
  // Application Integration
  { id: 'sns', name: 'Amazon SNS', displayName: 'Simple Notification Service', category: 'Integration' },
  { id: 'sqs', name: 'Amazon SQS', displayName: 'Simple Queue Service', category: 'Integration' },
  { id: 'eventbridge', name: 'Amazon EventBridge', displayName: 'Event Bus', category: 'Integration' },
  { id: 'step-functions', name: 'AWS Step Functions', displayName: 'Serverless Workflow', category: 'Integration' },
  
  // Analytics
  { id: 'kinesis', name: 'Amazon Kinesis', displayName: 'Real-time Data Streaming', category: 'Analytics' },
  { id: 'athena', name: 'Amazon Athena', displayName: 'Interactive Query Service', category: 'Analytics' },
  { id: 'glue', name: 'AWS Glue', displayName: 'ETL Service', category: 'Analytics' },
  
  // Machine Learning
  { id: 'sagemaker', name: 'Amazon SageMaker', displayName: 'Machine Learning Platform', category: 'ML' },
  { id: 'bedrock', name: 'Amazon Bedrock', displayName: 'Generative AI Service', category: 'ML' },
  { id: 'rekognition', name: 'Amazon Rekognition', displayName: 'Image and Video Analysis', category: 'ML' },
  
  // Developer Tools
  { id: 'codecommit', name: 'AWS CodeCommit', displayName: 'Source Control', category: 'DevTools' },
  { id: 'codebuild', name: 'AWS CodeBuild', displayName: 'Build Service', category: 'DevTools' },
  { id: 'codedeploy', name: 'AWS CodeDeploy', displayName: 'Deployment Service', category: 'DevTools' },
  { id: 'codepipeline', name: 'AWS CodePipeline', displayName: 'CI/CD Pipeline', category: 'DevTools' }
];
```

### 2. リージョン設定
```javascript
const REGIONS = [
  {
    id: 'ap-northeast-1',
    name: '東京',
    displayName: 'アジアパシフィック (東京)',
    timezone: 'Asia/Tokyo'
  },
  {
    id: 'ap-northeast-3',
    name: '大阪',
    displayName: 'アジアパシフィック (大阪)',
    timezone: 'Asia/Tokyo'
  },
  {
    id: 'ap-northeast-4',
    name: '台湾',
    displayName: 'アジアパシフィック (台湾)',
    timezone: 'Asia/Taipei'
  }
];
```

### 3. レスポンシブブレークポイント・レイアウト設計
```css
/* ブレークポイント定義 */
:root {
  --breakpoint-sm: 576px;   /* スマートフォン（縦） */
  --breakpoint-md: 768px;   /* タブレット（縦） */
  --breakpoint-lg: 992px;   /* タブレット（横）・小型ノートPC */
  --breakpoint-xl: 1200px;  /* デスクトップ */
  --breakpoint-xxl: 1400px; /* 大型デスクトップ */
}

/* レイアウト設計 */
/* デスクトップ（> 992px）: 3カラムレイアウト */
@media (min-width: 992px) {
  .layout-desktop {
    display: grid;
    grid-template-columns: 300px 1fr 400px;
    grid-template-areas: 
      "sidebar main incidents";
    gap: 20px;
  }
}

/* タブレット（768px - 991px）: 2カラムレイアウト */
@media (min-width: 768px) and (max-width: 991px) {
  .layout-tablet {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-areas: 
      "sidebar main"
      "incidents incidents";
    gap: 15px;
  }
}

/* スマートフォン（< 768px）: 1カラムレイアウト */
@media (max-width: 767px) {
  .layout-mobile {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  
  /* タッチフレンドリーなボタンサイズ */
  .btn-touch {
    min-height: 44px;
    min-width: 44px;
    padding: 12px 16px;
  }
  
  /* サービス一覧をカード形式で表示 */
  .service-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
  }
}

/* 横向きスマートフォン対応 */
@media (max-width: 767px) and (orientation: landscape) {
  .service-grid {
    grid-template-columns: 1fr 1fr;
  }
}
```

### 4. カラーパレット
```css
:root {
  --status-operational: #28a745;  /* 緑 - 正常 */
  --status-degraded: #ffc107;     /* 黄 - 性能低下 */
  --status-outage: #dc3545;       /* 赤 - 障害 */
  --bg-primary: #007bff;          /* プライマリ背景 */
  --text-primary: #212529;        /* メインテキスト */
  --text-secondary: #6c757d;      /* セカンダリテキスト */
}
```

### 5. データ更新戦略
- **初回読み込み**: アプリ起動時に全リージョンのデータを並行取得
- **リージョン切り替え**: 既にキャッシュがある場合は即座に表示、なければ取得
- **自動更新**: 現在表示中のリージョンのみ更新
- **キャッシュ有効期限**: 5分間
### 6.
 ResponsiveLayoutManager
**責任**: レスポンシブレイアウト制御
```javascript
class ResponsiveLayoutManager {
  - currentBreakpoint: string
  - layoutContainer: HTMLElement
  + detectBreakpoint(): string
  + applyLayout(breakpoint: string): void
  + handleOrientationChange(): void
  + optimizeForTouch(): void
  + setupResizeListener(): void
}
```

### 7. ServiceCategoryFilter
**責任**: サービスカテゴリフィルタリング
```javascript
class ServiceCategoryFilter {
  - categories: Array<string>
  - activeCategory: string
  - filterContainer: HTMLElement
  + renderCategoryTabs(): void
  + filterServices(category: string): void
  + getServiceCountByCategory(category: string): number
  + resetFilter(): void
}
```

## Regional Service Availability

### リージョン別サービス対応表
```javascript
const REGION_SERVICE_AVAILABILITY = {
  'ap-northeast-1': { // 東京
    available: ['ec2', 's3', 'rds', 'lambda', 'cloudfront', 'dynamodb', 'ecs', 'eks', 
               'batch', 'fargate', 'ebs', 'efs', 'fsx', 'elasticache', 'redshift', 'aurora',
               'vpc', 'route53', 'elb', 'apigateway', 'iam', 'cognito', 'kms', 'secrets-manager',
               'cloudwatch', 'cloudtrail', 'config', 'systems-manager', 'sns', 'sqs', 
               'eventbridge', 'step-functions', 'kinesis', 'athena', 'glue', 'sagemaker',
               'bedrock', 'rekognition', 'codecommit', 'codebuild', 'codedeploy', 'codepipeline'],
    limited: [], // 制限付きで利用可能
    unavailable: [] // 利用不可
  },
  'ap-northeast-3': { // 大阪
    available: ['ec2', 's3', 'rds', 'lambda', 'dynamodb', 'ecs', 'fargate', 'ebs', 'efs',
               'elasticache', 'vpc', 'elb', 'iam', 'kms', 'cloudwatch', 'cloudtrail', 
               'sns', 'sqs', 'kinesis'],
    limited: ['eks', 'redshift', 'aurora', 'sagemaker'], // 一部機能制限
    unavailable: ['batch', 'fsx', 'route53', 'apigateway', 'cognito', 'secrets-manager',
                 'config', 'systems-manager', 'eventbridge', 'step-functions', 'athena', 
                 'glue', 'bedrock', 'rekognition', 'codecommit', 'codebuild', 'codedeploy', 
                 'codepipeline']
  },
  'ap-northeast-4': { // 台湾
    available: ['ec2', 's3', 'rds', 'lambda', 'dynamodb', 'ecs', 'fargate', 'ebs',
               'vpc', 'elb', 'iam', 'kms', 'cloudwatch', 'sns', 'sqs'],
    limited: ['elasticache', 'cloudtrail'], // 一部機能制限
    unavailable: ['eks', 'batch', 'efs', 'fsx', 'redshift', 'aurora', 'cloudfront',
                 'route53', 'apigateway', 'cognito', 'secrets-manager', 'config',
                 'systems-manager', 'eventbridge', 'step-functions', 'kinesis', 'athena',
                 'glue', 'sagemaker', 'bedrock', 'rekognition', 'codecommit', 'codebuild',
                 'codedeploy', 'codepipeline']
  }
};
```