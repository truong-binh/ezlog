import React from 'react';
import { Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    // let TruckingType = value.TruckingType.TruckingType;
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Tên hàng hóa</Label>
                <Input type="text" disabled defaultValue={value.GoodsName ? value.GoodsName : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Loại hàng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.GoodsCategory ? value.GoodsCategory.GoodsCategoryName : ''}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Tỉ lệ kiểm</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.RatioQuantityId
                      ? value.RatioQuantityId === 1
                        ? value.Ratio
                          ? value.Ratio + '%'
                          : ''
                        : value.ContQuantity
                        ? value.ContQuantity
                        : ''
                      : ''
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          {/*<Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Hình thức</Label>
                <Input type="text" disabled defaultValue={value.GoodType === undefined ? "" : value.GoodType.Type} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Loại hàng</Label>
                <Input type="text" disabled defaultValue={TruckingType} />
              </FormGroup>
            </Col>
          </Row>*/}
          <FormGroup>
            <Label for="exampleEmail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note ? value.Note : ''} />
          </FormGroup>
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
        </Form>
      </div>
    );
  }
}

export default DetailForm;
