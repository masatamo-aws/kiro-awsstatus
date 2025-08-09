# 論理アーキテクチャ

AWS リージョンステータス監視アプリケーションの論理アーキテクチャ設計

## システム概要

```mermaid
graph TB
    subgraph "ユーザーインターフェース層"
        UI[Web Browser UI]
        RES[Responsive Layout]
        A11Y[Accessibility Layer]
    end
    
    subgraph "プレゼンテーション層"
        APP[AWSRegionStatusMonitor]
        TM[ThemeManager]
        RS[RegionSelector]
        SSD[ServiceStatusDisplay]
        SCF[ServiceCategoryFilter]
        IH[IncidentHistory]
        ARM[AutoRefreshManager]
        RLM[ResponsiveLayoutManager]
    end
    
    subgraph "ビジネスロジック層"
        DS[DataService]
        I18N[I18nManager]
        CACHE[Cache Manager]
        ERROR[Error Handler]
    end
    
    subgraph "データ層"
        MOCK[Mock Data Generator]
        STORAGE[Local Storage]
        CONFIG[Configuration Data]
    end
    
    UI --> APP
    RES --> RLM
    A11Y --> APP
    
    APP --> TM
    APP --> RS
    APP --> SSD
    APP --> SCF
    APP --> IH
    APP --> ARM
    APP --> RLM
    
    RS --> DS
    SSD --> DS
    SCF --> DS
    IH --> DS
    ARM --> DS
    
    DS --> MOCK
    DS --> CACHE
    DS --> I18N
    DS --> ERROR
    
    CACHE --> STORAGE
    MOCK --> CONFIG
    I18N --> CONFIG
```

## レイヤー別詳細設計

### 1. ユーザーインターフェース層

#### Web Browser UI
```mermaid
graph LR
    subgraph "HTML Structure"
        HEADER[Header Navigation]
        MAIN[Main Content Area]
        SIDEBAR[Sidebar Panels]
        FOOTER[Footer Information]
    end
    
    subgraph "CSS Styling"
        GRID[CSS Grid Layout]
        FLEX[Flexbox Components]
        VARS[CSS Custom Properties]
        MEDIA[Media Queries]
    end
    
    subgraph "JavaScript Interaction"
        EVENTS[Event Handlers]
        DOM[DOM Manipulation]
        ANIM[Animations]
    end
    
    HEADER --> GRID
    MAIN --> FLEX
    SIDEBAR --> VARS
    FOOTER --> MEDIA
    
    GRID --> EVENTS
    FLEX --> DOM
    VARS --> ANIM
```

#### Responsive Layout System
```mermaid
graph TB
    VIEWPORT[Viewport Detection] --> BREAKPOINT{Breakpoint Analysis}
    
    BREAKPOINT -->|< 576px| MOBILE[Mobile Layout<br/>1 Column]
    BREAKPOINT -->|576px - 767px| TABLET_S[Small Tablet<br/>1-2 Columns]
    BREAKPOINT -->|768px - 991px| TABLET_L[Large Tablet<br/>2 Columns]
    BREAKPOINT -->|992px - 1199px| DESKTOP_S[Small Desktop<br/>3 Columns]
    BREAKPOINT -->|≥ 1200px| DESKTOP_L[Large Desktop<br/>3 Columns + Margins]
    
    MOBILE --> LAYOUT_APPLY[Layout Application]
    TABLET_S --> LAYOUT_APPLY
    TABLET_L --> LAYOUT_APPLY
    DESKTOP_S --> LAYOUT_APPLY
    DESKTOP_L --> LAYOUT_APPLY
    
    LAYOUT_APPLY --> TOUCH[Touch Optimization]
    LAYOUT_APPLY --> KEYBOARD[Keyboard Navigation]
    LAYOUT_APPLY --> SCREEN[Screen Reader Support]
```

### 2. プレゼンテーション層

#### コンポーネント関係図
```mermaid
graph TB
    subgraph "Main Application Controller"
        APP[AWSRegionStatusMonitor<br/>- 全体制御<br/>- イベント調整<br/>- 状態管理]
    end
    
    subgraph "UI Components"
        TM[ThemeManager<br/>- テーマ管理<br/>- ダーク・ライト切り替え<br/>- 設定保存]
        
        RS[RegionSelector<br/>- リージョン選択<br/>- ドロップダウンUI<br/>- 選択状態管理]
        
        SSD[ServiceStatusDisplay<br/>- サービス一覧表示<br/>- ステータス色分け<br/>- カード形式レイアウト]
        
        SCF[ServiceCategoryFilter<br/>- カテゴリタブ<br/>- フィルタリング<br/>- サービス数表示]
        
        IH[IncidentHistory<br/>- 障害履歴表示<br/>- 時系列ソート<br/>- ステータス管理]
    end
    
    subgraph "System Components"
        ARM[AutoRefreshManager<br/>- 自動更新制御<br/>- 手動更新<br/>- エラーリトライ]
        
        RLM[ResponsiveLayoutManager<br/>- レイアウト検出<br/>- 画面向き対応<br/>- タッチ最適化]
    end
    
    APP --> TM
    APP --> RS
    APP --> SSD
    APP --> SCF
    APP --> IH
    APP --> ARM
    APP --> RLM
    
    RS -.->|region change| SSD
    RS -.->|region change| IH
    SCF -.->|filter change| SSD
    ARM -.->|refresh trigger| SSD
    ARM -.->|refresh trigger| IH
```

#### イベントフロー
```mermaid
sequenceDiagram
    participant User
    participant UI
    participant APP as AWSRegionStatusMonitor
    participant RS as RegionSelector
    participant DS as DataService
    participant SSD as ServiceStatusDisplay
    
    User->>UI: リージョン選択
    UI->>RS: selectRegion(regionId)
    RS->>APP: regionChanged event
    APP->>DS: fetchAllServicesStatus(regionId)
    DS->>DS: キャッシュ確認
    alt キャッシュ有効
        DS-->>APP: cached data
    else キャッシュ無効
        DS->>DS: モックデータ生成
        DS-->>APP: fresh data
    end
    APP->>SSD: renderServicesByCategory(services)
    SSD->>UI: DOM更新
    UI-->>User: 画面更新
```

### 3. ビジネスロジック層

#### DataService アーキテクチャ
```mermaid
graph TB
    subgraph "DataService Core"
        DS[DataService Controller]
        CACHE[Cache Manager<br/>- 5分間キャッシュ<br/>- LRU戦略<br/>- 自動無効化]
        VALIDATOR[Data Validator<br/>- スキーマ検証<br/>- サニタイゼーション<br/>- デフォルト値]
    end
    
    subgraph "Data Sources"
        MOCK[Mock Data Generator<br/>- サービスステータス<br/>- 障害履歴<br/>- リアルタイム変更]
        CONFIG[Static Configuration<br/>- AWSサービス定義<br/>- リージョン設定<br/>- カテゴリマッピング]
        STORAGE[Local Storage<br/>- ユーザー設定<br/>- キャッシュデータ<br/>- セッション情報]
    end
    
    subgraph "Business Logic"
        REGION[Region Logic<br/>- サービス対応判定<br/>- 制限チェック<br/>- 可用性確認]
        STATUS[Status Logic<br/>- ステータス計算<br/>- 重要度判定<br/>- アラート生成]
        HISTORY[History Logic<br/>- 履歴管理<br/>- フィルタリング<br/>- ソート処理]
    end
    
    DS --> CACHE
    DS --> VALIDATOR
    DS --> MOCK
    DS --> CONFIG
    DS --> STORAGE
    
    CACHE --> REGION
    VALIDATOR --> STATUS
    MOCK --> HISTORY
```

#### 国際化・地域化システム
```mermaid
graph LR
    subgraph "I18n Manager"
        I18N[I18nManager Controller]
        LOCALE[Locale Detection<br/>- ブラウザ言語<br/>- ユーザー設定<br/>- デフォルト日本語]
        TRANS[Translation Engine<br/>- キー解決<br/>- パラメータ置換<br/>- フォールバック]
    end
    
    subgraph "Localization Data"
        STRINGS[Translation Strings<br/>- 200+ 翻訳キー<br/>- UI文言<br/>- エラーメッセージ]
        FORMAT[Format Rules<br/>- 日時フォーマット<br/>- 数値フォーマット<br/>- 通貨表示]
        TIMEZONE[Timezone Data<br/>- JST設定<br/>- タイムゾーン変換<br/>- 夏時間対応]
    end
    
    I18N --> LOCALE
    I18N --> TRANS
    LOCALE --> STRINGS
    TRANS --> FORMAT
    STRINGS --> TIMEZONE
```

### 4. データ層

#### データモデル関係図
```mermaid
erDiagram
    REGION {
        string id PK
        string name
        string displayName
        string timezone
        array availableServices
        array limitedServices
        array unavailableServices
    }
    
    SERVICE {
        string id PK
        string name
        string displayName
        string category
        enum status
        datetime lastUpdated
        string description
    }
    
    INCIDENT {
        string id PK
        string title
        string description
        enum status
        enum severity
        array affectedServices
        string region FK
        datetime startTime
        datetime endTime
        datetime lastUpdated
    }
    
    CATEGORY {
        string id PK
        string name
        string displayName
        string icon
        array services
    }
    
    REGION ||--o{ SERVICE : "supports"
    SERVICE ||--o{ INCIDENT : "affects"
    CATEGORY ||--o{ SERVICE : "contains"
    REGION ||--o{ INCIDENT : "occurs_in"
```

#### キャッシュ戦略
```mermaid
graph TB
    REQUEST[Data Request] --> CACHE_CHECK{Cache Check}
    
    CACHE_CHECK -->|Hit & Valid| CACHE_RETURN[Return Cached Data]
    CACHE_CHECK -->|Hit & Expired| CACHE_REFRESH[Background Refresh]
    CACHE_CHECK -->|Miss| CACHE_FETCH[Fetch New Data]
    
    CACHE_REFRESH --> MOCK_GEN[Mock Data Generation]
    CACHE_FETCH --> MOCK_GEN
    
    MOCK_GEN --> VALIDATE[Data Validation]
    VALIDATE --> CACHE_STORE[Store in Cache]
    CACHE_STORE --> RETURN_DATA[Return Data]
    
    CACHE_RETURN --> END[End]
    RETURN_DATA --> END
    
    subgraph "Cache Management"
        TTL[TTL: 5 minutes]
        LRU[LRU Eviction]
        SIZE[Max Size: 10MB]
    end
    
    CACHE_STORE --> TTL
    CACHE_STORE --> LRU
    CACHE_STORE --> SIZE
```

### テーマ管理システム

#### ThemeManager アーキテクチャ
```mermaid
graph TB
    subgraph "ThemeManager Core"
        TM[ThemeManager Controller]
        DETECT[Theme Detection<br/>- システム設定検出<br/>- 保存済み設定読み込み<br/>- デフォルト値設定]
        APPLY[Theme Application<br/>- CSS変数更新<br/>- DOM属性設定<br/>- アニメーション制御]
    end
    
    subgraph "Theme Sources"
        SYSTEM[System Preference<br/>- prefers-color-scheme<br/>- OS設定連動<br/>- 動的監視]
        STORAGE[Local Storage<br/>- ユーザー選択保存<br/>- 設定永続化<br/>- セッション管理]
        DEFAULT[Default Theme<br/>- フォールバック値<br/>- 初期設定<br/>- エラー時復旧]
    end
    
    subgraph "UI Integration"
        TOGGLE[Theme Toggle UI<br/>- ラジオボタン<br/>- アイコン表示<br/>- 状態同期]
        ANNOUNCE[Accessibility<br/>- aria-live通知<br/>- スクリーンリーダー<br/>- 音声アナウンス]
        ANIMATION[Smooth Transition<br/>- CSS Transition<br/>- 0.3秒アニメーション<br/>- 全要素対応]
    end
    
    TM --> DETECT
    TM --> APPLY
    DETECT --> SYSTEM
    DETECT --> STORAGE
    DETECT --> DEFAULT
    APPLY --> TOGGLE
    APPLY --> ANNOUNCE
    APPLY --> ANIMATION
```

#### ダークモード色彩システム
```mermaid
graph LR
    subgraph "Light Mode Colors"
        L_BG[Background: #f8f9fa]
        L_SURFACE[Surface: #ffffff]
        L_TEXT[Text: #212529]
        L_BORDER[Border: #dee2e6]
    end
    
    subgraph "Dark Mode Colors"
        D_BG[Background: #212529]
        D_SURFACE[Surface: #343a40]
        D_TEXT[Text: #f8f9fa]
        D_BORDER[Border: #495057]
    end
    
    subgraph "CSS Variables"
        VAR_BG[--bg-body]
        VAR_SURFACE[--bg-surface]
        VAR_TEXT[--text-primary]
        VAR_BORDER[--border-color]
    end
    
    L_BG --> VAR_BG
    D_BG --> VAR_BG
    L_SURFACE --> VAR_SURFACE
    D_SURFACE --> VAR_SURFACE
    L_TEXT --> VAR_TEXT
    D_TEXT --> VAR_TEXT
    L_BORDER --> VAR_BORDER
    D_BORDER --> VAR_BORDER
```

## 技術アーキテクチャ

### フロントエンド技術スタック
```mermaid
graph TB
    subgraph "Presentation Layer"
        HTML5[HTML5<br/>- Semantic Elements<br/>- ARIA Attributes<br/>- Progressive Enhancement]
        CSS3[CSS3<br/>- Grid & Flexbox<br/>- Custom Properties<br/>- Media Queries]
        JS[JavaScript ES6+<br/>- Modules<br/>- Classes<br/>- Async/Await]
    end
    
    subgraph "Framework & Libraries"
        BOOTSTRAP[Bootstrap 5.3.0<br/>- Component System<br/>- Responsive Grid<br/>- Utility Classes]
        ICONS[Bootstrap Icons<br/>- SVG Icons<br/>- Scalable Graphics<br/>- Accessibility]
    end
    
    subgraph "Browser APIs"
        DOM[DOM API<br/>- Element Manipulation<br/>- Event Handling<br/>- Observer Pattern]
        STORAGE_API[Storage API<br/>- localStorage<br/>- sessionStorage<br/>- Cache Management]
        PERF[Performance API<br/>- Timing Measurement<br/>- Memory Monitoring<br/>- Metrics Collection]
    end
    
    HTML5 --> BOOTSTRAP
    CSS3 --> BOOTSTRAP
    JS --> DOM
    BOOTSTRAP --> ICONS
    DOM --> STORAGE_API
    STORAGE_API --> PERF
```

### パフォーマンス最適化
```mermaid
graph LR
    subgraph "Loading Optimization"
        LAZY[Lazy Loading<br/>- 画像遅延読み込み<br/>- コンポーネント分割<br/>- 動的インポート]
        CACHE[Browser Caching<br/>- Static Assets<br/>- Service Worker<br/>- Cache Headers]
        CDN[CDN Usage<br/>- Bootstrap CDN<br/>- Icon Fonts<br/>- Global Distribution]
    end
    
    subgraph "Runtime Optimization"
        DEBOUNCE[Event Debouncing<br/>- Resize Events<br/>- Search Input<br/>- API Calls]
        MEMO[Memoization<br/>- Expensive Calculations<br/>- DOM Queries<br/>- Render Results]
        BATCH[DOM Batching<br/>- Batch Updates<br/>- Virtual Scrolling<br/>- Fragment Usage]
    end
    
    subgraph "Memory Management"
        CLEANUP[Event Cleanup<br/>- Listener Removal<br/>- Timer Clearing<br/>- Reference Cleanup]
        POOL[Object Pooling<br/>- DOM Element Reuse<br/>- Data Structure Reuse<br/>- Memory Recycling]
    end
    
    LAZY --> DEBOUNCE
    CACHE --> MEMO
    CDN --> BATCH
    DEBOUNCE --> CLEANUP
    MEMO --> POOL
```

## セキュリティアーキテクチャ

### セキュリティ層
```mermaid
graph TB
    subgraph "Input Security"
        VALIDATE[Input Validation<br/>- Type Checking<br/>- Range Validation<br/>- Format Verification]
        SANITIZE[Data Sanitization<br/>- HTML Escaping<br/>- XSS Prevention<br/>- Script Filtering]
        CSP[Content Security Policy<br/>- Script Sources<br/>- Style Sources<br/>- Resource Loading]
    end
    
    subgraph "Data Security"
        ENCRYPT[Data Encryption<br/>- Sensitive Data<br/>- Local Storage<br/>- Session Data]
        INTEGRITY[Data Integrity<br/>- Checksum Validation<br/>- Version Control<br/>- Corruption Detection]
    end
    
    subgraph "Access Security"
        CORS[CORS Policy<br/>- Origin Validation<br/>- Method Restriction<br/>- Header Control]
        HTTPS[HTTPS Enforcement<br/>- TLS 1.3<br/>- Certificate Validation<br/>- Secure Headers]
    end
    
    VALIDATE --> ENCRYPT
    SANITIZE --> INTEGRITY
    CSP --> CORS
    ENCRYPT --> HTTPS
    INTEGRITY --> HTTPS
```

## 品質保証アーキテクチャ

### テスト戦略
```mermaid
graph TB
    subgraph "Testing Pyramid"
        UNIT[Unit Tests<br/>- Component Logic<br/>- Utility Functions<br/>- Data Validation]
        INTEGRATION[Integration Tests<br/>- Component Interaction<br/>- Data Flow<br/>- Event Handling]
        E2E[End-to-End Tests<br/>- User Scenarios<br/>- Cross-browser<br/>- Performance]
    end
    
    subgraph "Quality Metrics"
        COVERAGE[Code Coverage<br/>- Line Coverage: 80%+<br/>- Branch Coverage<br/>- Function Coverage]
        PERFORMANCE[Performance Metrics<br/>- Load Time < 2s<br/>- Memory < 50MB<br/>- Lighthouse 90+]
        ACCESSIBILITY[Accessibility Tests<br/>- WCAG 2.1 AA<br/>- Screen Reader<br/>- Keyboard Navigation]
    end
    
    UNIT --> COVERAGE
    INTEGRATION --> PERFORMANCE
    E2E --> ACCESSIBILITY
```

### 監視・ログ
```mermaid
graph LR
    subgraph "Error Monitoring"
        CATCH[Error Catching<br/>- Try-Catch Blocks<br/>- Promise Rejection<br/>- Global Handlers]
        LOG[Error Logging<br/>- Console Logging<br/>- Local Storage<br/>- Error Details]
        REPORT[Error Reporting<br/>- User Feedback<br/>- Debug Information<br/>- Stack Traces]
    end
    
    subgraph "Performance Monitoring"
        METRICS[Performance Metrics<br/>- Load Times<br/>- Memory Usage<br/>- DOM Complexity]
        ALERTS[Performance Alerts<br/>- Threshold Monitoring<br/>- Degradation Detection<br/>- User Impact]
    end
    
    CATCH --> METRICS
    LOG --> ALERTS
    REPORT --> METRICS
```

## デプロイメントアーキテクチャ

### 配信戦略
```mermaid
graph TB
    subgraph "Static Hosting"
        FILES[Static Files<br/>- HTML/CSS/JS<br/>- Images/Icons<br/>- Configuration]
        CDN[CDN Distribution<br/>- Global Edge Locations<br/>- Cache Optimization<br/>- Compression]
        CACHE_POLICY[Cache Policy<br/>- Long-term Caching<br/>- Version Control<br/>- Invalidation Strategy]
    end
    
    subgraph "Progressive Enhancement"
        BASELINE[Baseline Experience<br/>- Core Functionality<br/>- Basic Styling<br/>- Essential Features]
        ENHANCED[Enhanced Experience<br/>- Advanced Features<br/>- Rich Interactions<br/>- Optimizations]
        FALLBACK[Fallback Mechanisms<br/>- Graceful Degradation<br/>- Error Recovery<br/>- Offline Support]
    end
    
    FILES --> BASELINE
    CDN --> ENHANCED
    CACHE_POLICY --> FALLBACK
```

---

この論理アーキテクチャは、AWS リージョンステータス監視アプリケーションの全体的な設計思想と技術的実装を体系的に表現しています。各層の責任分離、コンポーネント間の関係、データフロー、セキュリティ、品質保証、デプロイメント戦略まで包括的にカバーしています。