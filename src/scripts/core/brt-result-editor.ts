import { CONSTANTS } from "../constants/constants";
import type { DeepPartial } from "fvtt-types/utils";
import { SvelteApplicationMixin } from "../lib/SvelteApplicationMixin.svelte";

type RichResultEditConfig<T extends foundry.abstract.Document.Any> =
    foundry.applications.api.DocumentSheetV2.Configuration<T> & { resolve: any };

export class RichResultEdit<T extends foundry.abstract.Document.Any> extends SvelteApplicationMixin(
    foundry.applications.api.ApplicationV2<RichResultEditConfig<T>>,
) {
    resolve?: (result: TableResult) => void;

    static DEFAULT_OPTIONS = {
        classes: [`${CONSTANTS.MODULE_ID}-rolltable-result-richedit`],
        window: {
            resizable: true,
        },
        form: {
            closeOnSubmit: true,
            submitOnChange: true,
            handler: RichResultEdit.#onSubmit,
        },
        position: {
            width: 540,
            height: 360,
        },
    } satisfies DeepPartial<foundry.applications.api.DocumentSheetV2.Configuration<TableResult>>;

    static PARTS = {
        form: {
            template: `modules/${CONSTANTS.MODULE_ID}/templates/sheet/brt-result-editor.hbs`,
        },
    };

    get document(): T {
        return this.options.document;
    }

    constructor(
        options: foundry.applications.api.DocumentSheetV2.Configuration<TableResult> & {
            resolve?: any;
            document?: T;
        } = {},
    ) {
        super(options);
        this.resolve = options.resolve;

        if (this.document?.parent) {
            (this.document.parent as any).apps[this.id] = this;
        }
    }

    get title() {
        return game.i18n.format(`${CONSTANTS.MODULE_ID}.label.RichEdit.Title`, {
            table: this.document.parent?.name ?? "",
            result: this.document.id,
        });
    }

    async _prepareContext(_options) {
        const context = {
            ...(await super._prepareContext(_options)),
            result: this.document,
        };
        return context;
    }

    async close(options?: DeepPartial<foundry.applications.api.ApplicationV2.Configuration>) {
        if (this.document?.parent) {
            delete (this.document.parent as any).apps[this.id];
        }

        await super.close(options);
        this.resolve?.(this.document);
    }

    static async #onSubmit(this: RichResultEdit, event: Event, form: HTMLFormElement, formData: FormDataExtended) {
        await this.document.update(formData.object);
    }

    static open(result: TableResult) {
        return new Promise<TableResult>((resolve) => new RichResultEdit({ document: result, resolve }).render(true));
    }
}
