import type { CachedQuery, Entity, World } from "@rbxts/jecs";

import type {
    Capacitor,
    CurrentSource,
    Inductor,
    Resistor,
    VoltageSource,
} from "shared/components";
import components, { CircuitState } from "shared/components";
import type { Matrix, Vector } from "shared/linearAlg";
import LinearAlgebra from "shared/linearAlg";
import { Stamping } from "shared/pipelines";
import { scheduler } from "shared/scheduler";

function stampConductance(G: Matrix, n1: number, n2: number, g: number): void {
    if (n1 >= 0) {
        G.add(n1, n1, g);
        if (n2 >= 0) {
            G.add(n1, n2, -g);
        }
    }

    if (n2 >= 0) {
        G.add(n2, n2, g);
        if (n1 >= 0) {
            G.add(n2, n1, -g);
        }
    }
}

function stampCurrentSource(b: Vector, nPos: number, nNeg: number, current: number): void {
    if (nPos >= 0) {
        b.add(nPos, -current);
    }

    if (nNeg >= 0) {
        b.add(nNeg, current);
    }
}

function stampVoltageSource(G: Matrix, nPos: number, nNeg: number, branch: number): void {
    if (branch < 0) {
        return;
    }

    if (nPos >= 0) {
        G.add(nPos, branch, 1);
        G.add(branch, nPos, 1);
    }

    if (nNeg >= 0) {
        G.add(nNeg, branch, -1);
        G.add(branch, nNeg, -1);
    }
}

function stampResistors(world: World, G: Matrix, query: CachedQuery<[Entity<Resistor>]>): void {
    for (const [_, resistor] of query) {
        const n1 = world.get(resistor.node1, components.NodeIndex) ?? -1;
        const n2 = world.get(resistor.node2, components.NodeIndex) ?? -1;
        const g = 1 / resistor.resistance;
        stampConductance(G, n1, n2, g);
    }
}

function stampCapacitors(
    world: World,
    G: Matrix,
    b: Vector,
    dt: number,
    query: CachedQuery<[Entity<Capacitor>]>,
): void {
    if (dt <= 0) {
        return;
    }

    for (const [entity, capacitor] of query) {
        const n1 = world.get(capacitor.node1, components.NodeIndex) ?? -1;
        const n2 = world.get(capacitor.node2, components.NodeIndex) ?? -1;
        const geq = capacitor.capacitance / dt;
        stampConductance(G, n1, n2, geq);

        const prevVoltage = world.get(entity, components.CapacitorState) ?? 0;
        const ieq = geq * prevVoltage;
        stampCurrentSource(b, n1, n2, ieq);
    }
}

function stampInductors(
    world: World,
    G: Matrix,
    b: Vector,
    dt: number,
    query: CachedQuery<[Entity<Inductor>]>,
): void {
    for (const [entity, inductor] of query) {
        const n1 = world.get(inductor.node1, components.NodeIndex) ?? -1;
        const n2 = world.get(inductor.node2, components.NodeIndex) ?? -1;
        const branchIdx = world.get(entity, components.BranchIndex) ?? -1;

        stampVoltageSource(G, n1, n2, branchIdx);

        if (dt > 0 && branchIdx >= 0) {
            const req = inductor.inductance / dt;
            G.add(branchIdx, branchIdx, req);
            const prevCurrent = world.get(entity, components.InductorState) ?? 0;
            b.add(branchIdx, req * prevCurrent);
        }
    }
}

function stampVoltageSources(
    world: World,
    G: Matrix,
    b: Vector,
    query: CachedQuery<[Entity<VoltageSource>]>,
): void {
    for (const [entity, source] of query) {
        const pos = world.get(source.nodePos, components.NodeIndex) ?? -1;
        const neg = world.get(source.nodeNeg, components.NodeIndex) ?? -1;
        const branch = world.get(entity, components.BranchIndex) ?? -1;

        stampVoltageSource(G, pos, neg, branch);

        const voltage = typeIs(source.voltage, "function")
            ? source.voltage(os.clock())
            : source.voltage;
        if (branch >= 0) {
            b.set(branch, voltage);
        }
    }
}

function stampCurrentSources(
    world: World,
    b: Vector,
    query: CachedQuery<[Entity<CurrentSource>]>,
): void {
    for (const [_, source] of query) {
        const pos = world.get(source.nodePos, components.NodeIndex) ?? -1;
        const neg = world.get(source.nodeNeg, components.NodeIndex) ?? -1;

        const current = typeIs(source.current, "function")
            ? source.current(os.clock())
            : source.current;
        stampCurrentSource(b, pos, neg, current);
    }
}

function stampSystem(world: World) {
    const resistorQuery = world.query(components.Resistor).cached();
    const capacitorQuery = world.query(components.Capacitor).cached();
    const inductorQuery = world.query(components.Inductor).cached();
    const voltageSourceQuery = world.query(components.VoltageSource).cached();
    const currentSourceQuery = world.query(components.CurrentSource).cached();

    return () => {
        const state = world.get(CircuitState, components.CircuitState);
        if (!state) {
            error("CircuitState missing!");
        }

        const { branchNumber, matrixSize: n, nodeNumber } = state;

        const G = LinearAlgebra.Matrix.zeros(n, n);
        const b = LinearAlgebra.Vector.zeros(n);
        const dt = scheduler.getDeltaTime();

        stampResistors(world, G, resistorQuery);
        stampCapacitors(world, G, b, dt, capacitorQuery);
        stampInductors(world, G, b, dt, inductorQuery);
        stampVoltageSources(world, G, b, voltageSourceQuery);
        stampCurrentSources(world, b, currentSourceQuery);

        world.set(CircuitState, components.CircuitState, {
            branchNumber,
            bVector: b,
            GMatrix: G,
            matrixSize: n,
            nodeNumber,
        });
    };
}

export = {
    name: "Stamping System",
    phase: Stamping,
    system: stampSystem,
};
