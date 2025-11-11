import type { Values, PropertiesOnly, ToObjectType } from "./types";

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

        type Type = Values<(typeof import("./scripts/constants/constants.ts"))["CONSTANTS"]["TYPES"]>;

        type I18nKeys = string;

        type ActorOrToken =
            | foundry.documents.Actor.Implementation
            | foundry.documents.BaseToken
            | foundry.documents.TokenDocument;

        type ItemLike = Item | PropertiesOnly<Item> | ToObjectType<Item>;
    }
}
