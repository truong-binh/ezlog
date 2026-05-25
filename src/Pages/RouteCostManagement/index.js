import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { exportExcel } from "actions";
import { actionGetSettingInfoByGroupId } from "actions/oilNorm";
import {
  actionCreateRoadFee,
  actionDeleteRoadFee,
  actionGetRoadFeePerPage,
  actionGetRoadFeePerPageAll,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateRoadFee,
} from "actions/roadFeeManagement";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { downloadExcel } from "commons/exportUtils";
import { downloadExcelAll } from "commons/exportUtilsAll";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import {
  checkObjectSubmit,
  parseConditionToString,
  parseFormulasStringToArray,
  parseStringFormulas,
} from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  EMPTY_PAGING_RESULT_MSG,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_LENGTH,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import { toastError } from "views/renderToast";
import SetupDialog from "views/SetupDialog";
import SetupDialogFomular from "views/SetupDialogFomular";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
import { Tooltip } from "antd";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin tiền đường";
const TITLE_CREATE_FORM = "Thêm mới thông tin tiền đường";
const TITLE_CREATE_DETAIL = "Chi tiết tiền đường";

const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
class RouteCostManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // trang lth
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true,
      },
      searchValue: "",
      screenName: "RouteCost",
      isShowSetupModal: false,

      // default
      isAlert: false,
      typeMessage: "",
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      isShowModalSetupFomular: false,
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const pageSize = PAGE_SIZE;
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        this.props.getRoadFeePerPage(1, pageSize);
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.fetchSetupDialogColumnsFormulas(this.state.screenName);
    this.props.getSettingInfoByGroupId(1);
    this.props.getSettingInfoByGroupIdOilNorm(2);
  };

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage,
    });
  }

  onChangePage = (e, size) => {
    const pageSize = size || PAGE_SIZE;
    if (this.props.isSearch && this.state.searchValue != "") {
      this.props.searchData(
        this.state.searchValue,
        e,
        size ?? parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else this.props.getRoadFeePerPage(e, pageSize);
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    // let isRoadFeeEmpty = nextProps.roadFeePerPage.roadFeePerPage !== undefined ? false : true;
    let newIsLoading =
      nextProps.roadFeePerPage !== undefined
        ? nextProps.roadFeePerPage.isLoading
        : false;
    let oldIsLoading =
      this.props.roadFeePerPage !== undefined
        ? this.props.roadFeePerPage.isLoading
        : false;

    // show message
    if (newIsLoading !== oldIsLoading) {
      this.isShowMessage(nextProps.roadFeePerPage);
    }

    if (this.props.reload !== nextProps.reload) {
      this.props.getRoadFeePerPage(
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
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
    const pageSize = PAGE_SIZE;
    this.props
      .deleteRoadFee(id)
      .then((res) => {
        this.props.getRoadFeePerPage(1, pageSize);
      })
      .catch((error) => {
        return error;
      });
  }

  onClickSetupFomular = () => {
    this.setState({
      isShowModalSetupFomular: !this.state.isShowModalSetupFomular,
    });
  };

  onHandleSubmit(payload) {
    const UnitId = payload.UnitId
      ? typeof payload.UnitId !== "object"
        ? this.state.modalUD.UnitId
        : payload.UnitId.value
      : null;

    let ticketFee = convertToNumber(payload.TicketFee);
    let mealAllowance = convertToNumber(payload.MealAllowance);
    let lawFee = convertToNumber(payload.LawFee);
    let tyreFee = convertToNumber(payload.TyreFee);
    let otherFee = convertToNumber(payload.OtherFee);

    payload.TicketFee = ticketFee === null ? null : parseInt(ticketFee);
    payload.MealAllowance =
      mealAllowance === null ? null : parseInt(mealAllowance);
    payload.LawFee = lawFee === null ? null : parseInt(lawFee);
    payload.TyreFee = tyreFee === null ? null : parseInt(tyreFee);
    payload.OtherFee = otherFee === null ? null : parseInt(otherFee);

    let travelAllowance =
      (payload.LawFee === null ? 0 : parseInt(payload.LawFee)) +
      (payload.TicketFee === null ? 0 : parseInt(payload.TicketFee)) +
      (payload.MealAllowance === null ? 0 : parseInt(payload.MealAllowance)) +
      (payload.TyreFee === null ? 0 : parseInt(payload.TyreFee)) +
      (payload.OtherFee === null ? 0 : parseInt(payload.OtherFee));

    payload.TravelAllowance =
      travelAllowance === 0 ? null : parseInt(travelAllowance);

    let ListTravelFeeContUnit = [];
    const unitId1 = payload.UnitId1
      ? typeof payload.UnitId1 === "object"
        ? payload.UnitId1.value
          ? payload.UnitId1.value
          : null
        : payload.UnitId1
      : null;
    const unitId2 = payload.UnitId2
      ? typeof payload.UnitId2 === "object"
        ? payload.UnitId2.value
          ? payload.UnitId2.value
          : null
        : payload.UnitId2
      : null;

    const contUnitId1 = payload.UnitId1
      ? typeof payload.UnitId1 === "object"
        ? payload.UnitId1.UnitId
          ? payload.UnitId1.UnitId
          : null
        : payload.ContUnitId1
      : null;
    const contUnitId2 = payload.UnitId2
      ? typeof payload.UnitId2 === "object"
        ? payload.UnitId2.UnitId
          ? payload.UnitId2.UnitId
          : null
        : payload.ContUnitId2
      : null;

    if (unitId1) {
      ListTravelFeeContUnit.push({
        ContCategoryId: unitId1,
        ContUnitId: contUnitId1,
      });
    }
    if (unitId2) {
      ListTravelFeeContUnit.push({
        ContCategoryId: unitId2,
        ContUnitId: contUnitId2,
      });
    }
    payload.ListTravelFeeContUnit = ListTravelFeeContUnit;
    const isloadStandardOil = payload.IsLoad;
    const isLoadStandardOilSubmit = payload.IsLoad
      ? isloadStandardOil === "true"
        ? true
        : false
      : null;
    const distance = parseConditionToString(
      payload.Distance,
      FIELD_NORM_DISTANCE,
    );
    const weightPerPackage = parseConditionToString(
      payload.WeightPerPackage,
      FIELD_NORM_WEIGHT_PER_PACKAGE,
    );
    const length = parseConditionToString(payload.Length, FIELD_NORM_LENGTH);
    const width = parseConditionToString(payload.Width, FIELD_NORM_WIDTH);
    const height = parseConditionToString(payload.Height, FIELD_NORM_HEIGHT);
    const weight = parseConditionToString(payload.Height, FIELD_NORM_WEIGHT);
    const Fomulas = parseStringFormulas(
      distance + weight + weightPerPackage + length + width + height + "",
    );

    const data = {
      TractorTrailerId: checkObjectSubmit(payload.TractorTrailerId),
      RouteId: checkObjectSubmit(payload.RouteId),
      DestinationId: payload.RouteId
        ? typeof payload.RouteId === "object"
          ? payload.RouteId.DestinationId
          : payload.DestinationId
        : null,
      StartingPointId: payload.RouteId
        ? typeof payload.RouteId === "object"
          ? payload.RouteId.StartingPointId
          : payload.StartingPointId
        : null,
      IsLoad: isLoadStandardOilSubmit,
      MoocId: checkObjectSubmit(payload.MoocId),
      PortId: checkObjectSubmit(payload.PortId),
      GoodsCategoryId: checkObjectSubmit(payload.GoodsCategoryId),
      TruckingTypeId: checkObjectSubmit(payload.TruckingTypeId),
      Formula: Fomulas,
      Note: payload.Note,
      UnitId: UnitId,
      IsUseCondition: Fomulas !== null ? true : false,
      Height: null,
      Width: null,
      Length: null,
      Weight: null,
      WeightPerPackage: null,
      Distance: null,
      CalculatingCategoryId: checkObjectSubmit(payload.CalculatingCategoryId),
      VehicleCategoryId: checkObjectSubmit(payload.VehicleCategoryId),
    };

    // console.log('data submit', { ...payload, ...data });

    let actionPromise = null;
    if (this.state.modalStatus === "create") {
      actionPromise = this.props.createRoadFee({
        ...payload,
        ...data,
      });
    } else {
      actionPromise = this.props.updateRoadFee({
        ...payload,
        ...data,
      });
    }
    actionPromise.then((res) => {
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
      this.onSearchData();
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

  handleCloseModalSetupFomular() {
    this.setState({
      isShowModalSetupFomular: false,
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

  //search data

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  handleSearch = async (data) => {
    await this.setState({ searchValue: data.Route ?? "" });
    this.onSearchData();
  };

  onSearchData = () => {
    const pageSize = PAGE_SIZE;
    let { searchValue } = this.state;
    if (searchValue !== "") {
      this.props.searchData(searchValue, 1, pageSize);
    } else {
      this.props.getRoadFeePerPage(1, pageSize);
    }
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
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm
              value={item}
              columsFomurlasProps={this.props.columnsFormulas}
            />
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

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal,
    });
  };

  exportExelAll = async () => {
    try {
      this.setState({ disableExcel: true });
      let params = this.state.searchValue;
      const payload = { value: params, Page: 1, PageSize: 200 };
      const resultsAll = await GetAllDataDowload(
        payload,
        this?.props?.searchDataAll,
      );
      downloadExcelAll(
        this.mapData(resultsAll),
        `Thông tin tiền đường.xlsx`,
        "Data",
        this.props.displayColumns,
        `Thông tin tiền đường`,
        this.props.infoData,
      );
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg);
  };

  // exportExel() {
  //   downloadExcel(
  //     `RouteCostManagement`,
  //     `Thông tin tiền đường`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Thông tin tiền đường`,
  //     this.props.infoData
  //   );
  // }

  exportExel = async () => {
    try {
      let { searchValue } = this.state;
      this.setState({ disableExcel: true });
      const Page = 1;
      const pageSize = 500;
      const params = { value: searchValue, Page, PageSize: pageSize };

      const resultsAll = await GetAllDataDowload(
        params,
        !searchValue
          ? this.props?.searchDataAll
          : this.props?.getRoadFeePerPageAll,
      );
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Thông tin tiền đường`,
        title: `Thông tin tiền đường`,
        companyInfo: this.props.infoData,
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
      this.setState({ disableExcel: false });
      this.toastError("Tạo file thất bại");
    }
  };

  normSettingButtonVisible() {
    let visible = false;
    const options = this.props.dataItems;
    let normChangeOption =
      options && Array.isArray(options)
        ? options.find((option) => option.Name === "Norm_Change")
        : null;
    if (normChangeOption && normChangeOption.CurrentValue == 1) {
      visible = true;
    }
    return visible;
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý tiền đường" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create", {})}
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />

              {this.normSettingButtonVisible() ? (
                <Tooltip title="Cài đặt ĐM">
                  <Button
                    className="second-btn"
                    disabled={this.props.loading}
                    onClick={this.onClickSetupFomular}
                  >
                    <SettingOutlined />
                  </Button>
                </Tooltip>
              ) : (
                ""
              )}
              <Tooltip title="Cài đặt">
                <Button
                  className="second-btn"
                  disabled={this.props.loading}
                  onClick={this.onClickSetup}
                >
                  <SettingOutlined />
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.onChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.onChangePage(page, pageSize)}
              {...this.props?.roadFeePerPage?.roadFeePerPage?.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderHeaderTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12} className="mb-1">
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal("create")}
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
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
                    columsFomurlasProps={this.props.columnsFormulas}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  renderUnit(travelFee) {
    let unit = [];
    if (
      travelFee &&
      travelFee.ListTravelFeeContUnit &&
      travelFee.ListTravelFeeContUnit.length > 0
    ) {
      travelFee.ListTravelFeeContUnit.forEach((element) => {
        unit.push(element.Abbr);
      });
    }
    const result = unit.join(",");
    return result;
  }

  mapData(data, pagination) {
    const dataRender = data?.map((el) => {
      return {
        ...el,
        VehicleCategoryId: el?.VehicleCategory?.VehicleName,
        TravelFeeInfo: el.TravelFeeInfo
          ? el.TravelFeeInfo.map((item) => {
              return {
                ...item,
                ContUnitId1:
                  item.ListTravelFeeContUnit &&
                  item.ListTravelFeeContUnit.length > 0
                    ? item.ListTravelFeeContUnit[0].ContUnitId
                    : "",
                ContUnitId2:
                  item.ListTravelFeeContUnit &&
                  item.ListTravelFeeContUnit.length > 1
                    ? item.ListTravelFeeContUnit[1].ContUnitId
                    : "",
              };
            })
          : [],
      };
    });
    const newData = dataRender?.map((roadFee, i) => {
      return {
        ...roadFee,
        STT: i + 1 + (pagination ? PAGE_SIZE * (pagination.pageNo - 1) : 0),
        Route:
          roadFee.Route && roadFee.Route.RouteName
            ? roadFee.Route.RouteName
            : "",
        Car: roadFee.TractorTrailerInfo
          ? roadFee.TractorTrailerInfo.PrePlateNo +
            "-" +
            roadFee.TractorTrailerInfo.PlateNo
          : "",
        Distance: roadFee.Formula
          ? parseFormulasStringToArray(
              roadFee.Formula,
              FIELD_NORM_DISTANCE,
            ).join(",")
          : "",
        Length: roadFee.Formula
          ? parseFormulasStringToArray(roadFee.Formula, FIELD_NORM_LENGTH).join(
              ",",
            )
          : "",
        WeightPerPackage: roadFee.Formula
          ? parseFormulasStringToArray(
              roadFee.Formula,
              FIELD_NORM_WEIGHT_PER_PACKAGE,
            ).join(",")
          : "",
        Height: roadFee.Formula
          ? parseFormulasStringToArray(roadFee.Formula, FIELD_NORM_HEIGHT).join(
              ",",
            )
          : "",
        Width: roadFee.Formula
          ? parseFormulasStringToArray(roadFee.Formula, FIELD_NORM_WIDTH).join(
              ",",
            )
          : "",
        MoocType: roadFee.SemiTrailerCategory
          ? roadFee.SemiTrailerCategory.SemiTrailerCategoryName
          : "",
        Port: roadFee.PortDepotInfo ? roadFee.PortDepotInfo.PortDepotName : "",
        IsLoadStandardOil:
          roadFee.IsLoad !== null && roadFee.IsLoad !== undefined
            ? roadFee.IsLoad === true
              ? "Chở hàng"
              : "Không hàng"
            : "-",
        Weight: roadFee.Formula
          ? parseFormulasStringToArray(roadFee.Formula, FIELD_NORM_WEIGHT).join(
              ",",
            )
          : "",

        Note: roadFee.Note ?? null,
        TruckingType: roadFee.TruckingType
          ? roadFee.TruckingType.TruckingType
          : null,
        GoodType: roadFee.GoodsCategory
          ? roadFee.GoodsCategory.GoodsCategoryName
          : null,
        //
        UnitContType: roadFee ? this.renderUnit(roadFee) : "",
        TicketFee: roadFee.TicketFee
          ? formatNumberToReadableString(roadFee.TicketFee)
          : null,
        MealAllowance: roadFee.MealAllowance
          ? formatNumberToReadableString(roadFee.MealAllowance)
          : null,
        LawFee: roadFee.LawFee
          ? formatNumberToReadableString(roadFee?.LawFee)
          : null,
        TyreFee: roadFee.TyreFee
          ? formatNumberToReadableString(roadFee.TyreFee)
          : null,
        OtherFee: roadFee.OtherFee
          ? formatNumberToReadableString(roadFee.OtherFee)
          : null,
        TravelAllowance: roadFee.TravelAllowance
          ? formatNumberToReadableString(roadFee.TravelAllowance)
          : null,
        CalculatingCategoryId: roadFee?.CalculatingCategory?.Name ?? "",

        actions: this.renderActions({
          ...roadFee,
          RouteName: roadFee.RouteName,
        }),
      };
    });
    return newData;
  }

  renderTableData() {
    const isLoading =
      this.props.roadFeePerPage && this.props.roadFeePerPage.isLoading
        ? this.props.roadFeePerPage.isLoading
        : false;
    const dataSources =
      this.props.roadFeePerPage && this.props.roadFeePerPage.roadFeePerPage
        ? this.props.roadFeePerPage.roadFeePerPage
        : [];
    const pagination = dataSources ? dataSources.pagination : "";
    const dataRender =
      dataSources && dataSources.data
        ? dataSources.data.map((el) => {
            return {
              ...el,
              TravelFeeInfo: el.TravelFeeInfo
                ? el.TravelFeeInfo.map((item) => {
                    return {
                      ...item,
                      ContUnitId1:
                        item.ListTravelFeeContUnit &&
                        item.ListTravelFeeContUnit.length > 0
                          ? item.ListTravelFeeContUnit[0].ContUnitId
                          : "",
                      ContUnitId2:
                        item.ListTravelFeeContUnit &&
                        item.ListTravelFeeContUnit.length > 1
                          ? item.ListTravelFeeContUnit[1].ContUnitId
                          : "",
                    };
                  })
                : [],
            };
          })
        : [];

    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          id="RouteCostManagement"
          dataSource={this.mapData(dataSources.data, pagination)}
          pageSize={PAGE_SIZE}
          loading={isLoading}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          messageOnEmpty={
            dataRender && dataRender.length === 0 ? EMPTY_PAGING_RESULT_MSG : ""
          }
          pagination={{
            // customizable: isLoading || (pagination && pagination.totalPage === 1) ? true : false,
            customizable: true,
            total: pagination && pagination.totalRecord,
            current: pagination && pagination.pageNo,
            onChange: (e) => this.onChangePage(e),
          }}
          allowSelection
          filterBy={{ Route: "input", onSearch: this.handleSearch }}
          columnsFixed={2}
        />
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

  renderSetupDialogFomular() {
    return (
      <div>
        <SetupDialogFomular
          isShowModal={this.state.isShowModalSetupFomular}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseModalSetupFomular()}
        />
      </div>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
          {this.renderSetupDialog()}
          {this.renderSetupDialogFomular()}
          {this.renderHeaderTable()}
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    ...state,
    roadFeePerPage: state.RoadFeeStore,
    reload: state.setupDialogFormularStore.reload,
    loading: state.setupDialogStore.loading,
    displayColumns: state.setupDialogStore.displayColumns,
    columnsFormulas: state.setupDialogFormularStore.columns,
    isSearch: state.RoadFeeStore.isSearch,
    dataItems: state.settingInfoStore.dataItems,
    infoData: state.oilNormReducers.infoData,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getRoadFeePerPage: (pageNo, pageSize) =>
      dispatch(actionGetRoadFeePerPage(pageNo, pageSize)),
    getRoadFeePerPageAll: (params) =>
      dispatch(actionGetRoadFeePerPageAll(params)),
    createRoadFee: (payload) => dispatch(actionCreateRoadFee(payload)),
    updateRoadFee: (payload) => dispatch(actionUpdateRoadFee(payload)),
    deleteRoadFee: (id) => dispatch(actionDeleteRoadFee(id)),
    searchData: (value, pageNo, pageSize) =>
      dispatch(actionSearchData(value, pageNo, pageSize)),
    searchDataAll: (value) => dispatch(actionSearchDataAll(value)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    fetchSetupDialogColumns: (...params) =>
      dispatch(fetchSetupDialogColumns(...params)),
    fetchSetupDialogColumnsFormulas: (screenName) =>
      dispatch(fetchSetupDialogColumnsFormulas(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getSettingInfoByGroupIdOilNorm: (groupId) =>
      dispatch(actionGetSettingInfoByGroupId(groupId)),
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(RouteCostManagement);
