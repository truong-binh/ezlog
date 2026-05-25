// React DateRangePicker
import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "react-toastify/dist/ReactToastify.css";
import "./react_dates_overrides.css";
import "./style.css";

import { exportExcel } from "actions";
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
} from "commons/columnTreeUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import * as MyMath from "commons/MathUtils";
import { getValue } from "commons/SelectUtils";
import {
  createTableDocToPdfCustomer,
  getDefaultBrowserDateFormatString,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  AGGREGATE_FUNC_NAMES,
  AGGREGATE_FUNCS,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { SEARCH_MODE } from "Pages/Report/TheChargeControl";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { Fragment } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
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
  Row,
  Table,
} from "reactstrap";
// import FileDownload from 'js-file-download';
// import FileSaver from 'file-saver';
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import { checkAddPropertiesColumns } from "./utils";
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../../../views/CustomizeTable/CustomizeTable"),
);
// const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;
pdfMake.vfs = pdfFonts;
const searchAllPageSize = 1000000;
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
      excelPayload: this.props.customSearch.extractSearchParams(
        this.props.search,
      ),
    };
  }

  onHandleDateChange(startDate, endDate) {
    this.props.setReportSearchParams({
      startDate: startDate,
      endDate: endDate,
    });
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(this.props.screenName)
      .then((res) => {
        if (this.props.reportUrl) {
          this.fetchReports(
            this.props.reportUrl,
            1,
            this.props.pagination.pageSize,
            this.props.initializeFetchParams,
          );
        }
      })
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          containerId: "reportNotificationToast",
          autoClose: TIME_SHOW_ALERT_MESS,
        });
      });
    this.props.getSettingInfoByGroupId(2);
  }
  componentWillUnmount() {
    this.props.resetReport();
  }

  static getDerivedStateFromProps(props, state) {
    const isSelectedTheChargeControl =
      getValue(props?.valueSelectType) === SEARCH_MODE.BAO_CAO_DOI_SOAT;
    let resultState = state;
    if (props.valueSelectType?.value !== state.valueSelectType?.value) {
      const screenNameRemoveWithTheChargeControl = [
        "VAT",
        "VendorPaymentAmount",
        "DiffVendor",
        "VendorPaymentDate",
        "VendorPaymentPayer",
      ];
      const displayColumns = isSelectedTheChargeControl
        ? props?.displayColumns?.filter(
            (el) =>
              !screenNameRemoveWithTheChargeControl.includes(el?.ColumnName),
          )
        : props?.displayColumns;
      resultState = {
        ...state,
        reports: props.reports,
        columns: props.columns,
        displayColumns: displayColumns,
      };
    } else if (props.reports !== state.reports) {
      resultState = {
        ...state,
        reports: props.reports,
      };
    }
    return resultState;
  }

  onClickDownloadExcel = async () => {
    try {
      const page = 1;
      const pageSize = 500;
      const params = {
        ...this.props.payloaded,
        page,
        pageSize,
        reportUrl: this.props.searchUrl,
      };
      const resultsAll = await GetAllDataDowload(
        params,
        this.props?.fetchReportsAll,
      );
      const searchParams = {
        valueSelectType: getValue(this.props.valueSelectType),
        SearchCustomerId: this.props.SeachCustomerId,
      };

      const preprocessingReports = this.props.preprocessingReportsFunc
        ? this.props.preprocessingReportsFunc(
            resultsAll,
            this.props.pagination,
            searchParams,
            this.props.extendParams,
          )
        : resultsAll;
      const newData = this.mapData(preprocessingReports).map((item, index) => {
        return {
          ...item,
          // VendorPaymentPayer: res[index].VendorPaymentPayer?.FirstName + ' ' + res[index].VendorPaymentPayer?.LastName,
          Status: item.StatusName,
        };
      });
      const Company = this.props.seachObject?.Company;

      this.props.exportExcel({
        dear: {
          titleName: "Tên chủ xe : ",
          name: Company?.CustomerName ?? "",
          address: Company?.Address ?? "",
          taxIdNo: Company?.TaxIdNo ?? "",
        },
        data: newData,
        displayColumnInfos: this.state.displayColumns,
        sheetName: `${this.props.exportTitle}`,
        title: `${this.props.exportTitle}`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
    } catch (err) {
      console.log(err);
    }
  };

  createDocDefinition() {
    const defaultStyles = {
      PageType: { pageSize: "A3", pageOrientation: "landscape" },
      th: {
        bold: true,
        fillColor: "#EEEEEE",
        color: "black",
        background: "#EEEEEE",
        alignment: "center",
      },
      table: { fontSize: 10 },
      span: { fontSize: 10 },
    };
    const Company = this.props.seachObject?.Company;
    const printCompany = Company
      ? [
          { text: `Tên chủ xe: ${Company?.CustomerName ?? ""}` },
          { text: `Địa chỉ:  ${Company?.Address ?? ""}` },
          { text: `Mã số thuế:  ${Company?.TaxIdNo ?? ""}` },
        ]
      : [];
    let table = createTableDocToPdfCustomer(
      `${this.props.screenName}TableDataV2`,
      defaultStyles,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(this.props.dataItems, dataImg),
        { text: this.props.reportTitle.toUpperCase(), style: "header" },
        ...printCompany,
        "",
        ...table,
        {
          text: ".........., ngày ..... tháng ..... năm 20.....",
          style: "author",
        },
        {
          text: "Người lập phiếu\u200B\t\u200B\t\u200B\t\u200B\t\u200B\t",
          style: "author",
        },
      ],
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subtitle: {
          fontSize: 14,
          bold: true,
          alignment: "left",
        },
        header: {
          fontSize: 15,
          bold: true,
          margin: [0, 20, 5, 20],
          alignment: "center",
        },
        subheader: {
          fontSize: 14,
          bold: true,
          margin: [100, 0, 0, 5],
          alignment: "left",
        },
        subHeaderTitle: {
          fontSize: 12,
          margin: [0, 0, 0, 5],
          alignment: "center",
        },
        tableExample: {
          margin: [0, 0, 0, 5],
          // fontSize: 9
        },
        author: {
          italics: true,
          alignment: "right",
          margin: [0, 20, 0, 5],
        },
        total: {
          italics: true,
          alignment: "center",
          bold: true,
        },
      },
      defaultStyle: {
        // alignment: 'justify'
      },
    };
    // console.log('docDefinition', docDefinition);
    return docDefinition;
  }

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

  onClickDownloadPdf(type) {
    const docDefinition = this.createDocDefinition();
    if (type === "Pdf")
      pdfMake
        .createPdf(docDefinition)
        .download(`${this.props?.exportTitle}.pdf`);
    else pdfMake.createPdf(docDefinition).print();
  }

  onClickPrintPdf() {
    this.onClickDownloadPdf("In");
  }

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
  handleSearchAll = () => {
    if (this.props.handleSearchAll) {
      this.props.handleSearchAll();
    } else {
      this.handleSearch(1, searchAllPageSize);
    }
  };
  renderExportFile() {
    return (
      <div>
        <Row>
          <Col lg={6} md={6} xs={6}>
            <HeaderCardTitleAndZoom
              title={this.props.title ? this.props.title : ""}
            />
          </Col>
          <Col lg={6} md={6} xs={6}>
            <div className="d-flex" style={{ float: "right" }}>
              {/*this.props?.acceptGetAll ? (
                <Button color="secondary" className="btn" onClick={() => this.handleSearchAll()}>
                  <i className="fas fa-list" aria-hidden="true"></i> 1 trang
                </Button>
              ) : null*/}
              <CustomBtn
                onHandleClick={() => {
                  this.onClickDownloadExcel();
                }}
              />
              {/*<Button className="btn" disabled={this.props.loading} onClick={(event) => this.onClickDownloadPdf('Pdf')}>
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
            </Button>*/}
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={(event) => this.onClickPrintPdf()}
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
    let searchParams = {};
    if (this.props.customSearch && this.props.customSearch.render) {
      searchParams = this.props.customSearch.extractSearchParams(
        this.props.search,
      );
    } else {
      searchParams = {
        value: this.props.search.textSearch,
        fromdate: this.props.search.startDate.format("YYYY-MM-DD"),
        todate: this.props.search.endDate.format("YYYY-MM-DD"),
      };
    }
    // console.log(searchParams);
    this.fetchReports(
      this.props.searchUrl,
      page,
      this.props.pagination.pageSize,
      searchParams,
    );
    this.setState({ searching: true });
  };

  fetchReports(url, page, size, searchParams) {
    this.props
      .fetchReports(url, page, size, searchParams)
      .then((res) => {})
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
      // <Row className={`align-items-center mb-3 ${this.state.showSearch ? 'search-expand' : 'search-collapsed'}`}>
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
          if (field === "Note") {
            mappedItem[field] = value || item["TruckingNote"];
          } else {
            mappedItem[field] = value;
          }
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

  renderColumnsHasTotalResult = () => {
    let columns = [];
    if (this.state.aggregateColumns.length > 0) {
      const mapValueaggregateColumns = this.state.aggregateColumns.map(
        (aggregateColumn, index) => {
          const aggregateResults = aggregateColumn.aggregateResults;
          return {
            text: `${MyMath.formatNumberToReadableString(aggregateResults[0])}`,
          };
        },
      );
      columns = columns.concat(mapValueaggregateColumns);
    }
    return columns;
  };

  mapData = (data, pagination) => {
    const mapReport = this.props.mapReport;
    const newData = data.map((item, i) => {
      const mappedItem = {};
      this.mapCurrentItemWithCustomMap(mappedItem, item, mapReport);
      const additionalData = this.props.makeAdditionalDataFunc
        ? this.props.makeAdditionalDataFunc(item, i, this.props.pagination)
        : {};
      return {
        ...mappedItem,
        ...additionalData,
      };
    });
    return newData;
  };

  renderTableData() {
    //render
    const searchParams = {
      valueSelectType: getValue(this.props.valueSelectType),
      SearchCustomerId: this.props.SeachCustomerId,
    };
    const preprocessingReports = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.props.reports,
          this.props.pagination,
          searchParams,
          this.props.extendParams,
        )
      : this.props.reports;
    const reportsWithAdditionalData = this.mapData(preprocessingReports);

    const preprocessingReportsPrint = this.props.preprocessingReportsFunc
      ? this.props.preprocessingReportsFunc(
          this.props.reports,
          this.props.pagination,
          searchParams,
          this.props.extendParams,
          true,
        )
      : this.props.reports;
    const reportsWithAdditionalDataPrint = this.mapData(
      preprocessingReportsPrint,
    );

    return (
      <>
        <div>
          <CustomizeTable
            {...this.props}
            id={`${this.props.screenName}TableData`}
            hover
            bordered
            // striped
            responsive
            ref={this.table}
            lazyLoading
            dataSource={
              Array.isArray(reportsWithAdditionalData)
                ? reportsWithAdditionalData
                : []
            }
            loading={this.props.loading}
            pageSize={this.props.pageSize ?? this.props.pagination.pageSize}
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
            filterBy={this.props?.filterBy}
            summaryBy={this.props?.summaryBy}
            striped
          >
            {/* {this.addRowTotalChildrenTable()} */}
          </CustomizeTable>
        </div>
        <div style={{ display: "none" }}>
          <CustomizeTable
            {...this.props}
            id={`${this.props.screenName}TableDataV2`}
            hover
            bordered
            // striped
            responsive
            ref={this.table}
            lazyLoading
            dataSource={
              Array.isArray(reportsWithAdditionalDataPrint)
                ? reportsWithAdditionalDataPrint
                : []
            }
            loading={this.props.loading}
            pageSize={this.props.pageSize ?? this.props.pagination.pageSize}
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
            filterBy={this.props?.filterBy}
            summaryBy={this.props?.summaryBy}
            striped
          >
            {/* {this.addRowTotalChildrenTable()} */}
          </CustomizeTable>
        </div>
      </>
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
                {this.props.customSearch && this.props.customSearch.render
                  ? this.props.customSearch.render()
                  : this.renderSearchAddForm()}
                {this.props.customNav && this.props.customNav.render
                  ? this.props.customNav.render()
                  : null}
                {this.renderTableData()}
                {this.props.paginationTable}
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
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  exportExcel,
  fetchReports,
  fetchReportsAll,
  resetReport,
  setReportSearchParams,
  getSettingInfoByGroupId,
  setValueColumnsSetupDialog,
})(ReportForm);
