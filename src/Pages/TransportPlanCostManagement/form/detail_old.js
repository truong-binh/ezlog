import React from 'react';
import { connect } from 'react-redux';
import { Button, Card, CardBody, CardHeader, Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import { actionGetTruckingFeeByID, actionUpdateAddingTruckingFee } from 'actions/truckingfee';
import { convertToNumber, formatCurrency } from 'commons/formatedNumber';
import { PAGE_SIZE, SHOW_ALERT, TIME_SHOW_ALERT_MESS } from 'const/common';
import Emitter from 'services/emitter';
import CustomAlert from 'views/CustomAlert';

import EditLocation from './editlocation';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));

// columns of table
const TABLES_COLUMN = [
  {
    label: 'STT',
    index: 'index'
  },
  {
    label: 'Điểm đi',
    index: 'startPoint'
  },
  {
    label: 'Điểm đến',
    index: 'endPoint'
  },
  {
    label: 'Giá cước vận chuyển thực thu',
    index: 'truckingFeeTxt'
  },
  {
    label: 'Giá cước vận chuyển hợp đồng',
    index: 'truckingFeeContractTxt'
  },
  {
    label: 'Đơn giá cước vận chuyển thực thu',
    index: 'RealBulkUnitPrice'
  },
  {
    label: 'Đơn giá cước vận chuyển hợp đồng',
    index: 'ContractBulkUnitPrice'
  },
  {
    label: 'Cước thuê ngoài',
    index: 'rentedTruckingFeeTxt'
  },
  {
    label: 'Chức năng',
    index: 'actions'
  }
];

const EDIT_LOCATION = 'Chỉnh sửa điểm đến';
const ADD_LOCATION = 'Thêm điểm đến';

class DetailTransportationPlanCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      id: null,
      modalUD: {},
      editType: 'update',
      isEditShow: false,
      editTitle: '',

      addingList: [],
      truckingFeeID: {}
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
    this.props.getTruckingFeeByID(id);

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
    let isEmpty = nextProps.truckingFeeState.truckingFeeByID !== undefined ? false : true;

    let newIsLoading = nextProps.truckingFeeState !== undefined ? nextProps.truckingFeeState.isLoading : false;

    let truckingFeeID = isEmpty ? {} : nextProps.truckingFeeState.truckingFeeByID;

    let addingList = [];
    addingList =
      truckingFeeID.ListAddingFee === null || truckingFeeID.ListAddingFee === undefined
        ? []
        : truckingFeeID.ListAddingFee;

    addingList = addingList.map((e) => {
      e.truckingFeeTxt = formatCurrency(e.TruckingFee);
      e.truckingFeeContractTxt = formatCurrency(e.TruckingFeeContract);
      e.rentedTruckingFeeTxt = formatCurrency(e.RentedTruckingFee);
      e.DeliveryWeight = truckingFeeID && truckingFeeID.DeliveryWeight ? truckingFeeID.DeliveryWeight : 0;
      e.ReceiveWeight = truckingFeeID && truckingFeeID.ReceiveWeight ? truckingFeeID.ReceiveWeight : 0;
      e.IsDeliveryWeightCalculating =
        truckingFeeID && truckingFeeID.IsDeliveryWeightCalculating ? truckingFeeID.IsDeliveryWeightCalculating : 0;
      e.RealBulkUnitPrice = formatCurrency(e.RealBulkUnitPrice);
      e.ContractBulkUnitPrice = formatCurrency(e.ContractBulkUnitPrice);
      return e;
    });

    // // update state
    this.setState({
      isLoading: newIsLoading,
      truckingFeeID: truckingFeeID,
      addingList: addingList
    });
  }

  onClickAdd() {
    this.setState({
      modalUD: {},
      isEditShow: true,
      editType: 'create',
      editTitle: ADD_LOCATION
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

  onClickCloseEditModal() {
    this.setState({
      isEditShow: false
    });
  }

  onSubmitEdit(payload) {
    payload.truckingFeeID = this.state.truckingFeeID.Id;
    payload.TruckingFee = this.isNull(payload.TruckingFee) ? null : convertToNumber(payload.TruckingFee);
    payload.TruckingFeeContract = this.isNull(payload.TruckingFeeContract)
      ? null
      : convertToNumber(payload.TruckingFeeContract);
    payload.RealBulkUnitPrice = this.isNull(payload.RealBulkUnitPrice)
      ? null
      : convertToNumber(payload.RealBulkUnitPrice);
    payload.ContractBulkUnitPrice = this.isNull(payload.ContractBulkUnitPrice)
      ? null
      : convertToNumber(payload.ContractBulkUnitPrice);
    // payload.RentedTruckingFee = this.isNull(payload.RentedTruckingFee)
    //   ? null
    //   : convertToNumber(payload.RentedTruckingFee);

    this.props.updateAddingTruckingFee(payload);
    // console.log("payload", payload);
  }

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        dataSource={this.state.addingList.map((item, i) => {
          return {
            ...item,
            index: i + 1,
            endPoint: item.Destination ? item.Destination.Address : '',
            startPoint: item.StartingPoint ? item.StartingPoint.Address : '',
            actions: this.renderActions(item, i, this.state.addingList)
          };
        })}
        pageSize={PAGE_SIZE}
        column={TABLES_COLUMN}
        className="max-content-carmanage"
        pagination={{
          customizable: true
        }}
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
                backdrop='static'
                isOpen={this.state.isEditShow}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditLocation
                    truckingFeeID={this.state.truckingFeeID}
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

  renderActions = (item, i, list) => {
    return (
      <React.Fragment>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item)}
          color="warning"
          disabled={(list.length >= 3 && i === 1) || !item.IsLoad ? true : false}
        >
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

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <i className="fa fa-align-justify"></i> Chi tiết quản lý cước vận chuyển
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
  truckingFeeState: state.truckingFeeStore
});

const mapDispatchToProps = (dispatch) => {
  return {
    getTruckingFeeByID: (id) => dispatch(actionGetTruckingFeeByID(id)),
    updateAddingTruckingFee: (payload) => dispatch(actionUpdateAddingTruckingFee(payload))
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(DetailTransportationPlanCostManagement);
