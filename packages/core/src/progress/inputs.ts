import { buildIndex, type MapIndex } from "../graph/index-map.js";
import type { MapDocument, NodeId, StateDocument } from "../types.js";

/** One thing a node receives: the `output` of a completed node right before it. */
export interface NodeInput {
	from: NodeId;
	output: unknown;
}

/**
 * What a node receives from the route that led to it: the `output` of each
 * completed direct predecessor, in edge declaration order.
 *
 * Only completed predecessors count, so under `single-route` this is the arm of
 * a branch that was actually walked — the arm turned away from was never
 * completed and contributes nothing. Under policies that allow several arms,
 * every completed arm contributes, which is what a merge node should see.
 *
 * Predecessors completed without an `output` are left out: they handed nothing
 * on. The SDK passes outputs through untouched; what they mean is the host's.
 */
export function inputsOf(
	map: MapDocument,
	state: StateDocument,
	nodeId: NodeId,
	index: MapIndex = buildIndex(map),
): NodeInput[] {
	const inputs: NodeInput[] = [];
	for (const from of index.incoming.get(nodeId) ?? []) {
		const record = state.completed[from];
		if (record === undefined || record.output === undefined) continue;
		inputs.push({ from, output: record.output });
	}
	return inputs;
}

/**
 * The nodes actually walked on the way to a node: its completed ancestors,
 * reached by stepping back only through completed nodes. Ordered from the start
 * of the map (ascending row, then column); the node itself is not included.
 *
 * Unlike `inputsOf`, this looks past the direct predecessors and keeps nodes
 * that carry no `output`, so a host that keeps outputs outside the state
 * document (keyed by node id) can match them up itself.
 *
 * Under `single-route` the arm of a branch that was turned away from was never
 * completed, so the walk never steps into it. Under policies that allow several
 * arms, every completed arm is on the route.
 */
export function routeOf(
	map: MapDocument,
	state: StateDocument,
	nodeId: NodeId,
	index: MapIndex = buildIndex(map),
): NodeId[] {
	const isCompleted = (id: NodeId) => state.completed[id] !== undefined;
	const visited = new Set<NodeId>();
	const stack = (index.incoming.get(nodeId) ?? []).filter(isCompleted);
	while (stack.length > 0) {
		const from = stack.pop();
		if (from === undefined || visited.has(from)) continue;
		visited.add(from);
		stack.push(...(index.incoming.get(from) ?? []).filter(isCompleted));
	}
	const positionOf = (id: NodeId) => index.nodesById.get(id)?.position ?? { row: 0, col: 0 };
	return [...visited].sort((a, b) => {
		const pa = positionOf(a);
		const pb = positionOf(b);
		return pa.row - pb.row || pa.col - pb.col;
	});
}

/**
 * What a node receives from the whole route that led to it: the `output` of
 * every node on `routeOf`, in the same order. Nodes completed without an
 * `output` are left out.
 */
export function routeInputsOf(
	map: MapDocument,
	state: StateDocument,
	nodeId: NodeId,
	index: MapIndex = buildIndex(map),
): NodeInput[] {
	return routeOf(map, state, nodeId, index).flatMap((from) => {
		const output = state.completed[from]?.output;
		return output === undefined ? [] : [{ from, output }];
	});
}
