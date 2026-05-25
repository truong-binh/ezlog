import React from "react";
import { Col, Form, FormGroup, Input, Label,Row } from "reactstrap";
import { convertDateTime } from "commons/ValidateUtils";

class DetailForm extends React.Component {
  render() {
    const { value } = this.props;
    const Address = value.Address !== null ? value.Address : "";
    const City = value.City !== null ? " - " + value.City.CityName : "";
    const SubDistrict =
      value.SubDistrict !== null ? value.SubDistrict.SubDistrictName : "";
    const District =
      value.District !== null ? " - " + value.District.DistrictName : "";
    const LastName = value.LastName !== null ? value.LastName : "";
    const FirstName = value.FirstName !== null ? value.FirstName : "";
    const Other = value.City !== null && value.Address !== null ? " - " : " ";
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Họ tên</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={FirstName + " " + LastName}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Vị trí công việc</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.JobPosition !== null
                      ? value.JobPosition.JobPositionName
                      : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Mã nhân viên</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.EmployeeCode !== null ? value.EmployeeCode : ""
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Giới tính</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.Sex !== null ? value.Sex : ""}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày sinh</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={
                    value.DOB !== null ? value.DOB.slice(0, 10) : null
                  }
                />
              </FormGroup>
            </Col>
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
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số CMND</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.CitizenIdNo !== null ? value.CitizenIdNo : ""
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày cấp</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={
                    value.CitzenIdCardDate !== null
                      ? value.CitzenIdCardDate.slice(0, 10)
                      : null
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Nơi cấp</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.CitzenIdCardPlace !== null
                      ? value.CitzenIdCardPlace
                      : ""
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Hộp thư</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.Email !== null ? value.Email : ""}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Ngày bắt đầu làm việc</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={
                    value.StartingWorkDate !== null
                      ? value.StartingWorkDate.slice(0, 10)
                      : null
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Lương cơ bản (VNĐ)</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.BasicSalary !== null
                      ? value.BasicSalary.toLocaleString("it-IT")
                      : ""
                  }
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="exampleEmail">Địa chỉ</Label>
            <Input
              type="textarea"
              disabled
              defaultValue={Address + Other + SubDistrict + District + City}
            />
          </FormGroup>
          {value.DrivingLicenseNo !== null ? (
            <React.Fragment>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="exampleEmail">Số bằng lái xe</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={
                        value.DrivingLicenseNo !== null
                          ? value.DrivingLicenseNo
                          : ""
                      }
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="exampleEmail">Hạng</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={
                        value.DrivingLicenseClass !== null
                          ? value.DrivingLicenseClass
                          : ""
                      }
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="exampleEmail">Ngày cấp</Label>
                    <Input
                      type="date"
                      disabled
                      defaultValue={
                        value.DrivingLicenseDate !== null
                          ? value.DrivingLicenseDate.slice(0, 10)
                          : null
                      }
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="exampleEmail">Ngày hết hạn</Label>
                    <Input
                      type="date"
                      disabled
                      defaultValue={
                        value.DrivingLicenseExpirationDate !== null
                          ? value.DrivingLicenseExpirationDate.slice(0, 10)
                          : null
                      }
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="exampleEmail">Nơi cấp bằng lái xe</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={
                        value.DrivingLicensePlace !== null
                          ? value.DrivingLicensePlace
                          : ""
                      }
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="exampleEmail">Công ty vận tải</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={
                        value.TransportCompany !== null
                          ? value.TransportCompany.TransportCompany
                          : ""
                      }
                    />
                  </FormGroup>
                </Col>
              </Row>
            </React.Fragment>
          ) : null}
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
