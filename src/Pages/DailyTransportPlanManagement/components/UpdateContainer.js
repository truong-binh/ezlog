import React from 'react';
import { Card, Col, FormGroup, Label, Row } from 'reactstrap';
import { checkContNo } from 'commons/ValidateType';
import { Field } from 'redux-form';
import renderField from 'views/CustomInput/ValidateField';

class UpdateContainer extends React.PureComponent {
  mapDriverPlanCode = (driverPlanId) => {
    const { formData } = this.props;
    const trackingPlans = formData?.TruckingPlans ?? [];
    const trackingItem = trackingPlans.find((el) => el.Id === driverPlanId);
    return trackingItem?.DriverPlanCode ?? '';
  };
  render() {
    const { fields, changeContainer, formData } = this.props;
    const updateContainer = formData?.UpdateContainer;

    return (
      <>
        <p className="mt-2">
          Cập nhật số cont{' '}
          <span className="text-danger">
            {' '}
            <em>( Số cont này đã liên kết với KHĐX , lưu ý khi chỉnh sửa )</em>
          </span>
        </p>
        <Card>
          <div className="p-2">
            <Row form>
              {fields?.map((item, index) => {
                const contCategory = updateContainer[index]?.ContCategory?.Abbr ?? null;
                const contCategoryTxt = contCategory ? ` ( ${contCategory} ) ` : '';
                const driverPlanCode = this.mapDriverPlanCode(updateContainer[index]?.TruckingPlanId);
                const ContSerialNo = updateContainer?.[index]?.ContSerialNo;
                return (
                  <Col md={3} key={index}>
                    <FormGroup>
                      <Label for="TruckingTripNumber">{`Số cont ${
                        index + 1
                      } - ${contCategoryTxt} - ${driverPlanCode}`}</Label>
                      <Field
                        name={`${item}.ContSerialNo`}
                        component={renderField}
                        type="text"
                        placeholder="Nhập số cont"
                        // validate={[checkContNo]}
                        onChange={() => changeContainer(index)}
                        warning={checkContNo(ContSerialNo)}
                        showOnUnTouch={true}
                      />
                    </FormGroup>
                  </Col>
                );
              })}
            </Row>
          </div>
        </Card>
      </>
    );
  }
}

export default UpdateContainer;
