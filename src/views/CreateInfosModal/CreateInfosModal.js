import React from 'react';
import { connect, useDispatch } from 'react-redux';
import { Button, Col, FormGroup, Modal, ModalBody, ModalFooter, ModalHeader, Row } from 'reactstrap';
import { retrieveFormValues } from 'commons/utils';
import { change, reduxForm } from 'redux-form';

const CreateInfosModal = ({ modalVisible, setModalVisible, onSubmit, formValues, children, defaultValue, title = "Tạo mới khách hàng" }) => {
  const dispatch = useDispatch();
  const handleSubmit = () => {
    onSubmit(formValues);
  };
  React.useEffect(() => {
    dispatch(change('CreateInfosForm', 'CustomerName', defaultValue));
    dispatch(change('CreateInfosForm', 'Address', defaultValue));
  }, [defaultValue]);
  return (
    <Row className="align-items-center">
      <Col sm={12}>
        <Row>
          <Col sm={12} md={12} lg={12} xl={4}>
            <Modal
              isOpen={modalVisible}
              toggle={() => setModalVisible(!modalVisible)}
              className={'modal-primary modal-xl'}
            >
              <ModalHeader toggle={() => setModalVisible(!modalVisible)}>{title}</ModalHeader>
              <ModalBody>{children}</ModalBody>
              <ModalFooter>
                <FormGroup className="submitSection">
                  <Button
                    className="submitBtn float-right"
                    type="submit"
                    //disabled={submitting || pristine || invalid}
                    color="success"
                    onClick={handleSubmit}
                  >
                    <i className="fa fa-save"></i>&nbsp; Lưu
                  </Button>
                </FormGroup>
              </ModalFooter>
            </Modal>
          </Col>
        </Row>
      </Col>
    </Row>
  );
};

//export default CreateAddressModal;

function getInitialValues(state, props) {
  const initialValues = {
    ...props.defaultValue
  };
  return initialValues;
}

const mapStateToProps = (state, props) => {
  let formValues = retrieveFormValues(state, 'CreateInfosForm');
  return {
    formValues,
    initialValues: getInitialValues(state, props)
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: 'CreateInfosForm'
  })(CreateInfosModal)
);
