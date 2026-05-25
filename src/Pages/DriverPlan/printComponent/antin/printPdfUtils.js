import { getDocBytemplate } from 'commons/export/pdf';
import {
  combinePlateNo,
  composeDriverName,
  detectPointsOnRoutes,
  formatDateToDDMMYYHHmm2,
  getPointsObjOnRoutes,
  mapValueToFieldReport
} from 'commons/utils';
import { TRUCKING_TYPE } from 'const/common';
import moment from 'moment';
const detectCont = (plan) => {
  const truckingType = plan?.Consignment?.TruckingTypeId;
  const consignmentGoodsTypeName = plan?.ConsignmentGoodsType?.ConsignmentGoodsType;
  const isTruckingCont = truckingType === TRUCKING_TYPE.CONT;
  if (!isTruckingCont) return '';
  const { ContSerialNo1: cont1, ContSerialNo2: cont2 } = plan;
  const containers = [cont1, cont2];
  let containerCategories = [];
  const categories = containers.map((el) => {
    const category = el?.ContCategory?.Abbr ?? null;
    return category;
  });

  const serialNos = containers.map((el) => {
    const serialNo = el?.ContSerialNo ?? null;
    const sealNo = el?.SealNo ?? null;
    let contSerialNo = null;
    if (serialNo && sealNo) {
      contSerialNo = [serialNo, sealNo].join('/');
    } else if (serialNo) {
      contSerialNo = serialNo;
    }
    return contSerialNo;
  });
  categories.forEach((el) => {
    const indexContainerExist = containerCategories.findIndex((cont) => cont.category === el);

    if (indexContainerExist > -1) {
      const containerShouldUpdate = containerCategories[indexContainerExist];
      const updateContainerExist = { ...containerShouldUpdate, quantity: containerShouldUpdate.quantity + 1 };
      let containerCopied = [...containerCategories];
      containerCopied.splice(indexContainerExist, 1, updateContainerExist);
      containerCategories = containerCopied;
    } else {
      containerCategories = [...containerCategories, { category: el, quantity: 1 }];
    }
  });
  const containerCategoriesResult =
    containerCategories
      .filter((item) => item.category !== null)
      .map((el) => `${el.category} x ${el.quantity}`)
      .join(',') + ` (${consignmentGoodsTypeName})`;
  return { containerCategoriesResult, serialNos: serialNos.join(',') };
};

const detectEstimateTime = (time) => {
  if (!time) return '';
  const hour = moment(time).format('HH:mm');
  const date = moment(time).format('DD/MM');
  return hour + ' NGÀY ' + date;
};

const fillDataDocument = (trucking, template) => {
  const { dataHeader } = trucking;
  const dataImgs = mapValueToFieldReport(dataHeader, 'Report_Company_Url_Logo');
  const taxCode = mapValueToFieldReport(dataHeader, 'Report_Company_Tax_Code');
  const companyName = mapValueToFieldReport(dataHeader, 'Report_Company_Name');
  const address = mapValueToFieldReport(dataHeader, 'Report_Company_Address');
  const phone = mapValueToFieldReport(dataHeader, 'Report_Company_Phone');
  const vehicle = trucking?.TractorTrailer ? combinePlateNo(trucking?.TractorTrailer) : '';
  const driverName = trucking?.TractorTrailer ? composeDriverName(trucking?.Driver) : '';
  const pointNames = detectPointsOnRoutes(trucking.Routes, {
    consignmentGoodTypeId: trucking?.ConsignmentGoodsType?.Id
  });
  const points = getPointsObjOnRoutes(trucking.Routes, {
    consignmentGoodTypeId: trucking?.ConsignmentGoodsType?.Id
  });
  const relatedPoints = detectPointsOnRoutes(
    trucking.Routes,
    { consignmentGoodTypeId: trucking?.ConsignmentGoodsType?.Id },
    true
  );
  const RecipientNameDailyTransport = trucking?.RecipientNameDailyTransport ?? '';
  const carLicensePlate = trucking?.Driver?.DrivingLicenseNo ?? '';
  const driverPhoneNumber = trucking?.Driver?.PhoneNumber ?? '';
  const customer = trucking?.Consignment?.Customer?.CustomerName ?? '';
  const contractNumber = trucking?.Consignment?.Customer?.ContractNumber ?? '';
  const route = `${relatedPoints[0] ?? ''} - ${relatedPoints[1] ?? ''}`;
  const packingLocation = pointNames[0] ?? '';
  const returnLocation = pointNames[2] ?? '';
  const desination = pointNames[1];
  const noteOfAddressFillNoteCommand = points[1]?.Note ?? '';
  const goodName = trucking?.GoodsCategoryName ?? '';
  const GoodsName = trucking?.GoodsName ?? '';
  const booking = trucking?.Consignment?.BillBookingNo ?? '';
  const romooc = trucking?.SemiTrailerInfo?.SemiTrailerNo ?? '';
  const employee = trucking?.DispatchPersonnel ? composeDriverName(trucking?.DispatchPersonnel) : '';
  // const cutOffDate = formatDateToDDMMYYHHmm(trucking?.Consignment?.CutOffDate);
  const cutOffDate = trucking?.Consignment?.CutOffDate;
  const estimateTime = trucking?.GoodsTakingDate ?? trucking.DeliveryDate;
  const noteTrucking = trucking?.TruckingNote ?? '';
  const contCategory = trucking?.ContSerialNo1?.ContCategory?.Abbr ?? '';
  const contSerialNo = trucking?.ContSerialNo1?.ContSerialNo ?? '';
  const SealNo = trucking?.ContSerialNo1?.SealNo ?? '';
  const contSerialNoAndSealNo = SealNo ? `${contSerialNo} - ${SealNo}` : contSerialNo;
  const sign = localStorage.getItem('displayName');
  const noteCommand = `${noteTrucking}
  ${noteOfAddressFillNoteCommand}
  `;
  const OverallWeight =
    trucking.TractorTrailer?.OverallWeight?.substring(0, trucking.TractorTrailer?.OverallWeight?.indexOf(`/`)) || '';
  const GoodsWeight =
    trucking.TractorTrailer?.GoodsWeight?.substring(0, trucking.TractorTrailer?.GoodsWeight?.indexOf(`/`)) || '';
  const DraggableWeight =
    trucking.TractorTrailer?.DraggableWeight?.substring(0, trucking.TractorTrailer?.DraggableWeight?.indexOf(`/`)) ||
    '';
  const StandardWeight =
    trucking.TractorTrailer?.StandardWeight?.substring(0, trucking.TractorTrailer?.StandardWeight?.indexOf(`/`)) || '';
  const ConsignmentCode = trucking?.Consignment?.ConsignmentCode ?? '';
  const ConsignmentGoodsType = trucking?.ConsignmentGoodsType?.ConsignmentGoodsType;

  return getDocBytemplate(
    {
      ...trucking,
      ConsignmentCode,
      ConsignmentGoodsType,
      dataImgs,
      taxCode,
      companyName,
      address,
      phone,
      vehicle,
      driverName,
      pointNames,
      points,
      relatedPoints,
      RecipientNameDailyTransport,
      carLicensePlate,
      driverPhoneNumber,
      customer,
      route,
      packingLocation,
      returnLocation,
      desination,
      noteOfAddressFillNoteCommand,
      goodName,
      GoodsName,
      booking,
      romooc,
      employee,
      cutOffDate,
      estimateTime: formatDateToDDMMYYHHmm2(estimateTime),
      noteTrucking,
      contCategory,
      contSerialNo,
      contSerialNoAndSealNo,
      SealNo,
      sign,
      noteCommand,
      OverallWeight,
      GoodsWeight,
      DraggableWeight,
      StandardWeight,
      contractNumber
    },
    template
  );
};

const styles = {
  title: {
    // alignment: 'center',
    bold: true,
    fontSize: 14,
    margin: [0, 15, 0, 0]
  },
  // titleSmall: {
  //   // alignment: 'center',
  //   bold: true,
  //   fontSize: 13,
  //   margin: [0, 15, 0, 0]
  // },
  header: {
    alignment: 'center',
    bold: true,
    fontSize: 14,
    margin: [0, 0, 0, 0]
  },
  subheader: {
    fontSize: 10,
    margin: [15, 0, 15, 0],
    bold: true
  },
  subTitle: {
    alignment: 'center',
    fontSize: 11,
    margin: [0, 5, 0, 5]
  },
  headerSection: {
    fontSize: 10,
    bold: true
  },
  headerSectionCenter: {
    fontSize: 10,
    bold: true,
    alignment: 'center'
  },
  commandTruckingTable: {
    fontSize: 10
  },
  sign: {
    margin: [0, 10, 0, 0]
  }
};

export const commandTruckingPdf = (trucking, template) => fillDataDocument(trucking, template);
