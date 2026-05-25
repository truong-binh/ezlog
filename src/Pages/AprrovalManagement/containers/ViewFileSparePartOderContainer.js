import React, { Component } from "react";
import { connect } from "react-redux";
import { Button } from "reactstrap";
import { approvalGetSparePartOrderById } from "actions";
import viewFile from "Pages/Repair/ImportAccessoryManagement/viewFile";
import PropTypes from "prop-types";
class ViewFileSparePartOderContainer extends Component {
  getBase64ImageFromURL = (url) => {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");

      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        var dataURL = canvas.toDataURL("image/png");

        resolve(dataURL);
      };

      img.onerror = (error) => {
        reject(error);
      };

      img.src = url;
    });
  };

  mapSignatureToBase64 = async (listSigns) => {
    const signs = [];
    const results = await Promise.all(
      listSigns.map(async (e) => {
        const url = e.Approver?.FaceImageDetail
          ? `${import.meta.env.REACT_APP_HOST_URL}/${e.Approver?.SignatureImageDetail?.Url.replaceAll("\\", "/")}`
          : "/assets/img/emptySign.jpg";
        const result = await this.getBase64ImageFromURL(url);
        return { ...e, img: result, name: e.Approver.FullName };
      }),
    );
    results.sort(function (a, b) {
      return a.SignPosition - b.SignPosition;
    });
    return results;
  };

  handleViewFile = async () => {
    const data = this.props?.aprroval?.ApprovedContent;
    const Approved = data?.Approved || this.props.aprroval;
    const { dataItems, dataUnit } = this.props;
    const listSigns = this.props.sparePartOrder
      ? this.props.sparePartOrder.ApprovedSigns
      : this.props.aprroval.ApprovedSigns;
    const approvedSigns = await this.mapSignatureToBase64(listSigns);
    viewFile(
      data,
      dataItems,
      dataUnit,
      Approved,
      approvedSigns ? approvedSigns : [],
    );
  };
  render() {
    const checkView =
      (this.props.aprroval.ObjectType === 1 &&
        this.props?.aprroval?.ApprovedContent?.SparePartReceivings?.length) ||
      (this.props.aprroval.ObjectType === 2 &&
        Array.isArray(this.props?.aprroval?.ApprovedContent));
    return (
      <>
        {checkView ? (
          <Button onClick={this.handleViewFile} className="button-action mr-1">
            <i className="fa fa-file-pdf" style={{ color: "red" }}></i>
          </Button>
        ) : null}
      </>
    );
  }
}

ViewFileSparePartOderContainer.propTypes = {
  // Id: PropTypes.number,
  // ObjectType: PropTypes.number,
  aprroval: PropTypes.object,
};

const mapStateToProps = (state) => ({
  dataItems: state.settingInfoStore.dataItems,
  dataUnit: state.unitTypeStore.unitType?.data,
});

const mapDispatchToProps = {
  approvalGetSparePartOrderById,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ViewFileSparePartOderContainer);
