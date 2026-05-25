import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, CardBody, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { convertToNumber } from 'commons/formatedNumber';
import { formatNumberToReadableString, normalizeInputToReadableString } from 'commons/MathUtils';
import {
  composePlateNo,
  detectPointsOnRoutes,
  formatDateToDDMMYYHHmm,
  isEmptyArray,
  isNull,
  mapAddressNameWithPointType,
  mapValueToFieldReport,
  renderHeaderReportPrint,
  retrieveFormValues
} from 'commons/utils';
import { maxLength } from 'commons/ValidateType';
import {
  EQUIPMENT_INTERCHANGE_RECEIPT_PRINT_TYPES,
  IS_DELIVERY_POINT,
  IS_PACKING_POINT,
  IS_PICK_CONTAINER_POINT
} from 'const/common';
import { dataImg } from 'file/logo-image';
import moment from 'moment';
import { Field, reduxForm } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

import { styleExportFile } from './columRenderFile';

export const OilNormMoreDefault = 0.58;
export const ChargeNormDefault = '300,000';
const max15 = maxLength(15);
class PrintDriverPlan extends Component {
  componentDidMount() {
    if (!this.props.initialValues.OilNormMore) {
      this.props.change('OilNormMore', OilNormMoreDefault);
    }
    if (!this.props.initialValues.ChargeNorm) {
      this.props.change('ChargeNorm', ChargeNormDefault);
    }
  }

  onChangeTypeAndPrint = (typePrint) => {
    this.props.change('typePrint', typePrint);
    const formData = { ...this.props.formData, typePrint };
    this.props.onHandleSubmit(formData);
  };
  onChangeTypePrint = (e) => {
    this.props.change('typePrint', e.target.checked);
    if (e.target.checked) {
      const OilNormMore = this.props.initialValues.OilNormMore || OilNormMoreDefault;
      const ChargeNorm = this.props.initialValues.ChargeNorm || ChargeNormDefault;
      this.props.change('OilNormMore', OilNormMore);
      this.props.change('ChargeNorm', ChargeNorm);
    } else {
      this.props.change('OilNormMore', null);
      this.props.change('ChargeNorm', null);
    }
  };
  render() {
    const { submitting, pristine, invalid, onHandleSubmit } = this.props;
    return (
      <div>
        <CardBody>
          <Form onSubmit={this.props.handleSubmit(onHandleSubmit)}>
            <Row>
              <Col>
                <FormGroup>
                  <Label>Định mức dầu bổ sung</Label>
                  <Field
                    type="text"
                    validate={[max15]}
                    component={renderField}
                    name="OilNormMore"
                    normalize={(value) => normalizeInputToReadableString(value, false, true)}
                  />
                </FormGroup>
              </Col>
              <Col>
                <FormGroup>
                  <Label>Định mức phí</Label>
                  <Field
                    type="text"
                    validate={[max15]}
                    component={renderField}
                    name="ChargeNorm"
                    normalize={normalizeInputToReadableString}
                  />
                </FormGroup>
              </Col>
            </Row>
            <div className="float-right">
              <Button
                className="mt-2"
                color="info"
                onClick={() => this.onChangeTypeAndPrint(TYPE_NOT_VAT)}
                disabled={invalid || submitting}
              >
                <i className="fa fa-print" aria-hidden="true">
                  {' '}
                </i>
                &nbsp; In chưa VAT
              </Button>

              <>
                <Button
                  className="mt-2"
                  color="info"
                  onClick={() => this.onChangeTypeAndPrint(TYPE_INCLUDE_VAT)}
                  disabled={submitting || invalid}
                >
                  <i className="fa fa-print" aria-hidden="true">
                    {' '}
                  </i>
                  &nbsp; In có VAT
                </Button>
                <Button
                  className="mt-2"
                  color="success"
                  onClick={() => this.onChangeTypeAndPrint(0)}
                  disabled={submitting || invalid || pristine}
                >
                  <i className="fa fa-print" aria-hidden="true">
                    {' '}
                  </i>
                  &nbsp; Lưu
                </Button>
              </>
              <Button className="mt-2" color="secondary" onClick={() => this.props.handleCloseModal()}>
                <i className="fa fa-times"> </i>&nbsp; Đóng
              </Button>
            </div>
          </Form>
        </CardBody>
      </div>
    );
  }
}

const mapStateToProps = (state, props) => {
  const defaultValue = props.defaultValue;
  return {
    initialValues: {
      typePrint: 0,
      OilNormMore: defaultValue.Consignment?.OilNormMore,
      ChargeNorm: defaultValue.Consignment?.ChargeNorm
        ? formatNumberToReadableString(defaultValue.Consignment.ChargeNorm)
        : null,
      UsingVAT: true,
      Id: defaultValue.ConsignmentId
    },
    formData: retrieveFormValues(state, 'PrintDriverPlan')
  };
};
export default connect(
  mapStateToProps
  // mapDispatchToProps
)(
  reduxForm({
    form: 'PrintDriverPlan'
  })(PrintDriverPlan)
);

export const alignLeftCellTable = {
  colSpan: 1,
  alignment: 'left',
  width: { wpx: 150 },
  rowSpan: 1,
  _margin: null,
  _maxWidth: 150,
  _minWidth: 150
  // font: 'Times-Roman',
};
const alignCenterCellTable = {
  colSpan: 3,
  alignment: 'center',
  width: { wpx: 150 },
  rowSpan: 1,
  _margin: null,
  _maxWidth: 150,
  _minWidth: 150
  // font: 'Times New Roman',
};
const alignRightCellTable = {
  colSpan: 1,
  alignment: 'right',
  width: { wpx: 150 },
  rowSpan: 1,
  _margin: null,
  _maxWidth: 150,
  _minWidth: 150
};
export const boldStyle = {
  bold: true,
  fontSize: '11'
};

const TYPE_NOT_VAT = 1;
const TYPE_INCLUDE_VAT = 2;
export function createDataDocDefinitionDriverPlanType1(record, dataItems, payload, dataExtend) {
  const ChargeNorm = convertToNumber(payload?.ChargeNorm) || 0;
  const Date = record.DepartureDate ? moment(record.DepartureDate).format('DD') : '';
  const Month = record.DepartureDate ? moment(record.DepartureDate).format('MM') : '';
  const Year = record.DepartureDate ? moment(record.DepartureDate).format('YYYY') : '';
  const contNo =
    record.ContSerialNo1 && record.ContSerialNo2
      ? `${record?.ContSerialNo1?.ContSerialNo ?? ''}\n${record?.ContSerialNo2?.ContSerialNo ?? ''}`
      : record.ContSerialNo1?.ContSerialNo || record.ContSerialNo2?.ContSerialNo || '';
  const contType =
    record.ContSerialNo1 && record.ContSerialNo2
      ? `${record.ContSerialNo1.ContCategory?.Abbr}\n${record.ContSerialNo2.ContCategory?.Abbr}`
      : record.ContSerialNo1?.ContCategory?.Abbr || record.ContSerialNo2?.ContCategory?.Abbr || '';
  const Route = getAllRouteAddingFee(record?.ListAddingFee);
  const SemiTrailer = record.SemiTrailerInfo?.SemiTrailerNo || '';
  // const AdditionalOil = (record.Routes || []).reduce((sum, item) => sum + item.AdditionalOil, 0);
  const AdditionalOil = record?.AdditionalOil || null;
  // const Driver = record.Driver ? `${record.Driver?.FirstName} ${record.Driver?.LastName}` : '';
  const Driver = record?.Employee;
  const TractorTrailer = record.TractorTrailer
    ? `${record.TractorTrailer?.PrePlateNo ?? ''}-${record.TractorTrailer?.PlateNo ?? ''}`
    : '';
  const { typePrint = 0 } = payload;
  //start ticket amount
  const dataRoute = record.ListAddingFee.map((item) => (item.RelatedRoute ? item.RelatedRoute : item));
  const dataTicket = getDataTicket(dataRoute, record.TicketFee);
  const TravelAllowanceNotIncludeTicketAndOtherFee = record.LawFee + record.MealAllowance;

  const TotalMoney =
    (typePrint === TYPE_NOT_VAT ? TravelAllowanceNotIncludeTicketAndOtherFee : ChargeNorm) +
    record.TyreFee +
    record.TicketFee;
  // calculate  residualOil
  // const oilCalculate =
  //   dataDetail && dataDetail[0]
  //     ? dataDetail[0]?.TotalStandardOil - (dataDetail[0]?.PouredOil + dataDetail[0]?.OilRemain)
  //     : null;
  // const residualOil = oilCalculate !== null ? Math.round(oilCalculate * 10) / 10 : '';
  // contYard
  // const ContYard = dataDetail?.Consignment?.ContYard?.Address;
  // const ContainerYard = consignmentDetail?.ContYard?.Address ?? '';
  const AmountPaid = payload?.UsingVAT ? record.TicketFee + ChargeNorm + record.TyreFee : 0;
  const AmountPaidTable = [
    {
      text: 'Tổng đã chi từ lệnh 1',
      ...alignLeftCellTable,
      ...boldStyle
    },
    {
      text: AmountPaid ? formatNumberToReadableString(AmountPaid) + 'VNĐ' : '',
      ...alignRightCellTable,
      ...boldStyle
    }
  ];

  const RemainingAmountToBePaid = TotalMoney - AmountPaid;
  const RemainingAmountToBePaidTable = [
    {
      text: 'Còn phải chi',
      ...alignLeftCellTable,
      ...boldStyle
    },
    {
      text: RemainingAmountToBePaid ? formatNumberToReadableString(RemainingAmountToBePaid) + 'VNĐ' : '',
      ...alignRightCellTable,
      ...boldStyle
    }
  ];
  const ChargeNormTable = [
    {
      text: 'Phí định mức',
      ...alignLeftCellTable,
      ...boldStyle
    },
    {
      text: payload?.ChargeNorm ? formatNumberToReadableString(payload?.ChargeNorm) + 'VNĐ' : '',
      ...alignRightCellTable
    }
  ];
  const DistanceTotal = (record.LoadDistance || 0) + (record.NonLoadDistance || 0);

  const ChargeNotIncludeVATUsingVAT =
    typePrint === TYPE_INCLUDE_VAT ? null : [...RemainingAmountToBePaidTable, ...AmountPaidTable];
  const chargeTravel = [
    {
      text: 'Phí đi đường',
      ...alignLeftCellTable,
      ...boldStyle
    },
    {
      text: TravelAllowanceNotIncludeTicketAndOtherFee
        ? formatNumberToReadableString(TravelAllowanceNotIncludeTicketAndOtherFee) + 'VNĐ'
        : '',
      ...alignRightCellTable
    }
  ];
  const ChargeNormOrTravelCharge = typePrint === TYPE_INCLUDE_VAT ? ChargeNormTable : chargeTravel;
  const TotalMoneyTable = [
    {
      text: 'Tổng chi phí',
      ...alignLeftCellTable,
      ...boldStyle
    },
    {
      text: formatNumberToReadableString(TotalMoney) + 'VNĐ',
      ...alignCenterCellTable,
      ...boldStyle
    }
  ];
  const GroupCharge = ChargeNotIncludeVATUsingVAT ? [ChargeNotIncludeVATUsingVAT, TotalMoneyTable] : [TotalMoneyTable];
  const index = record.index && record.index < 10 ? `0${record.index}` : record.index;
  const DriverPlanCode =
    (typePrint === TYPE_INCLUDE_VAT ? 'Số: ' : 'Nội bộ số: ') + record.DriverPlanCode + ' lệnh số ' + index;
  const StandardOil =
    typePrint === TYPE_NOT_VAT
      ? Math.round(record.StandardOil - record.AdditionalOil)
      : Math.round(record.StandardOil - record.AdditionalOil + payload?.OilNormMore * DistanceTotal || 0);
  const dauTieuHao = Math.round(payload.OilNormMore * DistanceTotal);
  let content = [
    renderHeaderReportPrint(dataItems, dataImg),
    { text: 'LỆNH ĐIỀU XE ', style: 'header' },
    { text: DriverPlanCode, style: 'subtitle' },
    // ...subheader,
    {
      text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
      alignment: 'center',
      margin: [0, 2, 0, 0],
      italics: true,
      fontSize: 9
    },
    {
      style: 'tableExample',
      table: {
        widths: ['30%', '33%', '*', '17%'],
        body: [
          [
            {
              text: 'Tên lái xe',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: Driver,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: 'Giấy phép lái xe',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `${record.Driver?.DrivingLicenseNo ?? ''}`,
              ...alignRightCellTable
            }
          ],
          [
            {
              text: 'Số xe',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: TractorTrailer,
              ...alignLeftCellTable
            },
            {
              text: 'Số mooc',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: SemiTrailer,
              ...alignRightCellTable
            }
          ],
          [
            {
              text: 'Loại xe',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: record?.TractorTrailer?.VehicleCategory?.VehicleName ?? '',
              ...alignLeftCellTable
            },
            {
              text: 'Số KM',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: DistanceTotal,
              ...alignRightCellTable
            }
          ],
          [
            {
              text: 'Tuyến đường',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: Route,
              ...alignCenterCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Tên chủ hàng',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: record?.Consignment?.Customer?.CustomerName,
              ...alignCenterCellTable,
              ...boldStyle
            }
          ],
          // [
          //   {
          //     text: 'Nơi lấy vỏ/Nơi hạ vỏ',
          //     ...alignLeftCellTable
          //   },
          //   {
          //     text: ContainerYard,
          //     ...alignCenterCellTable
          //   }
          // ],
          [
            {
              text: 'Tên hàng',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: record?.Consignment?.GoodCategory?.GoodsCategoryName ?? '',
              ...alignRightCellTable
            },
            {
              // text: 'Ngày vận chuyển',
              text: '',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              // text: record.DepartureDate ? moment(record.DepartureDate).format('DD/MM/YYYY') : '',
              text: '',
              ...alignRightCellTable
            }
          ],
          [
            {
              text: 'Số cont',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: contNo,
              ...alignRightCellTable,
              ...boldStyle
            },
            {
              text: 'Loại cont',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: contType,
              ...alignRightCellTable
            }
          ],
          [
            {
              text: typePrint === TYPE_NOT_VAT ? 'Dầu khoán' : 'Dầu tiêu hao',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: typePrint === TYPE_NOT_VAT ? StandardOil : dauTieuHao,
              ...alignRightCellTable
            },
            {
              text: 'Dầu bổ sung',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: Math.round(AdditionalOil),
              ...alignRightCellTable
            }
          ],
          [
            {
              text: 'Dầu bơm ngoài',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              // text: dataDetail && dataDetail[0] ? dataDetail[0]?.FuelIsNearest?.FuelAmount ?? '' : '',
              // text: typePrint === TYPE_NOT_VAT ? StandardOil : '',
              text: 0,
              ...alignRightCellTable
            },
            {
              text: 'Dầu còn được bơm',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              // text: residualOil || '',
              text: Math.round((typePrint === TYPE_NOT_VAT ? StandardOil : dauTieuHao) + AdditionalOil),
              ...alignRightCellTable
            }
          ],
          ...dataTicket,
          [
            ...ChargeNormOrTravelCharge,
            {
              text: 'Chi phí phát sinh',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: record.TyreFee ? formatNumberToReadableString(record.TyreFee) + 'VNĐ' : '',
              ...alignRightCellTable
            }
          ],
          ...GroupCharge,
          [
            {
              text: 'Ghi chú',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: record.Note,
              ...alignCenterCellTable
            }
          ]
        ]
      }
    },
    // {
    //   text: '.........., ngày ..... tháng ..... năm 20.....',
    //   style: 'author'
    // },
    {
      columns: [
        {
          width: '50%',
          text: '',
          alignment: 'left'
        },
        {
          width: '*',
          text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
          alignment: 'center',
          margin: [0, 2, 0, 0],
          italics: true,
          fontSize: 9
        }
      ]
    },
    {
      margin: [0, 2, 0, 0],
      style: 'sign',
      columns: [
        {
          width: '25%',
          text: 'Người nhận tiền',
          alignment: 'center'
        },
        {
          width: '25%',
          text: 'Người lập',
          alignment: 'center'
        },
        {
          width: '*',
          text: 'Thủ trưởng đơn vị',
          alignment: 'center'
        }
      ],
      columnGap: 10
    },
    {
      margin: [0, 2, 0, 0],
      // style: 'sign',
      columns: [
        {
          width: '25%',
          text: '(Ký, họ tên)',
          alignment: 'center',
          italics: true,
          fontSize: 8
        },
        {
          width: '25%',
          // text: dataExtend?.employee || '' ,
          text: '(Ký, họ tên)',
          alignment: 'center',
          italics: true,
          fontSize: 8
        },
        {
          width: '*',
          text: '',
          alignment: 'center',
          italics: true,
          fontSize: 8
        }
      ],
      columnGap: 10
    }
  ];

  const stamp = dataExtend.stampDataUrl
    ? {
        image: dataExtend.stampDataUrl,
        fit: [160, 160],
        margin: [0, -16, 0, 0],
        alignment: 'right',
        pageBreak: dataExtend?.pageBreakAfter ? 'after' : ''
      }
    : {
        width: '*',
        text: '',
        alignment: 'center',
        pageBreak: dataExtend?.pageBreakAfter ? 'after' : ''
      };
  const receivingDate = record.ReceivingTravelFeeDate
    ? moment(record.ReceivingTravelFeeDate).format('HH:mm DD/MM/yyyy')
    : '';
  const driverSign = record.HasReceivedTravelFee ? (receivingDate ? `${receivingDate} \n${Driver}` : Driver) : '';
  const sign = dataExtend.stampDataUrl
    ? [
        {
          margin: [0, 5, 0, 0],
          // style: 'sign',
          columns: [
            {
              width: '25%',
              text: driverSign,
              alignment: 'center',
              italics: true,
              fontSize: 8,
              margin: [0, 50, 0, 0]
            },
            {
              width: '25%',
              text: dataExtend?.employee || '',
              alignment: 'center',
              italics: false,
              fontSize: 8,
              margin: [0, 50, 0, 0],
              bold: true
            },
            stamp
          ]
        }
      ]
    : null;

  const result = [...content, sign];
  return result;
}

export function createDocDefinitionDriverPlan(record, dataItems, payload, dataExtend) {
  const content = createDataDocDefinitionDriverPlan(record, dataItems, payload, dataExtend);
  const docDefinition = {
    pageSize: 'A4',
    pageOrientation: 'portrait',
    content: content,
    styles: styleExportFile,
    pageMargins: [30, 30, 30, 0],
    defaultStyle: {
      // alignment: 'justify',
    }
  };
  return docDefinition;
}

export function createDataDocDefinitionDriverPlanType2(record, dataItems, payload, dataExtend) {
  const Seal = [record.ContSerialNo1, record.ContSerialNo2]
    .map((item) => item?.SealNo)
    .filter((item) => item)
    .join(',');
  const CutOffDate = record?.Consignment?.CutOffDate ? formatDateToDDMMYYHHmm(record?.Consignment?.CutOffDate) : '';
  const DemurrageDeadline = record?.Consignment?.DemurrageDeadline
    ? moment(record?.Consignment?.DemurrageDeadline).format('DD/MM/YYYY')
    : '';
  const ContainerReturnDeadline = record?.Consignment?.ContainerReturnDeadline
    ? moment(record?.Consignment?.ContainerReturnDeadline).format('DD/MM/YYYY')
    : '';
  const StorageDeadline = record?.Consignment?.StorageDeadline
    ? moment(record?.Consignment?.StorageDeadline).format('DD/MM/YYYY')
    : '';
  const GoodsTakingDate = record.Consignment.PackingDate
    ? moment(record.Consignment.PackingDate).format('DD/MM/YYYY')
    : record.GoodsTakingDate
    ? moment(record.GoodsTakingDate).format('DD/MM/YYYY')
    : '';
  // const GoodsTakingDate = record.Consignment.PackingDate
  //   ? moment(record.Consignment.PackingDate).format('DD/MM/YYYY')
  //   : '';
  const DeliveryDate = record.DeliveryDate ? moment(record.DeliveryDate).format('DD/MM/YYYY') : '';
  //   const DriverPlanCode =
  //     (typePrint === TYPE_INCLUDE_VAT ? 'Số: ' : 'Nội bộ số: ') + record.DriverPlanCode + ' lệnh số ' + index;
  const Date = record.DepartureDate ? moment(record.DepartureDate).format('DD') : '';
  const Month = record.DepartureDate ? moment(record.DepartureDate).format('MM') : '';
  const Year = record.DepartureDate ? moment(record.DepartureDate).format('YYYY') : '';
  const Driver = record?.Employee || '';
  const TransportCompany = record?.TransportCompany?.CustomerName || '';
  const Address = record?.TransportCompany?.Address || '';
  const DrivingLicenseNo = record?.DrivingLicenseNo || '';
  const TractorTrailer = composePlateNo(record?.TractorTrailer) || '';
  const SemiTrailer = record?.SemiTrailerInfo?.SemiTrailerNo || '';
  const Customer = record?.Consignment?.Customer?.CustomerName || '';
  const Route = getAllRouteAddingFee(record?.ListAddingFee);
  const DistanceTotal = (record.LoadDistance || 0) + (record.NonLoadDistance || 0);
  //   const dataPorts = dataExtend?.allAddressesById || {};
  //   lấy vỏ : yardCategory , ContainerYard
  // hạ vỏ : yardCategoryReturn, ContainerReturnYard
  // đóng hàng/ lấy hàng : portCategory, PortId
  // giao hàng/ hạ hàng :  DestinationId
  //   const { ContainerReturnYard, ContainerYard, PortId } = record.Consignment;
  //   const ContainerYardTxt = getPortAddress(dataPorts, ContainerYard);
  //   const Port = getPortAddress(dataPorts, PortId);
  //   const ContainerReturnYardTxt = getPortAddress(dataPorts, ContainerReturnYard);
  const pointDetected = detectPointsOnRoutes(record?.ListAddingFee, {
    consignmentGoodTypeId: record?.Consignment?.ConsignmentGoodsTypeId
  });
  const ContainerYardTxt = mapAddressNameWithPointType(pointDetected, IS_PACKING_POINT);
  const Port = mapAddressNameWithPointType(pointDetected, IS_DELIVERY_POINT);
  const ContainerReturnYardTxt = mapAddressNameWithPointType(pointDetected, IS_PICK_CONTAINER_POINT);
  // thông tin cont
  const contNo =
    record.ContSerialNo1 && record.ContSerialNo2
      ? `${record?.ContSerialNo1?.ContSerialNo ?? ''}\n${record?.ContSerialNo2?.ContSerialNo ?? ''}`
      : record.ContSerialNo1?.ContSerialNo || record.ContSerialNo2?.ContSerialNo || '';
  const contType =
    record.ContSerialNo1 && record.ContSerialNo2
      ? `${record.ContSerialNo1.ContCategory?.Abbr}\n${record.ContSerialNo2.ContCategory?.Abbr}`
      : record.ContSerialNo1?.ContCategory?.Abbr || record.ContSerialNo2?.ContCategory?.Abbr || '';
  // loại hàng
  const Good = record?.Consignment?.Goods?.GoodsName ?? '';
  const BillBookingNo = record?.Consignment?.BillBookingNo || '';
  const CustomsDeclarationNo = record?.Consignment?.CustomsDeclarationNo || '';
  const content = [
    renderHeaderReportPrint(dataItems, dataImg),
    { text: 'LỆNH ĐIỀU XE ', style: 'header' },
    // { text: DriverPlanCode, style: 'subtitle' },
    { text: `Mã lô: ${record?.Consignment?.ConsignmentCode || ''}`, style: 'subtitle' },
    // ...subheader,
    {
      text: `Ngày ${Date} tháng ${Month} năm ${Year}`,
      alignment: 'center',
      margin: [0, 5, 0, 20],
      italics: true,
      fontSize: 9
    },
    {
      style: 'tableExample',
      table: {
        widths: ['50%', '50%'],
        heights: 20,
        body: [
          [
            {
              text: `Đơn vị vận tải: ${TransportCompany}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Địa chỉ: ${Address}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: `Tên lái xe: ${Driver}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Giấy phép lái xe: ${DrivingLicenseNo}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: `Số xe: ${TractorTrailer}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Số mooc: ${SemiTrailer}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: `Tên chủ hàng: ${Customer}`,
              ...alignLeftCellTable,
              ...boldStyle,
              colSpan: 2
            }
          ],
          [
            {
              text: `Tuyến đường: ${Route}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Số KM: ${DistanceTotal}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Nơi lấy hàng/ đóng hàng',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: ContainerYardTxt,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Điểm giao hàng/hạ hàng: ',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: Port,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Nơi hạ vỏ/ lấy vỏ: ',
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: ContainerReturnYardTxt,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Tên hàng: ' + Good,
              ...alignLeftCellTable,
              ...boldStyle,
              colSpan: 2
            }
          ],
          [
            {
              text: 'Số cont: ' + contNo,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: 'Loại cont: ' + contType,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Số bill/booking: ' + BillBookingNo,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Số seal: ${Seal}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: `Thời gian đóng hàng: ${GoodsTakingDate}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Thời gian cắt máng: ${CutOffDate}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: `Thời gian trả hàng: ${DeliveryDate}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: 'Số tờ khai: ' + CustomsDeclarationNo,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: `Lưu cont: ${DemurrageDeadline}`,
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Lưu bãi: ${StorageDeadline}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ],
          [
            {
              text: 'Lưu ý: ' + (record?.TruckingNote || ''),
              ...alignLeftCellTable,
              ...boldStyle
            },
            {
              text: `Lưu vỏ: ${ContainerReturnDeadline}`,
              ...alignLeftCellTable,
              ...boldStyle
            }
          ]
        ]
      }
    },
    {
      margin: [0, 50, 0, 0],
      // style: 'sign',
      columns: [
        {
          width: '33%',
          text: 'Người nhận hàng',
          alignment: 'center',
          italics: true,
          fontSize: 10
        },
        {
          width: '33%',
          // text: dataExtend?.employee || '' ,
          text: 'Chữ ký ANGS',
          alignment: 'center',
          italics: true,
          fontSize: 10
        },
        {
          width: '33%',
          text: 'Người lập',
          alignment: 'center',
          italics: true,
          fontSize: 10,
          pageBreak: dataExtend?.pageBreakAfter ? 'after' : ''
        }
      ],
      columnGap: 10
    }
  ];
  return content;
}

export function createDataDocDefinitionDriverPlan(record, dataItems, payload, dataExtend) {
  const optionsSettingTypePrint = Number(mapValueToFieldReport(dataItems, 'Equipment_Interchange Receipt_Print_Type'));
  switch (optionsSettingTypePrint) {
    case EQUIPMENT_INTERCHANGE_RECEIPT_PRINT_TYPES.LAMSON:
      return createDataDocDefinitionDriverPlanType1(record, dataItems, payload, dataExtend);
    case EQUIPMENT_INTERCHANGE_RECEIPT_PRINT_TYPES.ANTIN:
      return createDataDocDefinitionDriverPlanType2(record, dataItems, payload, dataExtend);
    default:
      return createDataDocDefinitionDriverPlanType1(record, dataItems, payload, dataExtend);
  }
}

export function createMultiDocDefinitionDriverPlan(records, dataItems, dataExtend) {
  const amountPageBreak = records.length - 1;
  const content = records.map((item, index) => {
    const dataExtendPrintNotVat = {
      ...dataExtend,
      pageBreakAfter: (dataExtend.pageBreakAfter && index < amountPageBreak) || item.Consignment.Vat
    };
    // not vat
    const payloadNotVat = {
      typePrint: TYPE_NOT_VAT,
      OilNormMore: item.Consignment.OilNormMore || OilNormMoreDefault,
      ChargeNorm: item.Consignment.ChargeNorm || ChargeNormDefault,
      UsingVAT: true
    };
    const contentNotVat = createDataDocDefinitionDriverPlan(item, dataItems, payloadNotVat, dataExtendPrintNotVat);
    //vat
    const dataExtendPrintVat = {
      ...dataExtend,
      pageBreakAfter: dataExtend.pageBreakAfter && index < amountPageBreak
    };
    let contentVat = [];
    const optionsSettingTypePrint = Number(
      mapValueToFieldReport(dataItems, 'Equipment_Interchange Receipt_Print_Type')
    );
    if (item.Consignment.Vat && optionsSettingTypePrint !== 2) {
      const payloadVat = {
        typePrint: TYPE_INCLUDE_VAT,
        OilNormMore: item.Consignment.OilNormMore || OilNormMoreDefault,
        ChargeNorm: item.Consignment.ChargeNorm || ChargeNormDefault,
        UsingVAT: true
      };
      contentVat = createDataDocDefinitionDriverPlan(item, dataItems, payloadVat, dataExtendPrintVat);
    }
    return item.Consignment.Vat ? [...contentNotVat, ...contentVat] : contentNotVat;
  });
  const docDefinition = {
    pageSize: 'A4',
    pageOrientation: 'portrait',
    content: content,
    styles: styleExportFile,
    pageMargins: [30, 30, 30, 0],
    defaultStyle: {
      // alignment: 'justify',
    }
  };
  return docDefinition;
}
const getDataTicket = (dataRoute, TicketFee) => {
  const TicketFeeFormat = TicketFee ? formatNumberToReadableString(TicketFee) + 'VNĐ' : '';
  const TicketInfo = [];
  dataRoute.forEach((item) => {
    // get ticket array
    const tickets = item.Note ? item.Note.split(';') : [];
    // process each data raw
    tickets.forEach((ticket) => {
      // split a ticket info to array
      let dataInfo = ticket.split('-');
      // trim string info
      dataInfo = dataInfo.reduce((arr, itemInfo) => [...arr, itemInfo.trim()], []);
      // check if the format is correct
      // the second and third element must be number
      const isTrueFormat =
        Array.isArray(dataInfo) &&
        dataInfo.length === 3 &&
        convertToNumber(dataInfo[1]) &&
        convertToNumber(dataInfo[2]);
      if (isTrueFormat) {
        dataInfo[1] = formatNumberToReadableString(dataInfo[1]);
        dataInfo[2] = formatNumberToReadableString(dataInfo[2]);
        TicketInfo.push(dataInfo);
      } else {
        TicketInfo.push(ticket);
      }
    });
  });
  // calculate the number of ticket in the correct format
  const TicketAmount = TicketInfo.reduce(
    (sum, infos) => (Array.isArray(infos) ? sum + convertToNumber(infos[1]) : sum),
    0
  );
  const dataTicketAmount = [
    [
      {
        text: 'Số lượng vé cầu đường',
        ...alignLeftCellTable,
        ...boldStyle
      },
      {
        text: formatNumberToReadableString(TicketAmount),
        ...alignRightCellTable
      },
      {
        text: 'Tiền vé',
        ...alignLeftCellTable,
        ...boldStyle
      },
      {
        text: TicketFeeFormat,
        ...alignRightCellTable
      }
    ]
  ];

  TicketInfo.forEach((ticket) => {
    const isTrueFomat = Array.isArray(ticket);
    if (isTrueFomat) {
      dataTicketAmount.push([
        {
          text: ticket[0],
          ...alignLeftCellTable,
          colSpan: 2
        },
        {
          text: '',
          ...alignRightCellTable
        },
        {
          text: ticket[1],
          ...alignRightCellTable
        },
        {
          text: ticket[2],
          ...alignLeftCellTable
        }
      ]);
    } else {
      dataTicketAmount.push([
        {
          text: ticket,
          ...alignLeftCellTable,
          colSpan: 4
        },
        {
          text: '',
          ...alignRightCellTable
        },
        {
          text: '',
          ...alignRightCellTable
        },
        {
          text: '',
          ...alignLeftCellTable
        }
      ]);
    }
  });
  return dataTicketAmount;
  //end ticket amount
};

function getAddingFee(addingfee) {
  if (isNull(addingfee) || isEmptyArray(addingfee)) return [];
  const fees = addingfee.filter((el) => {
    return !el.IsCancel;
  });
  return fees;
}

export function getRouteByAddingFee(addingfee, StartingPointField = 'Address', DestinationField = 'Address') {
  const list = getAddingFee(addingfee);
  if (isEmptyArray(list)) {
    return '';
  } else {
    return findRoute(list, StartingPointField, DestinationField);
  }
}

function getAllRouteAddingFee(addingfee) {
  const list = getAddingFee(addingfee);
  let route = '';
  if (isEmptyArray(list)) {
    route = '';
  } else {
    route = findRoute(list, 'RelatedAddress');
  }
  if (list.length > 2) {
    for (let i = 1; i < list.length - 1; i++) {
      route += '\n' + 'Chuyển điểm: ' + getRouteName(list[i]);
    }
  }
  return route;
}

function findRoute(routes, StartingPointField = 'Address', DestinationField = 'Address') {
  const routesId = routes.map((el) => el.Id);
  const minId = Math.min(...routesId);
  const route = routes.find((el) => {
    return el.Id === minId;
  });
  return getRouteName(route, StartingPointField, DestinationField);
}

function getRouteName(routes, StartingPointField = 'Address', DestinationField = 'Address') {
  const startRelate =
    routes?.StartingPoint && routes?.StartingPoint[StartingPointField] ? routes?.StartingPoint[StartingPointField] : '';
  const start = startRelate || routes?.StartingPoint?.Address || '';
  const endRelate =
    routes?.Destination && routes?.Destination[DestinationField] ? routes?.Destination[DestinationField] : '';
  const end = endRelate || routes?.Destination?.Address || '';
  const route = start + '-' + end;
  return route;
}

// function getPortAddress(data, id) {
//   return data[id]?.Address || '';
// }
