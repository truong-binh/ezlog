import React, { Fragment, memo } from 'react';
import { Button, CardBody, Col, FormGroup, Label, Row } from 'reactstrap';
import { normalizeInputToReadableString } from 'commons/MathUtils';
import { getValue } from 'commons/SelectUtils';
import { Field } from 'redux-form';
import CircleButton from 'views/CircleButton';
import FileInputContainer from 'views/FileInput';
import renderField from 'views/FormComponent/renderField';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';

function SparepartGroup(props) {
  const { fields, onlyDirectorCanEditAfterApproved } = props;
  const lengthField = fields.length;
  const all = fields.getAll('SparePartId');
  const SparePartIds = all.map((item) => item?.SparePartId?.Id) || [];

  return (
    <div>
      {fields?.map((field, index) => {
        const showAddButton = index === lengthField - 1;
        const showRemoveButton = lengthField !== 1;
        const value = fields.get(index);
        return (
          <Fragment key={index}>
            <CardBody style={{ border: 'solid 1px #c8ced3', padding: '1.25rem 1.25rem 2.25rem 1.25rem' }}>
              <Row form>
                <Col lg={6}>
                  <FormGroup>
                    <Label for="status">Vật tư</Label>
                    {/* <div style={{ display: 'flex' }}>
                    <div style={{ width: '-webkit-fill-available' }}> */}
                    <FormGroup className="mb-0 float-select">
                      <Field
                        name={`${field}.SparePartId`}
                        component={SearchableSelectInput}
                        type="select"
                        options={props.allSparePart.filter((item) => !SparePartIds.includes(item.Id))}
                        onChange={(value) => props.onChangeSparepartIds(value, index)}
                        placeholder="Chọn vật tư"
                        disabled={onlyDirectorCanEditAfterApproved}
                        isClearable={true}
                      />
                    </FormGroup>
                    {/* </div>

                  </div> */}
                  </FormGroup>
                </Col>
                <Col lg={4}>
                  <FormGroup>
                    <Label for="status">Số lượng</Label>
                    {/* <div style={{ display: 'flex' }}>
                    <div style={{ width: '-webkit-fill-available' }}> */}
                    <FormGroup className="mb-0 float-select">
                      <Field
                        name={`${field}.Quantity`}
                        component={renderField}
                        type="text"
                        label="Nhập vào số lượng"
                        disabled={!value.SparePartId || onlyDirectorCanEditAfterApproved}
                        normalize={normalizeInputToReadableString}
                      />
                    </FormGroup>
                    {/* </div>

                  </div> */}
                  </FormGroup>
                </Col>
                <Col lg={2} className="d-flex align-items-end">
                  <FormGroup className="d-flex">
                    <Button
                      color="primary"
                      className="mb-0"
                      style={{ height: 36 }}
                      onClick={() => props.toggleModalImage(getValue(value.SparePartId), index)}
                      disabled={!value.SparePartId || onlyDirectorCanEditAfterApproved}
                    >
                      <i className="far fa-image"></i>
                    </Button>
                  </FormGroup>
                </Col>
              </Row>
              <Row form>
                <Col>
                  <FormGroup>
                    <Label for="status">Hình ảnh</Label>
                    <Field
                      name={`${field}.Files`}
                      component={FileInputContainer}
                      multiple
                      accept="image/*"
                      imageFiles={value?.Files || []}
                      disabled={!value.SparePartId || onlyDirectorCanEditAfterApproved}
                      // name="FaceImageDisplay"
                      // isTitle={false}
                      // onChange={(value) => this.onChangeFaceImage(value)}
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row className="float-right" style={{ display: 'inline-flex' }}>
                {showRemoveButton && (
                  <CircleButton
                    //   disabled={isApproved}
                    type="button"
                    isRemoveButton
                    onClick={() => {
                      fields.remove(index);
                      props.onChangeSparepartIds(null, value.length);
                    }}
                    disabled={onlyDirectorCanEditAfterApproved}
                  />
                )}
                {showAddButton && (
                  <CircleButton
                    type="button"
                    onClick={() => fields.push({ Quantity: 0 })}
                    disabled={onlyDirectorCanEditAfterApproved}
                    // disabled={isApproved}
                  />
                )}
              </Row>
            </CardBody>
          </Fragment>
        );
      })}
    </div>
  );
}
export default memo(SparepartGroup);
