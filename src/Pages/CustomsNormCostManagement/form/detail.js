import React from 'react';
import { Col, Form, FormGroup, Input, Label,Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';

class DetailForm extends React.Component {
  render() {
    // console.log("value ===", this.props.value);
    // return;
    const { value } = this.props;

    let UnitPrice =
      value.UnitPrice !== null && value.UnitPrice !== undefined ? formatNumberToReadableString(value.UnitPrice) : '';
    let ContractUnitPrice =
      value.ContractUnitPrice !== null && value.ContractUnitPrice !== undefined
        ? formatNumberToReadableString(value.ContractUnitPrice)
        : '';
    let GoodName = value.GoodCategory ? value.GoodCategory.GoodsCategoryName : '';
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên chi phí định mức</Label>
                <Input type="text" disabled defaultValue={value.StandardFee ? value.StandardFee.FeeName : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Hình thức hàng</Label>
                <Input type="text" disabled defaultValue={value.Type ? value.Type.Type : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Hình thức vận chuyển hàng </Label>
                <Input type="text" disabled defaultValue={value.TruckingType ? value.TruckingType.TruckingType : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            {' '}
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên hàng</Label>
                <Input type="text" disabled defaultValue={GoodName} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Đơn vị tính</Label>
                <Input type="text" disabled defaultValue={value.Unit ? value.Unit.UnitName : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Chi cục hải quan</Label>
                <Input type="text" disabled defaultValue={value.CustomBranch ? value.CustomBranch.CustomsBranch : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Đơn giá (VNĐ)</Label>
                <Input type="text" disabled defaultValue={UnitPrice} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Đơn giá (VNĐ)</Label>
                <Input type="text" disabled defaultValue={ContractUnitPrice} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="fieldDetail">Tên cảng</Label>
            <Input type="text" disabled defaultValue={value.Port ? value.Port.PortDepotName : ''} />
          </FormGroup>
          <FormGroup>
            <Label for="fieldDetail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note ? value.Note : ''} />
          </FormGroup>
        </Form>
        <Row>
          <Col>
            <FormGroup>
              <Label for="fieldDetail">Người tạo</Label>
              <Input type="text" disabled defaultValue={value.CreatedBy ? value.CreatedBy : ''} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="fieldDetail">Ngày tạo</Label>
              <Input
                type="datetime-local"
                disabled
                defaultValue={value.CreatedDate ? value.CreatedDate.slice(0, 19) : ''}
              />
            </FormGroup>
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label for="fieldDetail">Người sửa</Label>
              <Input type="text" disabled defaultValue={value.ModifiedBy ? value.ModifiedBy : ''} />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="fieldDetail">Ngày sửa</Label>
              <Input
                type="datetime-local"
                disabled
                defaultValue={value.ModifiedDate ? value.ModifiedDate.slice(0, 19) : ''}
              />
            </FormGroup>
          </Col>
        </Row>
      </div>
    );
  }
}

export default DetailForm;
