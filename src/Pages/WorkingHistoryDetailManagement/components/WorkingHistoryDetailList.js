// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import {
  WorkingHistoryDetailFormContainer,
  WorkingHistoryDetailTableContainer
} from 'Pages/WorkingHistoryDetailManagement/containers';
import PropTypes from 'prop-types';
// Import custom components
import SetupDialog from 'views/SetupDialog';

import { WorkingHistoryDetailSearchForm } from './index';

//#region local constant
export const WORKING_HISTORY_DETAIL_LIST_NOTIFICATION_TOAST = 'WORKING_HISTORY_DETAIL_LIST_NOTIFICATION_TOAST';
//#endregion

class WorkingHistoryDetailList extends Component {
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

  onClickOpenFormModal = (workingHistoryDetail = {}) => {
    this.props.onClickOpenFormModal(workingHistoryDetail);
  };

  onClickCloseFormModal = () => {
    this.props.onClickCloseFormModal();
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

  handleOnChangePage = (page) => {
    this.props.handleOnChangePage(page);
  };

  mapWorkingHistoryDetails = (workingHistoryDetails, pagination) => {
    return this.props.mapWorkingHistoryDetails(workingHistoryDetails, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={WORKING_HISTORY_DETAIL_LIST_NOTIFICATION_TOAST}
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
            <i className="fa fa-align-justify"></i> Danh sách {SCREEN_NAME.WORKING_HISTORY_DETAIL_LIST.value}
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button color="secondary" className="btn" onClick={() => this.exportExel()}>
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Excel
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.workingHistoryDetails ? false : true}
              >
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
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
          screenName={SCREEN_NAME.WORKING_HISTORY_DETAIL_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <WorkingHistoryDetailSearchForm
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
      />
    );
  }

  renderFormModal() {
    const { isOpenFormModal, workingHistoryDetail } = this.props;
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
                  {workingHistoryDetail.Id ? 'Sửa' : 'Thêm'} {SCREEN_NAME.WORKING_HISTORY_DETAIL_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <WorkingHistoryDetailFormContainer
                    defaultValue={workingHistoryDetail}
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

  renderTableContent() {
    return (
      <WorkingHistoryDetailTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapWorkingHistoryDetails={this.mapWorkingHistoryDetails}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
      />
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col xl={12}>
            <Card>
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
      </div>
    );
  }
}

WorkingHistoryDetailList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapWorkingHistoryDetails: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingHistoryDetailStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(WorkingHistoryDetailList);
