import type { AnyFunction } from "../../types";

export {};

declare global {
    declare class Socketlib {
        modules: Map<keyof RequiredModules, unknown>;
        registerModule(moduleName: string): SocketlibSocket;
    }

    declare const socketlib: Socketlib;

    declare namespace Socketlib {
        class SocketlibSocket {
            register(name: string, fn: AnyFunction);
        }
    }
}
