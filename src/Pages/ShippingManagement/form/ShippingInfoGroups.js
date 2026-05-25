import React, { Fragment } from 'react';
import { connect } from 'react-redux';
import { Card, CardBody, Col, FormGroup, Label, Row, Table } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { checkValueSelect, minValue } from 'commons/ValidateType';
import { change, Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import renderField from 'views/CustomInput/ValidateField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
const minValue1 = minValue(1);

class ShippingInfoGroups extends React.Component {
  changeValueForm(field, value) {
    this.props.change('updateShippingManagement', field, value);
  }

  render() {
    const { fields, listRoute } = this.props;
    return fields.map((ContCategoryQuantityGroup, index) => {
      const length = fields.length;
      const showAddButton = index === length - 1;
      const showRemoveButton = length !== 1;
      return (
        <Fragment key={index}>
          <Card className="card-border-style">
            <CardBody className="card-color card-cover card-inner">
              <Row className="mt-3">
                <Col>
                  <FormGroup>
                    <Label for="ShippingLineId">
                      Hãng tàu <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name={`${ContCategoryQuantityGroup}.ShippingLineId`}
                      options={this.props?.listShippingLine?.map((e) => {
                        return {
                          value: e.Id,
                          label: e.ShippingLine
                        };
                      })}
                      component={SearchableSelectInput}
                      placeholder="Chọn hãng tàu"
                      validate={checkValueSelect}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="ConsignmentId">Mã lô</Label>
                    <Field
                      type="select"
                      name={`${ContCategoryQuantityGroup}.ConsignmentId`}
                      options={this.state?.conts ?? []}
                      component={SearchableSelectInput}
                      placeholder="Chọn mã lô"
                      //   validate={checkValueSelect}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="Vessel">Tên tàu</Label>
                    <Field
                      type="text"
                      name={`${ContCategoryQuantityGroup}.Vessel`}
                      component={renderField}
                      label="Nhập tên tàu"
                      style={{ width: '100%' }}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="Employee">Người thực hiện</Label>
                    <Field
                      type="select"
                      name={`${ContCategoryQuantityGroup}.Employee`}
                      component={SearchableSelectInput}
                      options={this.props.listUsers ?? []}
                      placeholder="Chọn người thực hiện"
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="DepartureDate">Ngày đi</Label>
                    <Field
                      type="datetime-local"
                      name={`${ContCategoryQuantityGroup}.DepartureDate`}
                      component={renderField}
                      onChange={(e) => this.onChangeDepartureDate(e)}
                      // validate={[checkReturnDateCustom]}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="DestinationTime">Ngày giờ đến</Label>
                    <Field
                      type="datetime-local"
                      name={`${ContCategoryQuantityGroup}.DestinationTime`}
                      component={renderField}
                      onChange={(e) => this.onChangeDepartureDate(e)}
                      // validate={[checkReturnDateCustom]}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="Routes">
                      Tuyến VC <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name={`${ContCategoryQuantityGroup}.Routes`}
                      component={SearchableSelectInput}
                      placeholder="Chọn tuyến vận chuyển"
                      validate={checkValueSelect}
                      options={listRoute}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="BillCode">Mã hóa đơn</Label>
                    <Field
                      type="text"
                      name={`${ContCategoryQuantityGroup}.BillCode`}
                      component={renderField}
                      label="Nhập mã hóa đơn"
                      style={{ width: '100%' }}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="ContSearial">
                      Số cont <span style={{ color: 'red' }}>*</span>
                    </Label>
                    <Field
                      type="select"
                      name={`${ContCategoryQuantityGroup}.ContSearial`}
                      options={[
                        { label: 'WHSU5221124', value: 1 },
                        { label: 'DFSU7727947', value: 3 },
                        { label: 'FBLU0209185', value: 2 },
                        { label: 'WHLK223974', value: 25 },
                        { label: 'WHLK223973', value: 24 },
                        { label: 'WHLK223973', value: 25 },
                        { label: 'WHLK223973', value: 26 }
                      ]}
                      //   options={this.state?.conts ?? []}
                      component={SearchableSelectInput}
                      placeholder="Chọn số cont"
                      isMulti
                      validate={checkValueSelect}
                      closeMenuOnSelect={false}
                      onChangeContSerial={this.props.onChangeContSerial}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="OtherFees">Các chi phí phát sinh</Label>
                    <Field
                      type="text"
                      name={`${ContCategoryQuantityGroup}.OtherFees`}
                      options={this.state?.conts ?? []}
                      component={renderField}
                      normalize={(value) => normalizeInputToReadableString(value, true)}
                      label="Nhập chi phí phát sinh"
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="Status">Trạng thái</Label>
                    <Field
                      type="select"
                      name={`${ContCategoryQuantityGroup}.Status`}
                      options={this.state?.conts ?? []}
                      component={SearchableSelectInput}
                      placeholder="Chọn trạng thái"
                    />
                  </FormGroup>
                </Col>
              </Row>
              {/* <Row className="float-right" style={{ marginRight: '5px' }}>
                {showRemoveButton && (
                  <CircleButton
                    //   d={isApproved}
                    type="button"
                    isRemoveButton
                    onClick={() => fields.remove(index)}
                  />
                )}
                {showAddButton && (
                  <CircleButton
                    type="button"
                    onClick={() => fields.push(index)}
                    // d={isApproved}
                  />
                )}
              </Row> */}
              <Row className="mt-3 align-items-center">
                <Col>
                  <Table bordered responsive>
                    <thead>
                      <tr className="text-center">
                        <th>Số Cont</th>
                        <th>Loại Cont - Vỏ</th>
                        <th>Số Seal</th>
                        <th>Số vận đơn</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {this.props.listData !== undefined && this.props.listData.length > 0 ? (
                        <React.Fragment>
                          {this.props.listData.map((el, i) => (
                            <tr key={i} className="text-center">
                              <td>{el.ContSerial ?? ''}</td>
                              <td>{el.ContCategory ?? ''}</td>
                              <td>{el.Seal ?? ''}</td>
                              <td>{el.BookingNo}</td>
                              <td>
                                <span
                                  className="button-delete-file"
                                  style={{ cursor: 'pointer' }}
                                  // onClick={() => this.props.onClickRemoveFile(index)}
                                >
                                  <i className="fa fa-trash text-danger"></i>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ) : (
                        <React.Fragment>
                          <tr>
                            <td colSpan="7" className="text-center text-danger">
                              Không có dữ liệu
                            </td>
                          </tr>
                        </React.Fragment>
                      )}
                    </tbody>
                  </Table>
                </Col>
              </Row>
            </CardBody>
          </Card>
        </Fragment>
      );
    });
  }
}

function getValue(cont) {
  if (!cont) return null;
  let result = cont;
  if (typeof cont === 'object') {
    result = cont.value;
  }
  return result;
}

const mapStateToProps = (state, props) => {
  return {};
};

const mapDispatchToProps = (dispatch) => {
  return {
    change: () => dispatch(change())
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ShippingInfoGroups);
