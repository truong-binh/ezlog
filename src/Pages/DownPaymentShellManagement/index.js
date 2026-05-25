import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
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
  Table,
} from "reactstrap";
import {
  exportExcel,
  getSettingInfoByGroupId,
  getWorkGroupByUser,
  updateShowAlert,
} from "actions";
import {
  actionCreateAccounting,
  createAdvance,
} from "actions/accounting/advanceManagement";
import {
  actionSearch,
  actionSearchAll,
  getListDataPerpage,
  getSummary,
  updateData,
} from "actions/downpaymentShellManagement";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  formatNumberToReadableString,
  numberOf,
  valueOf,
} from "commons/MathUtils";
import {
  createTableDocToPdfCustomer,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils";
import { fommatCurrency } from "commons/ValidateEditable";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { tableScroll } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { styleExportFile } from "Pages/AprrovalManagement/styles/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { ViewPort } from "views/ViewPort";
import WarningBadge from "views/WarningBadge";

import { EditOutlined, FilePdfTwoTone, InfoCircleOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';
import MyForm from "./form/form";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./style.css";
import { Tooltip } from "antd";

const MANAGER = 9;

// import { formatNumberToReadableString, numberOf, readNumber } from '../../commons/MathUtils.js';

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
// const OnTimeWarning = {
//   type: 'success',
//   text: 'Đúng hạn'
// }
// const OutOfDateWarning = {
//   type: 'danger',
//   text: 'Quán hạn'
// }
// const DueWarning = {
//   type: 'warning',
//   text: 'Sắp dến hạn/ Đến hạn'
// }
// const OutOfDateProcessWarning = {
//   type: 'dark',
//   text: 'Quá hạn xử lý'
// }
// const DeadlineField = ['DemurrageDeadline', 'StorageDeadline', 'ContainerReturnDeadline']

const TITLE_EDIT_FORM = "Cập nhật thông tin tiền tạm ứng cược vỏ";
const TITLE_CREATE_FORM = "Thêm mới thông tin tiền tạm ứng cược vỏ";
const aggregations = [
  { index: "Quantity", func: "sum" },
  { index: "TotalAmount", func: "sum" },
  { index: "ActualTotalAmount", func: "sum" },
  { index: "BetCollection", func: "sum" },
  { index: "MoneyArising", func: "sum" },
  { index: "Diff", func: "sum" },
];

class DownPaymentShellManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      modelDetail: {},
      listPerPage: [],
      searchValue: "",
      isShowModalSetup: false,
      search: {
        month: moment().format("YYYY-MM"),
        textSearch: "",
        fromDate: moment().subtract(2, "M"),
        toDate: moment(),
      },
      aggregateColumns: [],
      searchParams: {},
      excelPayload: null,
      disableExcel: false,
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    const userId = localStorage.getItem("userId");
    this.props.getWorkGroupByUser(userId);
    this.props.fetchSetupDialogColumns("DepositShell");
    this.props.getSettingInfoByGroupId(2);
    this.onSearchData();
    this.props.getSummary();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
    if (!this.props.reload && nextProps.reload) {
      this.onSearchData();
      this.props.getSummary();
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

  extractSearchParams(
    searchParams = this.state.searchParams,
    searchDate = this.state.search,
  ) {
    const params = {
      ...searchParams,
      fromDate: searchDate.fromDate
        ? moment(searchDate.fromDate).format("YYYY-MM-DD")
        : "",
      toDate: searchDate.toDate
        ? moment(searchDate.toDate).format("YYYY-MM-DD")
        : "",
    };
    this.setState({ excelPayload: params });

    return params;
  }

  changePageData = (pageNo, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    const searchParams = this.extractSearchParams();
    this.props.actionSearch(searchParams, pageNo, pageSize);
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

  onHandleSubmit(payload) {
    const { modalData } = this.state;
    const employeeId =
      payload.EmployeeId !== null
        ? typeof payload.EmployeeId === "object"
          ? parseInt(payload.EmployeeId.value)
          : parseInt(payload.EmployeeId)
        : null;

    const depositStatus =
      payload.DepositStatus !== null
        ? typeof payload.DepositStatus === "object"
          ? parseInt(payload.DepositStatus.value)
          : parseInt(payload.DepositStatus)
        : null;
    const BetCollection = valueOf(payload.BetCollection);
    const Collection = valueOf(payload.Collection);
    const TotalAmount = valueOf(payload.TotalAmount);
    const MoneyArising = valueOf(payload.MoneyArising);
    const BetCollectionReceiverId =
      typeof payload.BetCollectionReceiverId === "object"
        ? (payload.BetCollectionReceiverId?.Id ?? null)
        : (payload.BetCollectionReceiverId ?? null);
    const PaymentMethodId =
      typeof payload.PaymentMethodId === "object"
        ? payload.PaymentMethodId?.value
        : (payload.PaymentMethodId ?? "");
    const payloadEdit = {
      ...payload,
      Id: modalData.ConsignmentId,
      EmployeeId: employeeId,
      DepositStatus: depositStatus,
      BetCollection,
      TotalAmount,
      MoneyArising,
      BetCollectionReceiverId,
      PaymentMethodId: PaymentMethodId,
      //   ReturnContainerYard: payload.ReturnContainerYard
      //     ? payload.ReturnContainerYard
      //     : null,
    };
    const payloadCreate = {
      ...payload,
      Content: "Hoàn ứng vỏ",
      ReceiverId: BetCollectionReceiverId,
      AccountantId: employeeId,
      OrderDate: payload.ExecutionDate,
      Price: Collection,
      ModifiedDate: moment().format(),
      TravelType: 2,
      PaymentStatus: true,
      DateImport: moment().format(),
      TotalMoney: Collection,
      Amount: 1,
      Description: payload.Note ?? "",
    };
    let payloadCreateAccounting = {
      ...payload,
      Content: "Hoàn ứng vỏ",
      ReceiverId: BetCollectionReceiverId,
      AccountantId: null,
      Price: Collection,
      ModifiedDate: moment().format(),
      PaymentStatus: true,
      DateImport: moment().format(),
      TotalMoney: Collection,
      Mode: 1,
      TravelType: 3,
      Description: payload.Note ?? "",
    };

    this.props.updateData(payloadEdit).then((res) => {
      if (BetCollectionReceiverId && employeeId) {
        // tiền mặt 1; ck 2
        // tiền mặt: thêm số tiền người nhận vào quỹ
        // ck: số tiền nhận = 0 , note = ck + số tiền
        if (PaymentMethodId === 1) {
          payloadCreateAccounting = {
            ...payloadCreateAccounting,
            ConsigmentCode: payload.ConsignmentCode,
            Description: ``,
          };
          this.props.createAccounting(payloadCreateAccounting);
        } else {
          payloadCreateAccounting = {
            ...payloadCreateAccounting,
            ConsigmentCode: payload.ConsignmentCode,
            TotalMoney: 0,
            Amount: 0,
            Description: `ck ${fommatCurrency(Collection)}`,
          };
          this.props.createAccounting(payloadCreateAccounting);
        }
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

  handleCloseModalSetup() {
    this.setState({
      isShowModalSetup: false,
    });
  }

  renderDateDisplay = (date) => {
    if (date === null || date === undefined) {
      return;
    } else {
      let result = formmatDateToDDMMYYYYY(date);
      return result;
    }
  };

  renderActions(item) {
    const isManager = this.props.WorkGroups.map((item) => item.Id).includes(
      MANAGER,
    );
    return (
      <React.Fragment>
        <div className="action-btn">
          <Link
            to={{
              pathname: `/accounting/down-payment-shell-management/${item.ConsignmentId}/${item.ConsignmentCode}`,
            }}
          >
            <Button className="button-action">
              <InfoCircleOutlined/>
            </Button>
          </Link>
          {!(item.DepositStatus === 16 && this.props.IsAdmin !== "true") ||
          isManager && (
            <Button
              className="button-action"
              onClick={() => this.onClickEdit(item)}
            >
              <EditOutlined/>
            </Button>
          )}
        </div>
      </React.Fragment>
    );
  }

  onClickPrint = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  };
  onClickDownloadPdf = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value}_${moment().format("DD-MM-YYYY")}.pdf`,
      );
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
      span: { bold: false, fontSize: 10, color: "black" },
      a: "",
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
    };
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key}TableData`,
      defaultStyle,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: `THÔNG TIN ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toUpperCase()}`,
          style: "header",
        },
        ...table,
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        { text: "Người lập phiếu", style: "author" },
      ],
      styles: styleExportFile,
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    return docDefinition;
  }

  exportExel = async (page = 1, pageSize = 500) => {
    // downloadExcel(
    //   `${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key}TableData`,
    //   `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toLowerCase()}.xlsx`,
    //   'Data',
    //   this.props.displayColumns,
    //   `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toLowerCase()}`,
    //   this.props.dataItems
    // );
    const payload = this.state.excelPayload;
    this.setState({ disableExcel: true });
    const params = { ...payload, page, pageSize };
    console.log(params);
    try {
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.actionSearchAll,
      );
      console.log(
        "🚀 ~ file: index.js:395 ~ DownPaymentShellManagement ~ exportExel= ~ resultsAll:",
        this.mapData(resultsAll),
        this.props.displayColumns,
        `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toLowerCase()}`,
        `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toLowerCase()}`,
        this.props.dataItems,
        aggregations.reduce((a, v) => ({ ...a, [v.index]: "sum" }), {}),
      );
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toLowerCase()}`,
        title: `Danh sách ${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.value.toLowerCase()}`,
        companyInfo: this.props.dataItems,
        formulas: aggregations.reduce(
          (a, v) => ({ ...a, [v.index]: "sum" }),
          {},
        ),
      });
      console.log(
        "🚀 ~ file: index.js:395 ~ DownPaymentShellManagement ~ exportExel= ~ resultsAll:",
        resultsAll,
      );

      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(
        "🚀 ~ file: index.js:408 ~ DownPaymentShellManagement ~ exportExel= ~ error:",
        error,
      );
      this.setState({ disableExcel: false });
    }
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý cược vỏ" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disableLoading={this.props.loading}
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
              >
                <FilePdfTwoTone/>
              </Button>
              <Tooltip title="In">
                <Button className="second-btn" onClick={(event) => this.onClickPrint()}>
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="DepositShell"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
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

  onChangeSearchField(event, field) {
    const value = event.target.value;
    const search = this.state.search;
    const newSearchValue = {
      ...search,
      [field]: value,
    };
    this.setState({ search: newSearchValue });
    const pageNo = 1;
    this.onSearchData(pageNo, undefined, value);
  }

  onSearchData = (
    page = 1,
    searchParams = this.state.searchParams,
    searchDate = this.state.search,
  ) => {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    const params = this.extractSearchParams(searchParams, searchDate);
    this.props.actionSearch(params, page, pageSize);
    this.props.getSummary(params);
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      this.onSearchData();
    } else {
      return;
    }
  };

  onHandleDateChange = (startDate, endDate) => {
    const fromDate = startDate;
    const toDate = endDate;
    const search = {
      ...this.state.search,
      fromDate,
      toDate,
    };
    this.setState({
      search,
    });
    this.onSearchData(1, this.state.searchParams, search);
  };

  renderSearchAddForm() {
    return (
      <Row form>
        <Col lg={12} md={12} sm={12}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            {/* <Input
              type="month"
              value={this.state.search.month}
              max={moment().format('YYYY-MM')}
              onChange={(event) => this.onChangeSearchField(event, 'month')}
            /> */}
            <DateRangePicker
              startDate={this.state.search.fromDate}
              startDatePlaceholderText="Từ ngày"
              endDatePlaceholderText="Đến ngày"
              startDateId="startDate"
              endDate={this.state.search.toDate}
              endDateId="endDate"
              onDatesChange={({ startDate, endDate }) =>
                this.onHandleDateChange(startDate, endDate)
              }
              focusedInput={this.state.focusedInput}
              onFocusChange={(focusedInput) => this.setState({ focusedInput })}
              displayFormat="DD/MM/YYYY"
              isOutsideRange={(day) => false}
              enableOutsideDays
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
          <InputGroup className="header-table-actions-and-paging">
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
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleCloseModal()}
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

  setSearchParamsAndSearch = (searchParams) => {
    const search = {
      CustomerName: searchParams?.CustomerName,
      ConsignmentCode: searchParams?.ConsignmentCode,
      ShippingLine: searchParams?.ShippingLine,
      BillBookingNo: searchParams?.BillBookingNo,
      StatusName: searchParams?.StatusName,
      Address: searchParams?.ReturnContainerYard,
      CreatedBy: searchParams?.CreatedBy,
    };
    this.setState({ searchParams: search });
    const pageNo = 1;
    this.onSearchData(pageNo, search);
  };

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      // let listDeadline = [item.DemurrageDeadline, item.StorageDeadline, item.ContainerReturnDeadline]

      // let minDateDeadline = this.getMinDate(listDeadline) || null
      // const warningObj = this.getWarning(minDateDeadline, item.ContainerReturnDeadline)
      // minDateDeadline = minDateDeadline ? moment(minDateDeadline) : null
      const LastName = item?.BetCollectionReceiver?.LastName ?? "";
      const FirstName = item?.BetCollectionReceiver?.FirstName ?? "";
      const BetCollection = item?.BetCollection
        ? numberOf(item.BetCollection)
        : 0;
      const Diff = item.ActualTotalAmount - BetCollection;
      const TotalAmount = item?.TotalAmount ? numberOf(item.TotalAmount) : 0;
      const accoutantName = `${item?.Accountant?.FirstName ?? ""} ${item?.Accountant?.LastName ?? ""}`;

      const MoneyArising = item?.MoneyArising ? numberOf(item.MoneyArising) : 0;
      // const Diff = TotalAmount - BetCollection - MoneyArising;
      return {
        ...item,
        STT:
          i +
          1 +
          (pagination
            ? this.props.pagination.pageSize *
              (this.props.pagination.pageNo - 1)
            : 0),
        TotalAmount:
          item.TotalAmount !== null && item.TotalAmount !== undefined
            ? fommatCurrency(item.TotalAmount)
            : "",
        StatusName: (
          <WarningBadge
            label={item.StatusName}
            className="btn btn-warning disabled"
          />
        ),
        ExecutionDate: this.renderDateDisplay(item.ExecutionDate),
        DepositReturnDate: this.renderDateDisplay(item.DepositReturnDate),
        CreatedBy: item.CreatedBy ? item.CreatedBy : "",
        ModifiedBy: item.ModifiedBy ? item.ModifiedBy : "",
        CreatedAt: this.renderDateDisplay(item.CreatedAt),
        ModifiedAt: this.renderDateDisplay(item.ModifiedAt),
        MoneyArising: item.MoneyArising ? fommatCurrency(item.MoneyArising) : 0,
        actions: this.renderActions(item),
        BetCollectionReceiver: `${FirstName} ${LastName}`,
        Diff: fommatCurrency(Diff),
        PaymentsTypes:
          item?.PaymentMethodId === 1
            ? "Tiền mặt"
            : item?.PaymentMethodId === 2
              ? "Chuyển khoản"
              : "",
        ActualTotalAmount: formatNumberToReadableString(item.ActualTotalAmount),
        ReturnContainerYard: item?.ContainerYard ?? "",
        AccoutantName: accoutantName ?? "",
        // Warning: warningObj ? (
        //   <div className='text-center'>
        //     <WarningBadge color={warningObj.type} label={warningObj.text} />
        //   </div>
        // ) : null
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage &&
      listPerPage.length > 0 &&
      this.props.pagination &&
      this.props.columns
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
          dataSource={this.mapData(dataRender, this.props.pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns.map((column) => {
            const styledColumn = column;
            if (column.index === "StatusName") {
              styledColumn.bodyClassName = "text-center";
            }
            return styledColumn;
          })}
          className={`max-content-carmanage ${tableScroll}`}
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
          filterBy={{
            CustomerName: "input",
            ConsignmentCode: "input",
            ShippingLine: "input",
            BillBookingNo: "input",
            StatusName: "input",
            CreatedBy: "input",
            // Address: 'input',
            ReturnContainerYard: "input",
            onSearch: this.setSearchParamsAndSearch,
          }}
          columnsFixed={2}
          summaryBy={{
            label: "Tổng",
            aggregations: aggregations,
          }}
        ></CustomizeTable>
        <div style={{ display: "none" }}>
          <CustomizeTable
            id={`${SCREEN_NAME.DEPOSIT_SHELL_MANAGEMENT.key}TableData`}
            hover
            bordered
            striped
            responsive
            ref={this.table}
            dataSource={dataRender.map((item, i) => {
              const TotalAmount = item?.TotalAmount
                ? numberOf(item.TotalAmount)
                : 0;
              const BetCollection = item?.BetCollection
                ? numberOf(item.BetCollection)
                : 0;
              const MoneyArising = item?.MoneyArising
                ? numberOf(item.MoneyArising)
                : 0;
              const Diff = item.ActualTotalAmount - BetCollection;
              const LastName = item?.BetCollectionReceiver?.LastName ?? "";
              const FirstName = item?.BetCollectionReceiver?.FirstName ?? "";
              const accoutantName = `${item?.Accountant?.FirstName ?? ""} ${item?.Accountant?.LastName ?? ""}`;
              return {
                ...item,
                STT:
                  i +
                  1 +
                  this.props.pagination.pageSize *
                    (this.props.pagination.pageNo - 1),
                TotalAmount:
                  item.TotalAmount !== null && item.TotalAmount !== undefined
                    ? fommatCurrency(item.TotalAmount)
                    : "",
                StatusName: item.StatusName,
                ExecutionDate: this.renderDateDisplay(item.ExecutionDate),
                DepositReturnDate: this.renderDateDisplay(
                  item.DepositReturnDate,
                ),
                CreatedBy: item.CreatedBy ? item.CreatedBy : "",
                ModifiedBy: item.ModifiedBy ? item.ModifiedBy : "",
                CreatedAt: this.renderDateDisplay(item.CreatedAt),
                ModifiedAt: this.renderDateDisplay(item.ModifiedAt),
                MoneyArising: item.MoneyArising
                  ? fommatCurrency(item.MoneyArising)
                  : 0,
                actions: this.renderActions(item),
                BetCollectionReceiver: `${FirstName} ${LastName}`,
                AccoutantName: accoutantName ?? "",
                PaymentsTypes:
                  item?.PaymentMethodId === 1
                    ? "Tiền mặt"
                    : item?.PaymentMethodId === 2
                      ? "Chuyển khoản"
                      : "",
                ActualTotalAmount: formatNumberToReadableString(
                  item.ActualTotalAmount,
                ),
                Diff,
                ReturnContainerYard: item?.ContainerYard ?? "",
              };
            })}
            pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
            column={this.props.columns.map((column) => {
              const styledColumn = column;
              if (column.index === "StatusName") {
                styledColumn.bodyClassName = "text-center";
              }
              return styledColumn;
            })}
            className={`max-content-carmanage ${tableScroll}`}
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
          >
            {/* {this.renderTotal(true)} */}
          </CustomizeTable>
        </div>
      </React.Fragment>
    );
  }

  renderTotal(displayHidden) {
    const { RealBetCollection, BetCollection, MoneyArising } =
      this.props.summary;
    const Rest = RealBetCollection - BetCollection - MoneyArising;
    return (
      <>
        <Row>
          <Col md={6}>
            <Table bordered>
              <thead>
                {displayHidden ? (
                  <tr>
                    <th colSpan="4"></th>
                  </tr>
                ) : null}
                <tr>
                  <th
                    colSpan={displayHidden ? 4 : 2}
                    style={{
                      fontWeight: "bold",
                      fontSize: 18,
                      marginBottom: 20,
                    }}
                  >
                    {" "}
                    Tổng kết trang
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    colSpan={displayHidden ? 3 : 1}
                    style={{ fontWeight: "bold" }}
                  >
                    Tổng tiền cược
                  </td>
                  <td style={{ textAlign: "right", width: 200 }}>
                    {fommatCurrency(RealBetCollection)}
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={displayHidden ? 3 : 1}
                    style={{ fontWeight: "bold" }}
                  >
                    Tổng thu cược
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {fommatCurrency(BetCollection)}
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={displayHidden ? 3 : 1}
                    style={{ fontWeight: "bold" }}
                  >
                    Tổng phí phát sinh
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {fommatCurrency(MoneyArising)}
                  </td>
                </tr>
                <tr>
                  <td
                    colSpan={displayHidden ? 3 : 1}
                    style={{ fontWeight: "bold" }}
                  >
                    Còn lại
                  </td>
                  <td style={{ textAlign: "right" }}>{fommatCurrency(Rest)}</td>
                </tr>
              </tbody>
            </Table>
          </Col>
        </Row>
      </>
    );
  }

  render() {
    return (
      <div>
        <OverlayWrapper active={this.props.loading}>
          <Row>
            {this.renderShowAlert()}
            <Col>
              <Card>
                <CardHeader>{this.renderExportFile()}</CardHeader>
                <CardBody>
                  <ViewPort>{this.renderSearchAddForm()}</ViewPort>
                  <Row className="align-items-center">
                    {this.renderSetupDialog()}
                  </Row>
                  {this.renderHeaderTable()}

                  {this.renderTableData()}
                  {this.renderPagination()}
                  {/* {this.renderTotal()} */}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </OverlayWrapper>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.downPaymentSellReducers,
  listPerPage: state.downPaymentSellReducers.listPerPage.map((el) => {
    return {
      ...el,
      BetCollection: fommatCurrency(el.BetCollection),
    };
  }),
  loading: state.downPaymentSellReducers.loading,
  pagination: state.downPaymentSellReducers.pagination,
  typeMessage: state.downPaymentSellReducers.typeMessage,
  message: state.downPaymentSellReducers.message,
  isShowMessage: state.downPaymentSellReducers.isShowMessage,
  isCloseModal: state.downPaymentSellReducers.isCloseModal,
  isSearch: state.downPaymentSellReducers.isSearch,
  columns: state.setupDialogStore.displayColumns.map((el, i) => ({
    ...el,
    bodyClassName:
      el.ColumnName === "TotalAmount" ||
      el.ColumnName === "BetCollection" ||
      el.ColumnName === "MoneyArising"
        ? "fomat_currency"
        : null,
  })),
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  IsAdmin: state.authStore.IsAdmin,
  WorkGroups: state.workGroupStore.workGroups,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),

    getListDataPerpage: (pageNo, pageSize) =>
      dispatch(getListDataPerpage(pageNo, pageSize)),
    updateData: (params) => dispatch(updateData(params)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearch: (value, pageNo, pageSize) => {
      dispatch(actionSearch(value, pageNo, pageSize));
    },
    actionSearchAll: (params) => dispatch(actionSearchAll(params)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSummary: (payload) => dispatch(getSummary(payload)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    createAdvance: (payload) => dispatch(createAdvance(payload)),
    createAccounting: (payload) => dispatch(actionCreateAccounting(payload)),
    getWorkGroupByUser: (userId) => dispatch(getWorkGroupByUser(userId)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DownPaymentShellManagement);
