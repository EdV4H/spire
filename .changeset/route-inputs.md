---
"@edv4h/spire-core": minor
---

`routeOf(map, state, nodeId)` と `routeInputsOf(map, state, nodeId)` を足した。`routeOf` はそのノードまでに実際に通ってきたノード（完了済みの祖先を、完了済みのノードだけ通ってたどる。麓に近い順）を返し、`output` を state の外に持つホストがノード id で突き合わせられる。`routeInputsOf` はそのうち `output` を持つものの `{ from, output }` で、直前のノードが `output` を持たなくてもその手前の結果に届く。`single-route` では選ばなかった腕は入らない。
