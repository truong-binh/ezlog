import React from 'react';
import { Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { checkFieldDisplayForm } from 'commons/normSetting';
import { parseFormulasStringToArray } from 'commons/utils';
import { convertDateTime } from 'commons/ValidateUtils';
import {
  FIELD_NORM_CAR,
  FIELD_NORM_CUSTOMER,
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
  FIELD_NORM_WIDTH
} from 'const/common';

class DetailForm extends React.Component {
  // shouldComponentUpdate(nextProps, nextState) {
  //   const isRender =
  //     nextProps.value !== this.props.value || nextProps.columnsFormulasProps !== this.props.columnsFormulasProps;

  //   return isRender;
  // }
  render() {
    const { value, columnsFormulasProps } = this.props;
    let realTransportFeePrice = value.RealTransportFeePrice ? value.RealTransportFeePrice.toLocaleString('it-IT') : 0;
    let contractTransportFeePrice = value.ContractTransportFeePrice
      ? value.ContractTransportFeePrice.toLocaleString('it-IT')
      : 0;

    const cont1 =
      value.ListTransportFeeContCategory && value.ListTransportFeeContCategory.length > 0
        ? value.ListTransportFeeContCategory[0].Abbr
        : '';
    const cont2 =
      value.ListTransportFeeContCategory && value.ListTransportFeeContCategory.length === 2
        ? ' ,' + value.ListTransportFeeContCategory[1].Abbr
        : '';

    const checkDisplayRoute = checkFieldDisplayForm(FIELD_NORM_ROUTE, 'required', columnsFormulasProps);
    const checkDisplayCar = checkFieldDisplayForm(FIELD_NORM_CAR, 'required', columnsFormulasProps);
    const checkDisplayIsNormLoad = checkFieldDisplayForm(FIELD_NORM_IS_LOAD, 'required', columnsFormulasProps);
    const checkDisplayDistance = checkFieldDisplayForm(FIELD_NORM_DISTANCE, 'required', columnsFormulasProps);
    const checkDisplayGoodType = checkFieldDisplayForm(FIELD_NORM_GOOD_TYPE, 'required', columnsFormulasProps);
    const checkDisplayMoock = checkFieldDisplayForm(FIELD_NORM_MOOC_TYPE, 'required', columnsFormulasProps);
    const checkDisplayPort = checkFieldDisplayForm(FIELD_NORM_PORT, 'required', columnsFormulasProps);
    const checkDisplayLength = checkFieldDisplayForm(FIELD_NORM_LENGTH, 'required', columnsFormulasProps);
    const checkDisplayWeight = checkFieldDisplayForm(FIELD_NORM_WEIGHT, 'required', columnsFormulasProps);
    const checkDisplayWeightPerPackage = checkFieldDisplayForm(
      FIELD_NORM_WEIGHT_PER_PACKAGE,
      'required',
      columnsFormulasProps
    );
    const checkDisplayTruckingType = checkFieldDisplayForm(FIELD_NORM_TRUCKING_TYPE, 'required', columnsFormulasProps);
    const checkDisplayHeight = checkFieldDisplayForm(FIELD_NORM_HEIGHT, 'required', columnsFormulasProps);
    const checkDisplayWidth = checkFieldDisplayForm(FIELD_NORM_WIDTH, 'required', columnsFormulasProps);
    const checkDisplayCustomer = checkFieldDisplayForm(FIELD_NORM_CUSTOMER, 'required', columnsFormulasProps);

    return (
      <div>
        {console.log(60)}
        <Form>
          <Row>
            {checkDisplayRoute ? (
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Tên tuyến đường</Label>
                  <Input type="text" disabled defaultValue={value.Route ? value.Route.RouteName : ''} />
                </FormGroup>
              </Col>
            ) : null}
          </Row>
          {checkDisplayCustomer ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="fieldDetail">Tên khách hàng</Label>
                  <Input type="text" disabled defaultValue={value.Customer ? value.Customer.CustomerName : ''} />
                </FormGroup>
              </Col>
            </Row>
          ) : null}

          {checkDisplayTruckingType ? (
            <React.Fragment>
              <FormGroup>
                <Label for="fieldDetail">Hình thức hàng</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.TruckingType !== null ? value.TruckingType.TruckingType : null}
                />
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
          {checkDisplayGoodType ? (
            <Row>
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
                <Label for="fieldDetail">Giá cước HĐ (VNĐ)</Label>
                <Input type="text" disabled defaultValue={contractTransportFeePrice} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="fieldDetail">Giá cước thanh toán (VNĐ)</Label>
                <Input type="text" disabled defaultValue={realTransportFeePrice} />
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
                <Input type="text" disabled defaultValue={convertDateTime(value.CreatedDate)} />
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
                <Input type="text" disabled defaultValue={convertDateTime(value.ModifiedDate)} />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </div>
    );
  }
}

export default DetailForm;
