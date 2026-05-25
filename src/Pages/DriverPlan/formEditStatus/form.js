import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { actionGetStatusInfoOfDriverPlan } from 'actions';
import { validateRequired } from 'const/validate';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

class EditStatus extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount() {
    this.props.getStatusInfoOfDriverPlan();
  }

  render() {
    const { pristine, submitting, handleCloseModal, invalid, onHandleSubmit, statusInfoState } = this.props;
    const status = statusInfoState?.statusInfoDriverPlan?.data ?? [];
    const statusRender =
      status && status.length > 0
        ? status.map((e) => {
            e.value = e.Id;
            e.label = e.StatusName;
            return e;
          })
        : [];

    return (
      <Form id="form-create-driver" onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="no">
                Trạng thái <span className="text-danger">* </span>
              </Label>
              <Field
                type="select"
                name="TrunckingStatusId"
                options={statusRender}
                component={SearchableSelectInput}
                placeholder="Chọn trạng thái"
                validate={[validateRequired]}
                className='custom-height'
              />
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
    initialValues: {
      ...props.defaultValue
    },
    statusInfoState: state.statusInfoStore
  };
};

export default connect(mapStateToProps, { getStatusInfoOfDriverPlan: actionGetStatusInfoOfDriverPlan })(
  reduxForm({
    form: 'editStatusTrucking'
  })(EditStatus)
);
