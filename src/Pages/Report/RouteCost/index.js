import React, { Fragment } from "react";
import ContentEditable from "react-contenteditable";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select from "react-select";
import { toast } from "react-toastify";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionGetStatusFeeFollowByDriver,
  exportExcel,
  getEmployeesByPosition,
  getFeeType,
  updateShowAlert,
} from "actions";
import {
  actionConfirmPayment,
  actionCreatePayment,
  updateTransportFeePaidByOPS,
} from "actions/accounting/advanceManagement";
import { getAllCarFiler } from "actions/report/repair";
import {
  actionAddingFees,
  actionDeleteTransPortFee,
  actionUpdateElectronicTicket,
  changeEditTableRouteCostFee,
  getRouteCostFees,
  getRouteCostFeesAll,
  updateDownpaymentRouteCostFee,
  updateItemRouteCostFee,
} from "actions/routeCostFee.js";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { Checkbox, Tooltip } from "antd";
import { aggregationsSummaryByDisplayColumnInfos } from "commons/aggregationsSummaryByDisplayColumnInfos";
import { decodeColumnsTree } from "commons/columnTreeUtils";
import { createPdfTableData } from "commons/exportUtils";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  formatNumberToReadableString,
  numberOf,
  sum,
} from "commons/MathUtils.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import {
  checkObjectSubmit,
  composeDriverName,
  convertTimeToDateTimeString,
  debounce,
  formmatDateToDDMMYYYYY,
  isEmptyArray,
  renderHeaderReportPrint,
} from "commons/utils.js";
import { checkValueField, fommatCurrency } from "commons/ValidateEditable.js";
import {
  All_POSTITIONS_NO_DRIVER,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  PAYMENT_STATUS_ID_TRANSPORT_CODE_WITH_DRIVER_ACTIONS as PAYMENT_STATUS,
  PHI_CHI_LAI_XE_TYPE,
  PHI_PHU_CAP_DE_XUAT_LAI_XE_TYPE,
  PHI_THU_LAI_XE_TYPE,
  THU_CUOC_LAI_XE_PHI_CHI,
  THU_CUOC_LAI_XE_PHI_THU,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTableV2,
} from "const/styleConstant.js";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import { QUOTATION_LIST_NOTIFICATION_TOAST } from "Pages/Repair/PurchasingAndQuotation/components";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
import { toastError, toastInfo } from "views/renderToast";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { columnValue, styleExportFile } from "./columRenderFile";
import FormAddingFee from "./form/addFee";
import FormEdit from "./form/edit";
import MyFormAddRouteCostFee from "./form/form";
import { EditOutlined, FilePdfTwoTone, PlusOutlined, PrinterOutlined, SaveOutlined, SettingOutlined } from '@ant-design/icons';

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";

pdfMake.vfs = pdfFonts;
const PHI_CHI_TRA_HO = 8;

const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

class RouterCostReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      routeCostFees: [],
      searchValue: {},
      showSearch: true,
      month: moment().format("YYYY-MM"),
      startDate: moment(),
      endDate: moment(),
      isShowModal: false,
      isShowModalEdit: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      isDisplayBtnChangeEdit: false,
      dataSearchDate: {},
      dataSource: [],
      dataSourceExport: [],
      paymentCus: [],
      modalVisible: false,
      currentTransportFees: {},
      AccountantId: null,
      listAccountant: [],
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("RouteCostReport")
      .then((res) => {
        this.handleSearch();
      })
      .catch((err) => {});
    this.props.getAllCarFiler();
    this.props.getSettingInfoByGroupId(2);
    this.props.getFeeType(2);
    this.props
      .getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(","))
      .then((res) => {
        this.setState({ listAccountant: this.props.employees });
      });
    this.props.actionGetStatusFeeFollowByDriver();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.routeCostFees !== nextProps.routeCostFees) {
      if (this.props.isCloseModal) {
        this.handleCloseModalEdit();
      }
      // Save data source to state for export pdf
      const { routeCostFees } = nextProps;
      const dataRender =
        routeCostFees && routeCostFees.length > 0 && nextProps.pagination
          ? routeCostFees
          : [];
      let dataMapRowSpan = this.mapData({ dataRender, nextProps });
      this.setState({
        dataSource: dataMapRowSpan,
        dataSourceExport: dataMapRowSpan.map((item) => {
          return {
            ...item,
            IsReceiveRecords: item.IsReceiveRecordsExport,
            Status: item.StatusExport,
          };
        }),
      });
    }
    if (this.props.reload !== nextProps.reload) {
      this.handleSearch(this.props?.pagination?.pageNo);
      this.props.getAllCarFiler();
      this.props.getSettingInfoByGroupId(2);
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

  onUpdatePaidByOps = (fee, el) => {
    if (fee?.PaidByOPS) return;
    this.setState({
      modalVisible: true,
      currentTransportFees: {
        ...fee,
        ConsignmentId: el.Consignment.Id,
        UnitId: el?.ContSerialNo1?.ContCategory?.UnitId,
      },
    });
  };

  mapData({ dataRender, nextProps, exportExcel }) {
    const receiverId = localStorage.getItem("employeeInfoId");
    const isShowCheckPaidOps = this.state.listAccountant.some(
      (acc) => acc.Id === +receiverId,
    );
    return dataRender.map((el, i) => {
      const FullName = composeDriverName(el?.Driver);
      const idFeeByIndex = el.TransportFees;
      const isEdit = this.checkEditableField(el);
      const isPrimaryCompany = el?.TransportCompany?.IsPrimaryCompany ?? null;
      const transportCompanyWithOutCar =
        el?.TransportCompany?.PreConsignmentCode ?? "";
      const transportCompanyWithPrimaryCompany =
        el?.TractorTrailer?.Department?.Abbr ?? "";
      return {
        ...el,
        FullName,
        TransportCode: el.DriverPlanCode ? el.DriverPlanCode : "",
        TruckingNote: el.TransportCostDescription ?? el.TruckingNote,
        TransportCompany: isPrimaryCompany
          ? transportCompanyWithPrimaryCompany
          : transportCompanyWithOutCar,
        Car: el.TractorTrailer
          ? el.TractorTrailer.PrePlateNo && el.TractorTrailer.PlateNo
            ? el.TractorTrailer.PrePlateNo + "-" + el.TractorTrailer.PlateNo
            : ""
          : "",
        ConsignmentCode: el.Consignment
          ? el.Consignment.ConsignmentCode
            ? el.Consignment.ConsignmentCode
            : ""
          : "",
        CustomerName: el?.Consignment?.Customer?.CustomerName ?? "",
        RouteCost: this.getRoute(el.Routes),
        ContNo: this.getContNo(el.ContSerialNo1, el.ContSerialNo2),
        FeeName: el.TransportFees
          ? this.mapFieldDatatoArray(el.TransportFees, "FeeName", i)
          : null,
        OpsCheck: el.TransportFees
          ? el.TransportFees.map((f, i) =>
              exportExcel ? (
                f.TypeId === PHI_CHI_TRA_HO && isShowCheckPaidOps ? (
                  f.PaidByOPS ? (
                    "X"
                  ) : (
                    ""
                  )
                ) : (
                  ""
                )
              ) : (
                <div className="text-center" key={i}>
                  {f.TypeId === PHI_CHI_TRA_HO && isShowCheckPaidOps ? (
                    <Checkbox
                      checked={f.PaidByOPS}
                      onChange={() => this.onUpdatePaidByOps(f, el)}
                    />
                  ) : (
                    ""
                  )}
                </div>
              ),
            )
          : null,

        Date: el.TransportFees
          ? this.mapFieldDatatoArray(el.TransportFees, "Date", i)
          : [],
        // Description: el.TransportFees ? this.mapFieldDatatoArray(el.TransportFees, 'Description') : [],
        // CollectionFee: el.TransportFees
        //   ? this.mapFieldDatatoArray(
        //       el.TransportFees.filter((el) => {
        //         return el.TypeId === THU_CUOC_LAI_XE_PHI_THU;
        //       }),
        //       'Price',
        //       i
        //     )
        //   : [],
        // CostFee: el.TransportFees
        //   ? this.mapFieldDatatoArray(
        //       el.TransportFees.filter((el) => {
        //         return el.TypeId === THU_CUOC_LAI_XE_PHI_CHI;
        //       }),
        //       'Price',
        //       i
        //     )
        //   : [],
        FeeType: el.TransportFees
          ? this.mapFieldDatatoArray(el.TransportFees, "FeeType", i)
          : [],

        STT: nextProps
          ? i +
            1 +
            parseInt(nextProps.pagination.pageSize) *
              (nextProps.pagination.pageNo - 1)
          : i + 1,
        actions: this.renderActions(el),

        Ticket: exportExcel ? (
          "X"
        ) : (
          <React.Fragment>
            <div className="w-100 text-center button-action">
              <input
                onChange={(e) => this.handleChangeElectronicTicket(e, el)}
                type="checkbox"
                name="ElectronicTicket"
                defaultChecked={el?.ElectronicTicket}
                style={{ width: "50%", height: 20, zIndex: 2 }}
              ></input>
            </div>
          </React.Fragment>
        ),
        Price: el.TransportFees
          ? this.mapFieldDatatoArray(el.TransportFees, "Price", i).map(
              (item, j) => {
                const result =
                  el.TransportFees[j].TypeId === PHI_CHI_LAI_XE_TYPE ||
                  el.TransportFees[j].TypeId ===
                    PHI_PHU_CAP_DE_XUAT_LAI_XE_TYPE ? (
                    <ContentEditable
                      key={j}
                      id={`price${j}`}
                      className={
                        !isEdit
                          ? "edit-content fomat_currency"
                          : "fomat_currency"
                      }
                      html={item !== "" ? fommatCurrency(item.toString()) : "0"}
                      onChange={(e) =>
                        this.handleChangeFeeItem(
                          idFeeByIndex[j].Id,
                          "TotalMoney",
                          e,
                          j,
                          i,
                        )
                      }
                      onKeyDown={(e) => this.handelOnPressFeeItem(e, j)}
                      disabled={isEdit}
                    />
                  ) : item !== "" ? (
                    fommatCurrency(item.toString())
                  ) : (
                    "0"
                  );
                return exportExcel ? (item ?? 0) : result;
              },
            )
          : [],
        Description: el.TransportFees
          ? this.mapFieldDatatoArray(el.TransportFees, "Description", i).map(
              (item, j) => {
                const result = (
                  <ContentEditable
                    key={j}
                    id={`description${j}`}
                    html={item ?? ""}
                    onChange={(e) =>
                      this.handleChangeFeeItem(
                        idFeeByIndex[j].Id,
                        "Description",
                        e,
                        j,
                        i,
                      )
                    }
                    onKeyDown={(e) => this.handelOnPressFeeItem(e, j)}
                    disabled={isEdit}
                    className="edit-content"
                  />
                );
                return exportExcel ? (item ?? "") : result;
              },
            )
          : [],
        PriceForCalTotal: el?.TransportFees?.reduce(
          (pre, next) => pre + (next?.TotalMoney ?? 0),
          0,
        ),
        PriceContract: el.TransportFees
          ? this.mapFieldDatatoArray(el.TransportFees, "PriceContract", i).map(
              (item, j) => {
                return el.TransportFees[j].TypeId === PHI_THU_LAI_XE_TYPE ? (
                  <ContentEditable
                    key={j}
                    id={`priceContract${j}`}
                    className={
                      !isEdit ? "edit-content fomat_currency" : "fomat_currency"
                    }
                    html={item !== "" ? fommatCurrency(item.toString()) : "0"}
                    onChange={(e) =>
                      this.handleChangeFeeItem(
                        idFeeByIndex[j].Id,
                        "TotalContractMoney",
                        e,
                        j,
                        i,
                      )
                    }
                    onKeyDown={(e) => this.handelOnPressFeeItem(e, j)}
                    disabled={isEdit}
                  />
                ) : item !== "" ? (
                  fommatCurrency(item.toString())
                ) : (
                  "0"
                );
              },
            )
          : [],
        Behaft:
          el.AdvancePayment || el.AdvancePayment === 0
            ? fommatCurrency(el.AdvancePayment)
            : "",
        Settlement: this.calculateSettlement(el),
        GoodType: el?.GoodsCategory?.GoodsCategoryName ?? "",
        Status: nextProps ? (
          <>
            {" "}
            <Select
              defaultValue={{
                value: el?.PaymentStatus?.Id,
                label: el?.PaymentStatus?.StatusName ?? "Chưa xác định",
              }}
              options={this.props.status}
              onChange={(value) => {
                this.onHandleSubmit({ ...el, PaymentStatusId: value });
              }}
            />
          </>
        ) : (
          (el?.PaymentStatus?.StatusName ?? "Chưa xác định")
        ),
        IsReceiveRecords:
          el.IsReceiveRecords !== undefined && el.IsReceiveRecords !== null
            ? el.IsReceiveRecords === true
              ? "X"
              : ""
            : "",
        IsReceiveRecordsExport:
          el.IsReceiveRecords !== undefined && el.IsReceiveRecords !== null
            ? el.IsReceiveRecords === true
              ? "X"
              : ""
            : "",
        StatusExport: el?.PaymentStatus?.StatusName ?? "Chưa xác định",
        OtherFee: el?.OtherFee ? fommatCurrency(el?.OtherFee) : 0,
        TravelAllowance: this.getTraveAllowoance(el),
        TicketFee: el.ElectronicTicket ? 0 : fommatCurrency(el.TicketFee),
        TicketFeeCraft: el.TicketFee ?? 0,
        Suggester: (
          <Badge color={el?.CreatedFromMobile ? "warning" : "success"}>
            {el?.CreatedFromMobile ? "Lái xe đề xuất" : "Hệ thống đề xuất"}
          </Badge>
        ),
        Delete: exportExcel
          ? ""
          : el.TransportFees
            ? el.TransportFees.map((item) => this.renderDelete(item.Id))
            : [],
        PaymentCus: el.TransportFees
          ? el.TransportFees.map((item, index) => {
              const isCheck = this.state.paymentCus.find(
                (it) => it.Id === item.Id,
              )
                ? true
                : false;
              if (exportExcel) {
                return isCheck ? "X" : "";
              } else {
                return (
                  <React.Fragment key={index}>
                    <div className="w-100 text-center">
                      <input
                        onChange={(e) => {
                          this.handleChangePaymentCus(e, item, el);
                        }}
                        type="checkbox"
                        name="PaymentCus"
                        defaultChecked={isCheck}
                        style={{ width: "50%", height: 20, zIndex: 2 }}
                      ></input>
                    </div>
                  </React.Fragment>
                );
              }
            })
          : [],
        BehaftDate: el?.AdvancePaymentDate
          ? moment(el.AdvancePaymentDate).format("DD/MM/yyyy")
          : "",
        SettlementDate: el?.SettlementPaymentDate
          ? moment(el.SettlementPaymentDate).format("DD/MM/yyyy")
          : "",
        DepartureDate: formmatDateToDDMMYYYYY(el.DepartureDate),
      };
    });
  }

  getTraveAllowoance(el) {
    const otherFee = el.OtherFee ?? 0;
    const TravelAllowance = el.TravelAllowance ?? 0;
    const travelAllowanceNotOtherFee = TravelAllowance - otherFee;
    const TicketFee = el.TicketFee ?? 0;
    if (el.ElectronicTicket) {
      const result = travelAllowanceNotOtherFee - TicketFee;
      return fommatCurrency(result);
    } else {
      return fommatCurrency(travelAllowanceNotOtherFee);
    }
  }

  handleChangePaymentCus(e, item, el) {
    if (e.target.checked) {
      this.setState({
        paymentCus: [
          ...this.state.paymentCus,
          {
            ...item,
            Consignment: el.Consignment,
            ContSerialNo1: el.ContSerialNo1,
          },
        ],
      });
    } else {
      const revertPaymentCus = this.state.paymentCus.filter(
        (it) => it.Id !== item.Id,
      );
      this.setState({
        paymentCus: [...revertPaymentCus],
      });
    }
  }

  handleChangeElectronicTicket(e, item) {
    const checked = e?.target?.checked;
    const payload = {
      Id: item.Id,
      ElectronicTicket: checked,
    };
    this.props
      .UpdateElectronicTicket(payload)
      .then((res) => {
        const updatedDatasource = [...this.state.dataSource].map((data) => {
          if (data.Id === item.Id) {
            data.ElectronicTicket = checked;
            if (checked) {
              data.TravelAllowance = fommatCurrency(
                parseFloat(data.TravelAllowance.replace(/,/g, "")) -
                  data.TicketFeeCraft,
              );
              data.TicketFee = 0;
            } else {
              data.TravelAllowance = fommatCurrency(
                parseFloat(data.TravelAllowance.replace(/,/g, "")) +
                  data.TicketFeeCraft,
              );
              data.TicketFee = data.TicketFeeCraft;
            }
          }
          return data;
        });
        this.setState({ dataSource: updatedDatasource });
        //this.handleSearch();
        // if (checked) {
        //   this.toastInfo('Chọn vé thành công');
        // } else {
        //   this.toastInfo('Bỏ chọn vé thành công');
        // }
      })
      .catch((err) => {
        if (checked) {
          this.toastError("Chọn vé thất bại");
        } else {
          this.toastError("Bỏ chọn vé thất bại");
        }
      });
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  onClickEdit(item) {
    this.setState({
      modalData: item,
      isShowModalEdit: true,
      modalStatus: "edit",
    });
  }

  onClickAddingFee = (item) => {
    this.setState({
      modalData: item,
      isShowModalEdit: true,
      modalStatus: "add",
    });
  };

  handleOpenModal() {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false,
    });
  }

  handleOpenModalEdit(status, modalData) {
    this.setState({
      isShowModalEdit: !this.state.isShowModalEdit,
      modalStatus: status,
      modalData: modalData,
    });
  }

  handleCloseModalEdit() {
    this.setState({
      isShowModalEdit: false,
    });
  }

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  changePageData = (pageNo, pageSize) => {
    this.handleSearch(pageNo, pageSize);
  };

  setValueSearchAndSearch = (data) => {
    // console.log(data);
    const searchValue = {
      value: getValue(data.Car),
      PaymentStatusId: getValue(data.Status),
      CustomerName: data.CustomerName,
      ContSerialNo: data.ContNo,
      DriverPlanCode: data.TransportCode,
      ConsignmentCode: data.ConsignmentCode,
    };
    this.setState({ searchValue: searchValue }, () => {
      this.handleSearch(this.props?.pagination?.pageNo);
    });
  };
  summaryBy = ["TicketFee", "Settlement", "TravelAllowance"];

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const startDate = this.state.startDate
        ? moment(this.state.startDate)
        : moment();
      const endDate = this.state.endDate
        ? moment(this.state.endDate)
        : moment();
      const { searchValue } = this.state;
      const dataSearchDate = {
        fromDate: startDate.format("YYYY-MM-DD"),
        toDate: endDate.format("YYYY-MM-DD"),
      };

      const params = {
        ...searchValue,
        ...dataSearchDate,
        Page: 1,
        PageSize: parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      };

      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.getRouteCostFeesAll,
      );

      this.props.exportExcel({
        data: this.mapData({ dataRender: resultsAll, exportExcel: true }),
        displayColumnInfos: this.props.columnInfos,
        sheetName: `Quản lý thu chi lái xe ${startDate.format("DD/MM/YYYY")} - ${endDate.format("DD/MM/YYYY")}`,
        title: `Quản lý thu chi lái xe ${startDate.format("DD/MM/YYYY")} - ${endDate.format("DD/MM/YYYY")}`,
        companyInfo: this.props.dataItems,
        formulas: this.summaryBy?.reduce((a, v) => ({ ...a, [v]: "sum" }), {}),
      });

      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Lấy dữ liệu thất bại");
    }
  };

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  toastInfo = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, QUOTATION_LIST_NOTIFICATION_TOAST);
  };

  onClickPrintPdf() {
    const displayColumnInfos = this.props.columnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.columns);
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      this.state.dataSourceExport,
    );
    pdfMake.createPdf(docDefinition).print();
  }

  onClickDownloadPdf() {
    let date = new Date();
    const displayColumnInfos = this.props.columnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.columns);
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      this.state.dataSourceExport,
    );
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Báo cáo thu chi lái xe_${parseInt(date.getDate()) < 10 ? "0" + date.getDate() : date.getDate()}${
          parseInt(date.getMonth() + 1) < 10
            ? "0" + parseInt(date.getMonth() + 1) + ""
            : date.getMonth() + 1
        }${date.getFullYear()}.pdf`,
      );
  }

  onHandleDateChange(startDate, endDate) {
    this.setState(
      {
        startDate: startDate,
        endDate: endDate,
      },
      () => {
        this.handleSearch();
      },
    );
  }

  handleSearch = (pageNo = 1, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    const { searchValue } = this.state;
    const startDate = this.state.startDate
      ? moment(this.state.startDate)
      : moment();
    const endDate = this.state.endDate ? moment(this.state.endDate) : moment();
    const params = {
      ...searchValue,
      fromDate: startDate.format("YYYY-MM-DD"),
      toDate: endDate.format("YYYY-MM-DD"),
      Page: pageNo,
      PageSize: pageSize,
    };
    this.props.getRouteCostFees(params);
  };

  onHandleSubmit(payload) {
    const data = {
      Id: payload.Id,
      AdvancePayment: payload.AdvancePayment
        ? parseInt((payload.AdvancePayment + "").replaceAll(",", ""))
        : 0,
      PaymentStatusId: checkObjectSubmit(payload.PaymentStatusId),
      SettlementPaymentDate: payload.SettlementPaymentDate ?? null,
      AdvancePaymentDate: payload.AdvancePaymentDate ?? null,
    };
    this.props.updateDownpaymentRouteCostFee(data);
  }

  isObject(val) {
    if (val === null || val === undefined) {
      return false;
    }
    return typeof val === "object";
  }

  isPaidOps = (typeId, accountantId) =>
    accountantId && typeId === PHI_CHI_TRA_HO;

  onHandleSubmitAddFee = debounce((payload, mode) => {
    const CategoryFeeId = payload.CategoryFeeId
      ? payload.CategoryFeeId.Id
      : null;
    payload = {
      ...payload,
      FeeName: payload.CategoryFeeId?.Name ?? "",
      CategoryFeeId: CategoryFeeId,
      TotalMoney: payload.ActualTotalMoney
        ? convertToNumber(payload.ActualTotalMoney)
        : 0,
      ActualTotalMoney: payload.ActualTotalMoney
        ? convertToNumber(payload.ActualTotalMoney)
        : 0,
      TruckingPlanId: payload.Id,
      TypeId: this.isObject(payload.TypeId)
        ? payload.TypeId
          ? payload.TypeId.value
          : ""
        : payload.TypeId,
    };

    if (this.isPaidOps(payload.TypeId, payload.AccountantId)) {
      payload.PaidByOPS = true;
    }
    this.props.addFees(payload).then(() => {
      if (!this.isPaidOps(payload.TypeId, payload.AccountantId)) return;
      const StandardFeeId = this.props?.feeTypes?.find(
        (f) => f.FeeName === payload.FeeName,
      ).Id;
      const body = {
        FeeName: payload.FeeName,
        Amount: 1,
        ConsignmentId: this.state.modalData.ConsignmentId,
        Quantity: 1,
        TotalAmount: payload.TotalMoney,
        UnitPrice: payload.TotalMoney,
        FeeCategoryId: 2,
        StandardFeeId,
      };

      this.props.createPayment(body).then((res) => {
        const receiverId = localStorage.getItem("employeeInfoId");
        const newFee = res.value.data.data;
        this.props.actionConfirmPayment([
          {
            ...newFee,
            AccountantId: payload.AccountantId?.Id,
            AllowDelete: false,
            ReceiverId: +receiverId,
            PaymentStatus: true,
            TotalMoney: newFee.ActualUnitPrice,
            Price: newFee.ActualUnitPrice,
            UnitId: this.state.modalData.ContSerialNo1?.ContCategory?.UnitId,
            SettlementDate: newFee.CreatedDate,
            Amount: newFee.ActualQuantity,
          },
        ]);
      });
    });
    if (!mode) this.setState({ isShowModalEdit: false });
  }, 300);

  createPayment = async (param) => {
    await this.props.createPayment(param);
  };

  async PromisePool(createPayment, promise, concurency = 1) {
    const iterator = promise.entries();

    const workers = new Array(concurency)
      .fill(iterator)
      .map(async (iterator) => {
        for (const [index, item] of iterator) {
          await createPayment(item);
        }
      });
    await Promise.all(workers);
  }

  onHandleSubmitPaymentCus = () => {
    const promise = this.state.paymentCus.map((item) => {
      const param = {
        Amount: 1,
        Quantity: 1,
        FeeCategoryId: 7,
        StandardFeeId: null,
        OrderDate: null,
        BillBookingNo: null,
        Abbr: null,
        ConsignmentId: item.Consignment.Id,
        Content: item.FeeName,
        Price: item.TotalMoney,
        TotalMoney: item.TotalMoney,
        UnitPrice: item.TotalMoney,
        FeeName: item.FeeName,
        TotalAmount: item.ActualTotalMoney,
        ConsignmentContainerId: item?.ContSerialNo1?.Id,
        // DateImport: item.CreatedDate,
        // ModifiedDate: item.ModifiedDate,
        // InstalmentId: 3451,
        // UnitId: 4,
        // BillNo: '123',
      };
      return param;
      // await this.createPayment(param);
    });

    this.PromisePool(this.createPayment, promise, 1);

    //   Promise.all(promise)
    //     .then((res) => {
    //       this.toastInfo('Tạo thanh toán thành công');
    //     })
    //     .catch((err) => {
    //       this.toastError('Tạo thanh toán thất bại');
    //     });
  };

  onHandleSubmitUpdateFeeItem = () => {
    const { routeCostFees } = this.props;
    let arrayEditable = [];
    const dataItemHadFees = routeCostFees.filter((el) => {
      return el.TransportFees && el.TransportFees.length > 0;
    });
    for (let i = 0; i < dataItemHadFees.length; i++) {
      arrayEditable = arrayEditable.concat(dataItemHadFees[i].TransportFees);
    }

    const dataUpdate = arrayEditable.filter((el) => {
      return el.isChange === true;
    });

    this.props.updateItemRouteCostFee(dataUpdate);
  };

  handleChangeFeeItem = debounce((id, fieldName, evt, indexFee, indexArray) => {
    let value = evt.target.value;
    this.props.changeEditTableRouteCostFee(
      id,
      fieldName,
      value,
      indexFee,
      indexArray,
    );
    if (this.state.isDisplayBtnChangeEdit) {
      return;
    } else {
      this.setState({ isDisplayBtnChangeEdit: true, isDelete: false });
    }
  }, 300);

  handleValidate = (value) => {
    return checkValueField(value, 12, true);
  };

  handelOnPressFeeItem = (event, index) => {
    if (event.keyCode === 13) {
      document.getElementById(`price${index}`).blur();
      document.getElementById(`priceContract${index}`).blur();
      document.getElementById(`description${index}`).blur();
    } else if (event.keyCode === 188 || event.keyCode === 190) {
      event.preventDefault();
    }
  };

  totalFeePrice = (accumulator, currentValue) => {
    return numberOf(accumulator) + numberOf(currentValue);
  };

  renderTotalFeePrice = (array) => {
    if (array && array.length === 0) {
      return 0;
    } else {
      let result = array.map((el) =>
        el !== 0 ? (el + "").replaceAll(",", "") : 0,
      );
      let total = result.reduce(this.totalFeePrice, 0);
      return total;
    }
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="RouteCostReport"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    const { routeCostFees } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý thu chi lái xe" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              {this.state.isDisplayBtnChangeEdit || !isEmptyArray(this.state.paymentCus) ? (
                <Button
                  className="btn-primary"
                  onClick={() => {
                    if (!isEmptyArray(this.state.paymentCus)) {this.onHandleSubmitPaymentCus();}
                    if (this.props.isUpdateSubmit && this.state.isDisplayBtnChangeEdit) {
                      this.onHandleSubmitUpdateFeeItem();
                    }
                  }}
                >
                  <SaveOutlined/> Lưu
                </Button>
              ) : null}
              <CustomBtn
                disabled={this.state.disableExcel}
                disableLoading={
                  routeCostFees !== undefined && routeCostFees !== null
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
                  routeCostFees !== undefined && routeCostFees !== null
                    ? false
                    : true
                }
              >
                <FilePdfTwoTone/>
              </Button>
              <Tooltip>
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickPrintPdf()}
                  disabled={
                    routeCostFees !== undefined && routeCostFees !== null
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
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderFormEditData() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalEdit}
                toggle={() => this.handleOpenModalEdit("create")}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModalEdit("create")}>
                  {this.state.modalStatus === "edit"
                    ? "Cập nhật tiền tạm ứng phí đi đường"
                    : "Thêm phí"}
                </ModalHeader>
                <ModalBody>
                  {this.state.modalStatus === "edit" ? (
                    <FormEdit
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalEdit()}
                      onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    />
                  ) : (
                    <FormAddingFee
                      modalStatus={this.state.modalStatus}
                      defaultValue={this.state.modalData}
                      handleCloseModal={() => this.handleCloseModalEdit()}
                      onHandleSubmit={(payload, type = false) =>
                        this.onHandleSubmitAddFee(payload, type)
                      }
                      accountants={normalizeToOptions(
                        this.props.accountants,
                        composeDriverName,
                      )}
                      listAccountant={this.state.listAccountant}
                    />
                  )}
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderFormAddData() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal()}>
                  Thêm mới dữ liệu phí đi đường
                </ModalHeader>
                <ModalBody>
                  <MyFormAddRouteCostFee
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

  mapValueDisplayDocument = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "TransportCode":
        return data.DriverPlanCode ? data.DriverPlanCode : "";
      case "TransportCompany": {
        const isPrimaryCompany =
          data?.TransportCompany?.IsPrimaryCompany ?? null;
        const transportCompanyWithOutCar =
          data?.TransportCompany?.PreConsignmentCode ?? "";
        return isPrimaryCompany
          ? data.TractorTrailer
            ? data.TractorTrailer.Department
              ? data.TractorTrailer.Department.Abbr
              : ""
            : ""
          : transportCompanyWithOutCar;
      }
      case "Car":
        return data.TractorTrailer
          ? data.TractorTrailer.PrePlateNo && data.TractorTrailer.PlateNo
            ? data.TractorTrailer.PrePlateNo + "-" + data.TractorTrailer.PlateNo
            : ""
          : "";
      case "ConsignmentCode":
        return data.Consignment
          ? data.Consignment.ConsignmentCode
            ? data.Consignment.ConsignmentCode
            : ""
          : "";
      case "CustomerName":
        return data.Consignment
          ? data.Consignment.Customer
            ? data.Consignment.Customer.CustomerName
              ? data.Consignment.Customer.CustomerName
              : ""
            : ""
          : "";
      case "RouteCost":
        return this.getRoute(data.Routes);
      case "GoodType":
        return data.GoodsCategory
          ? data.GoodsCategory.GoodsCategoryName
            ? data.GoodsCategory.GoodsCategoryName
            : ""
          : "";
      case "ContNo":
        return this.getContNo(data.ContSerialNo1, data.ContSerialNo2);
      case "Behaft":
        return data.AdvancePayment || data.AdvancePayment === 0
          ? fommatCurrency(data.AdvancePayment)
          : "";
      case "Settlement": {
        const settlement = this.calculateSettlement(data);
        return settlement;
        // let arrCostFee =
        //   data.TransportFees.length > 0
        //     ? data.TransportFees.filter((el) => {
        //         return el.TypeId === THU_CUOC_LAI_XE_PHI_CHI;
        //       })
        //     : [];
        // let arrCollectionFee =
        //   data.TransportFees.length > 0
        //     ? data.TransportFees.filter((el) => {
        //         return el.TypeId === THU_CUOC_LAI_XE_PHI_THU;
        //       })
        //     : [];
        // let totalCostFee =
        //   arrCostFee.length === 0
        //     ? 0
        //     : this.renderTotalFeePrice(
        //         arrCostFee.map((el) => {
        //           return fommatCurrency(el.TotalMoney);
        //         })
        //       );
        // let totalCollectionFee =
        //   arrCollectionFee.length === 0
        //     ? 0
        //     : this.renderTotalFeePrice(
        //         arrCollectionFee.map((el) => {
        //           return fommatCurrency(el.TotalMoney);
        //         })
        //       );
        // let downpaymentFee = data.AdvancePayment ? data.AdvancePayment : 0;
        // return fommatCurrency(parseInt(totalCollectionFee) + parseInt(downpaymentFee) - parseInt(totalCostFee));
      }

      case "Sign":
        return "";
      case "Note":
        return "";
      default:
        return value !== undefined && value !== null ? value : "";
    }
  };

  fillRowSpan(data, columns, index) {
    const result = [];
    const height = data.TransportFees.length;
    for (let i = 0; i < height; i++) {
      result[i] = [];
      columns.forEach((column, columnIndex) => {
        if (columnIndex === 9) {
          const value =
            data.TransportFees[i] && data.TransportFees[i].FeeName
              ? data.TransportFees[i].FeeName
              : "";
          result[i].push(value);
        } else if (columnIndex === 10) {
          const value =
            data.TransportFees[i] && data.TransportFees[i].TypeId
              ? data.TransportFees[i].TypeId === 1
                ? "Phí thu"
                : "Phí chi"
              : "";
          result[i].push(value);
        } else if (columnIndex === 11) {
          const value =
            data.TransportFees[i] && data.TransportFees[i].TotalMoney
              ? fommatCurrency(data.TransportFees[i].TotalMoney)
              : "";
          result[i].push(value);
        } else if (columnIndex === 12) {
          const value =
            data.TransportFees[i] && data.TransportFees[i].TotalContractMoney
              ? fommatCurrency(data.TransportFees[i].TotalContractMoney)
              : "";
          result[i].push(value);
        } else if (columnIndex === 13) {
          const value = data.TransportFees[i]
            ? convertTimeToDateTimeString(data.TransportFees[i].CreatedDate)
            : "";
          result[i].push(value);
        }

        // else if (columnIndex === 16) {
        //   const value = data.TransportFees[i] ? data.TransportFees[i].SerialNo : '';
        //   result[i].push(value);
        // }
        else {
          if (0 === i) {
            const value = this.mapValueDisplayDocument(
              data[column.index],
              column.index,
              index,
              data,
            );
            result[i].push({
              text: value,
              rowSpan: data.TransportFees.length,
            });
          } else {
            result[i].push("");
          }
        }
      });
    }
    return result;
  }

  createTableDataDataSet = (arr, type, tableIndex) => {
    const result = [];
    arr.forEach((data, index) => {
      if (2 === type) {
        const consignmentResult = this.fillRowSpan(
          data,
          columnValue,
          tableIndex + index,
          type,
        );
        result.push(...consignmentResult);
      } else {
        const normalResult = columnValue.map((column) => {
          const itemArray = data[column.index];
          return {
            text: this.mapValueDisplayDocument(
              Array.isArray(data[column.index])
                ? itemArray[0]
                : data[column.index],
              column.index,
              index,
              data,
            ),
          };
        });
        result.push(normalResult);
      }
    });
    return result;
  };

  createPdfColumnsDataSet(displayColumnsHierachy) {
    return displayColumnsHierachy.map((displayColumns) => {
      return displayColumns.map((column, index) => {
        const span = {};
        if (column.colSpan) {
          span.colSpan = column.colSpan;
        }
        if (column.rowSpan) {
          span.rowSpan = column.rowSpan;
        }
        // if (index !== displayColumns.length - 1) {
        //   span.width = '%';
        // }
        // else {
        //   span.width = {wpx: column.Size}
        // }

        return {
          text: column.label,
          alignment: "center",
          width: { wpx: column.Size },
          bold: true,
          fillColor: "#EEEEEE",
          color: "black",
          background: "#EEEEEE",
          ...span,
        };
      });
    });
  }

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = null;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
        Price: report.TransportFees
          ? this.mapFieldDatatoArray(report.TransportFees, "Price", index).map(
              (el, j) => {
                return el;
              },
            )
          : [],
        PriceContract: report.TransportFees
          ? this.mapFieldDatatoArray(
              report.TransportFees,
              "PriceContract",
              index,
            ).map((el, j) => {
              return el;
            })
          : [],
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);

      // data = reports.map((report) => {
      //   return displayColumnInfos.map((column) => {
      //     const text =
      //       mapReport && mapReport[column.index] && mapReport[column.index].name !== splitByComma.name
      //         ? mapReport[column.index](report[column.index])
      //         : report[column.index];
      //     if (!text) {
      //       return { text: '' };
      //     }
      //     return text;
      //   });
      // });
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

  createDocDefinition(displayColumnInfos, displayColumnsHierachy, reports) {
    let { dataItems } = this.props;
    // use new export pdf component in export util
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    const startDate = this.state.startDate
      ? moment(this.state.startDate)
      : moment();
    const endDate = this.state.endDate ? moment(this.state.endDate) : moment();
    // const dataRender = routeCostFees ? routeCostFees : [];
    // const dataWithManyDetail = dataRender.filter((el) => {
    //   return el.TransportFees.length > 1;
    // });
    // const dataHasOneDetail = dataRender.filter((el) => {
    //   return el.TransportFees.length === 1 || el.TransportFees.length === 0;
    // });
    // const arrHasOneDetail = this.createTableDataDataSet(dataHasOneDetail, 1, 0);
    // const arrHasManyDetail = this.createTableDataDataSet(dataWithManyDetail, 2, arrHasOneDetail.length);

    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, ""),
        { text: "BÁO CÁO THU CHI LÁI XE ", style: "header" },
        {
          text: `${startDate.format("DD/MM/YYYY")} - ${endDate.format("DD/MM/YYYY")}`,
          alignment: "center",
          margin: [0, 0, 0, 5],
          italics: true,
        },
        {
          style: "tableExample",
          table: {
            fontSize: 11,
            // widths: [30, "*", 100, "*", "*", "*", "*", "*", 50, 100, 100, 150],
            // body: [columnHeader, columnSubHeader, ...arrHasOneDetail, ...arrHasManyDetail]
            body: [...columns, ...data],
          },
        },
        {
          text: "Ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {},
    };
    return docDefinition;
  }

  renderSearchAddForm() {
    return (
      <Row className="align-items-center mb-1">
            <Col lg={3} md={4} sm={12}>
              <Select
                value={[{ value: 0, label: "Ngày xe đi" }]}
                options={[{ value: 0, label: "Ngày xe đi" }]}
              />
            </Col>
            <Col lg={8} md={8} sm={12}>
              <InputGroup>
                <InputGroupAddon addonType="prepend">
                  <InputGroupText>
                    <i className="fa fa-calendar"></i>
                  </InputGroupText>
                </InputGroupAddon>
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
                  onFocusChange={(focusedInput) =>
                    this.setState({ focusedInput })
                  }
                  isOutsideRange={(day) => {
                    const now = moment();
                    const oneYearAgo = moment().subtract(1, "years");
                    // const isFutureDay = day.isAfter(now, 'day');
                    const isPastOfOneYearAgo = day.isBefore(
                      oneYearAgo,
                      "day",
                    );
                    return isPastOfOneYearAgo;
                  }}
                  displayFormat="DD/MM/YYYY"
                  enableOutsideDays
                  showClearDates
                  minimumNights={0}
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
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderActions = (item) => {
    return (
      <div className="action-btn">
        <Button
          className="button-action"
          disabled={item?.PaymentStatusId === PAYMENT_STATUS.PAID}
          onClick={() => this.onClickAddingFee(item)}
        >
          <PlusOutlined/>
        </Button>
        <Button
          className="button-action"
          disabled={item?.PaymentStatusId === PAYMENT_STATUS.PAID}
          onClick={() => this.onClickEdit(item)}
        >
          <EditOutlined/>
        </Button>
      </div>
    );
  };

  mapFieldDatatoArray = (array, fieldName) => {
    if (array && array.length > 0) {
      switch (fieldName) {
        case "FeeName": {
          let feeNames = array.map((el) => {
            return el.FeeName ? el.FeeName : "";
          });
          return feeNames;
        }
        case "Price": {
          let unitPrice = array.map((el) => {
            return el.TotalMoney
              ? formatNumberToReadableString(el.TotalMoney)
              : 0;
          });
          return unitPrice;
        }
        case "PriceContract": {
          let unitPriceContract = array.map((el) => {
            return el.TotalContractMoney
              ? formatNumberToReadableString(el.TotalContractMoney)
              : 0;
          });
          return unitPriceContract;
        }
        case "Date": {
          let date = array.map((el) => {
            return el.CreatedDate
              ? convertTimeToDateTimeString(el.CreatedDate)
              : "";
          });
          return date;
        }
        case "FeeType": {
          let feeType = array.map((el) => {
            return el.TypeId ? (el.TypeId === 1 ? "Phí thu" : "Phí chi") : "";
          });
          return feeType;
        }
        case "Description": {
          let descriptions = array.map((el) => {
            return el.Description ? el.Description : "";
          });
          return descriptions;
        }

        default:
          return [];
      }
    } else {
      return [];
    }
  };

  getRoute = (arr) => {
    if (arr && arr.length === 0) {
      return "";
    } else {
      const startingPoint = arr[0]
        ? arr[0].StartingPoint
          ? arr[0].StartingPoint.Address
          : ""
        : "";
      const destination = arr[0]
        ? arr[0].Destination
          ? " - " + arr[0].Destination.Address
          : ""
        : "";
      const route = startingPoint + destination;
      return route;
    }
  };

  getContNo = (cont1, cont2) => {
    const contFirst = cont1
      ? cont1.ContSerialNo && cont1.ContCategory
        ? cont1.ContSerialNo + " (" + cont1.ContCategory.Abbr + ")"
        : ""
      : "";
    const contSecond = cont2
      ? cont2.ContSerialNo && cont2.ContCategory
        ? " , " + cont2.ContSerialNo + " (" + cont2.ContCategory.Abbr + ")"
        : ""
      : "";
    return contFirst + "" + contSecond;
  };

  checkEditableField = (item) => {
    let result =
      item?.PaymentStatusId === PAYMENT_STATUS.PAID || item?.TypeId === 8;
    return result;
  };

  calculateCollectedMoney(item) {
    const collectedFees =
      item?.TransportFees?.filter(
        (fee) => fee.TypeId === THU_CUOC_LAI_XE_PHI_THU,
      )?.map((fee) => parseFloat(fee.TotalContractMoney)) ?? [];
    const collectedMoney = sum(...collectedFees);
    return collectedMoney;
  }

  calculateSpentMoney(item) {
    const spentFees =
      item?.TransportFees?.filter(
        (fee) =>
          fee.TypeId === THU_CUOC_LAI_XE_PHI_CHI ||
          fee.TypeId === PHI_PHU_CAP_DE_XUAT_LAI_XE_TYPE,
      )?.map((fee) => parseFloat(fee.TotalMoney)) ?? [];
    const collectedMoney = sum(...spentFees);
    return collectedMoney;
  }

  calculateSettlement(item) {
    const collectedMoney = this.calculateCollectedMoney(item);
    const spentMoney = this.calculateSpentMoney(item);
    const advancePayment = item.AdvancePayment;
    const TravelAllowance = this.getTraveAllowoance(item);
    const settlementNum =
      numberOf(collectedMoney) +
      numberOf(advancePayment) -
      numberOf(spentMoney) -
      numberOf(TravelAllowance);

    const settlement = formatNumberToReadableString(settlementNum);

    return settlement;
  }

  onClickDelete(Id) {
    this.props
      .actionDeleteTransPortFee(Id)
      .then((res) => {
        this.handleSearch();
        this.toastInfo("Xóa phí thành công");
      })
      .catch((err) => {
        this.toastError("Xóa phí thất bại");
      });
  }

  renderDelete(Id) {
    return (
      <div className="text-center button-action">
        <DeletePopConfirm
          onOk={() => this.onClickDelete(Id)}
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
      </div>
    );
  }

  renderTableData() {
    const { loading } = this.props;
    const { routeCostFees } = this.props;
    const { listCar } = this.props;
    const listSparepartRender = listCar
      ? listCar.map((el) => {
          return {
            value: el.Id,
            label: el.PrePlateNo + "-" + el.PlateNo,
          };
        })
      : [];
    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          keepPositionWhenChangeData
          ref={this.table}
          id={`dataRouteCostFee`}
          dataSource={this.state.dataSource}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={`${styleWithScrollTableV2("max-content-carmanage")} tableScroll_maxV2`}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            Car: { options: listSparepartRender, isNotMulti: true },
            Status: { options: this.props.status, isNotMulti: true },
            CustomerName: "input",
            ContNo: "input",
            TransportCode: "input",
            ConsignmentCode: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: aggregationsSummaryByDisplayColumnInfos(
              this.props.columns,
              "sum",
              {
                Price: "PriceForCalTotal",
              },
            ),
          }}
          columnsFixed={2}
          striped
        />
      </React.Fragment>
    );
  }

  onHandleOps = () => {
    const { feeTypes } = this.props;
    const { currentTransportFees, AccountantId } = this.state;
    const StandardFeeId = feeTypes.find(
      (f) => f.FeeName === currentTransportFees.FeeName,
    ).Id;
    const payload = {
      FeeName: currentTransportFees.FeeName,
      Amount: 1,
      ConsignmentId: currentTransportFees.ConsignmentId,
      Quantity: 1,
      TotalAmount: currentTransportFees.TotalMoney,
      UnitPrice: currentTransportFees.TotalMoney,
      FeeCategoryId: 2,
      StandardFeeId,
    };
    this.props
      .createPayment(payload)
      .then((res) => {
        const receiverId = localStorage.getItem("employeeInfoId");
        const newFee = res.value.data.data;
        this.props
          .actionConfirmPayment([
            {
              ...newFee,
              AccountantId: AccountantId?.Id,
              AllowDelete: false,
              ReceiverId: +receiverId,
              PaymentStatus: true,
              TotalMoney: newFee.ActualUnitPrice,
              Price: newFee.ActualUnitPrice,
              SettlementDate: newFee.CreatedDate,
              UnitId: currentTransportFees.UnitId,
              Amount: newFee.ActualQuantity,
            },
          ])
          .then(() => {
            toast.info("Cập nhật thành công");
            this.props
              .updateTransportFeePaidByOPS({
                Id: currentTransportFees.Id,
                PaidByOPS: true,
              })
              .then(() => {
                this.handleSearch(this.props?.pagination?.pageNo);
              })
              .catch(() => toast.error("Cập nhật thất bại"));
            this.setState({
              modalVisible: false,
              paramsOps: {},
            });
          })
          .catch(() => {
            toast.error("Cập nhật thất bại");
          });
      })
      .catch(() => {
        toast.error("Cập nhật thất bại");
      });
  };

  renderModalHandleOps() {
    const { modalVisible } = this.state;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                isOpen={modalVisible}
                toggle={() =>
                  this.setState({
                    modalVisible: !modalVisible,
                    AccountantId: null,
                  })
                }
                className={"modal-primary modal-lg"}
              >
                <ModalHeader
                  toggle={() =>
                    this.setState({
                      modalVisible: !modalVisible,
                      AccountantId: null,
                    })
                  }
                >
                  Lựa chọn thanh toán Ops
                </ModalHeader>
                <ModalBody>
                  <div>
                    <label>Chọn người giao</label>
                    <Select
                      id="paymentSelect"
                      placeholder={"Chọn người giao"}
                      options={normalizeToOptions(
                        this.props.accountants,
                        composeDriverName,
                      )}
                      onChange={(value) =>
                        this.setState({ AccountantId: value })
                      }
                      //value={this.state.accountantForPayment}
                      isClearable
                    />
                  </div>
                </ModalBody>
                <ModalFooter>
                  <FormGroup className="submitSection">
                    <Button
                      className="submitBtn float-right"
                      type="submit"
                      disabled={!this.state.AccountantId}
                      color="success"
                      onClick={this.onHandleOps}
                    >
                      <i className="fa fa-save"></i>&nbsp; Lưu
                    </Button>
                  </FormGroup>
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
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
                {this.renderModalHandleOps()}
                {this.renderSearchAddForm()}
                {this.renderTableData()}
                {this.renderPagination()}
                {this.renderFormEditData()}
                {this.renderFormAddData()}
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
  routeCostFees: state.routeCostFeeStore.routeCostFees,
  loading:
    state.routeCostFeeStore.loading ||
    state.settingInfoStore.loading ||
    state.setupDialogStore.loading,
  pagination: state.routeCostFeeStore.pagination,
  typeMessage: state.routeCostFeeStore.typeMessage,
  message: state.routeCostFeeStore.message,
  isShowMessage: state.routeCostFeeStore.isShowMessage,
  isSearch: state.routeCostFeeStore.isSearch,
  isCloseModal: state.routeCostFeeStore.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  isUpdateSubmit: state.routeCostFeeStore.isUpdateSubmit,
  columns: state.setupDialogStore.displayColumns,
  listCar: state.repairReportStore.listCar,
  reload: state.routeCostFeeStore.reload,
  accountants: state.employeesReducer.accountant,
  employees: state.employeesReducer.listAll,
  feeTypes: state.downPaymentOrder.listFeeType,
  columnInfos: state.setupDialogStore.displayColumnInfos.map((column) => {
    const styledColumn = column;
    if (column.index === "IsReceiveRecords") {
      styledColumn.bodyClassName = "text-center";
    }
    return styledColumn;
  }),
  status: normalizeToOptions(
    state.statusInfoStore.transportCostFeeStatusWithDriverAction,
    "StatusName",
  ),
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    getRouteCostFees: (startDate) => dispatch(getRouteCostFees(startDate)),
    getRouteCostFeesAll: (params) => dispatch(getRouteCostFeesAll(params)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    getAllCarFiler: () => dispatch(getAllCarFiler()),
    getSettingInfoByGroupId: (id) => {
      dispatch(getSettingInfoByGroupId(id));
    },
    updateDownpaymentRouteCostFee: (payload) =>
      dispatch(updateDownpaymentRouteCostFee(payload)),
    updateItemRouteCostFee: (payload) =>
      dispatch(updateItemRouteCostFee(payload)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    UpdateElectronicTicket: (payload) =>
      dispatch(actionUpdateElectronicTicket(payload)),
    changeEditTableRouteCostFee: (id, fieldName, value, index, indexArray) => {
      dispatch(
        changeEditTableRouteCostFee(id, fieldName, value, index, indexArray),
      );
    },
    addFees: (payload) => dispatch(actionAddingFees(payload)),
    actionDeleteTransPortFee: (Id) => dispatch(actionDeleteTransPortFee(Id)),
    createPayment: (payload) => dispatch(actionCreatePayment(payload)),
    getEmployeesByPosition: (Id) => dispatch(getEmployeesByPosition(Id)),
    getFeeType: (Id) => dispatch(getFeeType(Id)),
    actionConfirmPayment: (payload) => dispatch(actionConfirmPayment(payload)),
    updateTransportFeePaidByOPS: (payload) =>
      dispatch(updateTransportFeePaidByOPS(payload)),
    actionGetStatusFeeFollowByDriver: (payload) =>
      dispatch(actionGetStatusFeeFollowByDriver(payload)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(RouterCostReport);
