// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import {
  QuotationDetailApprovalFormContainer,
  QuotationDetailFormContainer,
  QuotationDetailTableContainer
} from 'Pages/Repair/QuotationDetailManagement/containers';
import PropTypes from 'prop-types';
import GalleryImage from 'views/GalleryImage/index';
// Import custom components
import SetupDialog from 'views/SetupDialog';

import HistoryForm from './HistoryForm';
import { QuotationDetailSearchForm } from './index';

//#region local constant
export const QUOTATION_DETAIL_LIST_NOTIFICATION_TOAST = 'QUOTATION_DETAIL_LIST_NOTIFICATION_TOAST';
//#endregion

class QuotationDetailList extends Component {
  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.onHandleOpenSetupDialogModal();
  };
  onHandleCloseSetupDialogModal = () => {
    this.props.onHandleCloseSetupDialogModal();
  };

  onClickSearch = () => {
    this.props.onClickSearch();
  };

  onClickOpenFormModal = (quotationDetail = {}) => {
    this.props.onClickOpenFormModal(quotationDetail);
  };

  onClickCloseFormModal = () => {
    this.props.onClickCloseFormModal();
  };
  onClickCloseHistoryModal = () => {
    this.props.onClickCloseHistoryModal();
  };

  onClickDelete = (item) => {
    this.props.onClickDelete(item);
  };

  onHandleSubmit = (values) => {
    this.props.onHandleSubmit(values);
  };

  exportExel = () => {
    this.props.exportExel();
  };

  onClickDownloadPdf = () => {
    this.props.onClickDownloadPdf();
  };

  onClickPrintPdf = () => {
    this.props.onClickPrintPdf();
  };

  handleOnChangePage = (page) => {
    this.props.handleOnChangePage(page);
  };

  mapQuotationDetails = (quotationDetails, pagination) => {
    return this.props.mapQuotationDetails(quotationDetails, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={QUOTATION_DETAIL_LIST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </Fragment>
    );
  }

  renderListHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom
              title={`Danh sách ${SCREEN_NAME.QUOTATION_DETAIL_LIST.value} ${this.props.quotationRequest?.OrderCode}`}
            />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button
                color="secondary"
                className="btn"
                onClick={() => this.exportExel()}
                disabled={!this.props?.quotationDetails?.length}
              >
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Excel
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={!this.props?.quotationDetails?.length}
              >
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
              </Button>
              <Button
                className="btn"
                color="secondary"
                onClick={(event) => this.onClickPrintPdf()}
                disabled={!this.props?.quotationDetails?.length}
              >
                <i className="fa fa-print"></i> In
              </Button>
              <Button color="secondary" className="btn" onClick={this.onHandleOpenSetupDialogModal}>
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.props.isShowSetupModal}
          screenName={SCREEN_NAME.QUOTATION_DETAIL_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <QuotationDetailSearchForm
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        viewFile={this.props.viewFile}
        onClickComplete={this.props.onClickComplete}
      />
    );
  }

  renderFormModal() {
    const { isOpenFormModal, quotationDetail, typeForm } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  {!quotationDetail?.Id ? 'Thêm' : typeForm === 'approval' ? 'Phê duyệt' : 'Sửa'} báo giá
                </ModalHeader>
                <ModalBody>
                  <QuotationDetailFormContainer
                    defaultValue={quotationDetail}
                    onHandleSubmit={this.onHandleSubmit}
                    onCloseModal={() => this.onClickCloseFormModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderHistoryFormModal() {
    const { isOpenHistoryFormModal, historyId } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenHistoryFormModal}
                toggle={() => this.onClickCloseHistoryModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseHistoryModal()}>Lịch sử phê duyệt</ModalHeader>
                <ModalBody>
                  <HistoryForm historyId={historyId} />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderApprovalFormModal() {
    const { isOpenApprovalFormModal, quotationDetailApproval } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenApprovalFormModal}
                toggle={() => this.props.onClickCloseApprovalFormModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.props.onClickCloseApprovalFormModal()}>Duyệt báo giá</ModalHeader>
                <ModalBody>
                  <QuotationDetailApprovalFormContainer
                    defaultValue={quotationDetailApproval}
                    onHandleSubmit={this.props.onHandleSubmit}
                    onCloseModal={() => this.props.onClickCloseApprovalFormModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTableContent() {
    return (
      <QuotationDetailTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapQuotationDetails={this.mapQuotationDetails}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
        displayColumnsPrint={this.props.displayColumnsPrint}
      />
    );
  }

  renderGalleryImages() {
    const { isOpenGallery, photoIndex, dataModal, dataImagesGallery, closeBox } = this.props;
    const isEmpty = !dataImagesGallery.length;
    return (
      <>
        <Row className="align-items-center mb-3">
          <Col sm={12}>
            <Row className="mt-1">
              <Col sm={12} md={12} lg={12} xl={8}></Col>
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={isOpenGallery}
                  toggle={() => closeBox()}
                  className={'modal-primary modal-lg ' + this.props.className}
                >
                  <ModalBody>
                    <div style={{ minHeight: 200 }}>
                      <GalleryImage onClose={closeBox} images={dataImagesGallery} />
                      {isEmpty ? <div className="gallery-empty">Không có hình ảnh nào</div> : null}
                    </div>
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col xl={12}>
            <Card style={{ width: 'fit-content', minWidth: '-webkit-fill-available' }}>
              <CardHeader>{this.renderListHeader()}</CardHeader>
              <CardBody>
                {/* header table */}
                {this.renderListSearchForm()}

                {/* content table */}
                {this.renderTableContent()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderAlert()}
        {/* setup */}
        {this.renderSetupDialog()}
        {/* render add/edit modal */}
        {this.renderFormModal()}
        {this.renderHistoryFormModal()}
        {this.renderApprovalFormModal()}
        {this.renderGalleryImages()}
      </div>
    );
  }
}

QuotationDetailList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapQuotationDetails: PropTypes.func,
  onClickOpenApprovalModal: PropTypes.func,
  // onHandleSubmitApproval: PropTypes.func,
  onClickCloseApprovalFormModal: PropTypes.func,
  viewFile: PropTypes.func,
  isOpenApprovalFormModal: PropTypes.bool
};

function mapStateToProps(state) {
  return {
    ...state.quotationDetailStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(QuotationDetailList);
