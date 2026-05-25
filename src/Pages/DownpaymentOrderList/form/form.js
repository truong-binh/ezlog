import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getAllInstalmentsCategoryInfo } from 'actions/downPaymentOfOrderList';
import { checkValueSelect } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
// import SearchableSelectInput from '../../../views/FormComponent/SearchableSelectInput';
import SelectInput from 'views/CustomInput/SelectInput';

import 'Pages/DownpaymentOrderList/style.css';

// const DownpaymentType = [
//   {
//     value: 1,
//     label: 'Tạm ứng rỗng'
//   },
//   {
//     value: 2,
//     label: 'Tạm ứng bổ sung'
//   },
//   {
//     value: 3,
//     label: 'Tạm ứng return'
//   }
// ];
class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isExist: false };
  }

  componentDidMount() {
    this.props.actionGetAllInstalmentsCategoryInfo();
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    const DownpaymentType = this.props.listInstalment?.map((item) => {
      return {
        ...item,
        label: item.Name,
        value: item.Id
      };
    });
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="">
                Chọn loại tạm ứng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="DownpaymentTypeId"
                options={DownpaymentType}
                component={SelectInput}
                validate={checkValueSelect}
                placeholder="Chọn loại tạm ứng"
              ></Field>
            </FormGroup>
          </Col>
        </Row>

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
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    },
    listInstalment: state.listPaymentOrderStore.listInstalment
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    actionGetAllInstalmentsCategoryInfo: () => dispatch(getAllInstalmentsCategoryInfo())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'downpaymentOrderForm'
  })(MyForm)
);
