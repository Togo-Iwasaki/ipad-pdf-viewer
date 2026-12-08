# 問題PDFビューア（iPad 用）

iPad で問題の PDF（2020年、2023年…）をまとめて見るための Web アプリ。
左にフォルダとファイルの一覧、右に選んだ PDF を全ページ縦に並べて表示する。

- **オフラインで動く**：ホーム画面に追加すると、最初に 1 回開いたあとはネットが無くても起動する（Service Worker）
- **PDF は端末の外に出ない**：取り込んだ PDF はブラウザの IndexedDB に保存し、どこにも送信しない
- **フォルダごと取り込める**：フォルダの階層をそのまま一覧に出す（iPadOS 18.4 以降の Safari）
- **日本語の PDF に対応**：フォントを埋め込んでいない日本語 PDF も、pdf.js の cMap を同梱して表示する
- HTML / CSS / JavaScript だけで作っている（ビルド不要、外部サービスへの依存なし）

## 使い方（iPad）

1. Safari で公開ページを開く
2. 共有ボタン →「ホーム画面に追加」
3. **ネットにつながった状態で**、ホーム画面のアイコンから 1 回開き、10 秒ほど待つ（オフライン用の部品、約 3MB を保存する）
4. 「＋ フォルダ」か「＋ PDF」で取り込む。以後はネットが無くても開ける

注意：

- ホーム画面から開いたアプリと Safari のタブでは保存場所が分かれる。PDF はホーム画面のアプリ側で取り込むこと
- **ホーム画面のアイコンを削除すると、取り込んだ PDF も消える**
- 新しい版を公開したあとは、ネットにつながった状態でアプリを上にスワイプして完全に閉じ、開き直す（画面は次の起動から新しくなる）

## 中身

| ファイル | 役割 |
|---|---|
| `index.html` | 画面と処理のすべて |
| `sw.js` | オフライン用。画面の部品を端末に保存する。`index.html` はネット優先で自動で更新される。pdf.js・`cmaps.js`・アイコンを変えたときは `VERSION` を上げる |
| `manifest.webmanifest`・`icon-*.png` | ホーム画面に追加したときの名前とアイコン |
| `cmaps.js` | 日本語などの文字を描くための cMap（pdf.js 同梱、Adobe 作）を 1 ファイルにまとめたもの |
| `vendor/pdfjs/` | [pdf.js](https://github.com/mozilla/pdf.js) 3.11.174（Mozilla、Apache License 2.0。`LICENSE` を同梱） |

## 手元で動かす

```sh
python3 -m http.server 8000
# http://localhost:8000/ を開く
```

## ライセンス

- pdf.js：Mozilla Foundation の著作物。Apache License 2.0 に従って同梱（`vendor/pdfjs/LICENSE`）
- cMap（`cmaps.js`）：Adobe Systems の著作物。BSD 3-Clause に従って同梱（`vendor/pdfjs/LICENSE-cmaps`）
