import React, { useEffect } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionSearchOrderManagementInputScriptTool, actionUpdateConsimentCode } from 'actions/ScriptTool';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { debounce, retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { PAGE_SIZE } from 'const/common';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

function OderManagement({
  formData,
  onSearchOrdermanagermantInput,
  toastSuccess,
  toastError,
  ORDER_MANAGEMENT_RETAIL
}) {
  const dispatch = useDispatch();
  const { OrderManagementInput } = useSelector((state) => state.scriptToolStore);

  const getData = (ConsignmentCode) => {
    const toDate = moment().format('YYYY-MM-DD');
    const fromDate = moment().add(-60, 'days').format('YYYY-MM-DD');
    const page = 1;
    const pageSize = PAGE_SIZE;
    const GoodTypeId = ''; //ORDER_MANAGEMENT_RETAIL === 'retail' ? 2 : 1;

    dispatch(
      actionSearchOrderManagementInputScriptTool({ toDate, fromDate, page, pageSize, GoodTypeId, ConsignmentCode })
    );
  };

  const onInputChangeConts = debounce((e) => {
    getData(e);
  }, 250);

  const handleSubmit = () => {
    const payload = {
      Id: getValue(formData.consimentCode),
      ConsignmentCode: formData.consimentCodeNew
    };
    dispatch(actionUpdateConsimentCode(payload))
      .then((res) => {
        getData();
        if (onSearchOrdermanagermantInput) {
          onSearchOrdermanagermantInput();
        }
        toastSuccess('Cập nhật thành công');
      })
      .catch((err) => {
        toastError('Cập nhật thất bại');
      });
  };

  useEffect(() => {
    getData();
  }, []);
  return (
    <Form id="form-create-driver">
      <Row className="mt-3">
        <Col>
          <FormGroup>
            <Label for="consimentCode">
              Mã cũ <span className="text-danger"> * </span>
            </Label>
            <Field
              type="select"
              name="consimentCode"
              options={normalizeToOptions(OrderManagementInput, 'ConsignmentCode')}
              component={SearchableSelectInput}
              validate={required}
              onInputChange={(e) => onInputChangeConts(e)}
              placeholder="Chọn mã"
            ></Field>
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label for="consimentCodeNew">
              Mã mới <span className="text-danger"> * </span>
            </Label>
            <Field
              validate={required}
              name="consimentCodeNew"
              type="text"
              component={renderField}
              label="Nhập mã mới"
            />
          </FormGroup>
        </Col>
      </Row>
      <FormGroup className="submitSection">
        <Button onClick={() => handleSubmit()} className="submitBtn float-right" color="success">
          <i className="fa fa-save"></i>&nbsp; Thực hiện
        </Button>
        {/* <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseForm()}>
          <i className="fa fa-times"></i>&nbsp; Đóng
        </Button> */}
      </FormGroup>
    </Form>
  );
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, 'OderManagement');
  return {
    formData
  };
}

export default connect(mapStateToProps)(
  reduxForm({
    form: 'OderManagement'
  })(OderManagement)
);
