import React from "react";
import * as DND from "react-dnd";
import * as DND_BACKEND from "react-dnd-html5-backend";

const DndProvider = DND.DndProvider || DND.default?.DndProvider;
const HTML5Backend =
  DND_BACKEND.HTML5Backend || DND_BACKEND.default?.HTML5Backend;

const withDragDropContext = (Component) => {
  return (props) => {
    if (!DndProvider || !HTML5Backend) {
      return <Component {...props} />;
    }
    return (
      <DndProvider backend={HTML5Backend}>
        <Component {...props} />
      </DndProvider>
    );
  };
};

export default withDragDropContext;
