// import libarary
import React, { Component } from 'react';
// import PropTypes from 'prop-types';
import { connect } from 'react-redux';
// import actions
import {
  createWorking,
  deleteWorking,
  deleteWorkingFile,
  fetchAllWorkGroups,
  getWorkingDetail,
  setCloseWorkingModal,
  setOpenWorkingModal,
  updateWorking
} from 'actions';
import axios from 'axios';
import { numberOf } from 'commons/MathUtils';
import { NOTIFICATION_WS_URLS, pushNotification } from 'commons/notificationConfigUtils';
import { getValue } from 'commons/SelectUtils';
import { isNull } from 'commons/utils';
import { WORKING_TYPE_IDS } from 'const/common';
// import components
import { WorkDetail } from 'Pages/WorkingManagement/components';
import { WORKING_DETAIL_NOTIFICATION_TOAST } from 'Pages/WorkingManagement/components/WorkDetail/WorkDetail';
import { ALL_FIELDS, NUMBER_FIELDS, SELECT_FIELDS } from 'Pages/WorkingManagement/constants';
import { toastError, toastInfo } from 'views/renderToast';

class WorkDetailContainer extends Component {
  //#region life cycle START
  componentDidMount() {
    const { workId } = this.props.match.params;
    this.props.getWorkingDetail(workId);
    this.props.fetchAllWorkGroups();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.match.params.workId !== this.props.match.params.workId) {
      this.props.getWorkingDetail(this.props.match.params.workId);
    }
  }
  //#region life cycle END

  //#region logic START

  toastSuccess = (msg) => {
    toastInfo(this, msg, WORKING_DETAIL_NOTIFICATION_TOAST);
  };
  toastError = (msg) => {
    toastError(this, msg, WORKING_DETAIL_NOTIFICATION_TOAST);
  };
  onClickDeleteFile = (fileId) => {
    this.props
      .deleteWorkingFile(fileId)
      .then((res) => {
        this.toastSuccess('Đã xóa file thành công');
      })
      .catch((err) => {
        this.toastError('Lỗi, không xóa được file');
      });
  };

  onClickOpenFormModal = (item = {}) => {
    this.props.setOpenWorkingModal(item);
  };

  onClickCloseFormModal = () => {
    this.props.setCloseWorkingModal();
  };

  createFormPayload = async (values) => {
    const payload = { ...values };
    await NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
    await SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
    const formData = new FormData();
    await ALL_FIELDS.forEach((field) => {
      if (payload[field]) {
        formData.append(field, payload[field]);
      }
    });
    if (payload.files) {
      const fileBlobs = await Promise.all(
        payload.files.map((file, index) =>
          axios.get(file.preview, { responseType: 'blob' }).then((response) => ({
            field: `files`,
            blob: response.data,
            fileName: file.name
          }))
        )
      );
      await fileBlobs.forEach((fileBlob) => {
        formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
      });
    }
    return formData;
  };

  pushNotificationForRequest = (payload) => {
    const { WorkingTypeId, WorkingStatusInfo, WorkingStatusId, Subject } = payload;
    const isRequestType = WorkingTypeId === WORKING_TYPE_IDS.REPAIR;
    if (isRequestType) {
      const isChangeStatusId = WorkingStatusInfo?.Id !== getValue(WorkingStatusId);
      if (WorkingStatusInfo?.Id && getValue(WorkingStatusId) && isChangeStatusId) {
        const content = Subject + ' - ' + WorkingStatusId?.label ?? '';
        const body = {
          title: 'Cập nhật trạng thái đề xuất',
          message: content,
          data: {},
          send_user_ids: [payload?.Assignee?.EmployeeInfoId]
        };
        pushNotification(body, NOTIFICATION_WS_URLS.SEND_TO_USER);
      }
    }
  };

  onHandleSubmit = async (values) => {
    const payload = await this.createFormPayload(values);
    const isCreate = isNull(values.Id);
    try {
      if (isCreate) {
        await this.props.createWorking(payload);
      } else {
        await this.props.updateWorking(payload);
        this.pushNotificationForRequest(values);
      }
      this.onClickCloseFormModal();
      const { workId } = this.props.match.params;
      this.props.getWorkingDetail(workId);

      this.toastSuccess(this.props.formAlertMessage);
    } catch (err) {
      this.toastError(this.props.formAlertMessage);
    }
  };

  onClickDelete = (item) => {
    this.props.deleteWorking(item.Id).then((res) => {
      this.toastSuccess(this.props.alertMessage);
      this.props.history.push('/management/works');
    });
  };

  //#region logic END

  //#region render START
  render() {
    const working = this.props.working;
    return (
      <WorkDetail
        {...this.props}
        working={working}
        onClickDeleteFile={this.onClickDeleteFile}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickCloseFormModal={this.onClickCloseFormModal}
        onHandleSubmit={this.onHandleSubmit}
        onClickDelete={this.onClickDelete}
      />
    );
  }
  //#region render END
}

WorkDetailContainer.propTypes = {};

function mapStateToProps(state) {
  return {
    ...state.workingStore,
    dataItems: state.settingInfoStore.dataItems
  };
}

export default connect(mapStateToProps, {
  getWorkingDetail,
  deleteWorkingFile,
  setOpenWorkingModal,
  setCloseWorkingModal,
  createWorking,
  updateWorking,
  deleteWorking,
  fetchAllWorkGroups
})(WorkDetailContainer);
