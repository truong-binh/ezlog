import React from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction';
// import Emitter from '../../../services/emitter';
import { actionGetTruckingFeeByID, actionUpdateAddingTruckingFee } from 'actions/truckingfee';
import { displayCurrency, isTrue } from 'commons/utils';
// import CustomAlert from '../../../views/CustomAlert';
// import { convertToNumber, formatCurrency } from '../../../commons/formatedNumber';
// import EditLocation from './editlocation';
import { PAGE_SIZE, TIME_SHOW_ALERT_MESS } from 'const/common';
import SetupDialog from 'views/SetupDialog/index.js';
import WarningBadge from 'views/WarningBadge';

import EditDetail from './editDetail';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));

// const EDIT_LOCATION = 'Chỉnh sửa điểm đến';
// const ADD_LOCATION = 'Thêm điểm đến';
const SCREEN_NAME = 'DetailTransportationPlanCostManagement';

class DetailTransportationPlanCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      id: null,
      modalUD: {},
      isEditShow: false,
      editTitle: 'Sửa chi tiết cước VC',
      editIndex: 0,
      addingList: [],
      truckingFeeID: {},
      isShowModalSetup: false
    };
  }

  isNull(value) {
    if (value === null || value === undefined) {
      return true;
    }
    return false;
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === 'object';
  }

  toFloat(number) {
    const result = Number(parseFloat(number).toFixed(2));
    return !isNaN(result) ? result : null;
  }

  componentDidMount() {
    // if form that is update then set data for form
    this.props.getSetupDialogColumns(SCREEN_NAME);
    const { id } = this.props.match.params;
    this.setState({
      id: parseInt(id)
    });
    this.props.getTruckingFeeByID(id);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {}

  renderTableContent() {
    const truckingFee =
      this.props.truckingFeeStore && this.props.truckingFeeStore.truckingFeeByID
        ? this.props.truckingFeeStore.truckingFeeByID
        : null;
    const addingList =
      truckingFee && truckingFee.ListAddingFee
        ? truckingFee.ListAddingFee.map((item, i) => {
            return {
              ...item,
              DeliveryWeight: !this.isNull(truckingFee.DeliveryWeight) && item.IsLoad ? truckingFee.DeliveryWeight : 0,
              ReceiveWeight: !this.isNull(truckingFee.ReceiveWeight) && item.IsLoad ? truckingFee.ReceiveWeight : 0,
              IsDeliveryWeightCalculating: truckingFee.IsDeliveryWeightCalculating ?? false,
              Consignment: truckingFee.Consignment ?? null,
              ContCategoryId1:
                truckingFee.ContSerialNo1 && truckingFee.ContSerialNo1.ContCategoryId
                  ? truckingFee.ContSerialNo1.ContCategoryId
                  : null,
              ContCategoryId2:
                truckingFee.ContSerialNo2 && truckingFee.ContSerialNo2.ContCategoryId
                  ? truckingFee.ContSerialNo1.ContCategoryId
                  : null,
              ContUnitId1:
                truckingFee.ContSerialNo1 &&
                truckingFee.ContSerialNo1.ContCategory &&
                truckingFee.ContSerialNo1.ContCategory.UnitId
                  ? truckingFee.ContSerialNo1.ContCategory.UnitId
                  : null,
              ContUnitId2:
                truckingFee.ContSerialNo2 &&
                truckingFee.ContSerialNo2.ContCategory &&
                truckingFee.ContSerialNo1.ContCategory.UnitId
                  ? truckingFee.ContSerialNo1.ContCategory.UnitId
                  : null
            };
          })
        : [];
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        dataSource={addingList.map((item, i, a) => {
          return {
            ...item,
            index: i + 1,
            DeliveryWeight: isTrue(item.IsLoad) ? truckingFee.DeliveryWeight : 0,
            ReceiveWeight: isTrue(item.IsLoad) ? truckingFee.ReceiveWeight : 0,
            StartingPoint: item.StartingPoint && item.StartingPoint.Address ? item.StartingPoint.Address : null,
            Destination: item.Destination && item.Destination.Address ? item.Destination.Address : null,
            Distance: item.Distance
              ? item.Distance
              : !this.isNull(item.LoadDistance) && !this.isNull(item.NonLoadDistance)
              ? this.toFloat(item.LoadDistance) + this.toFloat(item.NonLoadDistance)
              : null,
            OverTimeFee:
              !this.isNull(item.OverTime) && !this.isNull(item.OverTimePrice)
                ? this.toFloat(this.toFloat(item.OverTime) * this.toFloat(item.OverTimePrice))
                : null,
            RealTransportFeePrice: displayCurrency(item.RealTransportFeePrice),
            ContractTransportFeePrice: displayCurrency(item.ContractTransportFeePrice),
            TruckingFee: displayCurrency(item.TruckingFee),
            TruckingFeeContract: displayCurrency(item.TruckingFeeContract),
            RentedBulkUnitPrice: displayCurrency(item.RentedBulkUnitPrice),
            RentedTruckingFee: displayCurrency(item.RentedTruckingFee),
            TravelAllowanceFee: displayCurrency(item.TravelAllowanceFee),
            TicketFee: displayCurrency(item.TicketFee),
            MealAllowance: displayCurrency(item.MealAllowance),
            LawFee: displayCurrency(item.LawFee),
            TyreFee: displayCurrency(item.TyreFee),
            OtherFee: displayCurrency(item.OtherFee),
            TravelAllowance: displayCurrency(item.TravelAllowance),
            Status: !this.isNull(item.IsLoad) ? <WarningBadge label={item.IsLoad ? 'Có hàng' : 'Không hàng'} /> : null,
            actions: this.renderActions(item, i, a.length)
          };
        })}
        pageSize={PAGE_SIZE}
        column={this.props.displayColumns}
        className="max-content-carmanage"
        pagination={{
          customizable: true
        }}
        formatRow={[
          {
            condition: (item, index) => {
              return item.IsCancel;
            },
            style: {
              backgroundColor: '#ff8080'
            }
          }
        ]}
        allowSelection
      />
    );
  }

  renderActions = (item, i, totalRecord) => {
    return (
      <React.Fragment>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item, i)}
          color="warning"
          disabled={totalRecord > 2 && i === 1}
        >
          {' '}
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>
      </React.Fragment>
    );
  };

  onClickEdit(item, index) {
    this.setState({
      modalUD: item,
      isEditShow: true,
      editIndex: index
    });
  }

  onClickCloseEditModal() {
    this.setState({
      isEditShow: false
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup
    });
  };

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false
    });
  }

  formatNumber(val) {
    if (val || val == 0) {
      val = val.toString();
      val = val.replaceAll(/,/g, '');
      val = this.toFloat(val);
      return val;
    }
    return null;
  }

  handleSubmit(payload) {
    // handle submit
    let submitData = { ...payload };
    submitData.ContractBulkUnitPrice =
      submitData.ContractTransportFeePrice || submitData.ContractTransportFeePrice === 0
        ? this.formatNumber(submitData.ContractTransportFeePrice)
        : null;
    submitData.ContractTransportFeePrice =
      submitData.ContractTransportFeePrice || submitData.ContractTransportFeePrice === 0
        ? this.formatNumber(submitData.ContractTransportFeePrice)
        : null;
    submitData.LawFee = submitData.LawFee || submitData.LawFee === 0 ? this.formatNumber(submitData.LawFee) : null;
    submitData.MealAllowance =
      submitData.MealAllowance || submitData.MealAllowance === 0 ? this.formatNumber(submitData.MealAllowance) : null;
    submitData.OtherFee =
      submitData.OtherFee || submitData.OtherFee === 0 ? this.formatNumber(submitData.OtherFee) : null;
    submitData.RealTransportFeePrice =
      submitData.RealTransportFeePrice || submitData.RealTransportFeePrice === 0
        ? this.formatNumber(submitData.RealTransportFeePrice)
        : null;
    submitData.TicketFee =
      submitData.TicketFee || submitData.TicketFee === 0 ? this.formatNumber(submitData.TicketFee) : null;
    submitData.TruckingFee =
      submitData.TruckingFee || submitData.TruckingFee === 0 ? this.formatNumber(submitData.TruckingFee) : null;
    submitData.TruckingFeeContract =
      submitData.TruckingFeeContract || submitData.TruckingFeeContract === 0
        ? this.formatNumber(submitData.TruckingFeeContract)
        : null;
    submitData.RentedBulkUnitPrice =
      submitData.RentedBulkUnitPrice || submitData.RentedBulkUnitPrice === 0
        ? this.formatNumber(submitData.RentedBulkUnitPrice)
        : null;
    submitData.RentedTruckingFee =
      submitData.RentedTruckingFee || submitData.RentedTruckingFee === 0
        ? this.formatNumber(submitData.RentedTruckingFee)
        : null;
    submitData.TyreFee = submitData.TyreFee || submitData.TyreFee === 0 ? this.formatNumber(submitData.TyreFee) : null;
    submitData.truckingFeeID = this.state.id;
    submitData.GoodTypeId =
      submitData.Consignment && submitData.Consignment.GoodTypeId ? submitData.Consignment.GoodTypeId : null;
    submitData.CustomerId =
      submitData.Consignment && submitData.Consignment.CustomerId ? submitData.Consignment.CustomerId : null;
    submitData.GoodsCategoryId =
      submitData.Consignment && submitData.Consignment.GoodCategory ? submitData.Consignment.GoodCategory.Id : null;

    let listTransportFeeContCategory = [];
    const transportFeeContCategory1 = submitData && submitData.ContCategoryId1 ? submitData.ContCategoryId1 : null;
    const transportFeeContCategory2 = submitData && submitData.ContCategoryId2 ? submitData.ContCategoryId2 : null;
    if (transportFeeContCategory1) {
      listTransportFeeContCategory.push({
        ContCategoryId: transportFeeContCategory1
      });
    }
    if (transportFeeContCategory2) {
      listTransportFeeContCategory.push({
        ContCategoryId: transportFeeContCategory2
      });
    }
    submitData.ListTransportFeeContCategory = listTransportFeeContCategory;

    let listTravelFeeContUnit = [];
    const unitId1 = submitData && submitData.ContUnitId1 ? submitData.ContUnitId1 : null;
    const unitId2 = submitData && submitData.ContUnitId2 ? submitData.ContUnitId2 : null;
    if (unitId1) {
      listTravelFeeContUnit.push({
        ContUnitId: unitId1
      });
    }
    if (unitId2) {
      listTravelFeeContUnit.push({
        ContUnitId: unitId2
      });
    }
    submitData.ListTravelFeeContUnit = listTravelFeeContUnit;
    submitData.TruckingTypeId =
      submitData.Consignment && submitData.Consignment.TruckingTypeId ? submitData.Consignment.TruckingTypeId : null;
    this.props
      .updateAddingTruckingFee(submitData)
      .then((res) => {
        toast.info('Cập nhật thành công', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.setState({
          modalUD: {},
          isEditShow: false
        });
        this.props.getTruckingFeeByID(this.state.id);
      })
      .catch((err) => {
        toast.error('Cập nhật thất bại', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName={SCREEN_NAME}
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i>
            <span> Chi tiết cước vận chuyển - [ {this.props.truckingFeeStore.truckingFeeByID.DriverPlanCode} ]</span>
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button color="secondary" className="btn" onClick={this.onClickSetup}>
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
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
                isOpen={this.state.isEditShow}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditDetail
                    defaultValue={this.state.modalUD}
                    truckingFee={this.props.truckingFeeStore.truckingFeeByID}
                    editIndex={this.state.editIndex}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    onSubmitEdit={(payload) => this.handleSubmit(payload)}
                  ></EditDetail>
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col xl={12}>
            <Card>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {/* render edit modal */}
                {this.renderEditModal()}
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
  displayColumns: state.setupDialogStore.displayColumns.map((column) => {
    const styledColumn = column;
    if (column.SysSettingGrids && column.SysSettingGrids.length > 0) {
      column.SysSettingGrids.map((child) => {
        const styledColumn2 = child;
        if (child.index === 'Status') {
          styledColumn2.bodyClassName = 'text-center';
        }
        return styledColumn2;
      });
    }
    return styledColumn;
  }),
  truckingFeeStore: state.truckingFeeStore
});

const mapDispatchToProps = (dispatch) => {
  return {
    getSetupDialogColumns: (screenName) => dispatch(fetchSetupDialogColumns(screenName)),
    getTruckingFeeByID: (id) => dispatch(actionGetTruckingFeeByID(id)),
    updateAddingTruckingFee: (payload) => dispatch(actionUpdateAddingTruckingFee(payload))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(DetailTransportationPlanCostManagement);
