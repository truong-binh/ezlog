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
import { exportExcel, updateShowAlert } from "actions";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import {
  actionCreateShippingLine,
  actionDeleteShippingLine,
  actionGetShippingLinePerPage,
  actionGetShippingLinePerPageAll,
  actionSearchShippingLine,
  actionSearchShippingLineAll,
  actionUpdateShippingLine,
} from "actions/shippingLine";
import { downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import {
  BTN_SAVE_AND_CONTINUE,
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS,
} from "const/common";
import {
  headerPaging,
  styleWithCard,
  styleWithScrollTable,
} from "const/styleConstant.js";
import HearderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
// import { OverlayWrapper } from "../../commons/ConditionalWrapper";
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

const TITLE_EDIT_FORM = "Cập nhật thông tin hãng tàu ";
const TITLE_CREATE_FORM = "Thêm mới thông tin hãng tàu ";
const TITLE_CREATE_DETAIL = "Thông tin hãng tàu ";
const PAGE_SIZE = parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
class ShippingLineManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      currentPage: 1,
      total: PAGE_SIZE,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      exportExcel: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.key)
      .then((res) => {
        this.props.actionGetShippingLinePerPage(1, parseInt(PAGE_SIZE));
        this.props.getSettingInfoByGroupId(2);
      });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      this.setState({ listPerPage: nextProps.listPerPage });
      // if (this.props.isCloseModal) {
      //   this.handleCloseModal();
      // }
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
    const pageSize = size || parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE);
    if (this.props.isSearch) {
      this.props.actionSearchShippingLine(
        this.state.searchValue,
        pageNo,
        pageSize,
      );
    } else {
      this.props.actionGetShippingLinePerPage(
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

  onSearchData = (value) => {
    if (value !== "") {
      this.props.actionSearchShippingLine(value, 1, PAGE_SIZE);
    } else {
      this.props.actionGetShippingLinePerPage(1, PAGE_SIZE);
    }
  };

  setValueSearchAndSearch = (data) => {
    this.setState({ searchValue: data.ShippingLine ?? "" }, () => {
      this.onSearchData(this.state.searchValue);
    });
  };

  onClickDelete(id) {
    this.props
      .actionDeleteShippingLine(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.state.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetShippingLinePerPage(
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

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    let promise = null;
    if (modalStatus === "create") {
      const payloadAdd = {
        ...payload,
      };
      promise = this.props.actionCreateShippingLine(payloadAdd);
    } else {
      const payloadEdit = {
        Id: modalData.Id,
        ShippingLine: payload.ShippingLine,
        Abbr: payload.Abbr,
        Note: payload.Note,
      };
      promise = this.props.actionUpdateShippingLine(payloadEdit);
    }
    promise.then((res) => {
      if (payload.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
        this.handleCloseModal();
      }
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

  // exportExcel() {
  //   downloadExcel(
  //     `${SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.key}TableData`,
  //     `${SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.value}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     'Thông tin hãng tàu',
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
          ? this.props.actionGetShippingLinePerPageAll
          : this.props.actionSearchShippingLineAll,
      );
      await this.props.exportExcel({
        data: this.mapData(resultAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `${SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.value}`,
        title: `${SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.value}`,
        companyInfo: this.props.dataItems,
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(error);
    }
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
    let { listPerPage } = this.props;
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HearderCardTitleAndZoom title="Quản lý hãng tàu" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
                disabled={
                  listPerPage !== undefined || listPerPage.length > 0
                    ? false
                    : true
                }
              >
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />

              <Tooltip>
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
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
                    shippingLineData={this.state.listPerPage}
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

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      return {
        ...item,
        no:
          i +
          1 +
          (pagination
            ? this.props.pagination.pageSize *
              (this.props.pagination.pageNo - 1)
            : 0),
        Note:
          item.Note !== null && item.Note.length > 50
            ? item.Note.slice(0, 50) + " ..."
            : item.Note,
        actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.state;
    const dataRender =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.SHIPPING_LINE_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(dataRender, this.props.pagination)}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          pagination={{
            // customizable: listPerPage.length === 0 || loading || this.props.pagination.totalPage === 1 ? true : false,
            customizable: true,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
          filterBy={{
            ShippingLine: "input",
            onSearch: this.setValueSearchAndSearch,
          }}
          columnsFixed={2}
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

const mapStateToProps = (state) => ({
  ...state,
  listPerPage: state.shippingLineReducers.listPerPage,
  loading: state.shippingLineReducers.loading,
  pagination: state.shippingLineReducers.pagination,
  typeMessage: state.shippingLineReducers.typeMessage,
  message: state.shippingLineReducers.message,
  isShowMessage: state.shippingLineReducers.isShowMessage,
  isCloseModal: state.shippingLineReducers.isCloseModal,
  isSearch: state.shippingLineReducers.isSearch,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),
    actionGetShippingLinePerPage: (pageNo, pageSize) =>
      dispatch(actionGetShippingLinePerPage(pageNo, pageSize)),
    actionGetShippingLinePerPageAll: (params) =>
      dispatch(actionGetShippingLinePerPageAll(params)),
    actionCreateShippingLine: (params) => {
      return dispatch(actionCreateShippingLine(params));
    },
    actionUpdateShippingLine: (params) => {
      return dispatch(actionUpdateShippingLine(params));
    },
    // actionDeleteShippingLine: (id) => {
    //   dispatch(actionDeleteShippingLine(id));
    // },
    actionDeleteShippingLine: (id) => dispatch(actionDeleteShippingLine(id)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchShippingLine: (value, pageNo, pageSize) => {
      dispatch(actionSearchShippingLine(value, pageNo, pageSize));
    },
    actionSearchShippingLineAll: (params) => {
      dispatch(actionSearchShippingLineAll(params));
    },
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    getSettingInfoByGroupId: (groupId) =>
      dispatch(getSettingInfoByGroupId(groupId)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ShippingLineManagement);
