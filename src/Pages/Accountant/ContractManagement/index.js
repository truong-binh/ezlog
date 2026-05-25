import React from "react";
import { connect } from "react-redux";
import Select from "react-select";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Input,
  InputGroup,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  FormGroup,
} from "reactstrap";
import { updateShowAlert } from "actions";
import {
  getContractList,
  createContract,
  updateContract,
  deleteContract,
  deleteAttachment,
  uploadContractFile,
  getCustomerList,
  getCustomerById,
} from "actions/accounting/contractManagement";
import { message, Tooltip } from "antd";
import { CloseOutlined, CloudUploadOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, EyeOutlined, PaperClipOutlined, PlusOutlined, SaveOutlined, SearchOutlined } from "@ant-design/icons";
import { formmatDateToDDMMYYYYY } from "commons/utils.js";
import {
  EMPTY_PAGING_RESULT_MSG,
  TIME_SHOW_ALERT_MESS,
} from "const/common.js";
import { headerPaging, styleWithCard } from "const/styleConstant";
import { OverlayWrapper } from "views/ConditionalWrapper";
import CustomizeTable from "views/CustomizeTable/CustomizeTableNew";
import CustomizePaginationNew from "views/CustomizePaginationNew";

const DeletePopConfirm = React.lazy(
  () => import("../../../views/DeletePopConfirm/DeletePopConfirm"),
);
const HeaderCardTitleAndZoom = React.lazy(
  () => import("containers/HeaderCardTitleAndZoom"),
);
const CustomAlert = React.lazy(() => import("views/CustomAlert"));

const CONTRACT_TYPE_MAP = {
  1: "1 chiều",
  2: "2 chiều",
};

const INIT_FORM = {
  CustomerId: null,
  CustomerName: "",
  Address: "",
  PhoneNumber: "",
  Abbr: "",
  ContractNumber: "",
  ContractDate: "",
  ContractType: 1,
  PaymentMethod: "",
  BankAccountNumber: "",
  RepresentativeName: "",
  RepresentativePosition: "",
  ContractNote: "",
  Attachments: [],
};

const CONTRACT_STATUS_MAP = {
  1: "Còn hiệu lực",
  0: "Hết hiệu lực",
};

const TITLE_CREATE_FORM = "Thêm mới hợp đồng";
const TITLE_EDIT_FORM = "Cập nhật hợp đồng";
const TITLE_DETAIL_FORM = "Chi tiết hợp đồng";

const CONTRACT_COLUMNS = [
  { index: "STT", label: "STT", Size: 60 },
  { index: "ContractNumber", label: "Số hợp đồng", Size: 150 },
  { index: "ContractDateDisplay", label: "Ngày hợp đồng", Size: 140 },
  { index: "ContractTypeName", label: "Loại hợp đồng", Size: 160 },
  { index: "CustomerName", label: "Khách hàng", Size: 200 },
  { index: "PaymentMethod", label: "Phương thức", Size: 150 },
  { index: "BankAccountNumber", label: "Số TK", Size: 160 },
  { index: "RepresentativeName", label: "Người đại diện", Size: 150 },
  { index: "RepresentativePosition", label: "Chức vụ", Size: 120 },
  { index: "AttachmentFiles", label: "File đính kèm", Size: 200 },
  { index: "actions", label: "Hành động", Size: 60 },
  { index: "ContractStatusDisplay", label: "Trạng thái", Size: 130 },
  { index: "ContractNote", label: "Ghi chú", Size: 200 },
];

class ContractManagement extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      renderAlert: false,
      isShowModal: false,
      modalStatus: "create",
      modalData: {},
      formData: { ...INIT_FORM },
      editId: null,
      uploadedAttachments: [],
      selectedFiles: [],
      listPerPage: [],
      filterContractNumber: "",
      filterCustomerName: "",
      filterDateFrom: "",
      filterDateTo: "",
    };
    this.table = React.createRef();
    this.attachmentFileInputRef = React.createRef();
    this._uploadContractId = null;
  }

  componentDidMount() {
    const { pageNo, pageSize } = this.props.pagination || {};
    this.props.getContractList(pageNo || 1, pageSize || 20);
    this.props.getCustomerList();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (this.props.listData !== nextProps.listData) {
      this.setState({ listPerPage: nextProps.listData });
      this.fetchCustomerNames(nextProps.listData);
      
      if (this.state.isShowModal && this.state.editId) {
        const updatedItem = nextProps.listData?.find((item) => item.Id === this.state.editId);
        if (updatedItem) {
          this.setState((prev) => ({
            formData: {
               ...prev.formData,
               Attachments: updatedItem.Attachments || [],
            }
          }));
        }
      }
    }
  }

  fetchCustomerNames = (list) => {
    if (!list || !Array.isArray(list)) return;
    const { customerNameMap } = this.props;
    const uniqueIds = [...new Set(list.map((item) => item.CustomerId).filter(Boolean))];
    uniqueIds.forEach((id) => {
      if (!customerNameMap[id]) {
        this.props.getCustomerById(id);
      }
    });
  };

  UNSAFE_componentWillUpdate(nextProps) {
    if (nextProps.loading) {
      return;
    }
    if (nextProps.isShowMessage) {
      if (this.state.renderAlert) {
        return;
      }
      this.setState({ renderAlert: nextProps.isShowMessage });
      this.props.updateShowAlert();
      setTimeout(() => {
        this.setState({ renderAlert: false });
      }, TIME_SHOW_ALERT_MESS);
    }
    if (nextProps.isCloseModal && !this.props.isCloseModal) {
      this.handleCloseModal();
      const { pageNo, pageSize } = this.props.pagination || {};
      this.props.getContractList(pageNo || 1, pageSize || 20, this.getFilters());
    }
  }

  handleOpenModal = (status, modalData) => {
    if ((status === "edit" || status === "detail") && modalData) {
      this.setState({
        isShowModal: true,
        modalStatus: status,
        modalData: modalData,
        editId: modalData.Id,
        formData: {
          CustomerId: modalData.CustomerId,
          ContractNumber: modalData.ContractNumber || "",
          ContractDate: modalData.ContractDate
            ? modalData.ContractDate.substring(0, 10)
            : "",
          ContractType: modalData.ContractType || 1,
          PaymentMethod: modalData.PaymentMethod || "",
          BankAccountNumber: modalData.BankAccountNumber || "",
          RepresentativeName: modalData.RepresentativeName || "",
          RepresentativePosition: modalData.RepresentativePosition || "",
          ContractNote: modalData.ContractNote || "",
          ContractStatus: modalData.ContractStatus ?? 1,
          Attachments: modalData.Attachments || [],
        },
        uploadedAttachments: modalData.Attachments || [],
        selectedFiles: [],
      });
    } else {
      this.setState({
        isShowModal: true,
        modalStatus: "create",
        modalData: {},
        editId: null,
        formData: { ...INIT_FORM },
        uploadedAttachments: [],
        selectedFiles: [],
      });
    }
  };

  handleCloseModal = () => {
    this.setState({
      isShowModal: false,
      formData: { ...INIT_FORM },
      editId: null,
      uploadedAttachments: [],
      selectedFiles: [],
    });
  };

  handleChange = (field, value) => {
    this.setState((prev) => ({
      formData: { ...prev.formData, [field]: value },
    }));
  };

  handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Store raw files, will be sent with FormData on submit
    this.setState((prev) => ({
      selectedFiles: [...prev.selectedFiles, ...files],
    }));
    e.target.value = "";
  };

  removeAttachment = (index, type) => {
    if (type === "existing") {
      this.setState((prev) => ({
        uploadedAttachments: prev.uploadedAttachments.filter(
          (_, i) => i !== index,
        ),
      }));
    } else {
      this.setState((prev) => ({
        selectedFiles: prev.selectedFiles.filter((_, i) => i !== index),
      }));
    }
  };

  onHandleSubmit = () => {
    const { modalStatus, formData, editId, selectedFiles } = this.state;
    if (modalStatus === "create") {
      const contractData = {
        customerId: formData.CustomerId,
        customerName: formData.CustomerName,
        address: formData.Address,
        phoneNumber: formData.PhoneNumber,
        abbr: formData.Abbr,
        contractNumber: formData.ContractNumber,
        contractDate: formData.ContractDate,
        contractType: Number(formData.ContractType),
        paymentMethod: formData.PaymentMethod,
        bankAccountNumber: formData.BankAccountNumber,
        representativeName: formData.RepresentativeName,
        representativePosition: formData.RepresentativePosition,
        contractNote: formData.ContractNote,
      };
      const fd = new FormData();
      fd.append("contractJson", JSON.stringify(contractData));
      selectedFiles.forEach((file) => {
        fd.append("files", file);
      });
      this.props.createContract(fd);
    } else {
      const payload = {
        id: editId,
        customerId: formData.CustomerId,
        contractNumber: formData.ContractNumber,
        contractDate: formData.ContractDate,
        contractType: Number(formData.ContractType),
        paymentMethod: formData.PaymentMethod,
        bankAccountNumber: formData.BankAccountNumber,
        representativeName: formData.RepresentativeName,
        representativePosition: formData.RepresentativePosition,
        contractNote: formData.ContractNote,
        contractStatus: Number(formData.ContractStatus),
      };
      this.props.updateContract(editId, payload);
    }
  };

  onClickDelete = (id) => {
    this.props.deleteContract(id).then(() => {
      const { pageNo, pageSize } = this.props.pagination || {};
      this.props.getContractList(pageNo || 1, pageSize || 20, this.getFilters());
    });
  };

  handleOnChangePage = (page, pageSize) => {
    this.props.getContractList(page, pageSize, this.getFilters());
  };

  getFilters = () => {
    const { filterContractNumber, filterCustomerName, filterDateFrom, filterDateTo } = this.state;
    return {
      contractNumber: filterContractNumber || undefined,
      customerName: filterCustomerName || undefined,
      dateFrom: filterDateFrom || undefined,
      dateTo: filterDateTo || undefined,
    };
  };

  handleSearch = () => {
    const { pageSize } = this.props.pagination || {};
    this.props.getContractList(1, pageSize || 20, this.getFilters());
  };

  handleCustomerSelect = (opt) => {
    if (!opt) {
      this.setState((prev) => ({
        formData: {
          ...prev.formData,
          CustomerId: null,
          CustomerName: "",
          Abbr: "",
          Address: "",
        },
      }));
      return;
    }
    const { customerList } = this.props;
    const customer = customerList?.find((c) => c.Id === opt.value);
    this.setState((prev) => ({
      formData: {
        ...prev.formData,
        CustomerId: opt.value,
        CustomerName: customer?.CustomerName || customer?.Name || opt.label,
        Abbr: customer?.Abbr || customer?.ShortName || "",
        Address: customer?.Address || "",
      },
    }));
  };

  getCustomerOptions = () => {
    const { customerList } = this.props;
    if (!customerList || !Array.isArray(customerList)) return [];
    return customerList.map((c) => ({
      value: c.Id,
      label: c.CustomerName || c.Name || `Khách hàng #${c.Id}`,
    }));
  };

  renderShowAlert() {
    return (
      <React.Fragment>
        {this.state.renderAlert ? (
          <CustomAlert
            type={this.props.typeMessage}
            message={this.props.message}
          />
        ) : null}
      </React.Fragment>
    );
  }

  renderActions(item) {
    return (
      <React.Fragment>
        <div className="action-btn">
          <Button
            className="button-action"
            onClick={() => this.handleOpenModal("detail", item)}
            title="Chi tiết"
          >
            <EyeOutlined />
          </Button>
          <Button
            className="button-action"
            onClick={() => this.handleOpenModal("edit", item)}
            title="Chỉnh sửa"
          >
            <EditOutlined />
          </Button>
          <DeletePopConfirm
            onOk={() => this.onClickDelete(item.Id)}
            onCancel={() => {}}
            confirmTitle={"Thông báo"}
            okText={"Xóa"}
            cancelText={"Hủy"}
            okIcon={"fa fa-check"}
            cancelIcon={"fa fa-times"}
            className="button-action"
          />
        </div>
      </React.Fragment>
    );
  }

  renderExportFile() {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HeaderCardTitleAndZoom title="Quản lý hợp đồng" />
          </Col>
          <Col md="9" xs="9">
            <InputGroup className={headerPaging}>
              <Button
                className="btn-primary"
                onClick={() => this.handleOpenModal("create")}
              >
                <PlusOutlined /> Thêm mới
              </Button>
            </InputGroup>
          </Col>
        </Row>
      </div>
    );
  }

  renderHeaderTable() {
    return (
      <React.Fragment>
        <Row className="mb-2" style={{ alignItems: "flex-end" }}>
          <Col sm={12} md={3}>
            <Label className="mb-1">Số hợp đồng</Label>
            <Input
              type="text"
              value={this.state.filterContractNumber}
              onChange={(e) => this.setState({ filterContractNumber: e.target.value })}
              placeholder="Nhập số hợp đồng"
              onKeyDown={(e) => e.key === "Enter" && this.handleSearch()}
            />
          </Col>
          <Col sm={12} md={3}>
            <Label className="mb-1">Khách hàng</Label>
            <Input
              type="text"
              value={this.state.filterCustomerName}
              onChange={(e) => this.setState({ filterCustomerName: e.target.value })}
              placeholder="Nhập Khách hàng"
              onKeyDown={(e) => e.key === "Enter" && this.handleSearch()}
            />
          </Col>
          <Col sm={12} md={2}>
            <Label className="mb-1">Từ ngày</Label>
            <Input
              type="date"
              value={this.state.filterDateFrom}
              onChange={(e) => this.setState({ filterDateFrom: e.target.value })}
            />
          </Col>
          <Col sm={12} md={2}>
            <Label className="mb-1">Đến ngày</Label>
            <Input
              type="date"
              value={this.state.filterDateTo}
              onChange={(e) => this.setState({ filterDateTo: e.target.value })}
            />
          </Col>
          <Col sm={12} md={2}>
            <Button color="secondary" onClick={this.handleSearch}>
              <SearchOutlined /> Tìm kiếm
            </Button>
          </Col>
        </Row>
        <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={8}></Col>
            <Col sm={12} md={12} lg={12} xl={4}>
              <Modal
                backdrop="static"
                isOpen={this.state.isShowModal}
                toggle={this.handleCloseModal}
                className={"modal-primary modal-lg " + this.props.className}
              >
                <ModalHeader toggle={this.handleCloseModal}>
                  {this.state.modalStatus === "create"
                    ? TITLE_CREATE_FORM
                    : this.state.modalStatus === "edit"
                    ? TITLE_EDIT_FORM
                    : TITLE_DETAIL_FORM}
                </ModalHeader>
                <ModalBody>
                  {this.renderForm()}
                </ModalBody>
                <ModalFooter>
                  {this.state.modalStatus !== "detail" && (
                    <Button
                      color="primary"
                      onClick={this.onHandleSubmit}
                      disabled={this.props.loading}
                    >
                      <SaveOutlined /> Lưu
                    </Button>
                  )}
                  <Button color="secondary" onClick={this.handleCloseModal}>
                    <CloseOutlined /> Đóng
                  </Button>
                </ModalFooter>
              </Modal>
            </Col>
          </Row>
        </Col>
      </Row>
      </React.Fragment>
    );
  }

  renderDetailView = () => {
    const { formData, editId } = this.state;
    const { customerNameMap } = this.props;
    const attachments = formData.Attachments || [];
    const isActive = Number(formData.ContractStatus) === 1;
    const contractTypeName = formData.ContractType == 1 ? "1 chiều" : "2 chiều";
    const customerName = customerNameMap[formData.CustomerId] || formData.CustomerName || "—";

    const fieldStyle = {
      background: "#fff",
      border: "1px solid #e8e8e8",
      borderRadius: 8,
      padding: "12px 16px",
      flex: 1,
    };
    const fieldLabel = {
      fontSize: 11,
      color: "#8c8c8c",
      marginBottom: 4,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    };
    const fieldValue = {
      fontSize: 14,
      fontWeight: 600,
      color: "#1a1a1a",
      margin: 0,
    };
    const sectionTitle = {
      display: "flex",
      alignItems: "center",
      gap: 8,
      fontWeight: 700,
      fontSize: 14,
      marginBottom: 10,
      color: "#333",
    };

    return (
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14 }}>
        <style>{`
          .contract-detail-field { transition: box-shadow 0.2s; }
          .contract-detail-field:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
          .contract-att-row { display:flex; align-items:center; gap:10px; background:#fff; border:1px solid #e8e8e8; border-radius:8px; padding:10px 14px; margin-bottom:8px; }
          .contract-att-row:hover { box-shadow:0 2px 8px rgba(0,0,0,0.08); }
          .contract-upload-btn { display:flex; align-items:center; justify-content:center; gap:8px; border:2px dashed #d9d9d9; border-radius:8px; padding:12px; cursor:pointer; color:#595959; background:#fafafa; transition:border-color 0.2s, color 0.2s; }
          .contract-upload-btn:hover { border-color:#40a9ff; color:#1890ff; }
        `}</style>

        {/* Header Banner */}
        <div style={{ background: "linear-gradient(135deg, #f0faf4 0%, #e6f7ff 100%)", border: "1px solid #d6e4ff", borderRadius: 12, padding: "16px 20px", marginBottom: 20, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, background: "linear-gradient(135deg, #52c41a, #1890ff)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <PaperClipOutlined style={{ fontSize: 24, color: "#fff" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: "#1a1a1a" }}>
                Hợp đồng {formData.ContractNumber || "—"}
              </span>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 20,
                background: isActive ? "#f6ffed" : "#fff1f0",
                color: isActive ? "#52c41a" : "#ff4d4f",
                border: `1px solid ${isActive ? "#b7eb8f" : "#ffa39e"}`,
                textTransform: "uppercase", letterSpacing: "0.5px",
              }}>
                {isActive ? "Còn hiệu lực" : "Hết hiệu lực"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 24, marginTop: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: "#595959" }}>
                <span style={{ fontSize: 10, display: "block", color: "#8c8c8c", textTransform: "uppercase" }}>Khách hàng</span>
                <strong>{customerName}</strong>
              </span>
              <span style={{ fontSize: 12, color: "#595959" }}>
                <span style={{ fontSize: 10, display: "block", color: "#8c8c8c", textTransform: "uppercase" }}>Ngày hợp đồng</span>
                <strong>{formData.ContractDate ? formmatDateToDDMMYYYYY(formData.ContractDate) : "—"}</strong>
              </span>
              <span style={{ fontSize: 12, color: "#595959" }}>
                <span style={{ fontSize: 10, display: "block", color: "#8c8c8c", textTransform: "uppercase" }}>Người đại diện</span>
                <strong>{formData.RepresentativeName || "—"}</strong>
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {/* Left column */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* General Information */}
            <div style={{ marginBottom: 16 }}>
              <div style={sectionTitle}>
                <span style={{ width: 18, height: 18, background: "#1890ff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 900 }}>i</span>
                </span>
                Thông tin chung
              </div>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <div className="contract-detail-field" style={fieldStyle}>
                  <div style={fieldLabel}>Loại hợp đồng</div>
                  <div style={fieldValue}>{contractTypeName}</div>
                </div>
                <div className="contract-detail-field" style={fieldStyle}>
                  <div style={fieldLabel}>Phương thức TT</div>
                  <div style={fieldValue}>{formData.PaymentMethod || "—"}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <div className="contract-detail-field" style={fieldStyle}>
                  <div style={fieldLabel}>Số tài khoản</div>
                  <div style={fieldValue}>{formData.BankAccountNumber || "—"}</div>
                </div>
                <div className="contract-detail-field" style={fieldStyle}>
                  <div style={fieldLabel}>Trạng thái</div>
                  <div style={fieldValue}>
                    <span style={{
                      padding: "2px 10px", borderRadius: 20, fontSize: 12,
                      background: isActive ? "#f6ffed" : "#fff1f0",
                      color: isActive ? "#52c41a" : "#ff4d4f",
                    }}>
                      {isActive ? "Còn hiệu lực" : "Hết hiệu lực"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Representative Details */}
            <div style={{ marginBottom: 16 }}>
              <div style={sectionTitle}>
                <span style={{ fontSize: 16 }}>👤</span>
                Người đại diện
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <div className="contract-detail-field" style={fieldStyle}>
                  <div style={fieldLabel}>Họ và tên</div>
                  <div style={fieldValue}>{formData.RepresentativeName || "—"}</div>
                </div>
                <div className="contract-detail-field" style={fieldStyle}>
                  <div style={fieldLabel}>Chức vụ</div>
                  <div style={fieldValue}>{formData.RepresentativePosition || "—"}</div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <div style={sectionTitle}>
                <span style={{ fontSize: 16 }}>≡</span>
                Ghi chú
              </div>
              <div style={{ background: "#fafafa", border: "1px solid #e8e8e8", borderRadius: 8, padding: "12px 16px", minHeight: 60, color: formData.ContractNote ? "#595959" : "#bfbfbf", fontStyle: formData.ContractNote ? "italic" : "normal" }}>
                {formData.ContractNote || "Không có ghi chú"}
              </div>
            </div>
          </div>

          {/* Right column – Attachments */}
          <div style={{ width: 260, flexShrink: 0 }}>
            <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={sectionTitle}>
                  <span style={{ fontSize: 16 }}>📎</span>
                  File đính kèm
                </div>
                {attachments.length > 0 && (
                  <span style={{ background: "#e6f7ff", color: "#1890ff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>
                    {attachments.length} FILE
                  </span>
                )}
              </div>

              {attachments.length === 0 && (
                <div style={{ color: "#bfbfbf", textAlign: "center", padding: "16px 0", fontSize: 13 }}>Chưa có file đính kèm</div>
              )}

              {attachments.map((att, idx) => (
                <div key={idx} className="contract-att-row">
                  <div style={{ width: 36, height: 36, background: "#fff1f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <PaperClipOutlined style={{ fontSize: 18, color: "#ff4d4f" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Tooltip title={att.Files_Name}>
                      <div style={{ fontWeight: 600, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.Files_Name}</div>
                    </Tooltip>
                  </div>
                  <Tooltip title="Tải xuống">
                    <a onClick={() => this.onClickDownloadFile(att)} style={{ cursor: "pointer", color: "#52c41a", flexShrink: 0 }}>
                      <DownloadOutlined style={{ fontSize: 16 }} />
                    </a>
                  </Tooltip>
                  <React.Suspense fallback={null}>
                    <DeletePopConfirm
                      onOk={() => this.onDeleteAttachment(att.Id)}
                      onCancel={() => {}}
                      confirmTitle="Xác nhận xóa file?"
                      okText="Xóa"
                      cancelText="Hủy"
                      okIcon="fa fa-check"
                      cancelIcon="fa fa-times"
                      className="button-action"
                    />
                  </React.Suspense>
                </div>
              ))}

              <div
                className="contract-upload-btn"
                onClick={() => this.onAddAttachment(editId)}
              >
                <CloudUploadOutlined style={{ fontSize: 16 }} />
                <span style={{ fontSize: 13 }}>Thêm file đính kèm</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  renderEditView = () => {
    const { formData, editId } = this.state;
    const { customerNameMap } = this.props;
    const attachments = formData.Attachments || [];
    const isActive = Number(formData.ContractStatus) === 1;
    const customerName = customerNameMap[formData.CustomerId] || formData.CustomerName || "—";
    const customerOptions = this.getCustomerOptions();
    const selectedCustomer = customerOptions.find((o) => o.value == formData.CustomerId);

    const sectionCard = {
      background: "#fff",
      border: "1px solid #e8e8e8",
      borderRadius: 12,
      padding: "16px 18px",
      marginBottom: 14,
    };
    const sectionTitle = {
      display: "flex", alignItems: "center", gap: 8,
      fontWeight: 700, fontSize: 14, marginBottom: 14, color: "#333",
      borderBottom: "1px solid #f0f0f0", paddingBottom: 10,
    };
    const fieldLabel = {
      fontSize: 11, color: "#8c8c8c", marginBottom: 4,
      textTransform: "uppercase", letterSpacing: "0.5px", display: "block",
    };
    const inputStyle = {
      borderRadius: 7, border: "1px solid #d9d9d9",
      padding: "6px 10px", width: "100%", fontSize: 13,
      transition: "border-color 0.2s",
    };

    return (
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14 }}>
        <style>{`
          .edit-input:focus { border-color: #40a9ff !important; outline: none; box-shadow: 0 0 0 2px rgba(24,144,255,0.12); }
          .contract-att-row { display:flex; align-items:center; gap:10px; background:#fff; border:1px solid #e8e8e8; border-radius:8px; padding:10px 14px; margin-bottom:8px; }
          .contract-att-row:hover { box-shadow:0 2px 8px rgba(0,0,0,0.08); }
          .contract-upload-btn { display:flex; align-items:center; justify-content:center; gap:8px; border:2px dashed #d9d9d9; border-radius:8px; padding:12px; cursor:pointer; color:#595959; background:#fafafa; transition:border-color 0.2s, color 0.2s; margin-top: 8px; }
          .contract-upload-btn:hover { border-color:#40a9ff; color:#1890ff; }
        `}</style>

        {/* Header Banner */}
        <div style={{ background: "linear-gradient(135deg, #fff7e6 0%, #e6f7ff 100%)", border: "1px solid #ffe7ba", borderRadius: 12, padding: "14px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, background: "linear-gradient(135deg, #fa8c16, #1890ff)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <EditOutlined style={{ fontSize: 22, color: "#fff" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#1a1a1a" }}>
                Hợp đồng {formData.ContractNumber || "—"}
              </span>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 20,
                background: isActive ? "#f6ffed" : "#fff1f0",
                color: isActive ? "#52c41a" : "#ff4d4f",
                border: `1px solid ${isActive ? "#b7eb8f" : "#ffa39e"}`,
              }}>
                {isActive ? "Còn hiệu lực" : "Hết hiệu lực"}
              </span>
            </div>
            <div style={{ fontSize: 12, color: "#8c8c8c", marginTop: 4 }}>
              Khách hàng: <strong style={{ color: "#595959" }}>{customerName}</strong>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {/* Left col */}
          <div style={{ flex: 1, minWidth: 0 }}>

            {/* Thông tin chung */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ width: 18, height: 18, background: "#1890ff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 900 }}>i</span>
                </span>
                Thông tin chung
              </div>
              <Row>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Khách hàng <span style={{ color: "#ff4d4f" }}>*</span></label>
                  <Select
                    options={customerOptions}
                    value={selectedCustomer || null}
                    onChange={this.handleCustomerSelect}
                    placeholder="Chọn khách hàng..."
                    isClearable
                    styles={{ control: (b) => ({ ...b, borderRadius: 7, fontSize: 13, minHeight: 34 }) }}
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Số hợp đồng <span style={{ color: "#ff4d4f" }}>*</span></label>
                  <input
                    className="edit-input"
                    style={inputStyle}
                    type="text"
                    value={formData.ContractNumber}
                    onChange={(e) => this.handleChange("ContractNumber", e.target.value)}
                    placeholder="Nhập số hợp đồng"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Ngày hợp đồng</label>
                  <input
                    className="edit-input"
                    style={inputStyle}
                    type="date"
                    value={formData.ContractDate}
                    onChange={(e) => this.handleChange("ContractDate", e.target.value)}
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Loại hợp đồng</label>
                  <select
                    className="edit-input"
                    style={inputStyle}
                    value={formData.ContractType}
                    onChange={(e) => this.handleChange("ContractType", e.target.value)}
                  >
                    <option value={1}>1 chiều</option>
                    <option value={2}>2 chiều</option>
                  </select>
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Phương thức TT</label>
                  <input
                    className="edit-input"
                    style={inputStyle}
                    type="text"
                    value={formData.PaymentMethod}
                    onChange={(e) => this.handleChange("PaymentMethod", e.target.value)}
                    placeholder="Nhập phương thức TT"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Số tài khoản</label>
                  <input
                    className="edit-input"
                    style={inputStyle}
                    type="text"
                    value={formData.BankAccountNumber}
                    onChange={(e) => this.handleChange("BankAccountNumber", e.target.value)}
                    placeholder="Nhập số TK"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 0 }}>
                  <label style={fieldLabel}>Trạng thái</label>
                  <select
                    className="edit-input"
                    style={inputStyle}
                    value={formData.ContractStatus}
                    onChange={(e) => this.handleChange("ContractStatus", e.target.value)}
                  >
                    <option value={1}>Còn hiệu lực</option>
                    <option value={0}>Hết hiệu lực</option>
                  </select>
                </Col>
              </Row>
            </div>

            {/* Người đại diện */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ fontSize: 16 }}>👤</span>
                Người đại diện
              </div>
              <Row>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Họ và tên</label>
                  <input
                    className="edit-input"
                    style={inputStyle}
                    type="text"
                    value={formData.RepresentativeName}
                    onChange={(e) => this.handleChange("RepresentativeName", e.target.value)}
                    placeholder="Nhập tên người đại diện"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Chức vụ</label>
                  <input
                    className="edit-input"
                    style={inputStyle}
                    type="text"
                    value={formData.RepresentativePosition}
                    onChange={(e) => this.handleChange("RepresentativePosition", e.target.value)}
                    placeholder="Nhập chức vụ"
                  />
                </Col>
              </Row>
            </div>

            {/* Ghi chú */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ fontSize: 16 }}>≡</span>
                Ghi chú
              </div>
              <textarea
                className="edit-input"
                style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                value={formData.ContractNote}
                onChange={(e) => this.handleChange("ContractNote", e.target.value)}
                placeholder="Nhập ghi chú"
              />
            </div>
          </div>

          {/* Right col – Attachments */}
          <div style={{ width: 260, flexShrink: 0 }}>
            <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ ...sectionTitle, marginBottom: 0, borderBottom: "none", paddingBottom: 0 }}>
                  <span style={{ fontSize: 16 }}>📎</span>
                  File đính kèm
                </div>
                {attachments.length > 0 && (
                  <span style={{ background: "#e6f7ff", color: "#1890ff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>
                    {attachments.length} FILE
                  </span>
                )}
              </div>
              <div style={{ borderBottom: "1px solid #f0f0f0", marginBottom: 12 }} />

              {attachments.length === 0 && (
                <div style={{ color: "#bfbfbf", textAlign: "center", padding: "12px 0", fontSize: 13 }}>
                  Chưa có file đính kèm
                </div>
              )}

              {attachments.map((att, idx) => (
                <div key={idx} className="contract-att-row">
                  <div style={{ width: 34, height: 34, background: "#fff1f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <PaperClipOutlined style={{ fontSize: 16, color: "#ff4d4f" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Tooltip title={att.Files_Name}>
                      <div style={{ fontWeight: 600, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {att.Files_Name}
                      </div>
                    </Tooltip>
                  </div>
                  <Tooltip title="Tải xuống">
                    <a onClick={() => this.onClickDownloadFile(att)} style={{ cursor: "pointer", color: "#52c41a", flexShrink: 0 }}>
                      <DownloadOutlined style={{ fontSize: 15 }} />
                    </a>
                  </Tooltip>
                  <React.Suspense fallback={null}>
                    <DeletePopConfirm
                      onOk={() => this.onDeleteAttachment(att.Id)}
                      onCancel={() => {}}
                      confirmTitle="Xác nhận xóa file?"
                      okText="Xóa"
                      cancelText="Hủy"
                      okIcon="fa fa-check"
                      cancelIcon="fa fa-times"
                      className="button-action"
                    />
                  </React.Suspense>
                </div>
              ))}

              <div className="contract-upload-btn" onClick={() => this.onAddAttachment(editId)}>
                <CloudUploadOutlined style={{ fontSize: 16 }} />
                <span style={{ fontSize: 13 }}>Thêm file đính kèm</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  renderForm = () => {
    const { formData, selectedFiles, modalStatus } = this.state;
    if (modalStatus === "detail") {
      return this.renderDetailView();
    }
    if (modalStatus === "edit") {
      return this.renderEditView();
    }
    const customerOptions = this.getCustomerOptions();
    const selectedCustomer = customerOptions.find(
      (o) => o.value == formData.CustomerId,
    );

    const sectionCard = {
      background: "#fff",
      border: "1px solid #e8e8e8",
      borderRadius: 12,
      padding: "16px 18px",
      marginBottom: 14,
    };
    const sectionTitle = {
      display: "flex", alignItems: "center", gap: 8,
      fontWeight: 700, fontSize: 14, marginBottom: 14, color: "#333",
      borderBottom: "1px solid #f0f0f0", paddingBottom: 10,
    };
    const fieldLabel = {
      fontSize: 11, color: "#8c8c8c", marginBottom: 4,
      textTransform: "uppercase", letterSpacing: "0.5px", display: "block",
    };
    const inputStyle = {
      borderRadius: 7, border: "1px solid #d9d9d9",
      padding: "6px 10px", width: "100%", fontSize: 13,
      transition: "border-color 0.2s",
    };

    return (
      <div style={{ fontFamily: "Inter, sans-serif", fontSize: 14 }}>
        <style>{`
          .create-input:focus { border-color: #40a9ff !important; outline: none; box-shadow: 0 0 0 2px rgba(24,144,255,0.12); }
          .contract-create-att-row { display:flex; align-items:center; gap:10px; background:#fff; border:1px solid #e8e8e8; border-radius:8px; padding:10px 14px; margin-bottom:8px; }
          .contract-create-att-row:hover { box-shadow:0 2px 8px rgba(0,0,0,0.08); }
          .contract-create-upload-btn { display:flex; align-items:center; justify-content:center; gap:8px; border:2px dashed #d9d9d9; border-radius:8px; padding:12px; cursor:pointer; color:#595959; background:#fafafa; transition:border-color 0.2s, color 0.2s; margin-top: 8px; }
          .contract-create-upload-btn:hover { border-color:#40a9ff; color:#1890ff; }
        `}</style>

        {/* Header Banner */}
        <div style={{ background: "linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%)", border: "1px solid #d6e4ff", borderRadius: 12, padding: "14px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, background: "linear-gradient(135deg, #1890ff, #722ed1)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <PlusOutlined style={{ fontSize: 22, color: "#fff" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a1a" }}>
              Thêm mới hợp đồng
            </div>
            <div style={{ fontSize: 12, color: "#8c8c8c", marginTop: 4 }}>
              Nhập thông tin để tạo hợp đồng mới
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {/* Left col */}
          <div style={{ flex: 1, minWidth: 0 }}>

            {/* Thông tin khách hàng */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ width: 18, height: 18, background: "#1890ff", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 900 }}>i</span>
                </span>
                Thông tin khách hàng
              </div>
              <Row>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Khách hàng <span style={{ color: "#ff4d4f" }}>*</span></label>
                  <Select
                    options={customerOptions}
                    value={selectedCustomer || null}
                    onChange={this.handleCustomerSelect}
                    placeholder="Chọn khách hàng..."
                    isClearable
                    styles={{ control: (b) => ({ ...b, borderRadius: 7, fontSize: 13, minHeight: 34 }) }}
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Tên khách hàng</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.CustomerName}
                    onChange={(e) => this.handleChange("CustomerName", e.target.value)}
                    placeholder="Nhập Khách hàng"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Tên viết tắt</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.Abbr}
                    onChange={(e) => this.handleChange("Abbr", e.target.value)}
                    placeholder="Nhập tên viết tắt"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Địa chỉ</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.Address}
                    onChange={(e) => this.handleChange("Address", e.target.value)}
                    placeholder="Nhập địa chỉ"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Số điện thoại</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.PhoneNumber}
                    onChange={(e) => this.handleChange("PhoneNumber", e.target.value)}
                    placeholder="Nhập số điện thoại"
                  />
                </Col>
              </Row>
            </div>

            {/* Thông tin hợp đồng */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ width: 18, height: 18, background: "#52c41a", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 900 }}>✓</span>
                </span>
                Thông tin hợp đồng
              </div>
              <Row>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Số hợp đồng <span style={{ color: "#ff4d4f" }}>*</span></label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.ContractNumber}
                    onChange={(e) => this.handleChange("ContractNumber", e.target.value)}
                    placeholder="Nhập số hợp đồng"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Ngày hợp đồng</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="date"
                    value={formData.ContractDate}
                    onChange={(e) => this.handleChange("ContractDate", e.target.value)}
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Loại hợp đồng</label>
                  <select
                    className="create-input"
                    style={inputStyle}
                    value={formData.ContractType}
                    onChange={(e) => this.handleChange("ContractType", e.target.value)}
                  >
                    <option value={1}>1 chiều</option>
                    <option value={2}>2 chiều</option>
                  </select>
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Phương thức TT</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.PaymentMethod}
                    onChange={(e) => this.handleChange("PaymentMethod", e.target.value)}
                    placeholder="Nhập phương thức TT"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Số tài khoản</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.BankAccountNumber}
                    onChange={(e) => this.handleChange("BankAccountNumber", e.target.value)}
                    placeholder="Nhập số TK"
                  />
                </Col>
              </Row>
            </div>

            {/* Người đại diện */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ fontSize: 16 }}>👤</span>
                Người đại diện
              </div>
              <Row>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Họ và tên</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.RepresentativeName}
                    onChange={(e) => this.handleChange("RepresentativeName", e.target.value)}
                    placeholder="Nhập tên người đại diện"
                  />
                </Col>
                <Col md={6} style={{ marginBottom: 12 }}>
                  <label style={fieldLabel}>Chức vụ</label>
                  <input
                    className="create-input"
                    style={inputStyle}
                    type="text"
                    value={formData.RepresentativePosition}
                    onChange={(e) => this.handleChange("RepresentativePosition", e.target.value)}
                    placeholder="Nhập chức vụ"
                  />
                </Col>
              </Row>
            </div>

            {/* Ghi chú */}
            <div style={sectionCard}>
              <div style={sectionTitle}>
                <span style={{ fontSize: 16 }}>≡</span>
                Ghi chú
              </div>
              <textarea
                className="create-input"
                style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                value={formData.ContractNote}
                onChange={(e) => this.handleChange("ContractNote", e.target.value)}
                placeholder="Nhập ghi chú"
              />
            </div>
          </div>

          {/* Right col – File đính kèm */}
          <div style={{ width: 260, flexShrink: 0 }}>
            <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ ...sectionTitle, marginBottom: 0, borderBottom: "none", paddingBottom: 0 }}>
                  <span style={{ fontSize: 16 }}>📎</span>
                  File đính kèm
                </div>
                {selectedFiles.length > 0 && (
                  <span style={{ background: "#e6f7ff", color: "#1890ff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>
                    {selectedFiles.length} FILE
                  </span>
                )}
              </div>
              <div style={{ borderBottom: "1px solid #f0f0f0", marginBottom: 12 }} />

              {selectedFiles.length === 0 && (
                <div style={{ color: "#bfbfbf", textAlign: "center", padding: "12px 0", fontSize: 13 }}>
                  Chưa có file đính kèm
                </div>
              )}

              {selectedFiles.map((file, idx) => (
                <div key={`new-${idx}`} className="contract-create-att-row">
                  <div style={{ width: 34, height: 34, background: "#fff1f0", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <PaperClipOutlined style={{ fontSize: 16, color: "#ff4d4f" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Tooltip title={file.name}>
                      <div style={{ fontWeight: 600, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {file.name}
                      </div>
                    </Tooltip>
                  </div>
                  <Tooltip title="Xóa file">
                    <a onClick={() => this.removeAttachment(idx, "new")} style={{ cursor: "pointer", color: "#ff4d4f", flexShrink: 0 }}>
                      <DeleteOutlined style={{ fontSize: 15 }} />
                    </a>
                  </Tooltip>
                </div>
              ))}

              <div
                className="contract-create-upload-btn"
                onClick={() => this.attachmentFileInputRef.current && this.attachmentFileInputRef.current.click()}
              >
                <CloudUploadOutlined style={{ fontSize: 16 }} />
                <span style={{ fontSize: 13 }}>Chọn file đính kèm</span>
              </div>
              <input
                ref={this.attachmentFileInputRef}
                type="file"
                multiple
                onChange={this.handleFileChange}
                style={{ display: "none" }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  onClickDownloadFile = (file) => {
    const backendUrl = (import.meta.env.REACT_APP_HOST_URL || "").replace(/(\/)$/, "");
    const fileUrl = backendUrl + file.Files_Path;
    const link = document.createElement("a");
    link.href = fileUrl;
    link.setAttribute("download", file.Files_Name);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  onDeleteAttachment = (attachmentId) => {
    this.props.deleteAttachment(attachmentId).then(() => {
      message.success("Xóa file đính kèm thành công");
      const { pageNo, pageSize } = this.props.pagination || {};
      this.props.getContractList(pageNo || 1, pageSize || 20, this.getFilters());
    }).catch(() => {
      message.error("Xóa file đính kèm thất bại");
    });
  };

  onAddAttachment = (contractId) => {
    this._uploadContractId = contractId;
    if (this.attachmentFileInputRef.current) {
      this.attachmentFileInputRef.current.value = "";
      this.attachmentFileInputRef.current.click();
    }
  };

  onAttachmentFileSelected = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0 || !this._uploadContractId) return;
    const promises = files.map((file) => {
      const fd = new FormData();
      fd.append("Contract_Id", this._uploadContractId);
      fd.append("Contract_File", file);
      return this.props.uploadContractFile(fd);
    });
    Promise.all(promises).then(() => {
      message.success("Thêm file đính kèm thành công");
      const { pageNo, pageSize } = this.props.pagination || {};
      this.props.getContractList(pageNo || 1, pageSize || 20, this.getFilters());
    }).catch(() => {
      message.error("Thêm file đính kèm thất bại");
    });
    this._uploadContractId = null;
    e.target.value = "";
  };

  renderAttachments(attachments, contractId) {
    if (!attachments || attachments.length === 0) return (
      <Tooltip title="Thêm file đính kèm">
        <a
          onClick={() => this.onAddAttachment(contractId)}
          style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
        >
          <CloudUploadOutlined />
        </a>
      </Tooltip>
    );
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {attachments.map((att, idx) => (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Tooltip title={att.Files_Name}>
              <a
                onClick={() => this.onClickDownloadFile(att)}
                style={{ cursor: "pointer", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "flex", alignItems: "center", gap: 4, flex: 1 }}
              >
                <PaperClipOutlined /> <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{att.Files_Name}</span> <DownloadOutlined />
              </a>
            </Tooltip>
            <DeletePopConfirm
              onOk={() => this.onDeleteAttachment(att.Id)}
              onCancel={() => {}}
              confirmTitle="Xác nhận xóa file?"
              okText="Xóa"
              cancelText="Hủy"
              okIcon="fa fa-check"
              cancelIcon="fa fa-times"
              className="button-action"
            />
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Tooltip title="Thêm file đính kèm">
            <a
              onClick={() => this.onAddAttachment(contractId)}
              style={{ cursor: "pointer", color: "#1890ff", display: "flex", alignItems: "center", gap: 4 }}
            >
              <CloudUploadOutlined /> Thêm file đính kèm
            </a>
          </Tooltip>
        </div>
      </div>
    );
  }

  getCustomerName = (customerId) => {
    const { customerNameMap } = this.props;
    return customerNameMap[customerId] || "";
  };

  mapData(data) {
    const { pageNo, pageSize } = this.props.pagination || {};
    return data.map((item, i) => ({
      ...item,
      STT: ((pageNo || 1) - 1) * (pageSize || 20) + i + 1,
      CustomerName: (
        <Tooltip title={item.CustomerName || this.getCustomerName(item.CustomerId)}>
          <span>{item.Abbr || this.getCustomerName(item.CustomerId)}</span>
        </Tooltip>
      ),
      ContractDateDisplay: formmatDateToDDMMYYYYY(item.ContractDate),
      ContractTypeName: (
        <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 12, whiteSpace: "nowrap",
          background: item.ContractType === 1 ? "#e6f7ff" : "#fff7e6",
          color: item.ContractType === 1 ? "#1890ff" : "#fa8c16",
        }}>
          {CONTRACT_TYPE_MAP[item.ContractType] || item.ContractType}
        </span>
      ),
      ContractStatusDisplay: (
        <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 12, whiteSpace: "nowrap",
          background: item.ContractStatus === 1 ? "#f6ffed" : "#fff1f0",
          color: item.ContractStatus === 1 ? "#52c41a" : "#ff4d4f",
        }}>
          {CONTRACT_STATUS_MAP[item.ContractStatus] ?? item.ContractStatus}
        </span>
      ),
      AttachmentFiles: this.renderAttachments(item.Attachments, item.Id),
      actions: this.renderActions(item),
    }));
  }

  renderPagination() {
    return (
      <Row>
        <Col sm={12}>
          <InputGroup className={headerPaging}>
            <CustomizePaginationNew
              onChange={(page, size) => this.handleOnChangePage(page, size)}
              onShowSizeChange={(page, size) => this.handleOnChangePage(page, size)}
              {...this.props.pagination}
            />
          </InputGroup>
        </Col>
      </Row>
    );
  }

  renderTableData() {
    const { listPerPage } = this.state;
    const data =
      listPerPage && listPerPage.length > 0 ? listPerPage : [];
    return (
      <React.Fragment>
        <div className="contract-mgmt-table">
          <style>{`
            .contract-mgmt-table table tbody tr td > div {
              background-color: #ffffff !important;
            }
            .contract-mgmt-table table tbody tr td:nth-child(5) > div {
              white-space: normal !important;
              word-break: break-word;
              min-width: 200px;
            }
            .contract-mgmt-table table tbody tr td:nth-child(13) > div {
              white-space: normal !important;
              word-break: break-word;
              min-width: 200px;
            }
          `}</style>
          <CustomizeTable
            hover
            bordered
            striped
            responsive
            ref={this.table}
            //columnsFixed={2}
            dataSource={this.mapData(data)}
            column={CONTRACT_COLUMNS}
            className="max-content-carmanage tableScroll"
            messageOnEmpty={EMPTY_PAGING_RESULT_MSG}
          />
        </div>
      </React.Fragment>
    );
  }

  render() {
    return (
      <OverlayWrapper active={this.props.loading}>
        {this.renderShowAlert()}
        <input
          type="file"
          ref={this.attachmentFileInputRef}
          style={{ display: "none" }}
          multiple
          onChange={this.onAttachmentFileSelected}
        />
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderExportFile()}</CardHeader>
              <CardBody>
                {this.renderHeaderTable()}
                {this.renderTableData()}
                {this.renderPagination()}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </OverlayWrapper>
    );
  }
}

const mapStateToProps = (state) => ({
  headerStore: state.headerStore,
  listData: state.contractManagementStore.listData,
  pagination: state.contractManagementStore.pagination,
  customerList: state.contractManagementStore.customerList,
  customerNameMap: state.contractManagementStore.customerNameMap || {},
  loading: state.contractManagementStore.loading,
  typeMessage: state.contractManagementStore.typeMessage,
  message: state.contractManagementStore.message,
  isShowMessage: state.contractManagementStore.isShowMessage,
  isCloseModal: state.contractManagementStore.isCloseModal,
});

const mapDispatchToProps = (dispatch) => ({
  getContractList: (page, pageSize, filters) => dispatch(getContractList(page, pageSize, filters)),
  createContract: (data) => dispatch(createContract(data)),
  updateContract: (id, data) => dispatch(updateContract(id, data)),
  deleteContract: (id) => dispatch(deleteContract(id)),
  deleteAttachment: (id) => dispatch(deleteAttachment(id)),
  uploadContractFile: (formData) => dispatch(uploadContractFile(formData)),
  getCustomerList: () => dispatch(getCustomerList()),
  getCustomerById: (id) => dispatch(getCustomerById(id)),
  updateShowAlert: () => dispatch(updateShowAlert()),
});

export default connect(mapStateToProps, mapDispatchToProps)(ContractManagement);
