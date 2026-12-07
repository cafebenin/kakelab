import { lazy } from "react";
import type React from "react";
import { ToolsOnlyCtx } from "@/components/ToolsOnly";
import { campusItems } from "@/components/CampusBack";
const CampusPage = lazy(() => import("@/pages/CampusPage"));
const CampusPageEn = lazy(() => import("@/pages/en/CampusPageEn"));
export const campusSubFr: Record<string, () => React.JSX.Element> = Object.fromEntries(campusItems.map(c => [c.fr, () => <ToolsOnlyCtx.Provider value={c.fr}><CampusPage /></ToolsOnlyCtx.Provider>]));
export const campusSubEn: Record<string, () => React.JSX.Element> = Object.fromEntries(campusItems.map(c => [c.en, () => <ToolsOnlyCtx.Provider value={c.en}><CampusPageEn /></ToolsOnlyCtx.Provider>]));
