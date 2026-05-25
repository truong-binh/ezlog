import React from 'react';
import { connect } from 'react-redux';
import {
  // Input,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Modal,
  ModalBody,
  ModalHeader,
  Row
  // Label
} from 'reactstrap';
import { actionCreateAddDriverPlan, actionDeleteAddDriverPlan, actionUpdateAddDriverPlan } from 'actions/adddriverplan';
import { actionGetDriverPlanByID } from 'actions/driverplan';
import { convertToNumber, formatCurrency } from 'commons/formatedNumber';
import { formmatDateToDDMMYYYYY } from 'commons/utils';
import { SHOW_ALERT, TIME_SHOW_ALERT_MESS } from 'const/common';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import { calculatorOilByAddLocationForm } from 'Pages/DriverPlan/utils';
import Emitter from 'services/emitter';
import CustomAlert from 'views/CustomAlert';

import EditLocation from './editlocation';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));
// const DeletePopConfirm = React.lazy(() =>
//   import("../../../views/DeletePopConfirm/DeletePopConfirm")
// );

// columns of table
const TABLES_COLUMN = [
  {
    label: 'STT',
    index: 'index'
  },
  {
    label: 'Tuyến đường',
    index: 'route',
    SysSettingGrids: [
      {
        headerStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        bodyStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        label: 'Điểm đi',
        index: 'StartingPoint'
      },
      {
        headerStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        bodyStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        label: 'Điểm đến',
        index: 'Destination'
      },
      {
        headerStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        bodyStyle: {
          minWidth: 80,
          maxWidth: 80,
          textAlign: 'right'
        },
        label: 'Khoảng cách (Km)',
        index: 'Distance'
      },
      {
        headerStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        bodyStyle: {
          minWidth: 80,
          maxWidth: 80
        },
        label: 'Hàng hóa',
        index: 'IsLoad'
      }
    ]
  },
  {
    label: 'Định mức dầu',
    index: 'StandardOils',
    SysSettingGrids: [
      {
        headerStyle: {
          minWidth: 120,
          maxWidth: 120
        },
        bodyStyle: {
          minWidth: 120,
          maxWidth: 120,
          textAlign: 'right'
        },
        label: 'Định mức dầu (lít/km)',
        index: 'StandardOil'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Định mức dầu đổ (lít)',
        index: 'Oil'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Tiền dầu (VNĐ)',
        index: 'OilMoney'
      }
    ]
  },
  {
    label: 'Chi phí đi đường',
    index: 'MovingExpenses',
    SysSettingGrids: [
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Giá cước vận chuyện (VNĐ)',
        index: 'TruckingFee'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Tiền đường (VNĐ)',
        index: 'TravelAllowance'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Tiền vé (VNĐ)',
        index: 'TicketFee'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Tiền ăn (VNĐ)',
        index: 'MealAllowance'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Tiền làm luật (VNĐ)',
        index: 'LawFee'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Tiền làm lốp (VNĐ)',
        index: 'TyreFee'
      },
      {
        headerStyle: {
          minWidth: 100,
          maxWidth: 100
        },
        bodyStyle: {
          minWidth: 100,
          maxWidth: 100,
          textAlign: 'right'
        },
        label: 'Chi phí khác (VNĐ)',
        index: 'OtherFee'
      }
    ]
  },
  {
    headerStyle: {
      minWidth: 100,
      maxWidth: 100
    },
    bodyStyle: {
      minWidth: 100,
      maxWidth: 100
    },
    label: 'Tình trạng chuyển',
    index: 'IsCancel'
  },
  // {
  //   headerStyle: {
  //     minWidth: 100,
  //     maxWidth: 100,
  //   },
  //   bodyStyle: {
  //     minWidth: 100,
  //     maxWidth: 100,
  //     textAlign: "right",
  //   },
  //   label: "Lưu ca (VNĐ)",
  //   index: "OverTime"
  // },
  {
    headerStyle: {
      minWidth: 100,
      maxWidth: 100
    },
    bodyStyle: {
      minWidth: 100,
      maxWidth: 100
    },
    label: 'Ghi chú',
    index: 'Note'
  },
  {
    headerStyle: {
      minWidth: 120,
      maxWidth: 120
    },
    bodyStyle: {
      minWidth: 120,
      maxWidth: 120
    },
    label: 'Chức năng',
    index: 'actions'
  }
];

const EDIT_LOCATION = 'Chỉnh sửa chi phí điều xe';
// const ADD_LOCATION = "Thêm điểm đến";

class DetailDriverPlan extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      id: null,
      modalUD: {},
      editType: 'update',
      isEditShow: false,
      editTitle: '',

      addingList: [],
      driverPlan: {},

      isDisabledByStatusCont: false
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

  componentDidMount() {
    // if form that is update then set data for form
    this.setState({
      formData: this.props.initData
    });

    const { id } = this.props.match.params;
    this.setState({
      id: parseInt(id)
    });
    this.props.getDriverPlanByID(id);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        isEditShow: payload.typeMessage === 'success' ? false : true
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    // console.log("next============", nextProps);
    let isEmpty = nextProps.driverPlanState.inputDetail !== undefined ? false : true;

    let newIsLoading = nextProps.driverPlanState !== undefined ? nextProps.driverPlanState.isLoading : false;

    let driverPlan = isEmpty ? {} : nextProps.driverPlanState.inputDetail.data;
    // console.log("================= driver plan: ", driverPlan);

    let addingList = [];
    addingList = driverPlan.Routes === null || driverPlan.Routes === undefined ? [] : driverPlan.Routes;
    addingList = addingList.map((item, i) => {
      return {
        ...item,
        DeliveryDate: driverPlan.DeliveryDate
      };
    });
    // console.log(addingList);
    // update state
    this.setState({
      isLoading: newIsLoading,
      driverPlan: driverPlan,
      addingList: addingList,

      isDisabledByStatusCont:
        !this.isNull(driverPlan.Consignment) &&
        (driverPlan.Consignment.ConsignmentStatusId === 7 || driverPlan.Consignment.ConsignmentStatusId === 8)
          ? true
          : false
    });
  }

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isEditShow: true,
      editType: 'update',
      editTitle: EDIT_LOCATION
    });
  }

  onClickDelete(id) {
    this.props.deleteAddDriverPlan(id, this.state.id);
  }

  onClickCloseEditModal() {
    this.setState({
      isEditShow: false
    });
  }

  onSubmitEdit(payload) {
    payload.ConsignmentId = this.state.driverPlan.Consignment.Id;
    payload.TruckingPlanId = this.state.id;

    payload.RouteId = this.isObject(payload.RouteId)
      ? payload.RouteId.Id
      : this.isNull(payload.Route)
      ? payload.RouteId
      : payload.Route.Id;

    payload.OilPrice = this.isNull(payload.OilPrice) ? null : convertToNumber(payload.OilPrice);

    payload.StandardOil = this.isNull(payload.StandardOil) ? null : parseInt(payload.StandardOil);

    payload.Distance = this.isNull(payload.Distance) ? null : parseInt(payload.Distance);
    payload.LoadStandardOil = this.isNull(payload.LoadStandardOil) ? null : parseFloat(payload.LoadStandardOil);
    payload.NonLoadStandardOil = this.isNull(payload.NonLoadStandardOil)
      ? null
      : parseFloat(payload.NonLoadStandardOil);

    payload.TruckingFee = this.isNull(payload.TruckingFee) ? null : convertToNumber(payload.TruckingFee);

    payload.RentedTruckingFee = this.isNull(payload.RentedTruckingFee)
      ? null
      : convertToNumber(payload.RentedTruckingFee);

    payload.TravelAllowance = this.isNull(payload.TravelAllowance) ? null : convertToNumber(payload.TravelAllowance);

    payload.TicketFee = this.isNull(payload.TicketFee) ? null : convertToNumber(payload.TicketFee);

    payload.MealAllowance = this.isNull(payload.MealAllowance) ? null : convertToNumber(payload.MealAllowance);

    payload.LawFee = this.isNull(payload.LawFee) ? null : convertToNumber(payload.LawFee);

    payload.TyreFee = this.isNull(payload.TyreFee) ? null : convertToNumber(payload.TyreFee);

    payload.OtherFee = this.isNull(payload.OtherFee) ? null : convertToNumber(payload.OtherFee);
    payload.OverTime = this.isNull(payload.OverTime) ? null : convertToNumber(payload.OverTime);

    // total oil prices
    let oilPayload = {
      distance: payload.Distance,
      loadStandardOil: payload.LoadStandardOil,
      nonLoadStandardOil: payload.NonLoadStandardOil,
      oilPrice: payload.OilPrice,
      isLoad: payload.IsLoad
    };
    let oilMoney = calculatorOilByAddLocationForm(oilPayload);

    payload.OilMoney = oilMoney;

    if (this.state.editType === 'create') {
      this.props.createAddDriverPlan(payload);
    } else {
      this.props.updateAddDriverPlan(payload);
    }
  }

  convertIsLoad(isLoad) {
    if (isLoad == null) return null;
    if (isLoad || isLoad == 1) return 'Có';
    return 'Không';
  }

  calStandardOil(isLoad, loadStandard, nonLoadStandard) {
    if (isLoad == null || isLoad == undefined) return null;
    if (isLoad == 1 || isLoad == true) return loadStandard;
    return nonLoadStandard;
  }

  calTotalCostOil() {
    let sum = 0;
    this.state.addingList.forEach((item, index, array) => {
      const oil = this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil)
        ? this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil) * item.Distance
        : null;
      if (oil) {
        if (index == 1 && array.length != 2) {
          // do nothing
        } else {
          sum = sum + oil;
        }
      }
    });
    return sum.toFixed(1);
  }
  calInitialCostOil() {
    let sum = 0;
    this.state.addingList.forEach((item, index, array) => {
      const oil = this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil)
        ? this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil) * item.Distance
        : null;
      if (oil) {
        if (index == 0 || index == 1) {
          sum = sum + oil;
        }
      }
    });
    return sum.toFixed(1);
  }
  calIncurredCostOil() {
    return (this.calTotalCostOil() - this.calInitialCostOil()).toFixed(1);
  }
  calStatus(isCancel, index) {
    if (isCancel) return 'Hủy';
    if (index > 1) return 'Phát sinh';
    return 'Có';
  }

  renderTableContent() {
    const tdStyle = {
      verticalAlign: 'middle',
      paddingTop: '3px',
      paddingBottom: '3px',
      borderBottom: '1px solid rgb(200, 206, 211)',
      textAlign: 'right'
    };
    const tdLabelStyle = {
      verticalAlign: 'middle',
      paddingTop: '3px',
      paddingBottom: '3px',
      borderBottom: '1px solid rgb(200, 206, 211)',
      textAlign: 'center'
    };
    return (
      <CustomizeTable
        id="DriverPlanDetailTable"
        hover
        bordered
        striped
        responsive
        ref={this.table}
        dataSource={this.state.addingList.map((item, i) => {
          return {
            ...item,
            index: i + 1,
            deliveryDateTxt: formmatDateToDDMMYYYYY(item.DeliveryDate),
            routeTxt: this.isNull(item.Route) ? '' : item.Route.RouteName,
            actions: item.IsCancel ? null : this.renderActions(item),
            OilMoney: formatCurrency(item.OilMoney),
            TruckingFee: formatCurrency(item.TruckingFee),
            TravelAllowance: formatCurrency(item.TravelAllowance),
            TicketFee: formatCurrency(item.TicketFee),
            MealAllowance: formatCurrency(item.MealAllowance),
            LawFee: formatCurrency(item.LawFee),
            TyreFee: formatCurrency(item.TyreFee),
            OtherFee: formatCurrency(item.OtherFee),
            OverTime: formatCurrency(item.OverTime),
            IsLoad: this.convertIsLoad(item.IsLoad),
            IsCancel: this.calStatus(item.IsCancel, i),
            StandardOil: this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil),
            Oil:
              this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil) && item.Distance
                ? (
                    this.calStandardOil(item.IsLoad, item.LoadStandardOil, item.NonLoadStandardOil) * item.Distance
                  ).toFixed(1)
                : item.StandardOil ?? null,
            StartingPoint: item.StartingPoint && item.StartingPoint.Address ? item.StartingPoint.Address : null,
            Destination: item.Destination && item.Destination.Address ? item.Destination.Address : null
          };
        })}
        // pageSize={4}
        column={TABLES_COLUMN}
        className="max-content-carmanage"
        formatRow={[
          {
            condition: (item, index) => {
              return item.IsCancel === 'Hủy';
            },
            style: {
              backgroundColor: '#ff8080'
            }
          }
        ]}
        pagination={{
          customizable: true
        }}
      >
        {/* Additional row for table include: total cost, Initial Cost, Incurred Cost */}
        <tr>
          <td colSpan="3" style={tdLabelStyle}>
            Chi phí ban đầu
          </td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}>
            {this.calInitialCostOil()}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('OilMoney'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('TruckingFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('TravelAllowance'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('TicketFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('MealAllowance'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('LawFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('TyreFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calInitialCost('OtherFee'))}
          </td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
        </tr>
        <tr>
          <td colSpan="3" style={tdLabelStyle}>
            Chi phí phát sinh
          </td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}>
            {this.calIncurredCostOil()}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('OilMoney'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('TruckingFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('TravelAllowance'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('TicketFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('MealAllowance'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('LawFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('TyreFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calIncurredCost('OtherFee'))}
          </td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
        </tr>
        <tr>
          <td colSpan="3" style={tdLabelStyle}>
            Tổng
          </td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}>
            {this.calTotalCostOil()}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('OilMoney'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('TruckingFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('TravelAllowance'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('TicketFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('MealAllowance'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('LawFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('TyreFee'))}
          </td>
          <td colSpan="1" style={tdStyle}>
            {formatCurrency(this.calTotalCost('OtherFee'))}
          </td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
          <td colSpan="1" style={tdStyle}></td>
        </tr>
      </CustomizeTable>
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
                  <EditLocation
                    driverPlan={this.state.driverPlan}
                    defaultValue={this.state.modalUD}
                    editType={this.state.editType}
                    onCloseModal={() => this.onClickCloseEditModal()}
                    onHandleSubmit={(payload) => this.onSubmitEdit(payload)}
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
      </React.Fragment>
    );
  };

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? <CustomAlert type={this.state.typeMessage} message={this.state.message} /> : null}
      </React.Fragment>
    );
  }

  // calculate total cost from driver plan detail data by col(= key)
  calTotalCost(key) {
    let sum = 0;
    if (this.state.addingList.length > 2) {
      this.state.addingList.forEach((item, index) => {
        if (index != 1 && item[key]) {
          sum = sum + item[key];
        }
      });
    } else {
      this.state.addingList.forEach((item, index) => {
        sum = sum + item[key];
      });
    }

    return sum.toFixed(1);
  }

  // calculate Initial cost (chi phi ban dau) from driver plan detail data by col(= key)
  calInitialCost(key) {
    let sum = 0;
    this.state.addingList.forEach((item, index) => {
      if ((index == 1 || index == 0) && item[key]) {
        sum = sum + item[key];
      }
    });
    return sum;
  }

  // calculate Incurred Cost (chi phi phat sinh) from driver plan detail data by col(= key)
  calIncurredCost(key) {
    return (this.calTotalCost(key) - this.calInitialCost(key)).toFixed(1);
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <HearderCardTitleAndZoom title="Chi tiết kế hoạch điều xe" />
              </CardHeader>
              <CardBody>
                {/* render edit modal */}
                {this.renderEditTransportationPlanModal()}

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
  driverPlanState: state.driverPlanStore,
  addDriverPlanState: state.addDriverPlanStore,
  alertState: state.alertStore
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDriverPlanByID: (id) => dispatch(actionGetDriverPlanByID(id)),
    deleteAddDriverPlan: (id, driverPlanID) => dispatch(actionDeleteAddDriverPlan(id, driverPlanID)),
    createAddDriverPlan: (payload) => dispatch(actionCreateAddDriverPlan(payload)),
    updateAddDriverPlan: (payload) => dispatch(actionUpdateAddDriverPlan(payload))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(DetailDriverPlan);
