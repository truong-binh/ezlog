import {
  actionGetAllUsers,
  actionGetCars,
  createWorking,
  fetchAllWorkingApprovalStatuses,
  fetchAllWorkingStatuses,
  fetchWorkGroupUsers,
  getEmployeesByPosition,
  updateWorking
} from 'actions';
import { getAllSuppier } from 'actions/repair/supplier';
import { Button as BtnAtd, notification, Space } from 'antd';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { minValue, required } from 'commons/ValidateType';
import { All_POSTITIONS_NO_DRIVER, CUSTOMER_TYPE } from 'const/common';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { Field, FieldArray, reduxForm } from 'redux-form';
import FileInputContainer from 'views/FileInput';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import DetailRepairPlace from './DetailRepairPlace';
const min0 = minValue(0);
function FromRepairWorkList(props) {
  const dispatch = useDispatch();
  const { invalid, formData, handleSearch, closeOpenModal, submitting, pristine } = props;
  const [options, setOptions] = useState([]);
  const { CheckForm, Condition, ProposedPlan, ApprovalLeader } = useSelector((state) => state.workingStore);
  const mapPayload = (formData) => {
    const Subject = (formData?.TractorTrailerId?.label ?? '') + ' - ' + 'ĐXSC' + ' - ' + (formData?.Note ?? '');
    return {
      Id: formData.Id,
      TractorTrailerId: getValue(formData?.TractorTrailerId),
      RepairPlaceInput: JSON.stringify(
        formData?.RepairPlaceInput?.map((el) => {
          return { ...el, RepairPlaceId: getValue(el?.RepairPlaceId) };
        })
      ),
      // RepairPlaceIds: formData?.RepairPlaceIds?.map((el) => getValue(el)) ?? [],
      RepairPlace: formData?.RepairPlaceInput?.map((el) => el.label) ?? [],
      AssigneeId: getValue(formData?.AssigneeId),
      AssignerId: getValue(formData?.AssignerId),
      ApproverId: getValue(formData?.ApproverId),
      InvoiceStatusId: getValue(formData?.InvoiceStatusId),
      WorkingApprovalStatusId: getValue(formData?.WorkingApprovalStatusId),
      CheckFormId: getValue(formData?.CheckFormId),
      ConditionId: getValue(formData?.ConditionId),
      ProposedPlanId: getValue(formData?.ProposedPlanId),
      ApprovalLeaderId: getValue(formData?.ApprovalLeaderId),
      Description: formData?.Description,
      Note: formData?.Note,
      InvoiceDate: formData?.InvoiceDate,
      RepairDate: formData?.RepairDate,
      StartDate: moment().format('YYYY-MM-DD'),
      DueDate: moment().format('YYYY-MM-DD'),
      Subject,
      IsRepair: true,
      workGroupId: 5,
      BrokenPlace: formData?.BrokenPlace ?? '',
      OdometerIndex: formData?.OdometerIndex ?? 0
    };
  };

  const checkWarn = async () => {
    const payload = mapPayload(formData);
    const repairDate = payload?.RepairDate;
    const createdDate = props?.defaultValue?.CreatedDate;

    if (!repairDate || !createdDate) {
      handleSubmit(payload);
    }

    const repairDateFormatted = moment(repairDate).format('YYYY-MM-DD');
    const createdDateFormatted = moment(createdDate).format('YYYY-MM-DD');

    if (moment(repairDateFormatted).isBefore(moment(createdDateFormatted))) {
      notification.warning({
        message: 'Cảnh báo',
        description: 'Ngày sửa chữa được chọn đang trước ngày tạo đề xuất. Bạn muốn tiếp tục thực hiện thao tác?',
        key: 'warning-save-repair-working',
        btn: (
          <Space direction="vertical">
            <BtnAtd
              size="middle"
              type="primary"
              onClick={() => {
                handleSubmit(payload);
                notification.destroy('warning-save-repair-working');
              }}
            >
              Tiếp tục
            </BtnAtd>
            <BtnAtd
              size="middle"
              danger
              ghost
              onClick={() => {
                notification.destroy('warning-save-repair-working');
              }}
            >
              Huỷ
            </BtnAtd>
          </Space>
        ),
        duration: 0,
        closable: true
      });
      return;
    }
    handleSubmit(payload);
  };

  const handleSubmit = async (payload) => {
    // const payload = mapPayload(formData);
    const newFormData = new FormData();

    for (let key in payload) {
      if (payload[key]) newFormData.append(key, payload[key] ?? null);
    }
    //Chỉ lấy một ảnh
    (formData?.imageFiles ?? []).forEach((element) => {
      newFormData.append('files', element.file ?? null);
    });

    const promise = formData.Id ? dispatch(updateWorking(newFormData)) : dispatch(createWorking(newFormData));
    promise
      .then((res) => {
        handleSearch();
        toast.info(formData.Id ? 'Cập nhật thành công' : 'Tạo mới thành công');
        closeOpenModal();
      })
      .catch((err) => {
        toast.error(formData.Id ? 'Cập nhật thất bại' : 'Cập nhật thất bại');
      });
  };

  const hidenApproverId = getValue(formData.WorkingApprovalStatusId) === 6;

  useEffect(() => {
    Promise.allSettled([
      dispatch(actionGetCars()),
      dispatch(getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER)),
      dispatch(getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(','))),
      dispatch(fetchAllWorkingApprovalStatuses({ Type: 2 })),
      dispatch(fetchAllWorkingStatuses({ Type: 2 })),
      dispatch(fetchWorkGroupUsers(57)),
      dispatch(actionGetAllUsers())
    ]).then((responses) => {
      const result = responses.map((item) => {
        if (item.status === 'fulfilled') {
          return item?.value?.action?.payload?.data?.data ?? item?.value?.data?.data ?? [];
        } else {
          return [];
        }
      });
      setOptions(result);
    });
  }, []);

  return (
    <>
      <div
        style={{
          height: '95vh',
          overflow: 'auto',
          overflowX: 'hidden'
        }}
      >
        <Row form>
          <Col>
            <FormGroup>
              <Label for="CreatedBy">Người đề xuất</Label>
              <Field
                name="AssigneeId"
                component={SearchableSelectInput}
                options={normalizeToOptions(options?.[6], 'FullName')}
                placeholder="Chọn người đề xuất"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TractorTrailerId">
                Số xe <span className="text-danger"> * </span>
              </Label>
              <Field
                name="TractorTrailerId"
                component={SearchableSelectInput}
                validate={[required]}
                placeholder="Chọn số xe"
                options={options?.[0]?.map((item) => {
                  return {
                    ...item,
                    value: item.Id,
                    label: item.PrePlateNo + '-' + item.PlateNo
                  };
                })}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="OdometerIndex">Chỉ số đồng hồ (Số Km)</Label>
              <Field name="OdometerIndex" component={renderField} placeholder="Số Km" type="number" validate={[min0]} />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Note">Nội dung đề xuất</Label>
              <Field
                name="Note"
                component={renderField}
                type="textarea"
                placeholder="Nhập Nội dung đề xuất"
                // disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="AssigneeId">
                Người duyệt đề xuất <span className="text-danger"> * </span>
              </Label>
              <Field
                name="AssignerId"
                component={SearchableSelectInput}
                validate={[required]}
                options={options?.[5]?.map((item) => {
                  return {
                    ...item,
                    value: item.Id,
                    // label: item.FirstName + ' ' + item.LastName
                    label: item.FullName
                  };
                })}
                placeholder="Chọn người duyệt đề xuất"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="WorkingApprovalStatusId">
                Trạng thái duyệt <span className="text-danger"> * </span>
              </Label>
              <Field
                name="WorkingApprovalStatusId"
                component={SearchableSelectInput}
                validate={[required]}
                options={options?.[3]?.map((item) => {
                  return {
                    ...item,
                    value: item.Id,
                    label: item.Name
                  };
                })}
                placeholder="Chọn trạng thái duyệt"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="RepairDate">
                Thời gian sửa <span className="text-danger"> * </span>
              </Label>
              <Field
                name="RepairDate"
                validate={[required]}
                component={renderField}
                type="date"
                placeholder="Chọn thời gian sửa"
              />
            </FormGroup>
          </Col>
        </Row>
        {/* <Row form>
          <Col>
            <FormGroup>
              <Label for="RepairPlaceIds">
                Nơi sửa chữa <span className="text-danger"> * </span>
              </Label>
              <Field
                name="RepairPlaceIds"
                component={SearchableSelectInput}
                validate={[required]}
                placeholder="Chọn nơi sửa"
                isMulti
                closeMenuOnSelect={false}
                options={options?.[1]?.map((item) => {
                  return {
                    ...item,
                    value: item.Id,
                    label: item.CustomerName
                  };
                })}
              />
            </FormGroup>
          </Col>
          
        </Row> */}
        <FieldArray
          name="RepairPlaceInput"
          component={DetailRepairPlace}
          repairPlaces={options?.[1]?.map((item) => {
            return {
              value: item.Id,
              label: item.CustomerName
            };
          })}
        />
        <Row form>
          <Col>
            <FormGroup>
              <Label for="InvoiceDate">
                Hình thức kiểm tra <span className="text-danger"> * </span>
              </Label>
              <Field
                name="CheckFormId"
                validate={required}
                component={SearchableSelectInput}
                options={CheckForm}
                placeholder="Chọn hình thức kiểm tra"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="InvoiceDate">
                Đánh giá tình trạng hoạt động <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ConditionId"
                validate={required}
                component={SearchableSelectInput}
                options={Condition}
                placeholder="Chọn đánh giá tình trạng"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="InvoiceDate">
                Phương án đề xuất xử lý <span className="text-danger"> * </span>
              </Label>
              <Field
                name="ProposedPlanId"
                validate={required}
                component={SearchableSelectInput}
                options={ProposedPlan}
                placeholder="Chọn phuơng án"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Description"> Nội dung duyệt đề xuất</Label>
              <Field
                name="Description"
                component={renderField}
                type="textarea"
                placeholder="Nhập Nội dung đề xuất"
                // disabled={isAllowEditCommonInfo}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="InvoiceDate">Phê duyệt của ban lãnh đạo</Label>
              <Field
                name="ApprovalLeaderId"
                component={SearchableSelectInput}
                options={ApprovalLeader}
                placeholder="Chọn phê duyệt"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          {hidenApproverId && (
            <Col>
              <FormGroup>
                <Label for="ApproverId">Thu mua</Label>
                <Field
                  name="ApproverId"
                  component={SearchableSelectInput}
                  placeholder="Chọn nhân viên thu mua"
                  options={options?.[5]?.map((item) => {
                    return {
                      ...item,
                      value: item.Id,
                      // label: item.FirstName + ' ' + item.LastName
                      label: item.FullName
                    };
                  })}
                />
              </FormGroup>
            </Col>
          )}
          <Col>
            <FormGroup>
              <Label for="InvoiceStatusId">Trạng thái hóa đơn</Label>
              <Field
                name="InvoiceStatusId"
                // validate={[required]}
                component={SearchableSelectInput}
                options={options?.[4]?.map((item) => {
                  return {
                    ...item,
                    value: item.Id,
                    label: item.Name
                  };
                })}
                placeholder="Chọn trạng thái hóa đơn"
              />
            </FormGroup>
          </Col>

          <Col>
            <FormGroup>
              <Label for="InvoiceDate">
                Thời gian duyệt hóa đơn <span className="text-danger"> * </span>
              </Label>
              <Field
                name="InvoiceDate"
                validate={[required]}
                component={renderField}
                type="date"
                placeholder="Chọn thời gian duyệt"
              />
            </FormGroup>
          </Col>
        </Row>
        <Row form>
          <Col>
            <FormGroup>
              <Label>File đính kèm</Label>
              <Field
                component={FileInputContainer}
                name="imageFiles"
                imageFiles={formData?.imageFiles}
                multiple={false}
                // onChangeFile={this.onChangeFile}
                // disabled={disableDropZone}
                accept="image/*"
              />
            </FormGroup>
          </Col>
        </Row>
      </div>
      <Row>
        <Col>
          <FormGroup className="submitSection mt-3">
            <Button
              onClick={checkWarn}
              className="submitBtn float-right"
              color="success"
              disabled={invalid || pristine || submitting}
            >
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button onClick={closeOpenModal} className="submitBtn float-right ml-2" color="secondary">
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Col>
      </Row>
    </>
  );
}

const mapStateToProps = (state, props) => {
  const formData = retrieveFormValues(state, 'FromRepairWorkList');

  const TractorTrailerId = props?.defaultValue?.Id
    ? {
        value: props?.defaultValue?.TractorTrailerId,
        label:
          props?.defaultValue?.TractorTrailerInfo?.PrePlateNo + '-' + props?.defaultValue?.TractorTrailerInfo?.PlateNo
      }
    : null;
  const repairPlaces =
    props.defaultValue?.RepairPlaces?.map((el) => {
      return {
        ...el,
        label: el?.RepairPlace,
        value: el?.RepairPlaceId
      };
    }) ?? [];
  const checkFormId = props?.defaultValue?.CheckFormId ?? 0;
  const conditionId = props?.defaultValue?.ConditionId ?? 0;
  const croposedPlanId = props?.defaultValue?.ProposedPlanId ?? 0;

  return {
    initialValues: {
      ...props.defaultValue,
      TractorTrailerId,
      InvoiceDate: props?.defaultValue?.InvoiceDate
        ? moment(props?.defaultValue?.InvoiceDate).format('YYYY-MM-DD')
        : moment().format('YYYY-MM-DD'),
      RepairDate: props?.defaultValue?.RepairDate
        ? moment(props?.defaultValue?.RepairDate).format('YYYY-MM-DD')
        : moment(props?.defaultValue?.CreatedDate).format('YYYY-MM-DD'),
      // RepairPlaceIds: normalizeToOptions(props.defaultValue?.RepairPlaces ?? [], 'RepairPlace'),
      RepairPlaceInput: isNullOrEmpty(repairPlaces) ? [{}] : repairPlaces,
      CheckFormId: checkFormId > 0 ? checkFormId : null,
      ConditionId: conditionId > 0 ? conditionId : null,
      ProposedPlanId: croposedPlanId > 0 ? croposedPlanId : null
    },
    formData: formData
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'FromRepairWorkList'
  })(FromRepairWorkList)
);
