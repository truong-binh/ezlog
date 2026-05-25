import React, { Component } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import { Image } from "antd";

class FileItem extends Component {
  onClickDownloadFile = (file) => {
    const filePath = file.FileUrl;
    const backendUrl = import.meta.env.REACT_APP_HOST_URL.replace(/(\/)+$/, "");
    const imageUrl = backendUrl + filePath;

    axios
      .get(imageUrl, {
        responseType: "blob",
      })
      .then((response) => {
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", file.FileName); //or any other extension
        document.body.appendChild(link);
        link.click();
        link.remove(); // you need to remove that elelment which is created before.
      });
  };

  isImage(url) {
    return /\.(jpg|jpeg|png|webp|avif|gif|svg)$/.test(url);
  }

  renderFile = (data) => {
    if (this.isImage(data?.FileUrl)) {
      return (
        <Image
          width={100}
          src={`${import.meta.env.REACT_APP_HOST_URL}/${data?.FileUrl}`}
          style={{
            borderRadius: "5px",
            padding: "5px",
            backgroundColor: "#ebebeb",
          }}
        />
      );
    } else {
      return data.FileName;
    }
  };

  render() {
    const { data } = this.props;
    const fileName = data.FileName;
    const fileUrl = data?.FileUrl;
    return (
      <li className="text-left">
        <strong>File</strong> &nbsp;
        <span style={{ color: "#3265E5", fontStyle: "italic" }}>
          {this.renderFile(data)}
        </span>
        &nbsp;
        <img
          style={{ width: 15, height: 15, cursor: "pointer" }}
          src="/assets/img/download-icon.png"
          alt="tải xuống"
          onClick={() => this.onClickDownloadFile(data)}
        />
        &nbsp;{" đã được thêm."}
        {/* <i className="fa fa-trash" onClick={(event) => this.props.onClickDeleteFile(data.Id)} /> */}
      </li>
    );
  }
}

FileItem.propTypes = {
  workingHistory: PropTypes.object,
};

export default FileItem;
