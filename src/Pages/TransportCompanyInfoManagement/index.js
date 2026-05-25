import React from "react";
import { connect } from "react-redux";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
} from "reactstrap";
import { getSettingInfoByGroupId } from "actions/settingInfo";
import { fetchSetupDialogColumns } from "actions/setupDialogAction";
import { updateShowAlert } from "actions";
import {
  actionCreateCompanyInfo,
  actionDeleteCompanyInfo,
  actionGetCompanyInfoPerPage,
  actionSearchCompanyInfo,
  actionUpdateCompanyInfo,
} from "actions/transportCompanyManagement";
import { downloadExcel } from "commons/exportUtils";
import { SCREEN_NAME, TIME_SHOW_ALERT_MESS } from "const/common";
import { EMPTY_PAGING_RESULT_MSG, EMPTY_SEARCH_RESULT_MSG } from "const/common";
import CustomAlert from "views/CustomAlert";
import SetupDialog from "views/SetupDialog";

import DetailForm from "./form/detail";
import MyForm from "./form/form";
const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

const TITLE_EDIT_FORM = "Cập nhật thông tin công ty vận tải";
const TITLE_CREATE_FORM = "Thêm mới thông tin công ty vận tải";
const TITLE_CREATE_DETAIL = "Thông tin công ty vận tải";
class TransportCompanyInfoManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listEmployees: [],
      carCategory: [],
      isShowModalSetup: false,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      listPerPage: [],
      searchValue: "",
      panigation: {},
      isShowSetupModal: false,
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(
        SCREEN_NAME.TRANSPORT_COMPANY_INFO_MANAGEMENT.key,
      )
      .then((res) => {
        this.props.actionGetCompanyInfoPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
        this.props.getSettingInfoByGroupId(2);
      });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listPerPage !== nextProps.listPerPage) {
      if (this.props.isShowMessage !== nextProps.isShowMessage) {
        this.props.actionGetCompanyInfoPerPage(
          1,
          parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
        );
      }
      //   this.setState({
      //     listPerPage: nextProps.listPerPage,
      //   });
      if (this.props.isCloseModal) {
        this.handleCloseModal();
      }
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

  changeValueSearch = (event) => {
    this.setState({ searchValue: event.target.value });
  };

  onSearchData = (value) => {
    if (value !== "") {
      this.props.actionSearchCompanyInfo(
        value,
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetCompanyInfoPerPage(
        1,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  handelOnPress = (event) => {
    if (event.keyCode === 13) {
      let { searchValue } = this.state;
      this.onSearchData(searchValue);
    } else {
      return;
    }
  };

  onClickDelete(id) {
    this.props
      .actionDeleteCompanyInfo(id)
      .then((res) => {
        let pageNo = parseInt(this.props.pagination.pageNo);
        if (this.props.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props
          .actionGetCompanyInfoPerPage(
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

  changePageData = (pageNo) => {
    if (this.props.isSearch) {
      this.props.actionSearchCompanyInfo(
        this.state.searchValue,
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    } else {
      this.props.actionGetCompanyInfoPerPage(
        pageNo,
        parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE),
      );
    }
  };

  parseDateToSubmit = (value) => {
    if (value === null || value === undefined || value === "") {
      return null;
    } else {
      return value;
    }
  };

  onHandleSubmit(payload) {
    const { modalStatus, modalData } = this.state;
    const data = {
      TransportCompany: payload.TransportCompany
        ? payload.TransportCompany
        : null,
      Abbr: payload.Abbr ? payload.Abbr : null,
      PhoneNumber: payload.PhoneNumber ? payload.PhoneNumber.toString() : "",
      Note: payload.Note ? payload.Note : null,
    };
    if (modalStatus === "create") {
      this.props.actionCreateCompanyInfo(data);
    } else {
      this.props.actionUpdateCompanyInfo({ ...data, Id: modalData.Id });
    }
  }

  parseDateDisplay = (date) => {
    if (date === null || date === undefined) {
      return "";
    } else {
      return date.slice(0, 10);
    }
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

  exportExcel() {
    downloadExcel(
      `${SCREEN_NAME.TRANSPORT_COMPANY_INFO_MANAGEMENT.key}TableData`,
      `${SCREEN_NAME.TRANSPORT_COMPANY_INFO_MANAGEMENT.value}.xlsx`,
      "Data",
      this.props.displayColumnInfos,
      "Thông tin công ty vận tải",
      this.props.dataItems,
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

  //   renderSetupDialog() {
  //     return (
  //       <div>
  //         <SetupDialog
  //           isShowModal={this.state.isShowModalSetup}
  //           screenName="Employee"
  //           handleCloseModal={() => this.handleCloseModalSetup()}
  //         />
  //       </div>
  //     );
  //   }

  renderActions(item) {
    return (
      <React.Fragment>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickDetail(item)}
          color="primary"
        >
          <i className="fa fa-info-circle" aria-hidden="true"></i>{" "}
        </Button>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item)}
          color="warning"
        >
          {" "}
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{
            color: "danger",
          }}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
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
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i>
            <span> Quản lý thông tin công ty vận tải </span>
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                color="secondary"
                className="btn"
                onClick={() => this.exportExcel()}
              >
                <i
                  className="fa fa-file-excel"
                  aria-hidden="true"
                  style={{ color: "green" }}
                ></i>{" "}
                Excel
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={SCREEN_NAME.DOWN_PAYMENT_OF_ORDER.key}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  renderSearchAddForm() {
    let { listPerPage } = this.props;
    return (
      <Col span="12">
        <InputGroup>
          <InputGroupAddon addonType="prepend">
            <Button
              type="button"
              color="primary"
              onClick={(e) => this.onSearchData(this.state.searchValue)}
            >
              <i className="fa fa-search" /> Tìm kiếm
            </Button>
          </InputGroupAddon>
          <Input
            type="text"
            id="input1-group2"
            name="input1-group2"
            placeholder="Nhập tên công ty"
            onChange={(e) => this.changeValueSearch(e)}
            onKeyDown={(e) => this.handelOnPress(e)}
          />
          <InputGroupAddon addonType="prepend" className="ml-2">
            <Button
              block
              color="success"
              onClick={() => this.handleOpenModal("create")}
              disabled={
                listPerPage !== undefined || listPerPage.length > 0
                  ? false
                  : true
              }
            >
              {" "}
              <i className="fa fa-plus" /> Thêm mới
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </Col>
    );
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

  renderTableData() {
    const { loading } = this.props;
    const { listPerPage } = this.props;
    const data =
      listPerPage !== undefined &&
      listPerPage.length > 0 &&
      this.props.pagination !== undefined
        ? listPerPage
        : [];
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.TRANSPORT_COMPANY_INFO_MANAGEMENT.key}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          loading={this.props.loading}
          dataSource={data.map((item, i) => {
            return {
              ...item,
              no:
                i +
                1 +
                this.props.pagination.pageSize *
                  (this.props.pagination.pageNo - 1),
              actions: this.renderActions(item),
            };
          })}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.displayColumns}
          className="max-content-carmanage"
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          // loading={loading}
          pagination={{
            customizable:
              listPerPage.length === 0 ||
              loading ||
              this.props.pagination.totalPage === 1
                ? true
                : false,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo,
            onChange: (e) => this.changePageData(e),
          }}
          allowSelection
        />
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        {this.renderShowAlert()}
        <Row>
          <Col>
            <Card>
              {this.renderSetupDialog()}
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                <Row className="align-items-center">
                  {this.renderSearchAddForm()}
                </Row>
                {this.renderHeaderTable()}
                {this.renderTableData()}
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
  listPerPage: state.transportCompanyManagemenStore.listPerPage.map((item) => ({
    ...item,
    PhoneNumber: item.PhoneNumber ? item.PhoneNumber.split(",") : [],
  })),
  loading: state.transportCompanyManagemenStore.loading,
  pagination: state.transportCompanyManagemenStore.pagination,
  typeMessage: state.transportCompanyManagemenStore.typeMessage,
  message: state.transportCompanyManagemenStore.message,
  isShowMessage: state.transportCompanyManagemenStore.isShowMessage,
  isCloseModal: state.transportCompanyManagemenStore.isCloseModal,
  isSearch: state.transportCompanyManagemenStore.isSearch,
  dataItems: state.settingInfoStore.dataItems,
  displayColumns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  //   setupDialogAlertMessage: state.setupDialogStore.alertMessage,
  //   columns: state.setupDialogStore.displayColumns,
});

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetCompanyInfoPerPage: (pageNo, pageSize) =>
      dispatch(actionGetCompanyInfoPerPage(pageNo, pageSize)),
    actionCreateCompanyInfo: (params) => {
      dispatch(actionCreateCompanyInfo(params));
    },
    actionUpdateCompanyInfo: (params) => {
      dispatch(actionUpdateCompanyInfo(params));
    },
    actionDeleteCompanyInfo: (id) => dispatch(actionDeleteCompanyInfo(id)),
    updateShowAlert: () => {
      dispatch(updateShowAlert());
    },
    actionSearchCompanyInfo: (value, pageNo, pageSize) => {
      dispatch(actionSearchCompanyInfo(value, pageNo, pageSize));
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
)(TransportCompanyInfoManagement);
