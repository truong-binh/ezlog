import React from 'react';
import { Col, Form, FormGroup, Input, Label,Row } from 'reactstrap';
import { formatNumberToReadableString } from 'commons/MathUtils';
import { convertDateTime } from 'commons/ValidateUtils';

class DetailForm extends React.Component {
  getTKCPWeight = (data) => {
    if(!data) return null
    let listWeight = data.split('/')
    listWeight = listWeight.map((item)=>{
      return formatNumberToReadableString(item)
    })
    return listWeight[0] + '/' + listWeight[1]
  }
  render() {
    const { value } = this.props;
    let RoadCharge =
      value.RoadCharge !== null && value.RoadCharge !== undefined
        ? formatNumberToReadableString(value.RoadCharge)
        : null;
    let Driver = value.Driver ? value.Driver.FirstName + ' ' + value.Driver.LastName : '';
    let AssistantDriver = value.AssistantDriver
      ? value.AssistantDriver.FirstName + ' ' + value.AssistantDriver.LastName
      : '';
    let VehicleOperationStatus = value.VehicleOperationStatus ? value.VehicleOperationStatus.StatusName : '';
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carCategoryName">Tên loại xe</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.VehicleCategory !== null && value.VehicleCategory !== undefined
                      ? value.VehicleCategory.VehicleName
                      : ''
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="carCategoryName">Nhãn hiệu</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value?.BrandInfo?.BrandName
                  }
                />
              </FormGroup>
            </Col>
            {/* <Col>
              <FormGroup>
                <Label for="ownerName">Chủ xe</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.TransportCompany ? value.TransportCompany.CustomerName : ''}
                />
              </FormGroup>
            </Col> */}
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carCategoryName">Năm sản xuất</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.ManufactureYear !== null && value.ManufactureYear !== undefined
                      ? value.ManufactureYear
                      : ''
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="carCategoryName">Trọng lượng xe (kg)</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.TruckLoad !== null && value.TruckLoad !== undefined
                      ? formatNumberToReadableString(value.TruckLoad)
                      : ''
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="carCategoryName">Tải trọng/Khối lượng kéo (kg)</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={
                    value.StandardWeight !== null && value.StandardWeight !== undefined
                      ? formatNumberToReadableString(value.StandardWeight)
                      : ''
                  }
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
          <FormGroup>
            <Label for="ownerName">Chủ xe</Label>
            <Input
              type="text"
              disabled
              defaultValue={value.TransportCompany ? value.TransportCompany.CustomerName : ''}
            />
          </FormGroup>

          <Row>
            <Col>
              <FormGroup>
                <Label for="carCategoryName">Lái xe</Label>
                <Input type="text" disabled defaultValue={Driver} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="ownerName">Phụ xe</Label>
                <Input type="text" disabled defaultValue={AssistantDriver} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="carLicense">Số mã vùng</Label>
                <Input type="text" disabled defaultValue={value.PrePlateNo ? value.PrePlateNo : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="carLicense">Biển số xe</Label>
                <Input type="text" disabled defaultValue={value.PlateNo ? value.PlateNo : ''} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="EngineNo">Số máy</Label>
                <Input type="text" disabled defaultValue={value.EngineNo ? value.EngineNo : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="chassisNumber">Số khung</Label>
                <Input type="text" disabled defaultValue={value.VINNo ? value.VINNo : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="registryNumber">Số đăng ký</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.RegistrationNo ? value.RegistrationNo.slice(0, 10) : null}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="badgeExpiredate">Hạn phù hiệu</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={value.BadgeExpirationDate ? value.BadgeExpirationDate.slice(0, 10) : null}
                />
              </FormGroup>
            </Col>
            {/*<Col>
              <FormGroup>
                <Label for="registryExpireDate">Hạn đăng kiểm</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={value.RegistryExpirationDate ? value.RegistryExpirationDate.slice(0, 10) : null}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="circulateExpireDate">Hạn lưu hành</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={value.CirculationExpirationDate ? value.CirculationExpirationDate.slice(0, 10) : null}
                />
              </FormGroup>
            </Col>*/}
          </Row>
          {/*<Row>
            <Col>
              <FormGroup>
                <Label for="PDCPlaceOfPurchase">Nơi cấp bảo hiểm vật chất</Label>
                <Input type="text" disabled defaultValue={value.PDCPlaceOfPurchase ? value.PDCPlaceOfPurchase : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="PhysicalDamageCoverageExpDate">Hạn bảo hiểm vật chất</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={
                    value.PhysicalDamageCoverageExpDate ? value.PhysicalDamageCoverageExpDate.slice(0, 10) : ''
                  }
                />
              </FormGroup>
            </Col>
                </Row>*/}
          <Row>
            {/*<Col>
              <FormGroup>
                <Label for="localExpireDate">Hạn bảo hiểm trong nước</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={
                    value.DomesticInsuranceExpirationDate ? value.DomesticInsuranceExpirationDate.slice(0, 10) : ''
                  }
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="abroadExpireDate">Hạn bảo hiểm ngoài nước</Label>
                <Input
                  type="date"
                  disabled
                  defaultValue={
                    value.ForeignInsuranceExpirationDate ? value.ForeignInsuranceExpirationDate.slice(0, 10) : ''
                  }
                />
              </FormGroup>
                </Col>*/}
            <Col>
              <FormGroup>
                <Label for="roadFee">Phí đường bộ (VND)</Label>
                <Input type="text" disabled defaultValue={RoadCharge} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="moocNumber">Số mooc</Label>
                <Input type="text" disabled defaultValue={value.Romooc ? value.Romooc.SemiTrailerNo : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="OilCategoryId">Loại dầu</Label>
                <Input type="text" disabled defaultValue={value.OilCategory ? value.OilCategory.OilCategoryName : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="OperationStatus">Trạng thái hoạt động</Label>
                <Input type="text" disabled defaultValue={VehicleOperationStatus} />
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
          <Row>
            <Col>
              <FormGroup>
                <Label for="moocNumber">Ghi chú</Label>
                <Input type="textarea" disabled defaultValue={value.Note ? value.Note : ''} />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
