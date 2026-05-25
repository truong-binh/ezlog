import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { checkValueSelect } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
const feeCategories = [
  {
    value: 1,
    label: 'Phí hải quan'
  },
  {
    value: 2,
    label: 'Phí chi hộ trả hộ'
  },
  {
    value: 7,
    label: 'Phí dịch vụ'
  }
];

class ConfirmMoveForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    const { pristine, submitting, handleCloseModal, onHandleSubmit } = this.props;
    return (
      <React.Fragment>
        <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
          <Row>
            <Col>
              <FormGroup>
                <Label for="FeeCategoryId">Chọn nhóm phí</Label>
                <Field
                  type="select"
                  name="FeeCategoryId"
                  defaultValue="FeeCategoryId"
                  options={feeCategories}
                  component={SearchableSelectInput}
                  placeholder="Chọn nhóm phí"
                  validate={checkValueSelect}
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
      </React.Fragment>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {}
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'depositShellManagement'
  })(ConfirmMoveForm)
);
