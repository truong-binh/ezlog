import React, { memo, useState } from 'react';
import Viewer from 'react-viewer';

function Image({ images, onClose }) {
  const [state, setState] = useState({});
  const onBlank = () => {};
  return (
    <>
      {images && images.length ? (
        <div id="viewerContainer" style={{ width: '764px', height: '700px' }} className="viewerContainer">
          <Viewer
            defaultScale={1.2}
            drag={false}
            scalable={false}
            visible={true}
            onClose={onClose}
            images={images}
            container={document.getElementById('viewerContainer')}
            onMaskClick={(e) => onBlank()}
            onChange={(activeImage) => setState({ currentImg: activeImage })}
          />
        </div>
      ) : (
        <p>Không có ảnh</p>
      )}
    </>
  );
}

export default Image;
