import React from 'react';
import { Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    // let PortDepotName =
    //   value.PortDepotId !== null && value.Port !== null
    //     ? value.Port.PortDepotName
    //     : "";
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Tên tuyến đường</Label>
                <Input type="text" disabled defaultValue={value.RouteName ? value.RouteName : ''} />
              </FormGroup>
            </Col>
            {/* <Col>
              <FormGroup>
                <Label for="exampleEmail">Cảng dỡ hàng</Label>
                <Input type="text" disabled defaultValue={PortDepotName} />
              </FormGroup>
           </Col>*/}
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Điểm đi</Label>
                <Input type="text" disabled defaultValue={value.StartingPoint ? value.StartingPoint.Address : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Điểm đến</Label>
                <Input type="text" disabled defaultValue={value.Destination ? value.Destination.Address : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Khoảng cách</Label>
                <Input type="text" disabled defaultValue={`${value.Distance ? value.Distance : ''} km`} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="exampleEmail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note ? value.Note : ''} />
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy ? value.CreatedBy : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày tạo</Label>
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
                <Label for="exampleEmail">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy ? value.ModifiedBy : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày sửa</Label>
                <Input
                  type="datetime-local"
                  disabled
                  defaultValue={value.ModifiedDate ? value.CreatedDate?.slice(0, 19) : ''}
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
