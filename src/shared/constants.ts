import { RunService } from "@rbxts/services";

import { $env } from "rbxts-transform-env";

export const GAME_NAME = $env.string("GAME_NAME", "My Roblox Game");
export const IS_EDIT = RunService.IsStudio() && !RunService.IsRunning();
