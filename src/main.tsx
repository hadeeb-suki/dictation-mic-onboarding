/* @refresh reload */
import { render } from "@solidjs/web";
import "./index.css";
import { Router } from "./router.ts";

const root = document.getElementById("app");
if (root) {
  render(() => <Router>{(props) => props.children}</Router>, root);
}
