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
import { exportExcel, getSettingInfoByGroupId } from "actions";
import { actionGetAllConsignmentGoodsType } from "actions/goodstype";
import {
  actionCreatePaymentOnBehaft,
  actionDeletePaymentOnBehaft,
  actionGetPaymentOnBehaftPerPage,
  actionGetPaymentOnBehaftPerPageAll,
  actionSearchData,
  actionSearchDataAll,
  actionUpdatePaymentOnBehaft,
} from "actions/paymentonbehaft";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { getAll } from "actions/warehouseInfo";
import { downloadExcel } from "commons/exportUtils";
import { formatedNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { numberOf } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { deepCopy } from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  DEFAULT_PAGE_SIZE,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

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
//     label: "Tên chi phí trả hộ",
//     index: "StandardFeeName",
//   },
//   {
//     label: "Đơn vị tính",
//     index: "unitName",
//   },
//   {
//     label: "Loại cảng",
//     index: "portName",
//   },
//   {
//     label: "Tên cảng/ Depot",
//     index: "portDepotName",
//   },
//   {
//     label: "Đơn giá",
//     index: "UnitPrice",
//   },
//   {
//     label: "Ghi chú ",
//     index: "Note",
//     // bodyStyle: { width: "25%" },
//   },
//   {
//     label: "Chức năng",
//     index: "actions",
//   },
// ];

const TITLE_EDIT_FORM = "Cập nhật thông tin chi phí trả hộ";
const TITLE_CREATE_FORM = "Thêm mới thông tin chi phí trả hộ";
const TITLE_CREATE_DETAIL = "Thông tin chi phí trả hộ";
const TABLE_ID = "PayOnBehaftManagementTableData";
const TITLE_FUNCTION = "Quản lý chi phí trả hộ";

const DEFAULT_DATA_SOURCES = {
  data: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE },
};

class PayOnBehaftManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: DEFAULT_DATA_SOURCES,
      currentPage: 1,
      totalRecord: 1,
      isAlert: false,
      pagination: {
        customizable: true,
      },
      typeMessage: "",
      searchValue: "",
      isSearch: false,
      isShowSetupModal: false,
      screenName: "PayOnBehalf",
      // default
      renderAlert: false,
      total: 10,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      searchPayload: {
        Page: 1,
        PageSize: parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        value: "",
        portId: "",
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
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props
      .deletePaymentOnBehaft(id)
      .then((res) => {
        let { pageNo } = this.props.pritateState.paymentOnBehaft.pagination;
        if (
          this.props.pritateState.paymentOnBehaft.data.length === 1 &&
          pageNo !== 1
        ) {
          pageNo--;
        }
        this.props
          .getPaymentOnBehaftPerPage(pageNo, pageSize)
          .catch((error) => {
            return error;
          });
      })
      .catch((error) => {
        return error;
      });
  }

  handleSubmit(values) {
    const payload = deepCopy(values);
    const type = typeof payload.StandardFeeId;
    const typePortCategoryId = typeof payload.PortCategoryId;
    const typePortDepotId = typeof payload.PortDepotId;

    const unitPrice = numberOf(payload.UnitPrice);
    const contractUnitPrice = numberOf(payload.ContractUnitPrice);
    payload.UnitId = parseInt(payload.UnitId);
    // payload.PortCategoryId = parseInt(payload.PortCategoryId);
    // payload.PortDepotId = parseInt(payload.PortDepotId);
    payload.UnitPrice = parseInt(unitPrice);
    payload.ContractUnitPrice = parseInt(contractUnitPrice);
    payload.TypeId = payload.TypeId ? parseInt(payload.TypeId) : null;
    const StandardFeeId =
      type !== "object"
        ? this.state.modalUD.StandardFeeId
        : payload.StandardFeeId.value;
    const PortCategoryId =
      typePortCategoryId !== "object"
        ? this.state.modalUD.PortCategoryId
        : payload.PortCategoryId.value;
    const PortDepotId =
      typePortDepotId !== "object"
        ? this.state.modalUD.PortDepotId
        : payload.PortDepotId.value;
    let promise = null;
    if (this.state.modalStatus === "create") {
      promise = this.props.createPaymentOnBehaft({
        ...payload,
        StandardFeeId,
        PortCategoryId,
        PortDepotId,
      });
    } else {
      promise = this.props.updatePaymentOnBehaft({
        ...payload,
        StandardFeeId,
        PortCategoryId,
        PortDepotId,
      });
    }
    promise.then((res) => {
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
    });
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
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props.getSettingInfoByGroupId(2);
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        this.props.getPaymentOnBehaftPerPage(1, pageSize);
      })
      .catch((err) => {
        // console.log(err);
      });

    // // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
        // isShowModal: payload.typeMessage === 'success' ? false : true
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });
    this.props.getAllConsignmentGoodsType();
    this.props.getAllPortDepot();
  }

  // isShowMessage(props) {
  //   this.setState({
  //     isAlert: props.isMsg === undefined ? false : props.isMsg,
  //     message: props.msg,
  //     typeMessage: props.typeMessage,
  //   });
  // }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isEmpty =
      nextProps.pritateState.paymentOnBehaft !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;
    // let newIsMsg =
    //   nextProps.pritateState !== undefined
    //     ? nextProps.pritateState.isMsg
    //     : false;

    let dataSources = isEmpty
      ? DEFAULT_DATA_SOURCES
      : nextProps.pritateState.paymentOnBehaft;

    // // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });

    // show message
    // if (newIsMsg !== newIsLoading) {
    //   this.isShowMessage(nextProps.pritateState);
    // }
  }

  changePageData = (pageNo, pageSize) => {
    this.handleSearchData(pageNo, pageSize);
  };

  //search data

  handleSearchData = (Page = this.state.searchPayload.Page, PageSize = this.state.searchPayload.PageSize) => {
    let { searchPayload } = this.state;
    if (
      searchPayload.value ||
      searchPayload.portId ||
      searchPayload.sysConsignmentGoodTypeId
    ) {
      this.setState({ isSearch: true });
      this.props.searchData({ ...searchPayload, Page, PageSize });
    } else {
      this.setState({ isSearch: false });
      this.props.getPaymentOnBehaftPerPage(Page, PageSize);
    }
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        searchPayload: {
          ...this.state.searchPayload,
          value: data.PaymentOnBehalfName,
          portId: getValue(data.portDepotName),
          sysConsignmentGoodTypeId: getValue(data.typeTxt),
        },
      },
      () => {
        this.handleSearchData();
      },
    );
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

  exportExel = async () => {
    try {
      let { searchPayload } = this.state;
      this.setState({ disableExcel: true });
      const Page = 1;
      const pageSize = 500;
      const params = { value: searchPayload, Page, pageSize };

      const resultsAll = await GetAllDataDowload(
        params,
        !searchPayload
          ? this.props.searchDataAll
          : this.props.getPaymentOnBehaftPerPageAll,
      );
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách ${TITLE_FUNCTION}`,
        title: `Danh sách ${TITLE_FUNCTION}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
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

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal,
    });
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý chi phí trả hộ" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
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

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pritateState?.paymentOnBehaft?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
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
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.handleSubmit(payload)}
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
        STT:
          i +
          1 +
          (pagination ? DEFAULT_PAGE_SIZE * (pagination.pageNo - 1) : 0),
        ...item,
        unitName: item.UnitId && item.Unit ? item.Unit.UnitName : "",
        portName: item.PortCategory ? item.PortCategory.PortCategoryName : "",
        portDepotName: item.PortDepot ? item.PortDepot.PortDepotName : "",
        typeTxt:
          item.Type === undefined || item.Type === null ? "" : item.Type.Type,
        Note:
          item.Note && item.Note.length > 50
            ? item.Note.slice(0, 50) + " ..."
            : item.Note,
        PaymentOnBehalfName: item.StandardFee ? item.StandardFee.FeeName : "",
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { listDepot, goodsType } = this.props;
    const isLoading =
      this.props.pritateState && this.props.pritateState.isLoading
        ? this.props.pritateState.isLoading
        : false;
    const dataSources =
      this.props.pritateState && this.props.pritateState.paymentOnBehaft
        ? this.props.pritateState.paymentOnBehaft
        : null;
    let pagination = dataSources ? dataSources.pagination : "";
    let dataRender =
      dataSources && dataSources.data
        ? dataSources.data.map((el) => ({
            ...el,
            UnitPrice:
              el.UnitPrice || el.UnitPrice === 0
                ? formatedNumber(el.UnitPrice)
                : null,
            ContractUnitPrice:
              el.ContractUnitPrice || el.ContractUnitPrice === 0
                ? formatedNumber(el.ContractUnitPrice)
                : null,
          }))
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={TABLE_ID}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          loading={isLoading}
          keepPositionWhenChangeData
          dataSource={this.mapData(dataRender, pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            // customizable: isLoading || pagination.totalPage === 1 ? true : false,
            customizable: true,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            PaymentOnBehalfName: "input",
            portDepotName: { options: listDepot, isNotMulti: true },
            typeTxt: { options: goodsType, isNotMulti: true },
            onSearch: this.setValueSearchAndSearch,
          }}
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

  //setup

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
  pritateState: state.paymentOnBehaftStore,

  loading: state.setupDialogStore.loading,
  displayColumns: state.setupDialogStore.displayColumns,
  goodsType: normalizeToOptions(
    state.goodsTypeStore.consignmentGoodsType,
    "ConsignmentGoodsType",
  ),
  listDepot: normalizeToOptions(
    state.warehouseInfoReducers.listAll,
    "PortDepotName",
  ),
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getPaymentOnBehaftPerPage: (pageNo, pageSize) =>
      dispatch(actionGetPaymentOnBehaftPerPage(pageNo, pageSize)),
    getPaymentOnBehaftPerPageAll: (params) =>
      dispatch(actionGetPaymentOnBehaftPerPageAll(params)),
    deletePaymentOnBehaft: (id) => dispatch(actionDeletePaymentOnBehaft(id)),
    updatePaymentOnBehaft: (payload) =>
      dispatch(actionUpdatePaymentOnBehaft(payload)),
    createPaymentOnBehaft: (payload) =>
      dispatch(actionCreatePaymentOnBehaft(payload)),
    searchData: (value, pageNo, pageSize) =>
      dispatch(actionSearchData(value, pageNo, pageSize)),
    searchDataAll: (params) => dispatch(actionSearchDataAll(params)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    fetchSetupDialogColumns: (...params) =>
      dispatch(fetchSetupDialogColumns(...params)),
    getAllConsignmentGoodsType: () =>
      dispatch(actionGetAllConsignmentGoodsType()),
    getAllPortDepot: () => dispatch(getAll()),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(PayOnBehaftManagement);
