import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    let UnitPrice =
      value.UnitPrice !== null ? value.UnitPrice.toLocaleString("it-IT") : "";
    let CreatedDate = value.CreatedDate.slice(0, 10);
    let ModifiedDate =
      value.ModifiedDate !== null ? value.ModifiedDate.slice(0, 10) : "";
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="categoryShip">Hãng tàu</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.ShippingLine !== null
                      ? value.ShippingLine.ShippingLine
                      : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="categoryContainer">Loại Container</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.ContCategory !== null
                      ? value.ContCategory.ContCategoryName
                      : ""
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="price">Loại hàng </Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.GoodsCategory
                      ? value.GoodsCategory.GoodsCategoryName
                      : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="price">Giá (VNĐ) </Label>
                <Input type="text" disabled defaultValue={UnitPrice} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="note">Ghi chú</Label>
            <Input
              type="textarea"
              disabled
              defaultValue={value.Note !== null ? value.Note : ""}
            />
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="price">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="price">Ngày tạo</Label>
                <Input type="date" disabled defaultValue={CreatedDate} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="price">Người sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.ModifiedBy !== null ? value.ModifiedBy : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="price">Ngày sửa</Label>
                <Input type="date" disabled defaultValue={ModifiedDate} />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
