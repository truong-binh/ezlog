import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { exportExcel, getSettingInfoByGroupId } from "actions";
import {
  actionCreateRouters,
  actionDeleteRouters,
  actionGetRoutersPerPage,
  actionGetRoutersPerPageAll,
  actionSeachData,
  actionSeachDataAll,
  actionUpdateRouters,
} from "actions/router";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { getAll } from "actions/warehouseInfo";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { changeFormValues } from "commons/formUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  BTN_SAVE_AND_CONTINUE,
  DEFAULT_PAGE_SIZE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import { change } from "redux-form";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
const DetailForm = React.lazy(() => import("./form/detail"));
const MyForm = React.lazy(() => import("./form/form"));
const CustomAlert = React.lazy(() => import("views/CustomAlert"));
const CustomizePaginationNew = React.lazy(
  () => import("views/CustomizePaginationNew"),
);
const SetupDialog = React.lazy(() => import("views/SetupDialog"));
const HearderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin tuyến đường";
const TITLE_CREATE_FORM = "Thêm mới thông tin tuyến đường";
const TITLE_CREATE_DETAIL = "Thông tin tuyến đường";

class RouteManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: {
        data: [],
        pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE },
      },
      pagination: {
        customizable: true,
      },
      searchValue: "",
      searching: false,
      isAlert: false,
      typeMessage: "",
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: {},
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      isShowSetupModal: false,
      screenName: "Route",
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickDelete(id) {
    this.props.deleteRouters(id);
  }

  getSelectableValue(value) {
    if (!value) return null;
    let result = value;
    if (typeof value === "object") {
      result = value.value;
    }
    return result;
  }

  onHandleSubmit = (payload, isSaveContinue, formName) => {
    payload.Distance = parseFloat(payload.Distance);
    // payload.TripSalary = convertToNumber(payload.TripSalary);
    // payload.PortDepotId = payload.PortDepotId ? parseInt(payload.PortDepotId) : undefined;
    const selectableFieldValues = {};
    const selectabeFields = ["CustomerId", "DestinationId", "StartingPointId"];
    selectabeFields.forEach((field) => {
      selectableFieldValues[field] = this.getSelectableValue(payload[field]);
    });

    const dataSubmit = {
      ...payload,
      ...selectableFieldValues,
    };

    let actionPromise = null;
    if (this.state.modalStatus === "create") {
      actionPromise = this.props.createRouters(dataSubmit);
    } else {
      actionPromise = this.props.updateRouters(dataSubmit);
    }
    actionPromise.then((res) => {
      if (isSaveContinue === BTN_SAVE_AND_CONTINUE) {
        const fieldUpdate = {
          StartingPointId: null,
          DestinationId: null,
          RouteName: "-",
          Distance: null,
          Note: null,
        };
        changeFormValues(fieldUpdate, formName, this.props.changeFormValue);
      } else {
        this.setState({
          isShowModal: false,
        });
      }
    });
  };

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseAlert = () => {
    this.setState({
      isAlert: false,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  componentDidMount() {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        Promise.all([
          this.props.getRoutersPerPage(1, pageSize),
          this.props.getAllWareHouse(),
        ])
          .then((res) => {})
          .catch((error) => {
            this.setState({
              typeMessage: "error",
              message: this.props.alertMessage,
            });
          });
      })
      .catch((err) => {
        this.setState({
          isAlert: true,
          typeMessage: "error",
          message: this.props.setupDialogAlertMessage,
        });
      });
    this.props.getSettingInfoByGroupId(2);
  }

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage,
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isRoutersEmpty =
      nextProps.pritateState.routers !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;

    let newIsMsg =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isMsg
        : false;
    let oldIsMsg =
      this.props.pritateState !== undefined
        ? this.props.pritateState.isMsg
        : false;

    let dataSources = isRoutersEmpty ? [] : nextProps.pritateState.routers;

    // // update state
    this.setState({
      isLoading: newIsLoading || nextProps.loading,
      dataSources: dataSources,
    });

    if (newIsMsg !== oldIsMsg) {
      this.isShowMessage(nextProps.pritateState);
    }
  }

  //search
  onChangeValueSearch = (event) => {
    this.setState({
      searchValue: event.target.value,
    });
  };

  onSearchData = () => {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    let { searchValue } = this.state;
    const params = {
      ...searchValue,
      Page: 1,
      PageSize: pageSize,
    };
    this.props.searchData(params);
    this.setState({ searching: true });
  };

  handleFilter = async (data) => {
    await this.setState({
      searchValue: {
        value: data.RouteName,
        startingPoint: data.StartingPoint,
        destinationPoint: data.Destination,
      },
    });
    this.onSearchData();
  };

  changePageData = (pageNo, size) => {
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    const params = {
      ...this.state.searchValue,
      Page: pageNo,
      PageSize: pageSize,
    };
    this.props.searchData(params);
  };

  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
          className="button-action"
          onClick={() => this.onClickDetail(item)}
        >
          <InfoCircleOutlined/>
        </Button>
        <Button
          className="button-action"
          onClick={() => this.onClickEdit(item)}
        >
          <EditOutlined/>
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
        </div>
      </React.Fragment>
    );
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelDetail}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm value={item} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggleDetail}>
              Đóng
            </Button>
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal,
    });
  };
  exportExelAll = async () => {
    try {
      this.setState({ disableExcel: true });
      let searchValue = this.state.searchValue;

      const payload = { ...this.state.searchValue, Page: 1, PageSize: 200 };
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.searchDataAll,
      );
      this.props.exportExcel({
        data: this.mapData({ data: resultsAll }),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách tuyến đường`,
        title: `Danh sách tuyến đường`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
      // downloadExcelAll(
      //   this.mapData({ data: resultsAll }),
      //   `Danh sách tuyến đường.xlsx`,
      //   'Data',
      //   this.props.displayColumns,
      //   `Danh sách tuyến đường`,
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };
  toastError = (msg = this.props.alertMessage) => {
    this.toastError(this, msg);
  };
  // exportExel() {
  //   downloadExcel(
  //     `RouteManagement`,
  //     `Danh sách tuyến đường.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách tuyến đường`,
  //     this.props.dataItems
  //   );
  // }

  renderExportFile() {
    let { dataSources } = this.state;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý tuyến đường" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create", {})}
                disabled={
                  dataSources.data !== undefined || dataSources.data.length > 0
                    ? false
                    : true
                }
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExelAll();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined />
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.onSearchData();
    }
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pritateState?.routers?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    let { dataWareHouse } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create", {})}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create", {})}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    dataWareHouse={dataWareHouse}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={this.onHandleSubmit}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  mapData(data) {
    const newData = data.data.map((item, i) => {
      return {
        ...item,
        STT:
          i +
          1 +
          (data?.pagination?.pageNo
            ? DEFAULT_PAGE_SIZE * (data?.pagination?.pageNo - 1)
            : 0),
        Note: <div style={{ whiteSpace: "pre-wrap" }}>{item.Note}</div>,
        Distance: item.Distance ? item.Distance : "",
        PortDepotName: item.Port ? item.Port.PortDepotName : "",
        StartingPoint: item.StartingPoint ? item.StartingPoint.Address : "",
        Destination: item.Destination ? item.Destination.Address : "",
        TripSalary: item.TripSalary ? fommatCurrency(item.TripSalary) : 0,
        actions: this.renderActions(item),
      };
    });
    return newData;
  }

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    const { loading } = this.props;
    let pagination = dataSources ? dataSources.pagination : "";

    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          id="RouteManagement"
          dataSource={this.mapData(dataSources)}
          pageSize={pagination.pageSize}
          loading={isLoading || loading}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-car")}
          pagination={{
            // customizable: lengthData === 0 || isLoading || pagination.totalPage === 1 ? true : false,
            customizable: true,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          messageOnEmpty={
            this.state.searching
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          allowSelection
          filterBy={{
            RouteName: "input",
            StartingPoint: "input",
            Destination: "input",
            onSearch: this.handleFilter,
          }}
          columnsFixed={2}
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

  handleCloseSetupModal() {
    this.setState({
      isShowSetupModal: false,
    });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderAlert()}
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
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
  pritateState: state.routersStore,
  dataWareHouse: state.warehouseInfoReducers.listAll,
  isSearch: state.routersStore.isSearch,
  loading: state.setupDialogStore.loading,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  setupDialogAlertMessage: state.setupDialogStore.alertMessage,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getRoutersPerPage: (pageNo, pageSize) =>
      dispatch(actionGetRoutersPerPage(pageNo, pageSize)),
    getRoutersPerPageAll: (pageNo, pageSize) =>
      dispatch(actionGetRoutersPerPageAll(pageNo, pageSize)),
    deleteRouters: (id) => dispatch(actionDeleteRouters(id)),
    updateRouters: (payload) => dispatch(actionUpdateRouters(payload)),
    createRouters: (payload) => dispatch(actionCreateRouters(payload)),
    getAllWareHouse: () => dispatch(getAll()),
    searchData: (value, pageNo, pageSize) =>
      dispatch(actionSeachData(value, pageNo, pageSize)),
    searchDataAll: (params) => dispatch(actionSeachDataAll(params)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    fetchSetupDialogColumns: (...params) =>
      dispatch(fetchSetupDialogColumns(...params)),
    changeFormValue: (...params) => dispatch(change(...params)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(RouteManagement);
