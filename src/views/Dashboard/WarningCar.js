import React from "react";
import { connect } from "react-redux";
import { Badge, Card, Col, Row } from "reactstrap";
import { actionGetVehiclesPerPage } from "actions/vehicleInfoManagementActions";
import { formatNumberToReadableString } from "commons/MathUtils";
import { formmatDateToDDMMYYYYY } from "commons/utils";
import {
  DEFAULT_PAGE_SIZE,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);

const TABLE_COLUMNS = [
  {
    label: "STT",
    index: "index",
  },
  {
    label: "Biển số xe",
    index: "licensePlates",
  },
  {
    label: "Nhân viên",
    index: "Driver",
  },
  {
    label: "Hạn bằng lái",
    index: "drivingLicenseDate",
  },
  {
    label: "Hạn phù hiệu",
    index: "BadgeExpirationDate",
  },
  {
    label: "Hạn đăng kiểm",
    index: "RegistryExpirationDate",
  },
  {
    label: "Hạn lưu hành",
    index: "CirculationExpirationDate",
  },
  {
    label: "Phí đường bộ (VNĐ)",
    index: "RoadCharge",
  },
  {
    label: "Trạng thái",
    index: "OperationStatus",
  },
  // {
  //   label: "Ghi chú",
  //   index: "Note"
  // }
];

const DEFAULT_DATA_SOURCES = {
  data: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE },
};

class WarningCar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // tranglth
      isLoading: false,
      dataSources: DEFAULT_DATA_SOURCES,
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      searchValue: "",
      screenName: "Car",
      isShowSetupModal: false,
      valueFiller: "",

      // default
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModalDetail: false,
      typeMessage: "",
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props.getVehiclesPerPage(1, pageSize);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        isShowModal: payload.typeMessage === "success" ? false : true,
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isVehiclesEmpty =
      nextProps.pritateState.vehiclesData !== undefined ? false : true;
    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;
    let dataSources = isVehiclesEmpty
      ? DEFAULT_DATA_SOURCES
      : nextProps.pritateState.vehiclesData;

    // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });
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
    return typeof val === "object";
  }

  changePageData = (pageNo) => {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    let { valueFiller } = this.state;

    if (valueFiller === undefined || valueFiller === "" || valueFiller === -1) {
      this.props.getVehiclesPerPage(pageNo, pageSize);
    } else {
      this.props.filterCarByStatus(valueFiller, pageNo, pageSize);
    }
  };

  //search data
  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources ? dataSources.pagination : "";
    let lengthData =
      dataSources && dataSources.data ? dataSources.data.length : "";

    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={dataSources.data.map((vehicle, i) => {
            let status = "";
            if (!this.isNull(vehicle.VehicleOperationStatus)) {
              switch (vehicle.VehicleOperationStatus.Id) {
                case 1:
                  status = (
                    <Badge color="success">
                      {vehicle.VehicleOperationStatus.StatusName}
                    </Badge>
                  );
                  break;
                case 2:
                  status = (
                    <Badge color="danger">
                      {" "}
                      {vehicle.VehicleOperationStatus.StatusName}
                    </Badge>
                  );
                  break;
                case 3:
                  status = (
                    <Badge color="warning">
                      {" "}
                      {vehicle.VehicleOperationStatus.StatusName}
                    </Badge>
                  );
                  break;
                default:
                  break;
              }
            }
            vehicle.status = status;
            return {
              index: i + 1 + 20 * (pagination.pageNo - 1),
              ...vehicle,
              BadgeExpirationDate:
                vehicle.BadgeExpirationDate !== null &&
                vehicle.BadgeExpirationDate !== undefined
                  ? formmatDateToDDMMYYYYY(
                      vehicle.BadgeExpirationDate.slice(0, 10),
                    )
                  : null,
              RegistryExpirationDate:
                vehicle.RegistryExpirationDate !== null &&
                vehicle.RegistryExpirationDate !== undefined
                  ? formmatDateToDDMMYYYYY(
                      vehicle.RegistryExpirationDate.slice(0, 10),
                    )
                  : null,
              DomesticInsuranceExpirationDate:
                vehicle.DomesticInsuranceExpirationDate !== null &&
                vehicle.DomesticInsuranceExpirationDate !== undefined
                  ? formmatDateToDDMMYYYYY(
                      vehicle.DomesticInsuranceExpirationDate.slice(0, 10),
                    )
                  : null,
              ForeignInsuranceExpirationDate:
                vehicle.ForeignInsuranceExpirationDate !== null &&
                vehicle.ForeignInsuranceExpirationDate !== undefined
                  ? formmatDateToDDMMYYYYY(
                      vehicle.ForeignInsuranceExpirationDate.slice(0, 10),
                    )
                  : null,
              CirculationExpirationDate:
                vehicle.CirculationExpirationDate !== null &&
                vehicle.CirculationExpirationDate !== undefined
                  ? formmatDateToDDMMYYYYY(
                      vehicle.CirculationExpirationDate.slice(0, 10),
                    )
                  : null,
              RoadCharge:
                vehicle.RoadCharge !== null
                  ? formatNumberToReadableString(vehicle.RoadCharge)
                  : null,
              licensePlates: `${vehicle.PrePlateNo} - ${vehicle.PlateNo}`,
              VehicleName: !this.isNull(vehicle.VehicleCategory)
                ? vehicle.VehicleCategory.VehicleName
                : "",
              DepartmentName:
                vehicle.Department !== null
                  ? vehicle.Department.DepartmentName
                  : "",
              Driver:
                vehicle.Driver !== null
                  ? vehicle.Driver.LastName + " " + vehicle.Driver.FirstName
                  : "",
              drivingLicenseDate: this.isNull(vehicle.Driver)
                ? ""
                : formmatDateToDDMMYYYYY(vehicle.Driver.DrivingLicenseDate),
              OperationStatus: vehicle.status,
            };
          })}
          loading={isLoading}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={TABLE_COLUMNS}
          className="max-content-carmanage"
          pagination={{
            customizable:
              lengthData === 0 || isLoading || pagination.totalPage === 1
                ? true
                : false,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e, pageNo) => this.changePageData(e, pageNo),
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? (
          <CustomAlert
            type={this.state.typeMessage}
            message={this.state.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card>{this.renderTableData()}</Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    ...state,
    pritateState: state.vehicleInfoStore,
  };
};
const mapDispatchToProps = (dispatch) => {
  return {
    getVehiclesPerPage: (pageNo, pageSize) =>
      dispatch(actionGetVehiclesPerPage(pageNo, pageSize)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(WarningCar);
