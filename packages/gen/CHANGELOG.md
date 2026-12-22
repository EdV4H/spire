# @edv4h/spire-gen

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

- 43664bc: 途中で必ず通るノードを作れるようにした（`chokeRows`）。

  ```jsonc
  "skeleton": { "grid": { "cols": 5, "rows": 12 }, "walks": 6, "chokeRows": [5] }
  ```

  指定した行のノードを 1 つに絞る。ウォークは必ず全行を通るので、**全ルートがその
  ノードを通る**（テストは `paths()` で全経路を列挙して確認している）。
  `{ "rule": "fixedRow", "row": 5, "type": "boss" }` と組み合わせれば中ボスになる。

  行 0 と終端行は拒否する。`minStarts`/`maxStarts` と `maxEnds` が既に持っている
  ので、1 つのことに 2 つのつまみを与えない。

  **バグ修正: `maxEnds` が守られていないことがあった。** 開始列がグリッド全体から
  選ばれていたため、着地ブロックに届かない列から始まったウォークが自分の終端ノードを
  作り、上限を超えていた（5 列 2 行・開始 4 つ・`maxEnds: 1` で終端が最大 4 つ）。既存の
  プロパティテストは `minStarts: 1, maxStarts: 1` に固定していてレーンが 1 本しか
  無かったので、露見しませんでした。開始列は行 0 が許す窓から選ぶようにした。

  内部的には、終端の絞り込みと choke 行を同じ「ゲート」として扱い、各行の窓を
  その交差として求めている。交差しても窓は 1 行あたり 1 列しか動かないので、交差を
  作らないという保証はそのまま成り立つ。

## 0.1.0

### Minor Changes

- 659e99b: GenSpec からマップを生成するパイプライン。

  - **骨格** — Slay the Spire 型のウォーク。交差する候補は生成時点で弾くので、バリデータに掛ける前から非交差不変条件を満たしている
  - **タイプ割当** — 分布と制約による rejection sampling。矛盾する spec は無限に回らず、どのノードがどのルールに阻まれたかを名指しして止まる
  - **コンテンツ注入** — `ContentProvider` を id で参照する。SDK にドメイン知識は入らない
  - 組み込みルール 5 種（`fixedRow` / `minRow` / `noAdjacentSame` / `branchDistinct` / `maxPerRow`）と `regenerate` / `insertNode`

  既定は**入口 1 つ・ゴール 1 つ**。`minStarts` / `maxStarts` / `maxEnds` で変えられ、`null` で上限を外す。ゴールを絞る処理は、終端行に近づくにつれてウォークが取れる列を狭めることで実現している。区間は全ウォークで共有されるので左右の順序が保たれ、**絞り込みが交差を生むことがない**。

  **GenSpec は 100% JSON。** 骨格アルゴリズム・割当器・ルール・コンテンツ供給のどれも文字列 id で参照するので、spec をそのまま保存・共有でき、振る舞いはプラグインで差し替えられる。

  `seed` が同じなら常に同じマップが出る（`Math.random` は使わない）。

### Patch Changes

- Updated dependencies [659e99b]
  - @edv4h/spire-core@0.1.0
