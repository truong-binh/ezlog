import { actionGetAllDepartment, actionGetStatusRepair, getEmployeesByPosition } from 'actions';
import { actionCreateRepair, actionCreateRepairs } from 'actions/repair/repairManagement';
import { getAllSuppier } from 'actions/repair/supplier';
import { getValue } from 'commons/SelectUtils';
import { initDateStringForInput, retrieveFormValues } from 'commons/utils';
import {
  CheckBrokenDateAndRepairedDate,
  CheckRepairedDateAndRepairFinishDate,
  checkValueSelect,
  required
} from 'commons/ValidateType';
import { All_POSTITIONS_NO_DRIVER, CUSTOMER_TYPE } from 'const/common';
import moment from 'moment';
import React, { memo, useEffect, useState } from 'react';
import { connect, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { Field, FieldArray, reduxForm } from 'redux-form';
import { getAllMoocs } from 'services/mooc';
import { getAllSparePart } from 'services/repair/sparePartsManagement';
import { getAllVehicles } from 'services/vehicle';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import DetailPayment from './DetailPayment';

const formatDate = () => {
  var d = new Date(),
    month = '' + (d.getMonth() + 1),
    day = '' + d.getDate(),
    year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;
  const yearString = year;
  return 'HĐ' + (yearString + '').substring(2, 4) + month + day + '-' + Math.floor(Math.random() * 10000);
};

function FormPayment(props) {
  const dispatch = useDispatch();

  const { invalid, validate, handleSearch, closeOpenModal, formData } = props;

  const [options, setOptions] = useState([]);

  useEffect(() => {
    Promise.allSettled([
      getAllSparePart(),
      getAllMoocs(),
      dispatch(getAllSuppier(CUSTOMER_TYPE.SPAREPART_PROVIDER)),
      // dispatch(getEmployeesByPosition(JOB_POSITION.REPAIR)),
      dispatch(getEmployeesByPosition(All_POSTITIONS_NO_DRIVER.join(','))),
      dispatch(actionGetAllDepartment()),
      getAllVehicles(),
      dispatch(actionGetStatusRepair())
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

  const mapPayload = (payload) => {
    const result = {
      // ...payload,
      Details:
        payload?.Details.map((el) => {
          return {
            ...el,
            RepairPlaceId: getValue(el?.RepairPlaceId),
            RepairPlace: el?.RepairPlaceId?.label
          };
        }) ?? [],
      SparePartId: null,
      WarrantyPeriod: null,
      RepairingStatusId: getValue(payload?.RepairingStatusId),
      WorkingInfoId: payload?.WorkingInfoId,
      BillCode: payload?.BillCode,
      RepairingContent: payload?.RepairingContent,
      DamagedDate: payload?.DamagedDate,
      RepairFinishDate: payload?.RepairFinishDate,
      RepairDate: payload?.RepairDate,
      Note: payload?.Note,
      PaymentMethod: payload?.PaymentMethod,
      DepartmentId: getValue(payload?.DepartmentId),
      SettlementDate: payload?.SettlementDate,
      TractorTrailerId: getValue(payload?.TractorTrailerId),
      AdvancePaymentManagingId: getValue(payload?.AdvancePaymentManagingId),
      SemiTrailerId: getValue(payload?.SemiTrailerId),
      Pic: getValue(payload?.Pic).toString(),
      RepairPlaceId: getValue(payload?.RepairPlaceId),
      RepairPlace: payload?.RepairPlaceId?.label ?? payload?.RepairPlace ?? null
    };
    return result;
  };

  const handleSubmit = () => {
    const payload = mapPayload(formData);
    dispatch(actionCreateRepairs(payload)).then((res) => {
      handleSearch();
      closeOpenModal();
      toast.info(formData.Id ? 'Cập nhật thành công' : 'Tạo mới thành công');
    });
  };

  return (
    <div>
      <Row>
        <Col>
          <FormGroup>
            <Label for="BillCode">
              Mã hóa đơn <span className="text-danger"> * </span>
            </Label>
            <Field
              name="BillCode"
              type="text"
              component={renderField}
              validate={[required]}
              label="Nhập mã hóa đơn"
              // props={{ disabled: disableBillCode }}
              // onKeyDown={(e) => this.handelOnPress(e)}
            />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label for="DepartmentId">Phòng ban</Label>
            <Field
              type="select"
              name="DepartmentId"
              options={options?.[4]?.map((item) => {
                return {
                  value: item.Id,
                  label: item.DepartmentName
                };
              })}
              component={SearchableSelectInput}
              placeholder="Chọn phòng ban"
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="TractorTrailerId">Số xe {<span className="text-danger"> * </span>}</Label>
            <Field
              type="select"
              name="TractorTrailerId"
              options={options?.[5]?.map((item) => {
                return {
                  value: item.Id,
                  label: item.PrePlateNo + '-' + item.PlateNo
                };
              })}
              component={SearchableSelectInput}
              placeholder="Chọn số xe"
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            {/* <Label>Rơ mooc {requireStatus.mock === true ? <span className="text-danger"> * </span> : null}</Label> */}
            <Label>Rơ mooc </Label>
            <Field
              type="select"
              name="SemiTrailerId"
              component={SearchableSelectInput}
              options={options?.[1]?.map((item) => {
                return {
                  value: item.Id,
                  label: item.SemiTrailerNo
                };
              })}
              placeholder="Chọn rơ-mooc"
              // validate={requireStatus.mock === true && !disableMooc ? checkValueSelect : null}
            />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label for="Pic">
              Người phụ trách <span className="text-danger"> * </span>
            </Label>
            <Field
              type="select"
              name="Pic"
              options={options?.[3]?.map((item) => {
                return {
                  value: item.Id,
                  label: item.FirstName + ' ' + item.LastName
                };
              })}
              component={SearchableSelectInput}
              validate={checkValueSelect}
              placeholder="Chọn người phụ trách"
            ></Field>
          </FormGroup>
        </Col>
        <Col md={6}>
          <FormGroup>
            <Label for="AdvancePaymentManagingId">Mã hóa đơn tạm ứng</Label>
            <Field
              type="select"
              name="AdvancePaymentManagingId"
              options={[]}
              component={SearchableSelectInput}
              // validate={checkValueSelect}
              placeholder="Chọn mã hóa đơn tạm ứng"
            ></Field>
          </FormGroup>
        </Col>
      </Row>

      <Row>
        <Col>
          <FormGroup>
            <Label for="DamagedDate">Ngày hỏng</Label>
            <Field name="DamagedDate" type="date" component={renderField} />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="RepairDate">
              Ngày sửa <span className="text-danger">*</span>
            </Label>
            <Field
              name="RepairDate"
              type="date"
              component={renderField}
              validate={[CheckBrokenDateAndRepairedDate, required]}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="RepairFinishDate">
              Ngày hoàn thành hồ sơ <span className="text-danger">*</span>
            </Label>
            <Field
              name="RepairFinishDate"
              type="date"
              component={renderField}
              validate={[required, CheckRepairedDateAndRepairFinishDate]}
            />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>Hình thức thanh toán</Label>
            <Field component={renderField} name="PaymentMethod" type="text" label="Nhập hình thức thanh toán" />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="RepairingStatusId">Trạng thái</Label>
            <Field
              name="RepairingStatusId"
              type="text"
              options={options?.[6]?.map((e) => {
                return {
                  value: e.Id,
                  label: e.StatusName
                };
              })}
              component={SearchableSelectInput}
              placeholder="Chọn trạng thái"
              // hidden="hidden"
              // isDisable={disableStatus}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Ngày thanh toán</Label>
            <Field component={renderField} type="date" name="SettlementDate" label="Nhập ngày thanh toán" />
          </FormGroup>
        </Col>
      </Row>

      <FieldArray
        name="Details"
        component={DetailPayment}
        repairPlaces={options?.[2]?.map((item) => {
          return {
            value: item.Id,
            label: item.CustomerName
          };
        })}
      />
      <Row>
        <Col>
          <FormGroup className="submitSection">
            <Button onClick={handleSubmit} className="submitBtn float-right" color="success" disabled={invalid}>
              <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button onClick={closeOpenModal} className="submitBtn float-right ml-2" color="secondary">
              <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
          </FormGroup>
        </Col>
      </Row>
    </div>
  );
}

const mapStateToProps = (state, props) => {
  const formData = retrieveFormValues(state, 'FormPayment');
  const repairDateDefault = props?.defaultValue?.RepairDate;
  const createDateDefault = props?.defaultValue?.CreatedDate;
  const repairings = props?.defaultValue?.Repairings ?? [];
  const repairPlaces =
    props?.defaultValue?.RepairPlaces?.map((el) => {
      return {
        ...el,
        RepairingContent: `${el?.Description} (${props?.defaultValue?.Subject ?? ''})`,
        Note: props?.defaultValue?.Note
      };
    }) ?? [];

  return {
    initialValues: {
      ...props.defaultValue,
      BillCode: formatDate(),
      Pic: props?.defaultValue?.Assigner?.EmployeeInfoId ?? null,
      WorkingInfoId: props?.defaultValue?.Id,
      // RepairingContent: props?.defaultValue?.Note,
      // Note: props?.defaultValue?.Description,
      DamagedDate: initDateStringForInput(props?.defaultValue?.CreatedDate),
      RepairDate: initDateStringForInput(repairDateDefault ?? createDateDefault),
      RepairFinishDate: props?.defaultValue?.RepairFinishDate
        ? moment(props?.defaultValue?.RepairFinishDate).format('YYYY-MM-DD')
        : moment().format('YYYY-MM-DD'),
      SettlementDate: props?.defaultValue?.SettlementDate
        ? moment(props?.defaultValue?.SettlementDate).format('YYYY-MM-DD')
        : moment().format('YYYY-MM-DD'),
      Details:
        repairings?.length > 0
          ? [{ RepairingContent: `${props?.defaultValue?.Description ?? ''} (${props?.defaultValue?.Subject ?? ''})` }]
          : repairPlaces?.length > 0
          ? repairPlaces
          : [{ RepairingContent: `${props?.defaultValue?.Description ?? ''} (${props?.defaultValue?.Subject ?? ''})` }]
      // Details:repairings?.length>0?[]: [{ RepairingContent: props?.defaultValue?.Note, Note: props?.defaultValue?.Description }]
    },
    formData: formData
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'FormPayment'
  })(memo(FormPayment))
);
