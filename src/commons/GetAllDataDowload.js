import { excelStart } from 'actions/excelActive';
import moment from 'moment';
import { store } from 'store';

// export function chunkBlock(data, numberPerBlock) {
//   const blocks = [];
//   while (data.length > 0) {
//     const chunked = data.splice(0, numberPerBlock);
//     blocks.push(chunked);
//   }
//   return blocks;
// }

// export async function PromisePool(handler, data, concurency) {
//   const iterator = data.entries();

//   const workers = new Array(concurency).fill(iterator).map(async (iterator) => {
//     for (const [index, item] of iterator) {
//       await handler(item, index);
//     }
//   });
//   await Promise.all(workers);
// }

// export const GetAllDataDowload = async (payload, fetchAPI) => {
//   store.dispatch(excelStart({ loading: 0, excelLoading: true }));
//   const resultData = [];
//   let totalPage = 1;
//   await fetchAPI(payload).then((res) => {
//     excelStart({ loand: totalPage });
//     resultData.push(res?.value?.data?.data);
//     totalPage = res?.value?.data?.pagination?.totalPage ?? 1;
//   });
//   if (totalPage === 0 || totalPage === 1) {
//     return resultData.flat();
//   } else {
//     const callTotalAPI = Array.apply(null, Array(totalPage));
//     const resultsAll = await (async () => {
//       const results = [];
//       await PromisePool(
//         async (pageNoBlock, index) => {
//           const res = await fetchAPI({
//             ...payload,
//             page: index + 1,
//             Page: index + 1
//           });
//           results[index] = await res.value.data.data;
//           store.dispatch(excelStart({ loading: parseInt(65 * (index / totalPage)), excelLoading: true }));
//         },
//         callTotalAPI,
//         2
//       );
//       return results.flat();
//     })();
//     return resultsAll;
//   }
// };

export async function GetAllDataDowload(params, apiFunction, excelLoading = true) {
  store.dispatch(excelStart({ loading: 0, excelLoading }));
  const data = [];
  let result = await apiFunction(params);
  const totalPage = result?.value?.data?.pagination?.totalPage ?? 1;
  // const pageNo = result?.value?.data?.data?.pagination?.pageNo ?? result?.value?.data?.data?.pagination?.PageNo;
  data.push(result?.value?.data?.data);
  const promises = [];
  for (let i = 1; i < totalPage; i++) {
    promises.push(() =>
      apiFunction({
        ...params,
        page: i + 1,
        Page: i + 1
      })
    );
  }

  // const results = await Promise.all(promises);
  // const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  await promises
    .reduce((accumulator, currentPromise, index) => {
      return accumulator.then(() =>
        currentPromise().then(async (result) => {
          await store.dispatch(excelStart({ loading: parseInt(((index + 1) / (totalPage - 1)) * 100), excelLoading }));
          data.push(result?.value?.data?.data);
          // return delay(1000);
        })
      );
    }, Promise.resolve())
    .then(() => {
      store.dispatch(excelStart({ loading: 100, excelLoading }));

      // return data.flat();
    });

  // return [];
  // results.forEach((result, i) => {
  //   data.push(result?.value?.data?.data);
  // });
  return data.flat();
}
