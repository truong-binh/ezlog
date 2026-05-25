import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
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
  ModalHeader,
  Row
} from 'reactstrap';
import { createGroup, deleteGroup, fetchGroups, updateGroup } from 'actions/groupAction';
import { Tooltip } from 'antd';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging, styleWithCard, styleWithScrollTable } from 'const/styleConstant';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import CustomizeTable from 'views/CustomizeTable/CustomizeTablePageUser';
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

import EditGroupInfoManagement from './Form/edit';

import 'react-toastify/dist/ReactToastify.css';
import { InfoCircleOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';

const COLUMN_TABLES = [
  {
    label: 'STT',
    index: 'stt'
  },
  {
    label: 'Tên nhóm',
    index: 'GroupName',
    bodyStyle: {
      width: 500
    }
  },
  {
    label: 'Tên ngắn gọn',
    index: 'Abbr',
    bodyStyle: {
      width: 500
    }
  },
  {
    label: 'Miêu tả',
    index: 'Description',
    bodyStyle: {
      width: 700
    }
  },
  {
    label: 'Chức năng',
    index: 'actions',
    bodyStyle: {
      width: 400
    }
  }
];

const TITLE_EDIT_FORM = 'Sửa thông tin nhóm ';
const TITLE_CREATE_FORM = 'Thêm nhóm';

class GroupManagement extends Component {
  constructor(props) {
    super(props);
    this.state = {
      editTitle: '',
      isDetail: false,
      detailData: {},
      isEdit: false,
      editType: 'create',
      editData: {},
      selectedOption: null,
      dropdownOpen: new Array(19).fill(false)
    };
    // initial table
    this.table = React.createRef();
  }

  componentDidMount = () => {
    this.props
      .fetchGroups(1, this.props.pagination.pageSize)
      .then((res) => {})
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  };

  onClickDelete = (id) => {
    this.props
      .deleteGroup(id)
      .then((res) => {
        toast.info(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
        let pageNo = this.props.pagination.pageNo;
        if (this.props.groups.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.props.fetchGroups(pageNo, this.props.pagination.pageSize).catch((error) => {
          toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
        });
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  };

  //button dropdown
  toggle = (i) => {
    const newArray = this.state.dropdownOpen.map((element, index) => {
      return index === i ? !element : false;
    });
    this.setState({
      dropdownOpen: newArray
    });
  };
  handleChangeSelectedOption = (value) => {
    this.setState({ value });
  };

  onClickDetail = (item) => {
    this.setState({
      isDetail: true,
      detailData: item
    });
  };

  onClickEdit = (item) => {
    this.setState({
      editTitle: TITLE_EDIT_FORM,
      isEdit: true,
      editType: 'update',
      editData: item
    });
  };

  onSubmitEdit(payload) {
    // todo-hainv
    this.setState({
      isEdit: false
    });
  }

  onClickAddGroup = () => {
    this.setState({
      editTitle: TITLE_CREATE_FORM,
      isEdit: true,
      editType: 'create',
      editData: {}
    });
  };

  onClickCloseEditModal = () => {
    this.setState({
      isEdit: false
    });
  };

  onClickCloseDetailModal = () => {
    this.setState({
      isDetail: false
    });
  };
  renderSearchAddForm() {
    return (
      <div>
        <Row>
        <Col Col md="8" xs="8">
          <HearderCardTitleAndZoom title="Quản lý thông tin nhóm người dùng" />
        </Col>
        <Col md="4" xs="4">
          <InputGroup className={headerPaging}>
              <Button className="btn-primary" onClick={() => this.onClickAddGroup('create')}>
                <PlusOutlined />Thêm mới
              </Button>
          </InputGroup>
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
              onChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)} 
              onShowSizeChange={(page, pageSize) => this.handleOnChangePage(page, pageSize)}
              {...this.props.pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    )
  }

  onHandleSubmit = (group) => {
    let resultPromise = null;
    if (group.Id) {
      // Update
      resultPromise = this.props.updateGroup(group);
    } else {
      // Create
      resultPromise = this.props.createGroup(group);
    }
    resultPromise
      .then((res) => {
        toast.info(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
        this.setState({ isEdit: false });
        this.props.fetchGroups(1, this.props.pagination.pageSize).catch((error) => {
          toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
        });
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  };

  renderEditModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isEdit}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditGroupInfoManagement
                    defaultValue={this.state.editData}
                    onHandleSubmit={this.onHandleSubmit}
                    handleCloseModal={() => this.onClickCloseEditModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  handleOnChangePage = (page) => {
    // console.log('userManagement handleOnChangePage', page)
    this.props
      .fetchGroups(page, this.props.pagination.pageSize)
      .then((res) => {})
      .catch((error) => {
        toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
      });
  };

  renderTableContent() {
    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        loading={this.props.loading}
        dataSource={this.props.groups.map((item, i) => {
          return {
            ...item,
            stt: (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize + i + 1,
            actions: this.renderActions(item),
            GroupName: (
              <Tooltip title="Click để quản người dùng trong nhóm">
                <Link
                  to={{
                    pathname: `/group-info-management/${item.Id}/group-detail`,
                    state: { ...item }
                  }}
                >
                  {item?.GroupName}
                </Link>
              </Tooltip>
            )
          };
        })}
        column={COLUMN_TABLES}
        className={styleWithScrollTable('max-content-carmanage')}
        pageSize={this.props.pagination.pageSize}
        pagination={{
          // customizable: this.props.loading || this.props.pagination.totalPage <= 1,
          customizable: true,
          onChange: this.handleOnChangePage,
          total: this.props.pagination.totalRecord,
          current: this.props.pagination.pageNo
        }}
        allowSelection
      />
    );
  }

  renderActions = (item) => {
    return (
      <React.Fragment>
        <div className='action-btn'>
        <Tooltip title="Chi tiết người dùng trong nhóm">
          <Link
            to={{
              pathname: `/group-info-management/${item.Id}/group-detail`,
              state: { ...item }
            }}
            style={{ textDecoration: 'none' }}
          >
            <Button className="button-action">
              <InfoCircleOutlined />
            </Button>
          </Link>
        </Tooltip>
        <Tooltip title="Cập nhật">
          <Button className="button-action" onClick={() => this.onClickEdit(item)}>
            <EditOutlined />
          </Button>
        </Tooltip>
        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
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
  };

  render() {
    return (
      <div>
        {/* {this.showAlert()} */}
        <ToastContainer enableMultiContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />
        <Row>
          <Col>
            
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderSearchAddForm()}</CardHeader>
              <CardBody>
                {this.renderEditModal()}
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

function mapStateToProps(state) {
  return {
    ...state.groupStore
  };
}

export default connect(mapStateToProps, {
  fetchGroups,
  createGroup,
  updateGroup,
  deleteGroup /* fetchGroupsAll, searchUser */
})(GroupManagement);
