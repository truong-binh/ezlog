// Import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import { styleWithCard } from 'const/styleConstant';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import {
  CustomerPermissionTypeFormContainer,
  CustomerPermissionTypeTableContainer
} from 'Pages/CustomerPermissionTypeManagement/containers';
import PropTypes from 'prop-types';
// Import custom components
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import { CustomerPermissionTypeSearchForm } from './index';
import { FilePdfOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

//#region local constant
export const CUSTOMER_PERMISSION_TYPE_LIST_NOTIFICATION_TOAST = 'CUSTOMER_PERMISSION_TYPE_LIST_NOTIFICATION_TOAST';
//#endregion

class CustomerPermissionTypeList extends Component {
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

  onClickOpenFormModal = (customerPermissionType = {}) => {
    this.props.onClickOpenFormModal(customerPermissionType);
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

  mapCustomerPermissionTypes = (customerPermissionTypes, pagination) => {
    return this.props.mapCustomerPermissionTypes(customerPermissionTypes, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={CUSTOMER_PERMISSION_TYPE_LIST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </Fragment>
    );
  }

  renderListHeader() {
    const title = `Danh sách ${SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}`;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title={title} />
          </Col>
          <Col md="6" xs="6">
            <div className='d-flex' style={{ float: 'right' }}>
              <Button
                className="btn-primary"
                onClick={() => this.onClickOpenFormModal()}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.props.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.customerPermissionTypes ? false : true}
              >
                <FilePdfOutlined style={{color: 'red'}}/>
              </Button>
              <Tooltip title="Cài đặt">
                <Button className="second-btn" onClick={this.onHandleOpenSetupDialogModal}>
                  <SettingOutlined/>
                </Button>
              </Tooltip>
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
          screenName={SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <CustomerPermissionTypeSearchForm
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
      />
    );
  }

  renderFormModal() {
    const { isOpenFormModal, customerPermissionType } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  {customerPermissionType.Id ? 'Sửa' : 'Thêm'} {SCREEN_NAME.CUSTOMER_PERMISSION_TYPE_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <CustomerPermissionTypeFormContainer
                    defaultValue={customerPermissionType}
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
      <CustomerPermissionTypeTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapCustomerPermissionTypes={this.mapCustomerPermissionTypes}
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
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderListHeader()}</CardHeader>
              <CardBody>
                {/* header table */}
                {/* {this.renderListSearchForm()} */}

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

CustomerPermissionTypeList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapCustomerPermissionTypes: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.customerPermissionTypeStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(CustomerPermissionTypeList);
