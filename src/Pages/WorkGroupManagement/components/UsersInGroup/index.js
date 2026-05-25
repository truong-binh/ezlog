import React, { Component } from "react";
import { connect } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  // ModalFooter,
  InputGroup,
  InputGroupAddon,
  // Input
  Modal,
  ModalBody,
  ModalHeader,
  Row,
} from "reactstrap";
//actions
import {
  addUsersToWorkGroup,
  fetchAllWorkGroups,
  fetchUsersNotInWorkGroup,
  fetchWorkGroupUsers,
  removeUserFromWorkGroup,
} from "actions";
import { isNull } from "commons/utils";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { tableScroll } from "const/styleConstant";
import qs from "querystring";
//components
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";

import FormUsersInGroup from "./Form/form";
import FormUsersGroupApproval from "./Form/formGroups";
// import DetailGroupInfoManagement from './Form/detail';

const COLUMN_TABLES = [
  {
    label: "STT",
    index: "stt",
  },
  {
    label: "Tên người dùng",
    index: "FullName",
  },
  {
    label: "Tên đăng nhập",
    index: "UserName",
  },
  {
    label: "Email",
    index: "Email",
  },
  {
    label: "Chức năng",
    index: "actions",
  },
];

// const TITLE_EDIT_FORM = "Thay đổi nhóm của người dùng";
const TITLE_ADD_FORM = "Thêm người dùng vào nhóm";
const PAGE_SIZE = import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE;

class UsersInGroup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      editTitle: "",
      isDetail: false,
      detailData: {},
      isEdit: false,
      groupId: "",
      isEditGroup: false,
      itemEditGroup: null,
    };
    // initial table
    this.table = React.createRef();
  }

  componentDidMount() {
    const { workGroupId } = this.props.match.params;
    const {
      page = 1,
      pageSize = this.props.workGroupUsersPagination.pageSize,
    } = qs.parse(this.props.location.search);
    this.fetchWorkGroupUsers(workGroupId, page, pageSize);
    this.props.fetchAllWorkGroups();
  }

  setUrlParams(payload) {
    const pathname = this.props.location.pathname;
    const urlPayload = {};
    Object.keys(payload).forEach((field) => {
      if (!isNull(payload[field])) {
        urlPayload[field] = payload[field];
      }
    });
    this.props.history.push({
      pathname: pathname,
      search: "?" + new URLSearchParams(urlPayload).toString(),
    });
  }

  fetchWorkGroupUsers = (groupId, page, pageSize) => {
    this.setUrlParams({ page, pageSize });
    return this.props
      .fetchWorkGroupUsers(groupId, page, pageSize)
      .catch((error) => {
        this.toastError();
      });
  };

  onClickDelete = (userId) => {
    const groupId = this.props.match.params.workGroupId;
    this.props
      .removeUserFromWorkGroup(groupId, userId)
      .then((res) => {
        this.toastSuccess();
        this.fetchWorkGroupUsers(
          groupId,
          1,
          this.props.workGroupUsersPagination.pageSize,
        );
      })
      .catch((error) => {
        this.toastError();
      });
  };

  toastSuccess = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.info(this.props.alertMessage, {
      containerId: "groupUserNotificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  toastError = () => {
    if (this.toast) {
      toast.dismiss(this.toast);
    }
    this.toast = toast.error(this.props.alertMessage, {
      containerId: "groupUserNotificationToast",
      autoClose: TIME_SHOW_ALERT_MESS,
    });
  };

  handleOnChangePage = (page) => {
    this.fetchWorkGroupUsers(
      this.props.group.Id,
      page,
      this.props.workGroupUsersPagination.pageSize,
    );
  };

  handleAddUsersToGroup = (groupId, userIds) => {
    this.props
      .addUsersToWorkGroup(groupId, userIds)
      .then((res) => {
        this.toastSuccess();
        this.onClickCloseEditModal();
        this.fetchWorkGroupUsers(
          groupId,
          1,
          this.props.workGroupUsersPagination.pageSize,
        );
      })
      .catch((error) => {
        this.toastError();
      });
  };

  onClickAddGroupUsers = () => {
    this.setState({
      editTitle: TITLE_ADD_FORM,
      isEdit: true,
      editType: "create",
    });
  };

  onClickCloseEditModal = () => {
    this.setState({
      isEdit: false,
    });
  };

  renderSearchAddForm() {
    return (
      <Row>
        <Col>
          <Row style={{ marginBottom: "20px", float: "right" }}>
            <Col>
              <InputGroup>
                {/* <Input
                                type="text"
                                id="ttxe"
                                name="ttxe"
                                placeholder={"Nhập tên hoặc tên đăng nhập"}
                            /> */}
                {/* {this.renderDetailAlert ()} */}
                <InputGroupAddon
                  addonType="prepend"
                  className="ml-2 float-right"
                >
                  <Button
                    block
                    color="success"
                    onClick={() => this.onClickAddGroupUsers()}
                  >
                    <i className="fa fa-plus" /> Thêm người dùng vào nhóm
                  </Button>
                </InputGroupAddon>
              </InputGroup>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderAddUserToGroupModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEdit}
                toggle={() => this.onClickCloseEditModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <FormUsersInGroup
                    {...this.props}
                    handleCloseModal={() => this.onClickCloseEditModal()}
                    handleAddUsersToGroup={this.handleAddUsersToGroup}
                    toastError={this.toastError}
                    toastSuccess={this.toastSuccess}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }
  handleOnChangePage(pageNo) {
    this.props.fetchWorkGroupUsers(this.state.groupId, pageNo, PAGE_SIZE);
  }

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        loading={this.props.workGroupUsersLoading}
        dataSource={
          this.props.workGroupUsers?.map((item, i) => {
            return {
              ...item,
              stt:
                (this.props.workGroupUsersPagination.pageNo - 1) *
                  this.props.workGroupUsersPagination.pageSize +
                i +
                1,
              actions: this.renderActions(item),
            };
          }) ?? []
        }
        column={COLUMN_TABLES}
        className={`max-content-carmanage ${tableScroll}`}
        pageSize={this.props.workGroupUsersPagination.pageSize}
        pagination={{
          customizable:
            this.props.loading ||
            this.props.workGroupUsersPagination.totalPage <= 1,
          onChange: (pageNo) => this.handleOnChangePage(pageNo),
          total: this.props.workGroupUsersPagination.totalRecord,
          current: this.props.workGroupUsersPagination.pageNo,
        }}
        allowSelection
      />
    );
  }

  onClickCloseEditGroupModal = () => {
    this.setState({
      isEditGroup: false,
    });
  };

  handleAddUsersGroupApproval = (userId, groupIds) => {
    console.log("userId", userId);
    console.log("groupIds", groupIds);
    this.onClickCloseEditGroupModal();
  };

  renderAddGroupApprovalModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEditGroup}
                toggle={() => this.onClickCloseEditGroupModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditGroupModal()}>
                  {this.state.editTitle}
                </ModalHeader>
                <ModalBody>
                  <FormUsersGroupApproval
                    {...this.props}
                    handleCloseModal={() => this.onClickCloseEditGroupModal()}
                    handleAddUsersGroupApproval={
                      this.handleAddUsersGroupApproval
                    }
                    toastError={this.toastError}
                    toastSuccess={this.toastSuccess}
                    UserId={this.state?.itemEditGroup?.Id}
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
      isEditGroup: true,
      itemEditGroup: item,
    });
  };

  renderActions = (item) => {
    return (
      <React.Fragment>
        {/* <Button
          className="button-action mr-1"
          onClick={() => this.onClickEdit(item)}
          color="warning"
        >
          {" "}
          <i className="fa fa-edit" aria-hidden="true"></i>{" "}
        </Button> */}

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{
            color: "danger",
          }}
          buttonIconClassName={"fa fa-minus"}
          confirmTitle={"Thông báo"}
          okText={"Xóa"}
          cancelText={"Hủy"}
          okIcon={"fa fa-check"}
          cancelIcon={"fa fa-times"}
          className="button-action"
        />
      </React.Fragment>
    );
  };

  render() {
    return (
      <div>
        {/* {this.showAlert()} */}
        <ToastContainer
          enableMultiContainer
          containerId="groupUserNotificationToast"
          position={toast.POSITION.TOP_CENTER}
        />
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <i className="fa fa-align-justify"></i> Quản lý người dùng trong
                nhóm
              </CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {/* render edit modal */}
                {this.renderAddUserToGroupModal()}

                {/* content table */}
                {this.renderTableContent()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderAddGroupApprovalModal()}
      </div>
    );
  }
}

function mapStateToProps(state) {
  // console.log('GroupUsers mapStateToProps START', state);
  return {
    ...state.workGroupStore,
  };
}

export default connect(mapStateToProps, {
  fetchAllWorkGroups,
  fetchWorkGroupUsers,
  fetchUsersNotInWorkGroup,
  addUsersToWorkGroup,
  removeUserFromWorkGroup,
})(UsersInGroup);
