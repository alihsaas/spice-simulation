import type { World } from "@rbxts/jecs";
import { Array } from "@rbxts/luau-polyfill";
import type { System, SystemFn, SystemTable } from "@rbxts/planck";

import { NetworkRoutes } from "shared/network";
import world from "shared/world";

import { scheduler } from "../scheduler";

type SystemInitFunc<T extends Array<unknown>> = (...args: T) => SystemFn<[]>;
type SystemInitTable<T extends Array<unknown>> = Omit<SystemTable<T>, "system"> & {
    system: SystemInitFunc<T>;
};
type SystemInit<T extends Array<unknown>> = SystemInitFunc<T> | SystemInitTable<T>;

function normalizeSystem(systemInit: SystemInit<[World, NetworkRoutes]>, name: string): System<[]> {
    return typeIs(systemInit, "function")
        ? { name, system: systemInit(world, NetworkRoutes) }
        : { name, ...systemInit, system: systemInit.system(world, NetworkRoutes) };
}

function processSystemModule(systemModule: ModuleScript, systems: Array<System<[]>>): void {
    const system = require(systemModule) as Array<SystemInit<[]>> | SystemInit<[]> | undefined;

    if (!system) {
        warn(`No system in ${systemModule.Name}`);
        return;
    }

    if (Array.isArray(system)) {
        for (const sys of system) {
            systems.push(normalizeSystem(sys, systemModule.Name));
        }
    } else {
        systems.push(normalizeSystem(system, systemModule.Name));
    }
}

function loadSystemsFromContainers(containers: Array<Folder>): Array<System<[]>> {
    const systems: Array<System<[]>> = [];

    for (const container of containers) {
        for (const systemModule of container.GetDescendants() as Array<ModuleScript>) {
            if (systemModule.IsA("ModuleScript")) {
                processSystemModule(systemModule, systems);
            }
        }
    }

    return systems;
}

export function startup(containers: Array<Folder>): void {
    const systems = loadSystemsFromContainers(containers);
    if (!systems.isEmpty()) {
        scheduler.addSystems(systems);
    }
}
