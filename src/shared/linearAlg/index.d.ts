declare namespace LinearAlgebra {
    export interface Matrix {
        add(i: number, j: number, v: number): Matrix;
        set(i: number, j: number, v: number): Matrix;
        solve(b: Vector): Vector;
    }

    export interface Vector {
        [i: number]: number;
        add(i: number, v: number): Vector;
        set(i: number, v: number): Vector;
    }

    export interface LinearAlgebra {
        Matrix: {
            new (rows: ReadonlyArray<Array<number>>): Matrix;
            zeros: (m: number, n: number) => Matrix;
        };

        Vector: {
            new (values: ReadonlyArray<number>): Vector;
            zeros: (n: number) => Vector;
        };
    }
}

declare const LinearAlgebra: LinearAlgebra.LinearAlgebra;

export = LinearAlgebra;
