import React from 'react';
import { Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="customerName">Khách hàng</Label>
                <Input type="text" disabled defaultValue={value.customerName ? value.customerName : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="orderSerial">Lô hàng</Label>
                <Input type="text" disabled defaultValue={value.orderSerial ? value.orderSerial : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="contNumber">Số cont</Label>
                <Input type="text" disabled defaultValue={value.contNumber ? value.contNumber : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="categoryContainer">Loại cont</Label>
                <Input type="text" disabled defaultValue={value.categoryContainer ? value.categoryContainer : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="shipCategory">Hãng tàu</Label>
                <Input type="text" disabled defaultValue={value.shipCategory ? value.shipCategory : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="bookingNumber">Số vận đơn</Label>
                <Input type="text" disabled defaultValue={value.bookingNumber ? value.bookingNumber : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="downPayment">Tiền cược</Label>
                <Input type="text" disabled defaultValue={value.downPayment ? value.downPayment : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="consigner">Người lấy cược</Label>
                <Input type="text" disabled defaultValue={value.consigner ? value.consigner : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="status">Trạng thái</Label>
                <Input type="text" disabled defaultValue={value.status ? value.status : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="takenDate">Ngày lấy cược</Label>
                <Input type="text" disabled defaultValue={value.takenDate ? value.takenDate : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="returnDate">Ngày trả cược</Label>
                <Input type="text" disabled defaultValue={value.returnDate ? value.returnDate : ''} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="note">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.note ? value.note : ''} />
          </FormGroup>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
