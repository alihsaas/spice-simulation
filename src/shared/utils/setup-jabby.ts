import jabby from "@rbxts/jabby";
import { RunService, UserInputService } from "@rbxts/services";

import world from "../world";

export default function setupJabby(): void {
	const prefix = RunService.IsServer() ? "[Server]" : "[Client]";
	jabby.register({
		applet: jabby.applets.world,
		configuration: {
			world,
		},
		name: `${prefix} World`,
	});
	jabby.set_check_function(() => true);
	if (RunService.IsClient()) {
		let mounted = false;
		const client = jabby.obtain_client();
		UserInputService.InputBegan.Connect((input, gpe) => {
			if (gpe || input.KeyCode !== Enum.KeyCode.F4) {
				return;
			}

			if (mounted) {
				client.unmount_all();
				mounted = false;
			} else {
				client.spawn_app(client.apps.home);
				mounted = true;
			}
		});
	}
}
