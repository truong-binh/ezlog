import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên hãng tàu</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.ShippingLine !== null ? value.ShippingLine : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Viết tắt</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.Abbr !== null ? value.Abbr : ""}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="fieldDetail">Ghi chú</Label>
            <Input
              type="textarea"
              disabled
              defaultValue={value.note !== null ? value.Note : ""}
            />
          </FormGroup>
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
                  type="datetime-local"
                  disabled
                  defaultValue={value.CreatedDate.slice(0, 16)}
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
                  type="datetime-local"
                  disabled
                  defaultValue={value.ModifiedDate.slice(0, 16)}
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
