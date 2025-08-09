// AWS リージョンステータス監視 - 国際化（i18n）システム

/**
 * 国際化管理クラス
 */
class I18nManager {
    constructor() {
        this.currentLocale = 'ja-JP';
        this.fallbackLocale = 'ja-JP';
        this.translations = {};
        
        this.init();
    }

    init() {
        this.loadTranslations();
        this.detectUserLocale();
    }

    /**
     * 翻訳データを読み込み
     */
    loadTranslations() {
        this.translations = {
            'ja-JP': {
                // 基本UI
                'app.title': 'AWS リージョンステータス監視',
                'app.subtitle': '東京・大阪・台湾リージョンのサービス状況',
                'app.loading': '読み込み中...',
                'app.error': 'エラーが発生しました',
                'app.retry': '再試行',
                'app.close': '閉じる',
                'app.cancel': 'キャンセル',
                'app.confirm': '確認',
                'app.save': '保存',
                'app.reset': 'リセット',

                // テーマ
                'theme.light': 'ライトモード',
                'theme.dark': 'ダークモード',
                'theme.toggle': 'テーマ切り替え',
                'theme.switched.light': 'ライトモードに切り替えました',
                'theme.switched.dark': 'ダークモードに切り替えました',
                'theme.auto': '自動（システム設定に従う）',

                // リージョン
                'region.select': 'リージョン選択',
                'region.tokyo': '東京',
                'region.osaka': '大阪',
                'region.taiwan': '台湾',
                'region.tokyo.full': 'アジアパシフィック (東京)',
                'region.osaka.full': 'アジアパシフィック (大阪)',
                'region.taiwan.full': 'アジアパシフィック (台湾)',
                'region.selected': '{region}リージョンが選択されました',
                'region.current': '{region}リージョン',

                // サービスステータス
                'service.status': 'サービスステータス',
                'service.all': 'すべて',
                'service.count': '{count}件のサービス',
                'service.loading': 'ステータス情報を読み込み中...',
                'service.empty': 'このリージョンで利用可能なサービスがありません。',
                'service.empty.category': '{category}カテゴリにはサービスがありません。',
                'service.show.all': 'すべてのサービスを表示',
                'service.last.updated': '最終更新',
                'service.details': '詳細',

                // ステータス
                'status.operational': '正常',
                'status.degraded': '性能低下',
                'status.outage': '障害発生',
                'status.limited': '制限付き',
                'status.unavailable': '利用不可',
                'status.unknown': '不明',

                // ステータス説明
                'status.desc.operational': '正常に動作しています',
                'status.desc.degraded': '性能が低下しています',
                'status.desc.outage': '障害が発生しています',
                'status.desc.limited': '制限付きで利用可能です',
                'status.desc.unavailable': '利用できません',
                'status.desc.unknown': '状態不明です',

                // カテゴリ
                'category.compute': 'コンピューティング',
                'category.storage': 'ストレージ',
                'category.database': 'データベース',
                'category.networking': 'ネットワーキング',
                'category.security': 'セキュリティ',
                'category.management': '管理・監視',
                'category.integration': 'アプリケーション統合',
                'category.analytics': 'アナリティクス',
                'category.ml': '機械学習',
                'category.devtools': '開発者ツール',
                'category.filter': 'カテゴリフィルター',
                'category.showing': '{category}を表示中。{count}件のサービスがあります。',
                'category.all.showing': 'すべてのサービスを表示中。{count}件のサービスがあります。',

                // 障害・メンテナンス
                'incident.title': '障害・メンテナンス履歴',
                'incident.subtitle': '過去7日間',
                'incident.count': '{count}件の履歴',
                'incident.filter.status': '{status}のみ',
                'incident.empty': '過去7日間に障害・メンテナンス情報はありません。',
                'incident.empty.desc': 'すべてのサービスが正常に動作しています。',
                'incident.sort.new': '新しい順',
                'incident.sort.old': '古い順',
                'incident.sort.changed': '並び順を{order}に変更しました',
                'incident.filter.changed': 'フィルターを{filter}に設定しました',
                'incident.details': '詳細',
                'incident.affected.services': '影響サービス',
                'incident.timeline': 'タイムライン',
                'incident.start': '開始',
                'incident.end': '終了',
                'incident.duration': '継続時間',
                'incident.description': '詳細',
                'incident.services.affected': '影響を受けたサービス',

                // 障害ステータス
                'incident.status.investigating': '調査中',
                'incident.status.identified': '原因特定',
                'incident.status.monitoring': '監視中',
                'incident.status.resolved': '解決済み',

                // 重要度
                'severity.low': '低',
                'severity.medium': '中',
                'severity.high': '高',
                'severity.critical': '緊急',
                'severity.label': '重要度',

                // 更新・リフレッシュ
                'refresh.manual': '更新',
                'refresh.auto': '自動更新',
                'refresh.updating': '更新中...',
                'refresh.success': 'データを更新しました',
                'refresh.error': 'データの更新に失敗しました',
                'refresh.last': '最終更新',
                'refresh.next': '次回更新まで',
                'refresh.interval': '自動更新間隔',
                'refresh.started': '自動更新を開始しました',
                'refresh.stopped': '自動更新を停止しました',
                'refresh.paused': '自動更新を一時停止しました',
                'refresh.resumed': '自動更新を再開しました',
                'refresh.stats': '更新統計',
                'refresh.total': '総更新回数',
                'refresh.success.rate': '成功率',
                'refresh.avg.time': '平均時間',
                'refresh.pause': '一時停止',
                'refresh.resume': '再開',

                // エラーメッセージ
                'error.network': 'ネットワーク接続に問題があります',
                'error.network.desc': 'インターネット接続を確認してください。自動的に再試行します。',
                'error.timeout': 'サーバーの応答が遅くなっています',
                'error.timeout.desc': 'しばらく待ってから再試行してください。',
                'error.generic': 'データの取得に失敗しました',
                'error.generic.desc': '予期しないエラーが発生しました。',
                'error.init': 'アプリケーションの初期化に失敗しました',
                'error.reload': 'ページを再読み込み',
                'error.close': 'エラーメッセージを閉じる',

                // 接続状態
                'connection.online': 'オンライン',
                'connection.offline': 'オフライン',
                'connection.restored': 'ネットワーク接続が復旧しました',
                'connection.lost': 'ネットワーク接続が切断されました',

                // アラート
                'alert.problems': '{count} 件の問題',
                'alert.updated': '障害・メンテナンス履歴を更新しました。{count}件の履歴があります。',
                'alert.outage.title': '{count}件のサービスで障害が発生しています',
                'alert.degraded.title': '{count}件のサービスで性能低下が発生しています',
                'alert.outage.desc': '{count}件のサービスで障害が発生中です。',
                'alert.degraded.desc': '{count}件のサービスで性能低下が発生中です。',
                'alert.no.problems': 'すべてのサービスが正常に動作しています',
                'alert.critical': '緊急',
                'alert.high': '高',
                'alert.medium': '中',
                'alert.low': '低',

                // 時刻
                'time.now': '現在',
                'time.ago': '{time}前',
                'time.minutes': '{count}分',
                'time.hours': '{count}時間',
                'time.days': '{count}日',
                'time.seconds': '{count}秒',
                'time.duration.format': '{days}日{hours}時間{minutes}分',
                'time.duration.hours': '{hours}時間{minutes}分',
                'time.duration.minutes': '{minutes}分',

                // キーボードショートカット
                'keyboard.help': 'キーボードショートカット',
                'keyboard.basic': '基本操作',
                'keyboard.region': 'リージョン選択',
                'keyboard.other': 'その他',
                'keyboard.tab': '要素間の移動',
                'keyboard.enter': 'ボタンの実行、詳細表示',
                'keyboard.escape': 'モーダルを閉じる',
                'keyboard.arrows': 'リージョン間の移動',
                'keyboard.ctrl.r': 'データ更新',
                'keyboard.ctrl.1': '東京リージョン',
                'keyboard.ctrl.2': '大阪リージョン',
                'keyboard.ctrl.3': '台湾リージョン',
                'keyboard.f1': 'このヘルプを表示',

                // アクセシビリティ
                'a11y.skip.main': 'メインコンテンツにスキップ',
                'a11y.region.select': 'リージョン選択',
                'a11y.service.list': 'サービス一覧',
                'a11y.incident.log': '障害・メンテナンス履歴',
                'a11y.loading': '読み込み中',
                'a11y.sort': '並び順を変更',
                'a11y.filter': 'ステータスでフィルター',
                'a11y.status': 'ステータス',

                // フッター
                'footer.copyright': '© 2024 AWS リージョンステータス監視',
                'footer.update.info': 'データは5分間隔で更新されます',

                // 設定
                'settings.title': '設定',
                'settings.language': '言語',
                'settings.theme': 'テーマ',
                'settings.auto.refresh': '自動更新',
                'settings.notifications': '通知',

                // 単位
                'unit.minutes': '分',
                'unit.seconds': '秒',
                'unit.hours': '時間',
                'unit.days': '日',
                'unit.ms': 'ms',
                'unit.percent': '%'
            }
        };
    }

    /**
     * ユーザーのロケールを検出
     */
    detectUserLocale() {
        // ブラウザの言語設定を確認
        const browserLocale = navigator.language || navigator.userLanguage;
        
        // 保存された設定を確認
        const savedLocale = localStorage.getItem('aws-status-locale');
        
        if (savedLocale && this.translations[savedLocale]) {
            this.currentLocale = savedLocale;
        } else if (browserLocale.startsWith('ja')) {
            this.currentLocale = 'ja-JP';
        } else {
            this.currentLocale = this.fallbackLocale;
        }
    }

    /**
     * 翻訳テキストを取得
     */
    t(key, params = {}) {
        const translation = this.translations[this.currentLocale];
        
        if (!translation) {
            console.warn(`Translation not found for locale: ${this.currentLocale}`);
            return key;
        }

        let text = translation[key];
        
        if (!text) {
            console.warn(`Translation key not found: ${key}`);
            return key;
        }

        // パラメータ置換
        Object.keys(params).forEach(param => {
            const placeholder = `{${param}}`;
            text = text.replace(new RegExp(placeholder, 'g'), params[param]);
        });

        return text;
    }

    /**
     * 複数形対応の翻訳
     */
    tn(key, count, params = {}) {
        const pluralKey = count === 1 ? key : `${key}.plural`;
        return this.t(pluralKey, { ...params, count });
    }

    /**
     * 現在のロケールを取得
     */
    getCurrentLocale() {
        return this.currentLocale;
    }

    /**
     * ロケールを設定
     */
    setLocale(locale) {
        if (!this.translations[locale]) {
            console.warn(`Locale not supported: ${locale}`);
            return false;
        }

        this.currentLocale = locale;
        localStorage.setItem('aws-status-locale', locale);
        
        // ページの言語属性を更新
        document.documentElement.lang = locale;
        
        return true;
    }

    /**
     * 利用可能なロケール一覧を取得
     */
    getAvailableLocales() {
        return Object.keys(this.translations);
    }

    /**
     * 日付をローカライズ
     */
    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Tokyo'
        };

        return new Intl.DateTimeFormat(this.currentLocale, {
            ...defaultOptions,
            ...options
        }).format(date);
    }

    /**
     * 数値をローカライズ
     */
    formatNumber(number, options = {}) {
        return new Intl.NumberFormat(this.currentLocale, options).format(number);
    }

    /**
     * 相対時間をフォーマット
     */
    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days > 0) {
            return this.t('time.ago', { time: this.t('time.days', { count: days }) });
        } else if (hours > 0) {
            return this.t('time.ago', { time: this.t('time.hours', { count: hours }) });
        } else if (minutes > 0) {
            return this.t('time.ago', { time: this.t('time.minutes', { count: minutes }) });
        } else {
            return this.t('time.now');
        }
    }

    /**
     * 継続時間をフォーマット
     */
    formatDuration(milliseconds) {
        const minutes = Math.floor(milliseconds / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) {
            return this.t('time.duration.format', {
                days: days,
                hours: hours % 24,
                minutes: minutes % 60
            });
        } else if (hours > 0) {
            return this.t('time.duration.hours', {
                hours: hours,
                minutes: minutes % 60
            });
        } else {
            return this.t('time.duration.minutes', { minutes: minutes });
        }
    }
}

// グローバルインスタンスを作成
const i18n = new I18nManager();

// グローバル関数として公開
window.t = (key, params) => i18n.t(key, params);
window.tn = (key, count, params) => i18n.tn(key, count, params);
window.i18n = i18n;