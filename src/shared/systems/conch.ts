import { initiate_default_lifecycle } from "@rbxts/conch";
import { bind_to } from "@rbxts/conch-ui";
import { Phase } from "@rbxts/planck";

function setupConch(): () => void {
    return () => {
        initiate_default_lifecycle();
        if (game.GetService("RunService").IsClient()) {
            bind_to(Enum.KeyCode.F6);
        }
    };
}

export = {
    name: "Conch",
    phase: Phase.PreStartup,
    system: setupConch,
};
