/// <reference types="item-piles" />
import type { Prettify } from "../../types";
export {};

declare global {
    declare namespace ItemPiles {
        export interface FoundryTypes {
            Actor: foundry.documents.Actor;
            Item: foundry.documents.Item;
            Token: foundry.documents.BaseToken;
            TokenDocument: foundry.documents.TokenDocument;
            RollTable: foundry.documents.RollTable;
            User: foundry.documents.User;
            RollData: {
                actor: foundry.dice.Roll.Data;
            };
        }
    }
    interface ReadyGame {
        itempiles: ItemPiles.ItemPilesGameInterface;
    }
    interface SetupGame {
        itempiles: ItemPiles.ItemPilesGameInterface;
    }
}
