import { Scheduler } from "@rbxts/planck";
import PlanckJabby from "@rbxts/planck-jabby";
import { Phases, Plugin as PlanckRunService } from "@rbxts/planck-runservice";
import { RunService } from "@rbxts/services";
import { createHook } from "@rbxts/yetanothernet";

import { NetworkRoutes } from "./network";
import { SpicePipeline } from "./pipelines";

export const scheduler = new Scheduler()
    .addPlugin(new PlanckJabby())
    .addPlugin(new PlanckRunService());

const [beginFrame, endFrame] = createHook(NetworkRoutes);

scheduler
    .addSystem(beginFrame, Phases.First)
    .addSystem(endFrame, Phases.Last)
    .insert(SpicePipeline, RunService, "PreSimulation");
