import React, { useEffect, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { fetchWorkGroupUsers } from 'actions';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import moment from 'moment';
import { Field, Fields, getFormInitialValues, reduxForm } from 'redux-form';
import FileInputContainer from 'views/FileInput';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

function CreateGanttWork(props) {
  const dispatch = useDispatch();
  const { workGroupUsers, allWorkGroups } = useSelector((state) => state.workGroupStore);
  const {
    invalid,
    pristine,
    submitting,
    onCloseModal,
    onHandleSubmit,
    handleSubmit,
    formLoading,
    onClickCloseFormModal,
    workingStatuses,
    workGroupId,
    formData,
    validate,
    initialValues
  } = props;

  const newWorkingStatuses = workingStatuses?.map((item) => {
    return { ...item, label: item.Name, value: item.Id };
  });
  const newWorkGroupUsers = workGroupUsers?.map((item) => {
    return { ...item, label: item.UserName, value: item.Id };
  });

  const newAllWorkGroups = allWorkGroups.map((item) => {
    return { ...item, label: item.Name, value: item.Id };
  });

  useEffect(() => {
    const newWorkGroupId = workGroupId?.Id ?? workGroupId ?? 1;
    dispatch(fetchWorkGroupUsers(newWorkGroupId, 1, 100));
  }, []);

  return (
    <div>
      <div>
        <div>
          <div className="d-flex flex-row  w-100">
            <div className="form-group col-6">
              <div className="form-Label">
                <span className="font-weight-bold">Tên công việc:</span> <span className="text-danger"> * </span>
                <Field name="Subject" component={renderField} type="text" placeholder="Nhập tên công việc" />
              </div>
            </div>
            <div className="form-group col-6">
              <h6 className="form-Label">
                <span className="font-weight-bold">Người làm: </span>{' '}
              </h6>
              <Field
                // className='form-control'
                name="AssigneeId"
                component={SearchableSelectInput}
                options={newWorkGroupUsers}
              />
            </div>
          </div>
          <div className="d-flex flex-row w-100 mt-2">
            <div className="form-group col-6">
              <h6 className="form-Label">
                <span className="font-weight-bold">số giờ dự kiến: </span>
                <Field name="EstimatedTime" component={renderField} type="text" placeholder="Nhập số giờ dự kiến" />
              </h6>
            </div>
            <div className="form-group col-6">
              <h6 className="form-Label">
                <span className="font-weight-bold">Trạng thái:</span>{' '}
                <Field
                  name="WorkingStatusId"
                  component={SearchableSelectInput}
                  options={newWorkingStatuses}
                  placeholder="Chọn trạng thái công việc"
                />
              </h6>
            </div>
          </div>
          <div className="px-3 mt-2">
            <div className="form-group ">
              <h6 className="form-Label">
                <span className="font-weight-bold">Mô tả:</span>
              </h6>
              <Field name="Description" component={renderField} type="textarea" placeholder="Nhập mô tả" rows={5} />
            </div>
            <FormGroup>
              <Label for="WorkingType">
                <span className="font-weight-bold">Nhóm công việc:</span> <span className="text-danger"> * </span>
              </Label>
              <Field name="WorkGroupId" defaultValue={1} component={SearchableSelectInput} options={newAllWorkGroups} />
            </FormGroup>
            <div className="d-flex flex-row w-100 "></div>
            <Row form>
              <Col>
                <FormGroup>
                  <Label for="StartDate">
                    <span className="font-weight-bold">Ngày bắt đầu: </span> <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="StartDate"
                    component={renderField}
                    type="date"
                    placeholder="Nhập ngày bắt đầu"
                    onChange={props.onChangeStartDate}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label for="DueDate">
                    <span className="font-weight-bold">Hạn hoàn thành: </span> <span className="text-danger"> * </span>
                  </Label>
                  <Field
                    name="DueDate"
                    component={renderField}
                    type="date"
                    placeholder="Nhập hạn hoàn thành"
                    onChange={props.onChangeStartDate}
                  />
                </FormGroup>
              </Col>
            </Row>
            <div className="form-group mt-4">
              <h6 className="form-Label">
                <span className="font-weight-bold">Bình luận:</span>
              </h6>
              <Field
                style={{ height: '60px' }}
                placeholder="Nhập bình luận"
                name="Comment"
                component={renderField}
                type="input"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex flex-row-reverse bd-highlight px-3 mt-4 ">
        <Button
          className="float-right  mt-2"
          color="success"
          disabled={invalid || submitting || pristine || formLoading || !validate}
          onClick={handleSubmit((values) => onHandleSubmit(values))}
        >
          <i className="fa fa-save"></i>&nbsp; Lưu
        </Button>
        <Button
          type="button"
          onClick={() => {
            onClickCloseFormModal();
          }}
          className="float-right  mt-2"
          color="secondary"
        >
          <i className="fa fa-times" />
          Đóng{' '}
        </Button>
      </div>
    </div>
  );
}
function getInitialValues(state, props) {
  const now = moment().format('YYYY-MM-DD');
  const initialValues = {
    ...props.defaultValue,
    StartDate: props.defaultValue?.StartDate?.slice(0, 10) ?? now,
    DueDate: props.defaultValue?.DueDate?.slice(0, 10) ?? now,
    EstimatedTime: props.defaultValue?.EstimatedTime ?? 8,
    AssigneeId: props.initialValues?.AssigneeId ?? 2,
    WorkingStatusId: props.initialValues?.WorkingStatusId ?? 1,
    WorkGroupId: props.initialValues?.WorkGroupId ?? 1
    // CompleteDate: props.defaultValue?.CompleteDate?.slice(0, 10) ?? now,
    // ApprovalDate: props.defaultValue?.ApprovalDate?.slice(0, 10) ?? now
  };
  return initialValues;
}
function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'updateGanttWork');
  return {
    workingStatuses: normalizeToOptions(state.workingStatusStore.allWorkingStatuses),
    initialValues: getInitialValues(state, props),
    formData
  };
}

const validate = (err) => {
  let error = {};
  if (!err?.Subject) {
    error.Subject = 'Dữ liệu bắt buộc';
  }
  if (!err?.DueDate) {
    error.DueDate = 'Dữ liệu bắt buộc';
  }
  if (!err.WorkGroupId) {
    error.WorkGroupId = 'Dữ liệu bắt buộc';
  }
  if (!err.StartDate) {
    error.StartDate = 'Dữ liệu bắt buộc';
  }
  return error;
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'updateGanttWork',
    validate
  })(CreateGanttWork)
);

//chỉnh sữa
