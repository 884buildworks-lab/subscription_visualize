# ScreenTime 📱⏱️

自分のスマホのスクリーンタイム（端末の利用時間）を計測し、ホーム画面に
**タイマーのように表示するウィジェット**を備えた Android アプリです。

> このアプリは `subscription_visualize` リポジトリ内の独立した新規プロジェクトとして
> `screen-time-tracker/` 配下に作成されています。既存のサブスク管理アプリとは無関係に、
> 単体でビルド・実行できます。

## 主な機能

- **今日のスクリーンタイムを計測** — `UsageStatsManager` のイベントストリームから
  アプリごとのフォアグラウンド滞在時間を集計します。
- **アプリ別ランキング** — どのアプリをどれだけ使ったかを利用割合バー付きで一覧表示。
- **ホーム画面ウィジェット** — 今日の合計利用時間を `HH:MM:SS` のタイマー形式で表示。
  タップでアプリを起動。`WorkManager` で約15分ごとに自動更新します。
- **ダークモード / Material You（ダイナミックカラー）対応**。

## なぜ Android ネイティブなのか

スクリーンタイムの計測には OS の制約があります。

| OS | 端末全体の利用時間取得 | 備考 |
|----|------------------------|------|
| **Android** | ✅ 可能 | `PACKAGE_USAGE_STATS`（使用状況へのアクセス）を許可すれば一般アプリでも取得可 |
| iOS | ❌ 実質不可 | `DeviceActivity`/`FamilyControls` は Apple の特別な entitlement が必要 |

そのため、ご要望の「実際に動くスクリーンタイム計測＋ウィジェット」を実現できる
Android ネイティブ（Kotlin + Jetpack Compose）で実装しています。

## 技術スタック

- Kotlin 1.9 / Jetpack Compose (Material 3)
- Android Gradle Plugin 8.2 / compileSdk 34 / minSdk 24
- `UsageStatsManager`（計測）, AppWidget + RemoteViews（ウィジェット）, WorkManager（定期更新）
- MVVM（`AndroidViewModel` + `StateFlow`）

## プロジェクト構成

```
screen-time-tracker/
├─ settings.gradle.kts / build.gradle.kts        # ルートの Gradle 設定
└─ app/
   ├─ build.gradle.kts
   └─ src/main/
      ├─ AndroidManifest.xml                      # 権限・ウィジェット receiver 宣言
      ├─ java/com/buildworks/screentime/
      │  ├─ MainActivity.kt                        # Compose エントリポイント
      │  ├─ data/
      │  │  ├─ UsageRepository.kt                  # 計測ロジック（イベント集計）
      │  │  ├─ UsagePermission.kt                  # 権限の確認・設定画面遷移
      │  │  ├─ DurationFormatter.kt                # 時間フォーマット（UIと共用）
      │  │  └─ AppUsage.kt
      │  ├─ viewmodel/ScreenTimeViewModel.kt
      │  ├─ ui/ ...                                # Compose 画面とコンポーネント
      │  └─ widget/
      │     ├─ ScreenTimeWidgetProvider.kt         # ホーム画面ウィジェット本体
      │     └─ ScreenTimeWidgetWorker.kt           # 定期更新ワーカー
      └─ res/ ...                                  # ウィジェットレイアウト・アイコン等
```

## ビルドと実行

> このリポジトリには Gradle Wrapper の JAR（バイナリ）を含めていないため、
> 初回のみ wrapper を生成してください。

```bash
cd screen-time-tracker

# 1) SDK の場所を設定（once）
cp local.properties.sample local.properties
#    local.properties を編集して sdk.dir を自分の Android SDK パスに

# 2) Gradle Wrapper を生成（システムに gradle が入っている場合）
gradle wrapper --gradle-version 8.2

# 3) ビルド & インストール（端末/エミュレータを接続して）
./gradlew installDebug
```

Android Studio で `screen-time-tracker/` フォルダを開けば、Wrapper も含めて
自動的にセットアップされ、そのまま Run できます。

## 使い方

1. アプリを起動し、「設定を開く」から本アプリに
   **「使用状況へのアクセス」** を許可します（Android の仕様で手動許可が必要）。
2. 戻ると今日のスクリーンタイムとアプリ別利用時間が表示されます。
3. ホーム画面を長押し → ウィジェット → **ScreenTime** を配置すると、
   合計利用時間がタイマー形式で常時表示されます。

## 制約・メモ

- 利用時間はシステムのイベントログに基づくため、ごく短時間の利用や
  端末・OS バージョンによって数値が前後する場合があります。
- 計測対象は「今日（端末ローカルの0時から現在まで）」です。
- ウィジェットの更新間隔は WorkManager の最小値である約15分です
  （累積カウンタなので実用上十分です）。
