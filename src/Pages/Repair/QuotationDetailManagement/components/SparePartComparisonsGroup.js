// import library
import React, { Component, Fragment } from 'react';
import { connect } from 'react-redux';
import { CardBody, Col, FormGroup, Input, Label, Row } from 'reactstrap';
import { formatNumberToReadableString, normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { retrieveFormValues } from 'commons/utils';
import { PaymentMethods } from 'Pages/Repair/ImportAccessoryManagement';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import FileInputContainer from 'views/FileInput';
import { renderField, SearchableSelectInput } from 'views/FormComponent/CustomInput';

import { APPROVED_STATUS_QUOTATION } from './QuotationDetailForm';

export const QUOTATION_DETAIL_FORM_NAME = 'QuotationDetailForm';
export const MAX_CUSTOMER = 10;
export const IMPORTED_WAREHOUSE = 45;

class QuotationsGroup extends Component {
  //#region render START
  render() {
    const {
      fields,
      Customer,
      formData,
      isApprovalForm,
      isEdit,
      FileGroup,
      // isComplete,
      QuantityOffer
      // statusComplete
    } = this.props;
    const lengthField = fields?.length;
    const SupplierSelected = (formData?.SparePartComparisons || []).map((item) => {
      return item.SupplierId?.Id;
    });

    return (
      <Fragment>
        {fields?.map((item, index) => {
          const status =
            formData?.ListSparePartComparisons && formData.ListSparePartComparisons[index]?.ApprovalStatusId
              ? formData.ListSparePartComparisons[index].ApprovalStatusId
              : null;
          const isApproved = status === APPROVED_STATUS_QUOTATION;
          const isImportWareHouse = status === IMPORTED_WAREHOUSE;
          const showAddButton = index === lengthField - 1 && lengthField !== MAX_CUSTOMER;
          const showRemoveButton = lengthField !== 1;
          let SupplierFilter =
            index === 0
              ? SupplierSelected.slice(1)
              : [].concat(SupplierSelected.slice(0, index), SupplierSelected.slice(index + 1));
          const Files = FileGroup && FileGroup[index] && FileGroup[index].Files ? FileGroup[index].Files : [];
          const UnitPrice = formData.SparePartComparisons[index].UnitPrice;
          const totalOffer = UnitPrice && QuantityOffer ? numberOf(UnitPrice) * numberOf(QuantityOffer) : 0;
          return (
            <Fragment key={index}>
              <CardBody style={{ border: 'solid 1px #c8ced3', padding: '1.25rem 1.25rem 2.25rem 1.25rem' }}>
                <Row form>
                  <Col>
                    <Label for="SupplierId">
                      Nhà cung cấp {index + 1} <span className="text-danger"> * </span>
                    </Label>
                    <Field
                      name={`${item}.SupplierId`}
                      component={SearchableSelectInput}
                      options={Customer.filter((item) => !SupplierFilter.includes(item.Id))}
                      placeholder="Chọn nhà cung cấp"
                      disabled={isApprovalForm || isApproved || isImportWareHouse}
                    />
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label for="UnitPrice">
                        Đơn giá <span className="text-danger"> * </span>
                      </Label>
                      <Field
                        name={`${item}.UnitPrice`}
                        component={renderField}
                        type="text"
                        normalize={normalizeInputToReadableString}
                        placeholder="Nhập đơn giá"
                        onChange={(e) => this.props.onChangeUnitPrice(e, index)}
                        disabled={isApprovalForm || isApproved || isImportWareHouse}
                      />
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label for="UnitPrice">
                        Thành tiền đề xuất <span className="text-danger"> * </span>
                      </Label>
                      {/* <Field
                        // name={`${item}.UnitPrice`}
                        component={renderField}
                        type="text"
                        normalize={normalizeInputToReadableString}
                        placeholder="Nhập đơn giá"
                        onChange={(e) => this.props.onChangeUnitPrice(e, index)}
                        disabled={isApprovalForm || isApproved || isImportWareHouse}
                      /> */}
                      <Input disabled value={formatNumberToReadableString(totalOffer)}></Input>
                    </FormGroup>
                  </Col>
                </Row>
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label for="Quantity">
                        Số lượng phê duyệt {isApprovalForm ? <span className="text-danger"> * </span> : null}
                      </Label>
                      <Field
                        name={`${item}.Quantity`}
                        component={renderField}
                        type="text"
                        normalize={normalizeInputToReadableString}
                        placeholder="Nhập số lượng"
                        disabled={!isApprovalForm || isImportWareHouse}
                        onChange={(e) => this.props.changeQuantityOffer(e, item, index)}
                      />
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label for="TotalMoney">
                        Thành tiền <span className="text-danger"> * </span>
                      </Label>
                      <Field
                        name={`${item}.TotalMoney`}
                        component={renderField}
                        type="text"
                        normalize={normalizeInputToReadableString}
                        placeholder="Nhập thành tiền"
                        disabled
                      />
                    </FormGroup>
                  </Col>
                  <Col>
                    <FormGroup>
                      <Label for="PaymentMethod">Hình thức thanh toán</Label>
                      <Field
                        name={`${item}.PaymentMethod`}
                        component={SearchableSelectInput}
                        placeholder="Chọn hình thức thanh toán"
                        type="select"
                        disabled={isApprovalForm || isApproved || isImportWareHouse}
                        options={PaymentMethods}
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row form>
                  <Col>
                    <FormGroup>
                      <Label for="status">Hình ảnh</Label>
                      <Field
                        name={`${item}.Files`}
                        component={FileInputContainer}
                        multiple
                        accept="image/*"
                        imageFiles={Files}
                        disabled={isApprovalForm || isApproved || isImportWareHouse}
                        placeholderDisable="Không có ảnh"
                        // onChange={(value) => this.onChangeFaceImage(value)}
                      />
                    </FormGroup>
                  </Col>
                </Row>

                <Row form>
                  <Col>
                    <FormGroup>
                      <Label for="approvalNote">Ghi chú</Label>
                      <Field
                        name={`${item}.Note`}
                        component={renderField}
                        type="textarea"
                        placeholder="Nhập ghi chú"
                        disabled={isApproved || isImportWareHouse}
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Row className="float-right" style={{ display: 'inline-flex' }}>
                  {showRemoveButton && (
                    <CircleButton
                      disabled={isApprovalForm || isApproved || isImportWareHouse}
                      type="button"
                      isRemoveButton
                      onClick={() => this.props.onRemoveField(item, index)}
                    />
                  )}
                  {showAddButton && (
                    <CircleButton
                      type="button"
                      onClick={() => this.props.onAddNewField(item)}
                      disabled={isApprovalForm}
                    />
                  )}
                </Row>
              </CardBody>
            </Fragment>
          );
        })}
      </Fragment>
    );
  }
  //#endregion
}
// export default QuotationsGroup;
function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, QUOTATION_DETAIL_FORM_NAME);
  const FileGroup = formData.SparePartComparisons;
  return {
    FileGroup,
    formData
    // select options END
  };
}
export default connect(mapStateToProps)(QuotationsGroup);
