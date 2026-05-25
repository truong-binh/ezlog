// UserInfoManagement
import React from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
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
  Row
} from 'reactstrap';
import { fetchGroupsAll } from 'actions/groupAction';
import { createUser, deleteUser, fetchUsers, searchUser, updateUser } from 'actions/UserManagementAction';
import axios from 'axios';
import { getValue } from 'commons/SelectUtils';
import { formatPhoneNumber } from 'commons/ValidateUtils';
import {
  EMPTY_PAGING_RESULT_MSG,
  EMPTY_SEARCH_RESULT_MSG,
  MSG_TYPE_ERROR,
  MSG_TYPE_SUCCESS,
  TIME_SHOW_ALERT_MESS,
  USER_STATUS_ACTIVE,
  USER_STATUS_INACTIVE
} from 'const/common';
import { headerPaging, styleWithCard, styleWithScrollTable } from 'const/styleConstant';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

import DetailUserManagement from './Form/detail';
import EditUserManagement from './Form/edit';

import 'react-toastify/dist/ReactToastify.css';
//import './styles.css';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTablePageUser'));
const DeletePopConfirm = React.lazy(() => import('../../../views/DeletePopConfirm/DeletePopConfirm'));
import { InfoCircleOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';

// columns of table
const COLUMN_TABLES = [
  {
    label: 'STT',
    index: 'stt',
    bodyStyle: {
      width: 60,
      textAlign: 'center'
    }
  },
  {
    label: 'Tên đăng nhập',
    index: 'UserName',
    bodyStyle: {
      width: 220
    }
  },
  {
    label: 'Tên hiển thị',
    index: 'DisplayName',
    bodyStyle: {
      width: 200
    }
  },
  {
    label: 'Họ tên',
    index: 'FullName',
    bodyStyle: {
      width: 200
    }
  },
  {
    label: 'Nhân viên',
    index: 'Employees',
    bodyStyle: {
      width: 200
    }
  },
  {
    label: 'Email',
    index: 'FormatedEmail',
    bodyStyle: {
      width: 300
    }
  },
  {
    label: 'Số điện thoại',
    index: 'FormatedPhoneNumber',
    bodyStyle: {
      width: 200
    }
  },
  {
    label: 'Hoạt động',
    index: 'Actived',
    bodyStyle: {
      width: 150,
      textAlign: 'center'
    }
  },
  {
    label: 'Chức năng',
    index: 'actions',
    bodyStyle: {
      width: 200,
      textAlign: 'center'
    }
  }
];

const TITLE_EDIT_FORM = 'Sửa thông tin người dùng';
const TITLE_CREATE_FORM = 'Thêm thông tin người dùng';

class UserInfoManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isDetailAlert: false,
      isToggleDown: true,
      isShowModal: false,
      modalStatus: 'create',
      modalUD: [],
      textSearch: '',
      searching: false
    };
  }

  componentDidMount() {
    Promise.all([this.props.fetchUsers(1, this.props.pagination.pageSize), this.props.fetchGroupsAll()])
      .then((res) => {})
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  }

  handleOnChangePage = (page, pageSize) => {
    if (pageSize && pageSize !== this.props.pagination.pageSize) {
      this.refetchUsers(1, this.state.search, pageSize);
    } else {
      this.refetchUsers(page, this.state.search);
    }
  };

  onClickEdit(key) {
    this.setState({
      // modalUD: this.props.Carmanage.carmanage.find (e => e.Id === key),
      modalUD: key,
      isShowModal: true,
      modalStatus: 'edit'
    });
    // });
  }

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  toFormData = async (obj, form, namespace) => {
    let fd = form || new FormData();
    let formKey;

    for (let property in obj) {
      if (obj.hasOwnProperty(property) && obj[property]) {
        if (namespace) {
          formKey = namespace + '[' + property + ']';
        } else {
          formKey = property;
        }

        // if the property is an object, but not a File, use recursivity.
        if (obj[property] instanceof Date) {
          fd.append(formKey, obj[property].toISOString());
        } else if (typeof obj[property] === 'object' && !(obj[property] instanceof File)) {
          this.toFormData(obj[property], fd, formKey);
        } else {
          // if it's a string or a File object
          fd.append(formKey, obj[property]);
        }
      }
    }
    return fd;
  };

  createFormDataPayload = async (values) => {
    const payload = { ...values };
    const data = {};
    let formData = new FormData();
    await Object.keys(payload).forEach((field) => {
      if (field !== 'FaceImage ' && field !== 'SignatureImage' && payload[field]) {
        data[field] = payload[field];
        // formData.append(field, payload[field]);
      }
    });
    const isFaceImg = values.Id ? (values.checkEditProfileImg ? true : false) : true;

    formData = await this.toFormData(data);
    const fileBlobs = await Promise.all([
      ...values.FaceImage.map((file, index) =>
        isFaceImg
          ? (async () => {
            if (file.preview?.startsWith('blob:') || file instanceof File) {
              if (file instanceof File) {
                return {
                  field: `FaceImage`,
                  blob: file,
                  fileName: file.name,
                };
              }
              const response = await fetch(file.preview);
              return {
                field: `FaceImage`,
                blob: await response.blob(),
                fileName: file.name,
              };
            }
            return axios
              .get(file.preview, { responseType: "blob" })
              .then((response) => ({
                field: `FaceImage`,
                blob: response.data,
                fileName: file.name,
              }));
          })()
        : null,
      ),
      ...values.SignatureImage.map((file, index) =>
        // axios.get(file.preview, { responseType: 'blob' }).then((response) => ({
        //   field: `SignatureImage`,
        //   blob: response.data,
        //   fileName: file.name
        // }))
        (async () => {
          if (file.preview?.startsWith('blob:') || file instanceof File) {
            if (file instanceof File) {
              return {
                field: `SignatureImage`,
                blob: file,
                fileName: file.name,
              };
            }
            const response = await fetch(file.preview);
            return {
              field: `SignatureImage`,
              blob: await response.blob(),
              fileName: file.name,
            };
          }
          return axios
            .get(file.preview, { responseType: "blob" })
            .then((response) => ({
              field: `SignatureImage`,
              blob: response.data,
              fileName: file.name,
            }));
        })()
      )
    ]);
    await fileBlobs?.forEach((fileBlob) => {
      if (fileBlob) formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
    });
    return formData;
  };

  onHandleSubmit = async (user) => {
    const normalizedUser = {
      ...user,
      Email: user.Email?.toString(),
      PhoneNumber: user.PhoneNumber?.toString(),
      SysGroups: user.SysGroups.map((group) => ({
        Id: group.value,
        GroupName: group.label
      })),
      EmployeeInfoId: getValue(user.EmployeeInfoId)
    };
    let resultPromise = null;
    const formData = await this.createFormDataPayload(normalizedUser).then((res) => {
      if (user.Id) {
        // Update
        resultPromise = this.props.updateUser(res);
      } else {
        // Create
        resultPromise = this.props.createUser(res);
      }
      resultPromise
        .then((res) => {
          toast.info(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
          this.setState({ isShowModal: false });
          this.props.fetchUsers(1, this.props.pagination.pageSize).catch((error) => {
            toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
          });
        })
        .catch((error) => {
          toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
        });
    });
  };

  renderEditModal() {
    const { modalStatus } = this.state;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8} />
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal('create')}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal('create')}>
                  {modalStatus === 'create' ? TITLE_CREATE_FORM : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <EditUserManagement
                    defaultValue={this.state.modalUD}
                    groups={this.props.groups}
                    handleCloseModal={() => this.handleCloseModal()}
                    onHandleSubmit={this.onHandleSubmit}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  setValueSearchAndSearch = (data) => {
    const search = {
      UserName: data?.UserName,
      DisplayName: data?.DisplayName,
      FullName: data?.FullName,
      FormatedPhoneNumber: data?.FormatedPhoneNumber
    };
    this.setState({ search: search });
    this.refetchUsers(1, search);
  };

  componentWillReceiveProps(nextProps) {
    // Check for search result comback
    if (!this.props.hasReceiptedSearchResult && nextProps.hasReceiptedSearchResult) {
      toast.dismiss(this.state.searchToastId);
      if (nextProps.showMessage && nextProps.messageType === MSG_TYPE_ERROR) {
        const searchToastId = toast.error(nextProps.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.setState({ searchToastId: searchToastId });
      } else if (nextProps.showMessage && nextProps.messageType === MSG_TYPE_SUCCESS) {
        const searchToastId = toast.error(nextProps.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.setState({ searchToastId: searchToastId });
      }
    }
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew 
              onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
              {...this.props.pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  renderTableContent() {
    return (
      <React.Fragment>
        <CustomizeTable
          hover={false}
          bordered={false}
          striped={false}
          responsive
          ref={this.table}
          loading={this.props.loading}
          dataSource={this.props.users.map((item, i) => {
            const firstName = item?.EmployeeInfo?.FirstName ?? '';
            const lastName = item?.EmployeeInfo?.LastName ?? '';
            const name = firstName + ' ' + lastName;
            return {
              ...item,
              stt: (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize + i + 1,
              UserName: this.renderUserNameWithAvatar(item),
              Actived: this.renderStatusBadge(item.Actived),
              Employees: name,
              actions: this.addActionToArray(item)
            };
          })}
          pageSize={this.props.pagination.pageSize}
          column={COLUMN_TABLES}
          className={styleWithScrollTable('max-content-carmanage')}
          pagination={{
            customizable: true,
            onChange: this.handleOnChangePage,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo
          }}
          messageOnEmpty={this.state.searching ? EMPTY_SEARCH_RESULT_MSG : EMPTY_PAGING_RESULT_MSG}
          allowSelection
          filterBy={{
            UserName: 'input',
            FullName: 'input',
            DisplayName: 'input',
            onSearch: this.setValueSearchAndSearch
          }}
        />
      </React.Fragment>
    );
  }

  onClickDetail(item) {
    item = { ...item };
    // console.log('item=================: ', item);
    this.setState({
      isDetailAlert: true,
      detailData: item
    });
  }

  refetchUsers = (pageNo, search = this?.state?.search, pageSize) => {
    const params = {
      UserName: search?.UserName,
      DisplayName: search?.DisplayName,  
      FullName: search?.FullName,
      PhoneNumber: search?.FormatedPhoneNumber,
      page: pageNo ?? 1,
      pageSize: pageSize ?? this?.props?.pagination?.pageSize ?? 100
    };
    this.props.searchUser(params);
  };

  onClickDelete(key) {
    // console.log('User delete', key);
    this.props
      .deleteUser(key)
      .then((res) => {
        toast.info(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
        let pageNo = this.props.pagination.pageNo;
        if (this.props.users.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.refetchUsers(pageNo);
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  }

  addActionToArray(rowKey) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button className="button-action" onClick={() => this.onClickDetail(rowKey)}>
          <InfoCircleOutlined />
        </Button>
        <Button className="button-action" onClick={() => this.onClickEdit(rowKey)}>
          <EditOutlined />
        </Button>

        <DeletePopConfirm
          onOk={() => {
            this.onClickDelete(rowKey.Id);
          }}
          onCancel={() => {}}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
        </div>
      </React.Fragment>
    );
  }

  onClickCloseDetailAlert() {
    this.setState({
      isDetailAlert: false
    });
  }

  renderModelDetail() {
    return (
      <Modal
        isOpen={this.state.isDetailAlert}
        // toggle={() => this.onClickCloseDetailAlert ()}
        className={'modal-primary modal-lg'}
      >
        <ModalHeader>Chi tiết người dùng</ModalHeader>
        <ModalBody>
          <DetailUserManagement
            detailData={this.state.detailData}
            // onClickCloseDetailAlert={() => this.onClickCloseDetailAlert ()}
          />
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={() => this.onClickCloseDetailAlert()}>
            Đóng
          </Button>{' '}
        </ModalFooter>
      </Modal>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="9" xs="9">
            <HeaderCardTitleAndZoom title="Quản lý người dùng" />
          </Col>
          <Col md="3" xs="3">
            <InputGroup className={headerPaging}>
              <Button className="btn-primary" onClick={() => this.handleOpenModal('create')}>
                <PlusOutlined />Thêm mới
              </Button>
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  }

  renderUserNameWithAvatar(item) {
    const defaultAvatar = '/assets/img/avatars/user.png';
    const avatarUrl = item.FaceImage || item.EmployeeInfo?.FaceImage || defaultAvatar;
    
    return (
      <div className="user-info-cell">
        <img 
          src={avatarUrl} 
          alt={item.UserName || 'User'}
          className="user-avatar"
          onError={(e) => {
            e.target.onerror = null; // Ngăn loop vô hạn
            e.target.src = defaultAvatar;
          }}
        />
        <span className="user-name">{item.UserName}</span>
      </div>
    );
  }

  renderStatusBadge(actived) {
    if (actived) {
      return (
        <span className="status-badge status-active">
          <span className="status-indicator"></span>
          Đang hoạt động
        </span>
      );
    } else {
      return (
        <span className="status-badge status-inactive">
          <span className="status-indicator"></span>
          Không hoạt động
        </span>
      );
    }
    // Nếu có thêm trạng thái pending:
    // return (
    //   <span className="status-badge status-pending">
    //     <span className="status-indicator"></span>
    //     Chờ duyệt
    //   </span>
    // );
  }

  render() {
    return (
      <div>
        {/* {this.renderShowAlert ()} */}
        <ToastContainer enableMultiContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {/* Render Create and Edit Modal */}
                {this.renderEditModal()}

                {/* Render detail form */}
                {this.renderModelDetail()}

                {/* Render Table */}
                {this.renderTableContent()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

function mapUsers(users) {
  if (!users || !Array.isArray(users)) return [];
  return users.map((user) => ({
    ...user,
    Password: '',
    SysGroups: user.SysGroups ? user.SysGroups.map((group) => ({ value: group.Id, label: group.GroupName })) : [],
    FormatedEmail: user.Email ? user.Email.split(',').toString() : null,
    Email: user.Email ? user.Email.split(',') : null,
    FormatedPhoneNumber: user.PhoneNumber
      ? user.PhoneNumber.split(',')
          .map((singlePhoneNum) => formatPhoneNumber(singlePhoneNum))
          .toString()
      : null,
    PhoneNumber: user.PhoneNumber ? user.PhoneNumber.split(',') : null
  }));
}

function mapGroups(groups) {
  if (!groups || !Array.isArray(groups)) return [];
  return groups.map((group) => ({ label: group.GroupName, value: group.Id }));
}

function mapStateToProps(state) {
  return {
    ...state.userStore,
    loading: state.userStore.loading || state.groupStore.loading,
    alertMessage: state.userStore.showMessage
      ? state.userStore.alertMessage
      : state.groupStore.showMessage
      ? state.groupStore.alertMessage
      : '',
    users: mapUsers(state.userStore.users),
    groups: mapGroups(state.groupStore.groups)
  };
}

export default connect(mapStateToProps, {
  fetchUsers,
  createUser,
  updateUser,
  fetchGroupsAll,
  deleteUser,
  searchUser
})(UserInfoManagement);
