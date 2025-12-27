import Log from "@rbxts/log";
import { backend } from "@rbxts/react-devtools-core";
import ReactGlobals from "@rbxts/react-globals";
import { ReplicatedStorage, StarterPlayer } from "@rbxts/services";

import { GAME_NAME } from "shared/constants";
import { setupLogger } from "shared/utils/setup-logger";
import { startup } from "shared/utils/startup";
import { addGround, addNode, addResistor, addVoltageSource } from "shared/utils/world-utils";

ReactGlobals.__DEV__ = true;
ReactGlobals.__PROFILE__ = true;

backend.connectToDevtools();

function main(): void {
    setupLogger();
    Log.Info(`${GAME_NAME} client version: ${game.PlaceVersion}`);

    const nodePos = addNode();
    const ground = addGround();
    addVoltageSource(nodePos, ground, 10);

    const node1 = addNode();
    addResistor(nodePos, node1, 1000);

    const node2 = addNode();
    addResistor(node1, node2, 0.001);

    addResistor(node1, ground, 2000);

    startup([StarterPlayer.StarterPlayerScripts.TS.systems, ReplicatedStorage.TS.systems]);

    Log.Info("Systems ran!");
}

main();
