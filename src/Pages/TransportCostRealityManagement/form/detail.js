import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";
import { convertDateTime } from "commons/ValidateUtils";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    let UnitPrice = value.UnitPrice.toLocaleString("it-IT");
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên tuyến đường</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.Route !== null ? value.Route.RouteName : null
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên khách hàng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.Customer !== null ? value.Customer.CustomerName : null
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="fieldDetail">Hình thức hàng</Label>
            <Input
              type="text"
              disabled
              defaultValue={
                value.TruckingType !== null
                  ? value.TruckingType.TruckingType
                  : null
              }
            />
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Loại Cont</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.Container !== null
                      ? value.Container.ContCategoryName
                      : null
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Giá cước (VNĐ)</Label>
                <Input type="text" disabled defaultValue={UnitPrice} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="moocNumber">Ghi chú</Label>
                <Input type="textarea" disabled defaultValue={value.Note} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày tạo</Label>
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
                <Label for="exampleEmail">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày sửa</Label>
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
