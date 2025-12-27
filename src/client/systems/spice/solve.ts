import type { World } from "@rbxts/jecs";

import components, { CircuitState } from "shared/components";
import { Solve } from "shared/pipelines";

function solveSystem(world: World): () => void {
    const cachedNodeQuery = world.query(components.Node).cached();
    const cachedVoltageSourceQuery = world.query(components.VoltageSource).cached();
    const cachedInductorQuery = world.query(components.Inductor).cached();

    return () => {
        const state = world.get(CircuitState, components.CircuitState);
        if (!state) {
            error("CircuitState Missing!");
        }

        const { bVector: b, GMatrix: G } = state;
        const x = G.solve(b);
        for (const [entity] of cachedNodeQuery) {
            const index = world.get(entity, components.NodeIndex);
            if (index !== undefined && index >= 0) {
                world.set(entity, components.Voltage, x[index + 1] ?? 0);
            }
        }

        for (const [entity] of cachedVoltageSourceQuery) {
            const branchIndex = world.get(entity, components.BranchIndex);
            if (branchIndex !== undefined && branchIndex >= 0) {
                world.set(entity, components.Current, x[branchIndex + 1] ?? 0);
            }
        }

        for (const [entity] of cachedInductorQuery) {
            const branchIndex = world.get(entity, components.BranchIndex);
            if (branchIndex !== undefined && branchIndex >= 0) {
                world.set(entity, components.Current, x[branchIndex + 1] ?? 0);
            }
        }
    };
}

export = {
    name: "Solve SPICE System",
    phase: Solve,
    system: solveSystem,
};
