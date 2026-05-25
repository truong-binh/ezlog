import React from 'react';
import { connect } from 'react-redux';
import { Col, Form, FormGroup, Input, Label, Row } from 'reactstrap';
import { actionGetCustomerType } from 'actions/customerAction';
import { CUSTOMER_TYPE } from 'const/common';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

class DetailForm extends React.Component {
  componentDidMount() {
    this.props.actionGetCustomerType();
    if (this.props.value.CustomerCategories) {
      let listCustomerType = this.props.value.CustomerCategories.map((item) => {
        return {
          value: item.CustomerTypeId,
          label: this.getName(item.CustomerTypeId)
        };
      });
      this.props.change('CustomerType', listCustomerType);
    }
  }

  getName(id) {
    const { customerType } = this.props;
    let name;
    customerType.forEach((item) => {
      if (item.Id === id) {
        name = item.Name;
      }
    });
    return name;
  }
  render() {
    const { value, customerType } = this.props;
    const exitCustomer = this.props.value.CustomerCategories?.find(
      (item) => item.CustomerTypeId === CUSTOMER_TYPE.CUSTOMER
    );
    return (
      <div>
        <Form>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Họ tên đối tác</Label>
                <Input type="text" disabled defaultValue={value.CustomerName} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Loại đối tác</Label>
                <Field
                  name="CustomerType"
                  type="select"
                  component={SearchableSelectInput}
                  options={(customerType || []).map((item) => {
                    return {
                      ...item,
                      label: item?.Name,
                      value: item?.Id
                    };
                  })}
                  placeholder="Chọn loại đối tác"
                  multi
                  disabled
                  closeMenuOnSelect={false}
                />
              </FormGroup>
            </Col>
          </Row>
          {exitCustomer ? (
            <Row>
              <Col>
                <FormGroup>
                  <Label for="exampleEmail">Nhóm khách hàng</Label>
                  <Input type="text" disabled defaultValue={value.CustomerGroupInfo?.Name} />
                </FormGroup>
              </Col>
            </Row>
          ) : null}
          <FormGroup>
            <Label for="exampleEmail">Địa chỉ</Label>
            <Input type="text" disabled defaultValue={value.FullAddress} />
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Email</Label>
                <Input type="text" disabled defaultValue={value.FormatedEmail} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Số điện thoại</Label>
                <Input type="text" disabled defaultValue={value.FormatedPhoneNumber} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Mã số thuế</Label>
                <Input type="text" disabled defaultValue={value.TaxIdNo} />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Mã lô</Label>
                <Input type="text" disabled defaultValue={value.PreConsignmentCode ? value.PreConsignmentCode : ''} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Loại hàng hóa</Label>
                <Input
                  type="text"
                  disabled
                  defaultValue={value.GoodsCategory ? value.GoodsCategory.GoodsCategoryName : ''}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Người đại diện</Label>
                <Input type="text" disabled defaultValue={value.Spokesman} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="exampleEmail">Chức vụ</Label>
                <Input type="text" disabled defaultValue={value.Position} />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="exampleEmail">Ghi chú</Label>
            <Input type="textarea" disabled defaultValue={value.Note} />
          </FormGroup>
          <Row>
            <Col>
              <FormGroup>
                <Label for="CreatedBy">Người tạo</Label>
                <Input type="text" disabled defaultValue={value.CreatedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="CreatedDate">Ngày tạo</Label>
                <Input
                  type="datetime-local"
                  disabled
                  defaultValue={value.CreatedDate ? value.CreatedDate.slice(0, 19) : ''}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col>
              <FormGroup>
                <Label for="ModifiedBy">Người sửa</Label>
                <Input type="text" disabled defaultValue={value.ModifiedBy} />
              </FormGroup>
            </Col>
            <Col>
              <FormGroup>
                <Label for="ModifiedDate">Ngày sửa</Label>
                <Input
                  type="datetime-local"
                  disabled
                  defaultValue={value.ModifiedDate ? value.ModifiedDate.slice(0, 19) : ''}
                />
              </FormGroup>
            </Col>
          </Row>
        </Form>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    ...state.customerStore,
    customerType: state.customerStore.customerType?.data
  };
}
export default connect(mapStateToProps, {
  actionGetCustomerType
})(
  reduxForm({
    form: 'customerManagementEdit'
  })(DetailForm)
);
