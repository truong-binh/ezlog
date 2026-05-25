import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";
import { convertDateTime } from "commons/ValidateUtils";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Tên công ty</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.TransportCompany ? value.TransportCompany : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Viết tắt</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.Abbr !== null ? value.Abbr : ""}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số điện thoại</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.PhoneNumber !== null ? value.PhoneNumber : ""
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="exampleEmail">Ghi chú</Label>
            <Input
              type="textarea"
              disabled
              defaultValue={value.Note !== null ? value.Note : ""}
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
