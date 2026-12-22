# @edv4h/spire-layout

## 0.2.3

### Patch Changes

- Updated dependencies [9e29d23]
  - @edv4h/spire-core@0.3.0

## 0.2.2

### Patch Changes

- 20ecc46: `exports` に `default` 条件を足した。CommonJS として動くアプリ（`"type": "module"` の無いパッケージを tsx で動かす場合など）から `require` しても、`ERR_PACKAGE_PATH_NOT_EXPORTED` にならず ESM のまま読み込める（Node.js の require(esm)）。
- Updated dependencies [20ecc46]
  - @edv4h/spire-core@0.2.1

## 0.2.1

### Patch Changes

- Updated dependencies [4cca33c]
  - @edv4h/spire-core@0.2.0

## 0.2.0

### Minor Changes

- b05270d: グリッドに揃えたいものを描けるようにした。

  - `NodeLayout.anchor` / `SceneNode.anchor` — ジッターを掛ける**前**の、グリッドが
    言う位置
  - `SceneNode.cell` — そのノードのグリッド座標（`col` / `row`）

  `center` は**描画される**位置で、テーマのジッターを含む。行ガイド・列の帯・行ラベル
  のように「ノードではなくグリッドに揃えたいもの」を描くには、揺れていない位置が要る。
  描画座標を丸めて行に戻す方法は効かない（同じ行のノードが別の y を持つため）。平均を
  取っても近似にしかならず、ノードが 1 つしかない行では平均にすらならない。

  playground の行ガイドが実際にこれで壊れていた — 12 行のマップに **22 本**（ノード
  1 つに 1 本）の線が引かれていた。

## 0.1.0

### Minor Changes

- 659e99b: グリッド座標から画面座標への変換。

  - 4 方向の `orientation`（既定は `bottom-up` = row 0 が下）
  - シード付きジッター。ノード id をキーにするので、ノードを足し引きしてもマップ全体の見た目が入れ替わらない。マップの `seed` から導出されるためどこで描いても同じ
  - エッジのベジェ経路（SVG path 文字列）

  描画は一切しないし、DOM にも触れない。React レンダラと `renderToSVG` が**同一の計算**を共有するために独立したパッケージにしてある — シェア画像が画面と食い違うのは最悪の壊れ方なので。

### Patch Changes

- Updated dependencies [659e99b]
  - @edv4h/spire-core@0.1.0
