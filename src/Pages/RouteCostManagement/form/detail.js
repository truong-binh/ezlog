import React from 'react';
import { Col, Form, FormGroup, Input, Label,Row } from 'reactstrap';
import { formatCurrency } from 'commons/formatedNumber';
import { checkFieldDisplayForm } from 'commons/normSetting';
import { parseFormulasStringToArray } from 'commons/utils';
import { convertDateTime } from 'commons/ValidateUtils';
// import { formatNumberToReadableString } from "../../../commons/MathUtils";
import {
  FIELD_NORM_CAR,
  FIELD_NORM_DISTANCE,
  FIELD_NORM_GOOD_TYPE,
  FIELD_NORM_HEIGHT,
  FIELD_NORM_IS_LOAD,
  FIELD_NORM_LENGTH,
  FIELD_NORM_MOOC_TYPE,
  FIELD_NORM_PORT,
  FIELD_NORM_ROUTE,
  FIELD_NORM_TRUCKING_TYPE,
  FIELD_NORM_WEIGHT,
  FIELD_NORM_WEIGHT_PER_PACKAGE,
  FIELD_NORM_WIDTH} from 'const/common';
class DetailForm extends React.Component {
  render() {
    const { value, columsFomurlasProps } = this.props;
    const checkDisplayRoute = checkFieldDisplayForm(FIELD_NORM_ROUTE, 'required', columsFomurlasProps);
    const checkDisplayCar = checkFieldDisplayForm(FIELD_NORM_CAR, 'required', columsFomurlasProps);
    const checkDisplayIsNormLoad = checkFieldDisplayForm(FIELD_NORM_IS_LOAD, 'required', columsFomurlasProps);
    const checkDisplayDistance = checkFieldDisplayForm(FIELD_NORM_DISTANCE, 'required', columsFomurlasProps);
    const checkDisplayGoodType = checkFieldDisplayForm(FIELD_NORM_GOOD_TYPE, 'required', columsFomurlasProps);
    const checkDisplayMoock = checkFieldDisplayForm(FIELD_NORM_MOOC_TYPE, 'required', columsFomurlasProps);
    const checkDisplayPort = checkFieldDisplayForm(FIELD_NORM_PORT, 'required', columsFomurlasProps);
    const checkDisplayLength = checkFieldDisplayForm(FIELD_NORM_LENGTH, 'required', columsFomurlasProps);
    const checkDisplayWeight = checkFieldDisplayForm(FIELD_NORM_WEIGHT, 'required', columsFomurlasProps);
    const checkDisplayWeightPerPackage = checkFieldDisplayForm(
      FIELD_NORM_WEIGHT_PER_PACKAGE,
      'required',
      columsFomurlasProps
    );
    const checkDisplayTruckingType = checkFieldDisplayForm(FIELD_NORM_TRUCKING_TYPE, 'required', columsFomurlasProps);
    const checkDisplayHeight = checkFieldDisplayForm(FIELD_NORM_HEIGHT, 'required', columsFomurlasProps);
    const checkDisplayWidth = checkFieldDisplayForm(FIELD_NORM_WIDTH, 'required', columsFomurlasProps);

    const cont1 =
      value.ListTravelFeeContUnit && value.ListTravelFeeContUnit.length > 0 ? value.ListTravelFeeContUnit[0].Abbr : '';
    const cont2 =
      value.ListTravelFeeContUnit && value.ListTravelFeeContUnit.length === 2
        ? ' ,' + value.ListTravelFeeContUnit[1].Abbr
        : '';
    return (
      <div>
        <Form>
          {checkDisplayRoute ? (
            <FormGroup>
              <Label for="fieldDetail">Tên tuyến đường</Label>
              <Input type="text" disabled defaultValue={value.Route ? value.Route.RouteName : ''} />
            </FormGroup>
          ) : null}

          <Row>
            {checkDisplayGoodType ? (
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Loại hàng</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={value.GoodsCategory ? value.GoodsCategory.GoodsCategoryName : ''}
                  />
                </FormGroup>
              </Col>
            ) : null}
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tên hàng</Label>
                <Input type="text" disabled defaultValue={value.Goods ? value.Goods.GoodsName : ''} />
              </FormGroup>
            </Col>
          </Row>
          {checkDisplayTruckingType ? (
            <React.Fragment>
              <FormGroup>
                <Label for="fieldDetail">Hình thức hàng</Label>
                <Input type="text" disabled defaultValue={value.TruckingType ? value.TruckingType.TruckingType : ''} />
              </FormGroup>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="fieldDetail">Loại Cont</Label>
                    <Input type="text" disabled defaultValue={cont1 + cont2} />
                  </FormGroup>
                </Col>
              </Row>
            </React.Fragment>
          ) : null}
          {checkDisplayCar ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Số xe</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={
                      value.TractorTrailerInfo
                        ? value.TractorTrailerInfo.PrePlateNo + '-' + value.TractorTrailerInfo.PlateNo
                        : ''
                    }
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayMoock ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Loại mooc</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={value.SemiTrailerCategory ? value.SemiTrailerCategory.SemiTrailerCategoryName : ''}
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayPort ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Cảng</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={value.PortDepotInfo ? value.PortDepotInfo.PortDepotName : ''}
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayLength ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Chiều dài hàng</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={
                      value.Formula ? parseFormulasStringToArray(value.Formula, FIELD_NORM_LENGTH).join(',') : ''
                    }
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayWidth ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Chiều rộng hàng</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={
                      value.Formula ? parseFormulasStringToArray(value.Formula, FIELD_NORM_WIDTH).join(',') : ''
                    }
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayHeight ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Chiều cao hàng</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={
                      value.Formula ? parseFormulasStringToArray(value.Formula, FIELD_NORM_HEIGHT).join(',') : ''
                    }
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayWeightPerPackage ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Trọng lượng hàng theo kiện</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={
                      value.Formula
                        ? parseFormulasStringToArray(value.Formula, FIELD_NORM_WEIGHT_PER_PACKAGE).join(',')
                        : ''
                    }
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          {checkDisplayWeight ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Trọng lượng hàng</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={
                      value.Formula ? parseFormulasStringToArray(value.Formula, FIELD_NORM_WEIGHT).join(',') : ''
                    }
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}

          {checkDisplayIsNormLoad ? (
            <React.Fragment>
              <Row>
                <Col>
                  <Label for="fieldDetail">Trạng thái xe </Label>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup check className="radio">
                    <Label for="fieldDetail">Định mức không tải? </Label>
                    {value.IsLoad !== null && value.IsLoad !== undefined ? (
                      value.IsLoad === false ? (
                        <i className="fa fa-check" style={{ color: 'blue' }} aria-hidden="true"></i>
                      ) : null
                    ) : null}
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup check className="radio">
                    <Label for="fieldDetail1">Định mức có tải? </Label>
                    {value.IsLoad !== null && value.IsLoad !== undefined ? (
                      value.IsLoad === true ? (
                        <i className="fa fa-check" style={{ color: 'blue' }} aria-hidden="true"></i>
                      ) : null
                    ) : null}
                  </FormGroup>
                </Col>
              </Row>
            </React.Fragment>
          ) : null}

          {checkDisplayDistance ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Khoảng cách</Label>
                  <Input
                    type="text"
                    disabled
                    defaultValue={value.Formula ? parseFormulasStringToArray(value.Formula, 'Distance').join(',') : ''}
                  />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tiền vé</Label>
                <Input type="text" disabled defaultValue={formatCurrency(value.TicketFee)} />
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tiền ăn</Label>
                <Input type="text" disabled defaultValue={formatCurrency(value.MealAllowance)} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tiền làm lốp</Label>
                <Input type="text" disabled defaultValue={formatCurrency(value.TyreFee)} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tiền làm luật</Label>
                <Input type="text" disabled defaultValue={formatCurrency(value.LawFee)} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Chi phí khác</Label>
                <Input type="text" disabled defaultValue={formatCurrency(value.OtherFee)} />
              </FormGroup>
            </Col>

            <Col>
              <FormGroup>
                <Label for="fieldDetail">Tiền đường</Label>
                <Input type="text" disabled defaultValue={formatCurrency(value.TravelAllowance)} />
              </FormGroup>
            </Col>
          </Row>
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
                <Input type="text" disabled defaultValue={convertDateTime(value.CreatedDate)} />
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
                <Input type="text" disabled defaultValue={convertDateTime(value.ModifiedDate)} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="fieldDetail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note} />
          </FormGroup>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
