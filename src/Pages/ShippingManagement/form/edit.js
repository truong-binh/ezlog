import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import {
  Button,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table} from 'reactstrap';
import { actionGetAllContainers, actionUploadFile } from 'actions';
import { fetchGroupsAll } from 'actions/groupAction';
import { actionGetOrderManagementByCustomsClearanceCompleted } from 'actions/ordermanagement';
import { actionGetStatusInfoOfCont } from 'actions/statusinfo';
import {
  actionCreateTransportationPlanList,
  actionGetContSerialListByConsignmentID
} from 'actions/transportationplan';
import { actionGetAllUsers } from 'actions/UserManagementAction';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, required } from 'commons/ValidateType';
import moment from 'moment';
import ImportExcel from 'Pages/OrderManagementRetail/form/importexcel';
import ImportExcelConfirm from 'Pages/OrderManagementRetail/form/importexcelconfirm';
import { Field, getFormValues, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import { toastError, toastInfo } from 'views/renderToast';

import 'Pages/ShippingManagement/style.css';
class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      selectedObjects: [],
      isShowImportExcel: false,
      isShowImportExcelConfirm: false,
      importExcelSelected: []
    };
  }

  componentDidMount() {
    // this.props.getOrderManagementByCustomsClearanceCompleted();
    this.props.fetchGroupsAll();
    this.props.actionGetAllContainers();
    this.setState({
      selectedObjects: this.props.defaultValue?.Objects ?? []
    });
    this.props.getStatusInfoOfCont();
    const id =
      this.props.defaultValue?.ConsignmentContainer?.length > 0
        ? this.props.defaultValue?.ConsignmentContainer[0].ConsignmentId
        : null;
    if (id) {
      this.props.getContSerialListByConsignmentID(id).then((res) => {
        const ConsignmentContainer = this.props.defaultValue?.ConsignmentContainer
          ? this.props.defaultValue?.ConsignmentContainer.map((e) => {
              return { ...e, value: e.Id, label: e.ContSerialNo ?? '' };
            })
          : [];
        this.props.change('ContSerial', ConsignmentContainer);
        this.props.change('containersDetail', ConsignmentContainer);
      });
    }
  }

  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, 'SHIPPING_MANAGEMENT');
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, 'SHIPPING_MANAGEMENT');
  };

  onChangeConsignment = (e) => {
    const id = e?.value ?? null;
    let containers = [];
    if (id) {
      this.props.getContSerialListByConsignmentID(id).then((res) => {
        const ConsignmentContainer = this.props.formData.ConsignmentContainer ?? [];
        const newList = ConsignmentContainer.filter((e) => e.ConsignmentId === id).map((e) => {
          return { ...e, value: e.Id, label: e.ContSerialNo };
        });
        containers = normalizeToOptions(res?.value?.data?.data ?? [], 'ContSerialNo');
        const EstimatedTruckingPlanStartDate = e?.EstimatedTruckingPlanStartDate
          ? moment(e?.EstimatedTruckingPlanStartDate).format('YYYY-MM-DD')
          : moment().format('YYYY-MM-DD');
        const EstimatedTruckingPlanFinishDate = e?.EstimatedTruckingPlanFinishDate
          ? moment(e?.EstimatedTruckingPlanFinishDate).format('YYYY-MM-DD')
          : moment().format('YYYY-MM-DD');
        const EstimatedTruckingPlanTime = moment().format('THH:mm:ss.SSS');
        const DepartureDate = `${EstimatedTruckingPlanStartDate}${EstimatedTruckingPlanTime}`;
        const DestinationTime = `${EstimatedTruckingPlanFinishDate}${EstimatedTruckingPlanTime}`;
        const ShipName = e.ShipName ?? '';
        const ShippingLineId = e.ShippingLineId ?? null;
        this.props.change('ContSerial', newList);
        this.props.change('containersDetail', containers);
        this.props.change('Routes', e?.SeaRouteId);
        this.props.change('DepartureDate', moment(e?.SeaTransportDate).format('YYYY-MM-DDTHH:mm:ss.SSS'));
        this.props.change('DestinationTime', DestinationTime);
        this.props.change('ShipName', ShipName);
        this.props.change('ShippingLineId', ShippingLineId);
      });
    } else {
      this.props.change('ContSerial', []);
    }
  };

  onChangeContSerial = (e) => {
    const ConsignmentId = this.props.formData?.ConsignmentId?.Id ?? this.props.formData?.ConsignmentId;
    const ConsignmentContainer = this.props.formData.ConsignmentContainer ?? [];
    const newList = ConsignmentContainer.filter((e) => e.ConsignmentId !== ConsignmentId);
    this.props.change('ConsignmentContainer', newList.concat(e ?? []));
  };

  onClickRemoveCont = (e) => {
    const id = e.Id;
    const ConsignmentContainer = this.props.formData?.ConsignmentContainer ?? [];
    const ContSerial = this.props.formData?.ContSerial ?? [];
    const newConsignmentContainer = ConsignmentContainer.filter((e) => e.Id !== id);
    const newContSerial = ContSerial.filter((e) => e.Id !== id);
    this.props.change('ContSerial', newContSerial);
    this.props.change('ConsignmentContainer', newConsignmentContainer);
  };

  onClickCloseImportExcelModal() {
    this.setState({
      isShowImportExcel: false,
      sourceConts: []
    });
  }

  onSubmitImportExcel(selected, conts) {
    this.setState({
      isShowImportExcelConfirm: true,
      isShowImportExcel: false,
      importExcelSelected: selected,
      sourceConts: conts
    });
  }

  onClickCloseImportExcelModalConfirm(conts) {
    this.setState({
      isShowImportExcel: true,
      isShowImportExcelConfirm: false,
      sourceConts: conts
    });
  }

  onSubmitImportExcelConfirm = async (selected) => {
    this.setState({
      isShowImportExcel: false,
      isShowImportExcelConfirm: false
    });
    const { formData } = this.props;
    const contCategoryId = formData?.ContCategoryId ?? null;
    const consignmentId = formData?.ConsignmentId ?? null;
    let body = {
      ContCategoryId: getValue(contCategoryId),
      ConsignmentId: getValue(consignmentId),
      Containers: selected
    };
    // // send request
    this.createTransportationPlanList(body);
  };

  createTransportationPlanList = (body) => {
    this.props
      .actionCreateTransportationPlanList(body)
      .then((res) => {
        this.props
          .getContSerialListByConsignmentID(body.ConsignmentId)
          .then((cont) => {
            const list = cont?.value?.data?.data ?? [];
            const containers = normalizeToOptions(list, 'ContSerialNo');
            this.props.change('containersDetail', containers);
          })
          .catch((err) => {});
        this.toastSuccess('Thêm dữ liệu thành công !');
        this.setState({ isShowImportExcel: false });
      })
      .catch((err) => {
        this.toastError();
      });
  };

  onClickImportExcel = (e) => {
    this.setState({
      isLoadingUploadFile: true,
      isShowImportExcel: true
    });
    this.onClickImportExcelActions(e);
  };

  onClickImportExcelActions = (e) => {
    if (e === null || e === undefined) {
      return;
    }
    const file = e.target.files[0];
    this.props.actionUploadFile(file);
    e.target.value = null;
  };

  renderImportExcelModal() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop='static'
                isOpen={this.state.isShowImportExcel}
                toggle={() => this.onClickCloseImportExcelModal()}
                className={'modal-primary modal-lg '}
              >
                <ModalHeader toggle={() => this.onClickCloseImportExcelModal()}>Danh sách cont hàng</ModalHeader>
                <ModalBody>
                  <ImportExcel
                    sourceConts={this.props.uploadedConts}
                    onCloseModal={() => this.onClickCloseImportExcelModal()}
                    onHandleSubmit={(selected, conts) => this.onSubmitImportExcel(selected, conts)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderImportExcelModalConfirm() {
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal backdrop='static' isOpen={this.state.isShowImportExcelConfirm} className={'modal-primary modal-lg '}>
                <ModalHeader>Thông báo</ModalHeader>
                <ModalBody>
                  <ImportExcelConfirm
                    selected={this.state.importExcelSelected}
                    conts={this.props.uploadedConts}
                    onCloseModal={(conts) => this.onClickCloseImportExcelModalConfirm(conts)}
                    onHandleSubmit={(selected) => this.onSubmitImportExcelConfirm(selected)}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, formData, invalid, users } = this.props;
    const ConsignmentContainer = formData.ConsignmentContainer;
    const isDisplayBtnUploadCont = true;
    const colWidth = isDisplayBtnUploadCont ? ['11', '1'] : ['12', '0'];
    const { containersDetail = [], ContCategoryId, ConsignmentId } = formData;
    const isDisableBtnUploadEx = ContCategoryId && ConsignmentId ? false : true;

    return (
      // <OverlayWrapper active={this.state.loading}>
      <>
        {this.renderImportExcelModal()}
        {this.renderImportExcelModalConfirm()}
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <Fragment>
            {/* {this.props.showMessage && <Alert color="secondary">{this.props.message}</Alert>} */}
            {/* <FieldArray
            name="ConsignmentContainer"
            component={ShippingInfoGroups}
            listShippingLine={this.props.listShippingLine}
            allFormValues={this.props.allFormValues}
            listRoute={this.props.listRoute}
            listUsers={listUsers}
            onChangeContSerial={this.onChangeContSerial}
          /> */}

            <Row className="mt-3">
              <Col>
                <FormGroup>
                  <Label for="ShippingLineId">
                    Hãng tàu <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    type="select"
                    name={`ShippingLineId`}
                    options={this.props?.listShippingLine?.map((e) => {
                      return {
                        value: e.Id,
                        label: e.ShippingLine
                      };
                    })}
                    component={SearchableSelectInput}
                    placeholder="Chọn hãng tàu"
                    validate={checkValueSelect}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="ConsignmentId">
                    Mã lô <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    type="select"
                    name={`ConsignmentId`}
                    options={this.props?.listSeaConsignment ?? []}
                    component={SearchableSelectInput}
                    placeholder="Chọn mã lô"
                    onChange={(e) => this.onChangeConsignment(e)}
                    validate={checkValueSelect}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="Routes">
                    Tuyến VC <span style={{ color: 'red' }}>*</span>
                  </Label>
                  <Field
                    type="select"
                    name={`Routes`}
                    component={SearchableSelectInput}
                    placeholder="Chọn tuyến vận chuyển"
                    validate={checkValueSelect}
                    options={this.props.listRoute}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="DepartureDate">Ngày đi</Label>
                  <Field type="datetime-local" name={`DepartureDate`} component={renderField} />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="DestinationTime">Ngày giờ đến</Label>
                  <Field type="datetime-local" name={`DestinationTime`} component={renderField} />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col>
                <FormGroup>
                  <Label for="ShipName">Tên tàu</Label>
                  <Field
                    type="text"
                    name={`ShipName`}
                    component={renderField}
                    label="Nhập tên tàu"
                    style={{ width: '100%' }}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="BillCode">Mã hóa đơn</Label>
                  <Field
                    type="text"
                    name={`BillCode`}
                    component={renderField}
                    label="Nhập mã hóa đơn"
                    style={{ width: '100%' }}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col>
                <FormGroup>
                  <Label for="ContCategory">Loại cont</Label>
                  <Field
                    type="select"
                    name={`ContCategoryId`}
                    options={this.props.containers}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại cont"
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Col md={colWidth[0]}>
                <FormGroup>
                  <Label for="ContSerial">
                    Số cont
                    {this.props.formData.ConsignmentContainer?.length > 0 ? null : (
                      <span style={{ color: 'red' }}> *</span>
                    )}
                  </Label>
                  <Field
                    type="select"
                    name={`ContSerial`}
                    options={containersDetail}
                    //   options={this.state?.conts ?? []}
                    component={SearchableSelectInput}
                    placeholder="Chọn số cont"
                    isMulti
                    validate={checkValueSelect}
                    closeMenuOnSelect={false}
                    onChange={(e) => this.onChangeContSerial(e)}
                  />
                </FormGroup>
              </Col>
              <Col md={colWidth[1]}>
                <FormGroup>
                  <Label for="DailyContainer"></Label>
                  <div
                    className="mt-2"
                    style={{
                      float: 'left',
                      paddingRight: '50px',
                      opacity: isDisableBtnUploadEx ? '0.5' : '1'
                    }}
                  >
                    <Label for="file-upload" className="custom-file-upload">
                      <i className="fa fa-cloud-upload"></i>
                    </Label>
                    <Input
                      id="file-upload"
                      type="file"
                      onChange={(e) => this.onClickImportExcel(e)}
                      style={{ display: 'none' }}
                      disabled={isDisableBtnUploadEx}
                    />
                  </div>
                </FormGroup>
              </Col>
            </Row>
            <Row>
              <Field type="hidden" name={`ConsignmentContainer`} component={renderField} />
              <Col>
                <FormGroup>
                  <Label for="OtherFees">Các chi phí phát sinh</Label>
                  <Field
                    type="text"
                    name={`OtherFees`}
                    options={this.state?.conts ?? []}
                    component={renderField}
                    normalize={(value) => normalizeInputToReadableString(value, true)}
                    label="Nhập chi phí phát sinh"
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="Status">Trạng thái</Label>
                  <Field
                    type="select"
                    name={`Status`}
                    options={this.props?.statusInfo ?? []}
                    component={SearchableSelectInput}
                    placeholder="Chọn trạng thái"
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row className="mt-3 align-items-center">
              <Col>
                <Table bordered responsive>
                  <thead>
                    <tr className="text-center">
                      <th className="border-dark">Số Cont</th>
                      <th className="border-dark">Loại Cont - Vỏ</th>
                      <th className="border-dark">Số Seal</th>
                      <th className="border-dark">Số vận đơn</th>
                      <th className="border-dark"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {ConsignmentContainer !== undefined && ConsignmentContainer.length > 0 ? (
                      <React.Fragment>
                        {ConsignmentContainer.map((el, i) => (
                          <tr key={i} className="text-center">
                            <td>{el.label ?? el.ContSerialNo ?? ''}</td>
                            <td>{el.ContCategory?.Abbr ?? ''}</td>
                            <td>{el.SealNo ?? ''}</td>
                            <td>{el.BillBookingNo ?? ''}</td>
                            <td>
                              <span
                                className="button-delete-file"
                                style={{ cursor: 'pointer' }}
                                onClick={() => this.onClickRemoveCont(el)}
                              >
                                <i className="fa fa-trash text-danger"></i>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ) : (
                      <React.Fragment>
                        <tr>
                          <td colSpan="7" className="text-center text-danger">
                            Không có dữ liệu
                          </td>
                        </tr>
                      </React.Fragment>
                    )}
                  </tbody>
                </Table>
              </Col>
            </Row>
          </Fragment>
          <Button
            className="float-right mt-2 ml-3"
            color="success"
            type="submit"
            disabled={submitting || pristine || invalid}
          >
            <i className="fa fa-save"> </i>&nbsp; Lưu
          </Button>
          <Button className="float-right mt-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"> </i>&nbsp; Đóng
          </Button>
        </Form>
      </>
      // </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state, props) => {
  const formData = retrieveFormValues(state, 'updateShippingManagement');
  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      EffectiveDate: props.defaultValue?.EffectiveDate
        ? moment(props.defaultValue.EffectiveDate).format('yyyy-MM-DD')
        : '',
      ExpiredDate: props.defaultValue?.ExpiredDate ? moment(props.defaultValue.ExpiredDate).format('yyyy-MM-DD') : '',
      Routes: props.defaultValue?.Route?.Id ?? null,
      DepartureDate: props.defaultValue?.DepartureDate ?? moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      DestinationTime: props.defaultValue?.EndDate ?? moment().format('YYYY-MM-DDTHH:mm:ss.SSS'),
      ConsignmentContainer: props.defaultValue?.ConsignmentContainer ?? [],
      BillCode: props.defaultValue?.BillNo ?? '',
      OtherFees: props.defaultValue?.IncurredCost ?? null,
      Status: props.defaultValue?.StatusId ?? null,
      ConsignmentId:
        props.defaultValue?.ConsignmentContainer?.length > 0
          ? props.defaultValue?.ConsignmentContainer[0].ConsignmentId
          : null,
      containersDetail: []
    },
    allFormValues: getFormValues('updateShippingManagement')(state),
    consignmentList: state.orderManagementStore.input.data,
    listGroup: state.groupStore.groups,
    users: state.userStore.users,
    formData,
    // containersDetail: formData.ConsignmentId
    //   ? normalizeToOptions(state.transportationPlanStore?.contsDetail?.data ?? [], (item) => item.ContSerialNo)
    //   : [],
    statusInfo: state.statusInfoStore.statusInfoCont.data
      ? normalizeToOptions(state.statusInfoStore.statusInfoCont.data, 'StatusName')
      : [],
    containers: normalizeToOptions(state.containerStore?.containersData?.data ?? [], 'Abbr'),
    uploadedConts: state.utilsStore?.conts?.data ?? [],
    alertMessage: state.transportationPlanStore.msg
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getOrderManagementByCustomsClearanceCompleted: () =>
      dispatch(actionGetOrderManagementByCustomsClearanceCompleted()),
    fetchGroupsAll: () => dispatch(fetchGroupsAll()),
    getAllUsers: () => dispatch(actionGetAllUsers()),
    getContSerialListByConsignmentID: (id) => dispatch(actionGetContSerialListByConsignmentID(id)),
    getStatusInfoOfCont: () => dispatch(actionGetStatusInfoOfCont()),
    actionUploadFile: (file) => dispatch(actionUploadFile(file)),
    actionGetAllContainers: () => dispatch(actionGetAllContainers()),
    actionCreateTransportationPlanList: (file) => dispatch(actionCreateTransportationPlanList(file))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateShippingManagement'
  })(MyFormCreateUpdate)
);
