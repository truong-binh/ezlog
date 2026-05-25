import React, { Component } from "react";
import { toast, ToastContainer } from "react-toastify";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Modal,
  ModalBody,
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap";
import {
  formatDateToDDMMYYHHmm,
  formmatDateToDDMMYYYYY,
  getDateDistanceInHumanReadable,
  isNullOrEmpty,
  renderHeaderReportPrint,
} from "commons/utils";
import { SCREEN_NAME } from "const/common";
import { styleWithCard } from "const/styleConstant";
import { dataImg } from "file/logo-image";
import { WorkingFormContainer } from "Pages/WorkingManagement/containers";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import PropTypes from "prop-types";
import { OverlayWrapper } from "views/ConditionalWrapper";
import DeletePopConfirm from "views/DeletePopConfirm/DeletePopConfirm";
const WorkInfo = React.lazy(() => import("./WorkInfo"));
const WorkingHistory = React.lazy(() => import("./WorkingHistoryInfo"));

pdfMake.vfs = pdfFonts;
const TAB_INFOS = [
  {
    name: "Thông tin cơ bản",
    component: WorkInfo,
  },
  {
    name: "Lịch sử trao đổi",
    component: WorkingHistory,
  },
];
export const WORKING_DETAIL_NOTIFICATION_TOAST =
  "WORKING_DETAIL_NOTIFICATION_TOAST";

class WorkDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeTab: 0,
    };
  }

  createDocDefinition() {
    let { dataItems, working } = this.props;
    const exchangeHistory = working?.WorkingHistoryInfos?.map((item, index) => {
      return [
        {
          text: index + 1,
          width: { wpx: "auto" },
          style: "title_table",
        },
        {
          text: item?.CreatedBy,
          width: { wpx: "auto" },
          style: "title_table",
        },
        {
          // text: getDateDistanceInHumanReadable(item?.CreatedDate) + ' trước',
          text: formatDateToDDMMYYHHmm(item.CreatedDate),
          width: { wpx: "auto" },
          style: "title_table",
        },
        {
          text:
            `- ${item?.Content ?? ""}` +
            "\n" +
            item?.WorkingHistoryDetailInfos?.map((it) => {
              return `- ${it?.Content ?? ""},`;
            }).join("\n"),
          width: { wpx: "auto" },
          style: "title_table",
          fontSize: 11,
        },
      ];
    });

    const docDefinition = {
      pageSize: "A4",
      // pageOrientation: 'landscape',
      content: [
        renderHeaderReportPrint(dataItems, dataImg),
        {
          text: "PHIẾU YÊU CẦU",
          style: "header",
          alignment: "center",
          margin: 10,
          bold: true,
        },
        {
          text: `Người đề xuất: ${working.CreatedBy}`,
          fontSize: 11,
        },
        {
          text: `Nội dung: ${working.Subject}`,
          fontSize: 11,
        },
        {
          text: `Ngày yêu cầu: ${formmatDateToDDMMYYYYY(working.CreatedDate)}`,
          fontSize: 11,
        },
        {
          text: `Ngày hoàn thành: ${formmatDateToDDMMYYYYY(working.CompleteDate)}`,
          fontSize: 11,
        },
        {
          style: "tableExample",
          marginTop: 10,
          table: {
            // widths: [30, 100, 50, "*", "*", 70, 70, 100, "*"],
            widths: [25, 70, 70, "*"],
            body: [
              [
                {
                  text: "STT",
                  width: { wpx: "auto" },
                  style: "title_table",
                },
                {
                  text: "Cập nhật bởi",
                  width: { wpx: "auto" },
                  style: "title_table",
                },
                {
                  text: "Thời gian",
                  width: { wpx: "auto" },
                  style: "title_table",
                },
                {
                  text: "Nội dung trao đổi",
                  width: { wpx: "auto" },
                  style: "title_table",
                },
              ],
              ...exchangeHistory,
            ],
          },
        },
        // ...exchangeHistory
      ],
    };
    return docDefinition;
  }

  onClickPrint = () => {
    const docDefinition = this.createDocDefinition();
    pdfMake.createPdf(docDefinition).print();
  };

  renderHeader() {
    const working = this.props.working;
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <i className="fa fa-align-justify"></i> Chi tiết công việc
          </Col>
          {!isNullOrEmpty(working) && (
            <Col className="pr-3" md="9" xs="9">
              <div style={{ float: "right" }}>
                <Row>
                  <Button
                    className="btn"
                    onClick={(event) => this.onClickPrint()}
                  >
                    <i className="fa fa-print"></i> In
                  </Button>
                  <Button
                    onClick={() => this.props.onClickOpenFormModal(working)}
                    color="warning"
                  >
                    <i className="fa fa-edit" aria-hidden="true"></i>
                    {" Cập nhật"}
                  </Button>
                  <DeletePopConfirm
                    onOk={() => this.props.onClickDelete(working)}
                    onCancel={() => {}}
                    button={{
                      color: "danger",
                    }}
                    confirmTitle={"Thông báo"}
                    okText={"Xóa"}
                    cancelText={"Hủy"}
                    okIcon={"fa fa-check"}
                    cancelIcon={"fa fa-times"}
                    buttonText="Xóa"
                  />
                </Row>
              </div>
            </Col>
          )}
        </Row>
      </div>
    );
  }

  renderTabs() {
    return (
      <Nav tabs>
        {TAB_INFOS.map((tab, tabIndex) => (
          <NavItem key={tabIndex}>
            <NavLink
              active={this.state.activeTab === tabIndex}
              onClick={() => {
                this.setState({ activeTab: tabIndex });
              }}
            >
              {tab.name}
            </NavLink>
          </NavItem>
        ))}
      </Nav>
    );
  }

  renderTabPanes() {
    const props = [
      {
        working: this.props.working,
        onClickDeleteFile: this.props.onClickDeleteFile,
      },
      {
        data: this.props.working,
        onClickDeleteFile: this.props.onClickDeleteFile,
      },
    ];
    return (
      <TabContent activeTab={this.state.activeTab}>
        {TAB_INFOS.map((tab, tabIndex) => (
          <TabPane key={tabIndex} tabId={tabIndex}>
            <tab.component {...this.props} {...props[tabIndex]} />
          </TabPane>
        ))}
      </TabContent>
    );
  }
  renderTitle() {
    const typeStyle = {
      fontSize: 14,
      lineHeight: "22px",
      backgroundColor: "#f6f8f9",
      color: "#151b26",
      marginLeft: 14,
    };
    const titleFontFamily =
      '-apple-MdSystemUpdate,BlinkMacSystemFont,"SegoeUI",Roboto,"Helvetica Neue",Helvetica,Arial,sans-serif';
    const titleStyle = {
      width: "calc(100% + 14px)",
      marginLeft: 14,
      fontFamily: titleFontFamily,
      fontSize: 24,
      fontWeight: 500,
      lineHeight: "32px",
      minHeight: 0,
      paddingBottom: 4,
      paddingTop: 4,
    };
    const subTitleStyle = {
      fontSize: 12,
      marginLeft: 14,
    };
    // const { working } = this.props;
    const working = this.props.working;
    return (
      <div style={{ marginLeft: 14 }}>
        <div style={typeStyle}>
          {working?.WorkingTypeInfo?.Name} #{working?.Id}{" "}
          <div style={titleStyle}>{working?.Subject}</div>
        </div>

        <div style={subTitleStyle}>
          Tạo bởi{" "}
          <a href="#!">{working?.Assigner?.UserName ?? working?.CreatedBy}</a>{" "}
          khoảng{" "}
          <a href="#!">
            {getDateDistanceInHumanReadable(working?.CreatedDate)}
          </a>
        </div>
      </div>
    );
  }
  renderAlert() {
    return (
      <>
        <ToastContainer
          enableMultiContainer={false}
          containerId={WORKING_DETAIL_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </>
    );
  }

  renderFormModal() {
    const { isOpenFormModal, working } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={isOpenFormModal}
                toggle={() => this.props.onClickCloseFormModal()}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={() => this.props.onClickCloseFormModal()}>
                  {working.Id ? "Sửa" : "Thêm"} {SCREEN_NAME.WORKING_LIST.value}
                </ModalHeader>
                <ModalBody>
                  <WorkingFormContainer
                    defaultValue={working}
                    onHandleSubmit={(values) =>
                      this.props.onHandleSubmit(values)
                    }
                    onCloseModal={() => this.props.onClickCloseFormModal()}
                  />
                </ModalBody>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  render() {
    const { formLoading } = this.props;
    return (
      <div>
        <OverlayWrapper active={formLoading}>
          <Row>
            <Col>
              <Card className={styleWithCard()}>
                <CardHeader>{this.renderHeader()}</CardHeader>
                {this.renderTitle()}
                <hr />
                <CardBody>
                  {this.renderTabs()}
                  {this.renderTabPanes()}
                </CardBody>
              </Card>
            </Col>
          </Row>

          {this.renderAlert()}
          {this.renderFormModal()}
        </OverlayWrapper>
      </div>
    );
  }
}

WorkDetail.propTypes = {
  working: PropTypes.object,
  onClickDeleteFile: PropTypes.func,
};

export default WorkDetail;
