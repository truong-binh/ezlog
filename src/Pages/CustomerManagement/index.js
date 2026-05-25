import React from 'react';
import { connect } from 'react-redux';
import Select from 'react-select';
import { toast, ToastContainer } from 'react-toastify';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  FormGroup,
  InputGroup,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row
} from 'reactstrap';
import { exportExcel } from 'actions';
import { getCity } from 'actions/addressActions';
import {
  actionGetCustomerType,
  createCustomer,
  deleteCustomer,
  fetchCustomers,
  searchCustomer,
  searchCustomerAll,
  setCustomerSearchParams,
  updateCustomer
} from 'actions/customerAction';
import { fetchSetupDialogColumns } from 'actions/setupDialogAction';
import { GetAllDataDowload } from 'commons/GetAllDataDowload';
import { formatNumberToReadableString, numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { deepCopy } from 'commons/utils';
import { formatPhoneNumber } from 'commons/ValidateUtils';
import {
  BTN_SAVE_AND_CONTINUE,
  CUSTOMER_TYPE,
  MSG_TYPE_ERROR,
  MSG_TYPE_SUCCESS,
  SCREEN_NAME,
  TIME_SHOW_ALERT_MESS
} from 'const/common';
import { headerPaging, styleWithCard, styleWithScrollTable } from 'const/styleConstant';
import CopyableLabel from 'views/CopyableLabel';
import { CustomBtn } from 'views/UtitButton/CustomBtn';
import { InfoCircleOutlined, EditOutlined, PlusOutlined, SettingOutlined, CopyOutlined } from '@ant-design/icons';
import { Tooltip } from "antd";

import 'react-toastify/dist/ReactToastify.css';

const CustomizeTable = React.lazy(() => import('../../views/CustomizeTable/CustomizeTableNew2'));
const DeletePopConfirm = React.lazy(() => import('../../views/DeletePopConfirm/DeletePopConfirm'));
const HeaderCardTitleAndZoom = React.lazy(() => import('containers/HeaderCardTitleAndZoom'));
const CustomizePaginationNew = React.lazy(() => import('views/CustomizePaginationNew'));
const SetupDialog = React.lazy(() => import('views/SetupDialog'));
const DetailForm = React.lazy(() => import('./form/detail'));
const MyForm = React.lazy(() => import('./form/form'));

const TITLE_EDIT_FORM = 'Cập nhật thông tin đối tác';
const TITLE_CREATE_FORM = 'Thêm mới thông tin đối tác';
const TITLE_CREATE_DETAIL = 'Thông tin đối tác';
class Customermanagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShowSetupModal: false,
      screenName: SCREEN_NAME.CUSTOMER.key,
      isShowModal: false,
      modalStatus: 'create',
      modalUD: [],
      modelDetail: {},
      isShowModelDetail: false,
      textSearch: '',
      customerTypeId: CUSTOMER_TYPE.CUSTOMER,
      disableExcel: false
    };

    this.table = React.createRef();
  }

  componentDidMount() {
    // this.props.setCustomerSearchParams({
    //   customerTypeSearch: this.state.customerTypeId
    // })
    this.props
      .fetchSetupDialogColumns(this.state.screenName)
      .then((res) => {
        Promise.all([
          this.fetchCustomers(1, this.props.pagination.pageSize, this.state.customerTypeId),
          this.props.getCity(),
          this.props.actionGetCustomerType()
        ])
          .then((res) => {})
          .catch((error) => {
            toast.error(this.props.alertMessage, {
              containerId: 'notificationToast',
              autoClose: TIME_SHOW_ALERT_MESS
            });
          });
      })
      .catch((err) => {
        toast.error(this.props.setupDialogAlertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
    // this.props.getSettingInfoByGroupId(2);
  }

  fetchCustomers(page, pageSize, customerTypeId) {
    this.props
      .fetchCustomers(page, pageSize, customerTypeId)
      .then((res) => {
        this.props.setCustomerSearchParams({
          customerTypeSearch: customerTypeId
        });
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  handleOnChangePage = (page, pageSize) => {
    // console.log('customerManagement handleOnChangePage', page)
    const size = pageSize || this.props.pagination.pageSize;
    this.refetchCustomers(page, size, this.state.customerTypeId);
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
        const searchToastId = toast.info(nextProps.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        this.setState({ searchToastId: searchToastId });
      }
    }
  }

  toastError = () => {
    toast.error(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
  };

  toastSuccess = () => {
    toast.info(this.props.alertMessage, { containerId: 'notificationToast', autoClose: TIME_SHOW_ALERT_MESS });
  };

  onClickDetail = (item) => {
    this.setState({
      modelDetail: item,
      isShowModelDetail: !this.state.isShowModelDetail
    });
  };

  onClickEdit(item) {
    const check = item.Email?.length === 1 && item.Email[0] == null;
    const itemNew = {
      ...item,
      Email: check ? [] : item.Email
    };
    this.setState({
      modalUD: itemNew,
      isShowModal: true,
      modalStatus: 'edit'
    });
  }

  refetchCustomers = (
    pageNo = 1,
    pageSize = this.props.pagination.pageSize,
    customerType = this.state.customerTypeId,
    textSearch = this.state.textSearch
  ) => {
    if (textSearch.CustomerName === '' && textSearch.PreConsignmentCode === '') {
      this.props
        .fetchCustomers(pageNo, pageSize, customerType)
        .then((res) => {
          this.props.setCustomerSearchParams({
            customerTypeSearch: customerType
          });
        })
        .catch((error) => {
          toast.error(this.props.alertMessage, {
            containerId: 'notificationToast',
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    } else {
      this.props.searchCustomer(textSearch, pageNo, pageSize, customerType);
    }
  };

  onClickDelete(id) {
    // console.log('Customer delete', key);
    this.props
      .deleteCustomer(id)
      .then((res) => {
        toast.info(this.props.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        let pageNo = this.props.pagination.pageNo;
        if (this.props.customers.length === 1 && pageNo !== 1) {
          pageNo--;
        }
        this.refetchCustomers(pageNo, this.props.pagination.pageSize, this.state.customerTypeId);
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  createCustomerPayload(payload) {
    const SELECT_FIELDS = [
      'CityId',
      'DistrictId',
      'SubDistrictId',
      'CustomerGroupInfoId',
      'StartingPointId',
      'DestinationPointId',
      'IsDeliveryWeightCalculating'
    ];
    SELECT_FIELDS.forEach((field) => (payload[field] = getValue(payload[field])));
    const NUMBER_FIELDS = ['DiscountMoney', 'BulkDiscountMoney', 'RetailDiscountMoney', 'Vat'];
    NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(payload[field])));
    const preConsignmentCode = payload.PreConsignmentCode ? payload.PreConsignmentCode : null;
    const customer = {
      ...payload,
      CustomerCategories: payload.CustomerType.map((item) => {
        return { CustomerTypeId: item.Id ? item.Id : item.value };
      }),
      Email: payload.Email ? payload.Email.toString() : '',
      PhoneNumber: payload.PhoneNumber ? payload.PhoneNumber.toString() : '',
      PreConsignmentCode: preConsignmentCode,
      GoodsCategoryId: payload.GoodsCategoryId
        ? typeof payload.GoodsCategoryId === 'object'
          ? payload.GoodsCategoryId.value
          : payload.GoodsCategoryId
        : null,
      IsFuelInCompany: payload.IsFuelInCompany ? payload.IsFuelInCompany : false
    };
    const redundantFields = [
      'City',
      'District',
      'SubDistrict',
      'CreatedDate',
      'CreatedBy',
      'ModifiedDate',
      'ModifiedBy',
      'FormatedPhoneNumber'
    ];
    redundantFields.forEach((field) => delete customer[field]);

    return customer;
  }

  upsertCustomer(customer) {
    let resultPromise = null;
    if (customer.Id) {
      resultPromise = this.props.updateCustomer(customer);
    } else {
      resultPromise = this.props.createCustomer(customer);
    }
    resultPromise
      .then((res) => {
        toast.info(this.props.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
        const pageNo = customer.Id ? this.props.pagination.pageNo : 1;
        if (customer.BTN_SAVE_AND_CONTINUE !== BTN_SAVE_AND_CONTINUE) {
          this.setState({ isShowModal: false });
        }
        this.fetchCustomers(pageNo, this.props.pagination.pageSize, this.state.customerTypeId);
      })
      .catch((error) => {
        toast.error(this.props.alertMessage, {
          containerId: 'notificationToast',
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  }

  onHandleSubmit = (payload) => {
    // console.log('Customer onHandleSubmit', payload);
    const customer = this.createCustomerPayload(payload);
    // console.log('customer', customer);
    this.upsertCustomer(customer);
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

  toggleAlert = () => {
    this.setState({
      renderAlert: !this.state.renderAlert
    });
  };

  toggleDetail = () => {
    this.setState({ isShowModelDetail: !this.state.isShowModelDetail });
  };

  exportDropDownToggle() {
    this.setState({
      exportDropDownOpen: !this.state.exportDropDownOpen
    });
  }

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
            disabled={item.IsPrimaryCompany}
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
          toggle={this.toggleDetail}
        >
          <ModalHeader>{TITLE_CREATE_DETAIL}</ModalHeader>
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

  onClickDownloadExcel = async (
    pageNo = 1,
    pageSize = this.props.pagination.pageSize,
    customerType = this.state.customerTypeId,
    textSearch = this.state.textSearch
  ) => {
    try {
      // downloadExcel(
      //   `${this.state.screenName}TableData`,
      //   `Thông tin đối tác.xlsx`,
      //   'Data',
      //   this.props.displayColumnInfos,
      //   'Quản lý đối tác',
      //   this.props.dataItems
      // );
      this.setState({ disableExcel: true });
      const params = {
        pageNo: pageNo,
        pageSize: pageSize,
        customerType: customerType,
        customerName: textSearch?.textSearch?.customerName,
        PreConsignmentCode: textSearch?.textSearch?.PreConsignmentCode
      };

      const resultsAll = await GetAllDataDowload(params, this.props?.searchCustomerAll);
      const data = mapCustomer(this.props.customers, resultsAll);
      this.props.exportExcel({
        data: this.mapData(data),
        displayColumnInfos: this.props.displayColumns,
        sheetName: `Thông tin đối tác`,
        title: `Thông tin đối tác`,
        companyInfo: this.props.dataItems
        // formulas: aggregations
      });
      this.setState({ disableExcel: false });
    } catch (error) {
      this.setState({ disableExcel: false });
      console.log(error);
    }
  };

  renderExportFile() {
    const { customerType } = this.props;
    const DefaultValue = { value: 1, label: 'Khách Hàng' };
    return (
      <div>
        <Row>
          <Col md="5" xs="5" style={{display: 'flex'}}>
            <HeaderCardTitleAndZoom title="Quản lý đối tác" />
            <FormGroup style={{width: '50%'}}>
              <Select
                placeholder={'Chọn loại đối tác'}
                onChange={(values) => this.onChangeFieldSearch(values)}
                options={(customerType || []).map((item) => {
                  return {
                    ...item,
                    value: item.Id,
                    label: item.Name
                  };
                })}
                defaultValue={DefaultValue}
              />
            </FormGroup>
          </Col>
          <Col md="7" xs="7">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button className="btn-primary" onClick={() => this.handleOpenModal('create')}>
                <PlusOutlined /> Thêm mới
              </Button>
              <CustomBtn
                disabled={this.state.disableExcel}
                onHandleClick={() => {
                  this.onClickDownloadExcel();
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

  onChangeFieldSearch(value) {
    this.setState({ customerTypeId: value.value });
    this.refetchCustomers(undefined, undefined, value.value);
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
                    onHandleSubmit={this.onHandleSubmit}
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
  setSearchParamsAndSearch = (data) => {
    const textSearch = { customerName: data.CustomerName, PreConsignmentCode: data.PreConsignmentCode };
    this.setState({
      textSearch: {
        textSearch
      }
    });
    this.refetchCustomers(undefined, undefined, undefined, textSearch);
  };

  mapData = (data, pagination) => {
    const newData = data?.map((item, i) => {
      const copy = deepCopy(item);
      return {
        ...item,
        STT: (pagination ? (this.props.pagination.pageNo - 1) * this.props.pagination.pageSize : 0) + i + 1,
        GoodsCategoryId: item.GoodsCategory ? item.GoodsCategory.GoodsCategoryName : '',
        actions: this.renderActions(copy),
        CustomerGroupInfo: item?.CustomerGroupInfo?.Name,
        DiscountMoney: formatNumberToReadableString(item.DiscountMoney),
        CustomerName: <CopyableLabel>{item?.CustomerName}</CopyableLabel>
        // FormatedPhoneNumber: item.PhoneNumber
      };
    });
    return newData;
  };

  renderTableData() {
    const data = mapCustomer(this.props.customers, this.props.customerType);
    return (
      <React.Fragment>
        <CustomizeTable
          id={`${this.state.screenName}TableData`}
          hover
          bordered
          striped
          responsive
          ref={this.table}
          dataSource={this.mapData(data, this.props.pagination)}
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
          filterBy={{
            CustomerName: 'input',
            PreConsignmentCode: 'input',
            onSearch: this.setSearchParamsAndSearch
          }}
        />
      </React.Fragment>
    );
  }

  handleCloseSetupModal = () => {
    this.setState({
      isShowSetupModal: false
    });
  };

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.state.isShowSetupModal}
          screenName={this.state.screenName}
          handleCloseModal={this.handleCloseSetupModal}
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
              <CardBody className="ss">
                {this.renderSetupDialog()}
                {this.renderEditTable()}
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

function buildFullAddress(customer) {
  let fullAddress = '';
  fullAddress = fullAddress + (customer.Address ? customer.Address : '');
  fullAddress =
    fullAddress + (customer.SubDistrict ? (fullAddress !== '' ? ', ' : '') + customer.SubDistrict.SubDistrictName : '');
  fullAddress =
    fullAddress + (customer.District ? (fullAddress !== '' ? ', ' : '') + customer.District.DistrictName : '');
  fullAddress = fullAddress + (customer.City ? (fullAddress !== '' ? ', ' : '') + customer.City.CityName : '');

  return fullAddress;
}

function mapCustomerType(CustomerCategories, customerType) {
  let check = !customerType || !Array.isArray(customerType) || customerType.length === 0;
  if (check) return [];
  let customerTypeNames = [];
  CustomerCategories.forEach((item) => {
    let index = customerType.find((type) => type.Id === item.CustomerTypeId);
    if (index) customerTypeNames.push(index.Name);
  });
  return customerTypeNames;
}

function mapCustomer(customers, customerType) {
  if (!customers || !Array.isArray(customers)) return [];
  return customers.map((customer) => {
    return {
      ...customer,
      City: customer.City ? { label: customer.City.CityName, value: customer.City.Id } : null,
      District: customer.District ? { label: customer.District.DistrictName, value: customer.District.Id } : null,
      SubDistrict: customer.SubDistrict
        ? {
            label: customer.SubDistrict.SubDistrictName,
            value: customer.SubDistrict.Id
          }
        : null,
      FullAddress: buildFullAddress(customer),
      FormatedEmail: customer.Email ? customer.Email.split(',').toString() : '',
      Email: customer.Email ? customer.Email.split(',') : '',
      FormatedPhoneNumber: customer.PhoneNumber
        ? customer.PhoneNumber.split(',')
            .map((singlePhoneNum) => formatPhoneNumber(singlePhoneNum))
            .toString()
        : '',
      PhoneNumber: customer.PhoneNumber ? customer.PhoneNumber.split(',') : [],
      CustomerType: mapCustomerType(customer.CustomerCategories, customerType),
      IsFuelCompanyIn: customer.IsFuelInCompany ? 'Trong' : ' Ngoài'
    };
  });
}

function mapColumns(columns, search) {
  if (!columns) return columns;
  let customerTypeSearch = search?.customerTypeSearch || 1;
  // if (!search && !customerTypeSearch) { customerTypeSearch = CUSTOMER_TYPE.CUSTOMER}
  const ColumnsOfFuelProvider = ['IsFuelCompanyIn'];
  const columsIsFuelProviderOrNot = [];
  columns.forEach((item) => {
    const IsNotSearchFuelProvider = customerTypeSearch !== CUSTOMER_TYPE.FUEL_PROVIDER;
    const IsColumnOfFuelProvider = ColumnsOfFuelProvider.includes(item.index);
    if (IsNotSearchFuelProvider && IsColumnOfFuelProvider) {
      return;
    } else {
      columsIsFuelProviderOrNot.push(item);
    }
  });
  return columsIsFuelProviderOrNot;
}

function mapStateToProps(state) {
  return {
    ...state.customerStore,
    loading: state.customerStore.loading || state.setupDialogStore.loading,
    customers: state.customerStore.customers,
    cities: state.addressReducers.listCity,
    displayColumnsOrigin: state.setupDialogStore.displayColumns,
    // displayColumnInfos: state.setupDialogStore.displayColumnInfos,
    setupDialogAlertMessage: state.setupDialogStore.alertMessage,
    dataItems: state.settingInfoStore.dataItems,
    customerType: state.customerStore.customerType?.data,
    search: state.customerStore.search,
    displayColumns: mapColumns(state.setupDialogStore.displayColumns, state.customerStore.search),
    displayColumnInfos: mapColumns(state.setupDialogStore.displayColumnInfos, state.customerStore.search)
  };
}

export default connect(mapStateToProps, {
  fetchSetupDialogColumns,
  fetchCustomers,
  getCity,
  exportExcel,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomer,
  searchCustomerAll,
  //   getSettingInfoByGroupId,
  actionGetCustomerType,
  setCustomerSearchParams
})(Customermanagement);
