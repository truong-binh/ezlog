import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { updateShowAlert, exportExcel } from "actions";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import {
  actionCreateWarehouseInfo,
  actionDeleteWarehouseInfo,
  actionGetWarehouseInfoPerPage,
  actionSearchWarehouseInfo,
  actionSearchWarehouseInfoAll,
  actionUpdateWarehouseInfo,
  getAllPortCategory,
  getCustomArea,
} from "actions/warehouseInfo";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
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
} from "const/styleConstant";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(
  () => import("views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("views/DeletePopConfirm/DeletePopConfirm"),
);
const HearderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);
const CustomAlert = React.lazy(() => import("views/CustomAlert"));
const CustomizePaginationNew = React.lazy(
  () => import("views/CustomizePaginationNew"),
);
const SetupDialog = React.lazy(() => import("views/SetupDialog"));
const DetailForm = React.lazy(() => import("./form/detail"));
const MyForm = React.lazy(() => import("./form/form"));

const TITLE_EDIT_FORM = "Cập nhật thông tin thông tin kho bãi cảng , depot ";
const TITLE_CREATE_FORM = "Thêm mới thông tin thông tin kho bãi cảng , depot ";
const TITLE_CREATE_DETAIL = "Thông tin thông tin kho bãi cảng , depot ";
class WarehouseInfoManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      isShowSetupModal: false,
      CustomBranch: null,
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props.fetchSetupDialogColumns(
      SCREEN_NAME.WAREHOUSE_INFO_MANAGEMENT.key,
    );
    this.props.getSettingInfoByGroupId(2);
    this.props.actionGetWarehouseInfoPerPage(
      1,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
    this.props.getAllPortCategory();
    this.props.getCustomArea();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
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

  changePageData = (pageNo, size) => {
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    if (this.props.isSearch) {
      this.props.actionSearchWarehouseInfo(
        this.state.searchValue,
        pageNo,
        pageSize,
      );
    } else {
      this.props.actionGetWarehouseInfoPerPage(
        pageNo,
        pageSize,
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
  //search data

  onSearchData = () => {
    let { searchValue } = this.state;
    const CustomBranchId = getValue(this.state?.CustomBranch);
    const params = {
      value: searchValue,
      CustomBranchId,
    };
    this.props.actionSearchWarehouseInfo(
      params,
      1,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      { searchValue: data.PortDepotName, CustomBranch: data.CustomsBranch },
      () => {
        this.onSearchData();
      },
    );
  };

  onClickDelete(id) {
    this.props
      .actionDeleteWarehouseInfo(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.state.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetWarehouseInfoPerPage(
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
    const isObject = typeof payload.CustomsBranchId === "object" ? true : false;
    let promise = null;
    if (modalStatus === "create") {
      const payloadAdd = {
        ...payload,
        PortCategoryId: parseInt(payload.PortCategoryId),
        CustomsBranchId:
          parseInt(payload.PortCategoryId) === 1 ||
          parseInt(payload.PortCategoryId) === 3
            ? payload.CustomsBranchId !== undefined &&
              payload.CustomsBranchId !== null
              ? parseInt(payload.CustomsBranchId.value)
              : null
            : null,
      };
      promise = this.props.actionCreateWarehouseInfo(payloadAdd);
    } else {
      const payloadEdit = {
        ...payload,
        Id: modalData.Id,
        PortCategoryId: parseInt(payload.PortCategoryId),
        CustomsBranchId:
          parseInt(payload.PortCategoryId) === 1 ||
          parseInt(payload.PortCategoryId) === 3
            ? payload.CustomsBranchId !== undefined &&
              payload.CustomsBranchId !== null
              ? isObject
                ? parseInt(payload.CustomsBranchId.value)
                : parseInt(modalData.CustomsBranchId)
              : null
            : null,
      };
      promise = this.props.actionUpdateWarehouseInfo(payloadEdit);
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

  exportExcel = () => {
    let { searchValue } = this.state;
    this.setState({ disableExcel: true });
    const Page = 1;
    const pageSize = 500;
    const params = { value: searchValue, Page, pageSize };

    const resultsAll = GetAllDataDowload(
      params,
      this.props?.actionSearchWarehouseInfoAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: this.mapData(res),
          displayColumnInfos: this.props.displayColumnInfos,
          sheetName: `${SCREEN_NAME.WAREHOUSE_INFO_MANAGEMENT.value}`,
          title: "Thông tin kho bãi cảng, depot",
          companyInfo: this.props.dataItems,
          // formulas: aggregations
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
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
          toggle={this.toggleDetail}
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
    let { listPerPage } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý kho bãi cảng , depot" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== undefined || listPerPage.length > 0
                    ? false
                    : true
                }
                className="btn-primary"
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
                  <SettingOutlined/>
                </Button>
              </Tooltip>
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
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.WAREHOUSE_INFO_MANAGEMENT.key}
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
    const { listPortCategory, listCustom } = this.props;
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
                    warehouseInfoData={this.state.listPerPage}
                    listPortCategory={listPortCategory}
                    listCustom={listCustom}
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
        CustomsBranch:
          item.CustomsBranch !== null && item.CustomsBranch !== undefined
            ? item.CustomsBranch.CustomsBranch
            : "",
        PortCategory:
          item.PortCategory !== null && item.PortCategory !== undefined
            ? item.PortCategory.PortCategoryName
            : "",
        Note:
          item.Note !== null && item.Note.length > 50
            ? item.Note.slice(0, 50) + " ... "
            : item.Note,
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading, listCustom } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.WAREHOUSE_INFO_MANAGEMENT?.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(dataRender, this.props.pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          loading={loading}
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            PortDepotName: "input",
            CustomsBranch: { options: listCustom, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch,
          }}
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
  listPerPage: state.warehouseInfoReducers.listPerPage,
  listPortCategory: state.warehouseInfoReducers.listPortCategory,
  listCustom: normalizeToOptions(
    state.warehouseInfoReducers.listCustom,
    "CustomsBranch",
  ),
  loading: state.warehouseInfoReducers.loading,
  pagination: state.warehouseInfoReducers.pagination,
  typeMessage: state.warehouseInfoReducers.typeMessage,
  message: state.warehouseInfoReducers.message,
  isShowMessage: state.warehouseInfoReducers.isShowMessage,
  isCloseModal: state.warehouseInfoReducers.isCloseModal,
  isSearch: state.warehouseInfoReducers.isSearch,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    actionGetWarehouseInfoPerPage: (pageNo, pageSize) =>
      dispatch(actionGetWarehouseInfoPerPage(pageNo, pageSize)),
    actionCreateWarehouseInfo: (params) => {
      return dispatch(actionCreateWarehouseInfo(params));
    },
    actionUpdateWarehouseInfo: (params) => {
      return dispatch(actionUpdateWarehouseInfo(params));
    },
    actionDeleteWarehouseInfo: (id) => dispatch(actionDeleteWarehouseInfo(id)),
    getAllPortCategory: () => {
      dispatch(getAllPortCategory());
    },
    getCustomArea: () => {
      dispatch(getCustomArea());
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchWarehouseInfo: (value, pageNo, pageSize) => {
      dispatch(actionSearchWarehouseInfo(value, pageNo, pageSize));
    },
    actionSearchWarehouseInfoAll: (params) => {
      return dispatch(actionSearchWarehouseInfoAll(params));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(WarehouseInfoManagement);
