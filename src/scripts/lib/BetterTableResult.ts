import { CONSTANTS } from "../constants/constants";
import { getOrInsertComputed } from "./getOrInsert";

export class BetterTableResult<BaseType extends TableResult.SubType> extends TableResult<BaseType> {
    public isStackable = false;
    public journalPages: { uuid: string; name: string }[] = [];
    #_cache: Map<string, unknown> = new Map();
    // Supposedly some results have quantity, according to the code.
    // Needs validating
    declare quantity?: string;

    constructor(...args: ConstructorParameters<typeof TableResult>) {
        super(...args);
    }

    isText(): this is BetterTableResult<"text"> {
        return this.type === CONST.TABLE_RESULT_TYPES.TEXT;
    }

    isDocument(): this is BetterTableResult<"document"> {
        return this.type === CONST.TABLE_RESULT_TYPES.DOCUMENT;
    }

    isJournal() {
        return this.documentUuid?.includes("JournalEntry") ?? false;
    }

    // TODO: What is the correct v13 to differentiate Document from Pack
    isCompendium(): this is BetterTableResult<"pack"> {
        return this.type === CONST.TABLE_RESULT_TYPES.COMPENDIUM;
    }

    get html(): string {
        return foundry.applications.ux.TextEditor.implementation.decodeHTML(this.html);
    }

    get innerText() {
        return getOrInsertComputed(this.#_cache, "innerText", () => {
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = this.html ?? "";
            return tempDiv.textContent.trim();
        });
    }

    get uuidDoc() {
        return "sadkmfal";
    }

    getCurrent() {
        return Object.fromEntries(
            Object.entries({
                uuid: CONSTANTS.FLAGS.GENERIC_RESULT_UUID,
                originalName: CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_NAME,
                customName: CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_NAME,
                originalIcon: CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_ICON,
                customIcon: CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_ICON,
                originalQuantity: CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_QUANTITY,
                customQuantity: CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_QUANTITY,
                customQuantityOld: CONSTANTS.FLAGS.RESULTS_FORMULA_KEY_FORMULA,
            }).map(([k, v]) => [k, this.getFlag(CONSTANTS.MODULE_ID, v)] as const),
        ) as {
            uuid: string;
            originalName: string;
            customName: string;
            originalIcon: string;
            customIcon: string;
            originalQuantity: string;
            customQuantity: string;
            customQuantityOld: string;
        };
    }

    async doThing() {
        const current = this.getCurrent();
        let shouldUpdate = false;
        if (this.isDocument() || this.isCompendium()) {
            if (this.uuidDoc && current.uuid !== this.uuidDoc) {
                this.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_RESULT_UUID, this.uuidDoc);
            }
            shouldUpdate = true;
        }

        if (current.customQuantityOld && !current.customQuantity) {
            this.setFlag(
                CONSTANTS.MODULE_ID,
                CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_QUANTITY,
                current.customQuantityOld,
            );

            this.unsetFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.RESULTS_FORMULA_KEY_FORMULA);
        }

        if (
            this.quantity &&
            current.originalQuantity !== this.quantity &&
            current.customQuantity &&
            current.customQuantity !== this.quantity
        ) {
            this.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_QUANTITY, this.quantity);
        }

        if (this.isJournal()) {
            if (this.uuidDoc) {
                const journalEntry = await fromUuid<JournalEntry>(this.uuidDoc);
                if (journalEntry && journalEntry?.pages.size > 0) {
                    const sortedArray = journalEntry.pages.contents.toSorted((a, b) => a.sort - b.sort);
                    const journalPages = [{ uuid: "", name: "" }];

                    for (const page of sortedArray) {
                        journalPages.push({
                            uuid: page.uuid,
                            name: page.name,
                        });
                    }
                    this.journalPages = journalPages;
                }
            }
        }

        if (this.uuidDoc) {
            let resultDocType = null;
            const resultDoc = await fromUuid<foundry.abstract.Document.Any>(this.uuidDoc);
            if (resultDoc?.documentName) {
                resultDocType = resultDoc?.documentName;
            } else if (resultDoc.pack && game.packs.get(resultDoc.pack)) {
                resultDocType = game.packs.get(resultDoc.pack)?.documentClass?.documentName;
            } else if (resultDoc.documentCollection) {
            }
        }
    }
}
