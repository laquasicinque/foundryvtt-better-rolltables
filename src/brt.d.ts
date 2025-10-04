import type { Values } from "./types";

declare global {
    namespace BRT {
        type RollTableList = {
            quantity: string;
            brtType: string;
            uuid: string;
        };

        type RollTableListExtended = RollTableList & {
            name: string;
            img: string;
        };

        type Types = Values<(typeof import("./scripts/constants/constants.ts"))["CONSTANTS"]["TYPES"]>;

        type I18nKeys = string;
    }
}
