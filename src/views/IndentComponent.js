import React, { Fragment } from "react";


export const IndentComponent = ({level, columnHasChildren, children}) => {

    return (
        <Fragment>
            {Array.from({length: (level - 1) * 4}, (item, index) => 
              <span key={index}>&nbsp;</span>
            )}
            <i className={`fa ${columnHasChildren ? 'fa-angle-down': 'fa-minus-square-o'}`} aria-hidden="true"></i>&nbsp; {children}
        </Fragment>
    );
}