import React, { Component } from 'react';
import { connect } from 'react-redux';
import { toast } from 'react-toastify';
import { Col, Row, Table } from 'reactstrap';
import { actionGetVehiclesByID } from 'actions';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { required } from 'commons/ValidateType';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import _ from 'lodash';
import { Field, Form, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

class MyForm extends Component {
  onChangeCar = (value) => {
    if (value?.Id) {
      this.props
        .actionGetVehiclesByID(value?.Id)
        .then((res) => {
          const data = res.action?.payload?.data?.data;
          const car = {
            ...value,
            ...data
          };
          this.props.change('Car', car);
        })
        .catch(() => {
          toast.error('Đã xảy ra lỗi', {
            position: toast.POSITION.TOP_CENTER,
            autoClose: TIME_SHOW_ALERT_MESS
          });
        });
    } else {
      this.props.change('Car', {});
    }
  };
  onChangeCont = (value) => {
    const ContWeight = formatNumberToReadableString(value?.ContWeight) || null;
    this.props.change('contWeight', ContWeight);
  };
  getGroupFormatNumber = (data) => {
    if (!data) return null;
    let listWeight = data.split('/');
    listWeight = listWeight.map((item) => {
      return formatNumberToReadableString(item);
    });
    return listWeight[0] + '/' + listWeight[1];
  };
  getFirstCalculationMethod = () => {
    const GoodsWeightListOfMooc = this.props?.formData?.Mooc?.GoodsWeight;
    const GoodsWeightMinOfMooc = GoodsWeightListOfMooc ? Number(GoodsWeightListOfMooc.split('/')[1]) : 0;
    const ContWeight = convertToNumber(this.props.formData?.contWeight) || 0;
    const firstCalculationMethod = GoodsWeightMinOfMooc - ContWeight;
    return Math.round(firstCalculationMethod * 10) / 10;
  };
  getSecondCalculationMethod = () => {
    // second calculation method
    const isCalculate = this.props?.formData?.Car && this.props?.formData?.Mooc;
    if (!isCalculate) return null;

    const DraggableWeightListOfCar = this.props?.formData?.Car?.DraggableWeight;
    const DraggableWeightMinOfCar = DraggableWeightListOfCar ? Number(DraggableWeightListOfCar.split('/')[1]) : 0;
    const SemiLoad = this.props?.formData?.Mooc?.SemiLoad || 0;
    const contWeight = convertToNumber(this.props?.formData?.contWeight) || 0;
    const secondCalculationMethod = DraggableWeightMinOfCar * 1.1 - SemiLoad - contWeight + 150;
    return Math.round(secondCalculationMethod * 10) / 10;
  };
  getFinalResult = (firstCalculationMethod, secondCalculationMethod) => {
    const finalResult = _.min([firstCalculationMethod, secondCalculationMethod]);
    return Math.round(finalResult * 10) / 10;
  };
  render() {
    const { formData } = this.props;
    const firstCalculationMethod = this.getFirstCalculationMethod();
    const secondCalculationMethod = this.getSecondCalculationMethod();
    const finalResult = this.getFinalResult(firstCalculationMethod, secondCalculationMethod);
    return (
      <div>
        <Form>
          <Table style={{ borderTop: 'hidden' }}>
            <thead style={{ borderTop: 'hidden' }}>
              <tr>
                <th colSpan={4} style={{ width: '50%' }}>
                  <Row>
                    <Col>
                      <Field
                        placeholder="Chọn xe đầu kéo"
                        options={this.props.listCar}
                        onChange={(value) => this.onChangeCar(value)}
                        component={SearchableSelectInput}
                        name="Car"
                        type="select"
                        validate={[required]}
                      />
                    </Col>
                    <Col>
                      <Field
                        placeholder="Chọn SMRM"
                        options={this.props.listMooc}
                        // onChange={value => this.onChangeMooc(value)}
                        component={SearchableSelectInput}
                        name="Mooc"
                        type="select"
                        validate={[required]}
                      />
                    </Col>
                  </Row>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                {/* car Weight */}
                <td>Khối lượng bản thân:</td>
                <td className="text-right">{formatNumberToReadableString(formData?.Car?.TruckLoad)}</td>
                {/* semi weight */}
                <td>Khối lượng bản thân:</td>
                <td className="text-right">{formatNumberToReadableString(formData?.Mooc?.SemiLoad)}</td>
              </tr>
              <tr>
                {/* good weight of car */}
                <td>Khối lượng CP trên mâm kéo TK/TGGT:</td>
                <td className="text-right">{this.getGroupFormatNumber(formData?.Car?.GoodsWeight)}</td>
                {/* good weight of mooc */}
                <td>Khối lượng hàng CC theo TK/CP TGGT:</td>
                <td className="text-right">{this.getGroupFormatNumber(formData?.Mooc?.GoodsWeight)}</td>
              </tr>
              <tr>
                {/* overall weight of car */}
                <td>Khối lượng toàn bộ theo TK/CP TGGT:</td>
                <td className="text-right">{this.getGroupFormatNumber(formData?.Car?.OverallWeight)}</td>
                {/* overall weight of mooc */}
                <td>Khối lượng toàn bộ theo TK/CP TGGT:</td>
                <td className="text-right">{this.getGroupFormatNumber(formData?.Mooc?.OverallWeight)}</td>
              </tr>
              <tr>
                <td>Khối lượng kéo theo TK/CP TGGT:</td>
                <td className="text-right">{this.getGroupFormatNumber(formData?.Car?.DraggableWeight)}</td>
                <td colSpan={2}></td>
              </tr>
              <tr>
                <td colSpan={2} style={{ width: '50%' }}>
                  <Row>
                    <Col style={{ display: 'flex' }}>
                      <span style={{ display: ' inline-block', width: 'inherit' }}>Loại cont :</span>
                      <div style={{ width: 'inherit' }}>
                        <Field
                          placeholder="Chọn loại cont"
                          options={this.props.listCont}
                          onChange={(value) => this.onChangeCont(value)}
                          component={SearchableSelectInput}
                          name="Cont"
                          type="select"
                        />
                      </div>
                    </Col>
                  </Row>
                </td>
                <td colSpan={2} style={{ width: '50%' }}>
                  <Row>
                    <Col style={{ display: 'flex' }}>
                      <span style={{ display: ' inline-block', width: 'inherit' }}>Trọng lượng vỏ cont:</span>
                      <div style={{ width: 'inherit' }}>
                        <Field
                          className="text-right"
                          type="text"
                          // value={this.state.contWeight}
                          // onChange={(e) => this.setState({ contWeight: e.target.value })}
                          component={renderField}
                          name="contWeight"
                          normalize={formatNumberToReadableString}
                        />
                      </div>
                    </Col>
                  </Row>
                </td>
                {/* <td>Trọng lượng vỏ cont:</td>
                <td>
                  <Field
                    className="text-right"
                    type="text"
                    // value={this.state.contWeight}
                    // onChange={(e) => this.setState({ contWeight: e.target.value })}
                    component={renderField}
                    name="contWeight"
                    normalize={formatNumberToReadableString}
                  />
                </td> */}
              </tr>
              <tr style={{ fontWeight: 'bold' }}>
                <td colSpan={2}></td>
                <td>Khối lượng hàng cho phép:</td>
                <td className="text-right" style={{ color: 'red' }}>
                  {formatNumberToReadableString(finalResult)}
                </td>
              </tr>
              <tr>
                <td colSpan={3}>Cách tính 1: Khối lượng hàng CC theo TK/CP TGGT của SMRM - Trọng lượng vỏ Cont </td>
                <td className="text-right">{formatNumberToReadableString(firstCalculationMethod)}</td>
              </tr>
              <tr>
                <td colSpan={3}>
                  Cách tính 2: Khối lượng kéo đầu * 110% - Khối lượng mooc - Trọng lượng vỏ cont + 150{' '}
                </td>
                <td className="text-right">{formatNumberToReadableString(secondCalculationMethod)}</td>
              </tr>
            </tbody>
          </Table>
        </Form>
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  formData: retrieveFormValues(state, 'SafeLoadForm')
});

const mapDispatchToProps = {
  actionGetVehiclesByID
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(
  reduxForm({
    form: 'SafeLoadForm'
  })(MyForm)
);
