import { Flamework } from "@flamework/core";
import Log from "@rbxts/log";
import { ReplicatedStorage, ServerScriptService } from "@rbxts/services";

import { GAME_NAME } from "shared/constants";
import { setupLogger } from "shared/utils/setup-logger";
import { startup } from "shared/utils/startup";

function main(): void {
    setupLogger();
    Log.Info(`${GAME_NAME} is starting up! Version: ${game.PlaceVersion}`);

    startup([ServerScriptService.TS.systems, ReplicatedStorage.TS.systems]);

    Log.Info("Systems ran!");
    Flamework.ignite();
}

main();
