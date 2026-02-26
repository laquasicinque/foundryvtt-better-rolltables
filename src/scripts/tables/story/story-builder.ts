import { StoryBoolCondition } from "./story-bool-condition.ts";
import { BRTUtils } from "../../core/utils.ts";
import { CONSTANTS } from "../../constants/constants.ts";
import { BetterRollTable } from "../../core/brt-table.ts";
import Logger from "../../lib/Logger.ts";
import { getRollTableSync } from "../../lib/getters.ts";
import { getFlag } from "~/utils/flags.ts";
import type { Values } from "~/types.ts";
import { Iter } from "it-al";

const PARSE_MODE = {
    NONE: 0,
    DEFINITION: 1,
    STORY: 2,
    STORYGM: 3,
} as const;

const SECTION_HEADER_REGEX = /^#(story|storygm|definition)$/im;

// A story is a string that's made of 3 parts: a definition, a story, and a story for the GM.
// These parts are preceded by a section header i.e: #definition, #story, #storygm
// The definition contains tokens and the values for those tokens
// These can include:
// - A rolltable
// - A rollformula
// - A journal entry
// - A compendium entry
// The Syntax for a definition appears to be DEFINITION_VALUE AS {DEFINITION_NAME}
// Codewise, there also appears to be a non-functioning IF statement
// The story and storygm parts are simply strings that use the tokens defined int he defition set, using {DEFINITION_NAME} to access them
export class StoryBuilder {
    table: BetterRollTable;
    /** the story tokens with the respective values, either pulled from a rolltable or rolled with a formula */
    _storyTokens: Record<string, string> = {};
    /** string containing the story, to be replaced with the tokens */
    _story: string = "";
    /** a story part that will only be showned to the GM */
    _storyGm: string = "";

    constructor(tableEntity: RollTable) {
        let brtTable = new BetterRollTable(tableEntity, {});
        this.table = brtTable;
    }

    /**
     * Draw story from entity
     *
     */
    async drawStory() {
        await this.table.initialize();
        const draw = await this.table.drawMany(1, { displayChat: false });

        let journalContent, errorString;

        for (const entry of draw.results) {
            /** entity type 1 is when an entity in the world is linked */
            if (entry.type === CONST.TABLE_RESULT_TYPES.DOCUMENT && entry.documentUuid.includes("JournalEntry")) {
                const storyJournal = await fromUuid<JournalEntry>(entry.documentUuid);
                if (storyJournal) {
                    const pages = [...storyJournal.pages];
                    journalContent = pages[0].text.content?.replaceAll("</p>", "</p>\n");
                } else {
                    errorString = `Journal Entry ${entry.name} not found inside your world`;
                }
            } else if (
                entry.type === CONST.TABLE_RESULT_TYPES.DOCUMENT &&
                entry.documentUuid.startsWith("Compendium.")
            ) {
                /** entity type 2 is when an entity inside a compendium is linked */
                let nameEntry = getFlag(entry, CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_NAME)
                    ? getFlag(entry, CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_NAME)
                    : entry.text;
                const entity = await BRTUtils.findInCompendiumByName(entry.documentCollection, nameEntry);
                if (!entity) {
                    errorString = `entity ${entry.text} not found in compendium ${entry.documentCollection}`;
                } else if (entity.documentCollection === "JournalEntry") {
                    const pages = [...entity.pages];
                    journalContent = pages[0].text.content?.replaceAll("</p>", "</p>\n");
                } else {
                    errorString = "Only Journal entries are supported in the story generation as table results";
                }
            } else {
                errorString = "Only Journal entries are supported in the story generation as table results";
            }

            if (journalContent) {
                await this._parseStoryDefinition(journalContent);
            }

            if (errorString) {
                Logger.error(errorString, true);
            }
        }
    }

    /**
     *
     * @param {string} storyDefinition
     */
    async _parseStoryDefinition(storyDefinition: string) {
        /** remove html spaces and replacing with a space */
        storyDefinition = storyDefinition.replace(/(&nbsp;|<br>)+/g, " ");
        const doc = document.implementation.createHTMLDocument();

        //split the content by lines
        const lines = Iter.from(storyDefinition.split(/\r?\n/g))
            .map((line) => {
                doc.body.innerHTML = line;
                return {
                    text: doc.body.textContent?.trim() ?? "",
                    rawHtml: line,
                };
            })
            .filter(({ text }) => text.length > 0);

        let parseMode: Values<typeof PARSE_MODE> = PARSE_MODE.DEFINITION;

        for (const { text, rawHtml } of lines) {
            const sectionMatch = SECTION_HEADER_REGEX.exec(text);
            if (sectionMatch) {
                switch (sectionMatch[1].toLowerCase()) {
                    case "story":
                        parseMode = PARSE_MODE.STORY;
                        break;
                    case "storygm":
                        parseMode = PARSE_MODE.STORYGM;
                        break;
                    case "definition":
                        parseMode = PARSE_MODE.DEFINITION;
                        break;
                }
            } else {
                if (parseMode === PARSE_MODE.STORY) {
                    this._story += rawHtml;
                } else if (parseMode === PARSE_MODE.STORYGM) {
                    this._storyGm += rawHtml;
                } else if (parseMode === PARSE_MODE.DEFINITION) {
                    // TODO: make this regex a little more robust
                    const matches = /(.+)\sas\s(.+)/i.exec(text);
                    if (matches) {
                        await this._processDefinition(matches[1], matches[2]);
                    }
                }
            }
        }
    }

    /**
     *
     * @param {*} defValue
     * @param {string} definitionName
     * @returns
     */
    async _processDefinition(defValue: string, definitionName: string) {
        const match = /{\s*([^}]+?)\s*}/.exec(definitionName);
        if (!match) {
            Logger.error(
                `definition error, ${definitionName} is malformed. After keyword AS we expect a name in brackets {}`,
                true,
            );
            return;
        }
        const definition = match[1];
        if (foundry.utils.hasProperty(this._storyTokens, definition)) {
            Logger.log(`definition ${definition} is already defined, skipping line`);
            return;
        }

        // TODO: Remove or actually implement this
        const regexIF = /IF\s*\((.+)\)/;
        const ifMatch = regexIF.exec(defValue);
        let conditionMet = true;
        if (ifMatch) {
            const storyCondition = new StoryBoolCondition(defValue);
            conditionMet = storyCondition.evaluate();
        }

        if (!conditionMet) {
            return;
        }
        const regexTable = /@(RollTable|Compendium)\[\s*([^\]]*?)\s*\]/;
        const tableMatch = regexTable.exec(defValue);
        let valueResult;
        /** there is a table definition on the left f the AS */
        if (tableMatch) {
            /** if it's a compendium the match is 'tablename.id' if it's a rolltable the match is directly the id */

            const out = BRTUtils.separateIdComendiumName(tableMatch[2]);
            const tableId = out.nameOrId;
            const compendiumName = out.compendiumName;
            let table;
            if (compendiumName) {
                table = await BRTUtils.findInCompendiumById<"RollTable">(compendiumName, tableId);
            } else {
                table = getRollTableSync(tableId);
            }

            if (!table) {
                Logger.error(
                    `table with id ${tableId} not found in the world, check the generation journal for broken links`,
                    true,
                );
                return;
            }
            let draw = await table.drawMany(1, { displayChat: false });
            if (!draw) {
                await table.resetResults();
                draw = await table.drawMany(1, { displayChat: false });
            }

            if (draw.results.length !== 1) {
                Logger.error(
                    `0 or more than 1 result was drawn from table ${table.name}, only 1 result is supported check your table config`,
                    true,
                );
                return;
            }

            const tableResult = draw.results[0];
            if (tableResult.type !== "text") {
                Logger.warn(`only text result from table are supported at the moment, check table ${table.name}`, true);
            }
            valueResult = tableResult.text;
        } else {
            const regexRoll = /\s*\[\[\s*([^\]]*?)\s*\]\]/;
            /** if no table match, lets check for a formula */
            const rollMatch = regexRoll.exec(defValue);
            if (rollMatch) {
                const rollFormula = rollMatch[1];
                try {
                    valueResult = (await new Roll(rollFormula).evaluate()).total || 0;
                } catch (e) {
                    Logger.error(e.message, false, e);
                    valueResult = 0;
                }
            } else {
                Logger.error(
                    "on the left side of the AS in a story definition a rolltable or rollformula must be provided",
                    true,
                );
            }
        }

        if (valueResult) {
            foundry.utils.setProperty(this._storyTokens, definition, valueResult);
        }
    }

    getGeneratedStory() {
        return this._generateStory(this._story);
    }

    getGeneratedStoryGM() {
        return this._generateStory(this._storyGm);
    }

    /**
     * @param {*} story
     * @returns {string}
     */
    _generateStory(story: string) {
        if (!story) {
            Logger.warn(`No story is been passed in th correct format`, true);
            return story;
        }
        const regex = /{\s*(?<name>[^}]*?)\s*}/dg;
        let lastIndex = 0;
        let storyParts: string[] = [];
        for (const { indices: [[start, end]] = [], groups: { name } = { name: "" } } of story.matchAll(regex)) {
            if (start !== lastIndex) {
                storyParts.push(story.slice(lastIndex, start));
            }
            const value = foundry.utils.getProperty(this._storyTokens, name) as string;
            if (!value) {
                Logger.error(`cannot find a value for token ${name} in #story definition`, true);
                continue;
            }
            storyParts.push(value);
            lastIndex = end;
        }
        if (lastIndex < story.length) {
            storyParts.push(story.slice(lastIndex));
        }

        return storyParts.join("");
    }
}
