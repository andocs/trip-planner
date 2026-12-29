import { createContext } from "react";

/** True inside a Settings look preview: components must not load Google, register global keys or write anything. */
export const PreviewContext = createContext(false);
