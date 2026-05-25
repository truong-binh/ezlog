import React from 'react';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';

const ImagePreview = ({ imagefiles, onClearImageFile, isTitle = true, disabled = false }) => {
  return (
    <div className="row" style={{ justifyContent: 'space-evenly', position: 'relative'}}>
      {imagefiles?.map((image, index) => {
        // const type =
        //   image.type?.includes('image') ||
        //   image.type?.match(/(.jpg|.jpeg|.png|.gif)$/i) ||
        //   image.Type?.match(/(.jpg|.jpeg|.png|.gif)$/i);
        return (
          <div key={index}>
            <Button
              color="danger"
              className="button-action"
              style={{ position: 'absolute', top: 0, right: 8, zIndex: 3, color: '#505050' }}
              onClick={() => onClearImageFile(index)}
              disabled={disabled}
            >
              <i className="fa fa-times" aria-hidden="true"></i>
            </Button>
            <div className="row">
              <div className="col-12 text-center image-name-dropzone">
                {image.type?.includes('image') ||
                image.type?.match(/(.jpg|.jpeg|.png|.gif)$/i) ||
                image.Type?.match(/(.jpg|.jpeg|.png|.gif)$/i) ? (
                  image.url ? (
                    <img className="image-preview" src={image.preview} alt={image.name} />
                  ) : (
                    <img className="image-preview" src={image.preview} alt={image.name} crossOrigin="anonymous" />
                  )
                ) : null}
              </div>
            </div>
            <div className="row">
              {isTitle ? (
                <div className="col-12 text-center">
                  {image.name} {image.size ? ' - ' + (image.size / 1024000).toFixed(2) + 'MB' : ''}
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

ImagePreview.propTypes = {
  imagefiles: PropTypes.arrayOf(
    PropTypes.shape({
      file: PropTypes.file,
      name: PropTypes.string,
      preview: PropTypes.string,
      size: PropTypes.number,
      type: PropTypes.string
    })
  ),
  onClearImageFile: PropTypes.func,
  disabled: PropTypes.bool
};

export default React.memo(ImagePreview);
