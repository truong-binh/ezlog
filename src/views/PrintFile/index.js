import React from "react";

import Body from "./Body";
import Header from "./Header";

import "./style.css";
class PrintView extends React.Component {
  render() {
    return (
      <div className="margin-page print-source">
        <Header />
        <Body />
      </div>
    );
  }
}

export default PrintView;
