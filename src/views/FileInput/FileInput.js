import React, { PureComponent } from 'react';
import DropZone from 'react-dropzone';
import PropTypes from 'prop-types';

import ImagePreview from './ImagePreview';
import Placeholder from './Placeholder';
import ShowError from './ShowError';

class FileInput extends PureComponent {
  //#region render START

  render() {
    const {
      meta: { error, touched },
      imageFiles,
      onClearImageFile,
      multiple = true,
      isTitle,
      disabled,
      accept,
      placeholderDisable
    } = this.props;
    const haveValue = imageFiles && imageFiles.length ? true : false;
    return (
      <>
        {disabled && !haveValue ? (
          <>
            <p className="text-center text-danger">{placeholderDisable ? placeholderDisable : 'Không có file'}</p>
          </>
        ) : (
          <div className={multiple ? 'preview-container' : 'single-preview-container'}>
            {/* {imageFiles && imageFiles.length > 0 && (
          <Button
            color="danger"
            className="button-action"
            style={{ position: 'absolute', top: 32, right: 23, zIndex: 3 }}
            onClick={() => this.props.onClearImageFile()}
          >
            <i className="fa fa-times" aria-hidden="true"></i>
          </Button>
        )} */}

            <DropZone
              accept={
                accept ? accept : 'image/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.tsv,.ppt,.pptx,.pages,.odt,.rtf'
              }
              className="upload-container"
              onDrop={(files) => this.props.handleOnDrop(files)}
              multiple={multiple}
              disabled={disabled}
            >
              {(props) => (
                <>
                  <ImagePreview
                    imagefiles={imageFiles}
                    onClearImageFile={onClearImageFile}
                    isTitle={isTitle}
                    disabled={disabled}
                  />
                  {(!(imageFiles && imageFiles.length > 0) || multiple) && !disabled ? (
                    <Placeholder {...props} error={error} touched={touched} />
                  ) : null}
                </>
              )}
            </DropZone>
            <ShowError error={error} touched={touched} />
          </div>
        )}
      </>
    );
  }
  //#region render END
}

FileInput.propTypes = {
  imageFiles: PropTypes.array,
  handleOnDrop: PropTypes.func,
  onClearImageFile: PropTypes.func,
  multiple: PropTypes.bool,
  disabled: PropTypes.bool
};

export default FileInput;
