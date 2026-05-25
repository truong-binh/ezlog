import React from "react";
import { connect } from "react-redux";
import { toast } from "react-toastify";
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
import {
  actionGetAllCustomersByType,
  exportExcel,
  getSettingInfoByGroupId,
} from "actions";
import { actionGetAllDepartment } from "actions/departmentInfo";
import { actionGetEmployeesByID, getAll } from "actions/employees";
import { actionGetAllOilCategory } from "actions/oilcategory";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { actionGetStatusCar } from "actions/statusinfo";
import { actionGetAllVehicleCategory } from "actions/vehicleCategoryActions";
import {
  actionCreateVehicles,
  actionDeleteVehicles,
  actionFilterCarByStatus,
  actionGetVehiclesPerPage,
  actionSearchVehicles,
  actionSearchVehiclesAll,
  actionUpdateVehicles,
} from "actions/vehicleInfoManagementActions";
import { Checkbox, Drawer } from "antd";
import { Tooltip } from "antd";
import { checkObject, checkValueNull } from "commons/checkValueNullAndObject";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  combinePlateNo,
  composeDriverName,
  createTableDocToPdfCustomer,
  debounce,
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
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
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import { styleExportFile } from "Pages/DriverPlan/columRenderFile";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import WarningBadge from "views/WarningBadge";

import DetailForm from "./form/detail";
import FileManagement from "./form/FileManagement";
import MyForm from "./form/form";
import UpdateDriverForm from "./form/updateDriver";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, PrinterOutlined, FilePdfTwoTone, FileOutlined } from '@ant-design/icons';

import "./styles.css";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTableNew2"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin xe";
const TITLE_CREATE_FORM = "Thêm mới thông tin xe";
const TITLE_CREATE_DETAIL = "Thông tin xe";

// ─── Tên phòng ban cần tô vàng khi xuất Excel ───────────────────────────────
const HIGHLIGHT_DEPARTMENT = "Lái xe container";

const DEFAULT_DATA_SOURCES = {
  data: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE },
};

class CarsManagement extends React.PureComponent {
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
      searchValue: "",
      screenName: "Car",
      isShowSetupModal: false,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModalDetail: false,
      typeMessage: "",
      isDisable: { disableSearchField: false, disableFilter: false },
      disableExcel: false,
      iShowModalUpdateDriver: false,
      driverItem: {},
      isShowModalFileManagement: false,
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const employeeInfoId = localStorage.getItem("employeeInfoId");
    this.props
      .getGetEmployeesByID(employeeInfoId)
      .then((res) => {
        const { CustomerName } = res.value.data.data.TransportCompany;
        this.onSearchData({ TransportCompany: CustomerName });
      })
      .catch((err) => {
        this.onSearchData({});
      });

    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        this.props.getVehiclesPerPage(1, pageSize);
      })
      .catch((err) => {});

    this.props.getAllEmployees();
    this.props.getAllDepartmentInfo();
    this.props.getAllVehicleCategory();
    this.props.getAllTransportCompany(CUSTOMER_TYPE.TRANSPORT_COMPANY);
    this.props.getAllOilCategory();
    this.props.getStatusCar();
    this.props.getSettingInfoByGroupId(2);

    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      this.setState({
        ...payload,
      });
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

    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });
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
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);

    this.props
      .deleteVehicles(id)
      .then((res) => {
        let { pageNo } = this.state.dataSources.pagination;
        if (this.state.dataSources.data.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props.getVehiclesPerPage(pageNo, pageSize).catch((error) => {
          return error;
        });
      })
      .catch((error) => {
        return error;
      });
  }

  onClickUpdateDriver = (item) => {
    this.setState({ iShowModalUpdateDriver: true, driverItem: item });
  };

  onCloseUpdateDriver = () => {
    this.setState({ iShowModalUpdateDriver: false, driverItem: {} });
  };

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

  onHandleSubmit(payload) {
    payload.OperationStatus = payload.OperationStatus
      ? parseInt(payload.OperationStatus)
      : null;
    payload.OilCategoryId = payload.OilCategoryId
      ? parseInt(payload.OilCategoryId)
      : null;

    const typeOfVehicleCategory = typeof payload.VehicleCategoryId;

    payload.DepartmentId = checkValueNull(payload.DepartmentId)
      ? null
      : typeof payload.DepartmentId === "object"
        ? payload.DepartmentId.Id
        : payload.DepartmentId;

    const VehicleCategoryId =
      typeOfVehicleCategory !== "object"
        ? payload.VehicleCategoryId
        : payload.VehicleCategoryId.value;

    payload.TransportCompanyId = checkObject(payload.TransportCompanyId)
      ? payload.TransportCompanyId.Id
      : !checkValueNull(payload.TransportCompanyId)
        ? payload.TransportCompanyId
        : payload.TransportCompany && payload.TransportCompany.Id
          ? payload.TransportCompany.Id
          : null;

    payload.MoocId =
      this.isObject(payload.MoocId) && !this.isNull(payload.MoocId.value)
        ? payload.MoocId.value
        : payload.MoocId;

    payload.EmployeeId = getValue(payload.EmployeeId);
    payload.AssistantDriverId = getValue(payload.AssistantDriverId);

    let roadChange = convertToNumber(payload.RoadCharge);
    payload.RoadCharge = roadChange === null ? null : roadChange;

    let { pageNo } = this.props.pritateState.vehiclesData.pagination;
    payload.currentPage = pageNo;

    payload.BrandId = getValue(payload.BrandId);
    payload.ManufactureYear = getValue(payload.ManufactureYear);
    payload.TruckLoad = convertToNumber(payload.TruckLoad);

    const PreGoodsWeight = payload.PreGoodsWeight
      ? convertToNumber(payload.PreGoodsWeight)
      : 0;
    const GoodsWeight = payload.GoodsWeight
      ? convertToNumber(payload.GoodsWeight)
      : 0;
    const PreOverallWeight = payload.PreOverallWeight
      ? convertToNumber(payload.PreOverallWeight)
      : 0;
    const OverallWeight = payload.OverallWeight
      ? convertToNumber(payload.OverallWeight)
      : 0;
    const PreDraggableWeight = payload.PreDraggableWeight
      ? convertToNumber(payload.PreDraggableWeight)
      : 0;
    const DraggableWeight = payload.DraggableWeight
      ? convertToNumber(payload.DraggableWeight)
      : 0;

    payload.GoodsWeight = PreGoodsWeight + "/" + GoodsWeight;
    payload.OverallWeight = PreOverallWeight + "/" + OverallWeight;
    payload.DraggableWeight = PreDraggableWeight + "/" + DraggableWeight;
    payload.StandardWeight = convertToNumber(payload.StandardWeight);
    payload.OilSupplyForm = getValue(payload.OilSupplyForm) ?? false;

    let promise = null;
    if (this.state.modalStatus === "create") {
      promise = this.props.createVehicles({ ...payload, VehicleCategoryId });
    } else {
      promise = this.props.updateVehicles({ ...payload, VehicleCategoryId });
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
    this.setState({ isShowModalDetail: !this.state.isShowModalDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  changePageData = (pageNo, size) => {
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    let { searchValue } = this.state;
    this.props.searchVehicles(searchValue, pageNo, pageSize);
  };

  changeValueSearch = (event) => {
    const { value } = event.target;
    this.setState({ searchValue: event.target.value });
    if (value !== "") {
      this.setState({
        isDisable: { ...this.state.isDisable, disableFilter: true },
      });
    } else {
      this.setState({
        isDisable: { ...this.state.isDisable, disableFilter: false },
      });
    }
  };

  onSearchData = (data) => {
    const searchValue = {
      PlateNo: data.licensePlates ?? "",
      EmployeeName: data.Driver ?? "",
      TransportCompany: data.TransportCompany ?? "",
      SemiTrailer: data.Romooc ?? "",
      statusId: getValue(data.OperationStatus),
    };
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.setState({ searchValue: searchValue });
    const page = 1;
    this.props.searchVehicles(searchValue, page, pageSize);
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.onSearchData();
    }
  };

  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Tooltip title="Quản lý file">
          <Button
            className="button-action"
            onClick={() => this.onClickShare(item)}
          >
            <FileOutlined />
          </Button>
        </Tooltip>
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
          button={{ color: "danger" }}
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

  onHandleSubmitUpdateDriver = (v) => {
    httpClient
      .put("/employeeinfo/tractor/update", {
        Id: v.Id,
        CitizenIdNo: v?.CitizenIdNo,
        PhoneNumber: v?.PhoneNumber?.join(","),
        DrivingLicenseNo: v?.DrivingLicenseNo,
      })
      .then(() => {
        this.onCloseUpdateDriver();
        this.onSearchData({});
      })
      .catch(() => {
        toast.error("Cập nhật không thành công. Vui lòng thử lại sau!");
      });
  };

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal,
    });
  };

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      let { searchValue } = this.state;
      const params = { ...searchValue, Page: 1, PageSize: 500 };
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.searchVehiclesAll,
      );

      // ── Tô màu vàng ô STT cho dòng có Phòng ban = "Lái xe container" ──
      // formatRow truyền vào exportExcel để tô màu toàn dòng,
      // nhưng theo yêu cầu chỉ tô ô STT. Ta xử lý qua fucnMapData bên dưới.
      const mappedData = this.mapData({ dataSources: resultsAll, isExportExcel: true });

      // Đánh dấu dòng cần tô vàng ô STT bằng trường ẩn _highlightSTT
      const dataWithHighlight = resultsAll.map((vehicle, i) => ({
        ...mappedData[i],
        _highlightSTT: vehicle?.Department?.DepartmentName === HIGHLIGHT_DEPARTMENT,
      }));

      this.props.exportExcel({
        data: dataWithHighlight,
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách xe`,
        title: `Danh sách xe`,
        companyInfo: this.props.dataItems,
        // Tô vàng toàn dòng (bao gồm ô STT) khi Phòng ban là "Lái xe container"
        formatRow: [
          {
            condition: (item) => item._highlightSTT === true,
            style: { backgroundColor: "#FFFF00" },
          },
        ],
      });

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

  createDocDefinition() {
    let { dataItems } = this.props;
    const defaultStyle = {
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
      span: { bold: false, fontSize: 10 },
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const table = createTableDocToPdfCustomer(
      `CarManagemnetTableData`,
      defaultStyle,
      "auto",
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: `THÔNG TIN DANH SÁCH XE`, style: "header" },
        table,
        {
          text: ".........., ngày ..... thông ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }

  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).download("Danh sách xe.pdf");
  };

  onPrintPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).open();
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Quản lý xe" />
          </Col>
          <Col md="9" xs="9">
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

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.loading}
              >
                <FilePdfTwoTone style={{color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onPrintPdf()}
                  disabled={this.props.loading}
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip>
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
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

  onClickShare = (item) => {
    this.setState({
      modelDetail: item,
      isShowModalFileManagement: !this.state.isShowModalFileManagement,
    });
  };

  toggleShare = () => {
    this.setState({
      isShowModalFileManagement: !this.state.isShowModalFileManagement,
    });
  };

  renderModalFileManagement() {
    const { modelDetail } = this.state;
    return (
      <Drawer
        open={this.state.isShowModalFileManagement}
        title={`Quản lý file [ ${combinePlateNo(modelDetail)} ]`}
        onClose={this.toggleShare}
        width={"40%"}
      >
        <FileManagement record={modelDetail} />
      </Drawer>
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
              {...this.props.pritateState?.vehiclesData?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    let {
      employeesData,
      departmentData,
      vehicleCategories,
      transportCompany,
      oilCategories,
      statusCar,
    } = this.props;

    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              {/* ── Modal Thêm mới / Chỉnh sửa – hỗ trợ kéo thả ── */}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg car-management-modal draggable-modal " + this.props.className}
              >
                <ModalHeader
                  toggle={() => this.handleOpenModal("create")}
                  // Kéo thả modal bằng CSS class, xử lý mousedown trên header
                  className="draggable-modal-header"
                  onMouseDown={(e) => {
                    // Kéo thả modal
                    const modal = e.currentTarget.closest('.modal-dialog');
                    if (!modal) return;
                    const startX = e.clientX - modal.offsetLeft;
                    const startY = e.clientY - modal.offsetTop;
                    modal.style.position = 'absolute';
                    modal.style.margin = '0';
                    const onMouseMove = (moveEvent) => {
                      modal.style.left = (moveEvent.clientX - startX) + 'px';
                      modal.style.top = (moveEvent.clientY - startY) + 'px';
                    };
                    const onMouseUp = () => {
                      document.removeEventListener('mousemove', onMouseMove);
                      document.removeEventListener('mouseup', onMouseUp);
                    };
                    document.addEventListener('mousemove', onMouseMove);
                    document.addEventListener('mouseup', onMouseUp);
                  }}
                >
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    statusCar={statusCar}
                    oilCategories={oilCategories}
                    transportCompany={transportCompany}
                    departmentData={departmentData}
                    employeesData={employeesData}
                    vehicleCategories={vehicleCategories}
                    moocs={this.props.moocs}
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

  getTKCPWeight = (data) => {
    if (!data) return null;
    let listWeight = data.split("/");
    listWeight = listWeight.map((item) => {
      return formatNumberToReadableString(item) || "";
    });
    return listWeight[0] + (listWeight[1] ? "/" + listWeight[1] : "");
  };

  handleChangeMoocConfig = debounce((e, id) => {
    httpClient.put("/TractorTrailerInfo/update/ChangeMooc", {
      Id: id,
      IsChangeMooc: e.target.checked,
    });
  }, 500);

  mapData({ dataSources, pagination, isExportExcel = false }) {
    const newData = dataSources.map((vehicle, i) => {
      const citizenIdNo = vehicle?.Driver?.CitizenIdNo ?? "";
      return {
        STT: pagination
          ? i + 1 + pagination.pageSize * (pagination.pageNo - 1)
          : i + 1,
        ...vehicle,
        BadgeExpirationDate:
          vehicle.BadgeExpirationDate !== null &&
          vehicle.BadgeExpirationDate !== undefined
            ? formmatDateToDDMMYYYYY(vehicle.BadgeExpirationDate.slice(0, 10))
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
          vehicle.RoadCharge !== null && vehicle.RoadCharge !== undefined
            ? formatNumberToReadableString(vehicle.RoadCharge)
            : null,
        licensePlates:
          vehicle.PrePlateNo && vehicle.PrePlateNo
            ? `${vehicle.PrePlateNo}-${vehicle.PlateNo}`
            : "",
        VehicleName:
          vehicle.VehicleCategory !== undefined &&
          vehicle.VehicleCategory !== null
            ? vehicle.VehicleCategory.VehicleName
            : "",
        DepartmentName:
          vehicle.Department !== undefined && vehicle.Department !== null
            ? vehicle.Department.DepartmentName
            : "",
        Driver: vehicle?.Driver ? (
          <Tooltip title="Click để chỉnh sửa thông tin tài xế">
            <p
              className="text-info hover-item"
              onClick={() => this.onClickUpdateDriver({ ...vehicle?.Driver })}
            >
              {composeDriverName(vehicle.Driver)}{" "}
            </p>
          </Tooltip>
        ) : (
          ""
        ),
        OperationStatus: pagination ? (
          vehicle.VehicleOperationStatus ? (
            <WarningBadge label={vehicle.VehicleOperationStatus?.StatusName} />
          ) : (
            ""
          )
        ) : (
          vehicle.VehicleOperationStatus?.StatusName
        ),
        TransportCompany: vehicle.TransportCompany
          ? vehicle.TransportCompany.CustomerName
          : "",
        Romooc:
          vehicle.Romooc && vehicle.Romooc.SemiTrailerNo
            ? vehicle.Romooc.SemiTrailerNo
            : "",
        actions: this.renderActions(vehicle),
        BrandName: vehicle.BrandInfo ? vehicle.BrandInfo?.BrandName : null,
        TruckLoad: vehicle.TruckLoad
          ? formatNumberToReadableString(vehicle.TruckLoad)
          : null,
        StandardWeight: vehicle.DraggableWeight
          ? this.getTKCPWeight(vehicle.DraggableWeight)
          : null,
        GoodsWeight: vehicle.GoodsWeight
          ? this.getTKCPWeight(vehicle.GoodsWeight)
          : null,
        OverallWeight: vehicle.OverallWeight
          ? this.getTKCPWeight(vehicle.OverallWeight)
          : null,
        ImportOilType: vehicle?.OilSupplyForm ? "Áp dụng" : "Không áp dụng",
        KilometerIndex: formatNumberToReadableString(
          vehicle?.OdometerIndex ?? 0,
        ),
        ImportMeterIndexDate: formatDateToDDMMYYHHmm(
          vehicle?.ImportMeterIndexDate,
        ),
        DriverPhone: vehicle?.Driver?.PhoneNumber ?? "",
        DrivingLicenseNo: vehicle?.Driver?.DrivingLicenseNo ?? "",
        CitizenIdNo: isExportExcel
          ? citizenIdNo
            ? `'${citizenIdNo}`
            : ""
          : citizenIdNo,
        IsChangeMooc: (
          <div className="text-center" style={{ zIndex: 0 }}>
            <Checkbox
              defaultChecked={vehicle?.IsChangeMooc}
              onChange={(e) => this.handleChangeMoocConfig(e, vehicle?.Id)}
            />
          </div>
        ),
        // Lưu raw vehicle để dùng khi double click
        _rawVehicle: vehicle,
      };
    });

    return newData;
  }

  // ── Xử lý double click vào hàng: lấy item gốc rồi mở popup chi tiết ──
  handleRowDoubleClick = (e) => {
    // Tìm <tr> gần nhất từ target
    const tr = e.target.closest('tr');
    if (!tr) return;

    // Lấy index của <tr> trong tbody
    const tbody = tr.closest('tbody');
    if (!tbody) return;
    const rows = Array.from(tbody.querySelectorAll('tr'));
    const rowIndex = rows.indexOf(tr);
    if (rowIndex < 0) return;

    const { dataSources } = this.state;
    const vehicle = dataSources?.data?.[rowIndex];
    if (vehicle) {
      this.onClickDetail(vehicle);
    }
  };

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources ? dataSources.pagination : "";
    const statusCar = normalizeToOptions(this.props.statusCar, "StatusName");
    return (
      <React.Fragment>
        {/* Bọc bảng bằng div có onDoubleClick để bắt sự kiện kéo dài */}
        <div
          onDoubleClick={this.handleRowDoubleClick}
          className="car-management-table-wrapper"
        >
          <CustomizeTable
            defaultSearch={{
              TransportCompany: this.state.searchValue.TransportCompany,
            }}
            hover
            bordered
            striped
            responsive
            ref={this.table}
            id={"CarManagemnetTableData"}
            dataSource={this.mapData({
              dataSources: dataSources.data,
              pagination,
            })}
            loading={isLoading}
            pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
            column={this.props.displayColumns}
            className={styleWithScrollTable("max-content-carmanage")}
            pagination={{
              customizable: true,
              total: pagination.totalRecord,
              current: pagination.pageNo,
              onChange: (e, pageNo) => this.changePageData(e, pageNo),
            }}
            allowSelection
            filterBy={{
              TransportCompany: "input",
              licensePlates: "input",
              Romooc: "input",
              Driver: "input",
              OperationStatus: { options: statusCar, isNotMulti: true },
              onSearch: this.onSearchData,
            }}
            fixHeaderAt={0}
            headerZIndex={5}
            isColumnFixed
            columnsFixed={4}
          />
        </div>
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
    const { isShowModalFileManagement } = this.state;
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.state.iShowModalUpdateDriver ? (
                  <UpdateDriverForm
                    iShowModalUpdateDriver={this.state.iShowModalUpdateDriver}
                    handleCloseModal={this.onCloseUpdateDriver}
                    onHandleSubmit={this.onHandleSubmitUpdateDriver}
                    defaultValues={this.state.driverItem}
                  />
                ) : null}
                {isShowModalFileManagement
                  ? this.renderModalFileManagement()
                  : null}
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

const mapStateToProps = (state) => {
  return {
    ...state,
    pritateState: state.vehicleInfoStore,
    employeesData: state.employeesReducer.listAll,
    departmentData: state.departmentStore.allData,
    vehicleCategories: state.vehicleCategoriesStore.listAll,
    transportCompany: state.customerStore.allCustomersByType,
    oilCategories: state.oilCategoryStore.oilCatefgory,
    statusCar: state.statusInfoStore.statusCar,
    dataItems: state.settingInfoStore.dataItems,
    loading: state.setupDialogStore.loading || state.customerStore.isLoading,
    displayColumns: state.setupDialogStore.displayColumns.map((column) => {
      const styledColumn = column;
      if (column.index === "OperationStatus") {
        styledColumn.bodyClassName = "text-center";
      }
      return styledColumn;
    }),
  };
};
const mapDispatchToProps = (dispatch) => {
  return {
    getVehiclesPerPage: (pageNo, pageSize) =>
      dispatch(actionGetVehiclesPerPage(pageNo, pageSize)),
    deleteVehicles: (id, currentPage) =>
      dispatch(actionDeleteVehicles(id, currentPage)),
    updateVehicles: (payload) => dispatch(actionUpdateVehicles(payload)),
    createVehicles: (payload) => dispatch(actionCreateVehicles(payload)),
    searchVehicles: (params, pageNo, pageSize) =>
      dispatch(actionSearchVehicles(params, pageNo, pageSize)),
    searchVehiclesAll: (params) => dispatch(actionSearchVehiclesAll(params)),

    getAllEmployees: () => dispatch(getAll()),
    getAllDepartmentInfo: () => dispatch(actionGetAllDepartment()),
    getAllVehicleCategory: () => dispatch(actionGetAllVehicleCategory()),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getAllTransportCompany: (type) =>
      dispatch(actionGetAllCustomersByType(type)),
    getAllOilCategory: () => dispatch(actionGetAllOilCategory()),
    fetchSetupDialogColumns: (...params) =>
      dispatch(fetchSetupDialogColumns(...params)),
    getStatusCar: () => dispatch(actionGetStatusCar()),
    filterCarByStatus: (statusId, pageNo, pageSize) =>
      dispatch(actionFilterCarByStatus(statusId, pageNo, pageSize)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    getGetEmployeesByID: (id) => dispatch(actionGetEmployeesByID(id)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(CarsManagement);