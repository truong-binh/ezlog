import React from 'react';
import { Button, Card, CardBody, CardSubtitle, Col, FormGroup, Row } from 'reactstrap';
import { getRouteSamples } from 'Pages/SettlementCustomers/ListExamples/Root/utils';

import './style.css';
export class ListExamples extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      valueSelected: '',
      examples: getRouteSamples(localStorage.getItem('abbrCompanyName'))
    };
  }
  changeExample(index) {
    const { examples } = this.state;
    let examplesModeValueSelected = document.getElementsByClassName(`example-value${index}`)[0].id;
    const exampleSelected = examples[index];
    const exampleSelectedAfterAddStyle = { ...exampleSelected, className: 'selected' };
    const mapStyleDefaultExamples = examples.map((el) => {
      return { ...el, className: '' };
    });
    const exampleSelectedCopies = [...mapStyleDefaultExamples];
    exampleSelectedCopies.splice(index, 1, exampleSelectedAfterAddStyle);
    const examplesUpdated = exampleSelectedCopies;
    this.setState({ valueSelected: examplesModeValueSelected, examples: examplesUpdated });
  }

  onClickBtnClose() {
    this.setState({ valueSelected: '' });
    this.props.onCloseModal();
  }

  onClickBtnCreate() {
    this.props.onCreateTableData(this.state.valueSelected);
    this.props.onCloseModal();
  }

  render() {
    const { valueSelected, examples } = this.state;
    const isDisableBtnCreate = valueSelected === '';
    return (
      <React.Fragment>
        <Row>
          {examples.map((el, i) => (
            <Col key={i} className={`example-value${i}`} id={el.value}>
              <Card className="text-center examples" onClick={() => this.changeExample(i)}>
                <div className="row justify-content-center">
                  <img src={el.imgSrc} alt="Avatar" width={70} height="auto" />
                </div>
                <CardBody className="custom-height-modal">
                  <CardSubtitle tag="h6" className={`mb-2 text-center ${el.className}`}>
                    {el.title}
                  </CardSubtitle>
                </CardBody>
              </Card>
            </Col>
          ))}
        </Row>
        <FormGroup className="submitSection">
          <Button
            className="submitBtn float-right"
            type="submit"
            disabled={isDisableBtnCreate}
            color="success"
            onClick={() => this.onClickBtnCreate()}
          >
            <i className="fa fa-plus-circle"></i>&nbsp; Tạo QT
          </Button>
          <Button className="submitBtn float-right ml-2" color="secondary" onClick={() => this.onClickBtnClose()}>
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </FormGroup>
      </React.Fragment>
    );
  }
}

export default ListExamples;
