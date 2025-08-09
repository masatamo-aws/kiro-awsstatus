# Design Document

## Overview

AWS複数リージョンのサービスステータス監視アプリケーションは、フロントエンドのみで動作するSPA（Single Page Application）として設計します。10のAWSリージョンに対応し、カテゴリフィルター機能、ダークモード対応、アラート機能を提供する包括的な監視ソリューションです。

## Architecture

### システム構成
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Web Browser   │    │   Static Files   │    │  External APIs  │
│                 │◄──►│                  │◄──►│                 │
│  - HTML/CSS/JS  │    │  - index.html    │    │ - AWS Status    │
│  - Bootstrap UI │    │  - working.js    │    │ - Mock Data     │
│  - Responsive   │    │  - style.css     │    │ - Local Storage │
│  - Dark Mode    │    │  - i18n.js       │    │ - Theme Storage │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### データフロー
1. **初期化**: アプリケーション起動時にデフォルトリージョン（東京）のデータを読み込み
2. **リージョン切り替え**: ユーザーがリージョンを選択すると該当データを取得・表示
3. **カテゴリフィルター**: 選択されたカテゴリのサービスのみ表示
4. **自動更新**: 5分間隔でバックグラウンド更新を実行
5. **手動更新**: ユーザーが更新ボタンをクリックで即座に更新
6. **テーマ管理**: ライト・ダークモードの切り替えと設定保存

## Components and Interfaces

### 1. ThemeManager Component
**責任**: ダークモード・ライトモード管理
```javascript
class ThemeManager {
  - currentTheme: string
  + init(): void
  + applyTheme(theme: string): void
  + toggleTheme(theme: string): void
  + getStoredTheme(): string
  + getPreferredTheme(): string
  + setupEventListeners(): void
}
```

### 2. RegionSelector Component
**責任**: リージョン選択UI（10リージョン対応）
```javascript
class RegionSelector {
  - currentRegion: string
  - regions: Array<Region>
  + selectRegion(regionId: string): void
  + getCurrentRegion(): Region
  + render(): void
  + setupEventListeners(): void
  + setupKeyboardNavigation(): void
}
```

### 3. ServiceStatusDisplay Component
**責任**: サービスステータス表示（カテゴリ別グループ化）
```javascript
class ServiceStatusDisplay {
  - services: Array<Service>
  - filteredServices: Array<Service>
  - currentCategory: string
  + renderServices(services: Array<Service>, filterCategory?: string): void
  + renderServicesByCategory(services: Array<Service>): void
  + filterByCategory(category: string): void
  + createServiceCard(service: Service): string
  + showLoading(): void
  + hideLoading(): void
  + showError(message: string): void
}
```

### 4. ServiceCategoryFilter Component
**責任**: サービスカテゴリフィルタリング
```javascript
class ServiceCategoryFilter {
  - activeCategory: string
  - services: Array<Service>
  + updateServices(services: Array<Service>): void
  + render(): void
  + setActiveCategory(category: string): void
  + getActiveCategory(): string
  + clearFilter(): void
  + setupEventListeners(): void
}
```

### 5. DataService
**責任**: データ取得・管理（全リージョン・全サービス対応）
```javascript
class DataService {
  - cache: Map<string, any>
  - lastUpdate: Date
  - regionServiceMap: Map<string, Array<string>>
  + fetchAllServicesStatus(regionId: string): Promise<Array<Service>>
  + fetchServicesByCategory(regionId: string, category: string): Promise<Array<Service>>
  + fetchIncidents(regionId: string): Promise<Array<Incident>>
  + getAvailableServicesForRegion(regionId: string): Array<string>
  + generateMockServiceData(regionId: string): Array<Service>
  + generateMockIncidentData(regionId: string): Array<Incident>
  + getCachedData(key: string): any
  + setCachedData(key: string, data: any): void
  + isCacheValid(key: string): boolean
}
```

### 6. AWSRegionStatusMonitor (Main Application)
**責任**: 全コンポーネントの統合・管理
```javascript
class AWSRegionStatusMonitor {
  - themeManager: ThemeManager
  - regionSelector: RegionSelector
  - serviceDisplay: ServiceStatusDisplay
  - categoryFilter: ServiceCategoryFilter
  - dataService: DataService
  - currentRegion: string
  + init(): Promise<void>
  + initializeComponents(): void
  + loadInitialData(): Promise<void>
  + onRegionChange(regionId: string): Promise<void>
  + onCategoryChange(category: string): void
  + loadRegionData(regionId: string): Promise<void>
  + updateAlertSummary(services: Array<Service>): void
  + showAlertBanner(degradedServices, outageServices, limitedServices): void
}
```

## Data Models

### Region Model (10リージョン対応)
```javascript
interface Region {
  id: string;           // 'ap-northeast-1', 'us-east-1', etc.
  name: string;         // '東京', 'バージニア北部', etc.
  displayName: string;  // 'アジアパシフィック (東京)'
  regionCode: string;   // 'ap-northeast-1'
  timezone: string;     // 'Asia/Tokyo', 'America/New_York'
  flag: string;         // '🇯🇵', '🇺🇸'
}
```

### Service Model
```javascript
interface Service {
  id: string;           // 'ec2', 's3', 'rds', etc.
  name: string;         // 'Amazon EC2'
  displayName: string;  // 'Elastic Compute Cloud'
  category: string;     // 'Compute', 'Storage', 'Database'
  icon: string;         // 'fas fa-server'
  status: ServiceStatus;
  region: string;
  lastUpdated: Date;
  availability: string; // 'available', 'limited', 'unavailable'
}

enum ServiceStatus {
  OPERATIONAL = 'operational',    // 正常
  DEGRADED = 'degraded',         // 性能低下
  OUTAGE = 'outage',             // 障害発生
  LIMITED = 'limited'            // 制限付き
}
```

### Category Model
```javascript
interface Category {
  id: string;           // 'Compute', 'Storage', etc.
  name: string;         // 'コンピューティング', 'ストレージ'
  icon: string;         // 'fas fa-microchip'
}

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
  + showGlobalError(message: string): void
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
  - カテゴリフィルター機能
  - テーマ切り替え機能
  - アラート表示機能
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

### 1. 対象AWSリージョン（10リージョン）
```javascript
const REGIONS = [
  // 主要リージョン（日本）
  { id: 'ap-northeast-1', name: '東京', displayName: 'アジアパシフィック (東京)', regionCode: 'ap-northeast-1', timezone: 'Asia/Tokyo', flag: '🇯🇵' },
  { id: 'ap-northeast-3', name: '大阪', displayName: 'アジアパシフィック (大阪)', regionCode: 'ap-northeast-3', timezone: 'Asia/Tokyo', flag: '🇯🇵' },
  
  // 米国
  { id: 'us-east-1', name: 'バージニア北部', displayName: '米国東部 (バージニア北部)', regionCode: 'us-east-1', timezone: 'America/New_York', flag: '🇺🇸' },
  { id: 'us-east-2', name: 'オハイオ', displayName: '米国東部 (オハイオ)', regionCode: 'us-east-2', timezone: 'America/New_York', flag: '🇺🇸' },
  { id: 'us-west-1', name: 'カリフォルニア北部', displayName: '米国西部 (カリフォルニア北部)', regionCode: 'us-west-1', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
  { id: 'us-west-2', name: 'オレゴン', displayName: '米国西部 (オレゴン)', regionCode: 'us-west-2', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
  
  // その他のアジアパシフィック
  { id: 'ap-northeast-2', name: 'ソウル', displayName: 'アジアパシフィック (ソウル)', regionCode: 'ap-northeast-2', timezone: 'Asia/Seoul', flag: '🇰🇷' },
  { id: 'ap-east-1', name: '香港', displayName: 'アジアパシフィック (香港)', regionCode: 'ap-east-1', timezone: 'Asia/Hong_Kong', flag: '🇭🇰' },
  { id: 'ap-east-2', name: '台湾', displayName: 'アジアパシフィック (台湾)', regionCode: 'ap-east-2', timezone: 'Asia/Taipei', flag: '🇹🇼' },
  { id: 'ap-southeast-1', name: 'シンガポール', displayName: 'アジアパシフィック (シンガポール)', regionCode: 'ap-southeast-1', timezone: 'Asia/Singapore', flag: '🇸🇬' }
];
```

### 2. レスポンシブブレークポイント・レイアウト設計
```css
/* ブレークポイント定義 */
:root {
  --breakpoint-sm: 576px;   /* スマートフォン（縦） */
  --breakpoint-md: 768px;   /* タブレット（縦） */
  --breakpoint-lg: 992px;   /* タブレット（横）・小型ノートPC */
  --breakpoint-xl: 1200px;  /* デスクトップ */
  --breakpoint-xxl: 1400px; /* 大型デスクトップ */
}

/* ダークモード対応 */
[data-theme="dark"] {
  --status-operational: #20c997;
  --status-degraded: #ffc107;
  --status-outage: #dc3545;
  --status-limited: #20c997;
  --bg-primary: #0d6efd;
  --text-primary: #f8f9fa;
  --text-secondary: #adb5bd;
  --border-color: #495057;
  --bg-body: #212529;
  --bg-surface: #343a40;
}
```

### 3. カテゴリフィルター設計
```css
.category-filter {
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.category-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  color: var(--text-primary);
  border-radius: 20px;
  font-size: 0.85em;
  cursor: pointer;
  transition: all 0.2s ease;
}

.category-tab.active {
  background: var(--bg-primary);
  color: white;
  border-color: var(--bg-primary);
}
```

### 4. アラートバナー設計
```css
.alert-banner {
  margin: 0;
  border-radius: 0;
  border-left: none;
  border-right: none;
  border-top: none;
}

.alert-banner.alert-warning {
  background-color: #ffc107 !important;
  border-color: #ffc107 !important;
  color: #000000 !important;
}

.alert-banner.alert-danger {
  background-color: #dc3545 !important;
  border-color: #dc3545 !important;
  color: #ffffff !important;
}
```

### 5. Regional Service Availability（10リージョン対応）
```javascript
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
```

### 6. データ更新戦略
- **初回読み込み**: アプリ起動時にデフォルトリージョン（東京）のデータを読み込み
- **リージョン切り替え**: 既にキャッシュがある場合は即座に表示、なければ取得
- **カテゴリフィルター**: クライアントサイドでフィルタリング処理
- **自動更新**: 現在表示中のリージョンのみ更新
- **キャッシュ有効期限**: 5分間
- **テーマ保存**: LocalStorageにテーマ設定を永続化

### 7. パフォーマンス最適化
- **遅延読み込み**: 非表示リージョンのデータは必要時に読み込み
- **仮想スクロール**: 大量のサービス一覧表示時の最適化
- **デバウンス**: リージョン切り替え時の連続リクエスト防止
- **メモ化**: 計算結果のキャッシュ
- **CSS最適化**: Critical CSSの分離とレンダリング最適化