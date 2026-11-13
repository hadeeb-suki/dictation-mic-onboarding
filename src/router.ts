import { createRouter, hashHistory } from "@solidjs/router";
import { lazy } from "solid-js";
import App from "./pages/App.tsx";

const Playground = lazy(() => import("./pages/Playground.tsx"));

export const Router = createRouter({
  history: hashHistory(),
  routes: [
    { path: "/playground", component: Playground },
    { path: "/", component: App },
  ],
});
