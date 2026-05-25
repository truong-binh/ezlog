import React, { Component, Fragment } from "react";
import { Button } from "reactstrap";
import PropTypes from "prop-types";

class FileUploaderButton extends Component {
  constructor(props) {
    super(props);
    this.state = {
      inputFile: undefined,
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
    console.log(file);
    event.target.value = null;
    const { onChangeFile } = this.props;
    if (onChangeFile) {
      onChangeFile(file)
        .then((res) => {})
        .catch((err) => {});
    }
  };

  render() {
    const {
      label = "Excel",
      color = "success",
      iconColor = "white",
    } = this.props;
    return (
      <Fragment>
        <div style={{ display: "none" }}>
          <input
            type="file"
            ref={(ref) => (this.upload = ref)}
            onChange={this.onChangeFile}
          />
        </div>

        <Button
          color={color}
          disabled
          className="btn"
          onClick={() => this.onClickRaiseButton()}
        >
          <i
            className="fa fa-cloud-upload"
            aria-hidden="true"
            style={{ color: iconColor }}
          ></i>{" "}
          &nbsp;{label}
        </Button>
      </Fragment>
    );
  }
}

FileUploaderButton.propTypes = {
  label: PropTypes.string,
  color: PropTypes.string,
  iconColor: PropTypes.string,
  onChangeFile: PropTypes.func,
  onClickRaiseButton: PropTypes.func,
};

export default FileUploaderButton;
