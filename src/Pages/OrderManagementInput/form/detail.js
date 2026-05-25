import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button, Card, CardBody, CardHeader, Col, Input, Label, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { CBadge } from '@coreui/react';
import { actionGetOrderManagementInputByID } from 'actions/ordermanagement';
import { getSettingInfoByGroupId } from 'actions/settingInfo.js';
import {
  actionCreateTransportationPlan,
  actionCreateTransportationPlanList,
  actionDeleteTransportationPlanList,
  actionGetTransportationPlanListByConsignmentIDPerPage,
  actionUpdateTransportationPlanList
} from 'actions/transportationplan';
import { actionClearUploadedExcelFile, actionUploadFile } from 'actions/utils';
import { downloadExcel } from 'commons/exportUtils.js';
import { normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { checkRedirectDownpaymentTheFirst, formmatDateToDDMMYYYYY } from 'commons/utils';
import { convertDateTime } from 'commons/ValidateUtils';
import { PAGE_SIZE, SHOW_ALERT, TIME_SHOW_ALERT_MESS } from 'const/common';
import { change } from 'redux-form';
import Emitter from 'services/emitter';
import CustomAlert from 'views/CustomAlert';

import EditTransportationPlanInput from './edittransportationplan';
import ImportExcel from './importexcel';
import ImportExcelConfirm from './importexcelconfirm';

import './style.css';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));
const DeletePopConfirm = React.lazy(() => import('../../../views/DeletePopConfirm/DeletePopConfirm'));

// columns of table
const TABLE_COLUMNS = [
  {
    label: 'STT',
    index: 'index',
    Size: 70
  },
  {
    label: 'Số cont',
    index: 'ContSerialNo',
    Size: 120
  },
  {
    label: 'Số seal',
    index: 'SealNo',
    Size: 120
  },
  {
    label: 'Số vận đơn',
    index: 'BillBookingNo',
    Size: 120
  },
  {
    label: 'Loại cont',
    index: 'contCategoryTxt',
    Size: 120
  },
  {
    label: 'Khối lượng (kg)',
    index: 'Weight',
    Size: 120
  },
  // {
  //   label: 'Đơn vị',
  //   index: 'Unit',
  //   Size: 120
  // },
  {
    label: 'Trạng thái',
    index: 'status',
    bodyClassName: 'text-center',
    Size: 120
  },
  // {
  //   label: 'Trạng thái',
  //   index: 'status',
  //   bodyClassName: 'text-center',
  //   Size: 120
  // },
  {
    label: 'Ghi chú',
    index: 'Note',
    Size: 120
  },
  {
    label: 'Chức năng',
    index: 'actions',
    Size: 100
  }
];

const EDIT_TRANSPORTATION_PLAN = 'Chỉnh sửa danh sách cont hàng';
const ADD_TRANSPORTATION_PLAN = 'Thêm danh sách cont hàng';

class DetailOrderManagementInput extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      orderManagementInputDetail: {},
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true
      },

      editType: 'update',
      isEditShow: false,
      editTitle: '',

      // excel
      isLoadingUploadFile: false,
      sourceConts: [],
      isShowImportExcel: false,
      isFullCont: false,
      isShowTables: false,

      // import excel confirm
      isShowImportExcelConfirm: false,
      importExcelSelected: []
    };
  }

  initialData() {
    const { id } = this.props.match.params;
    this.setState({
      id: id
    });
    this.props.getOrderManagementInputByID(id);
    this.props.getTransportationPlanListByConsignmentIDPerPage(id, 1, PAGE_SIZE);
  }

  onChangePage(e) {
    this.setState({
      currentPage: e
    });
    this.props.getTransportationPlanListByConsignmentIDPerPage(this.state.id, e, PAGE_SIZE);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("next============", nextProps);
    // cont group
    let isInputEmpty = nextProps.contsDetail !== undefined ? false : true;
    let newIsMsgContsDetail = nextProps.contsDetail !== undefined ? nextProps.contsDetail.isMsg : false;
    let oldIsMsgContsDetail = this.props.contsDetail !== undefined ? this.props.contsDetail.isMsg : false;

    if (newIsMsgContsDetail !== oldIsMsgContsDetail) {
      this.isShowMessage(nextProps.contsDetail);
      return;
    }

    // cont
    let newIsLoading =
      nextProps.transportationPlanState !== undefined ? nextProps.transportationPlanState.isLoading : false;

    let dataSources = isInputEmpty ? [] : nextProps.contsDetail.data;
    let totalRecord = isInputEmpty ? 0 : nextProps.contsDetail.pagination.totalRecord;
    let currentPage = isInputEmpty ? 0 : nextProps.contsDetail.pagination.pageNo;
    let pagination = {
      customizable: true
    };

    if (totalRecord > PAGE_SIZE) {
      pagination = {
        total: totalRecord,
        current: currentPage,
        onChange: (e) => this.onChangePage(e)
      };
    }

    let orderManagementInputDetail =
      nextProps.orderManagementInputState.inputDetail === null ||
      nextProps.orderManagementInputState.inputDetail === undefined
        ? {}
        : nextProps.orderManagementInputState.inputDetail.data;

    // excel
    let isLoadingUploadFile =
      nextProps.contsState === undefined || nextProps.contsState === null ? false : nextProps.contsState.isLoading;
    let sourceConts =
      nextProps.contsState === undefined || nextProps.contsState === null || nextProps.contsState.conts === undefined
        ? []
        : nextProps.contsState.conts.data;

    // // update state
    this.setState({
      orderManagementInputDetail: orderManagementInputDetail,
      isLoading: newIsLoading,
      dataSources: dataSources,
      currentPage: currentPage,
      totalRecord: totalRecord,
      pagination: pagination,

      // excel
      isLoadingUploadFile: isLoadingUploadFile,
      sourceConts: sourceConts,

      isFullCont:
        orderManagementInputDetail.TruckingTypeId === 1
          ? true
          : orderManagementInputDetail.ContQuantity !== totalRecord
          ? false
          : true,
      isShowTables: orderManagementInputDetail.TruckingTypeId === 1 ? false : true
    });
  }

  componentDidMount() {
    // initial data
    this.initialData();
    this.props.getSettingInfoByGroupId(2);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        // isEditShow: payload.isSaveAndContinue
        //   ? true
        //   : payload.isDisableAddConts === undefined
        //   ? false
        //   : !payload.isDisableAddConts,
        isShowImportExcel: payload.isDisableImportExcel === undefined ? false : !payload.isDisableImportExcel
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  }

  exportExel = () => {
    const ConsignmentCode = this.state.orderManagementInputDetail.ConsignmentCode ?? '';
    downloadExcel(
      `OrderManagementInputDetailTable`,
      `Chi tiết lô hàng ${ConsignmentCode}.xlsx`,
      'Data',
      TABLE_COLUMNS,
      `Chi tiết lô hàng ${ConsignmentCode}`,
      this.props.dataItems
    );
  };

  onClickAdd() {
    const ConsignmentContainer = this.state.orderManagementInputDetail?.ConsignmentContainer;
    this.setState({
      isEditShow: true,
      editType: 'create',
      editTitle: ADD_TRANSPORTATION_PLAN,
      modalUD: {
        CustomsDeclarationNo: this.state.orderManagementInputDetail.CustomsDeclarationNo,
        ContCategoryId: ConsignmentContainer && ConsignmentContainer[0] ? ConsignmentContainer[0]?.ContCategoryId : null
      }
    });
  }

  onClickImportExcel = (e) => {
    if (e === null || e === undefined) {
      return;
    }
    this.setState({
      isLoadingUploadFile: true,
      isShowImportExcel: true
    });
    const file = e.target.files[0];
    // clear exist data
    this.props.clearUploadedExcelFile();
    this.props.uploadFile(file);
    e.target.value = null;
  };

  onClickEdit(item) {
    if (this.state.orderManagementInputDetail.ConsignmentStatusId === 8) {
      this.setState({
        isAlert: true,
        message: 'Không cập nhật được lô hàng đã quyết toán',
        typeMessage: 'error'
      });
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, 2000);
      return;
    }

    this.setState({
      isEditShow: true,
      editType: 'update',
      editTitle: EDIT_TRANSPORTATION_PLAN,
      modalUD: item
    });
  }

  onClickDelete(id) {
    if (this.state.orderManagementInputDetail.ConsignmentStatusId === 8) {
      this.setState({
        isAlert: true,
        message: 'Không xóa được lô hàng đã quyết toán',
        typeMessage: 'error'
      });
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, 2000);
      return;
    }

    let consignmentID = parseInt(this.state.id);
    this.props.deleteTransportPlan(id, consignmentID);
  }

  onClickCloseEditModal() {
    this.setState({
      isEditShow: false,
      isLoadingUploadFile: false,
      sourceConts: []
    });
  }

  onClickCloseImportExcelModal() {
    this.setState({
      isShowImportExcel: false,
      sourceConts: []
    });
  }

  onSubmitEdit(payload, isSaveAndContinue) {
    // convert data to int
    payload.ConsignmentId = parseInt(this.state.id);
    payload.isSaveAndContinue = isSaveAndContinue ?? null;

    payload.Weight = numberOf(payload.Weight);
    if (payload.UnitId !== undefined && payload.UnitId !== null) {
      payload.UnitId = parseInt(payload.UnitId);
    }
    if (payload.ContCategoryId !== undefined && payload.ContCategoryId !== null) {
      payload.ContCategoryId = parseInt(payload.ContCategoryId);
    }
    if (payload.Weight !== undefined && payload.Weight !== null) {
      payload.Weight = parseInt(payload.Weight);
    }
    if (payload.ContStatusId !== undefined && payload.ContStatusId !== null) {
      payload.ContStatusId = parseInt(payload.ContStatusId);
    }

    if (this.state.editType === 'create') {
      this.props
        .createTransportationPlan(payload)
        .then(() => {
          if (isSaveAndContinue) {
            const fields = ['Note', 'ContStatusId', 'Weight', 'SealNo', 'ContSerialNo'];
            fields.forEach((el) => {
              this.props.change('EditTransportationPlanInput', el, null);
            });
          } else {
            this.onClickCloseEditModal();
          }
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      this.props.updateTransportationPlan(payload);
    }
  }

  onClickLinkRedirect = (name, value) => {
    localStorage.setItem(name, value);
  };

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }

  onSubmitImportExcel(selected, conts) {
    this.setState({
      isShowImportExcelConfirm: true,
      isShowImportExcel: false,
      importExcelSelected: selected,
      sourceConts: conts
    });
  }

  onClickCloseImportExcelModalConfirm(conts) {
    this.setState({
      isShowImportExcel: true,
      isShowImportExcelConfirm: false,
      sourceConts: conts
    });
  }

  onSubmitImportExcelConfirm(selected) {
    this.setState({
      isShowImportExcel: true,
      isShowImportExcelConfirm: false
    });

    // custom body
    let body = {
      ContCategoryId: this.state.orderManagementInputDetail.ContCategoryId,
      ConsignmentId: this.state.orderManagementInputDetail.Id,
      Containers: selected
    };

    // send request
    this.props.createTransportationPlanList(body);
  }

  renderHeaderTable = () => {
    const isRedirectDownpaymentFirst = checkRedirectDownpaymentTheFirst(
      this.state.orderManagementInputDetail.InstalmentsNumber,
      this.state.orderManagementInputDetail.PaymentOnBehalfStatusId
    );
    const pathListDownpayment = `/accounting/down-payment-order-list/${this.props.match.params.id}/${this.props.match.params.name}`;
    const pathDownpaymentTheFirst = `/accounting/down-payment-order/${this.props.match.params.id}/${this.props.match.params.name}/first/0`;
    return (
      <>
        <Card>
          <CardBody className="card-color">
            <Row form>
              <Col md={6}>
                <Label className="label-text">Mã lô</Label>
                <Input readOnly type="text" value={this.state.orderManagementInputDetail.ConsignmentCode || ''} />
              </Col>
              <Col md={6}>
                <Label className="label-text">Khách hàng</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail?.CustomerId)
                      ? ''
                      : this.isNull(this.state.orderManagementInputDetail?.Customer?.CustomerName)
                      ? ''
                      : this.state.orderManagementInputDetail.Customer.CustomerName
                  }
                />
              </Col>
            </Row>
            <Row form>
              <Col md={6}>
                <Label className="label-text">Số lượng cont</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.ContQuantity)
                      ? ''
                      : this.state.orderManagementInputDetail.ContQuantity
                  }
                />
              </Col>
              <Col md={6}>
                <Label className="label-text">Loại cont (mặc định)</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.state.orderManagementInputDetail?.ConsignmentContainer?.map((item) => {
                      return item.Abbr;
                    }).join() ?? ''
                  }
                />
              </Col>
            </Row>
            <Row form>
              <Col md={6}>
                <Label className="label-text">Ngày thông quan</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.CustomClearanceDate)
                      ? ''
                      : formmatDateToDDMMYYYYY(this.state.orderManagementInputDetail.CustomClearanceDate)
                  }
                />
              </Col>
              <Col md={6}>
                <Label className="label-text">Trạng thái</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.ConsignmentStatus)
                      ? ''
                      : this.state.orderManagementInputDetail.ConsignmentStatus.StatusName
                  }
                />
              </Col>
            </Row>

            <Row form>
              <Col md={6}>
                <Label className="label-text">Người tạo</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.CreatedBy)
                      ? ''
                      : this.state.orderManagementInputDetail.CreatedBy
                  }
                />
              </Col>
              <Col md={6}>
                <Label className="label-text">Ngày tạo</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.CreatedDate)
                      ? ''
                      : convertDateTime(this.state.orderManagementInputDetail.CreatedDate)
                  }
                />
              </Col>
            </Row>

            <Row form>
              <Col md={6}>
                <Label className="label-text">Người sửa</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.ModifiedBy)
                      ? ''
                      : this.state.orderManagementInputDetail.ModifiedBy
                  }
                />
              </Col>
              <Col md={6}>
                <Label className="label-text">Ngày sửa</Label>
                <Input
                  readOnly
                  type="text"
                  value={
                    this.isNull(this.state.orderManagementInputDetail.ModifiedDate)
                      ? ''
                      : convertDateTime(this.state.orderManagementInputDetail.ModifiedDate)
                  }
                />
              </Col>
            </Row>

            <Row form>
              <Col md={12}>
                <Label for="bill">Ghi chú</Label>
                <Input
                  type="textarea"
                  name="bill"
                  id="bill"
                  value={this.state.orderManagementInputDetail.Note || ''}
                  readOnly
                ></Input>
              </Col>
            </Row>

            <Row style={{ marginTop: '20px' }}>
              <Col md={6}>
                <Link
                  onClick={(e) =>
                    this.onClickLinkRedirect(
                      'statusPaymentBehaft',
                      this.state.orderManagementInputDetail.PaymentOnBehalfStatusId
                    )
                  }
                  to={isRedirectDownpaymentFirst === true ? pathDownpaymentTheFirst : pathListDownpayment}
                >
                  Tạm ứng theo lô hàng (Xem chi tiết &gt;&gt;)
                </Link>
              </Col>
              <Col md={6}>
                <Row>
                  <Link
                    onClick={(e) =>
                      this.onClickLinkRedirect(
                        'statusSettlementOrder',
                        this.state.orderManagementInputDetail.InternalSettlementStatusId
                      )
                    }
                    to={`/accounting/settlement-of-order/${this.props.match.params.id}/${this.props.match.params.name}`}
                  >
                    Quyết toán nội bộ (Xem chi tiết &gt;&gt;)
                  </Link>
                </Row>
                <Row>
                  <Link
                    onClick={(e) =>
                      this.onClickLinkRedirect(
                        'statusSettlementCustomer',
                        this.state.orderManagementInputDetail.SettlementStatusId
                      )
                    }
                    to={`/accounting/settlement-customer/${this.props.match.params.id}/${this.props.match.params.name}`}
                  >
                    Quyết toán theo khách hàng (Xem chi tiết &gt;&gt;)
                  </Link>
                </Row>
              </Col>
            </Row>
          </CardBody>
        </Card>
        {this.state.isShowTables ? (
          <Row>
            <Col>
              <Row style={{ float: 'right' }}>
                <Button block color="success" onClick={() => this.onClickAdd()} disabled={this.state.isFullCont}>
                  {' '}
                  <i className="fa fa-plus" /> Tạo danh sách cont hàng
                </Button>
              </Row>
              <Row
                style={{
                  float: 'right',
                  paddingRight: '50px',
                  opacity: this.state.isFullCont || this.state.isDisableByPaymentStatus ? '0.5' : '1'
                }}
              >
                <Label
                  for="file-upload"
                  className="custom-file-upload"
                  // onChange={this.onClickImportExcel}
                >
                  {this.state.isLoadingUploadFile ? (
                    <i className="fa fa-spinner fa-pulse"></i>
                  ) : (
                    <i className="fa fa-cloud-upload"></i>
                  )}
                  Thêm file excel
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".XLS,.XLSX,.XLSM"
                  onChange={(e) => this.onClickImportExcel(e)}
                  disabled={this.state.isFullCont}
                />
              </Row>
              <Row style={{ float: 'right', paddingRight: '35px' }}>
                <Button block color="success" onClick={this.exportExel}>
                  {' '}
                  <i className="fa fa-file-excel" /> Excel
                </Button>
              </Row>
            </Col>
          </Row>
        ) : null}
      </>
    );
  };

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        loading={this.state.isLoading}
        ref={this.table}
        id={`OrderManagementInputDetailTable`}
        dataSource={this.state.dataSources.map((item, i) => {
          return {
            ...item,
            Unit: item.Unit && item.Unit.Abbr ? item.Unit.Abbr : '',
            index: i + 1 + (this.state.currentPage - 1) * PAGE_SIZE,
            contCategoryTxt:
              item.ContCategory === null || item.ContCategory === undefined ? '' : item.ContCategory.Abbr,
            Weight: item.Weight ? normalizeInputToReadableString(item.Weight) : 0,
            status:
              item.ContStatus === undefined || item.ContStatus === null ? null : (
                <React.Fragment>
                  <h5>
                    <CBadge color="warning" className="mfs-auto rounded-pill">
                      {item.ContStatus === undefined || item.ContStatus === null ? '' : item.ContStatus.StatusName}
                    </CBadge>
                  </h5>
                  {/* <Button color="warning" disabled>
                    {item.ContStatus === undefined || item.ContStatus === null
                      ? ""
                      : item.ContStatus.StatusName}
                  </Button> */}
                </React.Fragment>
              ),
            actions: this.renderActions(item)
          };
        })}
        // pageSize={4}
        pageSize={PAGE_SIZE}
        column={TABLE_COLUMNS}
        className={`max-content-carmanage`}
        pagination={this.state.pagination}
        allowSelection
      />
    );
  }

  renderEditTransportationPlanModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEditShow}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditTransportationPlanInput
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    editType={this.state.editType}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    onHandleSubmit={(payload, isSaveAndContinue) => this.onSubmitEdit(payload, isSaveAndContinue)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderActions = (item) => {
    return (
      <React.Fragment>
        <Button className="button-action mr-1" onClick={() => this.onClickEdit(item)} color="warning">
          {' '}
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{
            color: 'danger'
          }}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
      </React.Fragment>
    );
  };

  renderImportExcelModal() {
    return (
      <Row className="align-items-center mb-3">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowImportExcel}
                toggle={() => this.onClickCloseImportExcelModal()}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.onClickCloseImportExcelModal()}>Danh sách cont hàng</ModalHeader>
                <ModalBody>
                  <ImportExcel
                    sourceConts={this.state.sourceConts}
                    onCloseModal={() => this.onClickCloseImportExcelModal()}
                    onHandleSubmit={(selected, conts) => this.onSubmitImportExcel(selected, conts)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderImportExcelModalConfirm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowImportExcelConfirm}
                // toggle={conts =>
                //   this.onClickCloseImportExcelModalConfirm(conts)
                // }
                className={'modal-primary modal-lg '}
              >
                <ModalHeader
                // toggle={conts =>
                //   this.onClickCloseImportExcelModalConfirm(conts)
                // }
                >
                  Thông báo
                </ModalHeader>
                <ModalBody>
                  <ImportExcelConfirm
                    selected={this.state.importExcelSelected}
                    conts={this.state.sourceConts}
                    onCloseModal={(conts) => this.onClickCloseImportExcelModalConfirm(conts)}
                    onHandleSubmit={(selected) => this.onSubmitImportExcelConfirm(selected)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? <CustomAlert type={this.state.typeMessage} message={this.state.message} /> : null}
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <i className="fa fa-tasks icon_card"></i>{' '}
                <span className="title_span">
                  {' '}
                  Chi tiết lô hàng {this.props.match.params.name ? this.props.match.params.name : ''}
                </span>
              </CardHeader>
              <CardBody>
                {/* render edit modal */}
                {this.renderEditTransportationPlanModal()}

                {/* render import excel */}
                {this.renderImportExcelModal()}

                {/* render import excel confirm */}
                {this.renderImportExcelModalConfirm()}

                {/* header table */}
                {this.renderHeaderTable()}

                {/* content table */}
                {this.renderTableContent()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  orderManagementInputState: state.orderManagementStore,
  contsDetail: state.transportationPlanStore.contsDetail,
  transportationPlanState: state.transportationPlanStore,
  contsState: state.utilsStore,
  dataItems: state.settingInfoStore.dataItems
});

const mapDispatchToProps = (dispatch) => {
  return {
    uploadFile: (file) => dispatch(actionUploadFile(file)),
    clearUploadedExcelFile: () => dispatch(actionClearUploadedExcelFile()),
    createTransportationPlanList: (payload) => dispatch(actionCreateTransportationPlanList(payload)),

    deleteTransportPlan: (id, consignmentID) => dispatch(actionDeleteTransportationPlanList(id, consignmentID)),
    getOrderManagementInputByID: (id) => dispatch(actionGetOrderManagementInputByID(id)),
    createTransportationPlan: (payload) => dispatch(actionCreateTransportationPlan(payload)),
    updateTransportationPlan: (payload) => dispatch(actionUpdateTransportationPlanList(payload)),
    getTransportationPlanListByConsignmentIDPerPage: (id, pageNo, pageSize) =>
      dispatch(actionGetTransportationPlanListByConsignmentIDPerPage(id, pageNo, pageSize)),
    getSettingInfoByGroupId: (groupId) => dispatch(getSettingInfoByGroupId(groupId)),
    change: (...params) => dispatch(change(...params))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(DetailOrderManagementInput);
