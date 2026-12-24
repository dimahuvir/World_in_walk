import * as runtime from "react/jsx-runtime";
import { isDarkMode, mapStyle } from "../themeColors";

// Подменяет inline-цвета на тёмные, когда включена тёмная тема. SVG-картинки (атрибуты fill/stroke) не затрагиваются.
function patch(type, props) {
  if (isDarkMode() && typeof type === "string" && props && props.style) return { ...props, style: mapStyle(props.style) };
  return props;
}

export const Fragment = runtime.Fragment;
export function jsx(type, props, key) { return runtime.jsx(type, patch(type, props), key); }
export function jsxs(type, props, key) { return runtime.jsxs(type, patch(type, props), key); }
