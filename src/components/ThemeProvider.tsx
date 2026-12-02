"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useSyncExternalStore,
} from "react";

type Theme = "dark" | "light";

const DEFAULT_THEME: Theme = "light";
const THEME_STORAGE_KEY = "portfolio-theme";
const THEME_EVENT = "portfolio-theme-change";

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: DEFAULT_THEME,
    toggleTheme: () => {},
});

export function useTheme() {
    return useContext(ThemeContext);
}

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(THEME_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(THEME_EVENT, callback);
    };
}

function getSnapshot(): Theme {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "light" || saved === "dark") {
            return saved;
        }
    } catch {
        // Ignore storage errors and fall back to DOM attribute/default
    }
    const current = document.documentElement.getAttribute("data-theme");
    return current === "dark" ? "dark" : DEFAULT_THEME;
}

function getServerSnapshot(): Theme {
    return DEFAULT_THEME;
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);

        // Remove any scroll lock that was injected
        document.body.classList.remove("antigravity-scroll-lock");
        document.documentElement.classList.remove("antigravity-scroll-lock");
        document.body.style.removeProperty("overflow");
        document.documentElement.style.removeProperty("overflow");
    }, [theme]);

    const toggleTheme = useCallback(() => {
        const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors
        }
        document.documentElement.setAttribute("data-theme", next);
        window.dispatchEvent(new Event(THEME_EVENT));
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
