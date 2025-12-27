import type { Entity } from "@rbxts/jecs";

import components from "shared/components";
import world from "shared/world";

export function addNode(): Entity {
    const entity = world.entity();
    world.add(entity, components.Node);
    return entity;
}

export function addGround(): Entity {
    const entity = world.entity();
    world.add(entity, components.Node);
    world.add(entity, components.Ground);
    return entity;
}

export function addResistor(node1: Entity, node2: Entity, resistance: number): Entity {
    const entity = world.entity();
    world.set(entity, components.Resistor, {
        node1,
        node2,
        resistance,
    });
    return entity;
}

export function addCapacitor(node1: Entity, node2: Entity, capacitance: number): Entity {
    const entity = world.entity();
    world.set(entity, components.Capacitor, {
        capacitance,
        node1,
        node2,
    });
    return entity;
}

export function addInductor(node1: Entity, node2: Entity, inductance: number): Entity {
    const entity = world.entity();
    world.set(entity, components.Inductor, {
        inductance,
        node1,
        node2,
    });
    return entity;
}

export function addVoltageSource(
    nodePosition: Entity,
    nodeNeg: Entity,
    voltage: ((t: number) => number) | number,
): Entity {
    const entity = world.entity();
    world.set(entity, components.VoltageSource, {
        nodeNeg,
        nodePos: nodePosition,
        voltage,
    });
    return entity;
}

export function addCurrentSource(
    nodePosition: Entity,
    nodeNeg: Entity,
    current: ((t: number) => number) | number,
): Entity {
    const entity = world.entity();
    world.set(entity, components.CurrentSource, {
        current,
        nodeNeg,
        nodePos: nodePosition,
    });
    return entity;
}

export function addDiode(nodeAnode: Entity, nodeCathode: Entity): Entity {
    const entity = world.entity();
    world.set(entity, components.Diode, {
        nodeAnode,
        nodeCathode,
        saturationCurrent: 1e-14,
        thermalVoltage: 0.026,
    });
    return entity;
}
