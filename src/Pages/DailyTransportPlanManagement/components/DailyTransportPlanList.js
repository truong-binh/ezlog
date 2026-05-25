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
  InputGroup,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane
} from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import { styleWithCard } from 'const/styleConstant';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import {
  DailyTransportPlanFormContainer,
  DailyTransportPlanTableContainer
} from 'Pages/DailyTransportPlanManagement/containers';
import PropTypes from 'prop-types';
import { OverlayWrapper } from 'views/ConditionalWrapper';
// Import custom components
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';

import GroupByConsignmentForm from './GroupByConsignmentForm';
import { CreateMultipleTruckingForm, DailyTransportPlanSearchForm } from './index';
import { FilePdfTwoTone, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

//#region local constant
export const DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST = 'DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST';

export const DRIVER_PLANS = 0;
export const SCHEDULE = 1;
//#endregion

class DailyTransportPlanList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modalData: {}
    };
  }
  // #region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.onHandleOpenSetupDialogModal();
  };
  onHandleCloseSetupDialogModal = () => {
    this.props.onHandleCloseSetupDialogModal();
  };

  onClickSearch = (rangeDate) => {
    this.props.onClickSearch(rangeDate);
  };

  onClickOpenFormModal = (dailyTransportPlan = {}, type) => {
    this.setState({ modalData: dailyTransportPlan });
    this.props.onClickOpenFormModal(dailyTransportPlan, type);
  };

  onClickCloseFormModal = () => {
    this.props.onClickCloseFormModal();
  };

  onClickDelete = (item) => {
    this.props.onClickDelete(item);
  };

  onHandleSubmit = (values, canclePlans) => {
    this.props.onHandleSubmit(values, canclePlans);
  };

  exportExel = () => {
    this.props.exportExel();
  };

  onClickDownloadPdf = () => {
    this.props.onClickDownloadPdf();
  };

  handleOnChangePage = (page, size) => {
    this.props.handleOnChangePage(page, size);
  };

  mapDailyTransportPlans = (dailyTransportPlans, pagination) => {
    return this.props.mapDailyTransportPlans(dailyTransportPlans, pagination);
  };

  onChangeSelectBox = (e, type) => {
    this.props.onChangeSelectBox(e, type);
  };

  onChangeConsignmentCode = (value) => {
    this.props.onChangeConsignmentCode(value);
  };

  onCreateCustomerOption = (value) => {
    this.props.onCreateCustomerOption(value);
  };

  onChangeConsignment = (value) => {
    this.props.onChangeConsignment(value);
  };

  onChangeCustomer = (value) => {
    this.props.onChangeCustomer(value);
  };

  onSubmitDailyPlan = (payload) => {
    this.props.onSubmitDailyPlan(payload);
    this.onClickCloseFormModal();
  };

  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={DAILY_TRANSPORT_PLAN_LIST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </Fragment>
    );
  }

  renderListHeader() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Chi tiết lịch vận chuyển" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: 'right' }}>
              <CustomBtn
                disabled={this.props.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.dailyTransportPlans ? false : true}
              >
                <FilePdfTwoTone/>
              </Button>
              <Tooltip title="Cài đặt">
                <Button className="second-btn" onClick={this.onHandleOpenSetupDialogModal}>
                  <SettingOutlined />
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
          screenName={SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.key}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <DailyTransportPlanSearchForm
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickOpenFormCreateMultiTruckingModal={this.props.onClickOpenFormCreateMultiTruckingModal}
        handleCloseModalCreateMultiTrucking={this.props.handleCloseModalCreateMultiTrucking}
        handleOnChangePage={this.handleOnChangePage}
        screenName={this.props.screenName}
        IsPagination={false}
      />
    );
  }

  renderPagination() {
      return (
        <Row>
          <Col sm={12}>
            <InputGroup className="header-table-actions-and-paging">
              <CustomizePaginationNew
                onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
                onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
                {...this.props.pagination}
              />
            </InputGroup>
          </Col>
        </Row>
      )
    }

  renderFormModal() {
    const { isOpenFormModal, dailyTransportPlan } = this.props;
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
                style={{ maxWidth: '1200px', width: '80%' }}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  {this.props.activeTab === DRIVER_PLANS || this.props.formType
                    ? `${dailyTransportPlan.Id ? 'Sửa' : 'Thêm'} ${SCREEN_NAME.DAILY_TRANSPORT_PLAN_LIST.value}`
                    : 'Sửa số xe đã điều'}
                </ModalHeader>
                {this.props.activeTab === DRIVER_PLANS || this.props.formType ? (
                  <ModalBody>
                    <DailyTransportPlanFormContainer
                      defaultValue={dailyTransportPlan}
                      onHandleSubmit={this.onHandleSubmit}
                      onCloseModal={() => this.onClickCloseFormModal()}
                      onChangeSelectBox={this.onChangeSelectBox}
                      onChangeConsignmentCode={this.onChangeConsignmentCode}
                      onCreateCustomerOption={this.onCreateCustomerOption}
                      onChangeCustomer={this.onChangeCustomer}
                      TruckingTypeId={this.props.TruckingTypeId}
                      containers={this.props.containers}
                      truckingTypes={this.props.truckingTypes}
                      customers={this.props.customers}
                      onChangeConsignment={this.props.onChangeConsignment}
                      consignments={this.props.consignments}
                      goodCategories={this.props.goodCategories}
                      allAddresses={this.props.allAddresses}
                      onCreateDriverPlan={this.props.onCreateDriverPlan}
                      contsDetail={this.props.contsDetail}
                    />
                  </ModalBody>
                ) : (
                  <GroupByConsignmentForm
                    onCloseModal={this.onClickCloseFormModal}
                    onHandleSubmit={this.onSubmitDailyPlan}
                    modalData={this.state.modalData}
                  />
                )}
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderFormCreateMultiTrucking() {
    const { isShowModalCreateMultiTrucking, handleCloseModalCreateMultiTrucking } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isShowModalCreateMultiTrucking}
                toggle={() => this.handleCloseModalCreateMultiTrucking()}
                className={'modal-primary modal-lg ' + this.props.className}
                style={{ maxWidth: '1200px', width: '80%' }}
              >
                <ModalHeader>Thêm mới kế hoạch VC ghép tuyến</ModalHeader>
                <ModalBody>
                  <DailyTransportPlanFormContainer
                    defaultValue={{}}
                    onHandleSubmit={this.onHandleSubmit}
                    onCloseModal={() => handleCloseModalCreateMultiTrucking()}
                    onChangeSelectBox={this.onChangeSelectBox}
                    onChangeConsignmentCode={this.onChangeConsignmentCode}
                    onCreateCustomerOption={this.onCreateCustomerOption}
                    onChangeCustomer={this.onChangeCustomer}
                    TruckingTypeId={this.props.TruckingTypeId}
                    containers={this.props.containers}
                    truckingTypes={this.props.truckingTypes}
                    customers={this.props.customers}
                    onChangeConsignment={this.props.onChangeConsignment}
                    consignments={this.props.consignments}
                    goodCategories={this.props.goodCategories}
                    allAddresses={this.props.allAddresses}
                    onCreateDriverPlan={this.props.onCreateDriverPlan}
                    contsDetail={this.props.contsDetail}
                    isCreateMultipleTruckingForm={true}
                  />
                </ModalBody>
                )
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTableContent() {
    return (
      <OverlayWrapper>
        <Nav tabs>
          <NavItem>
            <NavLink
              style={{ cursor: 'pointer' }}
              active={this.props.activeTab === DRIVER_PLANS}
              onClick={() => {
                this.props.changeActiveTab(DRIVER_PLANS, 'ImportAccessoryManagementAndApproval');
              }}
            >
              Kế hoạch vận chuyển
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink
              style={{ cursor: 'pointer' }}
              active={this.props.activeTab === SCHEDULE}
              onClick={() => {
                this.props.changeActiveTab(SCHEDULE, 'Quotation');
              }}
            >
              Lịch vận chuyển
            </NavLink>
          </NavItem>
        </Nav>
        <TabContent activeTab={this.props.activeTab}>
          <TabPane tabId={DRIVER_PLANS}>
            <DailyTransportPlanTableContainer
              handleOnChangePage={this.handleOnChangePage}
              mapDailyTransportPlans={this.mapDailyTransportPlans}
              onClickOpenFormModal={this.onClickOpenFormModal}
              onClickDelete={this.onClickDelete}
              screenName={this.props.screenName}
              formType={this.props.formType}
              onClickSearch={this.onClickSearch}
            />
          </TabPane>
          <TabPane tabId={SCHEDULE}>
            {/* <SchedulerGroupByConsignmentCode
              dataValue={[]}
              consignments={this.props.dailyTransportPlans}
              findTruckingItem={(schedulerData, event) => this.findTruckingItem(schedulerData, event)}
              onSubmitDailyPlan={this.onSubmitDailyPlan}
              onClickOpenFormInfoModal={this.props.onClickOpenFormInfoModal}
              onClickCloseFormInfoModal={this.props.onClickCloseFormInfoModal}
            /> */}
            <DailyTransportPlanTableContainer
              handleOnChangePage={this.handleOnChangePage}
              mapDailyTransportPlans={this.mapDailyTransportPlans}
              onClickOpenFormModal={this.onClickOpenFormModal}
              onClickDelete={this.onClickDelete}
              screenName={this.props.screenName}
              activeTab={this.props.activeTab}
              formType={this.props.formType}
              searchFormData={this.props.searchFormData}
              onClickSearch={this.onClickSearch}
            />
          </TabPane>
        </TabContent>
      </OverlayWrapper>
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
                {this.renderListSearchForm()}
                {/* content table */}
                {this.renderTableContent()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderAlert()}
        {/* setup */}
        {this.renderSetupDialog()}
        {/* render add/edit modal */}
        {this.renderFormModal()}
        {this.renderFormCreateMultiTrucking()}
      </div>
    );
  }
}

DailyTransportPlanList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapDailyTransportPlans: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.dailyTransportPlanStore,
    ...state.setupDialogStore
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(DailyTransportPlanList);
