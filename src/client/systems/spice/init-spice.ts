import type { CachedQuery, Entity, Tag, World } from "@rbxts/jecs";

import type { Inductor, VoltageSource } from "shared/components";
import components, { CircuitState } from "shared/components";
import LinearAlgebra from "shared/linearAlg";
import { Setup } from "shared/pipelines";

function assignNodeIndices(world: World, nodeQuery: CachedQuery<[Tag]>): number {
    let nodeIndex = 0;
    for (const [entity] of nodeQuery) {
        const isGrounded = world.has(entity, components.Ground);
        world.set(entity, components.NodeIndex, !isGrounded ? nodeIndex++ : -1);
    }

    return nodeIndex;
}

function assignBranchIndices(
    world: World,
    voltageSourceQuery: CachedQuery<[Entity<VoltageSource>]>,
    inductorQuery: CachedQuery<[Entity<Inductor>]>,
    startIndex: number,
): number {
    let branchIndex = startIndex;
    for (const [entity] of voltageSourceQuery) {
        world.set(entity, components.BranchIndex, branchIndex++);
    }

    for (const [entity] of inductorQuery) {
        world.set(entity, components.BranchIndex, branchIndex++);
    }

    return branchIndex;
}

function initSpiceSystem(world: World): () => void {
    const cachedNodeQuery = world.query(components.Node).without(components.NodeIndex).cached();
    const cachedVoltageSourceQuery = world
        .query(components.VoltageSource)
        .without(components.BranchIndex)
        .cached();
    const cachedInductorQuery = world
        .query(components.Inductor)
        .without(components.BranchIndex)
        .cached();

    return () => {
        const nodeIndex = assignNodeIndices(world, cachedNodeQuery);
        const branchIndex = assignBranchIndices(
            world,
            cachedVoltageSourceQuery,
            cachedInductorQuery,
            nodeIndex,
        );

        const numberBranches = branchIndex - nodeIndex;
        const matrixSize = nodeIndex + numberBranches;

        world.set(CircuitState, components.CircuitState, {
            branchNumber: numberBranches,
            bVector: LinearAlgebra.Vector.zeros(1),
            GMatrix: LinearAlgebra.Matrix.zeros(1, 1),
            matrixSize,
            nodeNumber: nodeIndex,
        });
    };
}

export = {
    name: "Initialize SPICE System",
    phase: Setup,
    system: initSpiceSystem,
};
