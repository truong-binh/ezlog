// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import {
  WorkingPriorityFormContainer,
  WorkingPriorityTableContainer
} from 'Pages/WorkingPriorityManagement/containers';
import PropTypes from 'prop-types';
// Import custom components
import SetupDialog from 'views/SetupDialog';

import { WorkingPrioritySearchForm } from './index';

//#region local constant
export const WORKING_PRIORITY_LIST_NOTIFICATION_TOAST = 'WORKING_PRIORITY_LIST_NOTIFICATION_TOAST';
//#endregion

class WorkingPriorityList extends Component {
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

  onClickOpenFormModal = (workingPriority = {}) => {
    this.props.onClickOpenFormModal(workingPriority);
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

  mapWorkingPriorities = (workingPriorities, pagination) => {
    return this.props.mapWorkingPriorities(workingPriorities, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={WORKING_PRIORITY_LIST_NOTIFICATION_TOAST}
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
            <i className="fa fa-align-justify"></i> Danh sách {SCREEN_NAME.WORKING_PRIORITY_LIST.value}
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button color="secondary" className="btn" onClick={() => this.exportExel()}>
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Excel
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.workingPriorities ? false : true}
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
          screenName={SCREEN_NAME.WORKING_PRIORITY_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <WorkingPrioritySearchForm onClickSearch={this.onClickSearch} onClickOpenFormModal={this.onClickOpenFormModal} />
    );
  }

  renderFormModal() {
    const { isOpenFormModal, workingPriority } = this.props;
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
                  {workingPriority.Id ? 'Sửa' : 'Thêm'} {SCREEN_NAME.WORKING_PRIORITY_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <WorkingPriorityFormContainer
                    defaultValue={workingPriority}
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
      <WorkingPriorityTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapWorkingPriorities={this.mapWorkingPriorities}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
        onClickSearch={this.onClickSearch}
      />
    );
  }

  render() {
    return (
      <div>
        {/* content table */}
        {this.renderTableContent()}
        {this.renderAlert()}
        {/* render add/edit modal */}
        {this.renderFormModal()}
      </div>
    );
  }
}

WorkingPriorityList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapWorkingPriorities: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workingPriorityStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(WorkingPriorityList);
