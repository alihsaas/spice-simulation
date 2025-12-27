import type { Entity } from "@rbxts/jecs";
import jecs, { Name } from "@rbxts/jecs";

import type { Matrix, Vector } from "./linearAlg";
import LinearAlgebra from "./linearAlg";
import world from "./world";

export interface Resistor {
    node1: Entity;
    node2: Entity;
    resistance: number;
}

export interface Capacitor {
    capacitance: number;
    node1: Entity;
    node2: Entity;
}

export interface Inductor {
    inductance: number;
    node1: Entity;
    node2: Entity;
}

export interface VoltageSource {
    nodeNeg: Entity;
    nodePos: Entity;
    /** DC or time-varying. */
    voltage: ((t: number) => number) | number;
}

export interface CurrentSource {
    /** DC or time-varying. */
    current: ((t: number) => number) | number;
    nodeNeg: Entity;
    nodePos: Entity;
}

export interface Diode {
    nodeAnode: Entity;
    nodeCathode: Entity;
    /** Is. */
    saturationCurrent: number;
    /** Vt. */
    thermalVoltage: number;
}

export interface CircuitState {
    branchNumber: number;
    bVector: Vector;
    GMatrix: Matrix;
    matrixSize: number;
    nodeNumber: number;
}

const components = {
    BranchIndex: world.component<number>(),

    Capacitor: world.component<Capacitor>(),
    CapacitorState: world.component<number>(),

    CircuitState: world.component<CircuitState>(),
    Current: world.component<number>(),
    CurrentSource: world.component<CurrentSource>(),
    Diode: world.component<Diode>(),
    Ground: jecs.tag(),
    Inductor: world.component<Inductor>(),

    InductorState: world.component<number>(),
    Node: jecs.tag(),
    NodeIndex: world.component<number>(),

    Player: world.component<Player>(),
    Power: world.component<number>(),

    Resistor: world.component<Resistor>(),
    Voltage: world.component<number>(),

    VoltageSource: world.component<VoltageSource>(),
};

for (const [name, comp] of pairs(components)) {
    world.set(comp, Name, name);
}

export const CircuitState = world.entity();

world.set(CircuitState, components.CircuitState, {
    branchNumber: 0,
    bVector: LinearAlgebra.Vector.zeros(1),
    GMatrix: LinearAlgebra.Matrix.zeros(1, 1),
    matrixSize: 0,
    nodeNumber: 0,
});

export default components;
