import React, { memo, useState } from 'react';

import './index.css';

function FillColorOfRowNote({ data }) {
  const [isShow, setShowDetail] = useState(true);

  const renderItem = (item, index) => {
    return (
      <div className="d-flex flex-row justify-content-end ml-2" key={index}>
        <div className="fill-note-box" style={{ backgroundColor: item.color }}>
          {item.markColor && (
            <span
              className="position-absolute translate-middle rounded-0 span-mark-fill-row"
              style={{ borderRightColor: item.markColor }}
            ></span>
          )}
        </div>
        <div className="fill-note ml-2">{item.label}</div>
      </div>
    );
  };
  return (
    <div className=" d-flex flex-row justify-content-end align-items-center">
      {isShow && (
        <div className=" d-flex flex-row justify-content-center">{data.map((el, i) => renderItem(el, i))}</div>
      )}
      <i
        className="fa fa-info-circle ml-3 mr-1 fill-row-icon"
        aria-hidden="true"
        onClick={() => setShowDetail(!isShow)}
      ></i>
    </div>
  );
}

export default memo(FillColorOfRowNote);
