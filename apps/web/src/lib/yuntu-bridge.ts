import { importChannelFromHost } from "@workbench/stores/use-config-store";
import { useThemeStore } from "@workbench/stores/use-theme-store";

const ALLOWED_HOST_ORIGINS = new Set(["https://yuntuapi.com"]);
const DEFAULT_CHANNEL_BASE_URL = "https://yuntuapi.com";
const DEFAULT_CHANNEL_NAME = "YuntuAPI";

let initialized = false;

function isValidTheme(value: unknown): value is "light" | "dark" {
    return value === "light" || value === "dark";
}

export function initYuntuBridge() {
    if (initialized || typeof window === "undefined") return;
    initialized = true;

    const params = new URLSearchParams(window.location.search);
    const initialTheme = params.get("theme");
    if (isValidTheme(initialTheme)) {
        useThemeStore.getState().setTheme(initialTheme);
    }
    if (params.has("embed") || params.has("theme")) {
        params.delete("embed");
        params.delete("theme");
        const query = params.toString();
        window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
        );
    }

    window.addEventListener("message", (event) => {
        if (!ALLOWED_HOST_ORIGINS.has(event.origin)) return;
        const data = event.data as Record<string, unknown> | null;
        if (!data || typeof data !== "object") return;

        if (data.type === "yuntu-theme" && isValidTheme(data.theme)) {
            useThemeStore.getState().setTheme(data.theme);
            return;
        }

        if (data.type === "yuntu-import-key" && typeof data.apiKey === "string" && data.apiKey.trim()) {
            const baseUrl =
                typeof data.baseUrl === "string" && data.baseUrl.trim()
                    ? data.baseUrl.trim()
                    : DEFAULT_CHANNEL_BASE_URL;
            const channelName =
                typeof data.channelName === "string" && data.channelName.trim()
                    ? data.channelName.trim()
                    : DEFAULT_CHANNEL_NAME;
            const groupName =
                typeof data.groupName === "string" && data.groupName.trim()
                    ? data.groupName.trim()
                    : undefined;
            importChannelFromHost({
                baseUrl,
                apiKey: data.apiKey.trim(),
                channelName,
                groupName,
            });
        }
    });
}
