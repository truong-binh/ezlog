import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Row,
} from "reactstrap";
import { updateShowAlert } from "actions";
import { getDataSparepartDetailPerpage } from "actions/repair/sparepartDetail";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { downloadExcel } from "commons/exportUtils.js";
import { formmatDateToDDMMYYYYY } from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import { PAGE_SIZE, SCREEN_NAME } from "const/common";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import CustomAlert from "views/CustomAlert";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);

const TOAST_CONTAINER_ID = "SparepartsDetailsToastId";

function mapDisplayColumns(displayColumns) {
  const ALIGN_RIGHT_COLUMN_NAMES = ["Price", "RepairFee"];
  return displayColumns.map((column) => {
    if (ALIGN_RIGHT_COLUMN_NAMES.includes(column.index)) {
      return {
        ...column,
        bodyStyle: {
          textAlign: "right",
        },
      };
    }
    return column;
  });
}
class SparepartsDetails extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      pagination: {
        customizable: true,
      },
      isShowSetupModal: false,
      screenName: "SparepartsDetails",
      modalStatus: "create",
      isShowModal: false,
      modalData: [],
      renderAlert: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    const sparePartId = this.props.match.params.sparepartId;
    this.props.fetchSetupDialogColumns(this.state.screenName);
    this.props
      .getDataSparepartDetailPerpage(
        "",
        sparePartId,
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      )
      .catch((err) => {
        this.showToastError();
      });
    this.props.getSettingInfoByGroupId(2);
  }

  showToastError = () => {
    toastError(this, this.props.message);
  };

  componentWillReceiveProps(nextProps) {
    // const sparePartId = this.props.match.params.sparepartId;
    // if (this.props.reload !== nextProps.reload) {
    //   this.props.getDataSparepartDetailPerpage('', sparePartId, 1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
    // }
  }

  UNSAFE_componentWillUpdate(nextProps) {
    // if (nextProps.loading) {
    //   return;
    // }
    // if (nextProps.isShowMessage) {
    //   if (this.state.renderAlert) {
    //     return;
    //   }
    //   this.setState({ renderAlert: nextProps.isShowMessage });
    //   this.props.updateShowAlert();
    //   setTimeout(() => {
    //     this.setState({ renderAlert: false });
    //   }, 3000);
    // }
  }

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  changePageData = (pageNo) => {
    const sparePartId = this.props.match.params.sparepartId;
    this.props.getDataSparepartDetailPerpage(
      "",
      sparePartId,
      pageNo,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
  };

  exportExel = () => {
    downloadExcel(
      `${SCREEN_NAME.SPAREPART_DETAIL_MANAGEMENT.key}TableData`,
      `Quản lý chi tiết vật tư.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      `Quản lý chi tiết vật tư`,
      this.props.dataItems,
    );
  };

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  renderHeader() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Quản lý chi tiết vật tư" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                onClick={this.exportExel}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                ></i>{" "}
                Excel
              </Button>
              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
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
          isShowModal={this.state.isShowSetupModal}
          screenName="SparepartsDetails"
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderActions(item, i) {
    let urlLink = `/repair/accessory-management/spareparts-details/history`;
    return (
      <React.Fragment>
        <div className="row justify-content-center">
          <Link to={urlLink}>
            <Button className="button-action mr-1" color="primary">
              <i className="fa fa-info-circle" aria-hidden="true"></i>{" "}
            </Button>
          </Link>
        </div>
      </React.Fragment>
    );
  }

  renderStatus(item) {
    let StatusName = item.Status ? item.Status : null;
    switch (StatusName) {
      case 1:
        return (
          <div className="row justify-content-center">
            <Badge color="success"> {"Mới"}</Badge>
          </div>
        );
      case 2:
        return (
          <div className="row justify-content-center">
            <Badge color="secondary"> {"Đã sử dụng"}</Badge>
          </div>
        );
      default:
        return "";
    }
  }

  renderTableContent() {
    const { loading, listPerPage } = this.props;
    const dataRender =
      listPerPage && listPerPage.length > 0 && this.props.pagination
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.SPAREPART_DETAIL_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          loading={loading}
          ref={this.table}
          pageSize={PAGE_SIZE}
          column={this.props.columns}
          className="max-content-carmanage"
          pagination={{
            customizable:
              listPerPage.length === 0 ||
              loading ||
              this.props.pagination.totalPage <= 1
                ? true
                : false,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          dataSource={dataRender.map((item, i) => {
            return {
              ...item,
              STT:
                i +
                1 +
                parseInt(this.props.pagination.pageSize) *
                  (this.props.pagination.pageNo - 1),
              SparepartType:
                item.EquipmentCategory && item.EquipmentCategory.Name
                  ? item.EquipmentCategory.Name
                  : "",
              DepreciationTime:
                item.DepreciationDate !== undefined &&
                item.DepreciationDate !== null
                  ? item.DepreciationDate
                  : "",
              RemainTime:
                item.DepreciationBackDate !== undefined &&
                item.DepreciationBackDate !== null
                  ? item.DepreciationBackDate
                  : "",
              LicensePlate: "",
              Status: this.renderStatus(item),
              ExportStatus: item.Exported ? "Đã xuất" : "Chưa xuất",
              ExportPrice:
                item.ExportPrice !== undefined && item.ExportPrice !== null
                  ? fommatCurrency(item.ExportPrice)
                  : "",
              RemainPrice:
                item.ExportBackPrice !== undefined &&
                item.ExportBackPrice !== null
                  ? fommatCurrency(item.ExportBackPrice)
                  : "",
              Provider: item.CustomerInfo ? item.CustomerInfo.CustomerName : "",
              ImportDate:
                item.SparePartReceiving &&
                item.SparePartReceiving.SupplementDate
                  ? formmatDateToDDMMYYYYY(
                      item.SparePartReceiving.SupplementDate,
                    )
                  : "",
              Action: this.renderActions(item, i),
            };
          })}
          allowSelection
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {" "}
        <Row>
          <Col xl={12}>
            <Card>
              <ToastContainer
                containerId={TOAST_CONTAINER_ID}
                position={toast.POSITION.TOP_CENTER}
              />
              <CardHeader>{this.renderHeader()}</CardHeader>
              <CardBody>
                {/* setup */}
                {this.renderSetupDialog()}
                {this.renderShowAlert()}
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
  columns: state.setupDialogStore.displayColumns,
  listPerPage: state.sparepartDetailStore.listPerPage,
  pagination: state.sparepartDetailStore.pagination,
  isCloseModal: state.sparepartDetailStore.isCloseModal,
  reload: state.sparepartDetailStore.reload,
  loading: state.sparepartDetailStore.loading,
  isShowMessage: state.sparepartDetailStore.isShowMessage,
  typeMessage: state.sparepartDetailStore.typeMessage,
  message: state.sparepartDetailStore.message,
  displayColumnInfos: mapDisplayColumns(
    state.setupDialogStore.displayColumnInfos,
  ),
  dataItems: state.settingInfoStore.dataItems,
});
const mapDispatchToProps = (dispatch) => {
  return {
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getDataSparepartDetailPerpage: (value, id, pageNo, pageSize) =>
      dispatch(getDataSparepartDetailPerpage(value, id, pageNo, pageSize)),
    updateShowAlert: () => dispatch(updateShowAlert()),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(SparepartsDetails);
