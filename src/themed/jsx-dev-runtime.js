import * as runtime from "react/jsx-dev-runtime";
import { isDarkMode, mapStyle } from "../themeColors";

function patch(type, props) {
  if (isDarkMode() && typeof type === "string" && props && props.style) return { ...props, style: mapStyle(props.style) };
  return props;
}

export const Fragment = runtime.Fragment;
export function jsxDEV(type, props, key, isStatic, source, self) { return runtime.jsxDEV(type, patch(type, props), key, isStatic, source, self); }
