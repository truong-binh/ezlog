import React, { Component } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "reactstrap";

import TableListWarningCar from "./TableListWarningCar";
import TableListWarningCustomer from "./TableListWarningCustomer";

const defaultInputStateArray = [
  false,
  false,
  false,
  false,
  false,
  false,
  false,
];

class WarningInfoSection extends Component {
  constructor(props) {
    super(props);
    this.state = { modal: false, inputState: defaultInputStateArray };
  }

  setModal = (modalStatus) => this.setState({ modal: modalStatus });
  setInputState = (id) => {
    const { inputState } = this.state;
    this.setState({
      inputState: [
        ...inputState.slice(0, id),
        !inputState[id],
        ...inputState.slice(id + 1),
      ],
    });
  };

  toggle = () => this.setModal(!this.state.modal);

  render() {
    const { modal, inputState } = this.state;
    return (
      <>
        <Modal backdrop='static' isOpen={modal} toggle={this.toggle}>
          <ModalHeader toggle={this.toggle}>Thiết lập cảnh báo</ModalHeader>
          <ModalBody>
            <Form>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(0)}
                  />
                  Quá hạn đăng kiểm, bảo hiểm
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[0]}
                  />
                </Col>
              </FormGroup>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(1)}
                  />
                  Quá hạn thanh toán tạm ứng
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[1]}
                  />
                </Col>
              </FormGroup>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(2)}
                  />
                  Đến hạn thay thế phụ tùng
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[2]}
                  />
                </Col>
              </FormGroup>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(3)}
                  />
                  Cảnh báo xe chạy quá khổ, quá tải
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[3]}
                  />
                </Col>
              </FormGroup>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(4)}
                  />
                  Cảnh báo quá hạn công hàng (lưu ca)
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[4]}
                  />
                </Col>
              </FormGroup>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(5)}
                  />
                  Cảnh báo tăng, giảm giá xăng dầu
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[5]}
                  />
                </Col>
              </FormGroup>
              <FormGroup row>
                <Col sm={1}></Col>
                <Label for="exampleEmail" sm={7}>
                  <Input
                    type="checkbox"
                    onChange={() => this.setInputState(6)}
                  />
                  Cảnh báo công nợ
                </Label>
                <Col sm={4}>
                  <Input
                    type="number"
                    name="number"
                    id="exampleEmail"
                    disabled={inputState[6]}
                  />
                </Col>
              </FormGroup>
            </Form>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" onClick={this.toggle}>
              Áp dụng
            </Button>{" "}
            <Button color="secondary" onClick={this.toggle}>
              Hủy
            </Button>
          </ModalFooter>
        </Modal>
        <Card className="alarm-card">
          <CardHeader>
            <div className="alarm-card-header">
              <div className="alarm-card-header-title">
                {" "}
                <b> Cảnh báo</b>{" "}
              </div>
              <div>
                <Button
                  outline
                  color="info"
                  onClick={() => this.setModal(true)}
                >
                  {" "}
                  Thiết lập cảnh báo <i className="icon-settings"></i>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            <TableListWarningCar />
            <div
              style={{
                width: "100%",
                borderBottom: "2px solid #9da0a3",
                marginTop: "16px",
                marginBottom: "16px",
              }}
            />
            <TableListWarningCustomer />
          </CardBody>
        </Card>
      </>
    );
  }
}

export default WarningInfoSection;
