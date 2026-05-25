import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Col, FormGroup, Label, Row } from 'reactstrap';
import { createTransportFeePhase } from 'actions/transportFeePhase';
import { retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

function FormTranportFeePhase(props) {
  const dispatch = useDispatch();
  const formData = useSelector((state) => retrieveFormValues(state, 'FormTranportFeePhase'));
  const { pristine, invalid, reset, submitting, funsGetTransportFeePhase, PHASE_CATEGORY_ID_PROPS } = props;
  const [disabledSave, setdisabledSave] = useState(false);

  const onClickSubmit = () => {
    const payload = { ...formData, PhaseCategoryId: PHASE_CATEGORY_ID_PROPS };
    dispatch(createTransportFeePhase(payload))
      .then((res) => {
        toast.info('Thêm mới dữ liệu thành công !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
        funsGetTransportFeePhase();
        setdisabledSave(false);
        reset();
      })
      .catch((err) => {
        toast.error('Thêm mới dữ liệu thất bại !', {
          position: toast.POSITION.TOP_CENTER,
          autoClose: TIME_SHOW_ALERT_MESS
        });
      });
  };
  return (
    <>
      {disabledSave ? (
        <Button
          disabled={submitting || pristine || invalid}
          className="mt-2"
          color="success"
          onClick={() => {
            onClickSubmit();
          }}
        >
          Lưu
        </Button>
      ) : (
        <Button
          className="mt-2"
          color="success"
          onClick={() => {
            setdisabledSave(true);
          }}
        >
          <i className="fa fa-plus" /> Thêm mới
        </Button>
      )}
      {disabledSave ? (
        <Row form>
          <Col>
            <FormGroup>
              <Label for="startDate">
                Tên giai đoạn <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="text"
                name="PhaseName"
                component={renderField}
                label="Nhập tên giai đoạn"
                validate={required}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="StartDate">
                Ngày bắt đầu <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field type="date" name={`StartDate`} component={renderField} validate={required} />
            </FormGroup>
          </Col>
        </Row>
      ) : null}
    </>
  );
}

export default reduxForm({
  form: 'FormTranportFeePhase'
})(FormTranportFeePhase);
