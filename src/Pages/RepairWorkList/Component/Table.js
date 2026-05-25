import "react-image-gallery/styles/css/image-gallery.css";

import { deleteWorking } from "actions";
import { Checkbox, Col, Form, Image, Row, Space, Tooltip } from "antd";
import { formatDateToDDMMYYYYString } from "commons/dateUtils";
import { formatCurrency } from "commons/formatedNumber";
import {
  combinePlateNo,
  getMathByFomule,
  isNullOrEmpty,
  isVideoFile,
  mapValueToFieldReport,
} from "commons/utils";
import { styleWithScrollTable } from "const/styleConstant";
import CustomModal from "Hook/CustomModal";
import httpClient from "HttpClient";
import { orderBy } from "lodash";
import mapData from "Pages/RepairWorkList/Hook/mapData";
import useHandlePrint from "Pages/RepairWorkList/Hook/useHandlePrint";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import React, { memo, useState } from "react";
import ImageGallery from "react-image-gallery";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Button, Modal, ModalBody, ModalHeader } from "reactstrap";
import CustomizeTable from "views/CustomizeTable/CustomizeTable";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";

import Comment from "./Comment";
import History from "./History";

pdfMake.vfs = pdfFonts;
const CheckboxGroup = Checkbox.Group;
function Table({
  data,
  isLoading,
  handleOpenModal,
  handleSearch,
  handleOpenModalPayment,
  keyScreenName,
  directorUser,
  handleSetSearchValue,
  routeParams,
}) {
  const dispatch = useDispatch();
  const { displayColumns } = useSelector((state) => state.setupDialogStore);
  const { dataItems } = useSelector((state) => state.settingInfoStore);
  const { handlePrint } = useHandlePrint();
  const {
    Modal: ModalImg,
    itemsModal,
    handleOpenModal: handleOpenModalImage,
    handleCloseModal,
  } = CustomModal();
  const {
    Modal: ModalHistory,
    itemsModal: itemModalHistory,
    handleOpenModal: handleOpenModalHistory,
  } = CustomModal();
  const {
    Modal: CommentModal,
    itemsModal: itemModalComment,
    handleOpenModal: handleOpenComment,
  } = CustomModal();
  const [visibleModalPrintImage, setVisibleModalPrintImg] = useState(false);
  const [printImgForm] = Form.useForm();

  const closeModalPrintImg = () => {
    setVisibleModalPrintImg(false);
    printImgForm.resetFields();
  };

  const handleClickImage = (item) => {
    const listImage = [];
    const backendUrl = import.meta.env.REACT_APP_HOST_URL.replace(/(\/)+$/, "");
    (item?.WorkingHistoryInfos ?? []).forEach((i) => {
      (i?.ListWorkingFileInfo ?? []).forEach((e) => {
        const splitFileName = e?.FileName?.split(".");
        const typeOfFile = splitFileName?.[splitFileName?.length - 1];
        const imageUrl = backendUrl + "/" + e.FileUrl;
        listImage.push({
          original: imageUrl,
          thumbnail: isVideoFile(typeOfFile)
            ? require("../../../assets/img/video-thumbnail.png")
            : imageUrl,
          src: imageUrl,
          alt: "",
          type: isVideoFile(typeOfFile) ? "video" : "image",
        });
      });
    });

    handleOpenModalImage(listImage, "Ảnh", item);
  };

  const handleDeleteById = (Id, item) => {
    const repairBillIds = item?.Repairings?.map((el) => el?.Id ?? null) ?? [];
    const billIdsDelete = repairBillIds?.filter((el) => !isNullOrEmpty(el));
    dispatch(deleteWorking(Id))
      .then((res) => {
        toast.info("Xóa dữ liệu thành công");
        if (!isNullOrEmpty(billIdsDelete)) {
          const actions = billIdsDelete.map((el) =>
            httpClient.delete(`/repairing/deleteById/${el}`),
          );
          Promise.allSettled(actions);
        }
        handleSearch();
      })
      .catch((err) => {
        toast.error("Xóa dữ liệu thất bại");
      });
  };

  const actions = (item) => {
    return (
      <>
        <div className="d-flex flex-wrap  align-items-center justify-content-center">
          <Tooltip title="In">
            <Button
              onClick={() => handlePrint({ ...item, directorUser })}
              className="button-action mr-1"
            >
              <i
                className="fa fa-print"
                aria-hidden="true"
                style={{ color: "black" }}
              ></i>
            </Button>
          </Tooltip>
          <Tooltip placement="top" title="Cập nhật">
            <Button
              color="warning"
              onClick={() => {
                handleOpenModal(item);
              }}
              className="button-action mr-1 "
            >
              <i className="fa fa-edit" aria-hidden="true"></i>
            </Button>
          </Tooltip>
          {/*<Tooltip placement="top" title="Trao đổi">
            <Button
              color="success"
              onClick={() => {
                handleOpenComment(item, 'Lịch sử trao đổi');
              }}
              className="button-action mr-1 "
            >
              <i className="fa fa-comments-o" aria-hidden="true"></i>
            </Button>
          </Tooltip> */}
          <Tooltip title="Xóa">
            <DeletePopConfirm
              onOk={() => handleDeleteById(item.Id, item)}
              onCancel={() => {}}
              button={{
                color: "danger",
              }}
              confirmTitle={"Thông báo"}
              okText={"Xóa"}
              cancelText={"Hủy"}
              okIcon={"fa fa-check"}
              cancelIcon={"fa fa-times"}
              className="button-action"
            />
          </Tooltip>
        </div>
      </>
    );
  };

  const RenderImage = (item) => {
    let disabled = true;
    (item?.WorkingHistoryInfos ?? []).forEach((i) => {
      (i?.ListWorkingFileInfo ?? []).forEach((e) => {
        if (e.FileUrl) {
          disabled = false;
          return;
        }
      });
    });
    return (
      <>
        <div className="d-flex justify-content-center w-100 ">
          {!disabled ? (
            <Tooltip placement="leftTop" title="Ảnh">
              <Button
                disabled={disabled}
                className="button-action mr-1 "
                color="success"
                onClick={() => handleClickImage(item)}
              >
                <i className="far fa-images"></i>
              </Button>
            </Tooltip>
          ) : null}
        </div>
      </>
    );
  };

  const PaymentStatus = (item) => {
    const repairings = item?.Repairings ?? [];
    const repairingSorted = orderBy(repairings, ["RepairPlaceId"], ["asc"]);
    const isHaveBillNo = repairingSorted.some((el) => !isNullOrEmpty(el.Id));
    return isHaveBillNo ? (
      [...repairingSorted, { isAddNewBill: true }].map((el, i) => {
        return (
          <div className="text-right" key={i}>
            <Tooltip
              placement="leftTop"
              title={
                el?.isAddNewBill
                  ? "Nhập hóa đơn"
                  : `Thông tin quyết toán sửa chữa - ${el?.BillCode}`
              }
            >
              {el?.isAddNewBill ? (
                <p
                  onClick={() => {
                    handleOpenModalPayment(item, "Thêm mới sửa chữa");
                  }}
                  className="text-primary cursor-pointer m-0"
                >
                  + Hóa đơn
                </p>
              ) : (
                <Link
                  className="link text-right"
                  to={{
                    pathname: `/repair/repair-list/repair-down-payment/${el?.Id}/${el?.BillCode}/true/${el?.RepairingStatusId}`,
                  }}
                  target="_blank"
                >
                  {formatCurrency(el?.TotalAmount)}
                </Link>
              )}
            </Tooltip>
          </div>
        );
      })
    ) : (
      <div className="d-flex justify-content-center w-100 ">
        <Tooltip placement="leftTop" title="Nhập hóa đơn">
          <p
            onClick={() => {
              handleOpenModalPayment(item, "Thêm mới sửa chữa");
            }}
            className="text-primary cursor-pointer m-0"
          >
            Nhập hóa đơn
          </p>
        </Tooltip>
      </div>
    );
  };

  const renderItem = (item) => {
    return item.type === "image" ? (
      <img src={item.original} alt="Gallery item" />
    ) : (
      <video controls>
        <source src={item.original} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    );
  };

  const handlePrintAll = () => {
    const repairing = itemsModal?.rootItem?.Repairings;
    const billCode = repairing.map((el) => el?.BillCode ?? "").join(",");
    const vehicle = combinePlateNo(itemsModal?.rootItem?.TractorTrailerInfo);
    const repairDate = formatDateToDDMMYYYYString(
      itemsModal?.rootItem?.RepairDate,
    );
    // const imagesPrint = images?.filter((el) => el.type === 'image') ?? [];
    const imagesPrint = printImgForm.getFieldValue("imgPrintConfig");
    const printWindow = window.open("", "_blank", "width=800,height=600");
    const dataImgs = mapValueToFieldReport(
      dataItems,
      "Report_Company_Url_Logo",
    );
    printWindow.document.title = "Đề xuất sửa chữa";
    printWindow.document.write(`
       <html>
        <head>
            <style>
                @page {
                    size: A4;
                    margin: 0;
                }
                
                body {
                    margin: 0;
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                }
                .print-logo {
                  width:70px;
                  height:'auto';
                }
                .layout {
                    display: flex;
                    width: 100%;
                    height: 15vh; /* Chiều cao của ảnh chiếm 85% còn lại */
                    justify-content: space-around;
                    align-items:center;

                }
                .page {
                    display: flex;
                    flex-wrap: wrap;
                    width: 100%;
                    height: 85vh; /* Chiều cao của ảnh chiếm 85% còn lại */
                    margin: 0; /* Xóa margin */
                    padding: 0; /* Xóa padding */
                }
                .item {
                   position: relative;
                   border: 1px solid black;
                   display: flex;
                   justify-content: center;
                   align-items: center;
                   overflow: hidden;
                   padding: 10px;
                   box-sizing: border-box;
                   width: 50%; /* 2 cột */
                   height: 33.33%; /* 3 dòng */
                }
                .full-item {
                   width: 100%;
                   height: 90%;
                }
                .title {
                    position: absolute;
                    top: 10px;
                    left: 10px;
                    background-color: rgba(255, 255, 255, 0.8);
                    padding: 5px;
                    border-radius: 5px;
                    z-index: 10;
                }
                img {
                  width: 100%;
                   height: 100%;
                   object-fit: contain;
                }
                  .print-logo {
                  width:70px;
                  height:'auto';
                }
            </style>
        </head>
        <body>
    `);

    if (imagesPrint.length === 1) {
      // Layout for a single image (full page)
      printWindow.document.write(`
        <div class="layout">
          <div><img class="print-logo" src=${dataImgs} alt="Logo"></div>
          <div><h3>ẢNH SỬA CHỮA</h3></div>
          <div>
            <p>Số xe : ${vehicle}</p>
            <p>Ngày hỏng: ${repairDate}</p>
            <p>HĐ: ${billCode}</p>
          </div>
        </div>
        <div class="page">
          <div class="full-item">
            <div class="title"></div>
            <img src="${imagesPrint[0]}" alt="Ảnh sửa chữa" />
          </div>
        </div>
      `);
    } else {
      const itemsPerPage = 6; // Số ô ảnh trên mỗi trang

      // Tạo layout cho từng trang
      for (let i = 0; i < imagesPrint.length; i += itemsPerPage) {
        // Mở một div cho mỗi trang
        printWindow.document.write(`
        <div class ="layout">
        <div><img class='print-logo' src=${dataImgs} alt="Logo"></div>
            <div><h3>ẢNH SỬA CHỮA</h3></div>
            <div>
               <p>Số xe : ${vehicle}</p>
               <p>Ngày hỏng: ${repairDate}</p>
               <p>HĐ: ${billCode}</p>
            </div>
        </div>
        <div class="page">
      `);

        // Tạo 6 ô cho mỗi trang
        for (let j = 0; j < itemsPerPage; j++) {
          const index = i + j; // Xác định vị trí ảnh trong danh sách
          if (index < imagesPrint.length) {
            // Nếu có ảnh, thêm ô với ảnh
            printWindow.document.write(`
                    <div class="item">
                        <div class="title"></div>
                        <img src="${imagesPrint[index]}" alt="Ảnh ${index + 1}" />
                    </div>
                `);
          } else {
            printWindow.document.write(`
            <div class="item">
                <div class="title"></div>
            </div>
          `);
          }
        }

        printWindow.document.write("</div>"); // Đóng div trang
      }
    }

    printWindow.document.write(`
        </body>
      </html>
    `);

    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.print();
      printWindow.onafterprint = () => {
        printWindow.close();
      };
    };
  };

  const renderModalPrintImg = () => {
    const images = itemsModal?.item ?? [];
    const imagesPrint = images?.filter((el) => el.type === "image") ?? [];
    const options = imagesPrint?.map((el) => {
      return {
        label: <Image src={el?.original} preview={false} />,
        value: el?.original,
      };
    });

    return (
      <Modal
        isOpen={visibleModalPrintImage}
        className={"modal-primary modal-lg "}
      >
        <ModalHeader
          toggle={() => {
            closeModalPrintImg();
          }}
        >
          Vui lòng chọn hình ảnh để in file
        </ModalHeader>
        <ModalBody>
          <Form
            form={printImgForm}
            layout="vertical"
            // initialValues={{ imgPrintConfig: options?.map((el) => el.value) }}
          >
            <Form.Item name="imgPrintConfig">
              <CheckboxGroup>
                <Row gutter={[16, 16]}>
                  {options.map((option, index) => (
                    <Col span={6} key={index}>
                      <div className="image-container-print">
                        <Checkbox value={option.value} className="checkbox" />
                        {option.label}
                      </div>
                    </Col>
                  ))}
                </Row>
              </CheckboxGroup>
            </Form.Item>
            <Row justify={"end"}>
              <Space>
                <Button onClick={() => handleSelectAllImg()}>
                  Chọn tất cả
                </Button>
                <Button onClick={() => handlePrintAll()}>In File</Button>
              </Space>
            </Row>
          </Form>
        </ModalBody>
      </Modal>
    );
  };

  const openModalPrintImg = () => {
    // const images = itemsModal?.item ?? [];
    // const imagesPrint = images?.filter((el) => el.type === 'image') ?? [];
    // const defaultValues = imagesPrint?.map((el) => el?.original);
    // printImgForm.setFieldValue('imgPrintConfig', defaultValues);
    setTimeout(() => {
      setVisibleModalPrintImg(true);
    }, 500);
  };

  const handleSelectAllImg = () => {
    const images = itemsModal?.item ?? [];
    const imagesPrint = images?.filter((el) => el.type === "image") ?? [];
    const defaultValues = imagesPrint?.map((el) => el?.original);
    printImgForm.setFieldValue("imgPrintConfig", defaultValues);
  };

  return (
    <React.Fragment>
      {visibleModalPrintImage ? renderModalPrintImg() : null}
      <CustomizeTable
        id={`${keyScreenName}TableData`}
        hover
        bordered
        striped
        responsive
        loading={isLoading}
        dataSource={mapData({ data, actions, PaymentStatus, RenderImage })}
        column={displayColumns}
        className={styleWithScrollTable("max-content-carmanage")}
        pageSize={parseInt(import.meta.env.REACT_APP_DEFAULT_PAGE_SIZE)}
        pagination={{
          customizable: true,
        }}
        defaultSearch={{
          LicensePlates: routeParams?.plateNo ?? null,
          ApprovalLeader: { value: "Chờ duyệt", label: "Chờ phê duyệt" },
        }}
        filterBy={{
          Requester: "input",
          LicensePlates: "input",
          Content: "input",
          Note: "input",
          Status: "input",
          Approver: "input",
          ApprovedContent: "input",
          RepairPlace: "input",
          Accountant: "input",
          InvoiceStatus: "input",
          ApprovalLeader: {
            options: [
              { value: "", label: "Tất cả" },
              { value: "Chờ duyệt", label: "Chờ phê duyệt" },
              { value: "Không đồng ý", label: "Không đồng ý" },

              { value: "Đồng ý", label: "Đồng ý" },
            ],
            isNotMulti: true,
          },
          // ApprovalLeader: 'input',
          onSearch: handleSetSearchValue,
        }}
        columnsFixed={2}
        allowSelection
        summaryBy={{
          aggregations: [
            ...getMathByFomule(displayColumns),
            { index: "PaymentStatus", func: "sum", maskIndex: "PaymentText" },
          ],
          label: "Tổng",
        }}
      />
      <ModalImg id={"img-list-md"}>
        {/* <

        Image onClose={handleCloseModal} images={itemsModal?.item} /> */}
        <div style={{ minHeight: 200 }}>
          <ImageGallery
            items={itemsModal?.item}
            renderItem={renderItem}
            showThumbnails={true}
          />
        </div>

        <Button onClick={() => openModalPrintImg()}>In file</Button>

        {/* <Button onClick={handlePrintAll}>In</Button> */}
      </ModalImg>
      <ModalHistory>
        <History item={itemModalHistory.item} />
      </ModalHistory>
      <CommentModal>
        <Comment
          item={itemModalComment.item}
          handleClickImage={handleClickImage}
        />
      </CommentModal>
    </React.Fragment>
  );
}

export default memo(Table);
