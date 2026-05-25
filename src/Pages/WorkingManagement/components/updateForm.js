import React from 'react';
import { connect } from 'react-redux';
import { Button } from 'reactstrap';
import { getDateDistanceInHumanReadable, retrieveFormValues } from 'commons/utils';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/FormComponent/renderField';
import FileInputNormal from 'views/renderUpload';

function UpdateGanttWork(props) {
  const { invalid, pristine, submitting, onHandleSubmit, handleSubmit, formLoading, onClickCloseFormModal } = props;
  //   console.log("🚀 ~ file: updateForm.js ~ line 27 ~ UpdateGanttWork ~ formLoading", formLoading)

  // console.log(formData,invalid,pristine);

  // const FileInput = (props) => {
  //   return (
  //     <div className="file-upload">
  //       <input type="file" multiple
  //       {...props}
  //        onChange={(e) => onHandleChange(e)}
  //        ></input>
  //     </div>
  //   );
  // };

  return (
    <div>
      <div>
        <div>
          <div className="d-flex flex-row  w-100">
            <div className="form-group col-6">
              <div className="form-Label">
                <span className="font-weight-bold">Người làm:</span>
                <span className="ml-2">{props?.initialValues?.Assignee?.UserName}</span>
              </div>
            </div>
            <div className="form-group col-6">
              <h6 className="form-Label">
                <span className="font-weight-bold">Hạn hoàn thành: </span>{' '}
                <span className="ml-2">{moment(props?.initialValues?.DueDate).format(' DD-MM-YYYY')}</span>
              </h6>
            </div>
          </div>
          <div className="d-flex flex-row w-100 mt-2">
            <div className="form-group col-6">
              <h6 className="form-Label">
                <span className="font-weight-bold">số giờ dự kiến: </span>
                <span className="ml-2">{props?.initialValues?.EstimatedTime} Giờ </span>
              </h6>
            </div>
            <div className="form-group col-6">
              <h6 className="form-Label">
                <span className="font-weight-bold">Trạng thái:</span>{' '}
                <span className="ml-2">{props?.initialValues?.status} </span>
              </h6>
            </div>
          </div>
          <div className="px-3 mt-2">
            <div className="d-flex flex-row w-100 ">
              <div className="form-group ">
                <h6 className="form-Label">
                  <span className="font-weight-bold">Mô tả:</span>
                  {props?.initialValues?.Description ? (
                    <span className="ml-2">{props?.initialValues.Description} </span>
                  ) : (
                    <span className="ml-2">...</span>
                  )}{' '}
                </h6>
              </div>
            </div>
            <div className="form-group mt-2">
              <h6 className="form-Label">
                <span className="font-weight-bold">Lịch sử:</span>
              </h6>
              <div style={{ height: '200px' }} className="form-control overflow-auto">
                {props?.initialValues?.WorkingHistoryInfos?.map((item, index) => {
                  return (
                    <div key={index}>
                      <h6>
                        Cập nhật bởi{' '}
                        <span className="text-primary">
                          {item.CreatedBy} {getDateDistanceInHumanReadable(item?.CreatedDate)}{' '}
                        </span>{' '}
                        trước
                      </h6>
                      <div>
                        {item?.WorkingHistoryDetailInfos.map((wk, index) => {
                          return (
                            <p className="ml-2" key={index}>
                              {wk.Content}
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="form-group mt-4">
              <h6 className="form-Label">
                <span className="font-weight-bold">Bình luận: </span>
              </h6>
              <Field
                style={{ height: '60px' }}
                placeholder="Nhập bình luận"
                name="Comment"
                component={renderField}
                type="input"
              />
            </div>
            <div className="form-group mt-4">
              <h6 className="form-Label">
                <span className="font-weight-bold">File:</span>
              </h6>
              {/* <Field name="files" component={FileInputContainer} /> */}
              <Field name="files" component={FileInputNormal} type="file" />
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex flex-row-reverse bd-highlight px-3 mt-4 ">
        <Button
          className="float-right  mt-2"
          color="success"
          disabled={invalid || submitting || pristine || formLoading}
          onClick={handleSubmit((values) => {
            return onHandleSubmit(values);
          })}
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
function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'updateGanttWork');
  return {
    formData
  };
}

export default connect(mapStateToProps)(
  reduxForm({
    form: 'updateGanttWork'
  })(UpdateGanttWork)
);
//chỉnh sữa
