import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionGetAllCustomersByType,
  updateShowAlert,
  exportExcel,
} from "actions";
import { actionGetAllMoocs } from "actions/mooc.js";
import { actionGetAllEquipmentCategory } from "actions/repair/equipmentCategory.js";
import {
  actionSearchData,
  actionSearchDataAll,
  getAllCarFiler,
  getAllData,
  getAllDepartment,
  getAllSparepartInfo,
  getDataPerPage,
  updateData,
} from "actions/report/repair";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  createTableDocToPdfCustomer,
  getCarOwnerName,
  isNullOrEmpty,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  CUSTOMER_TYPE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { styleExportFile } from "./columRenderFile";
import MyFormCreateUpdate from "./form/edit";
import {
  InputDateSearch,
  searchDataDate,
  SelectSearch,
  TextSearch,
} from "./searchComponent.js";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const APPROVAL_OPTIONS = [
  { value: "Duyệt giá", label: "Duyệt giá" },
  { value: "Không duyệt giá", label: "Không duyệt giá" },
  { value: "Chờ kiểm tra", label: "Chờ kiểm tra" },
];

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const PAGE_SIZE_GET_ALL = 100000000;
class RepairReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      showSearch: true,
      month: moment().format("YYYY-MM"),
      startDate: moment().startOf("month"),
      endDate: moment(),
      idParams: "",
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      isDisplaySearchField: false,
      typeSearch: "",
      valueSearch: { date: "", id: [], text: "" },
      dataSelect: [],
      searchMode: 0,
      dataSearch: {},
      dataSource: [],
      disableExcel: false,
      dateMode: searchDataDate[0],
      aggregations: [
        "Quantity",
        "RepairFee",
        "ProcessingFee",
        "TotalAmount",
        "LaborFee",
        "Total",
      ],
      searchValues: {
        DepartmentId: null,
        TractorTrailerId: null,
        SemiTrailerId: null,
        EquipmentCategoryId: null,
        ProviderId: null,
        RepairingContent: null,
        RepairPlace: null,
        SerialNo: null,
        SparePartName: null,
        AdvancePaymentCode: null,
        EmployeeCode: null,
      },
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("RepairReport")
      .then((res) => {
        this.handleSearch();
      })
      .catch((err) => {});

    this.props.getAllSparepartInfo();
    this.props.getSettingInfoByGroupId(2);
    // this.props.getAllData("", this.state.month);
    this.props.getAllEquipmentCategory();
    this.props.getAllCarFiler();
    this.props.getAllDepartment();
    this.props.getAllMoocs();
    this.props.getAllProvider(CUSTOMER_TYPE.SPAREPART_PROVIDER);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      const { listPerPage } = nextProps;
      const dataRender =
        listPerPage && listPerPage.length > 0 && nextProps.pagination
          ? listPerPage
          : [];

      const dataSources = this.mapData(dataRender, nextProps);
      this.setState({
        dataSource: dataSources,
      });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
    // if (this.props.isShowMessage !== nextProps.isShowMessage) {
    //   this.props.getDataPerPage(
    //     "",
    //     this.state.month,
    //     1,
    //     2
    //   );
    //   this.props.getAllSparepartInfo();
    //   this.props.getSettingInfoByGroupId(2);
    // }
  }
  returnTotal = (data, field) => {
    const totalQuantity = [];
    data.map((item, i) => {
      const quantity = this.mapFieldDatatoArray(item.RepairingDetail, field, i);
      if (quantity.length) {
        totalQuantity.push(
          quantity.reduce((accumulator, currentValue) => {
            if (!isNullOrEmpty(accumulator) && !isNullOrEmpty(currentValue)) {
              return (
                parseFloat(accumulator.toString().replace(/,/g, "")) +
                parseFloat(currentValue.toString().replace(/,/g, ""))
              );
            } else return 0;
          }, 0),
        );
      }
    });
    return totalQuantity.reduce(
      (accumulator, currentValue) => Number(accumulator) + Number(currentValue),
      0,
    );
  };

  changeApproval = (item, r) => {
    if (!r?.Id) return;
    httpClient.put("/repairing/CheckLiquidatetion", {
      Id: r?.Id,
      CheckLiquidatetion: getValue(item),
    });
  };

  mapData(data, nextProps) {
    return data.map((el, i) => ({
      ...el,
      // no: index + 1 + pagination.pageSize * (pagination.pageNo - 1),
      EquipmentCategory: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "EquipmentCategory", i)
        : null,
      RepairingContentDetail: el.RepairingDetail
        ? this.mapFieldDatatoArray(
            el.RepairingDetail,
            "RepairingContentDetail",
            i,
          )
        : null,
      UnitName: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "UnitName", i)
        : null,
      Quantity: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "Quantity", i)
        : null,
      UnitPrice: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "UnitPrice", i)
        : null,
      RepairFee: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "RepairFee", i)
        : null,
      ProcessingFee: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "ProcessingFee", i)
        : null,
      TotalAmount: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "TotalAmount", i)
        : null,
      LaborFee:
        el.RepairFee || el.RepairFee === 0
          ? formatNumberToReadableString(el.RepairFee)
          : "",
      SerialNo: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "SerialNo", i)
        : null,
      SparePartName: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "SparePartName", i)
        : null,
      Note: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "Note", i)
        : null,
      ReapairingContent: el.RepairingContent ? el.RepairingContent : "",
      EmployeeCode: el.EmployeeCode ? el.EmployeeCode : "",
      AdvancePaymentCode: el.AdvancePaymentCode ? el.AdvancePaymentCode : "",
      Total: fommatCurrency(
        this.renderTotalRepairFee(el.RepairingDetail, el.RepairFee),
      ),
      no: nextProps
        ? i +
          1 +
          nextProps.pagination.pageSize * (nextProps.pagination.pageNo - 1)
        : i + 1,
      OutSource: el.OutSource === true ? "Hóa đơn ngoài" : "Hóa đơn trong",
      RepairDate: el.RepairDate
        ? moment(el.RepairDate).format("DD/MM/YYYY")
        : "",
      TransportCompany: getCarOwnerName(
        el.DepartmentInfo,
        el.TransportCompanyInfo,
      ),
      RepairFinishDate: el.RepairFinishDate
        ? moment(el.RepairFinishDate).format("DD/MM/YYYY")
        : "",
      SettlementDate: el.SettlementDate
        ? moment(el.SettlementDate).format("DD/MM/YYYY")
        : "",
      Supplier: el.RepairPlace,
      Provider: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "ProviderInfo", i, el)
        : null,
      ApprovalType: el.RepairingDetail
        ? this.mapFieldDatatoArray(el.RepairingDetail, "ApprovalType", i, el)
        : null,
      CheckLiquidatetion: el.RepairingDetail?.map((el, i) => {
        return (
          <Select
            options={APPROVAL_OPTIONS}
            key={i}
            placeholder="Chọn"
            defaultValue={APPROVAL_OPTIONS.find(
              (op) => op.value === el?.CheckLiquidatetion,
            )}
            onChange={(item) => this.changeApproval(item, el)}
          />
        );
      }),
    }));
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModal: true,
      modalStatus: "edit",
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

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  handleSearch = (page = 1, searchAll = false, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    const { searchMode, searchValues } = this.state;
    const startDate = this.state.startDate
      ? moment(this.state.startDate)
      : moment().startOf("month");
    const endDate = this.state.endDate ? moment(this.state.endDate) : moment();
    const dateMode = getValue(this.state.dateMode);
    const params = {
      ...searchValues,
      dateMode,
      FromDate: startDate.format("YYYY-MM-DD"),
      ToDate: endDate.format("YYYY-MM-DD"),
      page: searchAll ? 1 : page,
      pageSize: searchAll
        ? PAGE_SIZE_GET_ALL
        : pageSize,
    };
    this.setState({ params });
    this.props.actionSearchData(params);
  };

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
    // if (this.props.isSearch) {
    //   const { dataSearch } = this.state;
    //   this.props.actionSearchData(
    //     dataSearch.ids,
    //     dataSearch.startDate,
    //     dataSearch.endDate,
    //     dataSearch.mode,
    //     dataSearch.text,
    //     pageNo,
    //     parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
    //   );
    // } else {
    //   this.props.getDataPerPage(
    //     '',
    //     this.state.month,
    //     this.state.searchMode,
    //     '',
    //     pageNo,
    //     parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
    //   );
    // }
    this.handleSearch(pageNo);
  };

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const { params } = this.state;
      const startDate = this.state.startDate
        ? moment(this.state.startDate)
        : moment().startOf("month");
      const endDate = this.state.endDate ? moment(this.state.endDate) : moment;
      // console.log(params);
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.actionSearchDataAll,
      );

      this.props
        .exportExcel({
          data: [...this.mapData(resultsAll)],
          displayColumnInfos: this.props.columns,
          sheetName: `BÁO CÁO SỬA CHỮA ${startDate.format("DD/MM/YYYY")} - ${endDate.format("DD/MM/YYYY")}`,
          title: `BÁO CÁO SỬA CHỮA ${startDate.format("DD/MM/YYYY")} - ${endDate.format("DD/MM/YYYY")}`,
          companyInfo: this.props.dataItems,
          formulas: this.state.aggregations?.reduce(
            (a, v) => ({ ...a, [v]: "sum" }),
            {},
          ),
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });

      //this.setState({ disableExcel: false });
    } catch (err) {
      this.setState({ disableExcel: false });
      // this.toastError('Lấy dữ liệu thất bại');
    }
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    // const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  onClickDownloadPdf() {
    let date = new Date();
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Báo cáo sửa chữa_ ${parseInt(date.getDate()) < 10 ? "0" + date.getDate() : date.getDate()}${
          parseInt(date.getMonth() + 1) < 10
            ? "0" + parseInt(date.getMonth() + 1) + ""
            : date.getMonth() + 1
        }${date.getFullYear()}.pdf`,
      );
  }

  onHandleDateChange(startDate, endDate) {
    /*const selectMonth = e.target.value;
    var m = selectMonth ? moment(selectMonth) : moment();
    const startDate = m.startOf('month').format('YYYY-MM-DD');
    let endDate = '';
    // if current month, enddate = current date
    if (m.month() === moment().month()) {
      endDate = moment().format('YYYY-MM-DD');
    } else {
      endDate = m.endOf('month').format('YYYY-MM-DD');
    }*/
    this.setState(
      {
        //month: m.format('YYYY-MM'),
        startDate: startDate,
        endDate: endDate,
      },
      () => this.handleSearch(1),
    );
  }

  onHandleSubmit(payload) {
    const { modalData } = this.state;
    const data = {
      Id: modalData.Id,
      Status: payload.Status ? payload.Status : null,
      ActualQuantityInventory:
        payload.ActualQuantityInventory !== undefined &&
        payload.ActualQuantityInventory !== null
          ? parseInt(payload.ActualQuantityInventory)
          : null,
    };
    this.props.updateData(data);
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="RepairReport"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    const { listPerPage } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Báo cáo sửa chữa" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Tooltip title="1 trang">
                <Button
                  className="second-btn"
                  onClick={() => this.handleSearch(1, true)}
                >
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>

              <CustomBtn
                disabled={this.state.disableExcel}
                disableLoading={
                  listPerPage !== undefined &&
                  listPerPage !== null &&
                  listPerPage.length > 0
                    ? false
                    : true
                }
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={
                  listPerPage !== undefined &&
                  listPerPage !== null &&
                  listPerPage.length > 0
                    ? false
                    : true
                }
              >
                <FilePdfOutlined style={{color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickPrintPdf()}
                  disabled={
                    listPerPage !== undefined &&
                    listPerPage !== null &&
                    listPerPage.length > 0
                      ? false
                      : true
                  }
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip>
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined/>
                </Button>
              </Tooltip>
              {/* <PrintView ref={el => (this.componentRef = el)} /> */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal("create")}>
                  Cập nhật dữ liệu
                </ModalHeader>
                <ModalBody>
                  <MyFormCreateUpdate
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

  createDocDefinition() {
    let { dataItems } = this.props;

    const startDate = this.state.startDate
      ? moment(this.state.startDate)
      : moment().startOf("month");
    const endDate = this.state.endDate ? moment(this.state.endDate) : moment();
    const defaultStyles = {
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
      },
      table: { fontSize: 10 },
    };
    const size = "auto";
    const table = createTableDocToPdfCustomer(
      `dataRepairReport`,
      defaultStyles,
      size,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BÁO CÁO SỬA CHỮA ", style: "header" },
        {
          text: `${startDate.format("DD/MM/YYYY")} - ${endDate.format("DD/MM/YYYY")}`,
          alignment: "center",
          margin: [0, 0, 0, 5],
          italics: true,
        },
        table,
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }

  onChangeTextSearch = (e) => {
    const value = e.target.value;
    const data = this.state.valueSearch;
    this.setState({ valueSearch: { ...data, text: value } });
  };
  onChangeDateSearch = (e) => {
    const value = e.target.value;
    const data = this.state.valueSearch;
    this.setState({ valueSearch: { ...data, date: value } });
  };
  onChangeSelectSearch = (item) => {
    if (item) {
      this.setState({ valueSearch: { ...this.state.valueSearch, id: item } });
    } else {
      this.setState({ valueSearch: { ...this.state.valueSearch, id: [] } });
    }
  };

  renderSearchField = () => {
    const type = this.state.typeSearch;
    const { dataSelect } = this.state;
    switch (type) {
      case "text":
        return (
          <React.Fragment>
            <TextSearch
              value={this.state.valueSearch.text}
              onChangeTextSearch={(e) => this.onChangeTextSearch(e)}
            />
          </React.Fragment>
        );
      case "date":
        return (
          <React.Fragment>
            <InputDateSearch
              value={this.state.valueSearch.date}
              onChangeDateSearch={(e) => this.onChangeDateSearch(e)}
            />
          </React.Fragment>
        );
      case "select":
        return (
          <React.Fragment>
            <SelectSearch
              onChangeSelectSearch={(values) =>
                this.onChangeSelectSearch(values)
              }
              data={dataSelect}
              value={this.state.valueSearch.id}
            />
          </React.Fragment>
        );
    }
  };

  mapOptionsForFieldSelect = (title) => {
    switch (title) {
      case 1:
        return this.props.listDepartment.map((el) => {
          return {
            value: el.Id,
            label: el.DepartmentName,
          };
        });
      case 2:
        return this.props.listCar.map((el) => {
          return {
            value: el.Id,
            label: el.PrePlateNo + "-" + el.PlateNo,
          };
        });
      case 3:
        return this.props.moocData.map((el) => {
          return {
            value: el.Id,
            label: el.SemiTrailerNo,
          };
        });
      case 4:
        return this.props.EquipmentCategory.map((el) => {
          return {
            value: el.Id,
            label: el.Name,
          };
        });
      case 11:
        return this.props.listProvider && this.props.listProvider.data
          ? this.props.listProvider.data.map((el) => {
              return {
                value: el.Id,
                label: el.CustomerName,
              };
            })
          : [];
      //   case "TypeRepair":
      //     return outSourceData;
    }
  };

  mapValueWithFieldSearch = (field) => {
    const valueWithInputDateSearch = ["DateRepair", "DateFinish"];
    const valueWithSelectSearch = [
      1, 2, 3, 4, 11,
      //   "TypeRepair",
    ];
    const valueWithTextSearch = [6, 7, 5, 8, 9, 10];
    const isDisplayTextSearch = valueWithTextSearch.includes(field);
    const isDisplayInputDate = valueWithInputDateSearch.includes(field);
    const isDisplaySelectSearch = valueWithSelectSearch.includes(field);
    const dataSelect = this.mapOptionsForFieldSelect(field);
    let typeSearch = "";
    if (isDisplayTextSearch) {
      typeSearch = "text";
    } else if (isDisplayInputDate) {
      typeSearch = "date";
    } else if (isDisplaySelectSearch) {
      typeSearch = "select";
    }
    this.setState({ typeSearch: typeSearch, dataSelect: dataSelect });
  };

  onChangeFieldSearch = (item) => {
    this.setState({ valueSearch: { date: "", id: [], text: "" } });
    if (item) {
      this.mapValueWithFieldSearch(item.value);
      this.setState({ isDisplaySearchField: true, searchMode: item.value });
    } else {
      this.setState({ isDisplaySearchField: false, searchMode: 0 });
      this.setState({ valueSearch: { date: "", id: [], text: "" } });
    }
  };

  onChangeSearchModeDate = (value) => {
    this.setState(
      {
        dateMode: value,
      },
      () => {
        this.handleSearch(1);
      },
    );
  };

  renderSearchAddForm() {
    return (
      <Row
        className="pb-3"
        style={{ display: "flex", justifyContent: "flex-start" }}
      >
        {/*<Col lg={5} md={5} sm={9}>*/}
        <Col lg={3} md={3} sm={12}>
          <Select
            placeholder={"Chọn thời gian tìm kiếm"}
            value={this.state.dateMode}
            onChange={(values) => this.onChangeSearchModeDate(values)}
            options={searchDataDate}
            // isMulti
            // isClearable
          />
        </Col>
        <Col lg={8} md={8} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            {/* <Input
                          type="month"
                          value={this.state.month}
                          max={moment().format('YYYY-MM')}
                          onChange={(value) => this.onHandleDateChange(value)}
                        /> */}
            <DateRangePicker
              startDate={this.state.startDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.endDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              isOutsideRange={(day) => false}
              displayFormat="DD/MM/YYYY"
              enableOutsideDays
              showClearDates
            />
          </InputGroup>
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
              onChange={(page, pageSize) => this.handleSearch(page, false, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, false, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  mapFieldDatatoArray = (array, fieldName, index, item) => {
    if (array && array.length > 0) {
      switch (fieldName) {
        case "EquipmentCategory": {
          let equipmentCategory = array.map((el) => {
            return el.EquipmentCategory ? el.EquipmentCategory.Name : "";
          });
          return equipmentCategory;
        }

        case "RepairingContentDetail": {
          let repairingContentDetail = array.map((el) => {
            return el.RepairingContent ? el.RepairingContent : "";
          });
          return repairingContentDetail;
        }

        case "UnitName": {
          let unitName = array.map((el) => {
            return el.Unit ? el.Unit.UnitName : "";
          });
          return unitName;
        }

        case "Quantity": {
          let quantity = array.map((el) => {
            return el.Quantity ? el.Quantity : "";
          });
          return quantity;
        }

        case "UnitPrice": {
          let unitPrice = array.map((el) => {
            return el.UnitPrice
              ? formatNumberToReadableString(el.UnitPrice)
              : "";
          });
          return unitPrice;
        }

        case "RepairFee": {
          let repairFee = array.map((el) => {
            return (el.Quantity || el.Quantity === 0) &&
              (el.RepairFee || el.RepairFee === 0)
              ? formatNumberToReadableString(el.RepairFee * el.Quantity)
              : null;
          });
          return repairFee;
        }

        case "ProcessingFee": {
          let processingFee = array.map((el) => {
            return (el.Quantity || el.Quantity === 0) &&
              (el.ProcessingFee || el.ProcessingFee === 0)
              ? formatNumberToReadableString(el.ProcessingFee * el.Quantity)
              : null;
          });
          return processingFee;
        }

        case "TotalAmount": {
          let totalAmount = array.map((el) => {
            return el.TotalAmount
              ? formatNumberToReadableString(el.TotalAmount)
              : "";
          });
          return totalAmount;
        }

        case "SerialNo": {
          let serialNo = array.map((el) => {
            return el.SerialNo ? el.SerialNo : "";
          });
          return serialNo;
        }

        case "SparePartName": {
          let sparePartName = array.map((el) => {
            return el.SparePartName ? el.SparePartName : "";
          });
          return sparePartName;
        }

        case "Note": {
          let Note = array.map((el) => {
            return el.Note ? el.Note : "";
          });
          return Note;
        }

        case "ProviderInfo": {
          const companyName = localStorage.getItem("abbrCompanyName");
          let providerName = array.map((el) => {
            const isOutSource = el.IsOutSource;
            return isOutSource
              ? el.Provider
                ? el.Provider.CustomerName
                : ""
              : el.Provider
                ? companyName + " - " + el.Provider.CustomerName
                : "";
          });
          return providerName;
        }

        case "ApprovalType": {
          const approvalType = array.map((el) => {
            return el.ApprovalType ?? "";
          });
          return approvalType;
        }

        default:
          return "";
      }
    } else {
      return [];
    }
  };

  total = (accumulator, currentValue) => {
    return parseInt(accumulator) + parseInt(currentValue);
  };

  renderTotalRepairFee = (array = [], fees) => {
    let total = fees || 0;
    if (array && array.length) {
      let repairFees = array.map((el) =>
        el.TotalAmount !== null ? el.TotalAmount : 0,
      );
      total += repairFees.reduce(this.total);
    }
    return total;
    // }
  };

  joinParamsId = (data) => {
    if (isNullOrEmpty(data)) return null;
    const id = data.map((el) => {
      return getValue(el);
    });
    return id.join(",");
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        searchValues: {
          ...this.state.searchValues,
          DepartmentId: this.joinParamsId(data.TransportCompany),
          TractorTrailerId: getValue(data.PlateNo),
          SemiTrailerId: getValue(data.SemiTrailerNo),
          EquipmentCategoryId: getValue(data.EquipmentCategory),
          ProviderId: getValue(data.Provider),
          RepairingContent: data.ReapairingContent || null,
          RepairPlace: data.Supplier || null,
          SerialNo: data.SerialNo || null,
          SparePartName: data.SparePartName || null,
          AdvancePaymentCode: data.AdvancePaymentCode || null,
          EmployeeCode: data.EmployeeCode || null,
          ApprovalType: data.ApprovalType || null,
        },
      },
      () => {
        this.handleSearch(1);
      },
    );
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.props;

    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`dataRepairReport`}
          dataSource={this.state.dataSource}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          formatRow={[
            {
              condition: (item) => true,
              style: {
                backgroundColor: "#ffffff",
              },
            },
          ]}
          summaryBy={{
            label: "Tổng",
            aggregations: this.state.aggregations.map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          allowSelection
          filterBy={{
            ReapairingContent: "input",
            Supplier: "input",
            SerialNo: "input",
            SparePartName: "input",
            EmployeeCode: "input",
            AdvancePaymentCode: "input",
            TransportCompany: {
              options: this.props.listDepartment,
              isNotMulti: false,
            },
            PlateNo: {
              options: this.props.listCar.map((el) => {
                return {
                  value: el.Id,
                  label: el.PrePlateNo + "-" + el.PlateNo,
                };
              }),
              isNotMulti: true,
            },
            SemiTrailerNo: { options: this.props.moocData, isNotMulti: true },
            EquipmentCategory: {
              options: this.props.EquipmentCategory,
              isNotMulti: true,
            },
            Provider: { options: this.props.listProvider, isNotMulti: true },
            ApprovalType: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          columnsFixed={4}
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
                {this.renderSearchAddForm()}
                {this.renderTableData()}
                {this.renderPagination()}
                {this.renderHeaderTable()}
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
  listPerPage: state.repairReportStore.listPerPage,
  listSparepart: state.repairReportStore.listSparepart,
  loading:
    state.repairReportStore.loading ||
    state.settingInfoStore.loading ||
    state.setupDialogStore.loading ||
    state.customerStore.isLoading,
  pagination: state.repairReportStore.pagination,
  typeMessage: state.repairReportStore.typeMessage,
  message: state.repairReportStore.message,
  isShowMessage: state.repairReportStore.isShowMessage,
  isSearch: state.repairReportStore.isSearch,
  isCloseModal: state.repairReportStore.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  listAll: state.repairReportStore.listAll,
  columns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  EquipmentCategory: normalizeToOptions(
    state.EquipmentCategoryStore.EquipmentCategory,
    "Name",
  ),
  moocData: normalizeToOptions(state.moocStore.moocData.data, "SemiTrailerNo"),
  listCar: state.repairReportStore.listCar,
  listDepartment: normalizeToOptions(
    state.repairReportStore.listDepartment,
    "DepartmentName",
  ),
  listProvider: normalizeToOptions(
    state?.customerStore?.allCustomersByType?.data,
    "CustomerName",
  ),
});

const mapDispatchToProps = (dispatch) => {
  return {
    getDataPerPage: (id, time, mode, value, pageNo, pageSize) =>
      dispatch(getDataPerPage(id, time, mode, value, pageNo, pageSize)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getAllSparepartInfo: () => dispatch(getAllSparepartInfo()),
    actionSearchData: (params) => dispatch(actionSearchData(params)),
    actionSearchDataAll: (params) => dispatch(actionSearchDataAll(params)),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    getAllData: (id, time) => dispatch(getAllData(id, time)),
    updateData: (payload) => dispatch(updateData(payload)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getAllEquipmentCategory: () => dispatch(actionGetAllEquipmentCategory()),
    getAllMoocs: () => dispatch(actionGetAllMoocs()),
    getAllCarFiler: () => dispatch(getAllCarFiler()),
    getAllDepartment: () => dispatch(getAllDepartment()),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getAllProvider: (type) => dispatch(actionGetAllCustomersByType(type)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(RepairReport);
