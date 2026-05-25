import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Col, Form, FormGroup, Label } from 'reactstrap';
import { actionGetTransportationPlanListByConsignmentIDPerPage } from 'actions';
import { normalizeToOptions } from 'commons/SelectUtils';
import { retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

function FormSplitFeeByContainer({
  Id,
  handleSubmitUpdateSplitFeeByContainer,
  invalid,
  submitting,
  pristine,
  showLoader
}) {
  const data = useSelector((state) => state.transportationPlanStore?.contsDetail?.data);
  const formData = useSelector((state) => retrieveFormValues(state, 'FormSplitFeeByContainer'));
  // console.log(data, formData);
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(actionGetTransportationPlanListByConsignmentIDPerPage(Id, 1, 100));
  }, []);
  return (
    <div>
      <Form>
        <Col>
          <FormGroup>
            <Label for="ActualUnitPrice">
              Số cont <span style={{ color: 'red' }}></span>
            </Label>
            <Field
              type="select"
              name="ConsignmentContainerId"
              defaultValue="ConsignmentContainerId"
              options={normalizeToOptions(data ?? [], 'ContSerialNo')}
              component={SearchableSelectInput}
              isMulti
              validate={[required]}
              placeholder="Chọn số cont"
              closeMenuOnSelect={false}
            ></Field>
          </FormGroup>
        </Col>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            onClick={() => {
              handleSubmitUpdateSplitFeeByContainer(formData);
            }}
            color="success"
            disabled={invalid || submitting || pristine || showLoader}
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right ml-2"
            color="secondary"
            // onClick={() => handleOpenModalSplitFeeByContainer()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    </div>
  );
}

export default reduxForm({
  form: 'FormSplitFeeByContainer'
})(FormSplitFeeByContainer);
