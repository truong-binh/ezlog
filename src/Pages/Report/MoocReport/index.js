import React, { Component } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Row,
} from "reactstrap";
import {
  exportExcel,
  fetchSetupDialogColumns,
  getMoocReportAc,
  getSettingInfoByGroupId,
} from "actions";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  createTableDocToPdfCustomer,
  formatDateTime,
  getMathByFomule,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import httpClient from "HttpClient";
import moment from "moment";
import { styleExportFile } from "Pages/Report/RouteCost/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";
import { FilePdfOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
export class index extends Component {
  constructor(props) {
    super(props);
    this.state = {
      records: [],
      pagination: {},
      isShowModalSetup: false,
      startDate: moment().startOf("month"),
      endDate: moment(),
      paramsSearch: {
        Page: 1,
        PageSize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
      },
    };
    this.table = React.createRef();
  }
  componentDidMount() {
    this.props.fetchSetupDialogColumns(SCREEN_NAME.SEMI_TRAILER_REPORT.key);
    this.props.getSettingInfoByGroupId(2);
    this.handleSearch(1);
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName={SCREEN_NAME.SEMI_TRAILER_REPORT.key}
          handleCloseModal={() => this.onClickSetup()}
        />
      </div>
    );
  }
  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  exportExel = async () => {
    try {
      this.setState({ disableExcel: true });
      const { paramsSearch } = this.state;
      const resultsAll = await GetAllDataDowload(
        { ...this.getParamsSearch(), PageSize: 500 },
        this.props.getMoocReportAc,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.columnInfos,
        sheetName: `${SCREEN_NAME.SEMI_TRAILER_REPORT.value}`,
        title: `${SCREEN_NAME.SEMI_TRAILER_REPORT.value}`,
        companyInfo: this.props.dataItems,
        seachTime: {
          fromDate: moment(paramsSearch.startDate).format("DD/MM/YYYY"),
          toDate: moment(paramsSearch.endDate).format("DD/MM/YYYY"),
        },
      });

      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
    }
  };

  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  onClickDownloadPdf() {
    const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(`${SCREEN_NAME.SEMI_TRAILER_REPORT.value}}.pdf`);
  }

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
    const size = "auto";
    const table = createTableDocToPdfCustomer(
      `${SCREEN_NAME.SEMI_TRAILER_REPORT.key}TableData`,
      defaultStyle,
      size,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BÁO CÁO ĐẦU KÉO ", style: "header" },
        ...table,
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

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Báo cáo đầu kéo" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                disabled={this.state.disableExcel}
                disableLoading={this.props.loading}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.loading}
              >
                <FilePdfOutlined style={{ color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickPrintPdf()}
                  disabled={this.props.loading}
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
  onHandleDateChange(startDate, endDate) {
    this.setState({ startDate, endDate }, () => {
      this.handleSearch(1);
    });
  }

  handleFilter = async (data) => {
    this.setState(
      {
        paramsSearch: {
          ...this.state.paramsSearch,
          SemiTrailerNo: data.MoocNo ?? null,
          PlateNo: data.PlateNo ?? null,
        },
      },
      () => {
        this.handleSearch(1);
      },
    );
  };

  getParamsSearch = (pageNo = 1, pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE) => {
    const { paramsSearch } = this.state;
    const startDate = this.state.startDate
      ? this.state.startDate.format("YYYY-MM-DD")
      : "";
    const endDate = this.state.endDate
      ? this.state.endDate.format("YYYY-MM-DD")
      : "";
    return {
      ...paramsSearch,
      StartDate: startDate,
      EndDate: endDate,
      Page: pageNo,
      PageSize: pageSize,
    };
  };
  handleSearch(pageNo = 1, pageSize = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE) {
    httpClient
      .get("/TruckingFee/MoocReport", { params: this.getParamsSearch(pageNo, pageSize) })
      .then((res) => {
        const data = res?.data?.data ?? [];
        const pagination = res?.data?.pagination ?? {};
        this.setState({ records: data, pagination });
      })
      .catch(() => {
        this.setState({ records: [], pagination: {} });
      });
  }
  onChangeFieldSearch = (item) => {
    if (item) {
      if (item.value != this.state.field)
        this.setState({
          isDisplaySearchField: true,
          field: item,
          valueSearch: "",
        });
    } else {
      this.setState({
        isDisplaySearchField: false,
        field: null,
        valueSearch: "",
      });
    }
  };
  onChangeSearchValue = (e) => {
    const valueSearch = e.target.value;
    this.setState({
      valueSearch,
    });
  };
  handleKeyUp = (e) => {
    if (e.key === "Enter") {
      this.handleSearch();
    }
  };
  renderSearchAddForm() {
    return (
      <Row className="align-items-center" form>
        <Col lg={12} md={12} sm={12} className="mb-1">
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
              isOutsideRange={(day) => false}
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
              {...this.state.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  changePageData = (page, pageSize) => {
    this.setState({ paramsSearch: { ...this.state.paramsSearch, Page: page, PageSize: pageSize } });
    this.handleSearch(page, pageSize);
  };

  mapData(data, pagination) {
    return data.map((item, index) => {
      const STT = pagination
        ? (pagination.pageNo - 1) * pagination.pageSize + index + 1
        : index + 1;
      return {
        ...item,
        STT,
        StartDateTime: item?.StartDateTime
          ? formatDateTime(item?.StartDateTime)
          : "",
        EndDateTime: item?.EndDateTime ? formatDateTime(item?.EndDateTime) : "",
        MoocNo: item?.SemiTrailerNo,
        TotalKm: item?.TotalKm ?? 0,
      };
    });
  }
  renderTableData() {
    const { loading } = this.props;
    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`${SCREEN_NAME.SEMI_TRAILER_REPORT.key}TableData`}
          dataSource={this.mapData(this.state.records, this.state.pagination)}
          pageSize={import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            customizable: true,
          }}
          allowSelection
          filterBy={{
            MoocNo: "input",
            PlateNo: "input",
            onSearch: this.handleFilter,
          }}
          striped
          columnsFixed={4}
          summaryBy={{
            label: "Tổng",
            aggregations: [
              {
                index: "TotalKm",
                func: "sum",
              },
            ],
          }}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <OverlayWrapper active={this.props.otherLoading}>
        <div>
          <Row>
            <Col>
              <Card className={styleWithCard()}>
                {this.renderSetupDialog()}
                <CardHeader>{this.renderExportFile()}</CardHeader>
                <CardBody>
                  {this.renderSearchAddForm()}
                  {this.renderTableData()}
                  {this.renderPagination()}
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state) => ({
  columns: state.setupDialogStore.displayColumns,
  dataItems: state.settingInfoStore.dataItems,
  columnInfos: state.setupDialogStore.displayColumnInfos,
});

const mapDispatchToProps = {
  fetchSetupDialogColumns,
  exportExcel,
  getSettingInfoByGroupId,
  getMoocReportAc,
};

export default connect(mapStateToProps, mapDispatchToProps)(index);
