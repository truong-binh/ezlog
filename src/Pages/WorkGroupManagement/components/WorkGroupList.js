// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import { WorkGroupFormContainer, WorkGroupTableContainer } from 'Pages/WorkGroupManagement/containers';
import PropTypes from 'prop-types';

//#region local constant
export const WORK_GROUP_LIST_NOTIFICATION_TOAST = 'WORK_GROUP_LIST_NOTIFICATION_TOAST';
//#endregion

class WorkGroupList extends Component {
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

  onClickOpenFormModal = (workGroup = {}) => {
    this.props.onClickOpenFormModal(workGroup);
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

  mapWorkGroups = (workGroups, pagination) => {
    return this.props.mapWorkGroups(workGroups, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={WORK_GROUP_LIST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </Fragment>
    );
  }

  renderFormModal() {
    const { isOpenFormModal, workGroup } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  {workGroup.Id ? 'Sửa' : 'Thêm'} {SCREEN_NAME.WORK_GROUP_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <WorkGroupFormContainer
                    defaultValue={workGroup}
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
      <WorkGroupTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapWorkGroups={this.mapWorkGroups}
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

WorkGroupList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapWorkGroups: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.workGroupStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(WorkGroupList);
