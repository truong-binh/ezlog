// export function mapData2(data) {
//   const newData = [];
//   const mergesList = [];
//   let RowIndex = 1;
//   const mapData = (d) => {
//     if (d.length > 1) {
//       const length = d.length / 2;
//       const arr1 = d.slice(0, length);
//       const arr2 = d.slice(length, d.length);
//       mapData(arr1);
//       mapData(arr2);
//     } else {
//       let n = 0;
//       const obj = d[0];
//       for (const key in obj) {
//         if (Array.isArray(obj[key])) {
//           n = obj[key].length > n ? obj[key].length : n;
//         }
//       }
//       // RowIndex += 1;
//       // console.log(n, obj);

//       if (n > 0) {
//         // mergesList
//         const cellY = RowIndex;
//         let cellLocation = {};
//         let row = [];
//         for (let i = 0; i < n; i++) {
//           let newObj = {};
//           row = [];
//           let cellIndex = 1;
//           for (const key in obj) {
//             if (Array.isArray(obj[key])) {
//               newObj[key] = '';
//               if (obj[key].length > i) {
//                 if (obj[key][i]?.props) {
//                   if (obj[key][i].props?.children) {
//                     newObj[key] = obj[key][i].props.children;
//                   }
//                 } else {
//                   newObj[key] = obj[key][i];
//                 }
//               }
//             } else {
//               // cellLocation = { startRow: cellY, endRow: cellY, cellX: cellIndex };
//               row.push(cellIndex);
//               // mergesList.push(cellLocation);
//               newObj[key] = i == 0 ? obj[key] : '****';
//             }
//             cellIndex += 1;
//             // newObj[key] = Array.isArray(obj[key]) && obj[key].length > arrIndex ? obj[key][arrIndex] : obj[key];
//           }

//           // for (const key in obj) {
//           //   if (Array.isArray(obj[key])) {
//           //     newObj[key] = obj[key].length > i ? obj[key][i] : '';
//           //     // arrIndex += 1;
//           //   } else {
//           //     // cellLocation = { startRow: cellY, endRow: cellY, cellX: cellIndex };
//           //     row.push(cellIndex);
//           //     // mergesList.push(cellLocation);
//           //     newObj[key] = i == 0 ? obj[key] : '****';
//           //   }
//           //   cellIndex += 1;
//           //   // newObj[key] = Array.isArray(obj[key]) && obj[key].length > arrIndex ? obj[key][arrIndex] : obj[key];
//           // }
//           // console.log(newObj);
//           newData.push(convertToNumber(newObj));
//           RowIndex++;
//         }
//         row.forEach((item) => {
//           mergesList.push({ startRow: cellY, endRow: cellY + n - 1, cellX: item });
//         });
//       } else if (n == 0) {
//         newData.push(convertToNumber(obj));
//         RowIndex++;
//       }
//     }
//   };
//   mapData(data);
//   return { data: newData, merges: mergesList };
// }
export function mapData2(data) {
  const newData = [];
  const mergesList = [];
  let RowIndex = 1;
  const mapData = (d) => {
    if (d.length > 1) {
      const length = d.length / 2;
      const arr1 = d.slice(0, length);
      const arr2 = d.slice(length, d.length);
      mapData(arr1);
      mapData(arr2);
    } else {
      let n = 0;
      const obj = d[0];
      for (const key in obj) {
        if (Array.isArray(obj[key])) {
          n = obj[key].length > n ? obj[key].length : n;
        }
      }
      // RowIndex += 1;
      // console.log(n, obj);

      if (n > 0) {
        // mergesList
        const cellY = RowIndex;
        let cellLocation = {};
        let row = [];
        for (let i = 0; i < n; i++) {
          let newObj = [];
          row = [];
          let cellIndex = 1;
          for (const key in obj) {
            if (Array.isArray(obj[key])) {
              // newObj[key] = '';
              if (obj[key].length > i) {
                if (obj[key][i]?.props) {
                  if (obj[key][i].props?.children) {
                    newObj.push(obj[key][i].props.children);
                  }
                } else {
                  newObj.push(obj[key][i]);
                }
              } else {
                newObj.push('');
              }
            } else {
              // cellLocation = { startRow: cellY, endRow: cellY, cellX: cellIndex };
              row.push(cellIndex);
              // mergesList.push(cellLocation);
              newObj[key] = i == 0 ? obj[key] : '****';
            }
            cellIndex += 1;
            // newObj[key] = Array.isArray(obj[key]) && obj[key].length > arrIndex ? obj[key][arrIndex] : obj[key];
          }

          // for (const key in obj) {
          //   if (Array.isArray(obj[key])) {
          //     newObj[key] = obj[key].length > i ? obj[key][i] : '';
          //     // arrIndex += 1;
          //   } else {
          //     // cellLocation = { startRow: cellY, endRow: cellY, cellX: cellIndex };
          //     row.push(cellIndex);
          //     // mergesList.push(cellLocation);
          //     newObj[key] = i == 0 ? obj[key] : '****';
          //   }
          //   cellIndex += 1;
          //   // newObj[key] = Array.isArray(obj[key]) && obj[key].length > arrIndex ? obj[key][arrIndex] : obj[key];
          // }
          // console.log(newObj);
          newData.push(convertToNumber(newObj));
          RowIndex++;
        }
        row.forEach((item) => {
          mergesList.push({ startRow: cellY, endRow: cellY + n - 1, cellX: item });
        });
      } else if (n == 0) {
        newData.push(convertToNumber(obj));
        RowIndex++;
      }
    }
  };
  mapData(data);
  return { data: newData, merges: mergesList };
}
function convertToNumber(obj) {
  let newObj = obj;

  obj.forEach((key) => {
    const value = obj;
    if (value !== null && value !== undefined && value !== '' && typeof value !== 'number') {
      const removeDot = value.toString().replaceAll(',', '') + '';

      //TODO: define regex number type
      const regexIsNumber = /^([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      const regexIsNumberMinus = /^-([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)$/g;
      const regexIsFloatNumber = /^[+-]?\d+(\.\d+)$/g;
      const regexIsPhoneNumber = /(84|0+([1-9]{1}))+([0-9]{8})\b/g;

      const isNumber = regexIsNumber.test(removeDot);
      const isNumberMinus = regexIsNumberMinus.test(removeDot);
      const isFloatNumber = regexIsFloatNumber.test(removeDot);
      const isPhoneNumber = regexIsPhoneNumber.test(removeDot);

      if (isPhoneNumber) {
        newObj.push(value);
      } else {
        if (isFloatNumber) {
          newObj.push(value.parseFloat(removeDot));
          // cellStyles.value = parseFloat(removeDot);
          // cellStyles.numFmt = 'General';
        } else if (isNumber || isNumberMinus) {
          newObj.push(parseInt(removeDot));
          // cellStyles.numFmt = '#,##0';
        } else {
          newObj.push(value);
        }
      }
    }
  });
  return newObj;
}
