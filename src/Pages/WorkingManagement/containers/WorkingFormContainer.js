// import library
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';
// import actions
import {
  actionGetVehiclesByID,
  actionSearchVehiclesAll,
  fetchAllWorkingApprovalStatuses,
  fetchAllWorkingPriorities,
  fetchAllWorkingStatuses,
  fetchAllWorkingTypes,
  fetchWorkGroupUsers,
  getEmployeesByPosition
} from 'actions';
import { actionCreateRepair } from 'actions/repair/repairManagement';
import { getObject, getValue, normalizeToOptions } from 'commons/SelectUtils';
//import custom utils
import { dispatchFunctionMap, isEmptyArray, isNull, retrieveFormValues } from 'commons/utils';
import { JOB_POSITION } from 'const/common';
import moment from 'moment';
import MyForm from 'Pages/Repair/RepairList/Form/edit';
// import custom components
import { WORKING_FORM_NAME, WorkingForm } from 'Pages/WorkingManagement/components';
import PropTypes from 'prop-types';
import { change } from 'redux-form';
import { toastError, toastInfo } from 'views/renderToast';

class WorkingFormContainer extends Component {
  //#region life cycle
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      modalStatus: 'create',
      isShowModal: false,
      carInfo: {},
      jobPosition: []
    };
  }
  componentDidMount() {
    Promise.allSettled([
      this.props.fetchAllWorkingTypes(),
      this.props.fetchAllWorkingStatuses(),
      this.props.fetchAllWorkingPriorities(),
      this.props.working.WorkGroupId
        ? this.props.fetchWorkGroupUsers(this.props.working.WorkGroupId, 1, 100)
        : Promise.resolve(),
      this.props.fetchAllWorkingApprovalStatuses()
    ]).then((responses) => {
      if (isNull(this.props.working.Id)) {
        const { options, authUser } = this.props;
        const fieldValues = {
          WorkingTypeId: options['workingTypes']?.[0] ?? null,
          WorkGroupId: options['workGroups']?.[0] ?? null,
          WorkingStatusId: options['workingStatuses']?.[0] ?? null,
          WorkingPriorityId: options['workingPriorities']?.[0] ?? null
        };
        Object.keys(fieldValues).forEach((field) => {
          const value = fieldValues[field];
          if (!isNull(value)) {
            this.props.change(WORKING_FORM_NAME, field, value);
          }
        });
        if (fieldValues['WorkGroupId']) {
          this.props.fetchWorkGroupUsers(getValue(fieldValues['WorkGroupId']), 1, 100).then((res) => {
            const approverId = options['approvers']?.find((approver) => approver.UserName === authUser)?.Id;
            this.props.change(WORKING_FORM_NAME, 'ApproverId', approverId);
          });
        }
      }
    });
  }
  //#endregion

  //#region  logic START
  onChangeStartDate = (event) => {
    const startDate = event.target.value;
    const {
      formData: { DueDate }
    } = this.props;
    this.updateEstimatedTime(startDate, DueDate);
  };
  onChangeDueDate = (event) => {
    // console.log('onChangeDueDate', event)
    const dueDate = event.target.value;
    const {
      formData: { StartDate }
    } = this.props;
    this.updateEstimatedTime(StartDate, dueDate);
  };

  onChangeWorkGroup = (workGroupOption) => {
    const workGroupId = getValue(workGroupOption);
    if (workGroupId) {
      this.props.fetchWorkGroupUsers(workGroupId, 1, 100).then((response) => {
        const {
          formData: { AssigneeId, ApproverId }
        } = this.props;

        const assignees = this.props.options.assignees;
        const approvers = this.props.options.approvers;

        const assigneeIsIncludedInOptions = assignees.some((option) => option.Id === getValue(AssigneeId));
        const approverIsIncludedInOptions = approvers.some((option) => option.Id === getValue(ApproverId));

        if (!assigneeIsIncludedInOptions) {
          // reset assignee field
          this.props.change(WORKING_FORM_NAME, 'AssigneeId', null);
        }

        if (!approverIsIncludedInOptions) {
          // reset assignee field
          this.props.change(WORKING_FORM_NAME, 'ApproverId', null);
        }
      });
    }
  };

  updateEstimatedTime = (startDate, dueDate) => {
    if (!isNull(startDate) && !isNull(dueDate)) {
      const startDateM = moment(startDate);
      const dueDateM = moment(dueDate);
      const duration = moment.duration(dueDateM.diff(startDateM)).asDays();

      const et = duration > 0 ? (duration + 1) * 8 : 8;
      this.props.change(WORKING_FORM_NAME, 'EstimatedTime', et);
    }
  };
  //#endregion

  isImage(url) {
    return /\.(jpg|jpeg|png|webp|avif|gif|svg)$/.test(url);
  }

  isOpen = async () => {
    const params = this.props.defaultValue.TractorTrailerId;
    const WorkingHistoryInfos = this.props.defaultValue.WorkingHistoryInfos;
    const ImageURL = [];

    WorkingHistoryInfos.forEach((item) => {
      if (!isEmptyArray(item.ListWorkingFileInfo)) {
        item.ListWorkingFileInfo.forEach((it) => {
          if (this.isImage(it?.FileUrl)) {
            ImageURL.push(it?.FileUrl);
          }
        });
      }
    });
    // const arr = await this.props.actionSearchVehiclesAll(params);
    const arr = await this.props.actionGetVehiclesByID(params);
    const job = await this.props.getEmployeesByPosition(JOB_POSITION.REPAIR);
    // console.log(arr.value.data.data, job);
    arr.value.data.data
      ? this.setState({
          carInfo: {
            ...arr.value.data.data,
            TractorTrailerId: arr.value.data.data.Id,
            TractorTrailer: arr.value.data.data,
            ImageURL: !isEmptyArray(ImageURL) ? JSON.stringify(ImageURL) : null
          },
          jobPosition: job.value.data.data.map((i) => {
            return { ...i, label: i.FirstName + ' ' + i.LastName };
          }),
          isShowModal: !this.state.isShowModal
        })
      : this.toastError('Không tìm thấy ' + params.PlateNo);
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg);
  };
  toastInfo = (msg = this.props.alertMessage) => {
    toastInfo(this, msg);
  };

  onHandleSubmit = (values) => {
    const payload = { ...values };
    payload.SparePartId = parseInt(payload.SparePartId);
    payload.WarrantyPeriod = parseInt(payload.WarrantyPeriod);
    payload.RepairingStatusId =
      payload.RepairingStatusId !== null && payload.RepairingStatusId !== undefined
        ? parseInt(payload.RepairingStatusId)
        : 19;
    payload.DepartmentId = parseInt(payload.DepartmentId);
    payload.SettlementDate = payload.SettlementDate ? payload.SettlementDate : null;
    const typeTractorTrailerId = typeof payload.TractorTrailerId;
    const typeAdvancePaymentManaging = typeof payload.AdvancePaymentManagingId;

    payload.TractorTrailerId = getValue(payload.TractorTrailerId);
    // ? typeTractorTrailerId !== 'object'
    //   ? this.state.modalUD?.TractorTrailerId
    //   : payload.TractorTrailerId.value
    // : null;
    payload.AdvancePaymentManagingId =
      typeAdvancePaymentManaging !== 'object'
        ? this.state.modalUD && this.state.modalUD.AdvancePaymentManagingId
          ? this.state.modalUD.AdvancePaymentManagingId
          : null
        : payload.AdvancePaymentManagingId && payload.AdvancePaymentManagingId.value
        ? payload.AdvancePaymentManagingId.value
        : null;
    payload.SemiTrailerId = getValue(payload.SemiTrailerId);
    payload.Pic = payload.Pic
      ? payload.Pic.value
        ? JSON.stringify(payload.Pic.value)
        : JSON.stringify(payload.Pic)
      : '';
    payload.RepairPlaceId = getValue(payload.RepairPlaceId);
    const RepairPlaceObject = getObject(values.RepairPlaceId, this.props.suppliers);
    payload.RepairPlace = RepairPlaceObject?.CustomerName ?? null;

    const newPayload = {
      AdvancePaymentManagingId: payload.AdvancePaymentManagingId,
      BillCode: payload.BillCode,
      DamagedDate: payload.DamagedDate,
      DepartmentId: payload.DepartmentId,
      Pic: payload.Pic.Id,
      RepairDate: payload.RepairDate,
      RepairFinishDate: payload.RepairFinishDate,
      RepairPlace: payload.RepairPlace,
      RepairPlaceId: payload.RepairPlaceId,
      RepairingStatusId: payload.RepairingStatusId,
      SemiTrailerId: payload.SemiTrailerId,
      SettlementDate: payload.SettlementDate,
      SparePartId: payload.SparePartId,
      TractorTrailerId: payload.TractorTrailerId,
      WarrantyPeriod: payload.WarrantyPeriod,
      RepairingContent: payload.RepairingContent,
      PaymentMethod: payload.PaymentMethod,
      Note: payload.Note,
      ImageURL: payload.ImageURL
    };

    if (this.state.modalStatus === 'create') {
      this.props
        .actionCreateRepair(newPayload)
        .then((res) => {
          this.setState({ isShowModal: false });
          this.toastInfo('Cập nhật thành công');
        })
        .catch((err) => {
          this.toastError('Cập nhật thất bại');
        });
    } else {
      //this.props.updateRepair(payload);
    }
  };
  render() {
    const { formLoading, defaultValue, departmentData, employees, statusRepair } = this.props;
    return (
      <>
        <WorkingForm
          {...this.props}
          {...this.props.options}
          defaultValue={defaultValue}
          formLoading={formLoading}
          onCloseModal={this.props.onCloseModal}
          onHandleSubmit={this.props.onHandleSubmit}
          onChangeStartDate={this.onChangeStartDate}
          onChangeDueDate={this.onChangeDueDate}
          onChangeWorkGroup={this.onChangeWorkGroup}
          onOpen={this.isOpen}
        />

        <Modal
          isOpen={this.state.isShowModal}
          toggle={() => this.handleOpenModal('create')}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader
            toggle={() => {
              this.setState({ isShowModal: false });
            }}
          >
            Tạo hóa đơn sửa chữa
          </ModalHeader>
          <ModalBody>
            <MyForm
              // addField={this.props?.defaultValue?.Subject?.split('xe')[1]
              //   ?.split('(')[0]
              //   ?.trim()}
              employees={this.state.jobPosition}
              departmentData={{
                allData: [this.state.carInfo.Department],
                isLoading: false
              }}
              statusRepair={{
                data: [
                  {
                    Id: 19,
                    StatusCategoryId: 6,
                    StatusName: 'Đang sửa chữa',
                    Abbr: 'Sửa',
                    Note: 'category. 1:xe, 2:lô hàng, 3:vận chuyển, 4: cược vỏ, 5:duyệt, 6:sửa chữa',
                    WorkingTypeAbbr: null,
                    sickLeave: 0,
                    absence: 0,
                    legalLeave: 0,
                    covidLeave: 0,
                    studyLeave: 0,
                    workingDay: 0,
                    workingHoliday: 0,
                    repairDay: 0
                  }
                ]
              }}
              modalStatus={this.state.modalStatus}
              handleCloseModal={() => this.setState({ isShowModal: !this.state.isShowModal })}
              onHandleSubmit={(payload) => this.onHandleSubmit(payload)}
              defaultValue={this.state.carInfo}
            />
          </ModalBody>
        </Modal>
      </>
    );
  }
}

WorkingFormContainer.propTypes = {
  onHandleSubmit: PropTypes.func,
  onCloseModal: PropTypes.func
};

function mapStateToProps(state, props) {
  const workGroupUsersAuthCustom = state.workGroupStore.workGroupUsers.map((item) => {
    if (item.UserName === state.authStore.authUser) {
      return {
        ...item,
        UserName: item.UserName + ' (Tôi)'
      };
    }
    return item;
  });
  const userOptions = normalizeToOptions(workGroupUsersAuthCustom, 'UserName');

  const formData = retrieveFormValues(state, WORKING_FORM_NAME);
  return {
    ...state.workingStore,
    authUser: state.authStore.authUser,
    formData,
    options: {
      workingTypes: normalizeToOptions(state.workingTypeStore.allWorkingTypes, 'Name'),
      workingStatuses: normalizeToOptions(state.workingStatusStore.allWorkingStatuses, 'Name'),
      workingPriorities: normalizeToOptions(state.workingPriorityStore.allWorkingPriorities, 'Name'),
      workGroups: normalizeToOptions(state.workGroupStore.allWorkGroups, 'Name'),
      assignees: userOptions,
      workingApprovalStatuses: normalizeToOptions(state.workingApprovalStatusStore.allWorkingApprovalStatuses, 'Name'),
      approvers: userOptions,
      workings: normalizeToOptions(state.workingStore.workings, (item) => `${item.Id}-${item.Subject}`).filter(
        (item) => item.Id !== props.defaultValue?.Id
      )
    }
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    change,

    fetchAllWorkingTypes,
    fetchAllWorkingStatuses,
    fetchAllWorkingPriorities,
    fetchWorkGroupUsers,
    fetchAllWorkingApprovalStatuses,
    actionSearchVehiclesAll,
    actionGetVehiclesByID,
    getEmployeesByPosition,
    actionCreateRepair
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(WorkingFormContainer);
