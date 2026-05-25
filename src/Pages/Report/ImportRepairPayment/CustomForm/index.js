import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

import { exportExcel, searchCustomer } from "actions";
import { actiongetEmployeesRepair } from "actions/repair/repairManagement";
import {
  fetchReports,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
} from "actions/ReportAction";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import {
  fetchSetupDialogColumns,
  setValueColumnsSetupDialog,
} from "actions/setupDialogAction";
import {
  addAlignmentStyleForDisplayColumns,
  addProperty,
  decodeColumnsTree,
  extractAggregateColumns,
  extractDataForAggregateColumns,
  extractDisplayColumnInfo,
} from "commons/columnTreeUtils";
import { createPdfTableData } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import * as MyMath from "commons/MathUtils";
import {
  getDefaultBrowserDateFormatString,
  mapValueToFieldReport,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import Select, { createFilter } from "react-select";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Label,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
  Table,
} from "reactstrap";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import { checkAddPropertiesColumns, findIndexColumnsInArray } from "./utils";
import { Tooltip } from "antd";
pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);

class ReportForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShowModal: false,
      displayColumns: [],
      displayColumnInfos: [],
      aggregateColumns: [],
      showSearch: false,
      searching: false,
      isShowModalPrintPdf: false,
      typePdf: "",
      employeesSelected: null,
    };
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate,
    });
  }

  onClickBtnOfGroupPdfDoc() {
    this.setState({
      isShowModalPrintPdf: !this.state.isShowModalPrintPdf,
    });
  }

  handleOpenModallPrintPdf(type) {
    this.setState({
      isShowModalPrintPdf: !this.state.isShowModalPrintPdf,
      typePdf: type,
    });
  }

  handleCloseModalPrintPdf() {
    this.setState({
      isShowModalPrintPdf: false,
      employeesSelected: null,
    });
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(this.props.screenName)
      .then((res) => {
        // if (this.props.reportUrl) {
        //   this.fetchReports(this.props.reportUrl, 1, 1000, this.props.initializeFetchParams);
        // }
        this.props.handleSearch();
        this.props.actiongetEmployeesRepair();
      })
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getSettingInfoByGroupId(2);
    this.props.searchCustomer(null, 4, 1, 100);
  }

  componentWillUnmount() {
    this.props.resetReport();
  }

  static getDerivedStateFromProps(props, state) {
    let resultState = state;
    if (props.columns !== state.columns) {
      const displayColumnsAfterAddprorerty = checkAddPropertiesColumns(
        props.displayColumns,
        props.customSettings,
      );
      const columnsRenderSetupDialogAfterAddprorerty =
        checkAddPropertiesColumns(
          props.columnsRenderSettingDialog,
          props.customSettings,
        );
      // if (props.customSettings) {
      //   props.setValueColumnsSetupDialog(displayColumnsAfterAddprorerty, columnsRenderSetupDialogAfterAddprorerty);
      // }
      const displayColumns = addAlignmentStyleForDisplayColumns(
        props,
        displayColumnsAfterAddprorerty,
      );
      const displayColumnInfos = props.displayColumnInfos;
      const aggregateColumns = extractAggregateColumns(displayColumnInfos);
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(
            props.reports,
            props.pagination,
            props.search,
          )
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
      // console.log('getDerivedStateFromProps column change', aggregateColumns);
      resultState = {
        ...state,
        reports: props.reports,
        columns: props.columns,
        displayColumns: displayColumns,
        displayColumnInfos: displayColumnInfos,
        aggregateColumns: aggregateColumns,
      };
    } else if (props.reports !== state.reports) {
      const aggregateColumns = state.aggregateColumns;
      const preprocessingReports = props.preprocessingReportsFunc
        ? props.preprocessingReportsFunc(
            props.reports,
            props.pagination,
            props.search,
          )
        : props.reports;
      extractDataForAggregateColumns(aggregateColumns, preprocessingReports);
      // console.log('getDerivedStateFromProps report change', aggregateColumns);
      resultState = {
        ...state,
        reports: props.reports,
        aggregateColumns: aggregateColumns,
      };
    }
    if (
      props.showSearch !== undefined &&
      props.showSearch !== null &&
      props.showSearch !== state.showSearch
    ) {
      resultState = {
        ...state,
        showSearch: props.showSearch,
      };
    }
    return resultState;
  }

  createExcelColumnsDataSet(displayColumnInfos) {
    return displayColumnInfos.map((column) => {
      return {
        title: column.label,
        width: { wpx: column.Size },
      };
    });
  }

  createExcelDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    if (this.reports && this.reports.length > 0) {
      data = reports.map((report) => {
        return displayColumnInfos.map((column) => {
          return {
            value: report[column.index],
            // style: {font: {sz: "24", bold: true}}
          };
        });
      });
    } else {
      data = [
        displayColumnInfos.map((column) => ({
          value: "",
          // style: {font: {sz: "24", bold: true}}
        })),
      ];
    }
    return data;
  }

  createExcelDataSet(displayColumnInfos, reports) {
    const columns = this.createExcelColumnsDataSet(displayColumnInfos);
    const data = this.createExcelDataDataSet(displayColumnInfos, reports);
    const dataSet = {
      columns: columns,
      data: data,
    };
    return dataSet;
  }

  onClickDownloadExcel = async (
    searchParams = this.props,
    reportUrl = this.props.searchUrl,
  ) => {
    // downloadExcel(
    //   `${this.props.screenName}TableData`,
    //   `${this.props.exportTitle}.xlsx`,
    //   'Data',
    //   this.state.displayColumnInfos,
    //   `${this.props.reportTitle ?? this.props.title}`,
    //   this.props.dataItems
    // );
    this.setState({ disableExcel: true });
    const { pageNo, pageSize } = searchParams.pagination;
    const { MonthYear, fromDate, toDate } = searchParams.search;
    const { CustomerIds, paymentMethod, plateNo, text, transportCompany } =
      searchParams.valueSearch;
    const dateMode = searchParams.dateMode.value;
    const params = {
      reportUrl,
      pageNo,
      pageSize,
      MonthYear,
      fromDate,
      toDate,
      CustomerIds,
      paymentMethod,
      plateNo,
      text,
      transportCompany,
      dateMode,
    };

    const resultsAll = await GetAllDataDowload(
      params,
      this.props?.fetchReportsAll,
    );
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          resultsAll,
          this.props.pagination,
          this.props.search,
        )
      : resultsAll;
    // const newData = this.mapData(preprocessingReports);
    this.props
      .exportExcel({
        data: preprocessingReports?.map((i, index) => ({
          ...i,
          index: index + 1,
        })),
        displayColumnInfos: this.state.displayColumnInfos,
        sheetName: `${this.props.exportTitle}`,
        title: `${this.props.exportTitle}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      })
      .then(() => {
        this.setState({ disableExcel: false });
      });
  };

  createPdfDataDataSet(displayColumnInfos, reports) {
    let data = [[]];
    const mapReport = this.props.mapReport;
    if (reports && reports.length > 0) {
      const { pageNo, pageSize } = this.props.pagination;
      const exportReports = reports.map((report, index) => ({
        ...report,
        STT: (pageNo - 1) * pageSize + index + 1,
      }));
      data = createPdfTableData(displayColumnInfos, exportReports, mapReport);
      // exportReports.map((report) => {
      //   return displayColumnInfos.map((column) => {
      //     const text = (mapReport && mapReport[column.index] && mapReport[column.index].name !== splitByComma.name) ?
      //                mapReport[column.index](report[column.index]) :
      //                report[column.index];
      //     if (!text) {
      //       return { text: "" };
      //     }
      //     return text;
      //   });
      // });
    } else {
      data = [displayColumnInfos.map((column) => "")];
    }
    return data;
  }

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
          ...span,
        };
      });
    });
  }

  createDocDefinition = (
    displayColumnInfos,
    displayColumnsHierachy,
    reports,
  ) => {
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    // const defaultStyles = {
    //   th: {
    //     bold: true,
    //     fillColor: '#EEEEEE',
    //     color: 'black',
    //     background: '#EEEEEE'
    //   },
    //   table: { fontSize: 10 }
    // };
    // const table = createTableDocToPdfCustomer(`${this.props.screenName}TableData`, defaultStyles);
    const dataTotalResult = this.addRowTotalChildrenDocument(reports);
    const totalWidth = displayColumnInfos.reduce((acc, element) => {
      return acc + element.Size;
    }, 0);
    const month = moment(this.props.search?.month).format("MM/YYYY");
    const fromDate = moment(this.props.search?.fromDate).format("DD/MM/YYYY");
    const toDate = moment(this.props.search?.toDate).format("DD/MM/YYYY");
    const providedCompany = this.props.providedCompany
      ? this.props.providedCompany.length === 1
        ? this.props.providedCompany[0].label
        : null
      : null;
    const content = providedCompany
      ? `Đề nghị thanh toán cho ${providedCompany} tháng ${month} theo nội dung như sau:`
      : // : `Đề nghị thanh toán cho tháng ${month} theo nội dung như sau:`;
        `Đề nghị thanh toán từ ngày ${fromDate} đến ngày ${toDate} theo nội dung như sau:`;
    // : ''
    let companyName = mapValueToFieldReport(
      this.props.dataItems,
      "Report_Company_Name",
    );
    const docDefinition = {
      pageSize: "A4",
      // pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: this.props.reportTitle.toUpperCase(), style: "header" },
        "",
        { text: this.props.subTitle.toUpperCase(), style: "subHeaderTitle" },
        "",
        { text: this.props.tableTitle, style: "subtitle" },
        "",
        {
          text: `Kính gửi: : BGĐ ${companyName !== undefined && companyName !== null ? companyName : ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          fontSize: 11,
        },
        {
          text: `Tên tôi là: ${this.state.employeesSelected ? this.state.employeesSelected : ""}`,
          alignment: "left",
          margin: [0, 0, 0, 5],
          fontSize: 11,
        },
        {
          text: content,
          alignment: "left",
          margin: [0, 0, 0, 10],
          fontSize: 11,
        },
        {
          style: "tableExample",
          table: {
            widths: displayColumnInfos.map((column, index) => {
              let size = (column.Size / totalWidth) * 400;
              if (index === displayColumnInfos.length - 1) {
                size = "*";
              }
              // console.log(`size of ${column.ColumnName} = ${size}`);
              return size;
            }),
            body: [...columns, ...data, dataTotalResult],
          },
        },
        // table,
        {
          margin: [0, 15, 0, 50],
          style: "sign",
          columns: [
            {
              width: "25%",
              text: "Người đề nghị",
              alignment: "center",
            },
            {
              width: "25%",
              text: "Phụ trách bộ phận",
              alignment: "center",
            },
            {
              width: "25%",
              text: "Kế toán",
              alignment: "center",
            },
            {
              width: "25%",
              text: "Giám đốc",
              alignment: "center",
            },
          ],
        },
        // {
        //   text: '.........., ngày ..... tháng ..... năm 20.....',
        //   style: 'author'
        // },
        // {
        //   text: 'Người lập phiếu\u200B\t\u200B\t\u200B\t\u200B\t\u200B\t',
        //   style: 'author'
        // }
      ],
      styles: {
        title: {
          fontSize: 16,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 12,
          bold: true,
          alignment: "left",
        },
        header: {
          fontSize: 13,
          bold: true,
          margin: [0, 50, 5, 10],
          alignment: "center",
        },
        subheader: {
          fontSize: 12,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subHeaderTitle: {
          fontSize: 10,
          margin: [0, 0, 0, 5],
          alignment: "center",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          fontSize: 9,
        },
        author: {
          italics: true,
          alignment: "right",
        },
        total: {
          italics: true,
          alignment: "center",
          bold: true,
        },
        "row-header-value": {
          alignment: "right",
        },
      },
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    // console.log('docDefinition', docDefinition);
    return docDefinition;
  };

  createTableLayouts() {
    const tableLayouts = {
      exampleLayout: {
        hLineWidth: function (i, node) {
          if (i === 0 || i === node.table.body.length) {
            return 0;
          }
          return i === node.table.headerRows ? 2 : 1;
        },
        vLineWidth: function (i) {
          return 0;
        },
        hLineColor: function (i) {
          return i === 1 ? "black" : "#aaa";
        },
        paddingLeft: function (i) {
          return i === 0 ? 0 : 8;
        },
        paddingRight: function (i, node) {
          return i === node.table.widths.length - 1 ? 0 : 8;
        },
      },
    };
    return tableLayouts;
  }

  downloadAndPrintDocPdf = async (
    searchParams = this.props,
    reportUrl = this.props.searchUrl,
  ) => {
    const type = this.state.typePdf;
    // const displayColumnInfos = extractDisplayColumnInfo(this.state.displayColumns);
    const { fixedPdfColumns } = this.props.displayColumnInfos;
    const displayColumnInfos = fixedPdfColumns
      ? extractDisplayColumnInfo(fixedPdfColumns)
      : this.state.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(
      fixedPdfColumns ? fixedPdfColumns : this.state.displayColumns,
    );
    // let preprocessingReports = this.props.reports;
    // if (
    //   this.props.preprocessingReportsFunc
    //   // this.props.preprocessingReportsFunc.name ===
    //   //   preprocessingReportsForSummary.name
    // ) {
    //   preprocessingReports = this.props.preprocessingReportsFunc(
    //     this.props.reports,
    //     this.props.pagination,
    //     this.props.search
    //   );
    // }
    const { pageNo, pageSize } = searchParams.pagination;
    const { MonthYear, fromDate, toDate } = searchParams.search;
    const { CustomerIds, paymentMethod, plateNo, text, transportCompany } =
      searchParams.valueSearch;
    const dateMode = searchParams.dateMode.value;
    const params = {
      reportUrl,
      pageNo,
      pageSize,
      MonthYear,
      fromDate,
      toDate,
      CustomerIds,
      paymentMethod,
      plateNo,
      text,
      transportCompany,
      dateMode,
    };

    const resultsAll = await GetAllDataDowload(
      params,
      this.props?.fetchReportsAll,
      false,
    );
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          resultsAll,
          this.props.pagination,
          this.props.search,
        )
      : resultsAll;
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      preprocessingReports?.map((i, index) => ({ ...i, index: index + 1 })),
    );
    if (type === "Download")
      pdfMake
        .createPdf(docDefinition)
        .download(`${this.props?.exportTitle}.pdf`);
    else pdfMake.createPdf(docDefinition).print();
  };

  onClickDownloadPdf(type) {
    this.handleOpenModallPrintPdf(type);
  }

  onClickPrintPdf(type) {
    this.handleOpenModallPrintPdf(type);
  }

  onClickBtnPrint = async () => {
    await this.downloadAndPrintDocPdf();
    await this.handleCloseModalPrintPdf();
  };

  changeValueEmployees = (item) => {
    if (item) {
      this.setState({ employeesSelected: item.label });
    } else {
      this.setState({ employeesSelected: null });
    }
  };

  onClickSetup = () => {
    this.setState({
      isShowModal: !this.state.isShowModal,
    });
  };

  handleCloseModal = () => {
    this.setState({
      isShowModal: false,
    });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModal}
          screenName={this.props.screenName}
          handleCloseModal={() => this.handleCloseModal()}
        />
      </div>
    );
  }

  renderModalSelectEmployees = (type) => {
    const { employeesRepairGroup } = this.props;
    let employees =
      employeesRepairGroup && employeesRepairGroup.data
        ? employeesRepairGroup.data.map((el) => {
            return {
              value: el.Id,
              label: el.FirstName + " " + el.LastName,
            };
          })
        : [];
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModalPrintPdf}
                toggle={() => this.handleOpenModallPrintPdf()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModallPrintPdf()}>
                  Chọn nhân viên xin thanh toán
                </ModalHeader>
                <ModalBody>
                  <Row>
                    <Col md="3" className="text-center">
                      <p>Người thanh toán :</p>
                    </Col>
                    <Col md="9">
                      <Select
                        options={employees}
                        onChange={this.changeValueEmployees}
                        placeholder="Chọn người thanh toán"
                        filterOption={createFilter({ ignoreAccents: false })}
                      />
                    </Col>
                  </Row>
                  <Button
                    color="success"
                    className="float-right mt-2"
                    onClick={() => this.onClickBtnPrint(type)}
                    disabled={!this.state.employeesSelected}
                  >
                    {this.state.typePdf === "Download" ? "Tải xuống" : "In"}
                  </Button>
                  <Button
                    color="secondary"
                    className="float-right mt-2"
                    onClick={() => this.handleCloseModalPrintPdf()}
                  >
                    Thoát
                  </Button>
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  };

  // onClickDownloadExcelFullData() {
  //   httpClient.get('/File/revenueCostFollowCar?format=xlsx', {responseType: 'arraybuffer'})
  //   .then((response) => {
  //     // FileDownload(response.data, 'report.xlsx');
  //     // console.log('download file', response.data)
  //     // FileSaver.saveAs(response.data, 'report.xlsx');
  //     // let blob = new Blob([response.data], {type: "application/vnd.ms-excel"});
  //     // FileSaver.saveAs(blob, 'report.xlsx');
  //     // let url = window.URL.createObjectURL(blob);
  //     // window.location.href = url;

  //     var blob = new Blob([response.data], { type: "application/octet-stream" });
  //     var link = document.createElement('a');
  //     link.href = window.URL.createObjectURL(blob);
  //     link.download = "report.xlsx";
  //     link.click();
  //   });
  // }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col lg={7} md={7} xs={7}>
            <HearderCardTitleAndZoom
              title={this.props.title ? this.props.title : ""}
            />
          </Col>
          <Col lg={5} md={5} xs={5}>
            <div className="d-flex" style={{ float: "right" }}>
              {/* {this.renderPdfDownload()} */}

              <CustomBtn
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />
              <Tooltip title="Pdf">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={(event) => this.onClickDownloadPdf("Download")}
                >
                  <FilePdfOutlined style={{ color: "red" }}/>
                </Button>
              </Tooltip>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={(event) => this.onClickPrintPdf("Print")}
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
              {/* <PrintView ref={el => (this.componentRef = el)} /> */}
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  onTextSearchChange = (event) => {
    const value = event.target.value;
    this.props.setReportSearchParams({
      textSearch: value,
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearch(1);
    }
  };

  handleSearch = (page) => {
    this.props.handleSearch(page);
    // let searchParams = {};
    // if (this.props.customSearch && this.props.customSearch.render) {
    //   searchParams = this.props.customSearch.extractSearchParams(this.props.search);
    // } else {
    //   searchParams = {
    //     value: this.props.search.textSearch,
    //     fromdate: this.props.search.startDate.format('YYYY-MM-DD'),
    //     todate: this.props.search.endDate.format('YYYY-MM-DD')
    //   };
    // }
    // this.fetchReports(this.props.searchUrl, page, this.props.pagination.pageSize, searchParams);
    // this.setState({ searching: true });
  };

  extractSearchParams(search) {
    let searchParams = {
      MonthYear: this.props.search.month,
    };
    return searchParams;
  }

  fetchReports(url, page, size, searchParams) {
    const searchValue = this.extractSearchParams(searchParams);
    this.props
      .fetchReports(url, page, this.props.pageSize, searchValue)
      .then((res) => {
        this.props.setReportSearchParams({
          MonthYearSearched: searchValue.MonthYear,
        });
      })
      .catch((err) => {
        toast.error(this.props.reportAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
  }

  onShowHideSearch = () => {
    const currentValue = !this.state.showSearch;
    this.setState({ showSearch: currentValue });
  };

  renderSearchAddForm() {
    const cardBorderStyle = this.state.showSearch
      ? {
          border: "1px solid #c8ced3",
          borderRadius: 5,
        }
      : {
          borderTop: "1px solid #c8ced3",
          borderLeft: "none",
          borderRight: "none",
          borderBottom: "none",
          borderRadius: 0,
        };

    return (
      <Row>
        <Col lg={12} md={12} sm={12}>
          <Card style={{ ...cardBorderStyle }}>
            <CardBody
              className="card-color"
              style={{ paddingBottom: 5, paddingTop: 15, marginTop: -27 }}
            >
              <span
                style={{
                  width: 200,
                  backgroundColor: "#fff",
                  padding: 5,
                  borderRadius: 5,
                  marginLeft: this.state.showSearch ? -15 : -20,
                }}
                disabled={this.props.loading}
                onClick={this.onShowHideSearch}
              >
                <b>
                  {this.state.showSearch ? (
                    <Fragment>
                      <i className="fa fa-angle-down" /> Ẩn tìm kiếm
                    </Fragment>
                  ) : (
                    <Fragment>
                      <i className="fa fa-angle-right" /> Hiển thị tìm kiếm
                    </Fragment>
                  )}
                </b>
              </span>
              {this.state.showSearch ? (
                <div style={{ marginTop: this.state.showSearch ? 16 : 0 }}>
                  <Row>
                    <Col lg={6} md={7} sm={9}>
                      <InputGroup>
                        <InputGroupAddon addonType="prepend">
                          <InputGroupText>
                            <i className="fa fa-calendar"></i>
                          </InputGroupText>
                        </InputGroupAddon>
                        <DateRangePicker
                          startDate={this.props.search.startDate}
                          startDatePlaceholderText="Từ ngày"
                          endDatePlaceholderText="Đến ngày"
                          startDateId="startDate"
                          endDate={this.props.search.endDate}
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
                            const isFutureDay = day.isAfter(now, "day");
                            const isPastOfOneYearAgo = day.isBefore(
                              oneYearAgo,
                              "day",
                            );
                            return isFutureDay || isPastOfOneYearAgo;
                          }}
                          displayFormat={() =>
                            getDefaultBrowserDateFormatString()
                          }
                          enableOutsideDays
                        />
                      </InputGroup>
                    </Col>
                    <Col lg={6} md={5} sm={9}>
                      <FormGroup>
                        <InputGroup>
                          <InputGroupAddon
                            addonType="prepend"
                            id="searchTextIcon"
                          >
                            <InputGroupText>
                              <i className="fa fa-text-width"></i>
                            </InputGroupText>
                          </InputGroupAddon>
                          <Input
                            type="text"
                            placeholder={
                              this.props.searchPlaceHolder
                                ? this.props.searchPlaceHolder
                                : "Nhập thông tin tìm kiếm"
                            }
                            value={this.props.search.textSearch}
                            onChange={this.onTextSearchChange}
                            onKeyUp={this.onTextSearchKeyUp}
                          />
                          <InputGroupAddon addonType="prepend">
                            <Button
                              type="button"
                              color="primary"
                              onClick={(event) => this.handleSearch(1)}
                            >
                              <i className="fa fa-search" /> Tìm kiếm
                            </Button>
                          </InputGroupAddon>
                        </InputGroup>
                      </FormGroup>
                    </Col>
                  </Row>
                </div>
              ) : null}
            </CardBody>
          </Card>
        </Col>
      </Row>
    );
  }

  handleOnChangePage = (page) => {
    if (
      this.state.searching ||
      (this.props.customSearch && this.props.customSearch.searching)
    ) {
      this.handleSearch(page);
    } else {
      if (this.props.reportUrl) {
        this.fetchReports(
          this.props.reportUrl,
          page,
          this.props.pagination.pageSize,
        );
      }
    }
  };

  mapCurrentItemWithCustomMap(mappedItem, item, mapReport) {
    for (let field of Object.keys(item)) {
      if (Object.prototype.hasOwnProperty.call(item, field)) {
        const value = item[field];
        if (mapReport && mapReport[field]) {
          if (Array.isArray(value)) {
            const mappedArrayValue = value.map((element) => {
              if (!element) return element;
              return mapReport[field](element);
            });
            mappedItem[field] = mappedArrayValue;
          } else {
            mappedItem[field] = mapReport[field](value);
          }
        } else {
          mappedItem[field] = value;
        }
      }
    }
  }

  renderColumnsAfterColumnsHasColspan = (colSpanNumber, content, styleName) => {
    let columns = [
      {
        text: `${content}`,
        colSpan: `${colSpanNumber}`,
        style: `${styleName}`,
      },
    ];
    for (let i = 0; i < colSpanNumber - 1; i++) {
      columns.push({ text: "" });
    }
    return columns;
  };

  renderColumnsHasTotalResult = (data, ColumnName) => {
    if (data.length > 0) {
      const mapValueaggregateColumns = data.reduce((total, item, index) => {
        total += item?.[ColumnName] ?? 0;
        return total;
      }, 0);

      return {
        text: `${MyMath.formatNumberToReadableString(mapValueaggregateColumns)}`,
      };
    }
    return {
      text: ``,
    };
  };

  addRowTotalChildrenDocument = (data) => {
    let dataRowTotal = [];
    const { displayColumnInfos } = this.props;
    const indexInArrayWithColumnsNameIsTotalMoney = findIndexColumnsInArray(
      displayColumnInfos,
      "TotalAmount",
    );
    const indexInArrayWithColumnsNameIsProvider = findIndexColumnsInArray(
      displayColumnInfos,
      "CustomerName",
    );
    const colSpanNumberFromProviderColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsProvider
        ? displayColumnInfos.length - indexInArrayWithColumnsNameIsProvider
        : 0;
    const columnsArrayTotalTheFirst = this.renderColumnsAfterColumnsHasColspan(
      indexInArrayWithColumnsNameIsTotalMoney,
      "Tổng",
      "total",
    );
    const arrayColumnsWithTotalResult = this.renderColumnsHasTotalResult(
      data,
      "TotalAmount",
    );
    const columnsWithNotColSpanTheLast =
      this.renderColumnsAfterColumnsHasColspan(
        colSpanNumberFromProviderColumnsToLast,
        "",
        "",
      );
    dataRowTotal = columnsArrayTotalTheFirst.concat(
      arrayColumnsWithTotalResult,
      columnsWithNotColSpanTheLast,
    );
    return dataRowTotal;
  };

  addRowTotalChildrenTable() {
    const { displayColumnInfos } = this.props;
    const indexInArrayWithColumnsNameIsTotalMoney = findIndexColumnsInArray(
      displayColumnInfos,
      "TotalAmount",
    );
    const indexInArrayWithColumnsNameIsProvider = findIndexColumnsInArray(
      displayColumnInfos,
      "CustomerName",
    );
    const colSpanNumberFromProviderColumnsToLast =
      displayColumnInfos && indexInArrayWithColumnsNameIsProvider
        ? displayColumnInfos.length - indexInArrayWithColumnsNameIsProvider
        : 0;
    return (
      <React.Fragment>
        <tr>
          <td
            colSpan={indexInArrayWithColumnsNameIsTotalMoney}
            className="text-center col-span-total"
          >
            Tổng
          </td>
          {this.state.aggregateColumns.length > 0
            ? this.state.aggregateColumns.map((aggregateColumn, index) => {
                const aggregateResults = aggregateColumn.aggregateResults;
                return (
                  <Fragment key={index}>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {MyMath.formatNumberToReadableString(aggregateResults[0])}
                    </td>
                  </Fragment>
                );
              })
            : null}
          <td colSpan={colSpanNumberFromProviderColumnsToLast}></td>
        </tr>
      </React.Fragment>
    );
  }

  renderTableData() {
    const mapReport = this.props.mapReport;
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.props.reports,
          this.props.pagination,
          this.props.search,
        )
      : this.props.reports;
    let tempIndex = 0;
    const reportsWithAdditionalData = preprocessingReports.map((item, i) => {
      const mappedItem = {};
      this.mapCurrentItemWithCustomMap(mappedItem, item, mapReport);
      const additionalData = this.props.makeAdditionalDataFunc
        ? this.props.makeAdditionalDataFunc(item, i, this.props.pagination)
        : {};
      return {
        ...mappedItem,
        ...additionalData,
        // stt: (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize + i + 1
      };
    });
    // this.addRowTotalChildrenDocument();
    // console.log('render item', reportsWithAdditionalData);
    // console.log(reportsWithAdditionalData);
    return (
      <div>
        <CustomizeTable
          id={`${this.props.screenName}TableData`}
          hover
          bordered
          // striped
          responsive
          ref={this.table}
          lazyLoading
          dataSource={reportsWithAdditionalData}
          loading={this.props.loading}
          pageSize={this.props.pagination.pageSize}
          column={this.state.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            customizable:
              this.props.loading ||
              this.props.pagination.totalPage <= 1 ||
              this.props.isDisablePagination,
            onChange: this.handleOnChangePage,
            total:
              this.props.pagination && this.props.pagination.totalRecord
                ? this.props.pagination.totalRecord
                : 0,
            current: this.props.pagination.pageNo,
          }}
          allowSelection={true}
          filterBy={{
            PlateNo: {
              functionGetOption: (e) => {
                return e;
              },
              isNotMulti: true,
            },
            PaymentMethod: {
              functionGetOption: (e) => {
                return e;
              },
              isNotMulti: true,
            },
            TransportCompany: {
              functionGetOption: (e) => {
                return e;
              },
              isNotMulti: true,
            },
            CustomerName: {
              options: this.props.allCustomers.map((item) => ({
                value: item.Id,
                label: item.CustomerName,
              })),
              isNotMulti: false,
            },
            Type: {
              options: [
                { label: "Sửa chữa", value: 1 },
                { label: "Nhập kho", value: 2 },
              ],
              isNotMulti: false,
            },
            Date: "date",
            Note: "input",
            NameSupplies: "input",
            onSearch: this.props.customSearch.setValueSearchAndSearch,
          }}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              {
                index: "TotalAmount",
                func: "sum",
              },
            ],
          }}
        >
          {/* {this.addRowTotalChildrenTable()} */}
        </CustomizeTable>
      </div>
    );
  }

  renderTotal() {
    return (
      <div>
        <hr />
        <br />
        <Label style={{ fontWeight: "bold", fontSize: 18, marginBottom: 20 }}>
          Tổng kết trang
        </Label>
        <Row>
          <Col md={6}>
            {this.state.aggregateColumns.length > 0 ? (
              <Table bordered>
                <tbody>
                  {this.state.aggregateColumns.map((aggregateColumn, index) => {
                    const aggregateResults = aggregateColumn.aggregateResults;
                    return (
                      <Fragment key={index}>
                        <tr>
                          <th
                            rowSpan={aggregateResults.length}
                            style={{ verticalAlign: "center" }}
                          >
                            {aggregateColumn.label}
                          </th>
                          <td style={{ verticalAlign: "center" }}>
                            {AGGREGATE_FUNC_NAMES[AGGREGATE_FUNCS[0]]}
                          </td>
                          <td
                            style={{ verticalAlign: "center" }}
                            className="text-right"
                          >
                            {MyMath.formatNumberToReadableString(
                              aggregateResults[0],
                            )}
                          </td>
                        </tr>
                        {aggregateResults
                          .slice(1)
                          .map((aggregateResult, aggregateIndex) => {
                            return (
                              <tr key={aggregateIndex}>
                                <td style={{ verticalAlign: "center" }}>
                                  {
                                    AGGREGATE_FUNC_NAMES[
                                      AGGREGATE_FUNCS[aggregateIndex + 1]
                                    ]
                                  }
                                </td>
                                <td
                                  style={{ verticalAlign: "center" }}
                                  className="text-right"
                                >
                                  {MyMath.formatNumberToReadableString(
                                    aggregateResult,
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </Fragment>
                    );
                  })}
                </tbody>
              </Table>
            ) : (
              <Fragment>Không có dữ liệu cần tổng kết</Fragment>
            )}
          </Col>
        </Row>
        <hr />
      </div>
    );
  }

  renderTotalByMonths() {
    return (
      <div>
        <Label style={{ fontWeight: "bold", fontSize: 18, marginBottom: 20 }}>
          Tổng kết{" "}
        </Label>
        <Row>
          <Col md={6}>
            {this.props.reports?.length > 0 ? (
              <Table bordered>
                <tbody>
                  <tr>
                    <td style={{ verticalAlign: "center", fontWeight: "bold" }}>
                      Tổng cước phí thực thu
                    </td>
                    <td
                      style={{ verticalAlign: "center" }}
                      className="text-right"
                    >
                      {this.props.tabName === "Báo cáo cước phí theo khách hàng"
                        ? MyMath.formatNumberToReadableString(
                            this.props.sumByCustomer,
                          )
                        : MyMath.formatNumberToReadableString(
                            this.props.sumByTransportCompany,
                          )}
                    </td>
                  </tr>
                </tbody>
              </Table>
            ) : (
              <Fragment>Không có dữ liệu cần tổng kết</Fragment>
            )}
          </Col>
        </Row>
        <hr />
      </div>
    );
  }

  render() {
    return (
      // <OverlayWrapper active={this.props.fetchColumnsLoading}>
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderModalSelectEmployees()}
                {this.props.customSearch && this.props.customSearch.render
                  ? this.props.customSearch.render()
                  : this.renderSearchAddForm()}
                {this.props.customNav && this.props.customNav.render
                  ? this.props.customNav.render()
                  : null}
                {this.renderTableData()}
                {this.props.renderPagination}
                {/*this.renderTotal()*/}
                {/*this.props.isTotalByMonth ? this.renderTotalByMonths() : null*/}
              </CardBody>
            </Card>
          </Col>
        </Row>
        <ToastContainer
          enableMultiContainer
          containerId={"reportNotificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </div>
      // </OverlayWrapper>
    );
  }
}

function mapStateToProps(state) {
  const settings = {
    Status: {
      bodyStyle: {
        textAlign: "center",
      },
    },
  };
  return {
    ...state.reportStore,
    allCustomers: state.customerStore.allCustomersByType.data || [],
    loading: state.reportStore.loading || state.setupDialogStore.loading,
    // fetchColumnsLoading: state.setupDialogStore.fetchColumnsLoading,
    reportAlertMessage: state.reportStore.alertMessage,
    setupDialogAlertMessage: state.setupDialogStore.alertMessage,
    columns: state.setupDialogStore.originalColumns,
    displayColumns: addProperty(
      state.setupDialogStore.displayColumns,
      settings,
    ),
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    // flattedColumns: state.setupDialogStore.flattedColumns
    dataItems: state.settingInfoStore.dataItems,
    search: state.reportStore.search,
    columnsRenderSettingDialog: state.setupDialogStore.columns,
    employeesRepairGroup: state.RepairStore.employees,
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  fetchReports,
  exportExcel: exportExcel,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
  getSettingInfoByGroupId,
  searchCustomer,
  setValueColumnsSetupDialog,
  actiongetEmployeesRepair,
})(ReportForm);
