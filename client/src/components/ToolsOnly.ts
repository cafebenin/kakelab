import { createContext, useContext } from "react";
export const ToolsOnlyCtx = createContext<string | undefined>(undefined);
export const useToolsOnly = () => useContext(ToolsOnlyCtx);
