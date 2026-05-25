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
  InputGroupAddon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row
} from 'reactstrap';
import { exportExcel } from 'actions';
import {
  createRouteAddress,
  deleteRouteAddress,
  searchRouteAddresses,
  searchRouteAddressesAll,
  updateRouteAddress
} from 'actions/RouteAddressAction';
import { getSettingInfoByGroupId } from 'actions/settingInfo';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction';
import { convertToNumber } from 'commons/formatedNumber';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { getValue } from 'commons/SelectUtils';
import { MSG_TYPE_ERROR, MSG_TYPE_SUCCESS, TIME_SHOW_ALERT_MESS } from 'const/common';
import { headerPaging, styleWithCard, styleWithScrollTable } from 'const/styleConstant.js';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import CustomizePaginationNew from 'views/CustomizePaginationNew';
import SetupDialog from 'views/SetupDialog';
import { CustomBtn } from 'views/UtitButton/CustomBtn';
import WarningBadge from 'views/WarningBadge';

import DetailForm from './form/detail';
import MyForm from './form/form';

import 'react-toastify/dist/ReactToastify.css';
import { Tooltip } from 'antd';
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';

const CustomizeTable = React.lazy(() => import('../../views/CustomizeTable/CustomizeTable'));
const DeletePopConfirm = React.lazy(() => import('../../views/DeletePopConfirm/DeletePopConfirm'));

const TITLE_EDIT_FORM = 'Cập nhật thông tin địa chỉ';
const TITLE_CREATE_FORM = 'Thêm mới thông tin địa chỉ';
const TITLE_DETAIL = 'Thông tin địa chỉ';

const searchField = [
  {
    value: 0,
    label: 'Tìm theo địa chỉ thường'
  },
  {
    value: 1,
    label: 'Tìm theo địa chỉ mở rộng'
  }
];
class AddressManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShowSetupModal: false,
      screenName: 'address',
      isShowModal: false,
      modalStatus: 'create',
      modalUD: [],
      // exportDropDownOpen: false,
      modelDetail: {},
      isShowModelDetail: false,
      textSearch: '',
      toastId: null,
      searchMode: searchField[0],
      disableExcel: false
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        this.refetchRouteAddresses(1, this.props.pagination.pageSize);
      })
      .catch((err) => {
        this.toastError();
      });
  }

  handleOnChangePage = (page, size) => {
    const pageSize = size || this.props.pagination.pageSize;
    this.refetchRouteAddresses(page, pageSize);
  };

  componentWillReceiveProps(nextProps) {
    // Check for search result comback
    if (!this.props.hasReceiptedSearchResult && nextProps.hasReceiptedSearchResult) {
      if (this.state.toastId) toast.dismiss(this.state.toastId);
      if (nextProps.showMessage && nextProps.messageType === MSG_TYPE_ERROR) {
        this.toastError();
      } else if (nextProps.showMessage && nextProps.messageType === MSG_TYPE_SUCCESS) {
        this.toastSuccess();
      }
    }
  }

  toastError = () => {
    if (this.state.toastId) toast.dismiss(this.state.toastId);
    const toastId = toast.error(this.props.alertMessage, {
      containerId: 'notificationToast',
      autoClose: TIME_SHOW_ALERT_MESS
    });
    this.setState({ toastId: toastId });
  };

  toastSuccess = () => {
    if (this.state.toastId) toast.dismiss(this.state.toastId);
    const toastId = toast.info(this.props.alertMessage, {
      containerId: 'notificationToast',
      autoClose: TIME_SHOW_ALERT_MESS
    });
    this.setState({ toastId: toastId });
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail
    });
  };

  onClickEdit(item) {
    this.setState({
      modalUD: item,
      isShowModal: true,
      modalStatus: 'edit'
    });
  }

  handleFilter = async (data) => {
    await this.setState({ textSearch: data });
    this.refetchRouteAddresses(1, this.props.pagination.pageSize);
  };

  refetchRouteAddresses = (pageNo, pageSize) => {
    this.props.searchRouteAddresses(this.state.textSearch, pageNo, pageSize);
  };

  onClickDelete = (id) => {
    this.props
      .deleteRouteAddress(id)
      .then((res) => {
        this.toastSuccess();
        let pageNo = this.props.pagination.pageNo;
        if (this.props.addresses.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.refetchRouteAddresses(pageNo, this.props.pagination.pageSize);
      })
      .catch((error) => {
        this.toastError();
      });
  };

  getAddressNamePayload(addressName) {
    if (addressName) {
      const typeAddress = typeof addressName === 'object';
      if (typeAddress) {
        return addressName.label;
      } else {
        return addressName;
      }
    } else {
      return '';
    }
  }

  createRouteAddressPayload(payload) {
    const address = {
      ...payload,
      RelatedAddressId: getValue(payload.RelatedAddressId),
      RelatedAddress:
        typeof payload.RelatedAddressId === 'number'
          ? payload.RelatedAddress
          : this.getAddressNamePayload(payload.RelatedAddressId),
      Longitude: convertToNumber(payload.Longitude),
      Latitude: convertToNumber(payload.Latitude)
    };
    const redundantFields = [
      'City',
      'District',
      'SubDistrict',
      'CreatedDate',
      'CreatedBy',
      'ModifiedDate',
      'ModifiedBy'
    ];
    redundantFields.forEach((field) => delete address[field]);

    return address;
  }

  upsertAddress(address, saveAndContinue) {
    let resultPromise = null;
    if (address.Id) {
      // Update
      //   console.log("update", address);
      resultPromise = this.props.updateRouteAddress(address);
    } else {
      // Create
      resultPromise = this.props.createRouteAddress(address);
      //   console.log("create", address);
    }
    resultPromise
      .then((res) => {
        this.toastSuccess();
        this.refetchRouteAddresses(1, this.props.pagination.pageSize);
        if (saveAndContinue) {
          this.setState({ isShowModal: false });
        }
      })
      .catch((error) => {
        this.toastError();
      });
  }

  onHandleSubmit = (payload, saveAndContinue) => {
    // console.log('Customer onHandleSubmit', payload);
    const address = this.createRouteAddressPayload(payload);
    this.upsertAddress(address, saveAndContinue);
  };

  handleOpenModal(status, modalUD) {
    this.setState({
      isShowModal: !this.state.isShowModal,
      modalStatus: status,
      modalUD: modalUD ? modalUD : {}
    });
  }

  handleCloseModal() {
    this.setState({
      isShowModal: false
    });
  }

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  renderActions(item) {
    return (
      <React.Fragment>
        <div className='action-btn'>
          <Button className="button-action" onClick={() => this.onClickDetail(item)}>
          <InfoCircleOutlined/>
        </Button>
        <Button className="button-action" onClick={() => this.onClickEdit(item)}>
          <EditOutlined/>
        </Button>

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
  }

  renderModelDetail(item) {
    return (
      <div>
        <Modal
          backdrop="static"
          isOpen={this.state.isShowModelDetail}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader toggle={() => this.toggleDetail()}>{TITLE_DETAIL}</ModalHeader>
          <ModalBody>
            <DetailForm value={item} />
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

  onClickSetup = () => {
    this.setState({
      isShowSetupModal: !this.state.isShowSetupModal
    });
  };

  // exportExcel() {
  //   downloadExcel(
  //     `${this.state.screenName}TableData`,
  //     `${TITLE_DETAIL}.xlsx`,
  //     'Data',
  //     this.props.displayColumnInfos,
  //     TITLE_DETAIL,
  //     this.props.dataItems
  //   );
  // }

  exportExcel = async () => {
    try {
      let { textSearch } = this.state;
      this.setState({ disableExcel: true });
      const page = 1;
      const pageSize = 500;
      const params = { textSearch, page, pageSize };

      const resultsAll = await GetAllDataDowload(params, this.props?.searchRouteAddressesAll);
      this.props.exportExcel({
        data: this.mapData(resultsAll),
        displayColumnInfos: this.props.displayColumnInfos,
        sheetName: `${TITLE_DETAIL}`,
        title: `${TITLE_DETAIL}`,
        companyInfo: this.props.dataItems
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      console.log(error);
    }
  };

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HearderCardTitleAndZoom title="Quản lý địa chỉ" />
          </Col>
          <Col md="9" xs="9">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button className="btn-primary" onClick={() => this.handleOpenModal('create')}>
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.exportExcel();
                }}
              />
              <Tooltip title="Cài đặt">
                <Button className="second-btn" disabled={this.props.loading} onClick={this.onClickSetup}>
                  <SettingOutlined />
                </Button>
              </Tooltip>
            </div>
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

  renderEditTable() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row>
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.renderModelDetail(this.state.modelDetail)}
              <Modal
                backdrop="static"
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
                    onHandleSubmit={(payload, saveAndContinue) => this.onHandleSubmit(payload, saveAndContinue)}
                    cities={this.props.cities}
                    toastSuccess={this.toastSuccess}
                    toastError={this.toastError}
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
        STT: (pagination ? (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize : 0) + i + 1,
        actions: this.renderActions(item),
        IsActive: (
          <div className="text-center">
            {item.IsActived === false ? (
              <WarningBadge label="Không áp dụng" color="secondary" />
            ) : (
              <WarningBadge label="Áp dụng" color="success" />
            )}
          </div>
        )
      };
    });
    return newData;
  };

  renderTableData() {
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(this.props.addresses, this.props.pagination)}
          column={this.props.displayColumns}
          loading={this.props.loading}
          pageSize={this.props.pagination.pageSize}
          className={styleWithScrollTable('max-content-carmanage')}
          pagination={{
            // customizable: this.props.loading || this.props.pagination.totalPage <= 1,
            customizable: true,
            onChange: this.handleOnChangePage,
            total: this.props.pagination.totalRecord,
            current: this.props.pagination.pageNo
          }}
          allowSelection
          filterBy={{ Address: 'input', RelatedAddress: 'input', onSearch: this.handleFilter }}
          columnsFixed={3}
        />
      </React.Fragment>
    );
  }

  handleCloseSetupModal() {
    this.setState({
      isShowSetupModal: false
    });
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={() => this.handleCloseSetupModal()}
        />
      </div>
    );
  }

  render() {
    return (
      <div>
        <ToastContainer enableMultiContainer containerId={'notificationToast'} position={toast.POSITION.TOP_CENTER} />
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderSetupDialog()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderEditTable()}
      </div>
    );
  }
}

function mapAddresses(addressses) {
  if (!addressses || !Array.isArray(addressses)) return [];
  return addressses.map((address) => ({
    ...address
  }));
}

function mapStateToProps(state) {
  return {
    ...state.addressStore,
    loading: state.addressStore.loading || state.setupDialogStore.loading,
    addressses: mapAddresses(state.addressStore.addressses),
    displayColumns: state.setupDialogStore.displayColumns,
    displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    setupDialogAlertMessage: state.setupDialogStore.alertMessage,
    dataItems: state.settingInfoStore.dataItems
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  exportExcel,
  createRouteAddress,
  updateRouteAddress,
  deleteRouteAddress,
  searchRouteAddresses,
  searchRouteAddressesAll,
  getSettingInfoByGroupId
})(AddressManagement);
