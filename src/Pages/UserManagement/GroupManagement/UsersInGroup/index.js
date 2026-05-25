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
import {
  addUsersToGroup,
  fetchGroupUsers,
  removeUserFromGroup,
} from "actions/groupAction";
import { TIME_SHOW_ALERT_MESS } from "const/common";
import { styleWithScrollTable } from "const/styleConstant";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";

import FormUsersInGroup from "./Form/form";

// import DetailGroupInfoManagement from './Form/detail';

const COLUMN_TABLES = [
  {
    label: "STT",
    index: "stt",
  },
  {
    label: "Tên người dùng",
    index: "FullName",
    bodyStyle: {
      width: 400,
    },
  },
  {
    label: "Tên đăng nhập",
    index: "UserName",
    bodyStyle: {
      width: 435,
    },
  },
  {
    label: "Email",
    index: "Email",
    bodyStyle: {
      width: 480,
    },
  },
  //   {
  //     label: "Ghi chú",
  //     index: "Description",
  //   },
  {
    label: "Chức năng",
    index: "actions",
    bodyStyle: {
      width: 300,
    },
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
      editType: "create",
      selectedOption: null,
      data: {},
      groupId: "",
    };
    // initial table
    this.table = React.createRef();
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.group.Id !== nextProps.group.Id) {
      this.fetchGroupUsers(
        nextProps.group.Id,
        1,
        nextProps.pagination.pageSize,
      );
    }
  }

  // componentDidMount() {
  //     console.log('UsersInGroup componentWillReceiveProps START', this.props.group);
  //     if (this.props.group && this.props.group.Id) {
  //         this.props.fetchGroupUsers(this.props.group.Id, 1, this.props.pagination.pageSize)
  //         .catch(error => {
  //             toast.error(this.props.alertMessage, {containerId: 'groupUserNotificationToast'});
  //         });
  //     }
  //     console.log('UsersInGroup componentWillReceiveProps END');
  // };

  fetchGroupUsers = (groupId, page, pageSize) => {
    this.props.fetchGroupUsers(groupId, page, pageSize).catch((error) => {
      this.toastError();
    });
  };

  onClickDelete = (userId) => {
    const groupId = this.props.group.Id;
    this.props
      .removeUserFromGroup(groupId, userId)
      .then((res) => {
        this.toastSuccess();
        this.fetchGroupUsers(groupId, 1, this.props.pagination.pageSize);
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
    this.fetchGroupUsers(
      this.props.group.Id,
      page,
      this.props.pagination.pageSize,
    );
  };

  handleAddUsersToGroup = (groupUsers) => {
    this.props
      .addUsersToGroup(groupUsers)
      .then((res) => {
        this.toastSuccess();
        this.onClickCloseEditModal();
        this.fetchGroupUsers(
          this.props.group.Id,
          1,
          this.props.pagination.pageSize,
        );
      })
      .catch((error) => {
        this.toastError();
      });
  };

  onClickAddGroup = () => {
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

  onClickCloseDetailModal = () => {
    this.setState({
      isDetail: false,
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
                    onClick={() => this.onClickAddGroup("create")}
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
    this.props.fetchGroupUsers(this.state.groupId, pageNo, PAGE_SIZE);
  }

  renderTableContent() {
    // let data = this.props.users;
    // console.log('renderTableContent', data);

    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        loading={this.props.loading}
        dataSource={this.props.users.map((item, i) => {
          return {
            ...item,
            stt:
              (this.props.pagination.pageNo - 1) *
                this.props.pagination.pageSize +
              i +
              1,
            actions: this.renderActions(item),
          };
        })}
        column={COLUMN_TABLES}
        className={styleWithScrollTable("max-content-carmanage")}
        pageSize={this.props.pagination.pageSize}
        pagination={{
          customizable:
            this.props.loading || this.props.pagination.totalPage <= 1,
          onChange: (pageNo) => this.handleOnChangePage(pageNo),
          total: this.props.pagination.totalRecord,
          current: this.props.pagination.pageNo,
        }}
        allowSelection
      />
    );
  }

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
      </div>
    );
  }
}

function mapStateToProps(state) {
  // console.log('GroupUsers mapStateToProps START', state);
  return {
    users: state.groupStore.users,
    pagination: state.groupStore.usersPagination,
    alertMessage: state.groupStore.groupUserAlertMessage,
  };
}

export default connect(mapStateToProps, {
  fetchGroupUsers,
  addUsersToGroup,
  removeUserFromGroup,
})(UsersInGroup);
