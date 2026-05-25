import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
// import SelectInput from "../../../views/FormComponent/SelectInput";
import { checkValueSelect, maxValue, minValue, required } from 'commons/ValidateType';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import { OverlayWrapper } from 'views/ConditionalWrapper';
import { LabelRequired } from 'views/FormComponent/LabelRequired';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const max100 = maxValue(100);
const min0 = minValue(0);
class ConfigForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { options: [] };
  }
  componentDidMount() {
    this.setState({ options: this.getMonthOptions() });
  }

  getMonthOptions = () => {
    let monthOptions = [];
    const monthCount = 6;
    for (let i = 0; i < monthCount; i++) {
      let currentTime = moment();
      if (i !== 0) {
        currentTime = moment().subtract(i, 'months');
      }
      const optionItem = {};
      optionItem.label = currentTime.locale('vi').startOf('month').format('MM-YYYY');
      optionItem.value = currentTime.locale('vi').startOf('month').format('YYYY-MM');
      monthOptions.push(optionItem);
    }

    return monthOptions;
  };

  render() {
    const { pristine, submitting, invalid, handleCloseModal } = this.props;
    console.log(
      '🚀 ~ file: configForm.js:45 ~ ConfigForm ~ render ~ pristine, submitting, invalid:',
      pristine,
      submitting,
      invalid
    );
    return (
      <Form onSubmit={this.props.handleSubmit(this.props.onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="TradeUnionFeeRate">
                Hệ số % tính phí công đoàn <LabelRequired />
              </Label>
              <Field
                name="TradeUnionFeeRate"
                type="number"
                validate={[required, max100, min0]}
                component={renderField}
                label="Nhập vào % tính phí công đoàn"
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="SocialInsuranceRate">
                Hệ số % tính phí BHXH
                <LabelRequired />
              </Label>
              <Field
                name="SocialInsuranceRate"
                type="number"
                validate={[required, max100, min0]}
                component={renderField}
                label="Nhập vào % tính BHXH"
              />
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="monthYear">
            Tháng áp dụng
            <LabelRequired />
          </Label>
          <Field
            name="monthYear"
            type="select"
            component={SearchableSelectInput}
            options={this.state.options}
            placeholder="Chọn tháng"
            multi
            validate={checkValueSelect}
            closeMenuOnSelect={false}
          />
        </FormGroup>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
            onClick={this.props.handleSubmit(this.props.onHandleSubmit)}
          >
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
    initialValues: {}
  };
};

export default connect(
  mapStateToProps,
  {}
)(
  reduxForm({
    form: 'SalaryConfigConst'
  })(ConfigForm)
);
