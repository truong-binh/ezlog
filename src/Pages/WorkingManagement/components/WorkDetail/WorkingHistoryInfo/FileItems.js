import React, { Component } from 'react';
import PropTypes from 'prop-types';

import FileItem from './FileItem';

class FileItems extends Component {
  render() {
    const { data } = this.props;
    const workingFiles = data?.ListWorkingFileInfo ?? [];
    return (
      <ul className="details">
        {workingFiles.map((item, index) => (
          <FileItem
            key={index}
            data={item}
            onClickDeleteFile={(event) => {
              const isAgree = window.confirm(`Bạn có đồng ý xóa file ${item.FileName} không?`);
              if (isAgree) {
                this.props.onClickDeleteFile(item.Id);
              }
              return false;
            }}
          />
        ))}
      </ul>
    );
  }
}

FileItems.propTypes = {
  data: PropTypes.object,
  onClickDeleteFile: PropTypes.func
};

export default FileItems;
