import React from 'react';
import { connect } from 'react-redux';
import { Button, Col,Form, FormGroup, Label, Row } from 'reactstrap';
import { checkValueSelect } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
const SETTLEMENT_STATUS_CLOSE = 3;

class EditStatusBillNo extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {},
      value: '',
      allSparePart: [],
      allVehicles: [],
      isCheck: false,
      vehicleByDepartmentId: [],
      DepartmentId: '',
      isRequire: false
    };
  }

  findBillNoWithStatusOpen = (array) => {
    if (result && result.length === 0) return [];
    const result = array.filter((el) => {
      return el.SettlementStatusId === SETTLEMENT_STATUS_CLOSE;
    });
    return result;
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, defaultValue } = this.props;
    console.log('defaultValue', defaultValue);
    const billNos = defaultValue ? this.findBillNoWithStatusOpen(defaultValue.Repairing) : [];
    const billNoDataRender = billNos
      ? billNos.map((el) => {
          return {
            value: el.Id,
            label: el.BillCode
          };
        })
      : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="BillCodeId">
                Hóa đơn sửa chữa <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="BillCodeId"
                options={billNoDataRender}
                component={SearchableSelectInput}
                validate={checkValueSelect}
                placeholder="Chọn hóa đơn sửa chữa"
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        {/* footer */}
        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => handleCloseModal()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    }
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    // actiongetEmployeesRepair: () => dispatch(actiongetEmployeesRepair()),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'EditStatusBillNoAccountingRepair'
  })(EditStatusBillNo)
);
