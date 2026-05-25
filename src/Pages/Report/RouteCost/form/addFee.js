import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetFeesByType } from 'actions/feeCategoriesActions';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { maxLength, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxLength(100);
const PHI_CHI_TRA_HO = 8;
const feeTypes = [
  {
    value: 1,
    label: 'Phí thu'
  },
  {
    value: 2,
    label: 'Phí chi'
  },
  {
    value: 7,
    label: 'Phụ cấp lái xe'
  },
  {
    value: 8,
    label: ' Phí chi trả hộ'
  }
];
class FormAddingFee extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    this.props.getFeesByType(2);
  }

  changeFeeType = (e) => {
    const id = e?.value;
    if (id) this.props.getFeesByType(id);
    this.props.change('CategoryFeeId', null);
  };

  isPaidOps = () => {
    const receiverId = localStorage.getItem('employeeInfoId');
    const isShowCheckPaidOps = this.props.listAccountant.some((acc) => acc.Id === +receiverId);
    return isShowCheckPaidOps;
  };

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit, formData, accountants } = this.props;
    const listFees = this.props?.listFees
      ? this.props.listFees.map((item) => {
          return {
            ...item,
            value: item.Id,
            label: item.Name
          };
        })
      : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TypeId">
                Loại phí <span className="text-danger"> * </span>
              </Label>
              <Field
                type="select"
                name="TypeId"
                options={feeTypes}
                component={SearchableSelectInput}
                placeholder="Chọn loại phí"
                onChange={(e) => this.changeFeeType(e)}
                validate={required}
              ></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="CategoryFeeId">Tên phí</Label>
              <Field
                type="select"
                name="CategoryFeeId"
                options={listFees}
                component={SearchableSelectInput}
                placeholder="Chọn tên phí"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="ActualTotalMoney">
                Giá cước phí {formData?.AccountantId?.Id && <span className="text-danger"> * </span>}
              </Label>
              <Field
                name="ActualTotalMoney"
                type="text"
                component={renderField}
                validate={formData?.AccountantId?.Id ? [max100, required] : [max100]}
                label="Nhập giá cước phí"
                normalize={(value) => {
                  const valueWithoutComma = value.replaceAll(/(,|\D)/g, '');
                  const number = valueWithoutComma !== '' ? parseInt(valueWithoutComma) : '';
                  const formatedNumber = formatNumberToReadableString(number);
                  return formatedNumber;
                }}
              />
            </FormGroup>
          </Col>
          {formData?.TypeId?.value === PHI_CHI_TRA_HO && this.isPaidOps() ? (
            <Col>
              <FormGroup>
                <Label for="AccountantId">Chọn người thanh toán Ops</Label>
                <Field
                  name="AccountantId"
                  type="select"
                  component={SearchableSelectInput}
                  label="Chọn người thanh toán Ops"
                  options={accountants}
                />
              </FormGroup>
            </Col>
          ) : (
            ''
          )}
        </Row>
        <FormGroup className="submitSection">
          <Button className="submitBtn float-right" type="submit" disabled={submitting || pristine} color="success">
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            onClick={this.props.handleSubmit((value) => onHandleSubmit(value, BTN_SAVE_AND_CONTINUE))}
            disabled={submitting || pristine}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu và tiếp tục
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
    formData: retrieveFormValues(state, 'updateRouteCostFee'),
    initialValues: { ...props.defaultValue, TypeId: 2 },
    listFees: state.feeCategoriesStore.allData.data
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getFeesByType: (id) => dispatch(actionGetFeesByType(id))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateRouteCostFee'
  })(FormAddingFee)
);
