import React from 'react';
import { connect } from 'react-redux';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getContCategory } from 'actions/depositShell';
import { getValidateFuncs } from 'commons/formUtils';
import { isNullOrEmpty, retrieveFormValues } from 'commons/utils';
import { checkContNo, checkValidExist } from 'commons/ValidateType';
import { validateRequired } from 'const/validate';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import renderCheckboxField from 'views/FormComponent/renderCheckboxField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

const validCont = checkValidExist(false);
const invalidCont = checkValidExist(true);

class AddInputCont extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isExist: false,
      isShowCont2: false,
      isEdit: false,
      inValidCont1: false,
      inValidCont2: false
    };
  }

  componentDidMount() {
    this.props.getContCategory();
  }

  changeContCategory = (item, index) => {
    if (item) {
      if (item.UnitId === 5) {
        this.setState({ isShowCont2: true });
      } else {
        this.setState({ isShowCont2: false });
        this.props.change('FullContSerialNo2', null);
        this.props.change('FullContCategoryId2', null);
        this.props.change('ContLabel2', null);
      }

      if (index === 1) {
        this.props.change('ContLabel1', item.label);
      } else {
        this.props.change('ContLabel2', item.label);
      }
    } else {
      this.setState({ isShowCont2: false });
    }
    this.setState({ isEdit: true });
  };

  changeCont1 = (e) => {
    const { listContUsed, fullContSerialNo2 } = this.props;
    const value = e.target.value;
    const checkValueUse = listContUsed.includes(value);
    if ((value !== '' && value === fullContSerialNo2) || checkValueUse) {
      this.setState({ inValidCont1: true });
    } else {
      this.setState({ inValidCont1: false });
    }
  };

  changeCont2 = (e) => {
    const { listContUsed, fullContSerialNo1 } = this.props;

    const value = e.target.value;
    const checkValueUse = listContUsed.includes(value);
    if ((value !== '' && value === fullContSerialNo1) || checkValueUse) {
      this.setState({ inValidCont2: true });
    } else {
      this.setState({ inValidCont2: false });
    }
  };

  render() {
    const {
      pristine,
      submitting,
      handleCloseModal,
      invalid,
      onHandleSubmitInputContNo,
      listContCategory,
      fullContCategoryId1,
      fullContCategoryId2,
      defaultValue,
      formData
    } = this.props;

    const listContCategoryRender = listContCategory
      ? listContCategory.map((el) => {
          return {
            value: el.Id,
            label: el.Abbr,
            UnitId: el.UnitId
          };
        })
      : [];
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmitInputContNo)}>
        <Row>
          <Col>
            <FormGroup>
              <Label for="no">
                Loại CONT 1 <span className="text-danger">* </span>
              </Label>
              <Field
                type="select"
                name="FullContCategoryId1"
                options={
                  fullContCategoryId2 && fullContCategoryId2.UnitId === 5
                    ? listContCategoryRender.map((el) => {
                        return {
                          ...el,
                          isDisabled: el.UnitId === 6 ? true : false
                        };
                      })
                    : listContCategoryRender
                }
                component={SearchableSelectInput}
                placeholder="Chọn loại CONT"
                validate={[validateRequired]}
                onChange={(e) => this.changeContCategory(e, 1)}
              />
            </FormGroup>
          </Col>
          <Col>
            <Label for="Abbr" className="d-flex flex-row justify-content-between">
              <span>Số CONT 1</span>{' '}
              <Field
                idName="IsCheckValidateContNo1"
                type="checkbox"
                name="IsCheckValidateContNo"
                component={renderCheckboxField}
                normalize={(value) => !!value}
                label="Check số cont"
                className="mr-3"
              />
            </Label>
            <Field
              name="FullContSerialNo1"
              type="text"
              component={renderField}
              label="Nhập vào số CONT 1"
              validate={getValidateFuncs(
                formData?.IsCheckValidateContNo,
                [this.state.inValidCont1 ? invalidCont : validCont],
                [checkContNo]
              )}
              onChange={(e) => this.changeCont1(e)}
              normalize={(value) => {
                const cont = value.toUpperCase();
                return cont;
              }}
            />
          </Col>
        </Row>
        {this.state.isShowCont2 || (!isNullOrEmpty(defaultValue.FullContCategoryId2) && !this.state.isEdit) ? (
          <Row>
            <Col>
              <FormGroup>
                <Label for="no">
                  Loại CONT 2 {this.props.fullContSerialNo2 ? <span className="text-danger">* </span> : null}
                </Label>
                <Field
                  type="select"
                  name="FullContCategoryId2"
                  options={
                    fullContCategoryId1 && fullContCategoryId1.UnitId === 5
                      ? listContCategoryRender.map((el) => {
                          return {
                            ...el,
                            isDisabled: el.UnitId === 6 ? true : false
                          };
                        })
                      : listContCategoryRender
                  }
                  component={SearchableSelectInput}
                  placeholder="Chọn loại CONT"
                  validate={this.props.fullContSerialNo2 ? [validateRequired] : []}
                  onChange={(e) => this.changeContCategory(e, 2)}
                />
              </FormGroup>
            </Col>
            <Col>
              <Label for="Abbr" className="d-flex flex-row justify-content-between">
                <span>Số CONT 2</span>{' '}
                <Field
                  idName="IsCheckValidateContNo2"
                  type="checkbox"
                  name="IsCheckValidateContNo"
                  component={renderCheckboxField}
                  normalize={(value) => !!value}
                  label="Check số cont"
                  className="mr-3"
                />
              </Label>
              <Field
                name="FullContSerialNo2"
                type="text"
                component={renderField}
                label="Nhập vào số CONT 2"
                validate={getValidateFuncs(
                  formData?.IsCheckValidateContNo,
                  [this.state.inValidCont2 ? invalidCont : validCont],
                  [checkContNo]
                )}
                onChange={(e) => this.changeCont2(e)}
                normalize={(value) => {
                  const cont = value.toUpperCase();
                  return cont;
                }}
              />
            </Col>
          </Row>
        ) : null}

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

const selector = formValueSelector('addInputCont');

const mapStateToProps = (state, props) => {
  const fullContSerialNo1 = selector(state, 'FullContSerialNo1');
  const fullContSerialNo2 = selector(state, 'FullContSerialNo2');
  const fullContCategoryId1 = selector(state, 'FullContCategoryId1');
  const fullContCategoryId2 = selector(state, 'FullContCategoryId2');
  const listContNotHasContEditting = props.contNoUsed.filter((el) => {
    return el !== props.defaultValue.FullContSerialNo1 && el !== props.defaultValue.FullContSerialNo2;
  });
  const listContUsed = listContNotHasContEditting.filter((el) => {
    return el !== '';
  });
  return {
    initialValues: {
      ...props.defaultValue,
      IsCheckValidateContNo: false
    },
    listContCategory: state.depositShellReducers.listContCategory,
    fullContSerialNo1: fullContSerialNo1,
    fullContSerialNo2: fullContSerialNo2,
    fullContCategoryId1: fullContCategoryId1,
    fullContCategoryId2: fullContCategoryId2,
    listContUsed: listContUsed,
    formData: retrieveFormValues(state, 'addInputCont')
  };
};

export default connect(mapStateToProps, { getContCategory })(
  reduxForm({
    form: 'addInputCont'
  })(AddInputCont)
);
