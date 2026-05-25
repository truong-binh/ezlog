// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row
} from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import { styleWithCard } from 'const/styleConstant.js';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import { AprrovalFormContainer, AprrovalTableContainer } from 'Pages/AprrovalManagement/containers';
import PropTypes from 'prop-types';
// Import custom components
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import { AprrovalSearchForm } from './index';
//#region local constant
export const APRROVAL_LIST_NOTIFICATION_TOAST = 'APRROVAL_LIST_NOTIFICATION_TOAST';
//#endregion
export const PROPOSAL_TAB = 1;
export const APPROVAL_TAB = 2;

class AprrovalList extends Component {
  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.onHandleOpenSetupDialogModal();
  };
  onHandleCloseSetupDialogModal = () => {
    this.props.onHandleCloseSetupDialogModal();
  };

  onClickSearch = (ApprovalCode) => {
    this.props.onClickSearch(ApprovalCode);
  };

  onClickOpenFormModal = (aprroval = {}, type = 'create') => {
    this.props.onClickOpenFormModal(aprroval, type);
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

  mapAprrovals = (aprrovals, pagination) => {
    return this.props.mapAprrovals(aprrovals, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={APRROVAL_LIST_NOTIFICATION_TOAST}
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
            <HeaderCardTitleAndZoom title={`Danh sách ${SCREEN_NAME.APRROVAL_LIST.value}`} />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <CustomBtn
                icon={'fa fa-file-excel'}
                name={'Excel'}
                disabled={this.props.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.aprrovals ? false : true}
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
          screenName={SCREEN_NAME.APRROVAL_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <AprrovalSearchForm
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        handleOnChangePage={this.handleOnChangePage}
      />
    );
  }

  renderFormModal() {
    const { isOpenFormModal, aprroval } = this.props;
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
                  {aprroval.Id ? 'Cập nhật' : 'Thêm'} {SCREEN_NAME.APRROVAL_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <AprrovalFormContainer
                    defaultValue={aprroval}
                    onHandleSubmit={this.onHandleSubmit}
                    onCloseModal={() => this.onClickCloseFormModal()}
                    activeTab={this.props.activeTab}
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
      <AprrovalTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapAprrovals={this.mapAprrovals}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
        onClickSearch={this.onClickSearch}
        allApprovalStatuses={this.props.allApprovalStatuses}
      />
    );
  }

  renderNav = () => {
    return (
      <Nav tabs>
        <NavItem>
          <NavLink
            active={this.props.activeTab === PROPOSAL_TAB}
            onClick={() => {
              this.props.changeActiveTab(PROPOSAL_TAB);
            }}
          >
            Đề xuất
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            active={this.props.activeTab === APPROVAL_TAB}
            onClick={() => {
              this.props.changeActiveTab(APPROVAL_TAB);
            }}
          >
            Phê duyệt
          </NavLink>
        </NavItem>
      </Nav>
    );
  };

  render() {
    return (
      <div>
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderListHeader()}</CardHeader>
              <CardBody>
                {/* header table */}
                {this.renderListSearchForm()}

                {/* content table */}
                {this.renderNav()}
                {this.renderTableContent()}
                {this.renderAlert()}
                {/* setup */}
                {this.renderSetupDialog()}
                {/* render add/edit modal */}
                {this.renderFormModal()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

AprrovalList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapAprrovals: PropTypes.func,
  activeTab: PropTypes.number,
  changeActiveTab: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.aprrovalStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(AprrovalList);
