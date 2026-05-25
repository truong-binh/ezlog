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
import { updateShowAlert, exportExcel } from "actions";
import {
  actionCreateDepositShell,
  actionDeleteDepositShell,
  actionGetDepositShellPerPage,
  actionGetDepositShellPerPageAll,
  actionSearchDepositShell,
  actionSearchDepositShellAll,
  actionUpdateDepositShell,
  getContCategory,
  getShippingLine,
} from "actions/depositShell";
import { actionGetGoodCategory } from "actions";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  BTN_SAVE_AND_CONTINUE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
// import { OverlayWrapper } from "../../commons/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import MyForm from "./form/form";

import "./style.css";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin cược vỏ";
const TITLE_CREATE_FORM = "Thêm mới thông tin cược vỏ";
const TITLE_CREATE_DETAIL = "Thông tin cược vỏ";

class DepositShellManagement extends React.Component {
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
      isShowSetupModal: false,
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key)
      .then((res) => {
        this.props.actionGetDepositShellPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
        this.props.getSettingInfoByGroupId(2);
      });
    this.props.getContCategory();
    this.props.getShippingLine();
    this.props.actionGetGoodCategory();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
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

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  handleSearch = async (data) => {
    await this.setState({ searchValue: data.ShippingLine ?? "" });
    this.onSearchData();
  };

  onSearchData = () => {
    let { searchValue } = this.state;
    if (searchValue !== "") {
      this.props.actionSearchDepositShell(
        searchValue,
        1,
        this.props.pagination?.pageSize,
      );
    } else {
      this.props.actionGetDepositShellPerPage(
        1,
        this.props.pagination?.pageSize,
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
      .actionDeleteDepositShell(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.state.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetDepositShellPerPage(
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

  changePageData = (pageNo, size) => {
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    if (this.props.isSearch) {
      this.props.actionSearchDepositShell(
        this.state.searchValue,
        pageNo,
        pageSize,
      );
    } else {
      this.props.actionGetDepositShellPerPage(
        pageNo,
        pageSize,
      );
    }
  };

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    const typeShippingLine = typeof payload.ShippingLineId;
    const typeContCategory = typeof payload.ContCategoryId;
    const unitPrice = (payload.UnitPrice + "").replaceAll(/,/g, "");
    let promise = null;
    if (modalStatus === "create") {
      const payloadAdd = {
        ...payload,
        ShippingLineId:
          payload.ShippingLineId !== null &&
          payload.ShippingLineId !== undefined
            ? parseInt(payload.ShippingLineId.value)
            : null,
        UnitPrice:
          payload.UnitPrice !== null && payload.UnitPrice !== undefined
            ? parseInt(unitPrice)
            : null,
        ContCategoryId:
          payload.ContCategoryId !== null &&
          payload.ContCategoryId !== undefined
            ? parseInt(payload.ContCategoryId.value)
            : null,

        GoodsCategoryId:
          payload.GoodsCategoryId !== null &&
          payload.GoodsCategoryId !== undefined
            ? parseInt(payload.GoodsCategoryId.value)
            : null,
      };
      promise = this.props.actionCreateDepositShell(payloadAdd);
    } else {
      const payloadEdit = {
        ...payload,
        Id: modalData.Id,
        ShippingLineId:
          payload.ShippingLineId !== null &&
          payload.ShippingLineId !== undefined
            ? typeShippingLine === "object"
              ? parseInt(payload.ShippingLineId.value)
              : modalData.ShippingLineId
            : null,
        UnitPrice:
          payload.UnitPrice !== null && payload.UnitPrice !== undefined
            ? parseInt(unitPrice)
            : null,
        ContCategoryId:
          payload.ContCategoryId !== null &&
          payload.ContCategoryId !== undefined
            ? typeContCategory === "object"
              ? parseInt(payload.ContCategoryId.value)
              : modalData.ContCategoryId
            : null,
        GoodsCategoryId: payload.GoodsCategoryId
          ? typeof payload.GoodsCategoryId === "object"
            ? parseInt(payload.GoodsCategoryId.value)
            : payload.GoodsCategoryId
          : null,
      };
      promise = this.props.actionUpdateDepositShell(payloadEdit);
    }
    promise.then((res) => {
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
    });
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

  // setup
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

  // exportExcel() {
  //   downloadExcel(
  //     `${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key}TableData`,
  //     `${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     'Quyết toán nội bộ',
  //     this.props.dataItems
  //   );
  // }

  exportExcel = async () => {
    try {
      let { searchValue } = this.state;
      this.setState({ disableExcel: true });
      const Page = 1;
      const PageSize = 500;
      const params = { value: searchValue, Page, PageSize };
      console.log("params", params);

      const resultsAll = await GetAllDataDowload(
        params,
        searchValue
          ? this.props?.actionSearchDepositShellAll
          : this.props?.actionGetDepositShellPerPageAll,
      );
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value}`,
        title: `${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log("error", error);
    }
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
            </Button>{" "}
          </ModalFooter>
        </Modal>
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

  renderExportFile() {
    let { listPerPage } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý cược vỏ" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== undefined || listPerPage.length > 0
                    ? false
                    : true
                }
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />

              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    const { listContCategory, listShippingLine } = this.props;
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
                    goods={this.props.goods}
                    listShippingLine={listShippingLine}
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

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      return {
        ...item,
        no:
          i +
          1 +
          (pagination
            ? this.props.pagination.pageSize *
              (this.props.pagination.pageNo - 1)
            : 0),
        ShippingLine: item.ShippingLine ? item.ShippingLine.ShippingLine : "",
        ContCategory: item.ContCategory ? item.ContCategory.Abbr : "",
        UnitPrice:
          item.UnitPrice !== null && item.UnitPrice !== undefined
            ? item.UnitPrice.toLocaleString("it-IT")
            : "",
        GoodsCategory: item.GoodsCategory
          ? item.GoodsCategory.GoodsCategoryName
          : "",
        Note:
          item.Note && item.Note.length > 50
            ? item.Note.slice(0, 50) + "..."
            : item.Note,
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage && listPerPage.length > 0 && this.props.pagination
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(dataRender, this.props.pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{ ShippingLine: "input", onSearch: this.handleSearch }}
          columnsFixed={2}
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
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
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
  listPerPage: state.depositShellReducers.listPerPage.map((item) => ({
    ...item,
    UnitPrice: formatNumberToReadableString(item.UnitPrice),
  })),
  listContCategory: state.depositShellReducers.listContCategory,
  listShippingLine: state.depositShellReducers.listShippingLine,
  loading: state.depositShellReducers.loading,
  pagination: state.depositShellReducers.pagination,
  typeMessage: state.depositShellReducers.typeMessage,
  message: state.depositShellReducers.message,
  isShowMessage: state.depositShellReducers.isShowMessage,
  isCloseModal: state.depositShellReducers.isCloseModal,
  isSearch: state.depositShellReducers.isSearch,
  goods: state.depositShellReducers.goods,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetDepositShellPerPage: (pageNo, pageSize) =>
      dispatch(actionGetDepositShellPerPage(pageNo, pageSize)),
    actionGetDepositShellPerPageAll: (param) =>
      dispatch(actionGetDepositShellPerPageAll(param)),
    actionCreateDepositShell: (params) => {
      return dispatch(actionCreateDepositShell(params));
    },
    actionUpdateDepositShell: (params) => {
      return dispatch(actionUpdateDepositShell(params));
    },
    actionDeleteDepositShell: (id) => dispatch(actionDeleteDepositShell(id)),
    getContCategory: () => {
      dispatch(getContCategory());
    },
    getShippingLine: () => {
      dispatch(getShippingLine());
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchDepositShell: (value, pageNo, pageSize) => {
      dispatch(actionSearchDepositShell(value, pageNo, pageSize));
    },
    actionSearchDepositShellAll: (params) => {
      dispatch(actionSearchDepositShellAll(params));
    },
    actionGetGoodCategory: () => {
      dispatch(actionGetGoodCategory());
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    exportExcel: (data) => dispatch(exportExcel(data)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DepositShellManagement);
