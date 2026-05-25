import React from "react";
import { DateRangePicker } from "react-dates";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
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
import { exportExcel } from "actions";
import {
  actionCreateNotification,
  actionDeleteNotification,
  actionGetNotificationByPage,
  actionGetNotificationByPageAll,
  actionUpdateNotification,
} from "actions/notification";
import { getSettingInfoByGroupId } from "actions/settingInfo.js";
import { fetchSetupDialogColumns } from "actions/setupDialogAction.js";
import { downloadExcel } from "commons/exportUtils";
import { GetAllDataDowload } from "commons/GetAllDataDowload";
import { SCREEN_NAME } from "const/common";
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  PAGE_SIZE,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { styleWithCard, styleWithScrollTable } from "const/styleConstant";
import HeaderCardTitleAndZoom from "containers/HeaderCardTitleAndZoom";
import moment from "moment";
import CustomizePaginationNew from "views/CustomizePaginationNew";
import SetupDialog from "views/SetupDialog/index.js";
import { CustomBtn } from "views/UtitButton/CustomBtn";

import MyFormCreateUpdate from "./form/edit";

import "react-dates/initialize";
import "react-dates/lib/css/_datepicker.css";
import "./react_dates_overrides.css";
import "./style.css";
import { PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

const CustomizeTable = React.lazy(
  () => import("../../views/CustomizeTable/CustomizeTable"),
);
const DeletePopConfirm = React.lazy(
  () => import("../../views/DeletePopConfirm/DeletePopConfirm"),
);

class Notification extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      listPerPage: [],
      searchValue: "",
      showSearch: true,
      isShowModal: false,
      modalStatus: "create",
      modalData: [],
      isShowModalSetup: false,
      currentPage: 1,
      fromdate: moment(),
      todate: moment(),
      searchPayload: {
        page: 1,
        pagesize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
        fromdate: moment().format("yyyy-MM-DD"),
        todate: moment().format("yyyy-MM-DD"),
        value: "",
      },
    };
    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns("Notification")
      .then((res) => {
        this.props.getNotificationByPage(this.state.searchPayload);
      })
      .catch((err) => {
        this.toastError();
      });

    this.props.getSettingInfoByGroupId(2);
  }

  onClickSetup = () => {
    this.setState({
      isShowModalSetup: !this.state.isShowModalSetup,
    });
  };

  handleOpenModal(status) {
    const item = {
      ExpireDate: moment().format("yyyy-MM-DD"),
      Quantity: 1,
    };
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalData: item,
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

  onChangeSearchValue = (e) => {
    this.setState({
      searchValue: {
        value: e.target.value,
      },
    });
  };

  handleSearch = (page, pageSize) => {
    const searchPayload = this.state.searchPayload;
    const payload = {
      fromdate: searchPayload?.fromdate ? searchPayload.fromdate : "",
      todate: searchPayload?.todate ? searchPayload.todate : "",
      value: searchPayload?.value,
      page: page || 1,
      pagesize: pageSize || import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE,
    };
    this.props.getNotificationByPage(payload).catch((err) => {
      this.toastError();
    });
  };

  onClickEdit(item, status) {
    item.ExpireDate = item.ExpireDate
      ? moment(item.ExpireDate).format("yyyy-MM-DD")
      : "";
    const GroupId = [];
    const ConsignmentId = [];
    const UserId = [];
    const Objects = [];
    item.NotificationReceivers.forEach((element) => {
      if (element.User) {
        UserId.push({
          ...element.User,
          value: element.User.Id,
          label: element.User.FullName,
        });
      } else if (element.Consignment) {
        ConsignmentId.push({
          ...element.Consignment,
          value: element.Consignment.Id,
          label: element.Consignment.ConsignmentCode,
        });
      } else if (element.Group) {
        GroupId.push({
          ...element.Group,
          value: element.Group.Id,
          label: element.Group.GroupName,
        });
      }
    });
    if (UserId.length > 0) {
      Objects.push({ value: 3, label: "Người dùng" });
    }
    if (ConsignmentId.length > 0) {
      Objects.push({ value: 1, label: "Mã lô" });
    }
    if (GroupId.length > 0) {
      Objects.push({ value: 2, label: "Nhóm người dùng" });
    }
    const data = {
      ...item,
      GroupId: GroupId,
      ConsignmentId: ConsignmentId,
      UserId: UserId,
      Objects: Objects,
    };
    this.setState({
      modalData: data,
      isShowModal: true,
      modalStatus: status,
    });
  }

  onHandleSubmit = (payload) => {
    const dataSubmit = {
      ...payload,
      ConsignmentId: payload.ConsignmentId
        ? payload.ConsignmentId.map((item) => {
            return { Id: item.Id };
          })
        : [],
      GroupId: payload.GroupId
        ? payload.GroupId.map((item) => {
            return { Id: item.Id };
          })
        : [],
      UserId: payload.UserId
        ? payload.UserId.map((item) => {
            return { Id: item.Id };
          })
        : [],
      Content: payload.Content ? payload.Content : "",
    };
    let action = null;
    if (this.state.modalStatus === "create") {
      action = this.props.createNotification(dataSubmit);
    } else {
      action = this.props.updateNotification(dataSubmit);
    }
    let pageNo = this.props.pagination.pageNo;
    const searchPayload = { ...this.state.searchPayload, page: pageNo };
    return action
      .then((res) => {
        this.setState({ isShowModal: !this.state.isShowModal });
        this.props.getNotificationByPage(searchPayload);
        this.toastSuccess();
      })
      .catch((err) => {
        this.toastError();
      });
  };

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.message, {
      containerId: "annualFeeNotificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.message, {
      containerId: "annualFeeNotificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  onClickDelete(id) {
    this.props
      .deleteNotification(id)
      .then((res) => {
        let pageNo = this.props.pagination.pageNo;
        if (this.props.listPerPage.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        const searchPayload = { ...this.state.searchPayload, page: pageNo };
        this.props.getNotificationByPage(searchPayload);
        this.toastSuccess();
      })
      .catch((err) => {
        this.toastError();
      });
  }

  onChangePage(e) {
    this.setState({
      currentPage: e,
    });
    this.handleSearch(e);
  }

  // exportExel() {
  //   downloadExcel(
  //     `${SCREEN_NAME.NOTIFICATIONMENT.key}TableData`,
  //     `${SCREEN_NAME.NOTIFICATIONMENT.value}.xlsx`,
  //     'Data',
  //     this.props.columns,
  //     'Quản lý thông báo',
  //     this.props.dataItems
  //   );
  // }

  exportExel = (page) => {
    const searchPayload = this.state.searchPayload;
    const payload = {
      fromdate: searchPayload?.fromdate ? searchPayload.fromdate : "",
      todate: searchPayload?.todate ? searchPayload.todate : "",
      value: searchPayload?.value,
      page: page || 1,
      pagesize: import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE || 500,
    };
    const params = { ...payload };
    const resultsAll = GetAllDataDowload(
      params,
      this.props.getNotificationByPageAll,
    ).then((res) => {
      this.props
        .exportExcel({
          data: this.mapData(res),
          displayColumnInfos: this.props.columns,
          sheetName: `${SCREEN_NAME.NOTIFICATIONMENT.value}`,
          title: `${SCREEN_NAME.NOTIFICATIONMENT.value}`,
          companyInfo: this.props.dataItems,
          // formulas: aggregations
        })
        .then(() => {
          this.setState({ disableExcel: false });
        });
    });
  };

  renderShowAlert() {
    return (
      <React.Fragment>
        <ToastContainer
          enableMultiContainer
          containerId={"notificationToast"}
          position={toast.POSITION.TOP_CENTER}
        />
      </React.Fragment>
    );
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item, "edit")}
          color="warning"
        >
          {" "}
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{ color: "danger" }}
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

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowModalSetup}
          screenName="Notification"
          handleCloseModal={() => this.handleCloseModalSetup()}
        />
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title="Quản lý thông báo" />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: "right" }}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <CustomBtn
                // disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExel();
                }}
              />
              {/* <Button
                className="btn ml-2"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.listPerPage ? false : true}
              >
                <i className="fa fa-file-pdf" style={{ color: 'red' }}></i> Pdf
              </Button> */}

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

  mapReceivers = (receivers) => {
    const listConsignment = [];
    const listGroup = [];
    const listUser = [];
    receivers.forEach((element) => {
      if (element.User) {
        listUser.push(element.User.FullName);
      } else if (element.Consignment) {
        listConsignment.push(element.Consignment.ConsignmentCode);
      } else if (element.Group) {
        listGroup.push(element.Group.GroupName);
      }
    });
    const list = listGroup.concat(listUser).concat(listConsignment);
    return list.join(", ");
  };

  onHandleDateChange(startDate, endDate) {
    const currentSearchPayload = this.state.searchPayload;
    this.setState(
      {
        searchPayload: {
          ...currentSearchPayload,
          fromdate: startDate?.format("yyyy-MM-DD"),
          todate: endDate?.format("yyyy-MM-DD"),
        },
        fromdate: startDate,
        todate: endDate,
      },
      () => this.handleSearch(),
    );
  }

  setValueSearchAndSearch = (data) => {
    this.setState(
      { searchPayload: { ...this.state.searchPayload, value: data.Name } },
      () => {
        this.handleSearch();
      },
    );
  };

  renderSearchAddForm() {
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
      <Row className="align-items-center">
        <Col lg={12} md={12} sm={12}>
                <FormGroup>
                  <InputGroup>
                    <InputGroupAddon addonType="prepend">
                      <InputGroupText>
                        <i className="fa fa-calendar"> Ngày tạo</i>
                      </InputGroupText>
                    </InputGroupAddon>
                    <DateRangePicker
                      startDate={
                        this.state.fromdate ? this.state.fromdate : null
                      }
                      startDatePlaceholderText="Từ ngày"
                      endDatePlaceholderText="Đến ngày"
                      startDateId="startDate"
                      endDate={this.state.todate ? this.state.todate : null}
                      endDateId="endDate"
                      onDatesChange={({ startDate, endDate }) =>
                        this.onHandleDateChange(startDate, endDate)
                      }
                      focusedInput={this.state.focusedInput}
                      onFocusChange={(focusedInput) => {
                        this.setState({ focusedInput });
                        // this.handleSearch();
                      }}
                      isOutsideRange={(day) => false}
                      displayFormat="DD/MM/YYYY"
                      enableOutsideDays
                      showClearDates
                    />
                  </InputGroup>
                </FormGroup>
              </Col>
              {/* <Col lg={4} md={12} sm={12}>
                <InputGroup className="header-table-actions-and-paging">
                  
                  <InputGroupAddon
                    addonType="prepend"
                    style={{ marginLeft: 5 }}
                  >
                    <CustomizePaginationNew
                      {...this.props.pagination}
                      onChange={(page) => this.handleSearch(page)}
                    />{" "}
                  </InputGroupAddon>
                </InputGroup>
              </Col> */}
      </Row>
    );
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleSearch(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleSearch(page, pageSize)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      return {
        ...item,
        STT:
          i +
          1 +
          (pagination ? +PAGE_SIZE * (this.props.pagination.pageNo - 1) : 0),
        CreatedDate: item.CreatedDate
          ? moment(item.CreatedDate).format("DD/MM/yyyy")
          : "",
        Status:
          item.ExpiredDate >= moment().format("yyyy-MM-DD") ? (
            <div style={{ textAlign: "center" }}>
              <Badge color="success"> {"Còn hiệu lực"}</Badge>
            </div>
          ) : (
            <div style={{ textAlign: "center" }}>
              <Badge color="secondary"> {"Hết hạn"}</Badge>
            </div>
          ),
        Received: this.mapReceivers(item.NotificationReceivers),
        StartDate: item.EffectiveDate
          ? moment(item.EffectiveDate).format("DD/MM/yyyy")
          : "",
        Expire: item.ExpiredDate
          ? moment(item.ExpiredDate).format("DD/MM/yyyy")
          : "",
        Name: item.Subject ? item.Subject : "",
        Actions: this.renderActions(item),
      };
    });
    return newData;
  };

  renderTableData() {
    const { loading } = this.props;
    const { pagination, listPerPage } = this.props;
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${SCREEN_NAME.NOTIFICATIONMENT.key}TableData`}
          bordered
          responsive
          ref={this.table}
          pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
          column={this.props.columns}
          className={styleWithScrollTable("max-content-carmanage")}
          loading={loading}
          messageOnEmpty={
            this.props.isSearch
              ? EMPTY_SEARCH_RESULT_MSG
              : EMPTY_PAGING_RESULT_MSG
          }
          dataSource={this.mapData(listPerPage, pagination)}
          pagination={{
            customizable:
              listPerPage?.length === 0 ||
              loading ||
              (pagination && pagination.totalPage && pagination.totalPage <= 1)
                ? true
                : false,
            total:
              pagination && pagination.totalRecord ? pagination.totalRecord : 0,
            current: pagination && pagination.pageNo ? pagination.pageNo : 1,
            onChange: (e) => this.onChangePage(e),
          }}
          allowSelection
          filterBy={{
            Name: "input",
            onSearch: this.setValueSearchAndSearch,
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
                {this.renderHeaderTable()}
                {this.renderSearchAddForm()}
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
  ...state.notificationStore,
  listPerPage: state.notificationStore.listPerPage,
  pagination: state.notificationStore.pagination,
  message: state.notificationStore.message,
  columns: state.setupDialogStore.displayColumns,
  displayColumnInfos: state.setupDialogStore.displayColumnInfos,
  dataItems: state.settingInfoStore.dataItems,
});

const mapDispatchToProps = (dispatch) => {
  return {
    exportExcel: (data) => dispatch(exportExcel(data)),

    getNotificationByPage: (payload) =>
      dispatch(actionGetNotificationByPage(payload)),
    getNotificationByPageAll: (payload) =>
      dispatch(actionGetNotificationByPageAll(payload)),
    getSettingInfoByGroupId: (id) => dispatch(getSettingInfoByGroupId(id)),
    fetchSetupDialogColumns: (screenName) =>
      dispatch(fetchSetupDialogColumns(screenName)),
    createNotification: (payload) =>
      dispatch(actionCreateNotification(payload)),
    updateNotification: (payload) =>
      dispatch(actionUpdateNotification(payload)),
    deleteNotification: (id) => dispatch(actionDeleteNotification(id)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(Notification);
