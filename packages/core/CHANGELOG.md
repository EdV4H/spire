# @edv4h/spire-core

## 0.3.0

### Minor Changes

- 9e29d23: `routeOf(map, state, nodeId)` と `routeInputsOf(map, state, nodeId)` を足した。`routeOf` はそのノードまでに実際に通ってきたノード（完了済みの祖先を、完了済みのノードだけ通ってたどる。麓に近い順）を返し、`output` を state の外に持つホストがノード id で突き合わせられる。`routeInputsOf` はそのうち `output` を持つものの `{ from, output }` で、直前のノードが `output` を持たなくてもその手前の結果に届く。`single-route` では選ばなかった腕は入らない。

## 0.2.1

### Patch Changes

- 20ecc46: `exports` に `default` 条件を足した。CommonJS として動くアプリ（`"type": "module"` の無いパッケージを tsx で動かす場合など）から `require` しても、`ERR_PACKAGE_PATH_NOT_EXPORTED` にならず ESM のまま読み込める（Node.js の require(esm)）。

## 0.2.0

### Minor Changes

- 4cca33c: 完了の記録に `output`(任意・SDK は解釈しない)を足し、`complete(..., { output })` で残せるようにする。`inputsOf(map, state, nodeId)` で、通ってきた直前のノードの `output` を読める(`single-route` では実際に通った腕だけ)。`mergeStates` のタイブレークに `output` を加え、可換性を保つ。

## 0.1.0

### Minor Changes

- 659e99b: Spire Map Format (SMF 0.1) と、その上の検証・進行・プラグインカーネル。

  - **SMF 0.1** — 構造（`MapDocument`）と進行状態（`StateDocument`）を別ドキュメントに分けた宣言的 JSON。スキーマはすべて loose なので、新しいマイナーバージョンで書かれたドキュメントを読んでも未知フィールドを落とさない
  - **検証** — 10 種の位相不変条件（DAG・下向きエッジ・エッジ交差・第三のノードの貫通・次数・位置・参照整合性・id 重複）。プラグインが検証を足せる
  - **進行** — 保存するのは `completed` だけで、`reachable` / `locked` / `Progress` はすべて導出。進行ポリシーは `single-route`（既定。完了集合が 1 本の道であり続ける限り）/ `strict`（reachable なら分岐をすべて踏破できる）/ `free` の 3 つが組み込みで、ポリシーは id で差し替えられる
  - **CRDT マージ** — `mergeStates` は完了の和集合、`at` の小さい方を採用し、決定的にタイブレークする。可換・結合・冪等（property test で担保）
  - **グラフ** — 索引・編集（毎回不変条件を再検査）・経路列挙（上限つき）
  - **プラグインカーネル** — 3 フィールドの契約、依存のトポロジカルソート、LIFO teardown、`defineService` による IoC。失敗は投げずに `Result` で返す

  エラーは投げずログも出さない。想定される失敗はすべて `Result<T, E>`。
