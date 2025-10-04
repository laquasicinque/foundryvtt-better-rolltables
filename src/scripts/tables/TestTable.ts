import type { DeepPartial } from "fvtt-types/utils";
import { CONSTANTS } from "../constants/constants";
import { SvelteApplicationMixin, type SvelteAppConfiguration } from "../lib/SvelteApplicationMixin.svelte";
import TestTableComp from "./TestTable.svelte";

export class TestTable extends SvelteApplicationMixin(foundry.applications.api.DocumentSheetV2) {
    // This is automatically added for us
    declare protected document: foundry.documents.collections.RollTables.Implementation;

    static DEFAULT_OPTIONS = {
        id: `${CONSTANTS.MODULE_ID}-item-app`,
        svelte: {
            component: TestTableComp,
        },
        classes: ["roll-table-sheet"],
        window: {
            contentClasses: ["standard-form"],
            title: "downtime-dnd5e.CreateEditItemAppTitle",
            resizable: true,
        },
        form: {
            closeOnSubmit: false,
        },
        buttons: [
            {
                action: "reset",
                label: "Reset Results",
                type: "reset",
                icon: "fas fa-arrow-rotate-left",
            },
            {
                action: "draw",
                label: "Draw Results",
                type: "submit",
                icon: "fas fa-dice-d20",
            },
        ],
        position: {
            width: 600,
        },
        actions: {
            reset: this.#resetTable,
            draw: this.#draw,
        },
    } satisfies DeepPartial<SvelteAppConfiguration>;

    #mode: "edit" | "view" = "view";

    set mode(v: "edit" | "view") {
        this.#mode = v;
        this._renderHTML();
    }

    get mode() {
        return this.#mode;
    }

    async _prepareContext(options: SvelteApplicationMixin.RenderOptions): Promise<Record<string, any>> {
        return {
            data: this.document,
        };
    }

    static #resetTable(this: TestTable) {
        return this.document.resetResults();
    }

    override async _renderHTML(
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        context: never,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        options: DeepPartial<never>,
    ): Promise<any> {
        super._renderHTML(context, options);
        const [add, remove] = this.mode === "edit" ? ["edit", "view"] : ["view", "edit"];
        const content = this.element;
        content?.classList.add(`${add}-mode`);
        content?.classList.remove(`${remove}-mode`);
        return "";
    }

    static async #draw(this: TestTable) {
        if (this.form) await this.submit({ operation: { render: false } });
        this.options.buttons[1].disabled = true;
        const table = this.document;
        const tableRoll = await table.roll();
        const draws = table.getResultsForRoll(tableRoll.roll.total!);
        if (draws.length > 0) {
            //   if ( game.settings.get("core", "animateRollTable") ) await this._animateRoll(draws);
            await table.draw(tableRoll);
        }

        // Reenable the button if drawing with replacement since the draw won't trigger a sheet re-render
        if (table.replacement) this.options.buttons[1].disabled = false;
    }
}
