# AWS リージョンステータス監視アプリ

AWS東京・大阪・台湾リージョンのサービスステータスをリアルタイムで監視するWebアプリケーション

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Language](https://img.shields.io/badge/language-Japanese-red.svg)

## 🌟 概要

このアプリケーションは、10のAWSリージョン（日本、米国、アジア太平洋地域）のサービスステータスを一画面で監視できるWebアプリケーションです。システム管理者、開発者、インフラエンジニアが複数リージョンの状況を効率的に把握できるよう設計されています。

## 📸 スクリーンショット

### ライトモード
![AWS リージョンステータス監視 - ライトモード](https://raw.githubusercontent.com/masatamo-aws/kiro-awsstatus/main/assets/image/Light%20Mode.png)

### ダークモード
![AWS リージョンステータス監視 - ダークモード](https://raw.githubusercontent.com/masatamo-aws/kiro-awsstatus/main/assets/image/Dark%20Mode.png)

*アプリケーションは10のAWSリージョンに対応し、リージョン選択、カテゴリフィルター、サービスステータス表示、アラート機能を提供します。ライトモードとダークモードの両方をサポートし、レスポンシブデザインによりデスクトップとモバイルデバイスの両方で最適な表示を実現します。*

## ✨ 主要機能

### 🗾 リージョン監視
- **主要リージョン（日本）**: 東京（ap-northeast-1）、大阪（ap-northeast-3）
- **米国リージョン**: バージニア北部（us-east-1）、オハイオ（us-east-2）、カリフォルニア北部（us-west-1）、オレゴン（us-west-2）
- **その他アジア太平洋**: ソウル（ap-northeast-2）、香港（ap-east-1）、台湾（ap-east-2）、シンガポール（ap-southeast-1）

### 📊 サービスステータス表示
- **リアルタイム監視**: 各リージョンのサービス状況を即座に表示
- **ステータス色分け**: 正常（緑）、性能低下（黄）、障害発生（赤）、制限付き（青）
- **カテゴリフィルター**: 7カテゴリでサービスをフィルタリング
  - コンピューティング、ストレージ、データベース、ネットワーキング
  - セキュリティ、管理・監視、アプリケーション統合
- **アラートバナー**: 問題のあるサービスの視覚的な通知

### 📱 レスポンシブデザイン
- **デスクトップ**: 3カラムレイアウト（リージョン選択・サービス一覧・障害履歴）
- **タブレット**: 2カラムレイアウト
- **スマートフォン**: 1カラムレイアウト
- **タッチフレンドリー**: 44px以上のタッチターゲット

### 🚨 障害・メンテナンス履歴
- **過去7日間の履歴**: 時系列での障害情報表示
- **ステータス管理**: 調査中・原因特定・監視中・解決済み
- **重要度分類**: Low・Medium・High・Critical

### 🌐 完全日本語対応
- **UI日本語化**: 200以上の翻訳キー
- **JST時刻表示**: 日本標準時での時刻表示
- **サービス名併記**: 英語名と日本語説明の併記

### 🌙 ダークモード対応
- **テーマ切り替え**: ライトモード・ダークモードの切り替え
- **システム連動**: OS設定に基づく自動テーマ検出
- **設定保存**: ユーザーの選択を記憶
- **スムーズ切り替え**: アニメーション付きテーマ変更

### ♿ アクセシビリティ
- **WCAG 2.1 AA準拠**: 国際的なアクセシビリティ基準
- **キーボードナビゲーション**: 完全なキーボード操作対応
- **スクリーンリーダー対応**: ARIA属性による支援技術対応
- **色覚異常対応**: 色以外の視覚的手がかりを提供

## 🛠️ 技術スタック

### フロントエンド
- **HTML5**: セマンティックマークアップ
- **CSS3**: CSS Grid・Flexbox・Custom Properties
- **JavaScript (ES6+)**: Vanilla JavaScript（フレームワーク不使用）
- **Bootstrap 5.3.0**: UIコンポーネント・レスポンシブグリッド

### アーキテクチャ
- **SPA**: Single Page Application
- **コンポーネント設計**: モジュラー設計
- **イベント駆動**: コンポーネント間通信
- **キャッシュ機能**: 5分間のデータキャッシュ

### 開発・テスト
- **統合テスト**: 12の主要機能テスト
- **パフォーマンス監視**: メモリ・DOM・読み込み時間測定
- **エラーハンドリング**: 包括的なエラー処理

## 🚀 セットアップ

### 必要環境
- モダンWebブラウザ（Chrome, Firefox, Safari, Edge）
- インターネット接続（Bootstrap CDN用）

### インストール手順

1. **リポジトリのクローン**
```bash
git clone <repository-url>
cd kiro-awsstatus
```

2. **ブラウザで起動**
```bash
# 任意のHTTPサーバーで起動（推奨）
python -m http.server 8000
# または
npx serve .
```

3. **ブラウザでアクセス**
```
http://localhost:8000
```

### 直接起動
HTTPサーバーなしでも動作します：
```bash
# index.htmlを直接ブラウザで開く
open index.html  # macOS
start index.html # Windows
```

## 📖 使用方法

### 基本操作

1. **リージョン選択**
   - 左サイドバーから監視したいリージョンを選択
   - 10のリージョンから選択可能（日本、米国、アジア太平洋）

2. **テーマ切り替え**
   - ヘッダー右上のテーマ切り替えボタンでライト・ダークモードを選択
   - システム設定に基づく自動検出にも対応
   - 選択したテーマは自動的に保存される

3. **サービス監視**
   - メイン画面でサービス一覧とステータスを確認
   - カテゴリタブでサービスをフィルタリング
   - 各サービスカードで詳細情報を確認

4. **障害履歴確認**
   - 右サイドバー（デスクトップ）で過去の障害情報を確認
   - 時系列で障害の発生・解決状況を追跡

5. **自動更新**
   - 5分間隔で自動的にデータを更新
   - 手動更新ボタンで即座に最新情報を取得

### テストモード

統合テスト機能を使用する場合：
```
http://localhost:8000?test=true
```

## 🏗️ プロジェクト構造

```
kiro-awsstatus/
├── index.html              # メインHTML（エントリーポイント）
├── style.css               # スタイルシート（レスポンシブ・アクセシビリティ対応）
├── working.js             # 統合JavaScript（全機能を含む動作確認版）
├── app.js                 # メインアプリケーション（コンポーネント統合）
├── data.js                # データ定義（AWSサービス・リージョン情報）
├── requirements.md        # 要件定義（7つの主要要件）
├── design.md              # 設計書（アーキテクチャ・コンポーネント設計）
├── logicalarchitecture.md # 論理アーキテクチャ（システム構造・技術設計）
├── tasks.md               # 実装計画（9つの主要タスク）
├── README.md              # プロジェクト文書
└── CHANGELOG.md           # 変更履歴
```

## 🔧 開発者向け情報

### アーキテクチャ概要

システムは4層アーキテクチャで構成されています：

1. **ユーザーインターフェース層**: Web Browser UI、Responsive Layout、Accessibility
2. **プレゼンテーション層**: コンポーネント群、イベント処理、状態管理
3. **ビジネスロジック層**: データサービス、国際化、キャッシュ、エラーハンドリング
4. **データ層**: モックデータ、ローカルストレージ、設定データ

詳細は [logicalarchitecture.md](./logicalarchitecture.md) を参照してください。

### コンポーネント構成

- **AWSRegionStatusMonitor**: メインアプリケーションクラス
- **ThemeManager**: ダークモード・ライトモード管理
- **RegionSelector**: リージョン選択UI
- **ServiceStatusDisplay**: サービス一覧表示
- **ServiceCategoryFilter**: カテゴリフィルタリング
- **IncidentHistory**: 障害履歴表示
- **DataService**: データ取得・キャッシュ管理
- **AutoRefreshManager**: 自動更新制御
- **ResponsiveLayoutManager**: レスポンシブレイアウト管理
- **I18nManager**: 国際化・地域化管理

### カスタマイズ

#### 新しいAWSサービスの追加
```javascript
// data.js内のAWS_SERVICESに追加
{
  id: 'new-service',
  name: 'AWS New Service',
  displayName: 'New Service Description',
  category: 'Compute'
}
```

#### 新しいリージョンの追加
```javascript
// data.js内のREGIONSに追加
{
  id: 'ap-southeast-1',
  name: 'シンガポール',
  displayName: 'アジアパシフィック (シンガポール)',
  timezone: 'Asia/Singapore'
}
```

#### 翻訳の追加・修正
```javascript
// i18n.js内のtranslationsに追加
'new.key': '新しい翻訳'
```

### パフォーマンス目標

- **初期読み込み時間**: < 2秒
- **メモリ使用量**: < 50MB
- **DOM要素数**: < 1000要素
- **Lighthouse Score**: 90点以上

## 🧪 テスト

### 統合テスト実行
```bash
# テストモードでアプリを起動
http://localhost:8000?test=true
```

### テスト項目
- アプリケーション初期化
- リージョン選択機能
- サービスステータス表示
- カテゴリフィルタリング
- 障害履歴表示
- 自動更新機能
- レスポンシブレイアウト
- アクセシビリティ
- 国際化対応
- 視覚的アラート
- エラーハンドリング
- パフォーマンス

## 📊 対応状況

### AWSサービス対応数
- **主要リージョン**: 8サービス（全機能利用可能）
- **米国リージョン**: 7-8サービス（一部制限付き）
- **その他アジア太平洋**: 6-8サービス（制限付きサービスあり）
- **対応サービス**: EC2, S3, RDS, Lambda, VPC, IAM, CloudWatch, SNS

### ブラウザ対応
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### デバイス対応
- デスクトップ（1200px+）
- タブレット（768px-1199px）
- スマートフォン（320px-767px）

## 🤝 コントリビューション

1. フォークを作成
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📄 ライセンス

このプロジェクトはMITライセンスの下で公開されています。詳細は[LICENSE](LICENSE)ファイルを参照してください。

## 📞 サポート

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Documentation**: [Wiki](https://github.com/your-repo/wiki)
- **Email**: support@example.com

## 🙏 謝辞

- AWS Service Health Dashboard
- Bootstrap Team
- MDN Web Docs
- WCAG Guidelines

---

**AWS リージョンステータス監視アプリ** - AWS東京・大阪・台湾リージョンの包括的な監視ソリューション