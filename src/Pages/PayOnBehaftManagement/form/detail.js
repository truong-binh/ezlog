import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    let UnitPrice = value.UnitPrice ? value.UnitPrice.toLocaleString("it-IT") : null;
    let ContractUnitPrice = value.ContractUnitPrice ? value.ContractUnitPrice.toLocaleString("it-IT") : null;
    let CreatedDate =
      value.CreatedDate !== null ? value.CreatedDate.slice(0, 10) : "";
    let ModifiedDate =
      value.ModifiedDate !== null ? value.ModifiedDate.slice(0, 10) : "";
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên chi phí trả hộ</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.StandardFee !== null ? value.StandardFee.FeeName : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Đơn vị tính</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.Unit === undefined ? "" : value.Unit.UnitName
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Loại cảng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.PortCategory === undefined
                      ? ""
                      : value.PortCategory.PortCategoryName
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên cảng / Depot </Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.PortDepot === undefined
                      ? ""
                      : value.PortDepot.PortDepotName
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Đơn giá thanh toán(VNĐ)</Label>
                <Input type="text" disabled defaultValue={UnitPrice} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
                <Label for="fieldDetail">Đơn giá hợp đồng(VNĐ)</Label>
                <Input type="text" disabled defaultValue={ContractUnitPrice} />
              </FormGroup>
          <FormGroup>
            <Label for="fieldDetail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note} />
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
                <Input type="date" disabled defaultValue={CreatedDate} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Người sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={ModifiedDate !== null ? value.ModifiedBy : ""}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Ngày sửa</Label>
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
