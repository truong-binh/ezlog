import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { normalizeToOptions } from 'commons/SelectUtils';
import { checkValueSelect, maxLength, required } from 'commons/ValidateType';
import { BTN_SAVE_AND_CONTINUE } from 'const/common';
import { Field, reduxForm } from 'redux-form';

import 'Pages/WarehouseInfoManagement/style.css';

const SelectInput = React.lazy(() => import('views/CustomInput/SelectInput'));
const renderField = React.lazy(() => import('views/CustomInput/ValidateField'));
const SearchableSelectInput = React.lazy(() => import('views/FormComponent/SearchableSelectInput'));

const max250 = maxLength(250);
const max100 = maxLength(100);
const FIELD_OF_DISPLAY_INFO_PIN_PORT = ['Cảng', 'Kho CFS', 'Cơ quan Nhà nước'];

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = { valuePort: '', isExist: false };
  }

  changePort = (event) => {
    let index = event.nativeEvent.target.selectedIndex;
    let title = event.nativeEvent.target[index].text;
    this.setState({ valuePort: title });
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      onHandleSubmit,
      invalid,
      listPortCategory,
      listCustom,
      defaultValue,
      modalStatus
    } = this.props;
    const isFormEdit = modalStatus === 'edit';
    const displayFieldEdit = isFormEdit ? defaultValue.CustomsBranch : null;
    const portCategory = isFormEdit ? defaultValue.PortCategory.PortCategoryName : '';
    const isDisplayExtendInfoWithPort = FIELD_OF_DISPLAY_INFO_PIN_PORT.includes(this.state.valuePort);
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="PortCategoryId">
                Loại cảng <span style={{ color: 'red' }}>*</span>
              </Label>
              <Field
                type="select"
                name="PortCategoryId"
                defaultValue="PortCategoryId"
                options={normalizeToOptions(listPortCategory, 'PortCategoryName')}
                validate={checkValueSelect}
                component={SelectInput}
                placeholder="Chọn loại cảng"
                onChange={(e) => this.changePort(e)}
                isDisable={isFormEdit}
              ></Field>
            </FormGroup>
          </Col>
        </Row>

        {isDisplayExtendInfoWithPort || displayFieldEdit !== null ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="CustomsBranchId">
                  Chi cục hải quan <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  type="select"
                  name="CustomsBranchId"
                  defaultValue="CustomsBranchId"
                  options={normalizeToOptions(listCustom, 'CustomsBranch')}
                  validate={checkValueSelect}
                  component={SearchableSelectInput}
                  placeholder="Chọn chi cục hải quan"
                ></Field>
              </FormGroup>
            </Col>
          </Row>
        ) : null}

        {this.state.valuePort || isFormEdit ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="PortDepotName">
                  {this.state.valuePort === 'Depot' || (displayFieldEdit == null && isFormEdit)
                    ? 'Tên Depot'
                    : this.state.valuePort === 'Kho CFS' || portCategory === 'Kho CFS'
                    ? 'Tên kho CFS'
                    : 'Tên cảng'}
                  <span style={{ color: 'red' }}>*</span>
                </Label>
                <Field
                  name="PortDepotName"
                  type="text"
                  component={renderField}
                  validate={[
                    required,
                    max100
                    // this.state.isExist ? existValue : notExistValue,
                  ]}
                  label={
                    this.state.valuePort === 'Depot' || (displayFieldEdit == null && isFormEdit)
                      ? 'Nhập vào tên Depot'
                      : this.state.valuePort === 'Kho CFS' || portCategory === 'Kho CFS'
                      ? 'Nhập vào tên kho CFS'
                      : 'Nhập vào tên cảng'
                  }
                  //   onChange={(e) => this.checkExistValue(e)}
                />
              </FormGroup>
            </Col>
            <Col>
              <Label for="Abbr">Tên viết tắt</Label>
              <Field
                name="Abbr"
                type="text"
                component={renderField}
                validate={[max100]}
                label="Nhập vào tên viết tắt"
              />
            </Col>
          </Row>
        ) : null}

        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Field name="Note" type="textarea" component={renderField} validate={[max250]} label="Nhập vào ghi chú" />
        </FormGroup>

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
  };
};

const mapDispatchToProps = (dispatch) => {
  return {};
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'routerManagement'
  })(MyForm)
);
