import { BetterRolltableHooks } from "./scripts/hooks/init.ts";
import Logger from "./scripts/lib/Logger.ts";
import { registerSocket } from "./scripts/socket.ts";

/* ------------------------------------ */
/* Initialize module */
/* ------------------------------------ */
Hooks.once("init", async () => {
    BetterRolltableHooks.foundryInit();
});

/* ------------------------------------ */
/* Setup module */
/* ------------------------------------ */
Hooks.once("setup", () => {
    // Do anything after initialization but before ready
    //   setupHooks();
    BetterRolltableHooks.foundrySetup();
});

/* ------------------------------------ */
/* When ready */
/* ------------------------------------ */
Hooks.once("ready", async () => {
    setTimeout(() => {
        if (game.user.isGM) {
            ensureModuleActive("socketlib");
            ensureModuleActive("item-piles");
        }
        BetterRolltableHooks.foundryReady();
    }, 100);
});

Hooks.once("socketlib.ready", () => {
    registerSocket();
});

function ensureModuleActive(moduleName: keyof RequiredModules) {
    const moduleData = game.modules.get(moduleName);
    if (!moduleData?.active) {
        let action = "install and activate";
        if (game.modules.get(moduleName)) action = "activate";
        throw Logger.error(`Requires the "${moduleName}" module. Please ${action} it.`);
    }
}
