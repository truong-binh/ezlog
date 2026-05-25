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
import { exportExcel, getSettingInfoByGroupId } from "actions";
import {
  actionCreateMooc,
  actionDeleteMooc,
  actionGetMoocsPerPage,
  actionGetMoocsPerPageAll,
  actionSearchData,
  actionSearchDataAll,
  actionUpdateMooc,
  getTypeRomooc,
} from "actions/mooc";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { Checkbox } from "antd";
import { convertToNumber } from "commons/formatedNumber";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { formatNumberToReadableString } from "commons/MathUtils";
import { getValue, normalizeToOptions } from "commons/SelectUtils";
import { debounce, formmatDateToDDMMYYYYY } from "commons/utils";
import {
  BTN_SAVE_AND_CONTINUE,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import httpClient from "HttpClient";
import Emitter from "services/emitter";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import DetailForm from "./Form/detail";
import MyForm from "./Form/edit";
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTableNew2"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

// const TABLE_COLUMNS = [{
//     label: 'STT',
//     index: 'stt',
//   },
//   {
//     label: 'Số mooc',
//     index: 'SemiTrailerNo',
//   },
//   {
//     label: 'Số đăng kí',
//     index: 'RegistrationNo',
//   },
//   {
//     label: 'Hạn đăng kiểm',
//     index: 'RegistryExpirationDate',
//   },
//   {
//     label: 'Hạn lưu hành',
//     index: 'CirculationExpirationDate',
//   },
//   {
//     label: 'Phí đường bộ (VNĐ)',
//     index: 'RoadCharge',
//   },
//   {
//     label: "Chức năng",
//     index: "actions"
//   }
// ];

const TITLE_EDIT_FORM = "Cập nhật thông tin Rơ mooc";
const TITLE_CREATE_FORM = "Thêm mới Rơ mooc";
const TITLE_CREATE_DETAIL = "Thông tin Rơ mooc";

class MoocManagement extends React.Component {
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
      screenName: "mooc",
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
      searchParams: {},
      disableExcel: false,
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        this.props.getMoocsPerPage(1, pageSize);
      })
      .catch((err) => {
        // console.log(err);
      });
    this.props.getTypeRomooc();
    // // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
      // console.log("payload ==", payload);

      this.setState({
        ...payload,
        // isShowModal: payload.typeMessage === 'success' ? false : true
      });
      // refresh state to default after show alert:)
      setTimeout(() => {
        this.setState({
          isAlert: false,
        });
      }, TIME_SHOW_ALERT_MESS);
    });
    this.props.getSettingInfoByGroupId(2);
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isMoocEmpty =
      nextProps.moocsPerPage.moocsPerPage !== undefined ? false : true;
    let newIsLoading =
      nextProps.moocsPerPage !== undefined
        ? nextProps.moocsPerPage.isLoading
        : false;
    // let oldIsLoading = this.props.moocsPerPage !== undefined ? this.props.moocsPerPage.isLoading : false;
    let dataSources = isMoocEmpty ? [] : nextProps.moocsPerPage.moocsPerPage;

    // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources,
    });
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
    // this.props.deleteMooc(id);
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    this.props
      .deleteMooc(id)
      .then((res) => {
        let { pageNo } = this.props.moocsPerPage.moocsPerPage.pagination;
        if (
          this.props.moocsPerPage.moocsPerPage.data.length === 1 &&
          pageNo !== 1
        ) {
          pageNo--;
        }
        this.props.getMoocsPerPage(pageNo, pageSize).catch((error) => {
          return error;
        });
      })
      .catch((error) => {
        return error;
      });
  }

  onHandleSubmit(payload) {
    let roadChange = convertToNumber(payload.RoadCharge);
    let SemiTrailerCategory = payload.SemiTrailerCategoryId;
    let checkSemiTrailerCategory = typeof SemiTrailerCategory === "object";
    let SemiTrailerCategoryId =
      SemiTrailerCategory !== undefined && SemiTrailerCategory !== null
        ? checkSemiTrailerCategory
          ? SemiTrailerCategory.value
          : payload.SemiTrailerCategoryId
        : null;
    payload.RoadCharge = roadChange === null ? null : roadChange;
    // weight good and overall of mooc
    // convert string to number
    const PreGoodsWeight = payload.PreGoodsWeight
      ? convertToNumber(payload.PreGoodsWeight)
      : 0;
    const GoodsWeightToNumber = payload.GoodsWeight
      ? convertToNumber(payload.GoodsWeight)
      : 0;
    const PreOverallWeight = payload.PreOverallWeight
      ? convertToNumber(payload.PreOverallWeight)
      : 0;
    const OverallWeightToNumber = payload.OverallWeight
      ? convertToNumber(payload.OverallWeight)
      : 0;
    // group weight
    const GoodsWeight = PreGoodsWeight + "/" + GoodsWeightToNumber;
    const OverallWeight = PreOverallWeight + "/" + OverallWeightToNumber;
    const RegistryExpirationDate =
      payload.RegistryExpirationDate && payload.RegistryExpirationDate !== ""
        ? payload.RegistryExpirationDate
        : null;
    const CirculationExpirationDate =
      payload.CirculationExpirationDate &&
      payload.CirculationExpirationDate !== ""
        ? payload.CirculationExpirationDate
        : null;

    // weight of mooc
    const SemiLoad = convertToNumber(payload.SemiLoad);
    let promise = null;
    if (this.state.modalStatus === "create") {
      promise = this.props.createMooc({
        ...payload,
        GoodsWeight,
        OverallWeight,
        RegistryExpirationDate,
        CirculationExpirationDate,
        SemiLoad,
        SemiTrailerCategoryId: SemiTrailerCategoryId,
      });
    } else {
      promise = this.props.updateMooc({
        ...payload,
        GoodsWeight,
        OverallWeight,
        RegistryExpirationDate,
        CirculationExpirationDate,
        SemiLoad,
        SemiTrailerCategoryId: SemiTrailerCategoryId,
      });
    }
    promise.then((res) => {
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.setState({
          isShowModal: false,
        });
      }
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

  changePageData = (pageNo, size) => {
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    let { searchValue } = this.state;
    if (searchValue !== "") {
      this.props.searchData(searchValue, pageNo, pageSize);
    } else {
      this.props.getMoocsPerPage(pageNo, pageSize);
    }
  };

  //search data

  onSearchData = () => {
    const pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    let { searchParams } = this.state;
    if (searchParams) {
      this.props.searchData(searchParams, 1, pageSize);
    } else {
      this.props.getMoocsPerPage(1, pageSize);
    }
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      {
        searchParams: {
          SemiTrailerNo: data.SemiTrailerNo,
          RegistrationNo: data.RegistrationNo,
          SemiTrailerCategoryId: getValue(data.SemiTrailerCategory),
        },
      },
      () => {
        this.onSearchData();
      },
    );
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
          toggle={this.toggleDetail}
          className={"modal-primary modal-lg " + this.props.className}
        >
          <ModalHeader toggle={this.toggleDetail}>
            {TITLE_CREATE_DETAIL}
          </ModalHeader>
          <ModalBody>
            <DetailForm detailData={item} />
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

  // exportExel() {
  //   downloadExcel(
  //     `MoocManagement`,
  //     `Danh sách Rơ-mooc.xlsx`,
  //     'Data',
  //     this.props.displayColumns,
  //     `Danh sách Rơ-mooc`,
  //     this.props.dataItems
  //   );
  // }

  exportExel = async () => {
    try {
      let { searchParams } = this.state;
      this.setState({ disableExcel: true });
      const Page = 1;
      const PageSize = 500;
      const params = { searchParams, Page, PageSize };
      const resultsAll = await GetAllDataDowload(
        params,
        !searchParams
          ? this.props?.searchDataAll
          : this.props?.getMoocsPerPageAll,
      );
      this.props.exportExcel({
        data: this?.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Danh sách Rơ-mooc`,
        title: `Danh sách Rơ-mooc`,
        companyInfo: this.props.dataItems,
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (err) {
      console.log(err);
    }
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý Rơ mooc" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined /> Thêm mới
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
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.moocsPerPage?.moocsPerPage?.pagination}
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
                    //productData={productData}
                    vehicleCategories={this.props.vehicleCategories}
                    moocs={this.props.moocs}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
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
  getTKCPWeight = (data) => {
    if (!data) return null;
    let listWeight = data.split("/");
    listWeight = listWeight.map((item) => {
      return formatNumberToReadableString(item) ?? 0;
    });
    return listWeight[0] + "/" + listWeight[1];
  };

  handleChangeMoocConfig = debounce((e, id) => {
    httpClient.put("/semiTrailerInfo/update/IsBackUp", {
      Id: id,
      IsBackUp: e.target.checked,
    });
  }, 500);

  mapData = (data, pagination) => {
    const newData = data?.map((mooc, i) => {
      return {
        ...mooc,
        STT:
          i +
          1 +
          (pagination ? pagination.pageSize * (pagination.pageNo - 1) : 0),
        ...mooc,
        RegistryExpirationDate:
          mooc.RegistryExpirationDate !== undefined &&
          mooc.RegistryExpirationDate !== null
            ? formmatDateToDDMMYYYYY(mooc.RegistryExpirationDate.slice(0, 10))
            : null,
        CirculationExpirationDate:
          mooc.CirculationExpirationDate !== undefined &&
          mooc.CirculationExpirationDate !== null
            ? formmatDateToDDMMYYYYY(
                mooc.CirculationExpirationDate.slice(0, 10),
              )
            : null,
        RoadCharge: mooc.RoadCharge
          ? formatNumberToReadableString(mooc.RoadCharge)
          : null,
        SemiTrailerCategory:
          mooc.SemiTrailerCategory !== undefined &&
          mooc.SemiTrailerCategory !== null
            ? mooc.SemiTrailerCategory.SemiTrailerCategoryName
            : "",
        actions: this.renderActions(mooc),
        GoodsWeight: mooc.GoodsWeight
          ? this.getTKCPWeight(mooc.GoodsWeight)
          : null,
        OverallWeight: mooc.OverallWeight
          ? this.getTKCPWeight(mooc.OverallWeight)
          : null,
        SemiLoad: mooc.SemiLoad
          ? formatNumberToReadableString(mooc.SemiLoad)
          : null,
        IsBackUp: (
          <div className="text-center" style={{ zIndex: 0 }}>
            <Checkbox
              defaultChecked={mooc?.IsBackUp}
              onChange={(e) => this.handleChangeMoocConfig(e, mooc?.Id)}
            />
          </div>
        ),
      };
    });
    return newData;
  };

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources !== undefined ? dataSources.pagination : "";
    let lengthData =
      dataSources && dataSources.data ? dataSources.data.length : "";

    return (
      <React.Fragment>
        <CustomizeTable
          hover
          bordered
          striped
          responsive
          ref={this.table}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          id="MoocManagement"
          dataSource={this.mapData(dataSources?.data)}
          // loading={isLoading}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            // customizable: lengthData === 0 || isLoading || pagination?.totalPage === 1 ? true : false,
            customizable: true,
            total: pagination?.totalRecord,
            current: pagination?.pageNo,
            // onChange: (e) => this.changePageData(e)
          }}
          allowSelection
          filterBy={{
            SemiTrailerNo: "input",
            RegistrationNo: "input",
            SemiTrailerCategory: {
              options: this.props.typeMooc,
              isNotMulti: true,
            }, // SemiTrailerCategoryId
            onSearch: this.setValueSearchAndSearch,
            // [FromQuery] string SemiTrailerNo,
            // [FromQuery] string RegistrationNo,
            // [FromQuery] int? SemiTrailerCategoryId,
            // [FromQuery] DateTime? RegistryExpirationDate,
            // [FromQuery]int Page = 1,
            // [FromQuery]int PageSize = 5
          }}
          columnsFixed={3}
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

  render() {
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    ...state,
    moocsPerPage: state.moocStore,
    loading: state.setupDialogStore.loading,
    displayColumns: state.setupDialogStore.displayColumns,
    typeMooc: normalizeToOptions(
      state.moocStore?.typeMooc?.data,
      "SemiTrailerCategoryName",
    ),
    dataItems: state.settingInfoStore.dataItems,
  };
};
const mapDispatchToProps = (dispatch) => {
  return {
    getMoocsPerPage: (pageNo, pageSize) =>
      dispatch(actionGetMoocsPerPage(pageNo, pageSize)),
    getMoocsPerPageAll: (params) => dispatch(actionGetMoocsPerPageAll(params)),
    deleteMooc: (id) => dispatch(actionDeleteMooc(id)),
    updateMooc: (payload) => dispatch(actionUpdateMooc(payload)),
    createMooc: (payload) => dispatch(actionCreateMooc(payload)),
    searchData: (value, pageNo, pageSize) =>
      dispatch(actionSearchData(value, pageNo, pageSize)),
    searchDataAll: (params) => dispatch(actionSearchDataAll(params)),

    fetchSetupDialogColumns: (...params) =>
      dispatch(fetchSetupDialogColumns(...params)),
    getTypeRomooc: () => dispatch(getTypeRomooc()),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    exportExcel: (data) => dispatch(exportExcel(data)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(MoocManagement);
