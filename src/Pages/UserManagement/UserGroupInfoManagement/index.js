import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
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
  Row
} from 'reactstrap';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import CustomizeTable from 'views/CustomizeTable/CustomizeTable';
import DeletePopConfirm from 'views/DeletePopConfirm/DeletePopConfirm';

import EditUserGroupInfo from './Form/FormEdit';

// import DetailGroupInfoManagement from './Form/detail';

const COLUMN_TABLES = [
  {
    label: 'STT',
    index: 'stt'
  },
  {
    label: 'Tên người dùng',
    index: 'userName'
  },
  {
    label: 'Ghi chú',
    note: 'note'
  },
  {
    label: 'Chức năng',
    index: 'actions'
  }
];

const TITLE_EDIT_FORM = 'Thay đổi nhóm của người dùng';
const TITLE_CREATE_FORM = 'Thêm người dùng vào nhóm';

class UserGroupInfoManagement extends Component {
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
      dropdownOpen: new Array(19).fill(false),
      data: {}
    };
    // initial table
    this.table = React.createRef();
  }

  componentDidMount = () => {};

  onClickDelete = (id) => {
    // todo-hainv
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
    let data = this.props.location.state;
    return (
      <Row style={{ marginBottom: '20px' }}>
        <Col>
          <InputGroup>
            <Input type="text" id="ttxe" name="ttxe" placeholder={data !== undefined ? data.groupName : ''} />
            {/* {this.renderDetailAlert ()} */}
            <InputGroupAddon addonType="prepend" className="ml-2">
              <Button block color="success" onClick={() => this.onClickAddGroup('create')}>
                <i className="fa fa-plus" /> Thêm người dùng vào nhóm
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </Col>
      </Row>
    );
  }

  renderEditModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isEdit}
                toggle={() => this.onClickCloseEditModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseEditModal()}>{this.state.editTitle}</ModalHeader>
                <ModalBody>
                  <EditUserGroupInfo
                    formData={this.state.editData}
                    onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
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

  renderDetailModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isDetail}
                toggle={() => this.onClickCloseDetailModal()}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.onClickCloseDetailModal()}>Chi tiết nhóm người dùng</ModalHeader>
                <ModalBody>
                  {/* <DetailGroupInfoManagement
                                        detailData={this.state.detailData}
                                    /> */}
                </ModalBody>
                <ModalFooter>
                  <Button color="primary" onClick={() => this.onClickCloseDetailModal()}>
                    Cancel
                  </Button>{' '}
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderTableContent() {
    let data = this.props.location.state;
    // console.log('renderTableContent data', data);

    return (
      <CustomizeTable
        hover
        bordered
        striped
        responsive
        ref={this.table}
        dataSource={
          data !== undefined
            ? data.SysUsers.map((item, i) => {
                return {
                  ...item,
                  stt: i + 1,
                  actions: this.renderActions(item)
                };
              })
            : ''
        }
        // pageSize={4}
        column={COLUMN_TABLES}
        className="max-content-carmanage tableScroll"
        allowSelection
        // pagination={{
        //   customizable: false,
        //   total: this.state.total,
        //   current: 1
        //   // onChange: e => this.fetchData(e)
        // }}
      />
    );
  }

  renderActions = (item) => {
    return (
      <React.Fragment>
        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{
            color: 'danger'
          }}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
      </React.Fragment>
    );
  };

  render() {
    return (
      <div>
        {/* {this.showAlert()} */}
        <Row>
          <Col xl={12}>
            <Card>
              <CardHeader>
                <HearderCardTitleAndZoom title="Thông tin nhóm" />
              </CardHeader>
              <CardBody>
                {this.renderSearchAddForm()}
                {/* render edit modal */}
                {this.renderEditModal()}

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
export default withRouter(UserGroupInfoManagement);
