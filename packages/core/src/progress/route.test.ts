import { describe, expect, it } from "vitest";
import { buildMap, twoLaneMap } from "../__fixtures__/maps.js";
import type { MapDocument, StateDocument } from "../types.js";
import { emptyState } from "../validate/state.js";
import { inputsOf, routeInputsOf, routeOf } from "./inputs.js";
import { complete } from "./transitions.js";

/**
 * A branch that merges, then one more step.
 *
 * ```
 * row 3        n5
 * row 2        n4
 * row 1     n2    n3
 * row 0        n1
 * ```
 */
const longMap = (): MapDocument =>
	buildMap({
		cols: 3,
		rows: 4,
		nodes: ["n1@1,0:step", "n2@0,1:step", "n3@2,1:step", "n4@1,2:step", "n5@1,3:final"],
		edges: ["n1>n2", "n1>n3", "n2>n4", "n3>n4", "n4>n5"],
	});

/** Completes nodes in order (an `undefined` output completes without one), failing loudly if the policy refuses. */
const walk = (
	map: MapDocument,
	steps: [nodeId: string, output?: unknown][],
	options: { policy?: "single-route" | "strict" | "free" } = {},
): StateDocument => {
	let state = emptyState(map);
	steps.forEach(([nodeId, output], i) => {
		const result = complete(map, state, nodeId, {
			...options,
			at: `2026-01-0${i + 1}T00:00:00Z`,
			...(output === undefined ? {} : { output }),
		});
		if (!result.ok) throw new Error(result.error.message);
		state = result.value;
	});
	return state;
};

describe("routeOf", () => {
	it("lists every node walked to get here, from the start, with or without an output", () => {
		const map = longMap();
		const state = walk(map, [["n1", "start"], ["n2"], ["n4", "merged"]]);

		expect(routeOf(map, state, "n5")).toEqual(["n1", "n2", "n4"]);
	});

	it("leaves out the arm that was turned away from (single-route)", () => {
		const map = longMap();
		const state = walk(map, [["n1"], ["n3", "right"], ["n4"]]);

		expect(routeOf(map, state, "n5")).toEqual(["n1", "n3", "n4"]);
	});

	it("keeps every completed arm when the policy allows both, ordered by row then column", () => {
		const map = longMap();
		const state = walk(map, [["n1"], ["n3"], ["n2"], ["n4"]], { policy: "strict" });

		expect(routeOf(map, state, "n5")).toEqual(["n1", "n2", "n3", "n4"]);
	});

	it("does not step through a predecessor that is not completed", () => {
		const map = longMap();
		const state = walk(map, [["n1", "start"]]);

		// n4 has not been reached: its predecessors are not completed.
		expect(routeOf(map, state, "n4")).toEqual([]);
		expect(routeOf(map, state, "n2")).toEqual(["n1"]);
	});

	it("ignores completed nodes on other lanes", () => {
		const map = twoLaneMap();
		const state = walk(map, [["a0"], ["b0"], ["a1"], ["b1"]], { policy: "free" });

		expect(routeOf(map, state, "a2")).toEqual(["a0", "a1"]);
	});

	it("is empty for start nodes and unknown nodes", () => {
		const map = longMap();
		const state = walk(map, [["n1"]]);

		expect(routeOf(map, state, "n1")).toEqual([]);
		expect(routeOf(map, state, "nope")).toEqual([]);
	});
});

describe("routeInputsOf", () => {
	it("reaches past a node that handed nothing on, where inputsOf stops", () => {
		const map = longMap();
		const state = walk(map, [["n1", { card: "clear" }], ["n2"], ["n4", "merged"]]);

		expect(inputsOf(map, state, "n4")).toEqual([]);
		expect(routeInputsOf(map, state, "n4")).toEqual([{ from: "n1", output: { card: "clear" } }]);
		expect(routeInputsOf(map, state, "n5")).toEqual([
			{ from: "n1", output: { card: "clear" } },
			{ from: "n4", output: "merged" },
		]);
	});

	it("only carries outputs from the arm that was walked (single-route)", () => {
		const map = longMap();
		const state = walk(map, [["n1"], ["n2", "left"], ["n4"]]);

		expect(routeInputsOf(map, state, "n5")).toEqual([{ from: "n2", output: "left" }]);
	});
});
