import React from 'react';
import { connect } from 'react-redux';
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
  Row} from 'reactstrap';
import {
  actionCreateRepair,
  actionDeleteRepair,
  actionGetRepairPerPage,
  actionUpdateRepair} from 'actions/repair/repairManagement';
import { PAGE_SIZE } from 'const/common';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import CustomAlert from 'views/CustomAlert';

import DetailForm from './Form/detail';
import MyForm from './Form/edit';

const CustomizeTable = React.lazy(() => import('../../../views/CustomizeTable/CustomizeTable'));
const DeletePopConfirm = React.lazy(() => import('../../../views/DeletePopConfirm/DeletePopConfirm'));

// columns of table
const COLUMN_TABLES = [
  {
    label: 'STT',
    index: 'stt'
  },
  {
    label: 'Nội dung',
    index: 'content'
  },
  {
    label: 'Số xe',
    index: 'TractorTrailerId'
  },
  // {
  //     label: "Mã phụ tùng",
  //     index: "widgetCode"
  // },
  {
    label: 'Tên phụ tùng',
    index: 'SpareName'
  },
  {
    label: 'Số lượng',
    index: 'Quantity'
  },
  {
    label: 'Từ ngày',
    index: 'RepairDate'
  },
  {
    label: 'Đến ngày',
    index: 'RepairFinishDate'
  },
  {
    label: 'Thời gian bảo hành',
    index: 'WarrantyPeriod'
  },
  {
    label: 'Nơi sửa chữa',
    index: 'RepairPlace'
  },
  {
    label: 'Ghi chú',
    index: 'Note'
  },
  {
    label: 'Chức năng',
    index: 'actions'
  }
];
const TITLE_EDIT_FORM = 'Cập nhật thông tin ';
const TITLE_CREATE_FORM = 'Thêm mới thông tin ';
const TITLE_CREATE_DETAIL = 'Chi tiết ';

class RepairManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      // trang lth
      isLoading: false,
      dataSources: [],
      currentPage: 1,
      totalRecord: 1,
      pagination: {
        customizable: true
      },

      // default
      isAlert: false,
      typeMessage: '',
      isToggleDown: true,
      isShowModal: false,
      modalStatus: 'create',
      modalUD: [],
      exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false
    };

    this.table = React.createRef();
  }

  componentDidMount = () => {
    this.props.getRepairPerPage(1, 10);
  };

  isShowMessage(props) {
    this.setState({
      isAlert: props.isMsg === undefined ? false : props.isMsg,
      message: props.msg,
      typeMessage: props.typeMessage
    });
  }

  onChangePage = (e) => {
    this.props.getRoadFeePerPage(e, 10);
  };

  UNSAFE_componentWillReceiveProps(nextProps) {
    let isRepairEmpty = nextProps.repairPerPage.repairPerPage !== undefined ? false : true;

    let newIsLoading = nextProps.repairPerPage !== undefined ? nextProps.repairPerPage.isLoading : false;
    let oldIsLoading = this.props.repairPerPage !== undefined ? this.props.repairPerPage.isLoading : false;
    let dataSources = isRepairEmpty ? [] : nextProps.repairPerPage.repairPerPage.data;
    // update state
    this.setState({
      isLoading: newIsLoading,
      dataSources: dataSources
    });

    // show message
    if (newIsLoading !== oldIsLoading) {
      this.isShowMessage(nextProps.repairPerPage);
    }
  }

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModalDetail: !this.state.isShowModalDetail
    });
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: 'edit'
    });
  }

  onClickDelete(id) {
    this.props.deleteRepair(id);
  }

  onHandleSubmit(payload) {
    payload.TractorTrailerId = parseInt(payload.TractorTrailerId);
    payload.SparePartId = parseInt(payload.SparePartId);
    payload.WarrantyPeriod = parseInt(payload.WarrantyPeriod);
    payload.Quantity = parseInt(payload.Quantity);

    if (this.state.modalStatus === 'create') {
      this.props.createRepair(payload);
    } else {
      this.props.updateRepair(payload);
    }
    this.setState({
      isShowModal: false
    });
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

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModalDetail: !this.state.isShowModalDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen
    });
  }
  changePageData = (pageNo) => {
    this.props.getRepairPerPage(pageNo, 10);
  };

  renderActions(item) {
    return (
      <React.Fragment>
        <Button className="button-action mr-1" onClick={() => this.onClickDetail(item)} color="primary">
          <i className="fa fa-info-circle" aria-hidden="true"></i>{' '}
        </Button>
        <Button className="button-action mr-1" onClick={() => this.onClickEdit(item)} color="warning">
          {' '}
          <i className="fa fa-edit" aria-hidden="true"></i>{' '}
        </Button>

        <DeletePopConfirm
          onOk={() => this.onClickDelete(item.Id)}
          onCancel={() => {}}
          button={{ color: 'danger' }}
          confirmTitle={'Thông báo'}
          okText={'Xóa'}
          cancelText={'Hủy'}
          okIcon={'fa fa-check'}
          cancelIcon={'fa fa-times'}
          className="button-action"
        />
      </React.Fragment>
    );
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal backdrop='static' isOpen={this.state.isShowModalDetail} className={'modal-primary modal-lg ' + this.props.className}>
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm detailData={item} />
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={this.toggleDetail}>
              Đóng
            </Button>{' '}
          </ModalFooter>
        </Modal>
      </div>
    );
  }

  renderExportFile() {
    return (
      <div>
        <HeaderCardTitleAndZoom title="Quản lý sửa chữa" />
      </div>
    );
  }

  renderSearchAddForm() {
    return (
      <Col span="12">
        <InputGroup>
          <InputGroupAddon addonType="prepend">
            <Button type="button" color="primary">
              <i className="fa fa-search" /> Tìm kiếm
            </Button>
          </InputGroupAddon>
          <Input type="text" id="input1-group2" name="input1-group2" placeholder="" />
          <InputGroupAddon addonType="prepend" className="ml-2">
            <Button block color="success" onClick={() => this.handleOpenModal('create')}>
              {' '}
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
                backdrop='static'
                isOpen={this.state.isShowModal}
                toggle={() => this.handleOpenModal('create')}
                className={'modal-primary modal-lg ' + this.props.className}
              >
                <ModalHeader toggle={() => this.handleOpenModal('create')}>
                  {this.state.modalStatus === 'create' ? TITLE_CREATE_FORM : TITLE_EDIT_FORM}
                </ModalHeader>
                <ModalBody>
                  <MyForm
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

  renderTableData() {
    let { dataSources, isLoading } = this.state;
    let pagination = dataSources !== undefined ? dataSources.pagination : '';
    return (
      <React.Fragment>
        {dataSources !== undefined && pagination !== undefined ? (
          <CustomizeTable
            hover
            bordered
            striped
            responsive
            ref={this.table}
            dataSource={dataSources.data.map((item, i) => {
              return {
                ...item,
                stt: i + 1 + PAGE_SIZE * (pagination.pageNo - 1),
                SpareName: item.SparePart !== null ? item.SparePart.SparePartName : '',
                TractorTrailerId:
                  item.TractorTrailer !== null
                    ? item.TractorTrailer.PrePlateNo + '-' + item.TractorTrailer.PlateNo
                    : '',
                RepairDate: item.RepairDate !== null ? item.RepairDate.slice(0, 10) : '',
                RepairFinishDate: item.RepairDate !== null ? item.RepairDate.slice(0, 10) : '',
                actions: this.renderActions(item)
              };
            })}
            loading={isLoading}
            // pageSize={4}
            column={COLUMN_TABLES}
            className="max-content-carmanage"
            pagination={{
              customizable: isLoading ? true : false,
              total: pagination.totalRecord,
              current: pagination.pageNo,
              onChange: (e) => this.changePageData(e)
            }}
            allowSelection
          />
        ) : null}
      </React.Fragment>
    );
  }

  renderAlert() {
    return (
      <React.Fragment>
        {this.state.isAlert ? <CustomAlert type={this.state.typeMessage} message={this.state.message} /> : null}
      </React.Fragment>
    );
  }

  render() {
    return (
      <div>
        <Row>
          <Col>
            {this.renderAlert()}
            <Card>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                <Row className="align-items-center">{this.renderSearchAddForm()}</Row>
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

export const mapStateToProps = (state) => {
  return {
    ...state,
    allDataRepair: state.RepairStore,
    repairPerPage: state.RepairStore
  };
};

export const mapDispatchtoProps = (dispatch) => {
  return {
    getRepairPerPage: (pageNo, pageSize) => dispatch(actionGetRepairPerPage(pageNo, pageSize)),
    createRepair: (payload) => dispatch(actionCreateRepair(payload)),
    updateRepair: (payload) => dispatch(actionUpdateRepair(payload)),
    deleteRepair: (id) => dispatch(actionDeleteRepair(id))
  };
};

export default connect(mapStateToProps, mapDispatchtoProps)(RepairManagement);
