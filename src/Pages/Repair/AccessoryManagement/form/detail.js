import React from "react";
import { Col, Form, FormGroup, Input, Label, Row } from "reactstrap";
import { convertDateTime } from "commons/ValidateUtils";
// import { formatNumberToReadableString } from "../../../../commons/MathUtils";
class DetailForm extends React.Component {
  render() {
    const { value } = this.props;

    let Unit = value.UnitModel ? value.UnitModel.UnitName : "";
    // let price =
    //   value.Price !== undefined && value.Price !== null
    //     ? formatNumberToReadableString(value.Price)
    //     : "";
    // let RepairFee = value.RepairFee ? formatNumberToReadableString(value.RepairFee) : "";
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="accessorySerial">Mã phụ tùng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.SparePartCode}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="accessoryName">Tên phụ tùng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.SparePartName}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            
            {/* <Col>
              <FormGroup>
                <Label for="unit">Đơn vị tính</Label>
                <Input type="text" disabled defaultValue={Unit} />
              </FormGroup>
            </Col> */}
            {/* <Col>
              <FormGroup>
                <Label for="origination">Xuất xứ</Label>
                <Input type="text" disabled defaultValue={value.Origination} />
              </FormGroup>
            </Col> */}
          </Row>
          <Row>
            {/* <Col>
              <FormGroup>
                <Label for="price">Đơn giá xuất</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.Price !== undefined && value.Price !== null
                      ? value.Price
                      : ""
                  }
                />
              </FormGroup>
            </Col> */}
             <Col>
              <FormGroup>
                <Label for="unit">Đơn vị tính</Label>
                <Input type="text" disabled defaultValue={Unit} />
              </FormGroup>
            </Col>
             <Col>
              <FormGroup>
                <Label for="residualAmount">Số lượng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.ResidualAmount}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="repairFee">Tiền sửa chữa</Label>
                <Input type="text" disabled defaultValue={value.RepairFee} />
              </FormGroup>
            </Col>
            {/* <Col>
              <FormGroup>
                <Label for="warrantyPeriod">Thời hạn bảo hành (ngày)</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.WarrantyPeriod}
                />
              </FormGroup>
            </Col> */}
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="note">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Ngày tạo</Label>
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
                <Label for="note">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Ngày sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value.ModifiedDate)}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="note">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note} />
          </FormGroup>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
