import API from "./API.ts";
import { CONSTANTS } from "./constants/constants.ts";

export let betterRolltablesSocket: Socketlib.SocketlibSocket;

export function registerSocket() {
    //Logger.debug("Registered betterRolltablesSocket");
    if (betterRolltablesSocket) {
        return betterRolltablesSocket;
    }

    betterRolltablesSocket = socketlib.registerModule(CONSTANTS.MODULE_ID);
    /**
     * Automated EvocationsVariant sockets
     */
    betterRolltablesSocket.register("invokeGenericChatCardCreateArr", (...args) =>
        API.invokeGenericChatCardCreateArr(...args),
    );
    // betterRolltablesSocket.register("invokeBetterChatCardCreateArr", (...args) =>
    //   API.invokeBetterChatCardCreateArr(...args)
    // );
    // betterRolltablesSocket.register("invokeLootChatCardCreateArr", (...args) => API.invokeLootChatCardCreateArr(...args));
    // betterRolltablesSocket.register("invokeStoryChatCardCreateArr", (...args) =>
    //   API.invokeStoryChatCardCreateArr(...args)
    // );
    // betterRolltablesSocket.register("invokeHarvestChatCardCreateArr", (...args) =>
    //   API.invokeHarvestChatCardCreateArr(...args)
    // );
    betterRolltablesSocket.register("invokeBetterTableRollArr", (...args) => API.invokeBetterTableRollArr(...args));

    // Basic
    game.modules.get(CONSTANTS.MODULE_ID).libsocket = betterRolltablesSocket;
    return betterRolltablesSocket;
}
