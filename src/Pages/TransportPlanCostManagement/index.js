import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
// import ContentEditable from 'react-contenteditable';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalHeader,
  Row
} from 'reactstrap';
import { getSettingInfoByGroupId } from 'actions/settingInfo';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction';
import { actionGetTruckingFeePerPage, actionSearchTruckingFee, actionUpdateTruckingFee } from 'actions/truckingfee';
// import export excel
import { downloadExcel } from 'commons/exportUtils';
import { formatNumberToReadableString, toFloat } from 'commons/MathUtils';
import { numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { dispatchFunctionMap } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';
import { SHOW_ALERT, TIME_SHOW_ALERT_MESS } from 'const/common';
import { PAGE_SIZE, SCREEN_NAME } from 'const/common';
import Emitter from 'services/emitter';
import CustomAlert from 'views/CustomAlert';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import SetupDialog from 'views/SetupDialog';
// import { CSwitch, CBadge } from '@coreui/react';
import WarningBadge from 'views/WarningBadge';

import EditDriverPlan from './form/edit';

// import { convertToNumber, formatCurrency } from '../../commons/formatedNumber';
import './style.css';
// import { actionGetConsignmentGoodsTypeById } from '../../actions/goodstype';
// import { fommatCurrency } from '../../commons/ValidateEditable';

const CustomizeTable = React.lazy(() => import('../../views/CustomizeTable/CustomizeTable'));

const TITLE_EDIT_FORM = 'Sửa thông tin quản lý cước vận chuyển';

class TransportationPlanCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      editTitle: '',
      isDetail: false,
      detailData: {},
      isEdit: false,
      editType: 'create',
      modalUD: {},
      formState: null,

      // defined data
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true
      },

      searchPayload: {
        value: ''
      },

      // setup
      isShowSetupModal: false
    };

    // initial table
    this.table = React.createRef();
    this.formValues = null;
    this.formState = null;
  }

  exportExel() {
    downloadExcel(
      `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT.key}TableData`,
      `${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT.value}.xlsx`,
      'Data',
      this.props.displayColumnInfos,
      'THÔNG TIN CƯỚC VẬN CHUYỂN',
      this.props.dataItems
    );
  }

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false
    });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }
  // end setup

  onSearch = (pageNo) => {
    // this.props.getTruckingFeePerPage(pageNo, PAGE_SIZE);

    if (this.state.searchPayload.value === '') {
      this.props.getTruckingFeePerPage(pageNo, PAGE_SIZE);
      return;
    }

    this.props.searchTruckingFee(this.state.searchPayload.value, pageNo, PAGE_SIZE);
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === 'Enter') {
      this.onSearch(this.state.currentPage);
    }
  };

  isNull(value) {
    if (value === null || value === undefined) {
      return true;
    }
    return false;
  }

  onChangeSearchValue = (e) => {
    this.setState({
      searchPayload: {
        value: e.target.value
      }
    });
  };

  onChangePage(e) {
    this.setState({
      currentPage: e
    });
    this.onSearch(e);
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  componentDidMount = () => {
    this.props.getTruckingFeePerPage(1, PAGE_SIZE);
    this.props.getSettingInfoByGroupId(2);

    // get data setting
    this.props.getSetupDialogColumns(SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT.key);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        isEdit: payload.typeMessage === 'success' ? false : true
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {}

  extractRoute(fees) {
    const DefaultRoute = fees.map((fee) => ({
      StartingPointId: fee.StartingPointId,
      Distance: fee.Distance,
      DestinationId: fee.DestinationId,
      IsLoad: fee.IsLoad,
      Id: fee.Id
    }));
    return DefaultRoute;
  }

  getGoodTypeId(Consignment) {
    let goodTypeId = 1;
    if (Consignment) {
      goodTypeId = Consignment.GoodTypeId;
    }
    return goodTypeId;
  }

  onSubmitEdit(payload, originalData) {
    const actionPayload = {
      ...payload,
      TrunckingStatusId: getValue(payload.TrunckingStatusId),
      ContSerialNoId1: getValue(payload.ContSerialNoId1),
      ContSerialNoId2: getValue(payload.ContSerialNoId2),
      FullContCategoryId1: getValue(payload.FullContCategoryId1),
      FullContCategoryId2: getValue(payload.FullContCategoryId2),
      DefaultRoute: payload.ListAddingFee,
      ScreenSetting: this.props.originalSettings,
      OverTimePrice: numberOf(payload.OverTimePrice),
      OverTimeFee: numberOf(payload.OverTimeFee),
      ReturnTruckingFee: numberOf(payload.ReturnTruckingFee),
      GoodTypeId: this.getGoodTypeId(payload.Consignment),
      IsDeliveryWeightCalculating: payload.IsDeliveryWeightCalculating === 'true',
      ReceiveStatusId: getValue(payload.ReceiveStatusId),
      StandardOil: toFloat(payload.StandardOil) ?? 0,
      TruckingNote: payload.Note
    };
    const redundantFields = [
      'ListAddingFee',
      'Consignment',
      'Customer',
      'TractorTrailerTxt',
      'TransportCompany',
      'StartingPoint',
      'Destination',
      'ContSerialNo1',
      'ContSerialNo2',
      'TrunckingStatus'
    ];
    redundantFields.forEach((field) => {
      delete actionPayload[field];
    });
    // console.log(payload);
    this.props.updateTruckingFee(actionPayload).then(() => {
      this.onSearch(this.state.currentPage);
    });
  }

  onClickDetail = (item) => {
    let urlLink = `/management/driver-plan/detail/${item.Id}`;
    return <Link to={{ pathName: urlLink }}></Link>;
  };

  onClickEdit = (item) => {
    this.setState({
      editTitle: TITLE_EDIT_FORM,
      isEdit: true,
      editType: 'update',
      modalUD: {
        ...item,
        RentedTruckingFeeDate: item.RentedTruckingFeeDate ? item.RentedTruckingFeeDate.substring(0, 10) : null,
        ReturnTruckingFeeDate: item.ReturnTruckingFeeDate ? item.ReturnTruckingFeeDate.substring(0, 10) : null
      }
    });
  };

  onClickCloseEditModal = () => {
    this.setState({
      isEdit: false,
      formState: null
    });
    this.formState = null;
    this.formValues = null;
  };

  renderActions = (item) => {
    let urlLink = `/accounting/transportation-plan-cost-management/detail/${item.Id}`;
    return (
      <React.Fragment>
        <Link to={urlLink}>
          <Button className="button-action mr-1" onClick={() => this.onClickDetail(item)} color="primary">
            {' '}
            <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
          </Button>
        </Link>
        <Button className="button-action mr-1" onClick={() => this.onClickEdit(item)} color="warning">
          {' '}
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>
      </React.Fragment>
    );
  };

  renderHeaderTable = () => {
    return (
      <div>
        <Row className="align-items-center">
          <Col span="12">
            <InputGroup>
              <InputGroupAddon addonType="prepend">
                <Button type="button" color="primary" onClick={() => this.onSearch(this.state.currentPage)}>
                  <i className="fa fa-search" /> Tìm kiếm
                </Button>
              </InputGroupAddon>
              <Input
                type="text"
                id="input1-group2"
                name="input1-group2"
                placeholder="Nhập mã lô"
                onChange={(e) => this.onChangeSearchValue(e)}
                onKeyUp={this.onTextSearchKeyUp}
              />
              <CustomizePaginationNew
                onChange={(page) => this.onChangePage(page)}
                {...this.props.truckingFee?.pagination}
              />
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  };

  getDeliveryDate(item) {
    if (!item || !item.DeliveryDate) return null;
    return item.DeliveryDate.substring(0, 10);
  }

  getCustomerName(item) {
    if (!item || !item.Consignment || !item.Consignment.Customer) return null;
    return item.Consignment.Customer.CustomerName;
  }

  getGoodsCategory(item) {
    // console.log('getGoodsCategory START', item);
    if (
      !item ||
      !item.Consignment ||
      !item.Consignment.GoodCategory ||
      !item.Consignment.GoodCategory.GoodsCategoryName
    )
      return null;
    const result = item.Consignment.GoodCategory.GoodsCategoryName;
    // console.log('getGoodsCategory END', result);

    return result;
  }

  getContCategory(item) {
    if (!item || !item.ContSerialNo1 || !item.ContSerialNo1.ContCategory) return null;
    let result = item.ContSerialNo1.ContCategory.Abbr;
    if (item.ContSerialNo2 && item.ContSerialNo2.ContCategory) {
      result = `${result}, ${item.ContSerialNo2.ContCategory.Abbr}`;
    }
    return result;
  }

  getTruckingType(item) {
    if (!item || !item.Consignment || !item.Consignment.TruckingType) return null;
    return item.Consignment.TruckingType.TruckingType;
  }

  getAddress(item, field) {
    if (!item || !item[field]) return null;
    return item[field].Address;
  }

  getDistance(item) {
    const LoadDistance = item.LoadDistance === undefined ? 0 : item.LoadDistance;
    const NonLoadDistance = item.NonLoadDistance === undefined ? 0 : item.NonLoadDistance;
    const distance = LoadDistance + NonLoadDistance;
    return distance;
  }

  getTransportCompany(item) {
    if (!item || !item.TransportCompany) return null;
    return item?.TransportCompany?.CustomerName ?? '';
  }

  getTractorTrailer(item) {
    if (!item || !item.TractorTrailer) return null;
    return `${item.TractorTrailer.PrePlateNo} ${item.TractorTrailer.PlateNo}`;
  }

  getContSerialNo(item) {
    if (!item || !item.ContSerialNo1 || !item.ContSerialNo1.ContSerialNo) return null;
    let result = item.ContSerialNo1.ContSerialNo;
    if (item.ContSerialNo2 && item.ContSerialNo2.ContSerialNo) {
      result = `${result}, ${item.ContSerialNo2.ContSerialNo}`;
    }
    return result;
  }

  getLossWeight(item) {
    const DeliveryWeight = item.DeliveryWeight === undefined ? 0 : item.DeliveryWeight;
    const ReceiveWeight = item.ReceiveWeight === undefined ? 0 : item.ReceiveWeight;
    const LossWeight = DeliveryWeight - ReceiveWeight;
    return LossWeight;
  }

  renderDeliveryWeightCalculating(item) {
    return !!item.IsDeliveryWeightCalculating ? 'Nhận' : 'Giao';
  }

  getOverTimeFee(item) {
    const OverTime = item.OverTime === undefined ? 0 : item.OverTime;
    const OverTimePrice = item.OverTimePrice === undefined ? 0 : item.OverTimePrice;
    const OverTimeFee = OverTime * OverTimePrice;
    return fommatCurrency(OverTimeFee);
  }

  handleOnChangePage = (page) => {
    this.onSearch(page);
    // this.props.getTruckingFeePerPage(page, PAGE_SIZE);
  };

  renderStatus(item) {
    if (!item || !item.TrunckingStatus) return null;
    const statusLabel = item.TrunckingStatus.Abbr;
    return <WarningBadge label={statusLabel} />;
  }

  getIndex(i) {
    const { pageNo, pageSize } = this.props.truckingFee.pagination;
    return (pageNo - 1) * pageSize + i + 1;
  }

  getItemFomatCurrency = (value) => {
    let result = (value !== undefined && value !== null) || value === 0 ? formatNumberToReadableString(value) : '';
    return result;
  };

  sumUnitPrice = (item, tag) => {
    let result = 0;
    const arr = item.ListAddingFee ? item.ListAddingFee : [];
    arr.forEach((element) => {
      if (!element.IsCancel) {
        if (tag === 1) result = result + element.ContractTransportFeePrice;
        else result = result + element.RealTransportFeePrice;
      }
    });
    return result;
  };

  renderTableContent() {
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.TRANSPORTATION_PLAN_COST_MANAGEMENT.key}TableData`}
          loading={this.state.isLoading}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.props.truckingFee?.data?.map((item, i) => {
            return {
              ...item,
              ConsignmentCode:
                item.Consignment && item.Consignment.ConsignmentCode ? item.Consignment.ConsignmentCode : null,
              DeliveryDate: this.getDeliveryDate(item),
              CustomerName: this.getCustomerName(item),
              GoodsCategory: this.getGoodsCategory(item),
              ContCategory: this.getContCategory(item),
              TruckingType: this.getTruckingType(item),
              StartingPoint: this.getAddress(item, 'StartingPoint'),
              Destination: this.getAddress(item, 'Destination'),
              Distance: this.getDistance(item),
              TransportCompany: this.getTransportCompany(item),
              TractorTrailer: this.getTractorTrailer(item),
              ContSerialNo: this.getContSerialNo(item),
              LossWeight: this.getLossWeight(item),
              IsDeliveryWeightCalculating: this.renderDeliveryWeightCalculating(item),
              Status: this.renderStatus(item),
              index: this.getIndex(i),
              LicencePlate:
                item.TractorTrailer && item.TractorTrailer.PlateNo && item.TractorTrailer.PrePlateNo
                  ? `${item.TractorTrailer.PrePlateNo}-${item.TractorTrailer.PlateNo}`
                  : null,
              actions: this.renderActions(item),
              ReceiveTruckingFeeDate: item.RentedTruckingFeeDate ? item.RentedTruckingFeeDate.substring(0, 10) : null,
              ReturnTruckingFeeDate: item.ReturnTruckingFeeDate ? item.ReturnTruckingFeeDate.substring(0, 10) : null,
              RealBulkUnitPrice: this.getItemFomatCurrency(item.RealBulkUnitPrice),
              ContractBulkUnitPrice: this.getItemFomatCurrency(item.ContractBulkUnitPrice),
              TruckingFee: this.getItemFomatCurrency(item.TruckingFee),
              TruckingFeeContract: this.getItemFomatCurrency(item.TruckingFeeContract),
              RentedBulkUnitPrice: this.getItemFomatCurrency(item.RentedBulkUnitPrice),
              RentedTruckingFee: this.getItemFomatCurrency(item.RentedTruckingFee),
              OverTimePrice: this.getItemFomatCurrency(item.OverTimePrice),
              OverTimeFee: this.getOverTimeFee(item),
              TicketFee: this.getItemFomatCurrency(item.TicketFee),
              MealAllowance: this.getItemFomatCurrency(item.MealAllowance),
              LawFee: this.getItemFomatCurrency(item.LawFee),
              TyreFee: this.getItemFomatCurrency(item.TyreFee),
              OtherFee: this.getItemFomatCurrency(item.OtherFee),
              TravelAllowance: this.getItemFomatCurrency(item.TravelAllowance),
              ContractTransportFeePrice: this.getItemFomatCurrency(this.sumUnitPrice(item, 1)),
              RealTransportFeePrice: this.getItemFomatCurrency(this.sumUnitPrice(item, 0)),
              ReceiveTruckingFee: item.ReceiveStatus ? item.ReceiveStatus.StatusName : '',
              ReturnTruckingFee: this.getItemFomatCurrency(item.ReturnTruckingFee),
              IncurredFee: this.getItemFomatCurrency(item.IncurredFee),
              BillBookingNo: item.Consignment.ConsignmentCode,
              ShippingLine: item.Consignment.ShippingLine?.ShippingLine
            };
          })}
          pageSize={this.props.truckingFee.pagination.pageSize}
          // column={TABLE_COLUMNS}
          column={this.props.displayColumns}
          className="max-content-carmanage"
          pagination={{
            // customizable: this.props.loading || this.props.truckingFee.pagination.totalPage <= 1,
            customizable: true,
            onChange: this.handleOnChangePage,
            total: this.props.truckingFee.pagination.totalRecord,
            current: this.props.truckingFee.pagination.pageNo
          }}
          allowSelection
        ></CustomizeTable>
      </React.Fragment>
    );
  }

  renderEditModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEdit}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditDriverPlan
                    defaultValue={this.state.modalUD}
                    formState={this.state.formState}
                    onSubmitEdit={(payload) => this.onSubmitEdit(payload)}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    editType={this.state.editType}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderCarHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i> Quản lý cước vận chuyển
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button color="secondary" className="btn" onClick={() => this.exportExel()}>
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Excel
              </Button>

              <Button color="secondary" className="btn" onClick={this.onClickSetup}>
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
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
              <CardHeader>{this.renderCarHeader()}</CardHeader>
              <CardBody>
                {/* setup */}
                {this.renderSetupDialog()}

                {/* render edit modal */}
                {this.renderEditModal()}

                {/* render detail modal */}
                {/* {this.renderDetailModal()} */}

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
  truckingFee: state.truckingFeeStore.truckingFee,
  displayColumns: state.setupDialogStore.displayColumns,
  originalSettings: state.fieldSettingStore.originalSettings,
  dataItems: state.settingInfoStore.dataItems,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos.map((column) => {
    const styledColumn = column;
    if (column.index === 'Status') {
      styledColumn.bodyClassName = 'text-center';
    }
    return styledColumn;
  })
});

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    getSetupDialogColumns: fetchSetupDialogColumns,
    getTruckingFeePerPage: actionGetTruckingFeePerPage,
    searchTruckingFee: actionSearchTruckingFee,
    updateTruckingFee: actionUpdateTruckingFee,
    getSettingInfoByGroupId: getSettingInfoByGroupId
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(TransportationPlanCostManagement);
