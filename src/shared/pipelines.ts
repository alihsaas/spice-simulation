import { Phase, Pipeline } from "@rbxts/planck";

export const SpicePipeline = new Pipeline("SpicePipeline");

export const Setup = new Phase("SPICESetup");
export const Stamping = new Phase("SPICEStamping");
export const Cleanup = new Phase("SPICECleanup");
export const Solve = new Phase("SolveSPICE");

SpicePipeline.insert(Setup).insert(Stamping).insert(Solve).insert(Cleanup);
