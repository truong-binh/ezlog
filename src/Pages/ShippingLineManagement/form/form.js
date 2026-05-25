import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
// import { getAll } from "../../../actions/shippingLine";
import {
  maxLength,
  required
  //   checkValidExist,
} from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import 'Pages/ShippingLineManagement/style.css';
const max100 = maxLength(100);
const max250 = maxLength(250);
// const existValue = checkValidExist(true);
// const notExistValue = checkValidExist(false);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isExist: false };
  }

  //   componentDidMount() {
  //     this.props.getAll();
  //   }

  //   checkExistValue = (event) => {
  //     const value = event.target.value;
  //     if (value === undefined) {
  //       return;
  //     } else {
  //       const isExist = _.find(this.props.listAll, function (item) {
  //         return item.ShippingLine === value;
  //       });
  //       if (isExist !== undefined) {
  //         if (this.props.defaultValue !== undefined) {
  //           if (isExist.Id === this.props.defaultValue.Id) {
  //             this.setState({ isExist: false });
  //           } else {
  //             this.setState({ isExist: true });
  //           }
  //         } else {
  //           this.setState({ isExist: true });
  //         }
  //       } else {
  //         this.setState({ isExist: false });
  //       }
  //     }
  //   };

  render() {
    const { pristine, submitting, handleCloseModal, invalid, onHandleSubmit } = this.props;

    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <Label for="ShippingLine">
              Tên hãng tàu <span style={{ color: 'red' }}>*</span>
            </Label>
            <Field
              name="ShippingLine"
              type="text"
              component={renderField}
              label="Nhập vào tên hãng tàu"
              validate={[
                required,
                max100
                // this.state.isExist ? existValue : notExistValue,
              ]}
              //   onChange={(e) => this.checkExistValue(e)}
            />
          </Col>

          <Col>
            <Label for="Abbr">Tên viết tắt</Label>
            <Field name="Abbr" type="text" component={renderField} label="Nhập vào tên viết tắt" validate={[max100]} />
          </Col>
        </Row>
        <Row className="mt-3">
          <Col>
            <FormGroup>
              <Label for="Note">Ghi chú</Label>
              <Field name="Note" type="textarea" component={renderField} label="Nhập vào ghi chú" validate={[max250]} />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Lưu
          </Button>
          <Button
            className="submitBtn float-right"
            disabled={submitting || pristine || invalid}
            color="success"
            onClick={this.props.handleSubmit((value) => this.props.onHandleSubmit({ ...value, BTN_SAVE_AND_CONTINUE }))}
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
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    }
    // listAll: state.shippingLineReducers.listAll,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    // getAll: () => {
    //   dispatch(getAll());
    // },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'shippingLineForm'
  })(MyForm)
);
