import Axios from 'axios';
import { numberOf } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import _ from 'lodash';
import moment from 'moment';
export const styleExportFile = {
  header: {
    fontSize: 15,
    bold: true,
    margin: [0, 50, 5, 10],
    alignment: 'center'
  },
  subheader: {
    fontSize: 14,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  tableExample: {
    margin: [0, 5, 0, 15],
    fontSize: 8
  },
  tableOpacityExample: {
    margin: [0, 5, 0, 15],
    fillColor: 'blue',
    fillOpacity: 0.3
  },
  tableHeader: {
    bold: true,
    fontSize: 13,
    color: 'black'
  },
  author: {
    italics: true,
    alignment: 'right'
  },
  title: {
    fontSize: 16,
    bold: true,
    margin: [100, 0, 0, 5],
    alignment: 'left'
  },
  fee: {
    bold: true
  },
  title_table: {
    bold: true
  },
  total_field: {
    italics: true,
    bold: true,
    alignment: 'right'
  },
  total_field_title: {
    italics: true,
    bold: true
  },
  fomat_currency: {
    alignment: 'right'
  }
};

const toFormData = async (obj, form, namespace) => {
  let fd = form || new FormData();
  let formKey;

  for (let property in obj) {
    if (obj.hasOwnProperty(property) && obj[property] !== null && obj[property] !== undefined && property !== 'Files') {
      if (namespace) {
        formKey = namespace + '[' + property + ']';
      } else {
        formKey = property;
      }

      // if the property is an object, but not a File, use recursivity.
      if (obj[property] instanceof Date) {
        fd.append(formKey, obj[property].toISOString());
      } else if (typeof obj[property] === 'object' && !(obj[property] instanceof File)) {
        toFormData(obj[property], fd, formKey);
      } else {
        // if it's a string or a File object
        fd.append(formKey, obj[property]);
      }
    }
  }
  return fd;
};

export const createFormDataPayloadQuotation = async (values) => {
  const payload = { ...values };
  //   const data = {};
  let formData = new FormData();
  // await Object.keys(payload).forEach((field) => {
  //   if (field !== 'Files' && payload[field] !== null && payload[field] !== undefined) {
  //     data[field] = payload[field];
  //     // formData.append(field, payload[field]);
  //   }
  // });
  const Files = [];
  if (values?.QuotationSpareParts?.length) {
    values.QuotationSpareParts.forEach((item, index) => {
      if (item?.Files?.length) {
        item.Files.forEach((file) => {
          if (!file.SparePartId || file.SparePartId !== item.SparePartId) {
            Files.push({
              ...file,
              index: index
            });
          }
        });
      }
    });
  }
  formData = await toFormData(payload);
  // console.log('createFormDataPayloadData', JSON.stringify(Object.fromEntries(formData)))
  if (Files) {
    const fileBlobs = await Promise.all(
      Files.map((file, index) =>
        Axios.get(file.preview, {
          responseType: 'blob'
        }).then((response) => {
          return {
            field: `QuotationSpareParts[${file.index}].Files`,
            blob: response.data,
            fileName: file.name
          };
        })
      )
    );
    await fileBlobs.forEach((fileBlob) => {
      formData.append(fileBlob.field, fileBlob.blob, fileBlob.fileName);
    });
  }
  return formData;
};
export const getFilesDeleted = (OriginArray = [], NewArray = [], fieldId) => {
  let DeleteFiles = _.differenceBy(OriginArray, NewArray, fieldId);
  return DeleteFiles;
};
export function createFormPayloadQuotation(values, isForm = true) {
  const payload = { ...values };
  const NUMBER_FIELDS = ['QuantityOffer'];
  NUMBER_FIELDS.forEach((field) => (payload[field] = numberOf(values[field])));
  const SELECT_FIELDS = ['AssignerId', 'AssigneeId', 'QuotationStatus'];
  SELECT_FIELDS.forEach((field) => (payload[field] = getValue(values[field])));
  const DATE_FIELDS = ['RequestDate', 'ExpiredDate'];
  payload.QuotationSpareParts = payload.QuotationSpareParts.map((item) => {
    return {
      ...item,
      SparePartId: getValue(item.SparePartId),
      Quantity: numberOf(item.Quantity)
    };
  });
  DATE_FIELDS.forEach(
    (field) => (payload[field] = payload[field] ? moment(payload[field]).format('YYYY-MM-DD') : null)
  );
  const Files = [];
  payload.QuotationSpareParts.forEach((item) => {
    if (item.Files) {
      item.Files.forEach((file) => {
        Files.push({
          ...file,
          QuotationSparePartId: item.SparePartId
        });
      });
    }
  });
  const RemainingOriginFiles = (Files || []).filter(
    (item) => item.QuotationId && item.SparePartId === item.QuotationSparePartId
  );
  payload.DeleteFiles = isForm ? getFilesDeleted(payload.QuotationResources, RemainingOriginFiles, 'Id') : [];
  return payload;
}
