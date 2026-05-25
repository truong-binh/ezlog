import { useSelector } from "react-redux";
import checkImg from "assets/Check.png";
import checkImgEmpty from "assets/check-box-empty.png";
import { getBase64ImageFromURL } from "commons/imageUtils";
import { formatNumberToReadableString } from "commons/MathUtils";
import { isNullOrEmpty, mapValueToFieldReport } from "commons/utils";
import { WORKING_INFO_APPROVAL_LEADER_STATUS_IDS } from "const/common";
import { dataImg } from "file/logo-image";
import moment from "moment";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = pdfFonts;
const handleWidth = (companyName) => {
  const companyNameLength = companyName.length;
  const total = 9 + companyNameLength;
  const leftPercentWith = (9 * 100) / total;
  const rightPercentWith = (companyNameLength * 100) / total;

  return { leftPercentWith, rightPercentWith };
};

const renderHeader = (dataImgs, repairPlaceItem) => {
  let result = {
    layout: "tableExample",
    table: {
      headerRows: 1,
      widths: ["20%", "50%", "30%"],
      body: [
        [
          {
            image: dataImgs ?? dataImg,
            width: 50,
            height: 50,
            alignment: "center",
            margin: [0, 7, 0, 0],
          },
          {
            text: "GIẤY ĐỀ NGHỊ SỬA XE",
            alignment: "center",
            margin: [0, 25, 0, 10],
            fontSize: 13,
            bold: true,
          },
          {
            ul: [
              {
                //text: `Ký hiệu: ${Array(16).fill('.').join('.')} `,
                text: `Ký hiệu: QT.SCBD.BM01`,
                margin: [0, 0, 0, 5],
                fontSize: 10,
              },
              {
                //text: `Ngày ban hành: ${Array(10).fill('.').join('.')}`,
                text: `Ngày ban hành: 30/09/2023`,
                fontSize: 10,
                margin: [0, 0, 0, 5],
              },
              {
                //text: `Lần ban hành: ${Array(11).fill('.').join('.')}`,
                text: `Lần ban hành: 5`,
                fontSize: 10,
                margin: [0, 0, 0, 5],
              },
              {
                //text: `Số trang: ${Array(15).fill('.').join('.')}`,
                text: `Số trang: 01`,
                margin: [0, 0, 0, 5],
                fontSize: 10,
              },
            ],
          },
        ],
      ],
    },
  };
  if (repairPlaceItem?.index > 0) {
    result.pageBreak = "before";
  }
  return result;
};

const renderNote = (item) => {
  return item.Note
    ? [
        {
          margin: [0, 0, 0, 5],
          text: `Nội dung đề xuất: ${item.Note}`,
          fontSize: 10,
        },
      ]
    : [
        {
          margin: [0, 0, 0, 5],
          text: `Nội dung đề xuất: ${Array(79).fill(".").join(".")}`,
          fontSize: 10,
        },
        {
          margin: [0, 0, 0, 5],
          text: `${Array(94).fill(".").join(".")}`,
          fontSize: 10,
        },
      ];
};

const contentsOfProposedCorrection = (item) => {
  //console.log('view',item);
  const result = [
    {
      text: `I. Thông tin, nội dung đề nghị sửa chữa:`,
      fontSize: 10,
      bold: true,
      margin: [0, 0, 0, 5],
    },
    {
      margin: [0, 0, 0, 5],
      columns: [
        {
          text: `Họ tên lái xe: ${item?.Assignee?.DisplayName ?? Array(35).fill(".").join(".")}`,
          fontSize: 10,
          width: `50%`,
        },
        {
          width: `50%`,
          text: `Biển kiểm soát: ${
            item?.TractorTrailerInfo
              ? item?.TractorTrailerInfo?.PrePlateNo +
                "-" +
                item?.TractorTrailerInfo?.PlateNo
              : Array(33).fill(".").join(".")
          }`,
          fontSize: 10,
        },
      ],
      columnGap: 10,
    },
    {
      margin: [0, 0, 0, 5],
      columns: [
        {
          text: `Vị trí hiện tại của xe: ${item?.BrokenPlace ?? ""}`,
          fontSize: 10,
          width: `50%`,
        },
        {
          width: `50%`,
          text: `Số Km hiện tại: ${
            item?.OdometerIndex
              ? formatNumberToReadableString(item?.OdometerIndex)
              : Array(33).fill(".").join(".")
          }`,
          fontSize: 10,
        },
      ],
      columnGap: 10,
    },
    // {
    //   margin: [0, 0, 0, 5],
    //   text: `Mô tả tình trạng họat động của xe: ${Array(65).fill(".").join('.')}`,
    //   fontSize: 10,
    // },
    // {
    //   margin: [0, 0, 0, 5],
    //   text: `${Array(94).fill(".").join('.')}`,
    //   fontSize: 10,
    // },
    ...renderNote(item),
    {
      margin: [0, 0, 0, 5],
      text: `Đề xuất khác: ${Array(82).fill(".").join(".")}`,
      fontSize: 10,
    },
    {
      margin: [0, 0, 0, 5],
      text: `${Array(94).fill(".").join(".")}`,
      fontSize: 10,
    },
  ];
  return result;
};

const renderTestForm = (array, item) => {
  const result = array.map((it, i) => {
    return [
      it.Id === item.CheckFormId
        ? { image: checkImg, width: 10, height: 10 }
        : { image: checkImgEmpty, width: 8, height: 8 },
      {
        width: `auto`,
        text: it.label,
        fontSize: 10,
      },
    ];
  });
  return result.flat();
};

const renderOperatingStatus = (array, item) => {
  const result = array.map((it, i) => {
    return [
      it.Id === item.ConditionId
        ? { image: checkImg, width: 10, height: 10 }
        : { image: checkImgEmpty, width: 8, height: 8 },
      {
        width: `auto`,
        text: it.label,
        fontSize: 10,
      },
    ];
  });
  return result.flat();
};

const renderSuggestedHandling = (ProposedPlan, item) => {
  const result = ProposedPlan.map((it, i) => {
    return {
      margin: [0, 0, 0, 5],
      columns: [
        it.Id === item.ProposedPlanId
          ? { image: checkImg, width: 10, height: 10 }
          : { image: checkImgEmpty, width: 8, height: 8 },
        {
          width: `auto`,
          text: it.label,
          fontSize: 10,
        },
      ],
      columnGap: 10,
    };
  });
  return result;
};

const renderDescription = (item, repairPlaceItem) => {
  // console.log('🚀 ~ renderDescription ~ item, repairPlaceItem:', item, repairPlaceItem);
  return !isNullOrEmpty(repairPlaceItem?.Description)
    ? [
        {
          margin: [0, 0, 0, 5],
          text: `Ghi nhận, đề xuất khác: ${repairPlaceItem?.Description ?? item?.Description ?? ""}`,
          fontSize: 10,
        },
      ]
    : [
        {
          margin: [0, 0, 0, 5],
          text: `Ghi nhận, đề xuất khác: ${Array(74).fill(".").join(".")}`,
          fontSize: 10,
        },
        {
          margin: [0, 0, 0, 5],
          text: `${Array(94).fill(".").join(".")}`,
          fontSize: 10,
        },
        {
          margin: [0, 0, 0, 5],
          text: `${Array(94).fill(".").join(".")}`,
          fontSize: 10,
        },
        {
          margin: [0, 0, 0, 5],
          text: `${Array(94).fill(".").join(".")}`,
          fontSize: 10,
        },
      ];
};
const confirmationFromTheDepartmentHead = ({
  item,
  CheckForm,
  Condition,
  ProposedPlan,
  repairPlaceItem,
}) => {
  const result = [
    {
      text: `II. Ý kiến xác nhận của trưởng bộ phận:`,
      fontSize: 10,
      bold: true,
      margin: [0, 0, 0, 5],
    },
    {
      margin: [0, 0, 0, 5],
      columns: [
        {
          text: `Hình thức kiểm tra:`,
          fontSize: 10,
          width: `auto`,
        },
        ...renderTestForm(CheckForm, item),
      ],
      columnGap: 10,
    },
    {
      margin: [0, 0, 0, 5],
      columns: [
        {
          text: `Đánh giá hoạt động:`,
          fontSize: 10,
          width: `auto`,
        },
        ...renderOperatingStatus(Condition, item),
      ],
      columnGap: 10,
    },
    {
      margin: [0, 0, 0, 5],
      columns: [
        {
          text: `Phương án đề xuất xử lý:`,
          fontSize: 10,
          width: `auto`,
        },
        [...renderSuggestedHandling(ProposedPlan, item)],
      ],
      columnGap: 10,
    },
    {
      margin: [0, 0, 0, 5],
      text: `Đề xuất nơi sửa chữa: ${repairPlaceItem?.RepairPlace ?? item?.RepairPlace ?? ""}`,
      fontSize: 10,
    },
    ...renderDescription(item, repairPlaceItem),
  ];
  return result;
};

const approvalFromTheBoardOfDirectors = ({ item, ApprovalLeader }) => {
  const result = [
    {
      text: `III. Phê duyệt của ban lãnh đạo:`,
      fontSize: 10,
      bold: true,
      margin: [0, 0, 0, 5],
    },
    {
      margin: [20, 5, 0, 5],
      columns: [
        ApprovalLeader.map((it, i) => {
          return {
            margin: [0, 0, 0, 5],
            columns: [
              it.Id === item.ApprovalLeaderId
                ? { image: checkImg, width: 10, height: 10 }
                : // {
                  //   width: `auto`,
                  //   text: '√',
                  //   fontSize: 10
                  // }
                  { image: checkImgEmpty, width: 8, height: 8 },

              {
                width: `auto`,
                text: it.label,
                fontSize: 10,
              },
            ],
            columnGap: 10,
          };
        }),
      ],
      columnGap: 10,
    },
  ];
  return result;
};

const renderBody = ({
  dataItems,
  item,
  CheckForm,
  Condition,
  ProposedPlan,
  ApprovalLeader,
  repairPlaceItem,
}) => {
  const companyName = mapValueToFieldReport(dataItems, "Report_Company_Name");
  const { leftPercentWith, rightPercentWith } = handleWidth(companyName);
  const Date = item?.CreatedDate ? moment(item?.CreatedDate).format("DD") : "";
  const Month = item?.CreatedDate ? moment(item?.CreatedDate).format("MM") : "";
  const Year = item?.CreatedDate
    ? moment(item?.CreatedDate).format("YYYY")
    : "";

  const result = [
    {
      text: `............, ngày ${Date} tháng ${Month} năm ${Year}`,
      alignment: "right",
      fontSize: 10,
      margin: [0, 15, 0, 5],
      italics: true,
    },
    {
      margin: [25, 15, 0, 20],
      alignment: "center",
      columns: [
        {
          text: `Kính gửi :`,
          alignment: "right",
          bold: true,
          fontSize: 13,
          italics: true,
          width: `${leftPercentWith}%`,
          decoration: "underline",
        },
        {
          width: `${rightPercentWith}%`,
          bold: true,
          text: companyName,
          alignment: "left",
          fontSize: 13,
        },
      ],
      columnGap: 10,
    },
    ...contentsOfProposedCorrection(item),
    ...confirmationFromTheDepartmentHead({
      item,
      CheckForm,
      Condition,
      ProposedPlan,
      repairPlaceItem,
    }),
    ...approvalFromTheBoardOfDirectors({ item, ApprovalLeader }),
  ];
  return result;
};

const renderFooter = (item) => {
  const result = {
    margin: [0, 30, 0, 0],
    alignment: "center",
    columns: [
      {
        width: "33%",
        text: "BAN LÃNH ĐẠO DUYỆT",
        bold: true,
        style: "subtitle",
        alignment: "center",
        fitting: "line",
      },
      {
        width: "33%",
        text: "TRƯỞNG BỘ PHẬN",
        bold: true,
        alignment: "center",
        style: "subtitle",
        fitting: "line",
      },
      {
        width: "33%",
        text: "NGƯỜI ĐỀ NGHỊ",
        alignment: "center",
        bold: true,
        style: "subtitle",
        fitting: "line",
      },
    ],
  };
  return result;
};
const renderFooterWithImage = (images) => {
  //console.log('img',images)
  const result = {
    layout: "noBorders",

    table: {
      headerRows: 1,
      widths: ["33%", "33%", "33%"],
      style: ["footerTable"],
      body: [
        [
          {
            image: images[0],
            width: 100,
            height: 100,
            alignment: "center",
            margin: [0, 7, 0, 0],
          },
          {
            image: images[1],
            width: 100,
            height: 100,
            alignment: "center",
            margin: [0, 7, 0, 0],
          },
          {
            image: images[2],
            width: 100,
            height: 100,
            alignment: "center",
            margin: [0, 7, 0, 0],
          },
        ],
      ],
    },
  };
  return result;
};

const renderSignatureName = (item) => {
  const result = {
    margin: [0, 30, 0, 0],
    alignment: "center",
    columns: [
      {
        width: "33%",
        text: `${item?.directorUser?.DisplayName ?? ""}`,
        bold: true,
        style: "subtitle",
        alignment: "center",
        fitting: "line",
      },
      {
        width: "33%",
        text: `${item?.Assigner?.DisplayName ?? ""}`,
        bold: true,
        alignment: "center",
        style: "subtitle",
        fitting: "line",
      },
      {
        width: "33%",
        text: `${item?.Assignee?.DisplayName ?? ""}`,
        alignment: "center",
        bold: true,
        style: "subtitle",
        fitting: "line",
      },
    ],
  };
  return result;
};

export default function useHandlePrint() {
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { CheckForm, Condition, ProposedPlan, ApprovalLeader } = useSelector(
    (state) => state.workingStore,
  );

  const handlePrintVehicleRepairRequestForm = async (item) => {
    //console.log("Hien thi:", ApprovalLeader);
    const repairPlaces = item?.RepairPlaces ?? [];

    const emptyImgBase64 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAArCAYAAAAKasrDAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABBSURBVFhH7c4xAQAwDASh+jf9FcGS4VDA23EFVUFVUBVUBVVBVVAVVAVVQVVQFVQFVUFVUBVUBVVBVVAVVAXN9gG9/sanpk7XVgAAAABJRU5ErkJggg==";
    const idsOfApprovalLeader = ApprovalLeader?.map((el) => el?.Id ?? -1);
    const isCheckedApproval =
      idsOfApprovalLeader.includes(item?.ApprovalLeaderId) &&
      item?.ApprovalLeaderId !==
        WORKING_INFO_APPROVAL_LEADER_STATUS_IDS.PENDING;
    const image1 = item?.directorUser?.SignatureImageDetail?.Url ?? null;
    const image2 = item?.Assigner?.SignatureImageDetail?.Url ?? null;
    const image3 = item?.Assignee?.SignatureImageDetail?.Url ?? null;

    const images = [image1, image2, image3];
    const imgUrl1 =
      import.meta.env.REACT_APP_HOST_URL +
        "/" +
        item?.directorUser?.SignatureImageDetail?.Url ?? "";
    const imgUrl2 =
      import.meta.env.REACT_APP_HOST_URL +
        "/" +
        item?.Assigner?.SignatureImageDetail?.Url ?? "";
    const imgUrl3 =
      import.meta.env.REACT_APP_HOST_URL +
        "/" +
        item?.Assignee?.SignatureImageDetail?.Url ?? "";
    const imgUrls = [imgUrl1, imgUrl2, imgUrl3];
    let imagesBase64Arr = [];
    imagesBase64Arr = await Promise.all(
      imgUrls.map(async (el, i) => {
        if (!images?.[i]) return emptyImgBase64;
        if (i === 0 && !isCheckedApproval) {
          return emptyImgBase64;
        }
        if (el && images?.[i]) {
          const imagesBase64 = await getBase64ImageFromURL(el);
          return imagesBase64;
        }
      }),
    );
    //console.log('imagesBase64Arr',imagesBase64Arr)

    const footerWithImage = imagesBase64Arr
      ? renderFooterWithImage(imagesBase64Arr)
      : null;
    let dataImgs = mapValueToFieldReport(dataItems, "Report_Company_Url_Logo");
    let content = [];
    const getContent = (repairPlaceItem) => {
      const content = [
        renderHeader(dataImgs, repairPlaceItem),
        ...renderBody({
          dataItems,
          item,
          CheckForm,
          Condition,
          ProposedPlan,
          ApprovalLeader,
          repairPlaceItem,
        }),
        renderFooter(),
        footerWithImage,
        renderSignatureName(item),
      ];
      return content;
    };

    if (repairPlaces?.length > 0) {
      repairPlaces.forEach((el, i) => {
        const contentItem = getContent({ ...el, index: i });
        content = [...content, contentItem];
      });
    } else {
      content = getContent();
    }

    const docDefinition = {
      pageSize: "A4",
      pageOrientation: "portrait",
      content: content,
      pageMargins: [50, 30, 50, 0],
    };

    pdfMake.createPdf(docDefinition).print();
  };

  return {
    handlePrint: (item) => {
      handlePrintVehicleRepairRequestForm(item);
    },
  };
}
