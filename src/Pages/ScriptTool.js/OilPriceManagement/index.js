import { actionCreateOilPricesManagement, actionGetAllOilCategory, actionUpdateOilPricesTruckingPlan } from 'actions';
import { actionUpdateOilPricesTruckingPlanScriptTool } from 'actions/ScriptTool';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, normalizeInputToReadableString, normalizeInputToReadableStringRound } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import React, { useEffect } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SelectInput from 'views/FormComponent/SelectInput';

const max20 = maxLength(20);
const max250 = maxLength(250);
const STATUS_TYPE = [
  {
    value: '1',
    label: 'Áp dụng'
  },
  {
    value: '2',
    label: 'Hết hạn'
  }
];

function OilPriceManagmentScriptTool({ formData, onSearchOrdermanagermantInput, toastSuccess, toastError }) {
  const dispatch = useDispatch();
  const { data } = useSelector((state) => state.oilCategoryStore.oilCatefgory);

  const handleSubmit = (values) => {
    const payload = {
      OilCategoryId: parseInt(formData.OilCategoryId),
      OilPrice: convertToNumber(formData.OilPrice) ?? 0,
      StartDate: formData.StartDate,
      EndDate: formData.EndDate
    };
    dispatch(actionUpdateOilPricesTruckingPlanScriptTool(payload))
      .then((res) => {
        toastSuccess('Cập nhật thành công');
      })
      .catch((err) => {
        toastError('Cập nhật thất bại');
      });
  };

  useEffect(() => {
    dispatch(actionGetAllOilCategory());
  }, []);
  return (
    <Form>
      <FormGroup className="mt-3">
        <Row>
          <Col>
            <FormGroup>
              <Label for="oilCategory">
                Loại dầu <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="OilCategoryId"
                options={data.map((item) => {
                  return { ...item, value: item.Id, label: item.OilCategoryName };
                })}
                component={SelectInput}
                placeholder="Chọn loại dầu"
                validate={[checkValueSelect]}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="price">
                Đơn giá (VNĐ/Lít) <span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="OilPrice"
                type="text"
                component={renderField}
                label="Nhập đơn giá"
                validate={[required, max20]}
				        normalize={normalizeInputToReadableString}
                //normalize={(value) => {
                //  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                //  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                //  const formatedNumber = formatNumberToReadableString(number);
                //  return formatedNumber;
                //}}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="StartDate">
                Ngày áp dụng<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="StartDate"
                type="datetime-local"
                component={renderField}
                label="Nhập ngày áp dụng"
                validate={[required]}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="EndDate">
                Ngày kết thúc<span style={{ color: 'red' }}> *</span>
              </Label>
              <Field
                name="EndDate"
                type="datetime-local"
                component={renderField}
                label="Nhập ngày kết thúc"
                validate={[required]}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="note">
                Chức năng được sử dụng để cập nhật giá dầu cho các chuyến xe trong khoảng thời gian áp dụng
              </Label>
            </FormGroup>
          </Col>
        </Row>
        <Button onClick={handleSubmit} className="submitBtn float-right" color="success">
          <i className="fa fa-save"></i>&nbsp; Thực hiện
        </Button>
      </FormGroup>
    </Form>
  );
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'OilPriceManagmentScriptTool');
  return {
    formData,
    initialValues: { OilCategoryId: 1, StatusId: 1 }
  };
}

export default connect(mapStateToProps)(
  reduxForm({
    form: 'OilPriceManagmentScriptTool'
  })(OilPriceManagmentScriptTool)
);
