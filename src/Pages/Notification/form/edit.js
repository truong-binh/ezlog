import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { fetchGroupsAll } from 'actions/groupAction';
import { actionGetOrderManagementByCustomsClearanceCompleted } from 'actions/ordermanagement';
import { actionGetAllUsers } from 'actions/UserManagementAction';
import { checkValueSelect, required } from 'commons/ValidateType';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const objects = [
  {
    value: 1,
    label: 'Lô'
  },
  {
    value: 2,
    label: 'Nhóm người dùng'
  },
  {
    value: 3,
    label: 'Người dùng'
  }
];
class MyFormCreateUpdate extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      selectedObjects: []
    };
  }

  componentDidMount() {
    this.props.getOrderManagementByCustomsClearanceCompleted();
    this.props.fetchGroupsAll();
    this.props.getAllUsers();
    this.setState({
      selectedObjects: this.props.defaultValue?.Objects ?? []
    });
  }

  onChangeObjects = (e) => {
    this.setState({ selectedObjects: e ? e : [] });
  };

  render() {
    const consignmentList = this.props.consignmentList?.map((item, index) => {
      return {
        ...item,
        value: item.Id,
        label: item.ConsignmentCode
      };
    });
    const groups = this.props.listGroup?.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.GroupName
      };
    });
    const users = this.props.users?.map((item) => {
      return {
        ...item,
        value: item.Id,
        label: item.FullName
      };
    });
    const { pristine, submitting, handleCloseModal, onHandleSubmit, invalid } = this.props;
    return (
      // <OverlayWrapper active={this.state.loading}>
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Subject">
                Tên thông báo <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="text"
                name="Subject"
                component={renderField}
                validate={required}
                label="Nhập tên thông báo"
              ></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="EffectiveDate">
                Ngày thông báo <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field type="date" name="EffectiveDate" validate={required} component={renderField}></Field>
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ExpiredDate">
                Hạn thông báo <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field type="date" name="ExpiredDate" validate={required} component={renderField}></Field>
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="Objects">
                Đối tượng nhận thông báo <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                name="Objects"
                type="select"
                validate={checkValueSelect}
                value={this.state.selectedObjects}
                onChange={(e) => this.onChangeObjects(e)}
                component={SearchableSelectInput}
                placeholder="Chọn nhóm đối tượng nhận thông báo"
                options={objects}
                isMulti
                isClearable={false}
                closeMenuOnSelect={false}
              />
            </FormGroup>
          </Col>
        </Row>
        {this.state.selectedObjects.find((e) => e.value === 1) ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="ConsignmentId">
                  Mã lô <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="ConsignmentId"
                  type="select"
                  validate={checkValueSelect}
                  component={SearchableSelectInput}
                  value={this.state.Consignments}
                  placeholder="Chọn mã lô"
                  options={consignmentList}
                  isMulti
                  isClearable={false}
                  closeMenuOnSelect={false}
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
        {this.state.selectedObjects.find((e) => e.value === 2) ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="GroupId">
                  Nhóm người nhận <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="GroupId"
                  type="select"
                  validate={checkValueSelect}
                  component={SearchableSelectInput}
                  placeholder="Chọn nhóm người nhận"
                  options={groups}
                  isMulti
                  isClearable={false}
                  closeMenuOnSelect={false}
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
        {this.state.selectedObjects.find((e) => e.value === 3) ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="UserId">
                  Người nhận <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="UserId"
                  type="select"
                  validate={checkValueSelect}
                  component={SearchableSelectInput}
                  placeholder="Chọn người nhận"
                  options={users}
                  isMulti
                  isClearable={false}
                  closeMenuOnSelect={false}
                />
              </FormGroup>
            </Col>
          </Row>
        ) : null}
        <Row>
          <Col>
            <FormGroup>
              <Label for="Content">Nội dung</Label>
              <Field name="Content" type="textarea" component={renderField} label="Nhập vào nội dung thông báo" />
            </FormGroup>
          </Col>
        </Row>
        <Button
          className="float-right mt-2 ml-3"
          color="success"
          type="submit"
          disabled={submitting || pristine || invalid}
        >
          <i className="fa fa-save"> </i>&nbsp; Lưu
        </Button>
        <Button className="float-right mt-2" color="secondary" onClick={() => handleCloseModal()}>
          <i className="fa fa-times"> </i>&nbsp; Đóng
        </Button>
      </Form>
      // </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    initialValues: {
      ...props.defaultValue,
      EffectiveDate: props.defaultValue?.EffectiveDate
        ? moment(props.defaultValue.EffectiveDate).format('yyyy-MM-DD')
        : '',
      ExpiredDate: props.defaultValue?.ExpiredDate ? moment(props.defaultValue.ExpiredDate).format('yyyy-MM-DD') : ''
    },
    consignmentList: state.orderManagementStore.input.data,
    listGroup: state.groupStore.groups,
    users: state.userStore.users
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getOrderManagementByCustomsClearanceCompleted: () =>
      dispatch(actionGetOrderManagementByCustomsClearanceCompleted()),
    fetchGroupsAll: () => dispatch(fetchGroupsAll()),
    getAllUsers: () => dispatch(actionGetAllUsers())
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'updateAnnouncement'
  })(MyFormCreateUpdate)
);
