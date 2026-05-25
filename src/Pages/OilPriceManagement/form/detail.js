import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";
import { convertDateTime } from "commons/ValidateUtils";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    let UnitPrice = value.UnitPrice.toLocaleString("it-IT");
    let EffectiveDate =
      value.EffectiveDate !== null ? value.EffectiveDate.slice(0, 10) : "";

    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="oilCategory">Loại dầu</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.OilCategory === undefined
                      ? ""
                      : value.OilCategory.OilCategoryName
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="price">Đơn giá (VNĐ/Lít)</Label>
                <Input type="text" disabled defaultValue={UnitPrice} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="status">Trạng thái</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.StatusId === 1 ? "Áp dụng" : "Hết hạn"}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="applyDate">Ngày áp dụng</Label>
                <Input type="date" disabled defaultValue={EffectiveDate} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="status">Ghi chú</Label>
                <Input type="textarea" disabled defaultValue={value.Note} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Ngày tạo</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value.CreatedDate)}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Ngày sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value.ModifiedDate)}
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
