import React, { Component } from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { toast } from "react-toastify";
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
  Row,
} from "reactstrap";
import ModalHeader from "reactstrap/lib/ModalHeader";
import {
  actionGetAllContainers,
  actionGetAllMoocs,
  actionGetSafeLoadOfSemiTrailer,
  actionGetTruckingFeePerPage,
  actionGetVehiclesByID,
  actionSearchByFieldTruckingFeeV2,
  actionSearchByFieldTruckingFeeV2All,
  actionUpdateContWeight,
  exportExcel,
  fetchSetupDialogColumns,
  getInteralVehicles,
  getSettingInfoByGroupId,
  updateShowAlert,
} from "actions";
import { downloadExcel } from "commons/exportUtils";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  combinePlateNo,
  composeRouteName,
  createTableDocToPdfCustomer,
  formmatDateToDDMMYYYYY,
  renderHeaderReportPrint,
} from "commons/utils";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import { dataImg } from "file/logo-image";
import moment from "moment";
import { styleExportFile } from "Pages/Report/RouteCost/columRenderFile";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import EditForm from "./editForm";
import MyForm from "./form";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";

pdfMake.vfs = pdfFonts;
export class index extends Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      searchValue: "",
      showSearch: true,
      month: moment().format("YYYY-MM"),
      dataSource: [],
      isShowModalSetup: false,
      listCar: [],
      listMooc: [],
      listCont: [],
      CarSelected: null,
      ContSelected: null,
      contWeight: null,
      MoocSelected: null,
      firstCalculationMethod: null,
      secondCalculationMethod: null,
      isOpenFormModal: false,
      isShowEdit: false,
      startDate: null,
      endDate: null,
      valueSearch: "",
      field: {
        label: "Số xe",
        value: "LicencePlate",
      },
      isDisplaySearchField: true,
      modalUD: {},
      params: {},
    };
    this.table = React.createRef();
  }
  componentDidMount() {
    this.props.fetchSetupDialogColumns(
      SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.key,
    );
    this.props.getSettingInfoByGroupId(2);
    // this.props.actionGetSafeLoadOfSemiTrailer()
    this.handleSearch(1);
    Promise.all([
      this.props.getInteralVehicles(),
      this.props.actionGetAllMoocs(),
      this.props.actionGetAllContainers(),
    ]).catch(() => {
      toast.error("Đã xảy ra lỗi", {
        position: toast.POSITION.TOP_CENTER,
        autoClose: TIME_SHOW_ALERT_MESS,
      });
    });
  }
  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.listCar !== this.props.listCar) {
      const listTrailor = nextProps.listCar.map((item) => {
        return {
          ...item,
          label: item.PrePlateNo + "-" + item.PlateNo,
          value: item.Id,
        };
      });
      this.setState({
        listCar: listTrailor,
      });
    }
    if (nextProps.moocData !== this.props.moocData) {
      const listSemi = nextProps.moocData.map((item) => {
        return {
          ...item,
          label: item.SemiTrailerNo,
          value: item.Id,
        };
      });
      this.setState({
        listMooc: listSemi,
      });
    }
    if (nextProps.containersData === this.props.containersData) {
      const listCont = nextProps.containersData.map((item) => {
        return {
          ...item,
          label: item.Abbr,
          value: item.Id,
        };
      });
      this.setState({
        listCont,
      });
    }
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
      }, 3000);
    }
  }
  // UNSAFE_componentWillUpdate(nextProps) {
  //   if (nextProps.loading) {
  //     return;
  //   }
  //   if (nextProps.isShowMessage) {
  //     if (this.state.renderAlert) {
  //       return;
  //     }
  //     this.setState({ renderAlert: nextProps.isShowMessage });
  //     this.props.updateShowAlert();
  //     setTimeout(() => {
  //       this.setState({ renderAlert: false });
  //     }, 3000);
  //   }
  // }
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
  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName={SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.key}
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
      const { searchParams } = this.state;
      const resultsAll = await GetAllDataDowload(
        { ...searchParams, PageSize: 500 },
        this.props?.actionSearchByFieldTruckingFeeV2All,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.columnInfos,
        sheetName: `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}`,
        title: `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}`,
        companyInfo: this.props.dataItems,
        seachTime: {
          fromDate: moment(searchParams.startDate).format("DD/MM/YYYY"),
          toDate: moment(searchParams.endDate).format("DD/MM/YYYY"),
        },
        // formulas: this.props?.summaryBy?.reduce((a, v) => ({ ...a, [v]: 'sum' }), {})
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}.xlsx`,
      //   'Data',
      //   this.props.columnInfos,
      //   //   columnHeader,
      //   `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}`,
      //   this.props.dataItems
      // );

      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Lấy dữ liệu thất bại");
    }

    // downloadExcel(
    //   `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.key}TableData`,
    //   `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}.xlsx`,
    //   'Data',
    //   this.props.columnInfos,
    //   //   columnHeader,
    //   `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}`,
    //   this.props.dataItems
    // );
  };
  onClickPrintPdf() {
    const docDefinition = this.createDocDefinition();
    // const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  }

  onClickDownloadPdf() {
    const docDefinition = this.createDocDefinition();
    // const docDefinition = this.createDocDefinition();
    pdfMake
      .createPdf(docDefinition)
      .download(`${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.value}}.pdf`);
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
      `${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.key}TableData`,
      defaultStyle,
      size,
    );
    const docDefinition = {
      pageSize: "A3",
      pageOrientation: "landscape",
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        { text: "BÁO CÁO TẢI TRỌNG AN TOÀN CỦA ĐẦU KÉO ", style: "header" },
        // {
        //     text: `${startDate} - ${endDate}`,
        //     alignment: 'center',
        //     margin: [0, 0, 0, 5],
        //     italics: true
        // },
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
          <Col md="3" xs="3">
            <HearderCardTitleAndZoom title="Báo cáo tải trọng an toàn của đầu kéo" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <CustomBtn
                icon={"fa fa-file-excel"}
                name={"Excel"}
                disabled={this.state.disableExcel}
                disableLoading={this.props.loading}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              <Button
                className="btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.loading}
              >
                <i className="fa fa-file-pdf" style={{ color: "red" }}></i> Pdf
              </Button>
              <Button
                className="btn"
                onClick={(event) => this.onClickPrintPdf()}
                disabled={this.props.loading}
              >
                <i className="fa fa-print"></i> In
              </Button>
              <Button
                color="secondary"
                className="btn"
                onClick={this.onClickSetup}
              >
                <i className="fa fa-cog" aria-hidden="true"></i> Cài đặt
              </Button>
            </div>
          </Col>
        </Row>
      </div>
    );
  }
  async onHandleDateChange(startDate, endDate) {
    await this.setState({ startDate, endDate });
    this.handleSearch(1);
  }
  handleFilter = async (data) => {
    await this.setState({
      params: {
        Customer: data.CustomerName ?? "",
        LicencePlate: data.PlateNo ?? "",
      },
    });
    this.handleSearch(1);
  };
  handleSearch(pageNo = 1) {
    const startDate = this.state.startDate
      ? this.state.startDate.format("YYYY-MM-DD")
      : "";
    const endDate = this.state.endDate
      ? this.state.endDate.format("YYYY-MM-DD")
      : "";
    const params = { ...this.state.params };
    this.props.actionSearchByFieldTruckingFeeV2(
      params,
      startDate,
      endDate,
      pageNo,
      import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
    );
    this.setState({
      searchParams: {
        ...params,
        startDate,
        endDate,
        Page: pageNo,
        PageSize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
      },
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
    const { listCar } = this.props;
    return (
      <Row className="align-items-center" form>
        <Col lg={12} md={12} sm={12}>
          <div>
            <Row style={{ display: "flex", justifyContent: "flex-start" }}>
              <Col lg={4} md={5} sm={12}>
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
              {/* <Col lg={3} md={3} sm={6} style={{ marginLeft: -70 }}>
                <Select
                  placeholder={'Chọn trường tìm kiếm'}
                  value={this.state.field}
                  onChange={(value) => this.onChangeFieldSearch(value)}
                  options={fieldSearchOptions}
                  // isMulti
                  // isClearable
                />
              </Col>
              {this.state.isDisplaySearchField === true && (
                <Col lg={3} md={3} sm={6}>
                  <Input
                    type="text"
                    value={this.state.valueSearch}
                    placeholder="Nhập thông tin tìm kiếm"
                    onChange={(e) => this.onChangeSearchValue(e)}
                    onKeyUp={this.handleKeyUp}
                  />
                </Col>
              )} */}
              <Col style={{ textAlign: "right" }}>
                <InputGroup className={headerPaging}>
                  <Button
                    type="button"
                    color="success"
                    onClick={(event) => this.onClickCloseFormModal()}
                  >
                    <i className="fas fa-calculator"></i> Tính tải trọng an toàn
                  </Button>
                  <CustomizePaginationNew
                    onChange={(page) => this.changePageData(page)}
                    {...this.props.pagination}
                  />
                </InputGroup>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    );
  }

  onClickCloseFormModal = () => {
    this.setState({
      isOpenFormModal: !this.state.isOpenFormModal,
    });
  };

  renderFormCalculation() {
    const { isOpenFormModal } = this.state;
    return (
      <Row className="align-items-center mb-3">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenFormModal}
                toggle={() => this.onClickCloseFormModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                  Tính toán tải trọng an toàn đầu kéo
                </ModalHeader>
                <ModalBody>
                  <MyForm
                    listCar={this.state.listCar}
                    listMooc={this.state.listMooc}
                    listCont={this.state.listCont}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  onClickEdit = (item) => {
    this.setState({
      modalUD: {
        Id: item.Id,
        ContWeight: item.ContWeight,
      },
      isShowEdit: true,
    });
  };
  onClickCloseFormModalEdit = () => {
    this.setState({
      modalUD: {},
      isShowEdit: false,
    });
  };

  handleUpdateContWeight = (payload) => {
    payload.ContWeight = convertToNumber(payload.ContWeight);
    this.props.actionUpdateContWeight(payload).then(() => {
      this.handleSearch(1);
      this.onClickCloseFormModalEdit();
    });
  };

  renderEditForm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowEdit}
                toggle={() => this.onClickCloseFormModalEdit()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseFormModalEdit()}>
                  Cập nhật thông tin chuyến hàng
                </ModalHeader>
                <ModalBody>
                  <EditForm
                    defaultValue={this.state.modalUD}
                    onHandleSubmit={this.handleUpdateContWeight}
                    handleCloseModal={this.onClickCloseFormModalEdit}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderActions(item) {
    const haveCont = item.ContSerialNo1 || item.ContSerialNo2;
    const haveMooc = item.SemiTrailerInfo;
    const isDisable = !haveCont || !haveMooc;
    return (
      <React.Fragment>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item)}
          color="warning"
          disabled={isDisable}
        >
          {" "}
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>
      </React.Fragment>
    );
  }

  getRegistrationData = (data) => {
    if (!data) return data;
    const dataWeight = data.split("/");
    const dataFormat = dataWeight.map((item) =>
      formatNumberToReadableString(item),
    );
    return dataFormat.join("/");
  };
  getFirstCalculationMethod = (GoodsWeightListOfMooc, ContLoad) => {
    const GoodsWeightMinOfMooc = GoodsWeightListOfMooc
      ? Number(GoodsWeightListOfMooc.split("/")[1])
      : 0;
    const firstCalculationMethod = GoodsWeightMinOfMooc - ContLoad;
    return firstCalculationMethod;
  };
  getSecondCalculationMethod = (DraggableWeight, semiLoad, contWeight) => {
    // second calculation method
    const DraggableWeightMinOfCar = DraggableWeight
      ? Number(DraggableWeight.split("/")[1])
      : 0;
    const SemiLoad = semiLoad || 0;
    const ContWeight = convertToNumber(contWeight) || 0;
    const secondCalculationMethod =
      DraggableWeightMinOfCar * 1.1 - SemiLoad - ContWeight + 150;
    return secondCalculationMethod;
  };
  getFinalResult = (TractorTrailer, SemiTrailerInfo, ContLoad) => {
    const firstCalculationMethod = this.getFirstCalculationMethod(
      SemiTrailerInfo?.OverallWeight,
      ContLoad,
    );
    const secondCalculationMethod = this.getSecondCalculationMethod(
      TractorTrailer?.DraggableWeight,
      SemiTrailerInfo?.SemiLoad,
      ContLoad,
    );
    const finalResult = Math.min(
      firstCalculationMethod,
      secondCalculationMethod,
    );
    return Math.round(finalResult * 10) / 10;
  };
  getContCategory = (item) => {
    const { ContSerialNo1, ContSerialNo2 } = item;
    const ContCategory = [];
    if (ContSerialNo1?.ContCategory) {
      ContCategory.push(ContSerialNo1.ContCategory.Abbr);
    }
    if (ContSerialNo2?.ContCategory) {
      ContCategory.push(ContSerialNo2.ContCategory.Abbr);
    }
    return ContCategory;
  };
  changePageData = (page) => {
    this.handleSearch(page);
  };
  mapData(data, pagination) {
    return data.map((item, index) => {
      const STT = pagination
        ? (pagination.pageNo - 1) * pagination.pageSize + index + 1
        : index + 1;
      const CustomerName = item?.Consignment?.Customer?.CustomerName;
      const TruckingDate = formmatDateToDDMMYYYYY(item.TruckingDate);
      const PlateNo = combinePlateNo(item.TractorTrailer);
      const MoocNo = item?.SemiTrailerInfo?.SemiTrailerNo;
      const Route = composeRouteName(item.StartingPoint, item.Destination);
      const DraggableWeight = this.getRegistrationData(
        item?.TractorTrailer?.DraggableWeight,
      );
      const SemiLoad = formatNumberToReadableString(
        item.SemiTrailerInfo?.SemiLoad,
      );
      const GoodWeightNotFormat = Math.max(
        item.DeliveryWeight,
        item.ReceiveWeight,
      );
      const GoodWeight = formatNumberToReadableString(GoodWeightNotFormat);
      const ContWeight = item?.ContWeight || 0;
      const ContLoad = formatNumberToReadableString(item.ContWeight);
      const LoadableWeightNotFormat = item.SemiTrailerInfo
        ? this.getFinalResult(
            item?.TractorTrailer,
            item?.SemiTrailerInfo,
            ContWeight,
          )
        : null;
      const LoadableWeight = formatNumberToReadableString(
        LoadableWeightNotFormat,
      );
      const actions = this.renderActions(item);
      const ContCategory = this.getContCategory(item);
      const Diff = formatNumberToReadableString(
        Math.round((GoodWeightNotFormat - LoadableWeightNotFormat) * 10) / 10,
      );
      const DepartureDate = formmatDateToDDMMYYYYY(item.DepartureDate);
      const TransportCompany = item.TransportCompany?.CustomerName ?? "";
      const TruckingType = item.Consignment?.TruckingType?.TruckingType ?? "";
      return {
        ...item,
        STT,
        CustomerName,
        TruckingDate,
        PlateNo,
        MoocNo,
        Route,
        DraggableWeight,
        SemiLoad,
        GoodWeight,
        ContLoad,
        LoadableWeight,
        actions,
        ContCategory,
        Diff,
        DepartureDate,
        TransportCompany,
        TruckingType,
      };
    });
  }
  renderTableData() {
    const { loading, pagination } = this.props;
    return (
      <React.Fragment>
        <CustomizeTable
          bordered
          responsive
          ref={this.table}
          id={`${SCREEN_NAME.SAFE_LOAD_OF_SEMI_TRAILER.key}TableData`}
          dataSource={this.mapData(this.props.listPerPage, pagination)}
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
            // customizable: listPerPage.length === 0 || loading || pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            CustomerName: "input",
            PlateNo: "input",
            onSearch: this.handleFilter,
          }}
          striped
          columnsFixed={4}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <OverlayWrapper active={this.props.otherLoading}>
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
                </CardBody>
              </Card>
            </Col>
          </Row>
          {this.renderFormCalculation()}
          {this.renderEditForm()}
        </div>
      </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state) => ({
  columns: state.setupDialogStore.displayColumns,
  dataItems: state.settingInfoStore.dataItems,
  data: state.safeLoadOfSemiTrailerStore.data,
  columnInfos: state.setupDialogStore.displayColumnInfos,
  pagination: state.truckingFeeStore.truckingFee.pagination,
  listCar: state.vehicleInfoStore.allData.data,
  moocData: state.moocStore.moocData?.data,
  containersData: state.containerStore.containersData.data,

  isShowMessage: state.truckingFeeStore.showMessage,
  typeMessage: state.truckingFeeStore.typeMessage,
  message: state.truckingFeeStore.alertMessage,
  loading: state.truckingFeeStore.isLoading,
  otherLoading:
    state.moocStore.isLoading ||
    state.vehicleInfoStore.isLoading ||
    state.containerStore.isLoading,
  // isShowMessageMooc: state.moocStore.isMsg,
  // isShowMessageCar: state.vehicleInfoStore.isMsg,
  // isShowMessageCont: state.containerStore.isMsg,
  listPerPage: state.truckingFeeStore.truckingFee.data,
});

const mapDispatchToProps = {
  fetchSetupDialogColumns,
  exportExcel,
  getSettingInfoByGroupId,
  actionGetSafeLoadOfSemiTrailer,
  updateShowAlert,
  getInteralVehicles,
  actionGetAllMoocs,
  actionGetVehiclesByID,
  actionGetAllContainers,
  actionGetTruckingFeePerPage,
  actionSearchByFieldTruckingFeeV2,
  actionSearchByFieldTruckingFeeV2All,
  actionUpdateContWeight,
};

export default connect(mapStateToProps, mapDispatchToProps)(index);
