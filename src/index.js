import "react-app-polyfill/ie11";
import "react-app-polyfill/stable";
import React from "react";
import ReactDOM from "react-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import Main from "./App";
import { icons } from "./assets/icons";
import * as serviceWorker from "./serviceWorker";
import "./setupMomentVi";
import "./polyfill";
import "./index.css";
// Config icons
React.icons = icons;

const rootElement = document.getElementById("root");

// React 16 render
ReactDOM.render(
  <Provider store={store}>
    <Main />
  </Provider>,
  rootElement,
);

serviceWorker.unregister();
