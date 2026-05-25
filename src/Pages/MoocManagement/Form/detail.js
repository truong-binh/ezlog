import React from 'react';
import { Col, Form, FormGroup, Input, Label,Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { convertDateTime } from 'commons/ValidateUtils';
// import { formatNumberToReadableString } from "../../../commons/MathUtils";

class DetailForm extends React.Component {
  getTKCPWeight = (data) => {
    let listWeight = data.split('/')
    listWeight = listWeight.map((item)=>{
      return formatNumberToReadableString(item)
    })
    return listWeight[0] + '/' + listWeight[1]
  }
  render() {
    const value = this.props.detailData;
    // let RoadCharge = value.RoadCharge
    //   ? formatNumberToReadableString(value.RoadCharge)
    //   : null;
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số mooc</Label>
                <Input type="text" disabled defaultValue={value.SemiTrailerNo ? value.SemiTrailerNo : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số đăng kí</Label>
                <Input type="text" disabled defaultValue={value.RegistrationNo ? value.RegistrationNo : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Hạn đăng kiểm</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={value.RegistryExpirationDate ? value.RegistryExpirationDate.slice(0, 10) : null}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Hạn lưu hành</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={value.CirculationExpirationDate ? value.CirculationExpirationDate.slice(0, 10) : null}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Loại Rơ mooc</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.SemiTrailerCategory ? value.SemiTrailerCategory.SemiTrailerCategoryName : ''}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Khối lượng Rơ mooc</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value?.SemiLoad ? formatNumberToReadableString(value.SemiLoad) : ''}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label>Khối lượng hàng CC theo TK/CP TGGT:</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.GoodsWeight !== null && value.GoodsWeight !== undefined
                      ? this.getTKCPWeight(value.GoodsWeight)
                      : ''
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label>Khối lượng toàn bộ theo TK/CP TGGT:</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.OverallWeight !== null && value.OverallWeight !== undefined
                      ? this.getTKCPWeight(value.OverallWeight)
                      : ''
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          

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
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value.CreatedDate ? value.CreatedDate : '')}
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
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value.ModifiedDate ? value.ModifiedDate : '')}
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
