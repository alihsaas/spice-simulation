import type { World } from "@rbxts/jecs";
import { ref } from "@rbxts/jecs-utils";
import { Phase } from "@rbxts/planck";
import { Phases } from "@rbxts/planck-runservice";

import { NetworkRoutes, replicator } from "shared/network";

function setupReplicator(_world: World): void {
    const { client } = replicator;
    client.init();
    client.handle_global((id) => ref(id));
    NetworkRoutes.ReplecsInitialSyncRoute.send(undefined as unknown as buffer);
}

function updateReplicator(_world: World): void {
    const { client } = replicator;
    assert(client.inited === true, "Replicator client not initialized");
    for (const [_, __, buf, variants] of NetworkRoutes.ReplecsReliableRoute.query()) {
        client.apply_updates(buf, variants);
    }

    for (const [_, __, buf, variants] of NetworkRoutes.ReplecsUnreliableRoute.query()) {
        client.apply_unreliable(buf, variants);
    }

    for (const [_, __, buf, variants] of NetworkRoutes.ReplecsInitialSyncRoute.query()) {
        client.apply_full(buf, variants);
    }
}

export = [
    {
        name: "Setup Replicator",
        phase: Phase.Startup,
        system: setupReplicator,
    },
    {
        name: "Update Replicator",
        phase: Phases.PreUpdate,
        system: updateReplicator,
    },
];
