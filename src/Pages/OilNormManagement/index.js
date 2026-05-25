import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  InputGroup,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import {
  actionGetAllVehicleCategory,
  actionGetRoutes,
  exportExcel,
  updateShowAlert,
} from "actions";
import {
  actionCreateOilNorm,
  actionDeleteOilNorm,
  actionGetCars,
  actionGetGoodType,
  actionGetOilNormPerPage,
  actionGetSettingInfoByGroupId,
  actionSearchOilNorm,
  actionSearchOilNormAll,
  actionUpdateOilNorm,
} from "actions/oilNorm";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { fetchSetupDialogColumnsFormulas } from "actions/setupDialogFormularAction";
import { getInteralVehicles } from "actions/vehicleInfoManagementActions";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { getValue } from "commons/SelectUtils";
import {
  checkObjectSubmit,
  parseConditionToString,
  parseFormulasStringToArray,
  parseStringFormulas,
} from "commons/utils";
// import { OverlayWrapper } from "../../commons/ConditionalWrapper";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_LENGTH,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import _ from "lodash";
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
// const column = [
//   {
//     label: "STT",
//     index: "no",
//   },
//   {
//     label: "Tuyến đường",
//     index: "RouteName",
//   },
//   {
//     label: "Loại hàng",
//     index: "GoodName",
//   },
//   {
//     label: "Số xe",
//     index: "TractorTrailerId",
//   },
//   {
//     label: "Định mức dầu ( lít )",
//     index: "StandardOil",
//   },
//   {
//     label: "Ghi chú ",
//     index: "Note",
//     bodyStyle: { width: "25%" },
//   },
//   {
//     label: "Chức năng",
//     index: "actions",
//   },
// ];

const TITLE_EDIT_FORM = "Cập nhật thông tin định mức xăng dầu";
const TITLE_CREATE_FORM = "Thêm mới thông tin định mức xăng dầu";
const TITLE_CREATE_DETAIL = "Thông tin định mức xăng dầu";
class OilNormManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      isShowModalSetup: false,
      isShowModalSetupFomular: false,
      disableExcel: false,
      loading: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("OilNorm")
      .then((res) => {
        Promise.all([
          this.props.actionGetOilNormPerPage(
            1,
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
          ),
          // this.props.actionGetCars(),
          // Lấy xe trong
          this.props.getInteralVehicles(),
          this.props.actionGetGoodType(),
          this.props.actionGetRoutes(),
        ]);
      })
      .catch((err) => {
        // console.log(err);
      });

    this.props.getAllVehicleCategory();

    this.props.fetchSetupDialogColumnsFormulas("OilNorm");
    this.props.getSettingInfoByGroupId(1);
    this.props.getSettingInfoByGroupIdOilNorm(2);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
    }

    if (this.props.reload !== nextProps.reload) {
      this.props.actionGetOilNormPerPage(
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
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

  changePageData = (pageNo, size) => {
    // this.props.actionGetOilNormPerPage(
    //   pageNo,
    //   parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
    // );
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    if (this.props.isSearch !== "") {
      this.props.searchData(
        this.state.searchValue,
        pageNo,
        pageSize,
      );
    } else {
      this.props.actionGetOilNormPerPage(
        pageNo,
        pageSize,
      );
    }
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
    });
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

  onClickSetupFomular = () => {
    this.setState({
      isShowModalSetupFomular: !this.state.isShowModalSetupFomular,
    });
  };

  exportExelAll = async () => {
    try {
      this.setState({ disableExcel: true });
      let params = this.state.searchValue;
      const payload = { ...params, Page: 1, PageSize: 200 };
      console.log(params);
      const resultsAll = await GetAllDataDowload(
        payload,
        this.props?.actionSearchOilNormAll,
      );

      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.columns,
        sheetName: `Thông tin định mức xăng dầu`,
        title: `Thông tin định mức xăng dầu`,
        companyInfo: this.props.infoData,
        // formulas: aggregations
      });

      // downloadExcelAll(
      //   this.mapData(resultsAll),
      //   `Thông tin định mức xăng dầu.xlsx`,
      //   'Data',
      //   this.props.columns,
      //   `Thông tin định mức xăng dầu`,
      //   this.props.infoData
      // );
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

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (params = this.state.searchValue) => {
    this.props.searchData(
      params,
      1,
      import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
    );
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      this.onSearchData();
    } else {
      return;
    }
  };

  onClickDelete(id) {
    this.props
      .actionDeleteOilNorm(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.state.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetOilNormPerPage(
            pageNo,
            parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
          )
          .catch((error) => {
            return error;
          });
      })
      .catch((error) => {
        return error;
      });
  }

  parseDateDisplay = (date) => {
    if (date === null || date === undefined) {
      return "";
    } else {
      return date.slice(0, 10);
    }
  };

  onHandleSubmit = (payload, saveAndContinue) => {
    console.log("handleSubmit", payload);
    const { modalStatus, modalData } = this.state;
    let StandardOil = parseFloat(payload.OilNorm);
    let isloadStandardOil = payload.IsLoad;
    let isLoadStandardOilSubmit = payload.IsLoad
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
    const weight = parseConditionToString(payload.Weight, FIELD_NORM_WEIGHT);
    const Fomulas = parseStringFormulas(
      distance + weight + weightPerPackage + length + width + height + "",
    );

    const additionalOil = parseFloat(payload.AdditionalOil);
    const TaxOil = parseFloat(payload.TaxOil);
    const AllocationOil = parseFloat(payload.AllocationOil);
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
      OilNorm: StandardOil,
      IsUseCondition: Fomulas !== null ? true : false,
      AdditionalOil: additionalOil,
      Height: null,
      Width: null,
      Length: null,
      Weight: null,
      WeightPerPackage: null,
      Distance: null,
      CalculatingCategoryId: getValue(payload.CalculatingCategoryId),
      AllocationOil,
      TaxOil,
      VehicleCategoryId: getValue(payload.VehicleCategoryId),
    };
    let action = null;
    if (modalStatus === "create") {
      action = this.props.actionCreateOilNorm({
        ...payload,
        ...data,
      });
    } else {
      action = this.props.actionUpdateOilNorm({
        ...payload,
        Id: modalData.Id,
        ...data,
      });
    }
    action
      .then((res) => {
        if (!saveAndContinue) {
          this.handleCloseModal();
          this.props.searchData(
            this.state.searchValue,
            1,
            import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
          );
        }
      })
      .catch((err) => {
        console.log(err);
      });
    // console.log('datasubmit', { ...payload, ...data });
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
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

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
          isOpen={this.state.isShowModelDetail}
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
    let { listPerPage } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Định mức xăng, dầu theo xe" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== null && listPerPage !== undefined ? false : true
                }
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExelAll();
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="OilNorm"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderSetupDialogFomular() {
    return (
      <div>
        <SetupDialogFomular
          isShowModal={this.state.isShowModalSetupFomular}
          screenName="OilNorm"
          handleCloseModal={() => this.handleCloseModalSetupFomular()}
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

  renderHeaderTable() {
    const { listCar, listGoodType, listRoute } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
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
                    listCar={listCar}
                    listGoodType={listGoodType}
                    listRoute={listRoute}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalData}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload, saveAndContinue) =>
                      this.onHandleSubmit(payload, saveAndContinue)
                    }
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

  setSearchParamsAndSearch = (data) => {
    this.setState(
      {
        searchValue: {
          PlateNo: data.Car ?? "",
          RouteName: data.Route ?? "",
          GoodsName: data.GoodType ?? "",
        },
      },
      () => {
        this.onSearchData(this.state.searchValue);
      },
    );
  };

  mapData = (data) => {
    const newData = data.map((item, i) => {
      return {
        ...item,
        VehicleCategoryId: item?.VehicleCategory?.VehicleName,
        STT:
          i +
          1 +
          parseInt(this.props.pagination.pageSize) *
            (this.props.pagination.pageNo - 1),
        Route: item.Route ? item.Route.RouteName : "",
        Car: item.TractorTrailer
          ? item.TractorTrailer.PrePlateNo + "-" + item.TractorTrailer.PlateNo
          : "",
        GoodType: item.GoodsCategory
          ? item.GoodsCategory.GoodsCategoryName
          : "",
        Distance: item.Formula
          ? parseFormulasStringToArray(item.Formula, FIELD_NORM_DISTANCE).join(
              ",",
            )
          : "",
        Length: item.Formula
          ? parseFormulasStringToArray(item.Formula, FIELD_NORM_LENGTH).join(
              ",",
            )
          : "",
        WeightPerPackage: item.Formula
          ? parseFormulasStringToArray(
              item.Formula,
              FIELD_NORM_WEIGHT_PER_PACKAGE,
            ).join(",")
          : "",
        Weight: item.Formula
          ? parseFormulasStringToArray(item.Formula, FIELD_NORM_WEIGHT).join(
              ",",
            )
          : "",
        Height: item.Formula
          ? parseFormulasStringToArray(item.Formula, FIELD_NORM_HEIGHT).join(
              ",",
            )
          : "",
        Width: item.Formula
          ? parseFormulasStringToArray(item.Formula, FIELD_NORM_WIDTH).join(",")
          : "",

        MoocType: item.SemiTrailerCategory
          ? item.SemiTrailerCategory.SemiTrailerCategoryName
          : "",
        TruckingType: item.TruckingType ? item.TruckingType.TruckingType : "",
        Port: item.PortDepotInfo ? item.PortDepotInfo.PortDepotName : "",
        IsLoadStandardOil:
          item.IsLoad !== null && item.IsLoad !== undefined ? (
            item.IsLoad === true ? (
              "Chở hàng"
            ) : (
              "Không hàng"
            )
          ) : (
            <p className="text-center">-</p>
          ),

        StandardOil: item.OilNorm ? item.OilNorm : "",
        Note:
          item.Note && item.Note.length > 50
            ? item.Note.slice(0, 50) + "..."
            : item.Note,
        CreatedBy: item.CreatedBy ? item.CreatedBy : "",
        ModifiedBy: item.ModifiedBy ? item.ModifiedBy : "",
        CreatedAt: this.parseDateDisplay(item.CreatedAt),
        ModifiedAt: this.parseDateDisplay(item.ModifiedAt),
        CalculatingCategoryId: item?.CalculatingCategory?.Name ?? "",
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  // shouldComponentUpdate(nextProps, nextState) {
  //   const isLoad = _.isEqual(nextState.listPerPage, this.state.listPerPage);
  //   // if (isLoad) this.setState({ loading: !isLoad });
  //   return !isLoad;
  // }

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined &&
      this.props.columns !== undefined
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
          id="OilNormManagement"
          dataSource={this.mapData(dataRender)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          loading={loading}
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            // onChange: (e) => this.changePageData(e)
          }}
          allowSelection
          filterBy={{
            Car: "input",
            Route: "input",
            GoodType: "input",
            onSearch: this.setSearchParamsAndSearch,
          }}
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {/* <OverlayWrapper active={this.props.loading}> */}
        <Row>
          {this.renderShowAlert()}
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderSetupDialogFomular()}

                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {/* </OverlayWrapper> */}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.oilNormReducers.listPerPage,
  listCar: state.vehicleInfoStore.allData.data,
  listGoodType: state.oilNormReducers.listGoodType,
  listRoute: state.oilNormReducers.listRoute,
  loading:
    state.oilNormReducers.fetchPagingloading ||
    state.setupDialogStore.loading ||
    // state.oilNormReducers.getCarLoading ||
    state.oilNormReducers.getGoodTypeLoading ||
    state.oilNormReducers.getRouteLoading,
  pagination: state.oilNormReducers.pagination,
  typeMessage: state.oilNormReducers.typeMessage,
  message: state.oilNormReducers.message,
  isShowMessage: state.oilNormReducers.isShowMessage,
  isCloseModal: state.oilNormReducers.isCloseModal,
  isSearch: state.oilNormReducers.isSearch,
  columns: state.setupDialogStore.displayColumns,
  columnsFormulas: state.setupDialogFormularStore.columns,
  reload: state.setupDialogFormularStore.reload,
  dataItems: state.settingInfoStore.dataItems,
  infoData: state.oilNormReducers.infoData,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetOilNormPerPage: (pageNo, pageSize) =>
      dispatch(actionGetOilNormPerPage(pageNo, pageSize)),
    actionCreateOilNorm: (params) => {
      return dispatch(actionCreateOilNorm(params));
    },
    actionUpdateOilNorm: (params) => {
      return dispatch(actionUpdateOilNorm(params));
    },
    actionDeleteOilNorm: (id) => dispatch(actionDeleteOilNorm(id)),
    actionGetRoutes: () => {
      dispatch(actionGetRoutes());
    },
    actionGetCars: () => {
      dispatch(actionGetCars());
    },
    getInteralVehicles: () => {
      dispatch(getInteralVehicles());
    },
    actionGetGoodType: () => {
      dispatch(actionGetGoodType());
    },
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchOilNormAll: (params, pageNo, pageSize) =>
      dispatch(actionSearchOilNormAll(params, pageNo, pageSize)),
    searchData: (params, pageNo, pageSize) => {
      dispatch(actionSearchOilNorm(params, pageNo, pageSize));
    },
    getAllVehicleCategory: () => dispatch(actionGetAllVehicleCategory()),
    exportExcel: (data) => dispatch(exportExcel(data)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    fetchSetupDialogColumnsFormulas: (screenName) =>
      dispatch(fetchSetupDialogColumnsFormulas(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    getSettingInfoByGroupIdOilNorm: (groupId) =>
      dispatch(actionGetSettingInfoByGroupId(groupId)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(OilNormManagement);
