import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import 'moment/locale/vi';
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
  ModalHeader,
  Row,
} from "reactstrap";
import { exportExcel, updateShowAlert } from "actions";
import {
  actionSearch,
  actionSearchAll,
  createData,
  deleteData,
  getListDataPerpage,
  updateData,
} from "actions/repair/expirationDate";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { downloadExcel } from "commons/exportUtils.js";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue } from "commons/SelectUtils";
import { formmatDateToDDMMYYYYY } from "commons/utils";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  EXPIRATION_TYPE,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import { getStatusExpired } from "Pages/AnnualFees/utils";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm.js";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import MyFormCreateUpdate from "./form/edit";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";
import { EditOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const VI_MONTHS = [
  "Tháng 1",
  "Tháng 2",
  "Tháng 3",
  "Tháng 4",
  "Tháng 5",
  "Tháng 6",
  "Tháng 7",
  "Tháng 8",
  "Tháng 9",
  "Tháng 10",
  "Tháng 11",
  "Tháng 12",
];

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);

class ExpirationDate extends React.Component {
  constructor(props) {
    super(props);

    const startDate = moment().locale("vi").subtract(6, "days");
    const endDate = moment().locale("vi").add(20, "days");

    this.state = {
      renderAlert: false,
      listPerPage: [],
      // valueSearch: '',
      month: moment().format("YYYY-MM"),
      startDate: moment().startOf("month").format("YYYY-MM-DD"),
      endDate: moment().format("YYYY-MM-DD"),
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      searchPayload2: null,
      searchPayload: {
        value: "",
        startDate,
        endDate,
      },
      disableExcel: false,
    };
    this.table = React.createRef();
  }
  handleSearchData = (
    { PageNo, PageSize } = {},
    searchParams = this.state.searchParams,
    date = this.state.searchPayload,
  ) => {
    // const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    // let { valueSearch } = this.state;
    // if (valueSearch !== '') {
    //   this.props.actionSearch(valueSearch, 1, pageSize);
    // } else {
    //   this.props.getListDataPerpage(1, pageSize);
    // }

    const { startDate, endDate } = date;
    const fromDate = startDate ? startDate.format("YYYY-MM-DD") : "";
    const toDate = endDate ? endDate.format("YYYY-MM-DD") : "";
    const Page = PageNo || 1;
    const pageSize =
      PageSize || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    const searchPayloadFormat = {
      fromDate,
      toDate,
      Page,
      pageSize,
      ...searchParams,
    };
    // if (value === '' && startDateString === '' && endDateString === '') {
    //   this.props.getListDataPerpage(pageNo, pageSize);
    //   return;
    // }
    this.setState({ searchPayload2: searchPayloadFormat });
    this.props.actionSearch(searchPayloadFormat);
  };
  componentDidMount() {
        moment.locale('vi');
    this.props
      .fetchSetupDialogColumns("ExpirationRepair")
      .then((res) => {
        this.handleSearchData();
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getSettingInfoByGroupId(2);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
    }
    if (this.props.isShowMessage !== nextProps.isShowMessage) {
      // this.props.getListDataPerpage(1, parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE));
      this.handleSearchData();
    }
  }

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

  changePageData = (pageNo, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    // const { startDate, endDate, value } = this.state.searchPayload;
    // const startDateString = startDate ? startDate.format('YYYY-MM-DD') : '';
    // const endDateString = endDate ? endDate.format('YYYY-MM-DD') : '';
    // const searchPayloadFormat = { startDateString, endDateString, value, pageNo, pageSize }
    // if (this.props.isSearch) {
    //   this.props.actionSearch(searchPayloadFormat);
    // } else {
    this.handleSearchData({ PageNo: pageNo, PageSize: pageSize });
    // }
  };

  onClickDelete(id) {
    this.props.deleteData(id);
  }

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;

    let data = {
      TractorTrailerId: getValue(payload.TractorTrailerId),
      WarningName: payload.WarningName,
      ReplacementExpirationDate: payload.ReplacementExpirationDate,
      Note: payload.Note,
    };
    if (modalStatus === "create") {
      this.props.createData({
        ...data,
        IsUsed: moment(data.ReplacementExpirationDate) >= moment(),
      });
    } else {
      this.props.updateData({
        ...data,
        Id: modalData.Id,
        IsUsed: getValue(payload.IsUsed),
      });
    }
  }

  // exportExel = () => {
  //   let title = 'Quản lý quá hạn';
  //   if (this.props.isSearch) {
  //     const { startDate, endDate } = this.state.searchPayload;
  //     if (startDate) title += 'Từ ngày' + startDate.format('YYYY-MM-DD');
  //     if (endDate) title += 'Đến ngày' + endDate.format('YYYY-MM-DD');
  //     downloadExcel(
  //       `expirationDateRepairTable`,
  //       `Quản lý quá hạn ${moment().format('YYYY-MM')}.xlsx`,
  //       'Data',
  //       this.props.displayColumnInfos,
  //       title,
  //       this.props.dataItems
  //     );
  //   } else {
  //     downloadExcel(
  //       `expirationDateRepairTable`,
  //       `Quản lý quá hạn ${moment().format('YYYY-MM')}.xlsx`,
  //       'Data',
  //       this.props.displayColumnInfos,
  //       `Quản lý quá hạn`,
  //       this.props.dataItems
  //     );
  //   }
  // };

  exportExel = () => {
    const { searchPayload2, searchPayload } = this.state;
    this.setState({ disableExcel: true });
    const page = 1;
    const pageSize = 500;
    const exportParams = {
      ...(searchPayload2 || {}),
      Page: page,
      pageSize,
    };
    const fromDateText = exportParams.fromDate
      ? moment(exportParams.fromDate).format("DD/MM/YYYY")
      : searchPayload?.startDate
      ? searchPayload.startDate.format("DD/MM/YYYY")
      : "";
    const toDateText = exportParams.toDate
      ? moment(exportParams.toDate).format("DD/MM/YYYY")
      : searchPayload?.endDate
      ? searchPayload.endDate.format("DD/MM/YYYY")
      : "";
    const exportTitle = `Quản lý quá hạn${
      fromDateText || toDateText
        ? ` từ ngày ${fromDateText}${toDateText ? ` - đến ngày ${toDateText}` : ""}`
        : ""
    }`;
    const resultsAll = GetAllDataDowload(
      exportParams,
      this.props.actionSearchAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: this.mapData(res, undefined, true),
          displayColumnInfos: this.props.displayColumnInfos,
          sheetName: `Quản lý quá hạn ${moment().format("YYYY-MM")}`,
          title: exportTitle,
          companyInfo: this.props.dataItems,
          // formulas: aggregations
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
  };

  //   onClickPrintPdf() {
  //     const docDefinition = this.createDocDefinition();
  //     pdfMake.createPdf(docDefinition).print();
  //   }

  //   onClickDownloadPdf() {
  //     let date = new Date();
  //     const docDefinition = this.createDocDefinition();
  //     pdfMake
  //       .createPdf(docDefinition)
  //       .download(
  //         `Báo cáo tồn kho_ ${parseInt(date.getDate()) < 10 ? '0' + date.getDate() : date.getDate()}${
  //           parseInt(date.getMonth() + 1) < 10 ? '0' + parseInt(date.getMonth() + 1) + '' : date.getMonth() + 1
  //         }${date.getFullYear()}`
  //       );
  //   }

  onHandleDateChange(startDate, endDate) {
    // const startDateString = startDate ? startDate.format('YYYY-MM-DD') : null;
    // const endDateString = endDate ? endDate.format('YYYY-MM-DD') : null;
    const currentSearchPayload = this.state.searchPayload;
    this.setState({
      searchPayload: {
        ...currentSearchPayload,
        startDate: startDate,
        endDate: endDate,
      },
    });
    this.handleSearchData(undefined, undefined, { startDate, endDate });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="ExpirationRepair"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderActions(item, i) {
    const isUsed =
      item.IsUsed && moment(item.ReplacementExpirationDate) >= moment();
    const DISABLED_EXPIRATION_TYPES = [
      EXPIRATION_TYPE.ANNUAL_FEES,
      EXPIRATION_TYPE.REPAIR,
    ];
    const isDisabledByType = DISABLED_EXPIRATION_TYPES.includes(
      item.WarningCategoryId,
    );
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={() => this.onClickEdit(item)}
            color="warning"
            disabled={!isUsed || isDisabledByType ? true : false}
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
            disabled={isDisabledByType ? true : false}
          />
        </div>
      </React.Fragment>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý quá hạn" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              {/* <Button color="secondary" className="btn" onClick={this.exportExel}>
                <i className="fa fa-file-excel" aria-hidden="true" style={{ color: 'green' }}></i> Excel
              </Button> */}
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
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

  renderHeaderTable() {
    return (
      <Row className="align-items-center mb-1">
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
                  {this.state.modalStatus === "create"
                    ? "Thêm mới thông tin quản lý quá hạn"
                    : "Cập nhật thông tin quản lý quá hạn"}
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

  //   createTableDataDataSet(arr) {
  //     const isStyleCurrency = [
  //       'Price',
  //       'total',
  //       'SparePartRemain',
  //       'Import',
  //       'Export',
  //       'Remain',
  //       'ActualQuantityInventory',
  //       'different'
  //     ];
  //     return arr.map((data, index) => {
  //       return columnValue.map((column) => {
  //         return {
  //           text: this.mapValueDisplayDocument(data[column.index], column.index, index, data),
  //           alignment: isStyleCurrency.includes(column.index + '') ? 'right' : ''
  //         };
  //       });
  //     });
  //   }

  //   createDocDefinition() {
  //     let { dataItems, listAll } = this.props;
  //     const arr = this.createTableDataDataSet(listAll);
  //     const docDefinition = {
  //       pageSize: 'A3',
  //       pageOrientation: 'landscape',
  //       content: [
  //         renderHeaderReportPrint(dataItems, dataImg),
  //         { text: 'BÁO CÁO TỒN KHO ', style: 'header' },
  //         {
  //           text: `${this.state.month}`,
  //           alignment: 'center',
  //           margin: [0, 0, 0, 5],
  //           italics: true
  //         },
  //         {
  //           style: 'tableExample',
  //           table: {
  //             // widths: [30, "*", 100, "*", "*", "*", "*", "*", 50, 100, 100, 150],
  //             body: [columnHeaderWarehouse, columnSubHeaderWarehouse, ...arr]
  //           }
  //         },
  //         {
  //           text: '.........., ngày ..... tháng ..... năm 20.....',
  //           style: 'author'
  //         },
  //         { text: 'Người lập phiếu', style: 'author' }
  //       ],
  //       styles: styleExportFile,
  //       defaultStyle: {}
  //     };
  //     return docDefinition;
  //   }

  handleChangeValueSearch = (event) => {
    let valueSearch = event.target.value;
    const currentSearchPayload = this.state.searchPayload;
    this.setState({
      searchPayload: {
        ...currentSearchPayload,
        value: valueSearch,
      },
    });
  };

  onTextSearchKeyUp = (event) => {
    if (event.key === "Enter") {
      this.handleSearchData();
    }
  };

  renderSearchAddForm() {
    return (
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
          {/* <Card>
            <CardBody > */}
                <FormGroup>
                  {/* <Label>Ngày quá hạn</Label> */}
                  <InputGroup>
                    <InputGroupAddon addonType="prepend">
                      <InputGroupText>
                        <i className="fa fa-calendar"></i>
                        <span
                          style={{ fontStyle: "italic", marginLeft: "5px" }}
                        >
                          Ngày quá hạn
                        </span>
                      </InputGroupText>
                    </InputGroupAddon>
                    <DateRangePicker
                      startDate={this.state.searchPayload.startDate?.locale("vi")}
                      startDatePlaceholderText="Từ ngày"
                      endDatePlaceholderText="Đến ngày"
                      startDateId="startDate"
                      endDate={this.state.searchPayload.endDate?.locale("vi")}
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
                       monthFormat="MMMM YYYY"
                      weekDayFormat="dd"
                      renderMonthElement={({ month, onMonthSelect, onYearSelect }) => (
                        <div style={{ display: "flex", justifyContent: "center", gap: 8, paddingBottom: 8 }}>
                          <select
                            value={month.month()}
                            onChange={(event) => onMonthSelect(month, event.target.value)}
                            style={{ padding: "4px 6px" }}
                          >
                            {VI_MONTHS.map((label, index) => (
                              <option key={label} value={index}>
                                {label}
                              </option>
                            ))}
                          </select>
                          <select
                            value={month.year()}
                            onChange={(event) => onYearSelect(month, event.target.value)}
                            style={{ padding: "4px 6px" }}
                          >
                            {Array.from({ length: 11 }, (_, index) => month.year() - 5 + index).map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      enableOutsideDays
                      showClearDates
                    />
                  </InputGroup>
                </FormGroup>
          {/* </CardBody>
          </Card> */}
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

  setSearchParamsAndSearch = (data) => {
    const searchParams = {
      WarningName: data.SparePart,
      PlateNo: data.TractorTrailer,
    };
    this.setState({ searchParams });

    this.handleSearchData(undefined, searchParams);
  };

  mapData = (data, pagination, isExport = false) => {
    const newData = data?.map((item, i) => {
      // const isUsed = item.IsUsed && moment(item.ReplacementExpirationDate) > moment() ? true : false;
      // sửa chữa : IsSolved = true =>đã hoàn thành , false => chưa hoàn thành
      // phí thường niên : IsUsed = false => k áp dụng (hoàn thành) , true : áp dụng
      const isActive = item.IsFromReparing ? !item.IsSolved : item.IsUsed;
      const WarningStatus = getStatusExpired(
        item.ReplacementExpirationDate,
        isActive,
      );
       const isHighlightUrgent = WarningStatus?.value === 3 || WarningStatus?.value === 4;
      const plateNo = item.TractorTrailer
        ? item.TractorTrailer.PrePlateNo + "-" + item.TractorTrailer.PlateNo
        : "";
      const rowIndex =
        i +
        1 +
        (pagination
          ? parseInt(this.props.pagination.pageSize) *
            (this.props.pagination.pageNo - 1)
          : 0);

      return {
        ...item,
        TractorTrailer: plateNo,
        _highlightTractorTrailer: isExport && isHighlightUrgent,
        SparePart: item.WarningName ? item.WarningName : "",
        RepairDate: item.RepairDate ? item.RepairDate.slice(0, 10) : "",
        ReplacementExpirationDate: formmatDateToDDMMYYYYY(
          item.ReplacementExpirationDate,
        ),
        no: rowIndex,

        // IsUsed: (
        //   <div style={{ textAlign: 'center' }}>
        //     <Badge color={isUsed ? 'danger' : 'success'}>{isUsed ? 'Đang hoạt động' : 'Hoàn thành'}</Badge>
        //   </div>
        // ),
        IsUsed: isExport ? WarningStatus.label : (
          <div style={{ textAlign: "center" }}>
            <Badge color={WarningStatus.color}> {WarningStatus.label}</Badge>
          </div>
        ),
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.props;
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined
        ? listPerPage
        : [];

    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`expirationDateRepairTable`}
          dataSource={this.mapData(dataRender, this.props.pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={`${styleWithScrollTable("max-content-carmanage")} custom-table-v2`}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: listPerPage.klength === 0 || loading || this.props.pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            SparePart: "input",
            TractorTrailer: "input",
            onSearch: this.setSearchParamsAndSearch,
          }}
        />
      </React.Fragment>
    );
  }

  render() {
    // console.log("listPerPage", this.props.listPerPage);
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
                {this.renderHeaderTable()}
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
  listPerPage: state.expirationDateReducers.listPerPage,
  listSparepart: state.expirationDateReducers.listSparepart,
  loading: state.expirationDateReducers.loading,
  pagination: state.expirationDateReducers.pagination,
  typeMessage: state.expirationDateReducers.typeMessage,
  message: state.expirationDateReducers.message,
  isShowMessage: state.expirationDateReducers.isShowMessage,
  isSearch: state.expirationDateReducers.isSearch,
  isCloseModal: state.expirationDateReducers.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  listAll: state.expirationDateReducers.listAll,
  columns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getListDataPerpage: (pageNo, pageSize) =>
      dispatch(getListDataPerpage(pageNo, pageSize)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearch: (searchPayloadFormat) =>
      dispatch(actionSearch(searchPayloadFormat)),
    actionSearchAll: (params) => dispatch(actionSearchAll(params)),
    createData: (payload) => dispatch(createData(payload)),
    updateData: (payload) => dispatch(updateData(payload)),
    deleteData: (id) => dispatch(deleteData(id)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(ExpirationDate);
