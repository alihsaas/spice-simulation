import type { CachedQuery, Entity, Tag, World } from "@rbxts/jecs";

import type { Inductor, VoltageSource } from "shared/components";
import components from "shared/components";
import { Cleanup } from "shared/pipelines";

function cleanupNodeIndices(world: World, nodeQuery: CachedQuery<[Tag]>): void {
    for (const [entity] of nodeQuery) {
        world.remove(entity, components.NodeIndex);
    }
}

function cleanupBranchIndices(
    world: World,
    voltageSourceQuery: CachedQuery<[Entity<VoltageSource>]>,
    inductorQuery: CachedQuery<[Entity<Inductor>]>,
): void {
    for (const [entity] of voltageSourceQuery) {
        world.remove(entity, components.BranchIndex);
    }

    for (const [entity] of inductorQuery) {
        world.remove(entity, components.BranchIndex);
    }
}

function cleanupSpiceSystem(world: World): () => void {
    const cachedNodeQuery = world.query(components.Node).with(components.NodeIndex).cached();
    const cachedVoltageSourceQuery = world
        .query(components.VoltageSource)
        .with(components.BranchIndex)
        .cached();
    const cachedInductorQuery = world
        .query(components.Inductor)
        .with(components.BranchIndex)
        .cached();

    return () => {
        cleanupNodeIndices(world, cachedNodeQuery);
        cleanupBranchIndices(world, cachedVoltageSourceQuery, cachedInductorQuery);
    };
}

export = {
    name: "Cleanup SPICE System",
    phase: Cleanup,
    system: cleanupSpiceSystem,
};
