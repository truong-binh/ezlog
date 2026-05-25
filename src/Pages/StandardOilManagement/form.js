import React from 'react';
import { connect } from 'react-redux';
import { Form, Modal, ModalBody, ModalHeader, Row, Table } from 'reactstrap';
import { Button, Space } from 'antd';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { combinePlateNo, retrieveFormValues } from 'commons/utils';
import { maxLength, required } from 'commons/ValidateType';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import FillUpFuelForm from './fillUpFuelForm';

import './style.css';

const max100 = maxLength(100);

class MyForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isShowModal: false,
      indexSelected: -1
    };
  }

  toggle = () => {
    this.setState({ isShowModal: !this.state.isShowModal });
  };

  onClickAddFillFuel = (index) => {
    const { formData } = this.props;
    const field = `OilAmount${index}`;

    if (!formData[field]) return;
    this.setState({
      isShowModal: true,
      indexSelected: index
    });
  };

  onClickPrint = (index, noPrint) => {
    const { invalid, submitting } = this.props;
    const isDisableSubmit = invalid || submitting;
    const field = `OilAmount${index}`;
    const { formData } = this.props;

    if (formData[field] && !isDisableSubmit) {
      this.props.handlePrint({ ...formData, indexItem: index, noPrint });
    }
  };

  handleSubmitAddFillFuel = (payload) => {
    this.onClickPrint(1, true);
    this.props.createFillUpFuel(payload);
    this.toggle();
  };

  renderModalAddFillFuel() {
    const { defaultValues } = this.props;
    const vehicle = combinePlateNo(defaultValues?.TractorTrailer) ?? '';
    return (
      <div>
        <Modal
          isOpen={this.state.isShowModal}
          className={'modal-primary modal-lg ' + this.props.className}
          toggle={this.toggle}
        >
          <ModalHeader>Cấp dầu cho xe {vehicle}</ModalHeader>
          <ModalBody>
            <FillUpFuelForm
              defaultValues={this.props?.defaultValues}
              oilValues={this.props?.formData}
              onHandleSubmit={this.handleSubmitAddFillFuel}
              handleCloseModal={this.toggle}
              index={this.state.indexSelected}
            />
          </ModalBody>
        </Modal>
      </div>
    );
  }

  render() {
    return (
      <>
        {this.renderModalAddFillFuel()}
        <Form>
          <Row className="form-container">
            <Table bordered>
              <thead>
                <tr>
                  <th>Lần cấp</th>
                  <th>Số dầu cấp (l)</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>
                    <Field
                      name="OilAmount1"
                      type="text"
                      validate={[max100, required]}
                      component={renderField}
                      label="Nhập vào lượng dầu cấp"
                      normalize={(value) => formatNumberToReadableString(value)}
                      disabled={this.props?.defaultValues?.OilAmount1}
                    />
                  </td>
                  <td className="d-flex  justify-content-center ">
                    <Space>
                      <Button onClick={() => this.onClickPrint(1)}>
                        <i className="fa fa-print print-actions " data-tip data-for="printFuel1">
                          {' '}
                          In phiếu
                        </i>
                      </Button>
                      <Button onClick={() => this.onClickAddFillFuel(1)}>
                        <i className="fa fa-free-code-camp add-import-oil-actions"> Cấp dầu</i>
                      </Button>
                    </Space>
                  </td>
                </tr>
                <tr>
                  <td>2</td>
                  <td>
                    <Field
                      name="OilAmount2"
                      type="text"
                      validate={[max100]}
                      component={renderField}
                      label="Nhập vào lượng dầu cấp"
                      normalize={(value) => formatNumberToReadableString(value)}
                      disabled={this.props?.defaultValues?.OilAmount2}
                    />
                  </td>
                  <td className="d-flex  justify-content-center ">
                    <Space>
                      <Button onClick={() => this.onClickPrint(2)}>
                        <i className="fa fa-print print-actions"> In phiếu</i>{' '}
                      </Button>
                      <Button onClick={() => this.onClickAddFillFuel(2)}>
                        <i className="fa fa-free-code-camp add-import-oil-actions"> Cấp dầu</i>
                      </Button>
                    </Space>
                  </td>
                </tr>
              </tbody>
            </Table>
          </Row>
        </Form>
      </>
    );
  }
}

const mapStateToProps = (state, props) => {
  const formData = retrieveFormValues(state, 'printOil');
  const totalOilDefault = props?.defaultValues?.totalOilDefault ?? null;
  return {
    initialValues: {
      ...props.defaultValues,
      OilAmount1: props?.defaultValues?.OilAmount1 ?? totalOilDefault,
      OilAmount2: props?.defaultValues?.OilAmount2 ?? null
    },
    formData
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
    form: 'printOil'
  })(MyForm)
);
