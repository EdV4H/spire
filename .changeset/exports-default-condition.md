---
"@edv4h/spire-core": patch
"@edv4h/spire-gen": patch
"@edv4h/spire-layout": patch
"@edv4h/spire-render": patch
"@edv4h/spire-plugin-policy-quorum": patch
"@edv4h/spire-plugin-rules-extra": patch
---

`exports` に `default` 条件を足した。CommonJS として動くアプリ（`"type": "module"` の無いパッケージを tsx で動かす場合など）から `require` しても、`ERR_PACKAGE_PATH_NOT_EXPORTED` にならず ESM のまま読み込める（Node.js の require(esm)）。
