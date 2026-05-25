// Import library
import React, { Component, Fragment, PureComponent } from 'react';
import { connect } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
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
  ModalHeader,
  Nav,
  NavItem,
  NavLink,
  Row,
  Table
} from 'reactstrap';
import { dispatchFunctionMap } from 'commons/utils';
// Import custom utils
import { SCREEN_NAME } from 'const/common';
import { styleWithCard } from 'const/styleConstant.js';
import HeaderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import ImportAccessoryApprovedForm from 'Pages/Repair/ImportAccessoryManagement/form/approved';
import PurchasingForm from 'Pages/Repair/ImportAccessoryManagement/form/form';
import { QuotationFormContainer, QuotationTableContainer } from 'Pages/Repair/PurchasingAndQuotation/containers';
import { PURCHASE_TAB, QUOTATION_TAB } from 'Pages/Repair/PurchasingAndQuotation/containers/QuotationListContainer';
import PropTypes from 'prop-types';
import GalleryImage from 'views/GalleryImage/index';
// Import custom components
import SetupDialog from 'views/SetupDialog';

import { QuotationSearchForm } from './index';
import { FileExcelOutlined, FilePdfOutlined, PlusOutlined, PrinterOutlined, SettingOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import CustomizePaginationNew from 'views/CustomizePaginationNew';

//#region local constant
export const QUOTATION_LIST_NOTIFICATION_TOAST = 'QUOTATION_LIST_NOTIFICATION_TOAST';
//#endregion

class QuotationList extends PureComponent {
  //#region logic START
  onHandleOpenSetupDialogModal = () => {
    this.props.onHandleOpenSetupDialogModal();
  };
  onHandleCloseSetupDialogModal = () => {
    this.props.onHandleCloseSetupDialogModal();
  };

  onClickSearch = (searchFormData) => {
    this.props.onClickSearch(searchFormData);
  };

  onClickOpenFormModal = (quotation = {}) => {
    this.props.onClickOpenFormModal(quotation);
  };

  onClickCloseFormModal = () => {
    this.props.onClickCloseFormModal();
  };

  onClickDelete = (item) => {
    this.props.onClickDelete(item);
  };

  onHandleSubmit = (values) => {
    this.props.onHandleSubmit(values);
  };

  exportExel = () => {
    this.props.exportExel();
  };

  onClickDownloadPdf = () => {
    this.props.onClickDownloadPdf();
  };

  onClickPrintPdf = () => {
    this.props.onClickPrintPdf();
  };

  handleOnChangePage = (page) => {
    this.props.handleOnChangePage(page);
  };

  mapRecords = (quotations, pagination) => {
    return this.props.mapRecords(quotations, pagination);
  };
  //#endregion

  //#region render START
  renderAlert() {
    return (
      <Fragment>
        <ToastContainer
          enableMultiContainer={false}
          containerId={QUOTATION_LIST_NOTIFICATION_TOAST}
          position={toast.POSITION.TOP_CENTER}
        />
      </Fragment>
    );
  }

  renderListHeader() {
    const name = this.props.activeTab === QUOTATION_TAB ? SCREEN_NAME.QUOTATION_LIST.value : 'Thu mua';
    return (
      <div>
        <Row>
          <Col md="6" xs="6">
            <HeaderCardTitleAndZoom title={`Danh sách ${name}`} />
          </Col>
          <Col md="6" xs="6">
            <div className="d-flex" style={{ float: 'right' }}>
              <Button
                className="btn-primary"
                onClick={this.onClickOpenFormModal}
              >
                <PlusOutlined/> Thêm mới
              </Button>
              <Button className="second-btn" onClick={() => this.exportExel()}>
                <FileExcelOutlined style={{color: 'green'}}/>
              </Button>
              <Button
                className="second-btn"
                onClick={(event) => this.onClickDownloadPdf()}
                disabled={this.props.quotations ? false : true}
              >
                <FilePdfOutlined style={{color: 'red'}}/>
              </Button>
              <Tooltip title="In">
                <Button
                  className="second-btn"
                  onClick={(event) => this.onClickPrintPdf()}
                  disabled={this.props.quotations ? false : true}
                >
                  <PrinterOutlined/>
                </Button>
              </Tooltip>
              <Tooltip title="Cài đặt">
                <Button className="second-btn" onClick={this.onHandleOpenSetupDialogModal}>
                  <SettingOutlined/>
                </Button>
              </Tooltip>
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  renderSetupDialog() {
    return (
      <div>
        <SetupDialog
          isShowModal={this.props.isShowSetupModal}
          screenName={this.props.screenName}
          handleCloseModal={() => this.onHandleCloseSetupDialogModal()}
        />
      </div>
    );
  }

  renderListSearchForm() {
    return (
      <QuotationSearchForm
        onClickSearch={this.onClickSearch}
        onClickOpenFormModal={this.onClickOpenFormModal}
        activeTab={this.props.activeTab}
        handleOpenModalChooseAction={this.props.handleOpenModalChooseAction}
        onChangeSparePartGroups={this.props.onChangeSparePartGroups}
        onChangeDateRange={this.props.onChangeDateRange}
        handleOnChangePage={this.props.handleOnChangePage}
      />
    );
  }

  renderPagination() {
     const pagination = this.props.activeTab === PURCHASE_TAB ? this.props.paginationPurchasing : this.props.paginationQuotationStore;

    return (
      <Row>
        <Col sm={12}>
          <InputGroup className="header-table-actions-and-paging">
            <CustomizePaginationNew 
              onChange={(page, size) => this.props.handleOnChangePage(page, size)}
              onShowSizeChange={(current, size) => this.handleOnChangePage(current, size)}
              {...pagination} 
            />
          </InputGroup>
        </Col>
      </Row>
    );
  }

  renderFormModal() {
    const { isOpenFormModal, quotation, isShowPurchasingModal, allSparePart, purchasing } = this.props;
    return (
      <Row className="align-items-center">
        <Col sm={12}>
          <Row className="mt-1">
            <Col sm={12} md={12} lg={12} xl={4}>
              {this.props.activeTab === QUOTATION_TAB ? (
                <Modal
                  isOpen={isOpenFormModal}
                  toggle={() => this.onClickCloseFormModal()}
                  className={'modal-primary modal-lg ' + this.props.className}
                >
                  <ModalHeader toggle={() => this.onClickCloseFormModal()}>
                    {quotation.Id ? 'Sửa' : 'Thêm'} đề nghị mua hàng
                  </ModalHeader>
                  <ModalBody>
                    <QuotationFormContainer
                      defaultValue={quotation}
                      onHandleSubmit={this.onHandleSubmit}
                      onCloseModal={() => this.onClickCloseFormModal()}
                      UserPosition={this.props.UserPosition}
                      allSparePartById={this.props.allSparePartById}
                    />
                  </ModalBody>
                </Modal>
              ) : (
                <Modal
                  isOpen={this.props.isShowPurchasingModal}
                  toggle={() => this.props.handleClosePurchasingModal('create')}
                  className={'modal-primary modal-lg ' + this.props.className}
                >
                  <ModalHeader toggle={() => this.props.handleClosePurchasingModal('create')}>
                    {!purchasing?.Id ? 'Thêm thông tin thu mua' : 'Sửa thông tin thu mua'}
                  </ModalHeader>
                  <ModalBody>
                    <PurchasingForm
                      allSparePart={allSparePart}
                      modalStatus={purchasing?.Id ? 'edit' : 'create'}
                      defaultValue={purchasing}
                      handleCloseModal={() => this.props.handleClosePurchasingModal()}
                      onHandleSubmit={(payload) => this.props.onHandlePurchasingSubmit(payload)}
                      IsReceived={false}
                      handleImport={(payload) => this.props.handleImport(payload)}
                    />
                  </ModalBody>
                </Modal>
              )}
            </Col>
          </Row>
        </Col>
      </Row>
    );
  }

  renderModalChooseAction() {
    return (
      <>
        <Modal
          backdrop="static"
          isOpen={this.props.isShowModalChooseAction}
          toggle={() => this.props.handleOpenModalChooseAction()}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader toggle={() => this.props.handleOpenModalChooseAction()}>Đề xuất phê duyệt</ModalHeader>
          <ModalBody>
            <Row>
              <Col md="3" className="text-center">
                <p>Số đề xuất :</p>
              </Col>
              <Col md="9">
                <Input
                  type="text"
                  id="input1-group2"
                  name="input1-group2"
                  placeholder="Nhập số đề xuất"
                  value={this.props.valueCode}
                  onChange={(e) => this.props.handleChangeValueCode(e)}
                  // onKeyUp={this.onTextSearchKeyUp}
                />
              </Col>
            </Row>
            <Button color="success" className="float-right mt-2" onClick={() => this.props.handleApproval('View')}>
              Xem file
            </Button>
            <Button color="secondary" className="float-right mt-2" onClick={() => this.props.handleApproval('Approval')}>
              Đề xuất
            </Button>
          </ModalBody>
        </Modal>
      </>
    );
  }

  renderNav() {
    const { UserPosition } = this.props;
    return (
      <Nav tabs>
        {UserPosition?.isPuchasingEmployee || UserPosition?.isGeneralDirector ? (
          <NavItem>
            <NavLink
              style={{ cursor: 'pointer' }}
              active={this.props.activeTab === PURCHASE_TAB}
              onClick={() => {
                this.props.changeActiveTab(PURCHASE_TAB, 'ImportAccessoryManagementAndApproval');
              }}
            >
              Thu mua
            </NavLink>
          </NavItem>
        ) : null}

        <NavItem>
          <NavLink
            style={{ cursor: 'pointer' }}
            active={this.props.activeTab === QUOTATION_TAB}
            onClick={() => {
              this.props.changeActiveTab(QUOTATION_TAB, 'Quotation');
            }}
          >
            Đề xuất và báo giá
          </NavLink>
        </NavItem>
      </Nav>
    );
  }

  renderTableContent() {
    return (
      <QuotationTableContainer
        handleOnChangePage={this.handleOnChangePage}
        mapRecords={this.mapRecords}
        onClickOpenFormModal={this.onClickOpenFormModal}
        onClickDelete={this.onClickDelete}
        activeTab={this.props.activeTab}
        onFilterSearch={this.props.onFilterSearch}
      />
    );
  }

  renderApprovedForm() {
    return (
      <>
        <Modal
          backdrop="static"
          isOpen={this.props.isShowModalApproved}
          toggle={() => this.props.handleOpenModalApproved()}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalHeader toggle={() => this.props.handleOpenModalApproved()}>Đề xuất phê duyệt</ModalHeader>
          <ModalBody>
            <ImportAccessoryApprovedForm
              defaultValue={this.props.modalUD}
              handleCloseModal={() => this.props.handleOpenModalApproved()}
              onHandleSubmit={(payload) => this.props.onHandleSubmitApproved(payload)}
              modalStatus={this.props.ApprovedStatus}
            />
          </ModalBody>
        </Modal>
        {/* </Col>
          </Row>
        </Col>
      </Row> */}
      </>
    );
  }
  renderGalleryImages() {
    const { isOpenGallery, photoIndex, dataModal, dataImagesGallery, closeBox } = this.props;
    const isEmpty = !dataImagesGallery.length;
    return (
      <>
        <Modal
          backdrop="static"
          isOpen={isOpenGallery}
          toggle={() => closeBox()}
          className={'modal-primary modal-lg ' + this.props.className}
        >
          <ModalBody>
            <div style={{ minHeight: 200 }}>
              {/* <ImageGallery
                items={dataImagesGallery}
                showPlayButton={false}
                showFullscreenButton={false}
                showBullets={true}
                showIndex={!isEmpty}
              /> */}
              <GalleryImage onClose={closeBox} images={dataImagesGallery} />
              {isEmpty ? <div className="gallery-empty">Không có hình ảnh nào</div> : null}
            </div>
          </ModalBody>
        </Modal>
        {/* </Col>
            </Row>
          </Col>
        </Row> */}
      </>
    );
  }

  renderTotal() {
    return (
      <div>
        <hr />
        <br />
        <Label style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 20 }}>Tổng kết trang</Label>
        <Row>
          <Col md={3}>
            <Table bordered>
              <tbody>
                {this.props.summaryData?.map((item, index) => (
                  <tr key={index}>
                    <td>{item?.StatusName}</td>
                    <td>{item?.elementAmount}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>
        </Row>
      </div>
    );
  }
  render() {
    return (
      <div>
        <Row>
          <Col xl={12}>
            <Card className={styleWithCard()}>
              <CardHeader>{this.renderListHeader()}</CardHeader>
              <CardBody>
                {/* header table */}
                {this.renderListSearchForm()}
                {/*nav*/}
                {this.renderNav()}
                {/* content table */}
                {this.renderTableContent()}
                {this.renderPagination()}
                {this.props.activeTab === QUOTATION_TAB ? this.renderTotal() : null}
              </CardBody>
            </Card>
          </Col>
        </Row>
        {this.renderAlert()}
        {/* setup */}
        {this.renderSetupDialog()}
        {/* render add/edit modal */}
        {this.renderFormModal()}
        {this.renderModalChooseAction()}
        {this.renderApprovedForm()}
        {this.renderGalleryImages()}
      </div>
    );
  }
}

QuotationList.propTypes = {
  onHandleOpenSetupDialogModal: PropTypes.func,
  onHandleCloseSetupDialogModal: PropTypes.func,
  onClickSearch: PropTypes.func,
  onClickOpenFormModal: PropTypes.func,
  onClickCloseFormModal: PropTypes.func,
  onHandleSubmit: PropTypes.func,
  exportExel: PropTypes.func,
  onClickDownloadPdf: PropTypes.func,
  handleOnChangePage: PropTypes.func,
  mapRecords: PropTypes.func,
  changeActiveTab: PropTypes.func,
  activeTab: PropTypes.number,
  isShowPurchasingModal: PropTypes.bool,
  purchasing: PropTypes.object,
  onHandlePurchasingSubmit: PropTypes.func,
  handleClosePurchasingModal: PropTypes.func,
  allSparePart: PropTypes.arrayOf(PropTypes.object),
  handleOpenModalChooseAction: PropTypes.func,
  handleChangeValueCode: PropTypes.func,
  handleApproval: PropTypes.func,
  closeBox: PropTypes.func,
  handleImport: PropTypes.func,
  onFilterSearch: PropTypes.func
};

function mapStateToProps(state) {
  return {
    ...state.quotationStore,
    ...state.setupDialogStore,
    paginationPurchasing: state.ImportSparePartStore?.dataPerPage?.data?.pagination,
    paginationQuotationStore: state.quotationStore?.pagination,
  };
}

function mapDispatchToProps(dispatch) {
  const functionsMap = {};

  return dispatchFunctionMap(functionsMap)(dispatch);
}

export default connect(mapStateToProps, mapDispatchToProps)(QuotationList);
