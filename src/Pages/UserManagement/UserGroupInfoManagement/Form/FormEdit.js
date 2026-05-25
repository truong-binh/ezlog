import React, { Component } from 'react';
import { connect } from 'react-redux';
import Select, { createFilter } from 'react-select';
import { Button, CardBody, Form, Row } from 'reactstrap';
// React select
import { AU } from 'Pages/UserManagement/UserGroupInfoManagement/data';
import { reduxForm } from 'redux-form';

class EditUserGroupInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  saveChangesGroup = (group) => {
    this.setState({ group });
  };

  saveChangesUserToGroup = (users) => {
    this.setState({ users });
  };
  render() {
    const { handleSubmit, onHandleSubmit, handleCloseModal } = this.props;

    return (
      <Form onSubmit={handleSubmit(onHandleSubmit)}>
        <Row>
          <CardBody>
            <p>Chọn người dùng</p>
            <Select
              name="form-field-name2"
              value={this.state.users}
              options={AU}
              onChange={this.saveChangesUserToGroup}
              multi
              filterOption={createFilter({ ignoreAccents: false })}
            />
          </CardBody>
        </Row>

        {/* footer */}
        <Button className="float-right" color="success" onClick={() => this.onClickSubmit()}>
          <i className="fa fa-save"></i>&nbsp; Lưu
        </Button>
        <Button
          style={{ marginRight: '20px' }}
          className="float-right"
          color="secondary"
          onClick={() => handleCloseModal()}
        >
          <i className="fa fa-times"></i>&nbsp; Đóng
        </Button>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  //console.log("this.props: , props", props.defaultValue);
  return {
    ...props,
    form: undefined,
    initialValues: props.defaultValue
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'EditUserGroupInfo' // a unique identifier for this form
  })(EditUserGroupInfo)
);
