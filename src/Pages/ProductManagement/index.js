import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  CustomInput,
  InputGroup,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { actionGetGoodCategory, exportExcel } from "actions";
import {
  actionCreateProductCategory,
  actionDeleteProductCategory,
  actionGetProductCategoryPerPage,
  actionGetProductCategoryPerPageAll,
  actionSearchProductCategory,
  actionSearchProductCategoryAll,
  actionUpdateProductCategory,
} from "actions/productcategory";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  BTN_SAVE_AND_CONTINUE,
  DEFAULT_PAGE_SIZE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
  SHOW_ALERT,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import BaseInfoModalBtn from "containers/BaseInfoModalBtn";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import Emitter from "services/emitter";
import CommonsInfoModal from "views/CommonsInfoModal";
import GoodCategoriesInfo from "views/CommonsInfoModal/GoodCategoriesInfo";
import CustomAlert from "views/CustomAlert";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog";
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

const TITLE_EDIT_FORM = "Cập nhật thông tin hàng hóa";
const TITLE_CREATE_FORM = "Thêm mới thông tin hàng hóa";
const TITLE_CREATE_DETAIL = "Thông tin hàng hóa";

const DEFAULT_DATA_SOURCES = {
  data: [],
  pagination: { pageNo: 1, pageSize: DEFAULT_PAGE_SIZE, totalRecord: 0 },
};

class ProductManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      dataSources: DEFAULT_DATA_SOURCES,
      currentPage: 1,
      totalRecord: 1,
      isAlert: false,
      pagination: {
        customizable: true,
      },
      typeMessage: "",
      searchValue: "",
      searching: false,
      // default
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      isShowSetupModal: false,
      goods: [],
      goodsCategoryId: [],
      exportExcel: false,
    };

    this.table = React.createRef();
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail,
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
    this.props
      .deleteProductCategory(id)
      .then((res) => {
        let { pageNo } =
          this.props.pritateState.pagingProductCategory.pagination;
        if (
          this.props.pritateState.pagingProductCategory.data.length === 1 &&
          pageNo !== 1
        ) {
          pageNo--;
        }
        this.props.getProductCategoryPerPage(
          pageNo,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      })
      .catch((error) => {
        return error;
      });
  }

  //   onClickDelete(id) {
  //     this.props
  //       .actionDeleteEmployees(id)
  //       .then((res) => {
  //         let pageNo = parseInt(this.props.pagination.pageNo);
  //         if (this.state.listPerPage.length === 1 && pageNo !== 1) {
  //           pageNo--;
  //         }
  //         this.props
  //           .actionGetEmployeesPerPage(
  //             pageNo,
  //             parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)
  //           )
  //           .catch((error) => {
  //             return error;
  //           });
  //       })
  //       .catch((error) => {
  //         return error;
  //       });
  //   }

  handleSubmit(payload) {
    // payload.Type = parseInt(payload.Type);
    // payload.TruckingTypeId = parseInt(payload.TruckingTypeId);
    const goodsCategory = payload.GoodsCategoryId;
    const ratioQuantity = payload.RatioQuantityId;
    const goodsCategoryId = goodsCategory
      ? typeof goodsCategory === "object"
        ? parseInt(goodsCategory.value)
        : payload.GoodsCategoryId
      : null;
    const ratioQuantityId = ratioQuantity
      ? typeof ratioQuantity === "object"
        ? parseInt(ratioQuantity.value)
        : payload.RatioQuantityId
      : null;
    const dataSubmit = {
      ...payload,
      GoodsCategoryId: goodsCategoryId,
      RatioQuantityId: ratioQuantityId,
      Ratio: payload.Ratio ? parseInt(payload.Ratio) : null,
      IsQuarantine:
        payload.IsQuarantine !== undefined ? payload.IsQuarantine : true,
      IsCheckQuality:
        payload.IsCheckQuality !== undefined ? payload.IsCheckQuality : true,
      ContQuantity: payload.ContQuantity
        ? parseInt(payload.ContQuantity)
        : null,
    };
    let actionPromise = null;
    if (this.state.modalStatus === "create") {
      actionPromise = this.props.createProductCategory(dataSubmit);
      //   console.log("dataSubmit add", dataSubmit);
    } else {
      //   console.log("dataSubmit edit", dataSubmit);
      actionPromise = this.props.updateProductCategory(dataSubmit);
    }
    actionPromise.then((res) => {
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
    });
  }

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: {},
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
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  // setup
  onClickSetup = () => {
    this.setState({
      isShowSetupModal: true,
    });
  };

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false,
    });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen,
    });
  }

  // exportExcel() {
  //   downloadExcel(
  //     `${SCREEN_NAME.PRODUCT_MANAGEMENT.key}TableData`,
  //     `${SCREEN_NAME.PRODUCT_MANAGEMENT.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     'Thông tin hàng hóa',
  //     this.props.dataItems
  //   );
  // }

  exportExcel = async () => {
    try {
      let { searchValue } = this.state;
      this.setState({ disableExcel: true });
      const Page = 1;
      const PageSize = 500;
      const params = { value: searchValue, Page, PageSize };

      const resultAll = await GetAllDataDowload(
        params,
        !searchValue
          ? this.props?.searchProductCategoryAll
          : this.props?.getProductCategoryPerPageAll,
      );
      this.props.exportExcel({
        data: this.mapData(resultAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `${SCREEN_NAME.PRODUCT_MANAGEMENT.value}`,
        title: `${SCREEN_NAME.PRODUCT_MANAGEMENT.value}`,
        companyInfo: this.props.dataItems,
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(error);
    }
  };

  handleCloseAlert = () => {
    this.setState({
      isAlert: false,
    });
  };

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.PRODUCT_MANAGEMENT.key)
      .then((res) => {
        this.props.getProductCategoryPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
        this.props.getSettingInfoByGroupId(2);
      });
    this.props.actionGetGoodCategory();
    // listen show alert
    Emitter.on(SHOW_ALERT, (payload) => {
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
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isEmpty =
      nextProps.pritateState.pagingProductCategory !== undefined ? false : true;

    let newIsLoading =
      nextProps.pritateState !== undefined
        ? nextProps.pritateState.isLoading
        : false;

    let dataSources = isEmpty
      ? DEFAULT_DATA_SOURCES
      : nextProps.pritateState.pagingProductCategory;

    let state = {};
    state.isLoading = newIsLoading;
    state.dataSources = dataSources;

    // goods
    if (this.props.goods !== nextProps.goods && nextProps.goods.length) {
      const goods = nextProps.goods.map((item) => {
        return {
          value: item.Id,
          label: item.GoodsCategoryName,
        };
      });
      state.goods = goods;
    }

    // // update state
    this.setState(state);
  }

  changePageData = (pageNo, pageSize) => {
    this.handleSearchData(pageNo, pageSize);
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.PRODUCT_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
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
  getGoodsCategory = () => {
    this.props.actionGetGoodCategory();
  };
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
            <DetailForm value={item} />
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

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý hàng hóa" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  this.state.dataSources.data !== undefined ||
                  this.state.dataSources.data.length > 0
                    ? false
                    : true
                }
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <BaseInfoModalBtn
                modalTitle={"Thông tin loại hàng"}
                tooltip="Thông tin hàng hóa"
              />
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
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

  //search data

  handleChangeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  handleSearchData = (page = 1, pageSize = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)) => {
    let { searchValue, goodsCategoryId } = this.state;
    const goodsCategoryIds =
      goodsCategoryId && goodsCategoryId.length
        ? goodsCategoryId.map((item) => item.value).join()
        : "";
    if (searchValue !== "" || this.state.goodsCategoryId) {
      this.props.searchProductCategory(
        searchValue,
        page,
        pageSize,
        goodsCategoryIds,
      );
      this.setState({ searching: true });
    } else {
      this.props.getProductCategoryPerPage(
        page,
        pageSize,
      );
      this.setState({ searching: false });
    }
  };

  setValueSearchAndSearch = (data) => {
    this.setState(
      { searchValue: data.GoodsName, goodsCategoryId: data.GoodsCategory },
      () => {
        this.handleSearchData();
      },
    );
  };

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.changePageData(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.changePageData(page, pageSize)}
              {...this.props.pritateState?.pagingProductCategory?.pagination} 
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
          <Row>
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
                    getGoodsCategory={this.getGoodsCategory}
                    modalStatus={this.state.modalStatus}
                    defaultValue={this.state.modalUD}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={(payload) => this.handleSubmit(payload)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      return {
        index:
          i +
          1 +
          (pagination ? pagination.pageSize * (pagination.pageNo - 1) : 0),
        ...item,
        // productCategoryType:
        //   item.GoodType === undefined ? "" : item.GoodType.Type,
        //   TruckingType: item.TruckingTypeId !== null ? item.TruckingType.TruckingType : "",
        Note:
          item.Note && item.Note.length > 50
            ? item.Note.slice(0, 50) + " ..."
            : item.Note,
        GoodsCategory: item.GoodsCategory
          ? item.GoodsCategory.GoodsCategoryName
          : "",
        RatioQuantity: item.RatioQuantityId
          ? item.RatioQuantityId === 1
            ? item.Ratio
              ? item.Ratio + " %"
              : ""
            : item.ContQuantity
              ? item.ContQuantity + " (CONT)"
              : ""
          : null,
        IsCheckQuality: item.IsCheckQuality ? (
          item.IsCheckQuality === true ? (
            <React.Fragment>
              <CustomInput
                type="checkbox"
                id={`idName` + i}
                checked
                disabled
              ></CustomInput>
            </React.Fragment>
          ) : null
        ) : null,
        IsQuarantine: item.IsQuarantine ? (
          item.IsQuarantine === true ? (
            <React.Fragment>
              <CustomInput
                type="checkbox"
                id={`idName` + i + "IsQuarantine"}
                checked
                disabled
              ></CustomInput>
            </React.Fragment>
          ) : null
        ) : null,
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources ? dataSources.pagination : "";
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.PRODUCT_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          loading={isLoading}
          ref={this.table}
          dataSource={this.mapData(this.state.dataSources.data, pagination)}
          pageSize={pagination.pageSize}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          pagination={{
            // customizable: isLoading || pagination.totalPage <= 1 ? true : false,
            customizable: true,
            total: pagination.totalRecord,
            current: pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          messageOnEmpty={
            this.state.searching
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          allowSelection
          filterBy={{
            GoodsName: "input",
            GoodsCategory: { options: this.state.goods, isNotMulti: false },
            onSearch: this.setValueSearchAndSearch,
          }}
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

  render() {
    return (
      <div>
        {this.renderAlert()}
        <CommonsInfoModal>
          <GoodCategoriesInfo />
        </CommonsInfoModal>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderHeaderTable()}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state,
  pritateState: state.productCategoryStore,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  goods: state.customerStore.goods?.data,
});

const mapDispatchToProps = (dispatch) => {
  return {
    getProductCategoryPerPage: (pageNo, pageSize) =>
      dispatch(actionGetProductCategoryPerPage(pageNo, pageSize)),
    getProductCategoryPerPageAll: (params) =>
      dispatch(actionGetProductCategoryPerPageAll(params)),
    deleteProductCategory: (id) => dispatch(actionDeleteProductCategory(id)),
    updateProductCategory: (payload) =>
      dispatch(actionUpdateProductCategory(payload)),
    createProductCategory: (payload) =>
      dispatch(actionCreateProductCategory(payload)),
    searchProductCategory: (value, pageNo, pageSize, goodsCategoryId) =>
      dispatch(
        actionSearchProductCategory(value, pageNo, pageSize, goodsCategoryId),
      ),
    searchProductCategoryAll: (params) =>
      dispatch(actionSearchProductCategoryAll(params)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
    exportExcel: (data) => dispatch(exportExcel(data)),
    actionGetGoodCategory: () => dispatch(actionGetGoodCategory()),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ProductManagement);
