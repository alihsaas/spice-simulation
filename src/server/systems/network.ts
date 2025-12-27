import type { World } from "@rbxts/jecs";
import Log from "@rbxts/log";
import { Phase, timePassed } from "@rbxts/planck";
import { Phases } from "@rbxts/planck-runservice";

import { NetworkRoutes, replicator } from "shared/network";

function setupReplicator(_world: World): void {
    const { server } = replicator;
    server.init();
}

function updateReliableReplicator(_world: World): () => void {
    return () => {
        const { server } = replicator;
        assert(server.inited === true, "Replicator server not initialized");
        for (const [_, player] of NetworkRoutes.ReplecsInitialSyncRoute.query()) {
            Log.Debug(`[Network] Processing initial sync request for player: ${player}`);
            if (server.is_player_ready(player as Player)) {
                continue;
            }

            const [buf, variants] = server.get_full(player as Player);
            NetworkRoutes.ReplecsInitialSyncRoute.send(buf, variants).to(player as Player);
            server.mark_player_ready(player as Player);
        }

        for (const [player, buf, variants] of server.collect_updates()) {
            NetworkRoutes.ReplecsReliableRoute.send(buf, variants).to(player);
        }
    };
}

function updateUnreliableReplicator(_world: World): () => void {
    return () => {
        const { server } = replicator;
        assert(server.inited === true, "Replicator server not initialized");
        for (const [player, buf, variants] of server.collect_unreliable()) {
            NetworkRoutes.ReplecsUnreliableRoute.send(buf, variants).to(player);
        }
    };
}

export = [
    {
        name: "Setup Replicator",
        phase: Phase.Startup,
        system: setupReplicator,
    },
    {
        name: "Update Reliable Replicator",
        phase: Phases.PostUpdate,
        runConditions: [timePassed(1 / 10)],
        system: updateReliableReplicator,
    },
    {
        name: "Update Unreliable Replicator",
        phase: Phases.PostUpdate,
        runConditions: [timePassed(1 / 10)],
        system: updateUnreliableReplicator,
    },
];
