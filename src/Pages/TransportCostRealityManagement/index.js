import React from "react";
import { connect } from "react-redux";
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
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import {
  actionCreateRealTransportCost,
  actionDeleteTransportCost,
  actionGetCustomers,
  actionGetRealTransportCostPerPage,
  actionSearchRealTransportCost,
  actionUpdateRealTransportCost,
  updateShowAlert,
} from "actions/transportCostReality";
import { actionGetRoutes, actionGetContCategory } from "actions";
// import { OverlayWrapper } from "../../commons/ConditionalWrapper";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import CustomAlert from "views/CustomAlert";
import SetupDialog from "views/SetupDialog";

import DetailForm from "./form/detail";
import MyForm from "./form/form";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

// const column = [
//   {
//     label: "STT",
//     index: "no",
//   },
//   {
//     label: "Tuyến đường",
//     index: "RouteName",
//   },
//   {
//     label: "Khách hàng",
//     index: "Customer",
//   },
//   {
//     label: "Loại Cont",
//     index: "Container",
//   },
//   {
//     label: "Giá cước (VNĐ)",
//     index: "UnitPrice",
//   },
//   {
//     label: "Ghi chú ",
//     index: "Note",
//     bodyStyle: { width: "25%" },
//   },
//   {
//     label: "Chức năng",
//     index: "actions",
//   },
// ];

const TITLE_EDIT_FORM = "Cập nhật thông tin cước vận chuyển";
const TITLE_CREATE_FORM = "Thêm mới thông tin cước vận chuyển";
const TITLE_CREATE_DETAIL = "Thông tin cước vận chuyển";
class TransportCostRealityManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      isShowModalSetup: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("TransportCost")
      .then((res) => {
        this.props.actionGetTransportCostPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.actionGetContCategory();
    this.props.actionGetCustomers();
    this.props.actionGetRoutes();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
  }

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
  }

  changePageData = (pageNo) => {
    if (this.props.isSearch) {
      this.props.actionGetTransportCostPerPage(
        this.state.searchValue,
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetTransportCostPerPage(
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
    });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = () => {
    if (this.state.searchValue !== "") {
      this.props.actionSearchTransportCost(
        this.state.searchValue,
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetTransportCostPerPage(
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      this.onSearchData();
    } else {
      return;
    }
  };

  onClickDelete(id) {
    this.props
      .actionDeleteTransportCost(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.state.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetTransportCostPerPage(
            pageNo,
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
          )
          .catch((error) => {
            return error;
          });
      })
      .catch((error) => {
        return error;
      });
  }

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    const checkContCategoryIsObject = typeof payload.ContCategoryId;
    const checkRouteIsObject = typeof payload.RouteId;
    const checkCustomerIsObject = typeof payload.CustomerId;
    const checkTrackingType = typeof payload.TruckingTypeId;

    const unitPrice = (payload.UnitPrice + "").replaceAll(/,/g, "");
    const ContCategoryId = payload.ContCategoryId
      ? checkContCategoryIsObject === "object"
        ? parseInt(payload.ContCategoryId.value)
        : modalData.ContCategoryId
      : null;

    const RouteId =
      payload.RouteId !== undefined && payload.RouteId !== null
        ? checkRouteIsObject === "object"
          ? parseInt(payload.RouteId.value)
          : modalData.RouteId
        : null;

    const CustomerId = payload.CustomerId
      ? checkCustomerIsObject === "object"
        ? parseInt(payload.CustomerId.value)
        : modalData.CustomerId
      : null;

    const TruckingTypeId = payload.TruckingTypeId
      ? checkTrackingType === "object"
        ? parseInt(payload.TruckingTypeId.value)
        : modalData.TruckingTypeId
      : null;

    payload.UnitPrice = parseInt(unitPrice);
    let listTransportFeeContCategory = [];
    const transportFeeContCategory1 = payload.ContCategoryId1
      ? typeof payload.ContCategoryId1 === "object"
        ? payload.ContCategoryId1.value
          ? payload.ContCategoryId1.value
          : null
        : payload.ContCategoryId1
      : null;
    const transportFeeContCategory2 = payload.ContCategoryId2
      ? typeof payload.ContCategoryId2 === "object"
        ? payload.ContCategoryId2.value
          ? payload.ContCategoryId2.value
          : null
        : payload.ContCategoryId2
      : null;
    if (transportFeeContCategory1) {
      listTransportFeeContCategory.push({
        ContCategoryId: transportFeeContCategory1,
      });
    }
    if (transportFeeContCategory2) {
      listTransportFeeContCategory.push({
        ContCategoryId: transportFeeContCategory2,
      });
    }

    payload.ListTransportFeeContCategory = listTransportFeeContCategory;

    if (modalStatus === "create") {
      this.props.actionCreateTransportCost({
        ...payload,
        ContCategoryId: ContCategoryId,
        CustomerId: CustomerId,
        RouteId: RouteId,
        TruckingTypeId: TruckingTypeId,
      });
    } else {
      this.props.actionUpdateTransportCost({
        ...payload,
        Id: modalData.Id,
        ContCategoryId: ContCategoryId,
        CustomerId: CustomerId,
        RouteId: RouteId,
        TruckingTypeId: TruckingTypeId,
      });
    }
  }

  handleOpenModal(status, modalData) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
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

  renderActions(item) {
    return (
      <React.Fragment>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickDetail(item)}
          color="primary"
        >
          <i className="fa fa-info-circle" aria-hidden="true"></i>{" "}
        </Button>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item)}
          color="warning"
        >
          {" "}
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{
            color: "danger",
          }}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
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
            </Button>{" "}
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i>
            <span> Quản lý cước vận chuyển</span>
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                disabled={this.props.loading}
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="TransportCost"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderSearchAddForm() {
    let { listPerPage } = this.props;
    return (
      <Col span="12">
        <InputGroup>
          <InputGroupAddon addonType="prepend">
            <Button type="button" color="primary" onClick={this.onSearchData}>
              <i className="fa fa-search" /> Tìm kiếm
            </Button>
          </InputGroupAddon>
          <Input
            type="text"
            id="input1-group2"
            name="input1-group2"
            placeholder="Nhập nội dung cần tìm kiếm"
            onChange={(e) => this.changeValueSearch(e)}
            onKeyDown={(e) => this.handelOnPress(e)}
          />
          <InputGroupAddon addonType="prepend" className="ml-2">
            <Button
              block
              color="success"
              onClick={() => this.handleOpenModal("create")}
              disabled={
                listPerPage !== undefined || listPerPage.length > 0
                  ? false
                  : true
              }
            >
              {" "}
              <i className="fa fa-plus" /> Thêm mới
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </Col>
    );
  }

  renderHeaderTable() {
    const { listContCategory, listCustomer, listRoute } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    listContCategory={listContCategory}
                    listCustomer={listCustomer}
                    listRoute={listRoute}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined &&
      this.props.columns !== undefined
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={dataRender.map((item, i) => {
            const cont1 =
              item.ListTransportFeeContCategory &&
              item.ListTransportFeeContCategory.length > 0
                ? item.ListTransportFeeContCategory[0].Abbr
                : "";
            const cont2 =
              item.ListTransportFeeContCategory &&
              item.ListTransportFeeContCategory.length === 2
                ? " ," + item.ListTransportFeeContCategory[1].Abbr
                : "";
            return {
              ...item,
              STT:
                i +
                1 +
                this.props.pagination.pageSize *
                  (this.props.pagination.pageNo - 1),
              Customer:
                item.Customer !== null && item.Customer !== undefined
                  ? item.Customer.CustomerName
                  : null,
              //   Container:
              //     item.Container !== null && item.Container !== undefined
              //       ? item.Container.Abbr
              //       : null,

              Container: cont1 + "" + cont2,
              RouteName:
                item.Route !== null && item.Route !== undefined
                  ? item.Route.RouteName
                  : "",
              UnitPrice: item.UnitPrice.toLocaleString("it-IT"),
              TruckingType: item.TruckingType
                ? item.TruckingType.TruckingType
                : "",
              Note:
                item.Note !== null && item.Note.length > 50
                  ? item.Note.slice(0, 50) + " ..."
                  : item.Note,

              actions: this.renderActions(item),
            };
          })}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className="max-content-carmanage"
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            customizable:
              listPerPage.length === 0 ||
              loading ||
              this.props.pagination.totalPage === 1
                ? true
                : false,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                <Row className="align-items-center">
                  {this.renderSearchAddForm()}
                </Row>
                {this.renderHeaderTable()}
                {this.renderTableData()}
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
  listPerPage: state.transportCostRealityStore.listPerPage.map((item) => ({
    ...item,
    UnitPrice: formatNumberToReadableString(item.UnitPrice),
  })),
  listContCategory: state.transportCostRealityStore.listContCategory,
  listCustomer: state.transportCostRealityStore.listCustomer,
  listRoute: state.transportCostRealityStore.listRoute,
  loading: state.transportCostRealityStore.loading,
  pagination: state.transportCostRealityStore.pagination,
  typeMessage: state.transportCostRealityStore.typeMessage,
  message: state.transportCostRealityStore.message,
  isShowMessage: state.transportCostRealityStore.isShowMessage,
  isCloseModal: state.transportCostRealityStore.isCloseModal,
  isSearch: state.transportCostRealityStore.isSearch,
  columns: state.setupDialogStore.displayColumns,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetTransportCostPerPage: (pageNo, pageSize) =>
      dispatch(actionGetRealTransportCostPerPage(pageNo, pageSize)),
    actionCreateTransportCost: (params) => {
      dispatch(actionCreateRealTransportCost(params));
    },
    actionUpdateTransportCost: (params) => {
      dispatch(actionUpdateRealTransportCost(params));
    },
    actionDeleteTransportCost: (id) => dispatch(actionDeleteTransportCost(id)),
    actionGetRoutes: () => {
      dispatch(actionGetRoutes());
    },
    actionGetContCategory: () => {
      dispatch(actionGetContCategory());
    },
    actionGetCustomers: () => {
      dispatch(actionGetCustomers());
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchTransportCost: (value, pageNo, pageSize) => {
      dispatch(actionSearchRealTransportCost(value, pageNo, pageSize));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TransportCostRealityManagement);
