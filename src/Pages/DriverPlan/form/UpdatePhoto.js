import React from "react";
import { connect, useSelector } from "react-redux";
import { Button, Col, FormGroup, Label, Row } from "reactstrap";
import { isEmptyArray } from "commons/utils";
import { Field, getFormValues, reduxForm } from "redux-form";
import FileInputContainer from "views/FileInput";
import renderCheckboxField from "views/FormComponent/renderCheckboxField";

function UpdatePhoto({
  handleSubmitUpdatePhoto,
  validate,
  invalid,
  pristine,
  closeModalUpdatePhoto,
}) {
  const formData = useSelector((state) => {
    return getFormValues("UpdatePhoto")(state);
  });

  return (
    <>
      <Row>
        <Col>
          <FormGroup>
            <Field
              imageFiles={formData?.imageFiles}
              component={FileInputContainer}
              name="imageFiles"
              multiple={true}
              accept="image/*"
            ></Field>
          </FormGroup>
        </Col>
      </Row>
      <Row>
        <Col>
          <FormGroup>
            <Field
              idName="IsUploadVehicleCommand"
              type="checkbox"
              name="IsUploadVehicleCommand"
              component={renderCheckboxField}
              label="Lệnh điều xe "
              className="mr-3"
            />
          </FormGroup>
        </Col>
      </Row>
      <FormGroup className="submitSection">
        <Button
          onClick={() => {
            handleSubmitUpdatePhoto(formData);
          }}
          className="submitBtn float-right"
          type="submit"
          color="success"
          disabled={invalid || !validate || pristine}
        >
          <i className="fa fa-save"></i>&nbsp; Lưu
        </Button>
        <Button
          onClick={closeModalUpdatePhoto}
          className="submitBtn float-right ml-2"
          color="secondary"
        >
          <i className="fa fa-times"></i>&nbsp; Đóng
        </Button>
      </FormGroup>
    </>
  );
}

const validate = (formValue) => {
  const errors = {};
  // if (isEmptyArray(formValue.imageFiles)) {
  //   errors.imageFiles = 'Không được trống';
  // }
  return errors;
};

function mapStateToProps(state, props) {
  const preUrl = import.meta.env.REACT_APP_HOST_URL + `/`;
  const ImageUrl = props.itemModalPhoto?.Resource?.map((item) => {
    return {
      ...item,
      name: item.Name,
      preview: `${preUrl}/${item.ImageUrl}`,
      size: item.Size,
      type: "image",
    };
  });
  return {
    initialValues: {
      imageFiles: ImageUrl,
    },
  };
}

export default connect(mapStateToProps)(
  reduxForm({
    form: "UpdatePhoto",
    validate,
  })(UpdatePhoto),
);
