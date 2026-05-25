import React from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import Select, { createFilter } from "react-select";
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
import { exportExcel } from "actions";
import { actionGetAllEquipmentCategory } from "actions/repair/equipmentCategory";
import {
  actionCreateSparePart,
  actionDeleteSparePart,
  actionGetSparePartPerPage,
  actionSearchAllData,
  actionSearchSparePart,
  actionSearchSparePartAll,
  actionUpdateSparePart,
  getAllSparePartGroup,
} from "actions/repair/sparePartsManagement";
import { getAllSuppier } from "actions/repair/supplier";
import { actionCalculateRemainingAmount } from "actions/report/warehouse";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import Axios from "axios";
import { downloadExcel } from "commons/exportUtils.js";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  CUSTOMER_TYPE,
  EQUIPMENTCATEGORY_MAINTENANCE_ID,
  SCREEN_NAME,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
  UNIT_TYPE_CATEGORY,
} from "const/common";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
} from "const/common.js";
import { headerPaging, styleWithScrollTable } from "const/styleConstant.js";
import BaseInfoModalBtn from "containers/BaseInfoModalBtn";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import Emitter from "services/emitter";
import CommonsInfoModal from "views/CommonsInfoModal";
import UnitInfo from "views/CommonsInfoModal/UnitInfo";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import { EditOutlined, InfoCircleOutlined, PlusOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';

import "./style.css";
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin ";
const TITLE_CREATE_FORM = "Thêm mới thông tin ";
const TITLE_CREATE_DETAIL = "Chi tiết ";
const PageSize = 50;
class AccessoryManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // trang lth
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },

      // default
      isAlert: false,
      typeMessage: "",
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      searchValue: "",
      searching: false,
      CustomerId: null,
      searchParams: {
        SparePartGroupId: null,
      },
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    this.props.getAllEquipmentCategory();
    this.props.getAllSparePartGroup();
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.ACCESSORY_MANAGEMENT.key)
      .then((res) => {
        this.onSearchData();
        this.props.getSettingInfoByGroupId(2);
      });
    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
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
    let isSparePartEmpty =
      nextProps.SparePartPerPage.dataPerPage !== undefined ? false : true;

    let newIsLoading =
      nextProps.SparePartPerPage !== undefined
        ? nextProps.SparePartPerPage.isLoading
        : false;
    let dataSources = isSparePartEmpty
      ? []
      : nextProps.SparePartPerPage.dataPerPage.data;
    // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });
    if (
      nextProps.sparePartGroupOrigin !== this.props.sparePartGroupOrigin &&
      nextProps.sparePartGroupOrigin?.length
    ) {
      this.setState({
        searchParams: {
          SparePartGroupId: nextProps.SparePartGroup[0],
        },
      });
    }
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModalDetail: !this.state.isShowModalDetail,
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
      .deleteSparePart(id, this.state.currentPage)
      .then((res) => {
        let { pageNo } = this.state.dataSources.pagination;
        if (this.state.dataSources.data.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props.actionCalculateRemainingAmount().then(() => {
          this.onSearchData(pageNo);
        });
      })
      .catch((error) => {
        return error;
      });
  }

  async onHandleSubmit(payload, is) {
    payload.Unit = getValue(payload.Unit);
    payload.ResidualAmount = payload.ResidualAmount
      ? parseInt(payload.ResidualAmount)
      : 0;
    // payload.WarrantyPeriod = payload.WarrantyPeriod ? parseInt(payload.WarrantyPeriod) : 0;
    payload.EquipmentCategoryId = parseInt(
      getValue(payload.EquipmentCategoryId),
    );

    // let price = convertToNumber(payload.Price);
    let repairFee = convertToNumber(payload.RepairFee);
    const hasChild = payload.HasChild ? true : false;
    payload.RepairFee = repairFee === null ? null : repairFee;
    // payload.Price = price === null ? null : price;
    payload.currentPage = 1;
    payload.HasChild = hasChild;
    payload.SparePartGroupId = Number(getValue(payload.SparePartGroupId));
    if (payload.SparePartImageSources && payload.SparePartImageSources.length) {
      const fileBlobs = await Promise.all(
        payload.SparePartImageSources.map((file, index) =>
          Axios.get(file.preview, { responseType: "arraybuffer" }).then(
            (response) => ({
              FileContent: Buffer.from(response.data, "binary").toString(
                "base64",
              ),
              FileName: file.name,
              ...file,
            }),
          ),
        ),
      );
      payload.SparePartImageSources = fileBlobs;
    }

    payload.SparePartImageUrls =
      this.state.modalStatus !== "create" &&
      payload.Resources &&
      payload.Resources.length &&
      payload.Resources?.some((item) => item)
        ? payload.Resources?.map((el) => {
            return el?.ImageUrl;
          })
        : [];

    let action = null;
    if (this.state.modalStatus === "create") {
      action = this.props.createSparePart(payload);
    } else {
      action = this.props.updateSparePart(payload);
    }
    action
      .then((res) => {
        this.setState({ isShowModal: is || false });
        // this.props.getSparePartPerPage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));

        this.props.actionCalculateRemainingAmount().then(() => {
          this.onSearchData();
        });

        // this.toastSuccess();
      })
      .catch((err) => {
        // this.toastError();
      });
  }

  handleOpenModal(status, modalUD) {
    const ModalUD = modalUD
      ? modalUD
      : {
          SparePartGroupId: getValue(this.state.searchParams.SparePartGroupId),
        };
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: ModalUD,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      let { params } = this.state;
      const payload = { ...params, page: 1, pageSize: 200 };
      console.log(params);
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.searchSparePartAll,
      );
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `Quản lý phụ tùng`,
        title: `Quản lý phụ tùng`,
        companyInfo: this.props.dataItems,
        formulas: ["ResidualAmount"].reduce(
          (a, v) => ({ ...a, [v]: "sum" }),
          {},
        ),
      });
      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `Quản lý phụ tùng.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   `Quản lý phụ tùng`,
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
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert,
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModalDetail: !this.state.isShowModalDetail });
  };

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

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  changePageData = (pageNo, pageSize) => {
    this.setState({
      currentPage: pageNo,
    });
    this.onSearchData(pageNo, this.state.searchParams, pageSize);
  };

  renderActions(item) {
    const url = `/repair/accessory-management/spareparts-details/${item.Id}`;
    const disabled =
      item.EquipmentCategoryId === EQUIPMENTCATEGORY_MAINTENANCE_ID;
    return (
      <React.Fragment>
        <div className="action-btn">
          {item.HasChild ? (
            <Link to={url}>
              <Button className="button-action">
                <InfoCircleOutlined/>
              </Button>
            </Link>
          ) : (
            <Button
              className="button-action"
              onClick={() => this.onClickDetail(item)}
            >
              <InfoCircleOutlined/>
            </Button>
          )}
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
            disabled={disabled}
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
            disabled={disabled}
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
          isOpen={this.state.isShowModalDetail}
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
  onClickGetAll = () => {
    let { searchValue } = this.state;
    const CustomerId = getValue(this.state.CustomerId);
    const params = {
      value: searchValue,
      CustomerId,
    };
    this.props.actionSearchAllData(params);
  };
  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="5" xs="5">
            <HeaderCardTitleAndZoom title="Quản lý phụ tùng" />
          </Col>
          <Col md="7" xs="7">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <BaseInfoModalBtn
                modalTitle={"Thông tin đơn vị tính"}
                tooltip="Đơn vị tính"
              />
              <Tooltip title="1 trang">
                <Button className="second-btn" onClick={() => this.onClickGetAll()}>
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              {/* <Button color="secondary" className="btn" onClick={this.exportExel}>
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Excel
              </Button> */}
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.ACCESSORY_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  //search data

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (
    pageNo = this.state.currentPage,
    searchParams = this.state.searchParams,
    pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
  ) => {
    if (pageNo !== this.state.currentPage) {
      this.setState({ currentPage: pageNo });
    }
    let {
      EquipmentCategory,
      SparePartCode,
      SparePartName,
      Provider,
      SparePartGroupId,
    } = searchParams;
    let CustomerId = (Provider || []).map((item) => item.value);
    CustomerId = CustomerId.join(",");
    const params = {
      CustomerId,
      EquipmentCategory: EquipmentCategory || "",
      SparePartCode: SparePartCode || "",
      SparePartName: SparePartName || "",
      SparePartGroupId: getValue(SparePartGroupId) || "",
    };
    if (params) {
      this.props.searchSparePart(params, pageNo, pageSize);
    } else {
      this.props.getSparePartPerPage(pageNo, PageSize);
    }
    this.setState({ params });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.onSearchData();
    }
  };

  onChangeSparePartGroup = (value) => {
    const searchParams = {
      ...this.state.searchParams,
      SparePartGroupId: value,
    };
    this.setState({ searchParams });
    const pageNo = 1;
    this.onSearchData(pageNo, searchParams);
  };

  renderSearchAddForm() {
    return (
      <Row className="align-items-center">
        <Col lg={3} md={6} sm={12}>
          <Select
            options={this.props.SparePartGroup}
            placeholder="Chọn loại kho"
            value={this.state.searchParams.SparePartGroupId}
            onChange={this.onChangeSparePartGroup}
            isClearable
            filterOption={createFilter({ ignoreAccents: false })}
          />
        </Col>
      </Row>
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
              {...this.state.dataSources.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    let { EquipmentCategory } = this.props;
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
                    EquipmentCategory={EquipmentCategory}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    onHandleSubmitAnd={(payload) =>
                      this.onHandleSubmit(payload, this.state.isShowModal)
                    }
                    idForCheckbox={this.state.modalUD?.Id}
                    SparePartGroup={this.props.SparePartGroup}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  getArrayRow(param, feild, childFeild) {
    let result = [];
    let check = Array.isArray(param);
    if (!check) {
      return param;
    }
    if (childFeild) {
      param.forEach((item) => {
        result.push(item?.[feild]?.[childFeild] ?? null);
      });
    } else {
      if (feild === "Price") {
        param.forEach((item) => {
          result.push(formatNumberToReadableString(item[feild]));
        });
      } else {
        param.forEach((item) => {
          result.push(item[feild]);
        });
      }
    }

    return result;
  }

  getHasChild(param) {
    return (
      <div className="row justify-content-center">
        {param ? (
          <>
            <input type="checkbox" defaultChecked={true} />
            <span style={{ opacity: 0 }}>x</span>
          </>
        ) : null}
      </div>
    );
  }

  handleSearch = (data) => {
    const searchParams = { ...this.state.searchParams, ...data };
    this.setState({ searchParams });
    this.onSearchData(1, searchParams);
  };

  mapData(dataSources, pagination) {
    const dataRender =
      dataSources && dataSources
        ? dataSources.map((item) => ({
            ...item,
            RepairFee: formatNumberToReadableString(item.RepairFee),
            Price: formatNumberToReadableString(item.Price),
          }))
        : [];
    const newData = dataRender.map((item, i) => {
      return {
        ...item,
        stt: pagination
          ? i + 1 + pagination.pageSize * (pagination.pageNo - 1)
          : i + 1,
        EquipmentCategory: item.EquipmentCategory
          ? item.EquipmentCategory.Name
          : "",
        HasChild: this.getHasChild(item.HasChild, "HasChild"),
        Provider: this.getArrayRow(
          item.SparePartWarehouses,
          "CustomerInfo",
          "CustomerName",
        ),
        ResidualAmount: this.getArrayRow(
          item.SparePartWarehouses,
          "ResidualAmount",
        ),
        // RepairFee: this.getArrayRow(item.SparePartWarehouses, "RepairFee"),
        Price: this.getArrayRow(item.SparePartWarehouses, "Price"),
        WarrantyPeriod: this.getArrayRow(
          item.SparePartWarehouses,
          "WarrantyPeriod",
        ),

        actions: this.renderActions(item),
      };
    });
    return newData;
  }

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    const length = dataSources.data?.length || 0;
    let pagination = dataSources?.pagination ?? {
      pageSize: length,
      totalRecord: length,
      pageNo: 1,
    };
    // let lengthData = dataSources && dataSources.data ? dataSources.data.length : '';

    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          id={`AccessoryManagement`}
          ref={this.table}
          className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
          dataSource={this.mapData(dataSources.data, pagination)}
          loading={isLoading}
          pageSize={pagination.pageSize}
          column={this.props.displayColumnInfos}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: lengthData === 0 || isLoading || pagination.totalPage === 1 ? true : false,
            customizable: true,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            EquipmentCategory: "input",
            SparePartCode: "input",
            SparePartName: "input",
            Provider: this.props.suppliers || [],
            onSearch: this.handleSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: ["ResidualAmount"].map((field) => ({
              index: field,
              func: "sum",
            })),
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

  render() {
    return (
      <div>
        <Row>
          {this.renderAlert()}
          <CommonsInfoModal>
            <UnitInfo categoryId={UNIT_TYPE_CATEGORY.OIL} />
          </CommonsInfoModal>
          <Col>
            {this.renderAlert()}
            <Card>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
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

function mapDisplayColumns(displayColumns) {
  const ALIGN_RIGHT_COLUMN_NAMES = ["Price", "RepairFee"];
  return displayColumns.map((column) => {
    if (ALIGN_RIGHT_COLUMN_NAMES.includes(column.index)) {
      return {
        ...column,
        bodyStyle: {
          ...column.bodyStyle,
          textAlign: "right",
        },
      };
    }
    return column;
  });
}

export const mapStateToProps = (state) => {
  return {
    ...state,
    SparePartPerPage: state.SparePartStore,
    EquipmentCategory: state.EquipmentCategoryStore.EquipmentCategory,
    dataItems: state.settingInfoStore.dataItems,
    displayColumns: mapDisplayColumns(state.setupDialogStore.displayColumns),
    displayColumnInfos: mapDisplayColumns(
      state.setupDialogStore.displayColumnInfos,
    ),
    suppliers: normalizeToOptions(
      state.supplierStore.suppliers,
      "CustomerName",
    ),
    SparePartGroup: normalizeToOptions(
      state.SparePartStore.sparePartGroup,
      "Name",
    ),
    sparePartGroupOrigin: state.SparePartStore.sparePartGroup,
  };
};

export const mapDispatchtoProps = (dispatch) => {
  return {
    getSparePartPerPage: (pageNo, pageSize) =>
      dispatch(actionGetSparePartPerPage(pageNo, pageSize)),
    createSparePart: (payload) => dispatch(actionCreateSparePart(payload)),
    updateSparePart: (payload) => dispatch(actionUpdateSparePart(payload)),
    deleteSparePart: (id, currentPage) =>
      dispatch(actionDeleteSparePart(id, currentPage)),
    searchSparePart: (value, pageNo, pageSize) =>
      dispatch(actionSearchSparePart(value, pageNo, pageSize)),
    searchSparePartAll: (params) => dispatch(actionSearchSparePartAll(params)),
    getAllEquipmentCategory: () => dispatch(actionGetAllEquipmentCategory()),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getAllSuppier: (type) => dispatch(getAllSuppier(type)),
    getAllSparePartGroup: () => dispatch(getAllSparePartGroup()),
    actionSearchAllData: (params) => dispatch(actionSearchAllData(params)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    actionCalculateRemainingAmount,
  };
};

export default connect(
  mapStateToProps,
  mapDispatchtoProps,
)(AccessoryManagement);
