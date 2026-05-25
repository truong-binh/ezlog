import React, { Component, Fragment } from 'react';
import { Button } from 'reactstrap';
import PropTypes from 'prop-types';
import { CloudUploadOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

class FileUploaderButton extends Component {
  constructor(props) {
    super(props);
    this.state = {
      inputFile: undefined
    };
  }
  onClickRaiseButton = () => {
    if (this.props.onClickRaiseButton) {
      this.props.onClickRaiseButton().then((res) => this.upload.click());
    }
  };

  onChangeFile = (event) => {
    event.stopPropagation();
    event.preventDefault();
    const file = event.target.files[0];
    event.target.value = null;
    const { onChangeFile } = this.props;
    if (onChangeFile) {
      onChangeFile(file)
        .then((res) => {})
        .catch((err) => {});
    }
  };

  render() {
    const { label = '', iconColor = 'black', tooltip = '' } = this.props;
    return (
      <Fragment>
        <div style={{ display: 'none' }}>
          <input type="file" ref={(ref) => (this.upload = ref)} onChange={this.onChangeFile} />
        </div>

        <Tooltip title={tooltip}>
          <Button className="second-btn" onClick={() => this.onClickRaiseButton()}>
            <CloudUploadOutlined style={{ color: iconColor }}/>{label}
          </Button>
        </Tooltip>
      </Fragment>
    );
  }
}

FileUploaderButton.propTypes = {
  label: PropTypes.string,
  color: PropTypes.string,
  iconColor: PropTypes.string,
  onChangeFile: PropTypes.func,
  onClickRaiseButton: PropTypes.func
};

export default FileUploaderButton;
