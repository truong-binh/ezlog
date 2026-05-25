import React, { useEffect } from "react";
import { connect } from "react-redux";
import { Button, Col, Form, FormGroup, Label, Row } from "reactstrap";
import { getAll } from "actions/employees";
import { convertToNumber } from "commons/formatedNumber";
import {
  formatNumberToReadableString,
  normalizeInputToReadableString,
} from "commons/MathUtils";
import { normalizeToOptions } from "commons/SelectUtils";
import { composeDriverName, retrieveFormValues } from "commons/utils";
import { checkValueSelect, maxLength, required } from "commons/ValidateType";
import { Field, reduxForm } from "redux-form";
import renderField from "views/FormComponent/renderField";
import SearchableSelectInput from "views/FormComponent/SearchableSelectInput";

const max12 = maxLength(12);
const typePayments = [
  {
    value: 1,
    label: "Thu",
  },
  {
    value: 2,
    label: "Chi",
  },
];

function PaymentHistoryForm(props) {
  useEffect(() => {
    props.getAllEmployees();
  }, []);

  const onChangeTotalMoneyRelateField = (value, field) => {
    const data = {
      PaymentUnitPrice: convertToNumber(props.formValue?.PaymentUnitPrice),
      Quantity: convertToNumber(props.formValue?.Quantity),
      [field]: convertToNumber(value),
    };
    const TotalMoney = formatNumberToReadableString(
      data.PaymentUnitPrice * data.Quantity,
    );
    props.change("PaymentTotalAmount", TotalMoney);
  };
  const {
    invalid,
    pristine,
    submitting,
    onCloseModal,
    onHandleSubmit,
    handleSubmit,
    formLoading,
  } = props;
  return (
    <Form>
      <Row>
        <Col>
          <FormGroup>
            <Label for="Code">
              Tên phí <span className="text-danger"> * </span>
            </Label>
            <Field
              name="PaymentContent"
              component={renderField}
              type="text"
              label="Nhập tên phí"
              validate={[required]}
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Ngày thanh toán</Label>
            <Field
              name="PaymentDate"
              component={renderField}
              type="date"
              label="Ngày thanh toán"
            />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>Số lượng</Label>
            <Field
              name="Quantity"
              component={renderField}
              type="text"
              label="Nhập số lượng"
              normalize={normalizeInputToReadableString}
              validate={[max12]}
              onChange={(e) =>
                onChangeTotalMoneyRelateField(e.target.value, "Quantity")
              }
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Đơn giá</Label>
            <Field
              name="PaymentUnitPrice"
              component={renderField}
              type="text"
              label="Nhập đơn giá"
              normalize={normalizeInputToReadableString}
              validate={[max12]}
              onChange={(e) =>
                onChangeTotalMoneyRelateField(
                  e.target.value,
                  "PaymentUnitPrice",
                )
              }
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Thành tiền</Label>
            <Field
              name="PaymentTotalAmount"
              component={renderField}
              type="text"
              label=""
              normalize={normalizeInputToReadableString}
              validate={[max12]}
              disabled
            />
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Label>Số hóa đơn</Label>
            <Field
              component={renderField}
              name="BillNo"
              type="text"
              label="Nhập số hóa đơn"
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>Người nhận</Label>
            <Field
              component={SearchableSelectInput}
              type="select"
              options={normalizeToOptions(props.employees, composeDriverName)}
              name="ReceiverId"
              placeholder="Chọn người nhận"
            />
          </FormGroup>
        </Col>
        <Col>
          <FormGroup>
            <Label>
              Loại thanh toán <span className="text-danger">*</span>
            </Label>
            <Field
              component={SearchableSelectInput}
              name="PaymentType"
              type="select"
              placeholder="Chọn loại phí"
              validate={[checkValueSelect]}
              options={typePayments}
            />
          </FormGroup>
        </Col>
      </Row>
      <Row style={{ justifyContent: "flex-end" }} className="mt-3">
        <FormGroup className="mr-2">
          <Button color="secondary" type="button">
            <i className="fa fa-times"></i> Đóng
          </Button>
          <Button
            color="success"
            type="button"
            disabled={invalid || submitting || pristine || formLoading}
            onClick={handleSubmit((values) => onHandleSubmit(values))}
          >
            <i className="fa fa-save"></i>Lưu
          </Button>
        </FormGroup>
      </Row>
    </Form>
  );
}

const mapStateToProps = (state) => ({
  formValue: retrieveFormValues(state, "PaymentHistoryForm"),
  employees: state.employeesReducer.listAll,
});

const mapDispatchToProps = {
  getAllEmployees: getAll,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: "PaymentHistoryForm",
  })(PaymentHistoryForm),
);
