import React from "react";
import { connect } from "react-redux";
import { Button,CardBody, FormGroup } from "reactstrap";
import { reduxForm } from "redux-form";

class ImportExcelConfirm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentDidMount = () => {};

  UNSAFE_componentWillReceiveProps(nextProps) {}

  onClickClose = () => {
    this.props.onCloseModal(this.props.conts);
  };

  onClickSubmit = () => {
    this.props.onHandleSubmit(this.props.selected);
  };

  render = () => {
    return (
      <div>
        <CardBody>
          <span>Bạn có muốn lưu danh sách conts hàng ?</span>
          {/* footer */}{" "}
          <FormGroup className="submitSection">
            <Button
              className="submitBtn float-right"
              type="submit"
              // disabled={this.state.selectedConts.length !== 0 ? false : true}
              color="success"
              onClick={() => this.onClickSubmit()}
            >
              <i className="fa fa-save"> </i>&nbsp; Lưu{" "}
            </Button>{" "}
            <Button
              className="submitBtn float-right ml-2"
              color="secondary"
              onClick={() => this.onClickClose()}
            >
              <i className="fa fa-times"> </i>&nbsp; Đóng{" "}
            </Button>{" "}
          </FormGroup>{" "}
        </CardBody>{" "}
      </div>
    );
  };
}

const mapStateToProps = (state, props) => {
  return {
    ...props,
    form: undefined,
    initialValues: {
      ...props.defaultValue
    }
  };
};

export default connect(mapStateToProps)(
  reduxForm({
    form: "ImportExcelConfirm"
  })(ImportExcelConfirm)
);
