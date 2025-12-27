interface StarterPlayer extends Instance {
    StarterCharacterScripts: StarterCharacterScripts;
    StarterPlayerScripts: StarterPlayerScripts & {
        Stories: Folder;
        TS: Folder & {
            systems: Folder;
        };
    };
}

interface ServerScriptService extends Instance {
    TS: Folder & {
        systems: Folder;
    };
}

interface ReplicatedStorage extends Instance {
    ElectricalComponents: Folder & {
        Ground: Model & {
            Core: Part;
            Node1: Part;
        };
        Resistor: Model & {
            Core: Part;
            Node1: Part;
            Node2: Part;
        };
        VoltageSource: Model & {
            Core: Part;
            Node1: Part;
            Node2: Part;
        };
    };
    TS: Folder & {
        systems: Folder;
    };
}
