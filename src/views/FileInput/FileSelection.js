import React, { PureComponent } from 'react';
import PropTypes from 'prop-types';

import FileInput from './FileInput';

class FileSelectionContainer extends PureComponent {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = {
      imageFiles: []
    };
  }

  static getDerivedStateFromProps(props, state) {
    let result = state;
    if (props.imageFiles && state.imageFiles !== props.imageFiles) {
      result = {
        ...state,
        imageFiles: props.imageFiles
      };
      const {
        input: { onChange }
      } = props;
      onChange(props.imageFiles);
    }

    return result;
  }

  //#region lifecycle END

  //#region logic START

  setImageFiles = (imageFiles) => this.setState({ imageFiles });

  //   handleOnDrop = (newImageFiles) => {
  //     //
  //     const imageFiles = newImageFiles.map((image) => ({
  //       file: image,
  //       name: image.name,
  //       preview: URL.createObjectURL(image),
  //       size: image.size
  //     }));
  //     const newStateImageFiles = [...this.state.imageFiles, ...imageFiles];
  //     this.setImageFiles(newStateImageFiles);
  //     if (this.props.onChangeFile) this.props.onChangeFile(newStateImageFiles);
  //     const {
  //       input: { onChange }
  //     } = this.props;
  //     onChange(newStateImageFiles);
  //   };

  onClearImageFile = (index) => {
    const imageFiles = [...this.state.imageFiles];
    imageFiles.splice(index, 1);
    if (this.props.onChangeFile) this.props.onChangeFile(imageFiles);
    this.setImageFiles(imageFiles);
    const {
      input: { onChange }
    } = this.props;
    onChange(imageFiles);
  };
  //#region logic END

  //#region render START
  render() {
    const { imageFiles, multiple = true } = this.state;
    return (
      <FileInput {...this.props} imageFiles={imageFiles} onClearImageFile={this.onClearImageFile} multiple={multiple} />
    );
  }
  //#region render END
}

FileSelectionContainer.propTypes = {
  imageFiles: PropTypes.arrayOf(
    PropTypes.shape({
      file: PropTypes.object,
      name: PropTypes.string,
      preview: PropTypes.string,
      size: PropTypes.number,
      type: PropTypes.string
    })
  ),
  multiple: PropTypes.bool,
  onChangeFile: PropTypes.func
};

export default FileSelectionContainer;
