import React from 'react';
import { Col, Form, FormGroup, Input, Label,Row } from 'reactstrap';
import { fommatCurrency } from 'commons/ValidateEditable';

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup check>
                <Label check>
                  <Input disabled type="checkbox" checked={value.IsOuterCar} /> Xe ngoài
                </Label>
              </FormGroup>
            </Col>
            <Col>
              <FormGroup check>
                <Label check>
                  <Input disabled type="checkbox" checked={value.IsOuter} /> Sử dụng dầu ngoài
                </Label>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">Biển số xe</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.TractorTrailer === undefined || value.TractorTrailer === null
                      ? ''
                      : value.TractorTrailer.PrePlateNo + '-' + value.TractorTrailer.PlateNo
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="amountOfFuel">Tên chủ hàng</Label>
                <Input type="text" disabled defaultValue={value.Provider ? value.Provider?.CustomerName : ''} />
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col>
              <FormGroup>
                <Label for="OilPlantNum ">Chỉ số cây dầu</Label>
                <Input type="text" disabled defaultValue={value.OilPlantNum ? fommatCurrency(value.OilPlantNum) : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="allocatedDate">Số dầu cấp (lít)</Label>
                <Input type="text" disabled defaultValue={value.FuelAmount} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="allocatedDate">Ngày cấp</Label>
                <Input type="text" disabled defaultValue={value.FuelingDate.slice(0, 10)} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="OilPlantNum ">Đơn giá (VNĐ)</Label>
                <Input type="text" disabled defaultValue={value.OilPrice ? fommatCurrency(value.OilPrice) : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="allocatedDate">Thành tiền (VNĐ)</Label>
                <Input type="text" disabled defaultValue={value.OilMoney ? fommatCurrency(value.OilMoney) : ''} />
              </FormGroup>
            </Col>
          </Row>

          <FormGroup>
            <Label for="note">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Description} />
          </FormGroup>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
