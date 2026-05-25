import React, { Component } from 'react';
import PropTypes from 'prop-types';

import FileInput from './FileInput';

class FileInputContainer extends Component {
  //#region lifecycle START
  constructor(props) {
    super(props);
    this.state = {
      imageFiles: []
    };
  }

  componentDidMount() {
    const {
      input: { onChange }
    } = this.props;
    onChange(this.props.imageFiles);
  }
  // static getDerivedStateFromProps(props, state) {
  //   let result = state;
  //   if (props.imageFiles && state.imageFiles !== props.imageFiles) {
  //     result = {
  //       ...state,
  //       imageFiles: props.imageFiles
  //     };
  //     const {
  //       input: { onChange }
  //     } = props;
  //     onChange(props.imageFiles);
  //   }

  //   return result;
  // }

  //#region lifecycle END

  //#region logic START

  setImageFiles = (imageFiles) => this.setState({ imageFiles });

  handleOnDrop = (newImageFiles) => {
    const imageFiles = newImageFiles.map((image) => ({
      file: image,
      name: image.name,
      preview: URL.createObjectURL(image),
      size: image.size,
      type: image.type
    }));
    let newStateImageFiles = [];
    const { multiple = true } = this.props;
    if (multiple) {
      if (this.props.imageFiles) {
        newStateImageFiles = [...this.props.imageFiles, ...imageFiles];
      } else {
        newStateImageFiles = [...imageFiles];
      }
    } else {
      newStateImageFiles = imageFiles;
    }
    // this.setImageFiles(newStateImageFiles);
    // this.props.onChangeFile(newStateImageFiles)
    const {
      input: { onChange }
    } = this.props;
    onChange(newStateImageFiles);
  };

  onClearImageFile = (index) => {
    const imageFiles = [...this.props.imageFiles];
    imageFiles.splice(index, 1);
    // this.props.onChangeFile(imageFiles)
    // this.setImageFiles(imageFiles);
    const {
      input: { onChange }
    } = this.props;
    onChange(imageFiles);
  };
  //#region logic END

  //#region render START
  render() {
    // const { imageFiles } = this.state;
    const { multiple = true, disabled = false, imageFiles = [] } = this.props;
    return (
      <FileInput
        {...this.props}
        imageFiles={imageFiles}
        onClearImageFile={this.onClearImageFile}
        handleOnDrop={this.handleOnDrop}
        multiple={multiple}
        disabled={disabled}
      />
    );
  }
  //#region render END
}

FileInputContainer.propTypes = {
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
  disabled: PropTypes.bool
  // onChangeFile: PropTypes.func
};

export default FileInputContainer;
