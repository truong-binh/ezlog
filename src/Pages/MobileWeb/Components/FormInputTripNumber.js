import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { getStatus, updateStatus } from 'actions/mobile/driverPlan';
import { required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import './styleComponent.css';

class FormInputTripNumber extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isExist: false };
  }

  componentDidMount() {
    this.props.getStatus();
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.defaultValue !== nextProps.defaultValue) {
      this.props.initialize(nextProps.defaultValue);
    }
  }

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
    const { pristine, submitting, invalid, onHandleSubmit, defaultValue, status } = this.props;
    const hasReceiveWeight =
      defaultValue &&
      defaultValue.ReceiveWeight !== null &&
      defaultValue.ReceiveWeight !== '' &&
      parseInt(defaultValue.ReceiveWeight) !== 0;
    const hasDeliveryWeight =
      defaultValue &&
      defaultValue.DeliveryWeight !== null &&
      defaultValue.DeliveryWeight !== '' &&
      parseInt(defaultValue.DeliveryWeight) !== 0;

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
    return (
      <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
        <Row className="pb-3">
          <Col>
            <Label for="OverTime">Lượng lái xe giao</Label>
            <Field
              name="DeliveryWeight"
              type="number"
              component={renderField}
              label="Nhập lượng lái xe giao"
              disabled={hasDeliveryWeight}
              validate={required}
            />
          </Col>
        </Row>
        <Row className="pb-3">
          <Col>
            <Label for="OverTime">Lượng lái xe nhận</Label>
            <Field
              name="ReceiveWeight"
              type="number"
              component={renderField}
              label="Nhập lượng lái xe nhận"
              disabled={hasReceiveWeight}
              validate={required}
            />
          </Col>
        </Row>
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
  return {
    initialValues: {
      ...props.defaultValue
      //   ReceiveWeight: props.defaultValue ? props.defaultValue.ReceiveWeight : "",
      //   DeliveryWeight: props.defaultValue
      //     ? props.defaultValue.DeliveryWeight
      //     : "",
    },
    status: state.driverPlanMobileStore.status
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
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
    form: 'formInputTripNumber'
  })(FormInputTripNumber)
);
