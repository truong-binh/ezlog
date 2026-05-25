import React from 'react';
import { Col, FormGroup, Input, Label, Row } from 'reactstrap';
import { formmatDateToDDMMYYYYY } from 'commons/utils';
import { fommatCurrency } from 'commons/ValidateEditable';

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    return (
      <div>
        <Row>
          <Col>
            <FormGroup>
              <Label for="OilCategoryName">Loại dầu</Label>
              <Input
                type="text"
                disabled
                defaultValue={
                  value.OilCategory && value.OilCategory.OilCategoryName ? value.OilCategory.OilCategoryName : ''
                }
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Supplier">Đơn vị cung cấp</Label>
              <Input type="text" disabled defaultValue={value.ProviderInfo ? value.ProviderInfo?.CustomerName : ''} />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="Quantity">Lượng nhập (lít)</Label>
              <Input type="number" disabled defaultValue={value.Quantity ?? ''} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ReceivingDate">Ngày nhập</Label>
              <Input
                type="text"
                disabled
                defaultValue={value.ReceivingDate ? formmatDateToDDMMYYYYY(value.ReceivingDate) : ''}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="ReceivingDate">Tỉ lệ hao hụt (%)</Label>
              <Input type="text" disabled defaultValue={value.WastageRate} />
            </FormGroup>
          </Col>
        </Row>

        <Row>
          <Col>
            <FormGroup>
              <Label for="Price">Đơn giá (VNĐ)</Label>
              <Input type="text" disabled defaultValue={value.Price ? fommatCurrency(value.Price) : ''} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="TotalAmount">Thành tiền (VNĐ)</Label>
              <Input type="text" disabled defaultValue={value.TotalAmount ? fommatCurrency(value.TotalAmount) : ''} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="PersonInCharge">Người phụ trách</Label>
              <Input
                type="text"
                disabled
                defaultValue={
                  value.Employee && value.Employee.FirstName && value.Employee.LastName
                    ? `${value.Employee.FirstName} ${value.Employee.LastName}`
                    : ''
                }
              />
            </FormGroup>
          </Col>
        </Row>

        <FormGroup>
          <Label for="Note">Ghi chú</Label>
          <Input type="textarea" disabled defaultValue={value.Description ?? ''} />
        </FormGroup>
      </div>
    );
  }
}

export default DetailForm;
