import React from "react";
import { connect } from "react-redux";
import Select from "react-select";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
import { getAllSparePartGroup } from "actions/repair/sparePartsManagement.js";
import { getAllSuppier } from "actions/repair/supplier.js";
import { updateShowAlert } from "actions";
import {
  actionCalculateRemainingAmount,
  actionSearchData,
  actionSearchDataAll,
  getAllData,
  getAllSparepartInfo,
  getDataPerPage,
  updateData,
} from "actions/report/warehouse.js";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { decodeColumnsTree } from "commons/columnTreeUtils";
import exportExcel from "commons/export/exportExcel.js";
import { createPdfTableData, downloadExcel } from "commons/exportUtils.js";
import { GetAllDataDowload } from "commons/GetAllDataDowload.js";
import { formatNumberToReadableString } from "commons/MathUtils.js";
import { getValue, normalizeToOptions } from "commons/SelectUtils.js";
import { renderHeaderReportPrint } from "commons/utils.js";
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
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom.js";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew/index.js";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import { columnHeader } from "./column.js";
import { columnValue, styleExportFile } from "./columRenderFile";
import MyFormCreateUpdate from "./form/edit";
import { CalculatorOutlined, FilePdfOutlined, PrinterOutlined, SettingOutlined, UnorderedListOutlined } from '@ant-design/icons';

import "./style.css";
import { Tooltip } from "antd";

pdfMake.vfs = pdfFonts;
const CustomizeTable = React.lazy(
  () => import("../../../views/CustomizeTable/CustomizeTable"),
);
const GET_ALL_SEARCH_PAGE_SIZE = 1000000;
class WarehouseReport extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      showSearch: true,
      month: moment().format("YYYY-MM"),
      startDate: moment().startOf("month").format("YYYY-MM-DD"),
      endDate: moment().format("YYYY-MM-DD"),
      idParams: "",
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      dataSource: [],
      Customer: null,
      SparePartGroup: null,
      aggregations: [
        "total",
        "SparePartRemain",
        "Import",
        "Export",
        "Remain",
        "AdjustQuantity",
      ],
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("WarehouseReport")
      .then((res) => {
        this.props.getDataPerPage(
          "",
          this.state.month,
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getAllSparePartGroup();
    this.props.getAllSparepartInfo();
    this.props.getSettingInfoByGroupId(2);
    this.props.getAllData("", this.state.month);
    this.props.getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage != nextProps.listPerPage) {
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
      const { listPerPage } = nextProps;
      const dataRender =
        listPerPage && listPerPage.length > 0 && nextProps.pagination
          ? listPerPage
          : [];
      const dataSource = dataRender.map((el, i) => {
        return {
          ...el,
          no:
            i +
            1 +
            (nextProps.pagination
              ? parseInt(nextProps.pagination.pageSize) *
                (nextProps.pagination.pageNo - 1)
              : 0),
          Import: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "Import",
                i,
              )
            : null,
          Export: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "Export",
                i,
              )
            : null,
          SparePartRemain: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "SparePartRemain",
                i,
              )
            : null,
          Repair: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "Repair",
                i,
              )
            : null,
          Provider: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "Provider",
                i,
              )
            : null,
          Price: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "Price",
                i,
              )
            : null,
          Remain: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "Remain",
                i,
              )
            : null,
          total: el.WarehouseExportImportDetail
            ? this.mapFieldDatatoArray(
                el.WarehouseExportImportDetail,
                "total",
                i,
              )
            : null,
          //   Remain:
          //     parseInt(item.SparePartRemain ? item.SparePartRemain : 0) +
          //     parseInt(item.Import !== undefined && item.Import !== null ? item.Import : 0) -
          //     parseInt(item.Export !== undefined && item.Export !== null ? item.Export : 0),
          //   total: formatNumberToReadableString(
          //     parseInt(
          //       parseInt(item.SparePartRemain ? item.SparePartRemain : 0) +
          //         parseInt(item.Import !== undefined && item.Import !== null ? item.Import : 0) -
          //         parseInt(item.Export !== undefined && item.Export !== null ? item.Export : 0)
          //     ) * item.Price
          //   )
        };
      });
      this.setState({
        dataSource: dataSource,
      });
    }
  }

  refetchPageData() {
    this.props.getDataPerPage(
      "",
      this.state.month,
      1,
      parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    );
    this.props.getAllSparepartInfo();
    this.props.getSettingInfoByGroupId(2);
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

  handleSearch = (
    page = 1,
    search = this.state,
    pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
  ) => {
    let idSpaparts =
      search.searchValue && search.searchValue !== ""
        ? search.searchValue.map((el) => {
            return el.value;
          })
        : "";

    let idParams = idSpaparts !== "" ? idSpaparts.join() : "";
    // console.log('idParams', idParams);
    this.setState({ idParams: idParams });
    const CustomerId = getValue(search.Customer) || "";
    const SparePartGroupId = getValue(search.SparePartGroup);

    this.props.actionSearchData(
      idParams,
      search.month,
      page,
      pageSize,
      CustomerId,
      SparePartGroupId,
    );
    this.props.getAllData("", search.month);
  };

  handleCalculateRemainingAmount() {
    this.props.actionCalculateRemainingAmount(this.state.month).then((res) => {
      this.handleSearch();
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

  mapFieldDatatoArray = (array, fieldName) => {
    if (array && array.length > 0) {
      switch (fieldName) {
        case "Import": {
          let importNumber = array.map((el) => {
            return el.Import ? el.Import : 0;
          });
          return importNumber;
        }
        case "Export": {
          let exportNumber = array.map((el) => {
            return el.Export ? el.Export : 0;
          });
          return exportNumber;
        }
        case "SparePartRemain": {
          let sparepartRemain = array.map((el) => {
            return el.SparePartRemain ? el.SparePartRemain : 0;
          });
          return sparepartRemain;
        }
        case "Repair": {
          let repair = array.map((el) => {
            return el.Repair ? el.Repair : 0;
          });
          return repair;
        }
        case "Provider": {
          let provider = array.map((el) => {
            return el.Name ? el.Name : "";
          });
          return provider;
        }
        case "Price": {
          let price = array.map((el) => {
            return el.Price ? formatNumberToReadableString(el.Price) : 0;
          });
          return price;
        }
        case "Remain": {
          let remain = array.map((item) => {
            const sparepartRemain = parseInt(
              item.SparePartRemain ? item.SparePartRemain : 0,
            );
            const importNumber = parseInt(
              item.Import !== undefined && item.Import !== null
                ? item.Import
                : 0,
            );
            const exportNumber = parseInt(
              item.Export !== undefined && item.Export !== null
                ? item.Export
                : 0,
            );
            return sparepartRemain + importNumber - exportNumber;
          });
          return remain;
        }
        case "total": {
          let total = array.map((item) => {
            let price = item.Price ? item.Price : 0;
            const sparepartRemain = parseInt(
              item.SparePartRemain ? item.SparePartRemain : 0,
            );
            const importNumber = parseInt(
              item.Import !== undefined && item.Import !== null
                ? item.Import
                : 0,
            );
            const exportNumber = parseInt(
              item.Export !== undefined && item.Export !== null
                ? item.Export
                : 0,
            );
            return formatNumberToReadableString(
              parseInt(sparepartRemain + importNumber - exportNumber) * price,
            );
          });
          return total;
        }

        default:
          return "";
      }
    } else {
      return [];
    }
  };

  changePageData = (pageNo, pageSize) => {
    // if (this.props.isSearch) {
    //   this.props.actionSearchData(
    //     this.state.idParams,
    //     this.state.month,
    //     pageNo,
    //     parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
    //     this.state.Customer?.value || ''
    //   );
    // } else {
    //   this.props.getDataPerPage(
    //     '',
    //     moment().format('YYYY-MM'),
    //     pageNo,
    //     parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
    //   );
    // }
    this.handleSearch(pageNo, this.state, pageSize);
  };

  exportExel = () => {
    // downloadExcel(
    //   `dataWarehouse`,
    //   `Báo cáo tồn kho ${moment().format('YYYY-MM')}.xlsx`,
    //   'Data',
    //   //   this.props.displayColumnInfos,
    //   columnHeader,
    //   `Báo cáo tồn kho`,
    //   this.props.dataItems
    // );
    const { month, Customer, SparePartGroup, idParams } = this.state;
    // const Page = 1;
    // const PageSize = 100;
    // const CustomerId = Customer ? Customer.Id : '';
    // const SparePartGroupId = SparePartGroup ? SparePartGroup.Id : '';
    // const monthYear = month;
    // const spartPartId = idParams;

    // console.log(this.state);
    // const params = { spartPartId, monthYear, Page, PageSize, CustomerId, SparePartGroupId };

    // const resultsAll = GetAllDataDowload(params, this.props?.actionSearchDataAll).then((res) => {

    // });
    exportExcel({
      data: this.state.dataSource,
      displayColumnInfos: this.props.columns,
      sheetName: `Báo cáo tồn kho ${moment().format("YYYY-MM")}`,
      title: `Báo cáo tồn kho ${moment().format("YYYY-MM")}`,
      companyInfo: this.props.dataItems,
      formulas: this.state.aggregations.reduce(
        (a, v) => ({ ...a, [v]: "sum" }),
        {},
      ),
    }).then(() => {
      this.setState({ disableExcel: false });
    });
  };

  onClickPrintPdf() {
    // const docDefinition = this.createDocDefinition();
    const displayColumnInfos = this.props.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.columns);
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      this.state.dataSource,
    );
    pdfMake.createPdf(docDefinition).print();
  }

  onClickDownloadPdf() {
    let date = new Date();
    const displayColumnInfos = this.props.displayColumnInfos;
    const displayColumnsHierachy = decodeColumnsTree(this.props.columns);
    const docDefinition = this.createDocDefinition(
      displayColumnInfos,
      displayColumnsHierachy,
      this.state.dataSource,
    );
    // const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(
        `Báo cáo tồn kho_ ${parseInt(date.getDate()) < 10 ? "0" + date.getDate() : date.getDate()}${
          parseInt(date.getMonth() + 1) < 10
            ? "0" + parseInt(date.getMonth() + 1) + ""
            : date.getMonth() + 1
        }${date.getFullYear()}.pdf`,
      );
  }

  onTextSearchChange(values) {
    this.setState({
      searchValue: values,
    });
  }

  onHandleDateChange(e) {
    const selectMonth = e.target.value;
    var m = selectMonth ? moment(selectMonth) : moment();
    // const startDate = m.startOf('month').format('YYYY-MM-DD');
    // let endDate = '';
    // // if current month, enddate = current date
    // if (m.month() === moment().month()) {
    //   endDate = moment().format('YYYY-MM-DD');
    // } else {
    //   endDate = m.endOf('month').format('YYYY-MM-DD');
    // }
    this.setState({
      month: m.format("YYYY-MM"),
      // startDate: startDate,
      // endDate: endDate
    });
    const search = {
      ...this.state,
      month: m.format("YYYY-MM"),
      // startDate: startDate,
      // endDate: endDate
    };
    const page = 1;
    this.handleSearch(page, search);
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
    this.props.updateData(data).then((res) => {
      this.refetchPageData();
    });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="WarehouseReport"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    const { listAll } = this.props;
    return (
      <div>
        <Row>
          <Col md="4" xs="4">
            <HearderCardTitleAndZoom title="Báo cáo tồn kho" />
          </Col>
          <Col md="8" xs="8">
            <div className="d-flex" style={{ float: "right" }}>
              {(localStorage.getItem("userId") == 1 ||
                localStorage.getItem("userId") == 2) && (
                <Button
                  className="btn-primary"
                  onClick={(event) => this.handleCalculateRemainingAmount()}
                >
                  <CalculatorOutlined /> Tính tồn kho
                </Button>
              )}
              <Tooltip title="1 trang">
                <Button
                  className="second-btn"
                  onClick={() =>
                    this.handleSearch(1, undefined, GET_ALL_SEARCH_PAGE_SIZE)
                  }
                >
                  <UnorderedListOutlined />
                </Button>
              </Tooltip>

              <CustomBtn
                onHandleClick={() => {
                  this.exportExel();
                }}
              />
              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={
                  listAll !== undefined && listAll !== null ? false : true
                }
              >
                <FilePdfOutlined style={{ color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickPrintPdf()}
                  disabled={
                    listAll !== undefined && listAll !== null ? false : true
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

  mapValueDisplayDocument = (value, indexValue, i, data) => {
    switch (indexValue) {
      case "no":
        return i + 1;
      case "Price":
        return data.Price ? formatNumberToReadableString(data.Price) : "";
      case "total":
        return data.Price && data.SparePartRemain && data.Import && data.Export
          ? formatNumberToReadableString(
              parseInt(data.Price) *
                (parseInt(data.SparePartRemain ? data.SparePartRemain : 0) +
                  parseInt(
                    data.Import !== undefined && data.Import !== null
                      ? data.Import
                      : 0,
                  ) -
                  parseInt(
                    data.Export !== undefined && data.Export !== null
                      ? data.Export
                      : 0,
                  )),
            )
          : 0;
      //   case "different":
      //     let sparePartRemain = parseInt(
      //       data.SparePartRemain !== undefined && data.SparePartRemain !== null
      //         ? data.SparePartRemain
      //         : 0
      //     );
      //     let importSpapart = parseInt(
      //       data.Import !== undefined && data.Import !== null ? data.Import : 0
      //     );
      //     let exportSpapart = parseInt(
      //       data.Export !== undefined && data.Export !== null ? data.Export : 0
      //     );
      //     let ActualQuantityInventory = parseInt(
      //       data.ActualQuantityInventory !== undefined &&
      //         data.ActualQuantityInventory !== null
      //         ? data.ActualQuantityInventory
      //         : 0
      //     );
      //     return (
      //       sparePartRemain +
      //       importSpapart -
      //       exportSpapart -
      //       ActualQuantityInventory
      //     );
      case "Remain":
        let SparePartRemain = parseInt(
          data.SparePartRemain !== undefined && data.SparePartRemain !== null
            ? data.SparePartRemain
            : 0,
        );
        let importData = parseInt(
          data.Import !== undefined && data.Import !== null ? data.Import : 0,
        );
        let exportData = parseInt(
          data.Export !== undefined && data.Export !== null ? data.Export : 0,
        );
        return SparePartRemain + importData - exportData;
      case "Repair":
        return data.Repair ? data.Repair : 0;
      default:
        return value !== undefined && value !== null ? value : "";
    }
  };

  createTableDataDataSet(arr) {
    const isStyleCurrency = [
      "Price",
      "total",
      "SparePartRemain",
      "Import",
      "Export",
      "Remain",
      "Repair",
      //   "ActualQuantityInventory",
      //   "different",
    ];
    return arr.map((data, index) => {
      return columnValue.map((column) => {
        return {
          text: this.mapValueDisplayDocument(
            data[column.index],
            column.index,
            index,
            data,
          ),
          alignment: isStyleCurrency.includes(column.index + "") ? "right" : "",
        };
      });
    });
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
    let { dataItems, listPerPage } = this.props;
    const columns = this.createPdfColumnsDataSet(displayColumnsHierachy);
    const data = this.createPdfDataDataSet(displayColumnInfos, reports);
    // let date = new Date();
    // const arr = this.createTableDataDataSet(listPerPage);
    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BÁO CÁO TỒN KHO ", style: "header" },
        {
          text: `${this.state.month}`,
          alignment: "center",
          margin: [0, 0, 0, 5],
          italics: true,
        },
        {
          style: "tableExample",
          table: {
            // widths: [30, "*", 100, "*", "*", "*", "*", "*", 50, 100, 100, 150],
            // body: [columnHeaderWarehouse, columnSubHeaderWarehouse, ...arr]
            body: [...columns, ...data],
          },
        },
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
  onChangeSparePartGroup = (value) => {
    this.setState({
      SparePartGroup: value,
    });
    const search = {
      ...this.state,
      SparePartGroup: value,
    };
    const page = 1;
    this.handleSearch(page, search);
  };
  renderSearchAddForm() {
    const { listSparepart } = this.props;
    const listSparepartRender = listSparepart
      ? listSparepart.map((item) => {
          return {
            label: `${item.SparePartName}`,
            value: item.Id,
          };
        })
      : [];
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
      <Row className="mb-1">
        <Col md={3} lg={3} sm={6}>
          <Select
            options={this.props.SparePartGroup}
            placeholder="Chọn loại kho"
            value={this.state.SparePartGroup}
            onChange={this.onChangeSparePartGroup}
            isClearable
          />
        </Col>
        <Col lg={4} md={4} sm={6}>
          <InputGroup>
            <InputGroupAddon addonType="prepend">
              <InputGroupText>
                <i className="fa fa-calendar"></i>
              </InputGroupText>
            </InputGroupAddon>
            <Input
              type="month"
              value={this.state.month}
              max={moment().format("YYYY-MM")}
              onChange={(value) => this.onHandleDateChange(value)}
            />
          </InputGroup>
        </Col>

        
        {/* <Col>
          <Select
            placeholder={'Tìm kiếm theo vật tư'}
            value={this.state.searchValue}
            onChange={(values) => this.onTextSearchChange(values)}
            options={listSparepartRender}
            isMulti
          />
        </Col>
        <Col>
          <Select
            placeholder={'Tìm kiếm theo nhà cung cấp'}
            value={this.state.Customer}
            onChange={(value) => this.setState({ Customer: value })}
            options={this.props.suppliers}
            isClearable
          />
        </Col>
        <Col>
          <Button type="button" color="primary" onClick={(event) => this.handleSearch()}>
            <i className="fa fa-search" /> Tìm kiếm
          </Button>
        </Col> */}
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

  setSearchParamsAndSearch = (data) => {
    this.setState({
      Customer: data.Provider,
      searchValue: data.SparePartName,
    });
    const search = {
      ...this.state,
      Customer: data.Provider,
      searchValue: data.SparePartName,
    };
    this.handleSearch(undefined, search);
  };

  renderTableData() {
    const { loading, listPerPage } = this.props;
    const { listSparepart } = this.props;
    const listSparepartRender = listSparepart
      ? listSparepart.map((item) => {
          return {
            label: `${item.SparePartName}`,
            value: item.Id,
          };
        })
      : [];
    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`dataWarehouse`}
          dataSource={this.state.dataSource}
          pageSize={
            this.props.pagination?.pageSize ||
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
          }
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
          summaryBy={{
            label: "Tổng",
            aggregations: [...this.state.aggregations].map((field) => ({
              index: field,
              func: "sum",
            })),
          }}
          allowSelection
          filterBy={{
            SparePartName: listSparepartRender,
            Provider: { options: this.props.suppliers, isNotMulti: true },
            onSearch: this.setSearchParamsAndSearch,
          }}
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
  listPerPage: state.wareHouseReportReducers.listPerPage,
  listSparepart: state.wareHouseReportReducers.listSparepart,
  loading:
    state.wareHouseReportReducers.loading ||
    state.settingInfoStore.loading ||
    state.setupDialogStore.loading ||
    state.customerStore.isLoading,
  pagination: state.wareHouseReportReducers.pagination,
  typeMessage: state.wareHouseReportReducers.typeMessage,
  message: state.wareHouseReportReducers.message,
  isShowMessage: state.wareHouseReportReducers.isShowMessage,
  isSearch: state.wareHouseReportReducers.isSearch,
  isCloseModal: state.wareHouseReportReducers.isCloseModal,
  dataItems: state.settingInfoStore.dataItems,
  listAll: state.wareHouseReportReducers.listAll,
  columns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  suppliers: normalizeToOptions(state.supplierStore.suppliers, "CustomerName"),
  SparePartGroup: normalizeToOptions(
    state.SparePartStore.sparePartGroup,
    "Name",
  ),
});

const mapDispatchToProps = {
  getDataPerPage,
  updateShowAlert,
  getAllSparepartInfo,
  actionSearchData,
  actionSearchDataAll,
  getSettingInfoByGroupId,
  getAllData,
  updateData,
  fetchSetupDialogColumns,
  getAllSuppier,
  getAllSparePartGroup,
  actionCalculateRemainingAmount,
};
export default connect(mapStateToProps, mapDispatchToProps)(WarehouseReport);
