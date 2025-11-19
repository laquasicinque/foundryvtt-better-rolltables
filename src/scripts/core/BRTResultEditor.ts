import type { DeepPartial } from "fvtt-types/utils";
import type { Configuration } from "../../types";
import { SvelteApplicationMixin } from "../lib/SvelteApplicationMixin.svelte";
import BRTResultEditor from "./BRTResultEditor.svelte";

export class ResultEditor extends SvelteApplicationMixin(
    foundry.applications.api.ApplicationV2<any, Configuration<{ document: TableResult }>, any>,
) {
    static DEFAULT_OPTIONS = {
        id: "brt-result-editor-{id}",
        svelte: {
            component: BRTResultEditor,
        },
        form: {
            handler: this.#submitForm,
            closeOnSubmit: true,
        },
        window: {
            title: "downtime-dnd5e.ChangeLog",
            resizable: true,
        },
        buttons: [
            {
                action: "submit",
                label: "downtime-dnd5e.DismissSelected",
                type: "submit",
                icon: "fas fa-check",
                disabled: () => !game.users.current?.isGM,
            },
        ],
        position: {
            width: 1200,
            height: "auto",
        },
    } satisfies DeepPartial<Configuration>;

    static #submitForm(this: ResultEditor) {}

    async _prepareContext(options: SvelteApplicationMixin.RenderOptions) {
        return { result: this.options.document };
    }
}
