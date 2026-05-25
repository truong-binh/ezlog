import React from "react";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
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
import { exportExcel, getSettingInfoByGroupId } from "actions";
import {
  actionCreateCustomFee,
  actionDeleteCustomFee,
  actionGetCustomFeePerPage,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateCustomFee,
} from "actions/customfee";
import { actionGetGoodCategory } from "actions";
import { actionGetAllConsignmentGoodsType } from "actions/goodstype";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetAllTruckType } from "actions/truckingType";
import { actionGetUnitTypeByCategory } from "actions/unittype";
import { getAll } from "actions/warehouseInfo";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { checkStatusPromise } from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  DEFAULT_PAGE_SIZE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  TIME_SHOW_ALERT_MESS,
  UNIT_TYPE_CATEGORY,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';
// import { checkObject, checkValueNull } from '../../commons/checkValueNullAndObject';

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);
// const TABLE_COLUMNS = [
//   {
//     label: "STT",
//     index: "index",
//   },
//   {
//     label: "Tên chi phí định mức",
//     index: "StandardFee",
//   },
//   {
//     label: "Hình thức hàng",
//     index: "typeTxt",
//   },
//   {
//     label: "Hình thức vận tải hàng",
//     index: "TruckingType",
//   },
//   {
//     label: "Tên hàng",
//     index: "goodsTxt",
//   },
//   {
//     label: "Đơn vị tính",
//     index: "unitTxt",
//   },
//   {
//     label: "Chi cục hải quan",
//     index: "customBranchTxt",
//   },
//   {
//     label: "Đơn giá (VNĐ)",
//     index: "UnitPrice",
//   },
//   // {
//   //   label: "Ghi chú ",
//   //   index: "Note"
//   // },
//   {
//     label: "Chức năng",
//     index: "actions",
//   },
// ];

const TITLE_EDIT_FORM = "Cập nhật thông tin chi phí định mức hải quan";
const TITLE_CREATE_FORM = "Thêm mới thông tin chi phí định mức hải quan";
const TITLE_CREATE_DETAIL = "Thông tin chi phí định mức hải quan";
const TABLE_ID = "CustomerNormCostManagementTableData";
const TITLE_FUNCTION = "Quản lý chi phí định mức hải quan";

const DEFAULT_DATA_SOURCES = {
  data: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE, totalRecord: 0 },
};
class CustomsNormCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: DEFAULT_DATA_SOURCES,
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      isAlert: false,
      typeMessage: "",
      searchValue: "",
      searching: false,

      renderAlert: false,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      isShowModalSetup: false,
      disableExcel: false,
      searchPayload: {
        Page: 1,
        PageSize: parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        value: "",
        portId: "",
        truckingTypeId: "",
        sysConsignmentGoodTypeId: "",
      },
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
    this.props
      .deleteCustomFee(id)
      .then((res) => {
        let { pageNo } = this.props.pritateState.customFee.pagination;
        if (
          this.props.pritateState.customFee.data.length === 1 &&
          pageNo !== 1
        ) {
          pageNo--;
        }
        this.props
          .getCustomFeePerPage(
            pageNo,
            this.state.dataSources.pagination.pageSize,
          )
          .catch((error) => {
            this.showMessageError();
            return error;
          });
      })
      .catch((error) => {
        this.showMessageError();
        return error;
      });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === "object";
  }

  isNull(val) {
    if (val === null || val === undefined) {
      return true;
    }
    return false;
  }

  convertDataSubmit = (payload) => {
    payload.TypeId = getValue(payload.TypeId);
    payload.UnitId = getValue(payload.UnitId);
    payload.UnitPrice = convertToNumber(payload.UnitPrice);
    payload.ContractUnitPrice = convertToNumber(payload.ContractUnitPrice);
    payload.TruckingTypeId = getValue(payload.TruckingTypeId);
    payload.CustomBranchId = getValue(payload.CustomBranchId);
    payload.PortId = getValue(payload.PortId);
    payload.StandardFeeId = getValue(payload.StandardFeeId);
    payload.GoodCategoryId = getValue(payload.GoodCategoryId);
    payload.AreaId = this.isObject(payload.AreaId)
      ? payload.AreaId.value || payload.AreaId.value === 0
        ? payload.AreaId.value
        : null
      : this.isNull(payload.AreaId)
        ? null
        : payload.AreaId;
    return payload;
  };

  submitMultiplePayload(params, payload) {
    const promises = params.map((el) => this.props.createCustomFee(el));
    Promise.allSettled(promises).then((res) => {
      const promiseStatus = checkStatusPromise(res);
      const { isHasError, errors } = promiseStatus;
      if (!isHasError) {
        this.showMessageSuccess("Thêm dữ liệu thành công !");
      } else {
        const mess = errors.map(
          (el) => `${el?.response?.data?.message ?? ""} \n`,
        );
        this.showMessageError(mess.join(""), 5000);
      }
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
    });
  }

  onHandleSubmit(payload) {
    const isMultipleSelectGoodType = Array.isArray(payload.GoodCategoryId);
    if (isMultipleSelectGoodType) {
      const payloadSubmit = payload.GoodCategoryId.map((el) => {
        const payloadConverted = this.convertDataSubmit({
          ...payload,
          GoodCategoryId: el,
        });
        return payloadConverted;
      });
      this.submitMultiplePayload(payloadSubmit, payload);
    } else {
      let actionPromise = null;
      const payloadConverted = this.convertDataSubmit({ ...payload });
      if (this.state.modalStatus === "create") {
        actionPromise = this.props.createCustomFee(payloadConverted);
      } else {
        actionPromise = this.props.updateCustomFee(payloadConverted);
      }
      actionPromise
        .then((res) => {
          this.showMessageSuccess("Thêm dữ liệu thành công !");
          if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
            this.handleCloseModal();
          }
        })
        .catch(() => {
          this.showMessageError();
        });
    }
  }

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

  componentDidMount() {
    const searchPayload = this.state.searchPayload;
    this.props.getSettingInfoByGroupId(2);
    this.props
      .fetchSetupDialogColumns("CustomsNormCost")
      .then((res) => {
        this.props.getCustomFeePerPage(searchPayload);
      })
      .catch((err) => {
        this.showMessageError();

        // console.log(err);
      });
    this.props.getUnitTypeByCategory(UNIT_TYPE_CATEGORY.GOODS);
    this.props.getGoodCategory();
    this.props.getAllTruckType();
    this.props.getAllConsignmentGoodsType();
    this.props.getAllPortDepot();
  }

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage,
    });
  }

  showMessageError(mess, time) {
    toast.error(mess ?? this.props.msg, {
      containerId: "customFeeNotificationToast",
      autoClose: time ?? TIME_SHOW_ALERT_MESS,
    });
  }

  showMessageSuccess(mess) {
    toast.info(mess ?? this.props.msg, {
      containerId: "customFeeNotificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isCustomFeeEmpty =
      nextProps.pritateState.customFee !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;
    let oldIsLoading =
      this.props.pritateState !== undefined
        ? this.props.pritateState.isLoading
        : false;

    let dataSources = isCustomFeeEmpty
      ? DEFAULT_DATA_SOURCES
      : nextProps.pritateState.customFee;

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });

    // show message
    // if (newIsLoading !== oldIsLoading) {
    //   this.isShowMessage(nextProps.pritateState);
    // }
  }

  changePageData(e, size) {
    const searchPayload = { ...this.state.searchPayload, Page: e, PageSize: size };
    if (this.state.searching && this.state.searchPayload.searchValue) {
      this.props.searchData(searchPayload);
      this.setState({ searching: true });
    } else {
      this.props.getCustomFeePerPage(searchPayload);
      this.setState({ searching: false });
    }
  }

  //search data

  changeValueSearch = (event, field) => {
    if (field === "Norm") {
      this.setState({
        searchPayload: {
          ...this.state.searchPayload,
          value: event?.target?.value ? event.target.value : "",
        },
      });
    } else if (field === "Depot") {
      this.setState({
        searchPayload: {
          ...this.state.searchPayload,
          portId: event?.value ? event.value : "",
        },
      });
    } else if (field === "TruckingType") {
      this.setState({
        searchPayload: {
          ...this.state.searchPayload,
          truckingTypeId: event?.value ? event.value : "",
        },
      });
    } else if (field === "GoodType") {
      this.setState({
        searchPayload: {
          ...this.state.searchPayload,
          sysConsignmentGoodTypeId: event?.value ? event.value : "",
        },
      });
    }
  };

  onSearchData = () => {
    let { searchPayload } = this.state;
    let isSearch = false;
    if (searchPayload.value !== "") {
      this.setState({ searching: isSearch });
    }

    this.props.getCustomFeePerPage(searchPayload).catch(() => {
      this.showMessageError();
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.onSearchData();
    }
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          value: data.FeeName,
          portId: getValue(data.portDeportName),
          truckingTypeId: getValue(data.TruckingType),
          sysConsignmentGoodTypeId: getValue(data.typeTxt),
        },
      },
      () => {
        this.onSearchData();
      },
    );
  };

  parseDateDisplay = (date) => {
    if (date === null || date === undefined) {
      return "";
    } else {
      return date.slice(0, 10);
    }
  };

  // exportExel = () => {
  //   downloadExcel(
  //     TABLE_ID,
  //     `Danh sách ${TITLE_FUNCTION}.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách ${TITLE_FUNCTION}`,
  //     this.props.dataItems
  //   );
  // };

  exportExelAll = async () => {
    try {
      this.setState({ disableExcel: true });
      let params = this.state.searchValue;
      const payload = {
        value: this.state.searchPayload.value,
        Page: 1,
        PageSize: 200,
      };
      console.log(params);
      const resultsAll = await GetAllDataDowload(
        payload,
        this?.props?.searchDataAll,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách ${TITLE_FUNCTION}`,
        title: `Danh sách ${TITLE_FUNCTION}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `Danh sách ${TITLE_FUNCTION}.xlsx`,
      //   'Data',
      //   this.props.displayColumns,
      //   `Danh sách ${TITLE_FUNCTION}`,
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

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý chi phí định mức hải quan" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                onClick={() => this.handleOpenModal("create")}
                className="btn-primary"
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="CustomsNormCost"
          handleCloseModal={() => this.handleCloseModalSetup()}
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
              {...this.props.pritateState?.customFee?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    let unitTypeData =
      this.props.unitTypeData !== undefined ? this.props.unitTypeData.data : "";
    let { goodCategory } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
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
                    goodCategory={goodCategory}
                    unitTypeData={unitTypeData}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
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
  mapData(data, pagination) {
    const dataRender = data.map((el) => ({
      ...el,
      UnitPrice: formatNumberToReadableString(el.UnitPrice),
      ContractUnitPrice: formatNumberToReadableString(el.ContractUnitPrice),
    }));
    const newData = dataRender.map((item, i) => {
      return {
        STT:
          i +
          1 +
          (pagination ? pagination.pageSize * (pagination.pageNo - 1) : 0),
        ...item,
        typeTxt:
          item.Type === undefined || item.Type === null ? "" : item.Type.Type,
        portDeportName: item.Port ? item.Port.PortDepotName : "",
        unitTxt:
          item.Unit === undefined || item.Unit === null
            ? ""
            : item.Unit.UnitName,
        goodsCategory: item.GoodCategory
          ? item.GoodCategory.GoodsCategoryName
          : "",
        TruckingType:
          item.TruckingType !== null && item.TruckingType !== undefined
            ? item.TruckingType.TruckingType
            : "",
        // StandardFee:
        //   item.StandardFee !== null ? item.StandardFee.FeeName : "",
        FeeName: item.StandardFee ? item.StandardFee.FeeName : "",
        CreatedBy: item.CreatedBy ? item.CreatedBy : "",
        ModifiedBy: item.ModifiedBy ? item.ModifiedBy : "",
        CreatedAt: this.parseDateDisplay(item.CreatedAt),
        ModifiedAt: this.parseDateDisplay(item.ModifiedAt),
        customBranchTxt:
          item.CustomBranch !== undefined && item.CustomBranch !== null
            ? item.CustomBranch.CustomsBranch
            : "",
        actions: this.renderActions(item),
      };
    });
    return newData;
  }
  renderTableData() {
    const { listDepot, goodsType, truckingType } = this.props;
    let { dataSources, isLoading } = this.state;

    let pagination = dataSources !== undefined ? dataSources.pagination : "";

    return (
      <React.Fragment>
        <CustomizeTable
          id={TABLE_ID}
          hover
          bordered
          striped
          responsive
          loading={isLoading || this.props.loading}
          ref={this.table}
          keepPositionWhenChangeData
          dataSource={this.mapData(dataSources.data, pagination)}
          pageSize={pagination.pageSize}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            // customizable: isLoading || pagination.totalPage <= 1 ? true : false,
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
            FeeName: "input",
            portDeportName: { options: listDepot, isNotMulti: true },
            typeTxt: { options: goodsType, isNotMulti: true },
            TruckingType: { options: truckingType, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch,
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

  render() {
    return (
      <div>
        <ToastContainer
          enableMultiContainer={false}
          containerId={"customFeeNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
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
  pritateState: state.customFeeStore,
  unitTypeData: state.unitTypeStore.unitType,
  columns: state.setupDialogStore.displayColumns,
  loading: state.setupDialogStore.loading,
  truckingType: normalizeToOptions(
    state.truckingTypeStore.truckingTypes,
    "TruckingType",
  ),
  goodCategory: state.depositShellReducers.goods,
  goodsType: normalizeToOptions(
    state.goodsTypeStore.consignmentGoodsType,
    "ConsignmentGoodsType",
  ),
  listDepot: normalizeToOptions(
    state.warehouseInfoReducers.listAll,
    "PortDepotName",
  ),
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getCustomFeePerPage: (payload) =>
      dispatch(actionGetCustomFeePerPage(payload)),
    deleteCustomFee: (id) => dispatch(actionDeleteCustomFee(id)),
    updateCustomFee: (payload) => dispatch(actionUpdateCustomFee(payload)),
    createCustomFee: (payload) => dispatch(actionCreateCustomFee(payload)),
    getUnitTypeByCategory: (id) => dispatch(actionGetUnitTypeByCategory(id)),
    searchData: (value, pageNo, pageSize) =>
      dispatch(actionSearchData(value, pageNo, pageSize)),
    searchDataAll: (params) => dispatch(actionSearchDataAll(params)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getAllTruckType: () => dispatch(actionGetAllTruckType()),
    getGoodCategory: () => dispatch(actionGetGoodCategory()),
    getAllConsignmentGoodsType: () =>
      dispatch(actionGetAllConsignmentGoodsType()),
    getAllPortDepot: () => dispatch(getAll()),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(CustomsNormCostManagement);
