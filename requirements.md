# Requirements Document

## Introduction

AWS東京リージョン（ap-northeast-1）、大阪リージョン（ap-northeast-3）、台湾リージョン（ap-northeast-4）のサービスステータスを監視し、リアルタイムで表示するWebアプリケーションです。ユーザーは各リージョンのAWSサービスの稼働状況、障害情報、メンテナンス予定を一目で確認できます。

## Requirements

### Requirement 1

**User Story:** As a システム管理者, I want 東京・大阪・台湾リージョンのAWSサービスステータスを一画面で確認したい, so that 複数リージョンの状況を効率的に監視できる

#### Acceptance Criteria

1. WHEN アプリケーションを開く THEN システム SHALL 東京リージョン（ap-northeast-1）、大阪リージョン（ap-northeast-3）、台湾リージョン（ap-northeast-4）の選択オプションを表示する
2. WHEN リージョンを選択する THEN システム SHALL 選択されたリージョンの主要AWSサービスのステータスを表示する
3. WHEN サービスステータスを表示する THEN システム SHALL 各サービスの状態を「正常」「性能低下」「障害発生」で色分け表示する

### Requirement 2

**User Story:** As a 開発者, I want リアルタイムでサービスステータスが更新される, so that 最新の状況を常に把握できる

#### Acceptance Criteria

1. WHEN アプリケーションが起動する THEN システム SHALL 5分間隔で自動的にステータス情報を更新する
2. WHEN ユーザーが手動更新ボタンをクリックする THEN システム SHALL 即座にステータス情報を再取得して表示を更新する
3. WHEN ステータス更新中 THEN システム SHALL ローディングインジケーターを表示する

### Requirement 3

**User Story:** As a インフラエンジニア, I want 各AWSサービスの詳細なステータス情報を確認したい, so that 問題の影響範囲を正確に把握できる

#### Acceptance Criteria

1. WHEN サービスステータスを表示する THEN システム SHALL 選択されたリージョンで稼働するすべてのAWSサービスのステータスを表示する
2. WHEN サービスに問題がある THEN システム SHALL サービス名、ステータス、最終更新時刻、問題の詳細を表示する
3. WHEN サービスが正常 THEN システム SHALL 緑色のインジケーターと「正常」ステータスを表示する

### Requirement 4

**User Story:** As a 運用担当者, I want 過去の障害情報とメンテナンス履歴を確認したい, so that 傾向分析と今後の対策を検討できる

#### Acceptance Criteria

1. WHEN 障害・メンテナンス履歴セクションを表示する THEN システム SHALL 過去7日間の障害・メンテナンス情報を時系列で表示する
2. WHEN 障害情報を表示する THEN システム SHALL 障害タイトル、発生時刻、現在のステータス（調査中/解決済み/監視中）、影響範囲を表示する
3. WHEN メンテナンス情報を表示する THEN システム SHALL メンテナンス予定、実施時刻、対象サービス、影響内容を表示する

### Requirement 5

**User Story:** As a マルチデバイスユーザー, I want パソコン・タブレット・スマートフォンのすべてで快適にステータスを確認したい, so that どのデバイスからでも迅速に状況を把握できる

#### Acceptance Criteria

1. WHEN デスクトップ（横長画面）でアクセスする THEN システム SHALL 3カラムレイアウトでリージョン選択、サービス一覧、障害履歴を並列表示する
2. WHEN タブレット（中サイズ画面）でアクセスする THEN システム SHALL 2カラムレイアウトで最適化された表示を提供する
3. WHEN スマートフォン（縦長画面）でアクセスする THEN システム SHALL 1カラムレイアウトで縦に配置して表示する
4. WHEN タッチデバイスで操作する THEN システム SHALL 44px以上のタッチフレンドリーなボタンサイズを提供する
5. WHEN 画面の向きが変わる THEN システム SHALL 自動的にレイアウトを調整して表示する

### Requirement 6

**User Story:** As a 日本語ユーザー, I want 日本語でサービス情報を確認したい, so that 内容を正確に理解できる

#### Acceptance Criteria

1. WHEN アプリケーションを表示する THEN システム SHALL すべてのUI要素を日本語で表示する
2. WHEN サービス名を表示する THEN システム SHALL 英語のサービス名と日本語の説明を併記する
3. WHEN 時刻を表示する THEN システム SHALL 日本時間（JST）で表示する

### Requirement 7

**User Story:** As a システム監視者, I want 障害発生時に視覚的に分かりやすい表示を受けたい, so that 緊急事態を即座に認識できる

#### Acceptance Criteria

1. WHEN サービスに障害が発生している THEN システム SHALL 赤色の警告表示と「障害発生」ステータスを表示する
2. WHEN サービスの性能が低下している THEN システム SHALL 黄色の注意表示と「性能低下」ステータスを表示する
3. WHEN 複数のサービスに問題がある THEN システム SHALL 問題のあるサービス数をヘッダーに表示する