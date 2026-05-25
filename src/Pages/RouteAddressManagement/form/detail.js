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
                <Input type="text" disabled defaultValue={value.Address} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CreatedBy">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="CreatedDate">Ngày tạo</Label>
                <Input
                  type="datetime-local"
                  disabled
                  defaultValue={
                    value.CreatedDate ? value.CreatedDate.slice(0, 19) : ""
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="ModifiedBy">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="ModifiedDate">Ngày sửa</Label>
                <Input
                  type="datetime-local"
                  disabled
                  defaultValue={
                    value.ModifiedDate ? value.ModifiedDate.slice(0, 19) : ""
                  }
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
