import React from 'react';
import { Col, Form, FormGroup, Input, Label,Row } from 'reactstrap';
import { convertDateTime } from 'commons/ValidateUtils';
class DetailForm extends React.Component {
  render() {
    const { value } = this.props;

    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên cảng / Deport / Kho CFS </Label>
                <Input type="text" disabled defaultValue={value.PortDepotName !== null ? value.PortDepotName : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Viết tắt</Label>
                <Input type="text" disabled defaultValue={value.Abbr !== null ? value.Abbr : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Loại cảng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.PortCategory !== null ? value.PortCategory.PortCategoryName : ''}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Chi cục hải quan </Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.CustomsBranch !== null ? value.CustomsBranch.Abbr : ''}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="fieldDetail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note !== null ? value.Note : ''} />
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
                  defaultValue={value.CreatedDate ? convertDateTime(value.CreatedDate) : null}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy !== null ? value.ModifiedBy : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Ngày sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.ModifiedDate ? convertDateTime(value.ModifiedDate) : null}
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
