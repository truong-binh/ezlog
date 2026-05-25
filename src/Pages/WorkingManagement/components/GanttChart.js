import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Modal, ModalBody, ModalHeader, Row } from 'reactstrap';
import {
  fetchAllWorkingStatuses,
  fetchWorkGroupUsers,
  fetchWorkings,
  getWorkingDetail,
  setOpenWorkingModal
} from 'actions';
import Axios from 'axios';
import { numberOf } from 'commons/MathUtils';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { dispatchFunctionMap, isNull, retrieveFormValues } from 'commons/utils';
import { gantt } from 'dhtmlx-gantt';
import moment from 'moment';
import { ALL_FIELDS, NUMBER_FIELDS, SELECT_FIELDS } from 'Pages/WorkingManagement/constants';
import PropTypes from 'prop-types';
import { change } from 'redux-form';
import { toastError, toastInfo } from 'views/renderToast';

import { updateWorking } from './../../../actions/WorkingAction';
import CreateGanttWork from './createForm';
import UpdateGanttWork from './updateForm';
import { WORKING_LIST_NOTIFICATION_TOAST } from './WorkingList';

import 'dhtmlx-gantt/codebase/dhtmlxgantt.css';
import 'dhtmlx-gantt/codebase/skins/dhtmlxgantt_material.css';
// import FileInput from '../../../commons/FileInput/FileInput';
// import 'dhtmlx-gantt/codebase/skins/dhtmlxgantt_broadway.css';

gantt.plugins({
  tooltip: true
});

//Đánh dấu các ngày hoặc phạm vi ngày nhất định.
gantt.plugins({
  marker: true
});
// const NUMBER_FIELDS = ['']

class GanttChart extends Component {
  constructor(props) {
    super(props);
    this.ganttContainer = React.createRef();
    this.state = {
      disPlay: 'none',
      task: {},
      user: [],
      isOpenFormModal: false,
      isOpenFormUpdate: false
    };
  }
  componentDidMount() {
    const { tasks } = this.props;
    // set up
    this.workGroupId();
    this.setUpBasic();
    this.setUpToolTip();
    this.setupMarker();
    this.onTaskClick();
    this.onAfterTaskUpdate();
    // gantt.attachEvent('onTaskDblClick', this.props.onDbClickGanttTask);
    // this.props.fetchAllWorkingStatuses().then((res) => { });
    gantt.init('ganttHere');
    gantt.parse(tasks);
  }

  workGroupId = () => {
    this.props.fetchWorkGroupUsers(1, 1, 100).then((res) => {
      const data = res?.value?.data?.data ?? [];
      this.props.fetchAllWorkingStatuses().then((res) => {
        const item = res?.value?.data?.data ?? [];
        this.setUpBasic(data, item);
      });
      this.setState({ user: data });
    });
  };

  onTaskClick = () => {
    const that = this;
    gantt.attachEvent('onTaskClick', function (id, e) {
      var button = e.target.closest('[data-action]');
      if (button) {
        var action = button.getAttribute('data-action');
        switch (action) {
          case 'edit':
            var task = gantt.getTask(id) ?? '';
            that.setState({ task: task, isOpenFormUpdate: false }, () => that.onClickCloseFormModal());
            break;
          case 'add':
            that.setState({ isOpenFormUpdate: true }, () => that.onClickCloseFormModal());
            break;
          case 'delete':
            gantt.confirm({
              title: gantt.locale.labels.confirm_deleting_title,
              text: gantt.locale.labels.confirm_deleting,
              callback: function (res) {
                if (res) gantt.deleteTask(id);
              }
            });
            break;
        }
        return false;
      }
      return true;
    });
  };

  onAfterTaskUpdate = () => {
    const that = this;
    gantt.attachEvent('onAfterTaskUpdate', function (id, item) {
      let EstimatedTime = item.EstimatedTime;
      if (item.EstimatedTime !== item.et || item.EstimatedTime !== item?.et) {
        const x = Number(item?.et);
        if (item.EstimatedTime !== item.et) {
          EstimatedTime = item.et;
        } else {
          EstimatedTime = x;
        }
      }

      let staffId = '';
      if (item?.staffId?.length > 2) {
        staffId = item.AssigneeId;
      } else {
        if (item.staffId === '') {
          staffId = item.AssigneeId;
        } else {
          staffId = item.staffId;
        }
      }

      let statusId = '';
      if (item?.statusId?.length > 2) {
        statusId = item.WorkingStatusId;
      } else {
        if (item.statusId === '') {
          statusId = item.WorkingStatusId;
        } else {
          statusId = item.statusId;
        }
      }

      const newItem = {
        ...item,
        DueDate: moment(item.end_date).format('YYYY-MM-DD'),
        StartDate: moment(item.start_date).format('YYYY-MM-DD'),
        AssigneeId: staffId,
        WorkingStatusId: statusId,
        EstimatedTime: EstimatedTime,
        Comment: item.comment,
        Assignee: { ...item.Assignee, Email: item.assignee }
      };

      // const payload = {};
      // ALL_FIELDS.forEach((field) => (payload[field] = newItem[field]));

      that.onHandleSubmit(newItem);
      return true;
    });
  };

  onHandleSubmit = async (values) => {
    const payload = await this.convertData(values);
    // for (var pair of payload.entries()) {
    //   // console.log('form',pair[0]+ ', '+ pair[1]);
    // }
    const isCreate = isNull(values.Id);

    const workGroupId = this.props?.searchFormData?.workGroupId?.Id ?? this.props?.searchFormData?.workGroupId;
    const searchDate = this.props.location.search;
    const toDate = searchDate.indexOf('toDate');
    const fromDate = searchDate.indexOf('fromDate');

    const payloadDate = {
      fromDate: searchDate.slice(fromDate + 9, fromDate + 19),
      toDate: searchDate.slice(toDate + 7, toDate + 17),
      workGroupId: workGroupId,
      workingStatusId: undefined
    };

    try {
      if (isCreate) {
        await this.props.createWorking(payload).then((res) => this.props.fetchWorkings(payloadDate));
      } else {
        await this.props.updateWorking(payload).then((res) => this.props.fetchWorkings(payloadDate));
      }
      this.toastSuccess(this.props.formAlertMessage);
      this.setState({ isOpenFormModal: false });
    } catch (err) {
      this.toastError(this.props.formAlertMessage);
    }
  };
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, WORKING_LIST_NOTIFICATION_TOAST);
  };
  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, WORKING_LIST_NOTIFICATION_TOAST);
  };

  convertData = async (values) => {
    const payload = { ...values };
    await NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
    await SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
    const formData = new FormData();
    // await ALL_FIELDS.forEach((field) => {
    //   if (payload[field]) {
    //     formData.append(field, payload[field]);
    //   }
    // });
    Object.keys(payload).forEach((field) => {
      if (payload[field]) {
        formData.append(field, payload[field]);
      }
    });

    if (payload.files) {
      const files = this.pushFileToArray(payload.files);
      const fileBlobs = await Promise.all(
        files?.map((file, index) =>
          Axios.get(file.preview, { responseType: 'blob' }).then((response) => ({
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

  setUpBasic(data, item) {
    const statusar = item?.map((el) => {
      return { ...el, key: el.Id, label: el.Name };
    });
    const groupUser = data?.map((item) => {
      return { key: item.Id, label: item.UserName, node: item.Id };
    });

    let edittors = {
      start_date: { type: 'date', map_to: 'start_date' },
      et: { type: 'text', map_to: 'et', min: 0, max: 100 },
      comment: { type: 'text', map_to: 'comment' },
      due_date: { type: 'date', map_to: 'end_date' },
      staff: {
        type: 'select',
        map_to: 'staffId',
        options: gantt.serverList('staff', groupUser)
      },
      status: { type: 'select', map_to: 'statusId', options: gantt.serverList('status', statusar) },
      edit: { type: 'text', map_to: 'edit' }
    };

    gantt.config.columns = [
      { name: 'text', label: 'Tên công việc', tree: true, width: 350, resize: true },
      // { name: 'et', label: 'Thời gian (Giờ)', align: 'center', editor: edittors.et },
      { name: 'update', label: 'Cập nhật', width: 150, tree: true, resize: true },
      { name: 'staff', label: 'Thực hiện', align: 'center', editor: edittors.staff },
      { name: 'due_date', label: 'Hạn hoàn thành', align: 'center', editor: edittors.due_date },
      { name: 'status', label: 'Trạng thái', align: 'center', editor: edittors.status },
      {
        name: 'buttons',
        label: 'Chức năng',
        width: 100,
        align: 'center',
        template: function (task) {
          return (
            '<button class="button-action mr-1 btn btn-warning" data-action="edit"><i class="fa fa-edit mt-2" aria-hidden="true"></i></button>' +
            '<button class="button-action mr-1 btn btn-success" data-action="add"><i class="fa fa-plus" data-action="add"></i></button>'
          );
        }
      }
    ];
    // gantt.showLightbox = function(id) {
    //   // this.props.getWorkingDetail(id).then(res=>{console.log(res)})
    // };
    gantt.config.open_tree_initially = true; // mở tất cả các chi nhánh ban đầu
    gantt.config.show_unscheduled = true;
    gantt.config.scales = [
      { unit: 'month', step: 1, format: '%m-%Y' },
      { unit: 'day', step: 1, format: '%j' }
    ];
    gantt.config.grid_width = 1000;
  }

  // hiện chú giải
  setUpToolTip() {
    gantt.templates.tooltip_text = function (start, end, task) {
      return false;
      // return (
      //   `<b>Công việc #${task.id}:</b> ${task.text}<br/><br/>` +
      //   `<b>Nhóm công việc: </b> ${task.WorkGroupInfo?.Name}<br/>` +
      //   `<b>Trạng thái: </b> ${task.WorkingStatusInfo?.Name}<br/>` +
      //   `<b>Ngày bắt đầu: </b> ${task.StartDate?.slice(0, 10) ?? ''}<br/>` +
      //   `<b>Ngày kết thúc: </b> ${task.DueDate?.slice(0, 10) ?? ''}<br/>` +
      //   `<b>Số giờ làm dự kiến: </b> ${task.EstimatedTime ?? ''}<br/>` +
      //   `<b>Người làm: </b> ${task.Assignee?.UserName ?? ''}<br/>` +
      //   `<b>Người phê duyệt: </b> ${task.Approver?.UserName ?? ''}<br/>` +
      //   `<b>Độ ưu tiên: </b> ${task.WorkingPriorityInfo?.Name}`
      // );
    };
    gantt.config.tooltip_timeout = 1000;
  }

  setupMarker() {
    // const dateToStr = gantt.date.date_to_str(gantt.config.task_date);
    this.markerId = gantt.addMarker({
      start_date: new Date(), //a Date object that sets the marker's date
      css: 'today', //a CSS class applied to the marker
      text: 'Hiện tại', //the marker title
      title: moment().format('D [tháng] M, YYYY H [giờ] m [phút]') // the marker's tooltip
    });
    gantt.config.show_markers = true;
  }

  onClickAdd = (id, item) => {};

  pushFileToArray = (files) => {
    let imageFiles = [];
    if (files) {
      for (var i = 0; i < files.length; i++) {
        const image = files[i];
        imageFiles.push({
          file: image,
          name: image.name,
          preview: URL.createObjectURL(image),
          size: image?.size,
          type: image?.type
          // value : value
        });
      }
    }
    return imageFiles;
  };

  onClickDelete = (item) => {
    this.props.deleteWorking(item.Id).then((res) => {
      this.toastSuccess(this.props.alertMessage);
      this.props.history.push('/management/works');
    });
  };

  componentDidUpdate(prevProps) {
    this.workGroupIdUpdate(prevProps);
    this.setupMarker();
    gantt.clearAll();
    gantt.parse(this.props.tasks);
    gantt.render();
  }

  onClickCloseFormModal = () => {
    this.setState({ isOpenFormModal: !this.state.isOpenFormModal });
  };

  workGroupIdUpdate = (prevProps) => {
    const { workGroupId } = this.props.searchFormData;
    if (prevProps.searchFormData.workGroupId?.Id !== this.props.searchFormData.workGroupId?.Id) {
      this.props.fetchWorkGroupUsers(workGroupId?.Id, 1, 100).then((res) => {
        const data = res?.value?.data?.data ?? [];
        this.setUpBasic(data);
      });
    }
  };
  toggle = () => {
    this.setState({
      isOpenFormModal: !this.state.isOpenFormModal
    });
  };

  render() {
    return (
      <div>
        <div id="ganttHere" style={{ width: '100%', height: 'calc(100vh - var(--height-footer) - var(--height-footer) - 200px)' }}></div>
        <Row className="align-items-center">
          <Col sm={12}>
            <Row>
              <Col sm={12} md={12} lg={12} xl={4}>
                <Modal
                  isOpen={this.state.isOpenFormModal}
                  toggle={() => this.onClickCloseFormModal()}
                  className={'modal-primary modal-lg ' + this.props.className}
                >
                  <ModalHeader toggle={this.toggle} className="modal-title">
                    {' '}
                    {this.state.isOpenFormUpdate ? <div>Tạo mới</div> : <div>{this.state.task.Subject}</div>}
                  </ModalHeader>
                  <ModalBody>
                    {this.state.isOpenFormUpdate ? (
                      <CreateGanttWork
                        onClickCloseFormModal={this.onClickCloseFormModal}
                        initialValues={this.state.task}
                        onHandleSubmit={this.onHandleSubmit}
                        workGroupId={this.props.searchFormData.workGroupId}
                      />
                    ) : (
                      <UpdateGanttWork
                        onHandleChange={this.OnHandleChange}
                        onClickCloseFormModal={this.onClickCloseFormModal}
                        initialValues={this.state.task}
                        onHandleSubmit={this.onHandleSubmit}
                      />
                    )}
                  </ModalBody>
                </Modal>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
    );
  }
}

GanttChart.propTypes = {
  tasks: PropTypes.object,
  onTaskAdd: PropTypes.func,
  onSubmit: PropTypes.func
};

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'updateGanttWork');
  return {
    workingStatuses: normalizeToOptions(state.workingStatusStore.allWorkingStatuses),
    formData
  };
}

const mapDispatchToProps = (dispatch) => {
  const functionsMap = {
    fetchAllWorkingStatuses,
    updateWorking,
    fetchWorkings,
    fetchWorkGroupUsers,
    setOpenWorkingModal,
    getWorkingDetail,
    change
  };
  return dispatchFunctionMap(functionsMap)(dispatch);
};

export default connect(mapStateToProps, mapDispatchToProps)(GanttChart);
