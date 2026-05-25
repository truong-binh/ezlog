import React from "react";
import { connect } from "react-redux";
import { Col, Form, FormGroup, Input, Label, Row } from "reactstrap";
import { fetchQuotationDetails, fetchQuotations } from "actions";
import { actionGetUnitOfSparepart } from "actions/repair/sparePartsManagement";
import { formatNumberToReadableString } from "commons/MathUtils";
import { composeDriverName, formmatDateToDDMMYYYYY } from "commons/utils";
import { convertDateTime } from "commons/ValidateUtils";
import _ from "lodash";
import ImagePreview from "views/FileInput/ImagePreview";

const UNIT_TYPE = 3;

class DetailForm extends React.Component {
  componentDidMount = () => {
    const value = this.props.value?.SparePartOrder?.Code;
    this.props.fetchQuotations({ value }, 1, 20).then((res) => {
      const dataDetail =
        res.value?.data?.data && res.value?.data?.data[0]
          ? res.value.data.data[0]
          : {};
      if (dataDetail) {
        this.props.fetchQuotationDetails(dataDetail?.Id);
      }
    });
    this.props.getUnitOfSparepart(UNIT_TYPE);
  };
  render() {
    const { value, dataUnit, quotations, quotationDetails } = this.props;
    const orderData = quotations && quotations.length ? quotations[0] : null;
    const quotationDetailFirst = _.minBy(quotationDetails, "Id");
    const createDetailDate = quotationDetailFirst?.CreatedDate;
    const SparePart = value?.SparePart ? value?.SparePart?.SparePartCode : "";
    const SparePartName = value?.SparePart
      ? value?.SparePart?.SparePartName
      : "";
    const SupplementDate =
      value?.SupplementDate !== null ? value?.SupplementDate?.slice(0, 10) : "";
    const TotalAmount =
      value?.TotalAmount !== undefined && value?.TotalAmount !== null
        ? formatNumberToReadableString(value?.TotalAmount)
        : "";
    let Unit = (dataUnit || []).filter(
      (item) => item.Id === value?.SparePart?.Unit,
    );
    const images =
      value?.FileDetails && value.FileDetails.length
        ? value.FileDetails.map((img) => ({
            ...img,
            name: img.Name,
            preview: `${import.meta.env.REACT_APP_HOST_URL}/${img.Url}`,
            size: img.Size,
          }))
        : [];
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="accessorySerial">Mã nhập kho</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value?.SparePartOrder?.Code}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="accessorySerial">Mã phụ tùng</Label>
                <Input type="text" disabled defaultValue={SparePart} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="accessoryName">Tên phụ tùng</Label>
                <Input type="text" disabled defaultValue={SparePartName} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="unit">Đơn vị tính</Label>
                <Input type="text" disabled defaultValue={Unit[0]?.UnitName} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="SupplementDate">Ngày nhập</Label>
                <Input type="date" disabled defaultValue={SupplementDate} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="QuantityOffer">Số lượng đề xuất</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={formatNumberToReadableString(
                    value?.QuantityOffer,
                  )}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Quantity">Số lượng nhập kho</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={formatNumberToReadableString(value?.Quantity)}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="price">Đơn giá nhập (VNĐ) </Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={formatNumberToReadableString(
                    value?.ImportPrice,
                  )}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="price">Đơn giá xuất (VNĐ)</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={formatNumberToReadableString(
                    value?.ExportPrice,
                  )}
                />
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col>
              <FormGroup>
                <Label for="totalPrice">Thành tiền (VNĐ) </Label>
                <Input type="text" disabled defaultValue={TotalAmount} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Supplier">Số hóa đơn</Label>
                <Input type="text" disabled defaultValue={value?.OrderNumber} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Supplier">Nhà cung cấp</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value?.CustomerInfo?.CustomerName}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="Supplier">Xuất xứ</Label>
                <Input type="text" disabled defaultValue={value?.Origination} />
              </FormGroup>
            </Col>
          </Row>

          <Row>
            <Col>
              <ImagePreview imagefiles={images} disabled />
            </Col>
          </Row>
          {orderData ? (
            <>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="note">Người đề xuất</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={orderData?.Assigner?.FullName || ""}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="note">Ngày đề xuất</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={
                        orderData?.RequestDate
                          ? formmatDateToDDMMYYYYY(orderData.RequestDate)
                          : ""
                      }
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col>
                  <FormGroup>
                    <Label for="note">Người làm báo giá</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={composeDriverName(orderData?.Assignee)}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="note">Ngày làm báo giá</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={
                        createDetailDate
                          ? convertDateTime(createDetailDate)
                          : ""
                      }
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="note">Người duyệt báo giá</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={orderData?.Approver?.FullName}
                    />
                  </FormGroup>
                </Col>
                <Col>
                  <FormGroup>
                    <Label for="note">Ngày duyệt báo giá</Label>
                    <Input
                      type="text"
                      disabled
                      defaultValue={convertDateTime(orderData?.ApproverDate)}
                    />
                  </FormGroup>
                </Col>
              </Row>
            </>
          ) : null}

          {/* <Row>
            <Col>
              <FormGroup>
                <Label for="note">Người nhập kho</Label>
                <Input type="text" disabled defaultValue={convertDateTime(value?.ModifiedDate)} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Ngày đề xuất</Label>
                <Input type="text" disabled defaultValue={value?.CreatedBy ? value?.CreatedBy : ''} />
              </FormGroup>
            </Col>
          </Row> */}
          <Row>
            <Col>
              <FormGroup>
                <Label for="note">Người tạo</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value?.CreatedBy ? value?.CreatedBy : ""}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Ngày tạo</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value?.CreatedDate)}
                  onChange={() => {}}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Người sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value?.ModifiedBy ? value.ModifiedBy : ""}
                />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="note">Ngày sửa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={convertDateTime(value?.ModifiedDate)}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="note">Ghi chú</Label>
            <Input
              type="textarea"
              disabled
              defaultValue={value?.Note ? value?.Note : ""}
            />
          </FormGroup>
        </Form>
      </div>
    );
  }
}
const mapStateToProps = (state, props) => {
  return {
    ...props,
    dataUnit: state.SparePartStore?.dataUnit?.data?.data,
    quotations: state.quotationStore?.quotations,
    quotationDetails: state.quotationDetailStore.quotationDetails,
  };
};

export const mapDispatchToProps = (dispatch) => {
  return {
    getUnitOfSparepart: (id) => dispatch(actionGetUnitOfSparepart(id)),
    fetchQuotations: (payload, pageNo, pageSize) =>
      dispatch(fetchQuotations(payload, pageNo, pageSize)),
    fetchQuotationDetails: (id) => dispatch(fetchQuotationDetails(id)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(DetailForm);
