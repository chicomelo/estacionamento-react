import "@testing-library/jest-dom";
import "whatwg-fetch";

// Provide import.meta.env for code that relies on Vite envs
(globalThis as any).import = {
  meta: {
    env: {
      VITE_API_URL: "http://localhost",
    },
  },
};

// Basic matchMedia mock for components that might use it
if (!("matchMedia" in globalThis)) {
  (globalThis as any).matchMedia = () => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
    media: "",
  });
}

// Mock fetch (overridden per test when needed)
if (!("fetch" in globalThis)) {
  (globalThis as any).fetch = jest.fn();
} else {
  // ensure fetch is a mock we can control in tests
  (globalThis as any).fetch = jest.fn(globalThis.fetch as any);
}

if (!("ResizeObserver" in globalThis)) {
  (globalThis as any).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
