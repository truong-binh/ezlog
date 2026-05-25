import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button, Col, Form, FormGroup, Row } from 'reactstrap';
import { getContCategory } from 'actions/depositShell';
import { getStatus, updateStatus } from 'actions/mobile/driverPlan';
import { checkContNo, required } from 'commons/ValidateType';
import { validateRequired } from 'const/validate';
import { Field, formValueSelector, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

import './styleComponent.css';

class FormInputCont extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isExist: false
    };
  }

  componentDidMount() {
    this.props.getContCategory();
    this.props.getStatus();
  }

  onClickFee = () => {
    return (
      <React.Fragment>
        <Link to={`/mobile/fee`}></Link>
      </React.Fragment>
    );
  };

  onClickStatus(e, index, selected, disable, value) {
    const data = {
      index: index,
      isSelected: selected
    };
    if (disable === true) {
      e.preventDefault();
    } else {
      this.props.updateStatus(data);
      this.props.change('TrunckingStatusId', value);
    }
  }
  checkAccessChooseStatus = (array) => {
    let check = array.includes(true);
    if (!check) {
      const data = array.map((el, i) => {
        return {
          disable: i === 0 ? false : true,
          styleDisable: i === 0 ? '' : 'disable-style'
        };
      });
      return data;
    } else {
      const indexIsTrue = array.indexOf(true);
      const data = array.map((el, i) => {
        return {
          disable: i === indexIsTrue || i !== indexIsTrue + 1 ? true : false,
          styleDisable: i <= indexIsTrue ? 'selected' : i === indexIsTrue + 1 ? '' : 'disable-style'
        };
      });
      return data;
    }
  };

  render() {
    const {
      pristine,
      submitting,
      invalid,
      onHandleSubmit,
      defaultValue,
      //   fullContSerialNo1,
      //   fullContSerialNo2,
      listContCategory,
      status
    } = this.props;
    const ContSerialNo1 = defaultValue && defaultValue.ContSerialNo1 ? defaultValue.ContSerialNo1.ContSerialNo : null;
    const ContSerialNo2 = defaultValue && defaultValue.ContSerialNo2 ? defaultValue.ContSerialNo1.ContSerialNo : null;
    const copiedStatus = [...status];
    copiedStatus.splice(0, 1);
    const dataStatus = copiedStatus.map((el) => {
      return {
        ...el,
        label: el.StatusName,
        value: el.Id,
        isSaved: el.Id === defaultValue.TrunckingStatusId ? true : false
      };
    });
    const statusSelected = dataStatus.map((el) => {
      return el.isSaved;
    });
    const dataCheck = this.checkAccessChooseStatus(statusSelected);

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
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row>
          <Col>
            <FormGroup>
              <Field
                type="select"
                name="ContCategoryId1"
                options={listContCategoryRender}
                component={SearchableSelectInput}
                placeholder="Chọn loại cont 1"
                validate={[validateRequired]}
                isDisable={true}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row className="pb-3">
          <Col>
            <Field
              name="ContSerialNo1"
              type="text"
              component={renderField}
              label="Nhập vào số Cont 1"
              disabled={ContSerialNo1 !== null && ContSerialNo1 !== '' ? true : false}
              validate={[
                checkContNo,
                required
                //   this.state.inValidCont1 ? invalidCont : validCont,
              ]}
              //   onChange={(e) => this.changeCont1(e)}
            />
          </Col>
        </Row>
        {defaultValue && defaultValue.ContSerialNoId2 ? (
          <React.Fragment>
            <Row>
              <Col>
                <FormGroup>
                  <Field
                    type="select"
                    name="ContCategoryId2"
                    options={listContCategoryRender}
                    component={SearchableSelectInput}
                    placeholder="Chọn loại cont 2"
                    validate={[validateRequired]}
                    isDisable={true}
                  />
                </FormGroup>
              </Col>
            </Row>
            <Row className="pb-3">
              <Col>
                <Field
                  name="ContSerialNo2"
                  type="text"
                  component={renderField}
                  label="Nhập vào số Cont 2"
                  disabled={ContSerialNo2 !== null && ContSerialNo2 !== '' ? true : false}
                  validate={[
                    checkContNo,
                    required
                    //   this.state.inValidCont1 ? invalidCont : validCont,
                  ]}
                  //   onChange={(e) => this.changeCont1(e)}
                />
              </Col>
            </Row>
          </React.Fragment>
        ) : null}
        <div className="row text-center status">
          {dataStatus.map((el, i) => {
            return (
              <div
                key={i}
                className={`col-4 ${i !== 2 && 'hasBorder'} ${el.className} ${
                  dataCheck[i].styleDisable
                } ${el.isSaved === true && 'selected'}`}
                onClick={(e) => this.onClickStatus(e, i, el.selected, dataCheck[i].disable, el.value)}
              >
                {el.label}
              </div>
            );
          })}
          {/*<div
            className={`col-4 hasBorder ${
              this.state.notTransport === true && "selected"
            }`}
            onClick={() => this.onClickStatus("notTransport")}
          >
            Đã nhận hàng
          </div>
          <div
            className={`col-4 hasBorder ${
              this.state.transported === true && "selected"
            }`}
            onClick={() => this.onClickStatus("transported")}
          >
            Đã giao hàng
          </div>
          <div
            className={`col-4 ${this.state.goPort === true && "selected"}`}
            onClick={() => this.onClickStatus("goPort")}
          >
            Về bãi
        </div>*/}
        </div>

        <FormGroup className="submitSection">
          <Button
            className="submitBtn text-center"
            type="submit"
            size="sm"
            disabled={submitting || pristine || invalid}
            color="success"
          >
            <i className="fa fa-save"></i>&nbsp; Xác nhận
          </Button>
          <Link to={`/mobile/fee/${this.props.code}/${this.props.transportCode}`}>
            <Button
              size="sm"
              className="submitBtn float-right ml-2"
              color="info"
              //   onClick={this.onClickFee}
            >
              <i className="fa fa-money"></i>&nbsp; Cước phí
            </Button>
          </Link>
        </FormGroup>
      </Form>
    );
  }
}

const mapStateToProps = (state, props) => {
  const selector = formValueSelector('formInputContInfo');
  const fullContSerialNo1 = selector(state, 'ContSerialNo1');
  const fullContSerialNo2 = selector(state, 'ContSerialNo2');
  return {
    ...props,
    ...state,
    form: undefined,
    initialValues: {
      ...props.defaultValue,
      ContSerialNo1:
        props.defaultValue && props.defaultValue.ContSerialNo1 ? props.defaultValue.ContSerialNo1.ContSerialNo : null,
      ContSerialNo2:
        props.defaultValue && props.defaultValue.ContSerialNo2 ? props.defaultValue.ContSerialNo1.ContSerialNo : null,
      ContCategoryId1:
        props.defaultValue && props.defaultValue.ContSerialNo1 ? props.defaultValue.ContSerialNo1.ContCategoryId : null,
      ContCategoryId2:
        props.defaultValue && props.defaultValue.ContSerialNo2 ? props.defaultValue.ContSerialNo2.ContCategoryId : null
    },
    fullContSerialNo1,
    fullContSerialNo2,
    // listAll: state.shippingLineReducers.listAll,
    listContCategory: state.depositShellReducers.listContCategory,
    status: state.driverPlanMobileStore.status
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    getContCategory: () => {
      dispatch(getContCategory());
    },
    getStatus: () => {
      dispatch(getStatus());
    },
    updateStatus: (data) => {
      dispatch(updateStatus(data));
    }
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'formInputContInfo'
  })(FormInputCont)
);
