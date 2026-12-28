import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { LoadingScreen } from "@/components/dp/app-shell";

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultPendingMs: 200,
    defaultPendingMinMs: 300,
    defaultPendingComponent: () => <LoadingScreen label="Loading…" />,
    // Provide the QueryClient above every route (pending/error/not-found screens too).
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  // After an update, a page that was open asks for files that are gone, and a tap does nothing.
  // Opening the page from the server gets the new version. Once a minute, so it can never loop.
  if (typeof window !== "undefined") {
    window.addEventListener("vite:preloadError", (event) => {
      // Not while only pointing at a link: that would throw away what someone is typing.
      if (router.state.status !== "pending") return;
      const last = Number(sessionStorage.getItem("dp_updated_at"));
      if (Date.now() - last < 60_000) return;
      event.preventDefault();
      sessionStorage.setItem("dp_updated_at", String(Date.now()));
      window.location.assign(router.latestLocation.href);
    });
  }

  return router;
};
