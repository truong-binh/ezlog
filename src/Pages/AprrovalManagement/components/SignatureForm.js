import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { Button, Col, FormGroup, Label, Row } from "reactstrap";
import {
  addSignature,
  approvalGetSparePartOrderById,
  deleteSignature,
} from "actions/AprrovalAction";
import { retrieveFormValues } from "commons/utils";
import moment from "moment";
import { Field, reduxForm } from "redux-form";
import renderImage from "views/renderImage";
import { toastError, toastInfo } from "views/renderToast";
export const SIGNATURE_FORM_NAME = "SignatureForm";
class SignatureForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      Approver1: { ...this.findApprover(1, this.props?.ApprovedSigns) },
      Approver2: { ...this.findApprover(2, this.props?.ApprovedSigns) },
      Approver3: { ...this.findApprover(3, this.props?.ApprovedSigns) },
      Approver4: { ...this.findApprover(4, this.props?.ApprovedSigns) },
      Approver5: { ...this.findApprover(5, this.props?.ApprovedSigns) },
    };
  }
  toastError = (msg = this.props.alertMessage) => {
    toastError(this, msg, "SignatureForm");
  };

  toastSuccess = (msg = this.props.alertMessage) => {
    toastInfo(this, msg, "SignatureForm");
  };

  findApprover = (id, ApprovedSigns) => {
    const foundApprover = ApprovedSigns?.find((e) => e.SignPosition === id)
      ? ApprovedSigns?.find((e) => e.SignPosition === id)
      : {};
    const approver = {
      ...foundApprover,
      id: id,
      url: foundApprover?.Approver?.SignatureImageDetail
        ? `${import.meta.env.REACT_APP_HOST_URL}/${foundApprover.Approver.SignatureImageDetail?.Url.replaceAll("\\", "/")}`
        : "/assets/img/no-image.png",
      isClear:
        foundApprover.ApprovedId &&
        this.props?.Approver?.Id === foundApprover.ApproverId
          ? true
          : false,
      isCreate: foundApprover.ApprovedId ? true : false,
    };
    return approver;
  };

  onSelect = (e, isCreate) => {
    const id = e.target.id;
    if (!isCreate) {
      switch (id) {
        case "1":
          this.setState({
            Approver1: {
              ...this.state.Approver1,
              url: `${import.meta.env.REACT_APP_HOST_URL}/${this.props?.Approver?.SignatureImageDetail?.Url.replaceAll(
                "\\",
                "/",
              )}`,
              isClear: true,
              isCreate: true,
            },
          });
          break;
        case "2":
          this.setState({
            Approver2: {
              ...this.state.Approver2,
              url: `${import.meta.env.REACT_APP_HOST_URL}/${this.props?.Approver?.SignatureImageDetail?.Url.replaceAll(
                "\\",
                "/",
              )}`,
              isClear: true,
              isCreate: true,
            },
          });
          break;
        case "3":
          this.setState({
            Approver3: {
              ...this.state.Approver3,
              url: `${import.meta.env.REACT_APP_HOST_URL}/${this.props?.Approver?.SignatureImageDetail?.Url.replaceAll(
                "\\",
                "/",
              )}`,
              isClear: true,
              isCreate: true,
            },
          });
          break;
        case "4":
          this.setState({
            Approver4: {
              ...this.state.Approver4,
              url: `${import.meta.env.REACT_APP_HOST_URL}/${this.props?.Approver?.SignatureImageDetail?.Url.replaceAll(
                "\\",
                "/",
              )}`,
              isClear: true,
              isCreate: true,
            },
          });
          break;
        case "5":
          this.setState({
            Approver5: {
              ...this.state.Approver5,
              url: `${import.meta.env.REACT_APP_HOST_URL}/${this.props?.Approver?.SignatureImageDetail?.Url.replaceAll(
                "\\",
                "/",
              )}`,
              isClear: true,
              isCreate: true,
            },
          });
          break;
        default:
          break;
      }
      const payload = {
        SignDate: moment(),
        Description: "",
        SignPosition: Number(id),
        ApproverId: this.props?.Approver.Id,
        ApprovedId: this.props?.ApprovedId,
      };
      this.props
        .addSignature(payload)
        .then((res) => {
          this.props
            .approvalGetSparePartOrderById(this.props.ApprovedId)
            .then((res) => {
              this.setState({
                Approver1: {
                  ...this.findApprover(
                    1,
                    this.props?.sparePartOrder?.ApprovedSigns
                      ? this.props?.sparePartOrder?.ApprovedSigns
                      : [],
                  ),
                },
                Approver2: {
                  ...this.findApprover(
                    2,
                    this.props?.sparePartOrder?.ApprovedSigns
                      ? this.props?.sparePartOrder?.ApprovedSigns
                      : [],
                  ),
                },
                Approver3: {
                  ...this.findApprover(
                    3,
                    this.props?.sparePartOrder?.ApprovedSigns
                      ? this.props?.sparePartOrder?.ApprovedSigns
                      : [],
                  ),
                },
                Approver4: {
                  ...this.findApprover(
                    4,
                    this.props?.sparePartOrder?.ApprovedSigns
                      ? this.props?.sparePartOrder?.ApprovedSigns
                      : [],
                  ),
                },
                Approver5: {
                  ...this.findApprover(
                    5,
                    this.props?.sparePartOrder?.ApprovedSigns
                      ? this.props?.sparePartOrder?.ApprovedSigns
                      : [],
                  ),
                },
              });
            })
            .catch((err) => {
              this.toastError(this.props?.alertMessage);
            });
          this.toastSuccess(this.props?.alertMessage);
        })
        .catch((err) => {
          this.toastError(this.props?.alertMessage);
        });
    }
  };

  onClearImageFile = (e) => {
    const id = e.target.id;
    let approverSignatureId = "";
    switch (id) {
      case "1":
        approverSignatureId = this.state.Approver1.Id;
        this.setState({
          Approver1: {
            ...this.state.Approver1,
            isClear: false,
            url: "/assets/img/no-image.png",

            isCreate: false,
          },
        });
        break;
      case "2":
        approverSignatureId = this.state.Approver2.Id;
        this.setState({
          Approver2: {
            ...this.state.Approver2,
            isClear: false,
            url: "/assets/img/no-image.png",

            isCreate: false,
          },
        });
        break;
      case "3":
        approverSignatureId = this.state.Approver3.Id;
        this.setState({
          Approver3: {
            ...this.state.Approver3,
            isClear: false,
            url: "/assets/img/no-image.png",

            isCreate: false,
          },
        });
        break;
      case "4":
        approverSignatureId = this.state.Approver4.Id;
        this.setState({
          Approver4: {
            ...this.state.Approver4,
            isClear: false,
            url: "/assets/img/no-image.png",

            isCreate: false,
          },
        });
        break;
      case "5":
        approverSignatureId = this.state.Approver5.Id;
        this.setState({
          Approver5: {
            ...this.state.Approver5,
            isClear: false,
            url: "/assets/img/no-image.png",

            isCreate: false,
          },
        });
        break;
      default:
        break;
    }
    if (approverSignatureId) {
      this.props
        .deleteSignature(approverSignatureId)
        .then((res) => {
          this.toastSuccess(this.props?.alertMessage);
        })
        .catch((err) => {
          this.toastError(this.props?.alertMessage);
        });
    }
  };

  render() {
    const { onCloseModal } = this.props;
    return (
      <Fragment>
        <Row form>
          <Col>
            <FormGroup>
              <Label for="Attachment">Lãnh đạo công ty</Label>
              <Field
                component={renderImage}
                id="1"
                name="Approver1"
                isClear={this.state.Approver1.isClear}
                src={this.state.Approver1.url}
                onClearImageFile={(e) => this.onClearImageFile(e)}
                disable={true}
                onClick={(e) => this.onSelect(e, this.state.Approver1.isCreate)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Attachment">Thủ kho</Label>
              <Field
                component={renderImage}
                isClear={this.state.Approver2.isClear}
                src={this.state.Approver2.url}
                onClearImageFile={(e) => this.onClearImageFile(e)}
                name="Approver2"
                id="2"
                onClick={(e) => this.onSelect(e, this.state.Approver2.isCreate)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Attachment">Trưởng bộ phận</Label>
              <Field
                component={renderImage}
                isClear={this.state.Approver3.isClear}
                src={this.state.Approver3.url}
                name="Approver3"
                id="3"
                onClearImageFile={(e) => this.onClearImageFile(e)}
                onClick={(e) => this.onSelect(e, this.state.Approver3.isCreate)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Attachment">Kế toán thanh toán </Label>
              <Field
                component={renderImage}
                isClear={this.state.Approver4.isClear}
                src={this.state.Approver4.url}
                name="Approver4"
                id="4"
                onClearImageFile={(e) => this.onClearImageFile(e)}
                onClick={(e) => this.onSelect(e, this.state.Approver4.isCreate)}
              />
            </FormGroup>
          </Col>
          <Col>
            <FormGroup>
              <Label for="Attachment">Người yêu cầu</Label>
              <Field
                component={renderImage}
                isClear={this.state.Approver5.isClear}
                src={this.state.Approver5.url}
                name="Approver5"
                id="5"
                onClearImageFile={(e) => this.onClearImageFile(e)}
                onClick={(e) => this.onSelect(e, this.state.Approver5.isCreate)}
              />
            </FormGroup>
          </Col>
        </Row>
        <div>
          <Button
            className="float-right  mt-2"
            color="secondary"
            onClick={() => onCloseModal()}
          >
            <i className="fa fa-times"></i>&nbsp; Đóng
          </Button>
        </div>
      </Fragment>
    );
  }
}

function mapStateToProps(state, props) {
  const formData = retrieveFormValues(state, SIGNATURE_FORM_NAME);
  return {
    // select options END
    ...state.aprrovalStore,
  };
}

const mapDispatchToProps = (dispatch) => {
  return {
    addSignature: (payload) => dispatch(addSignature(payload)),
    deleteSignature: (id) => dispatch(deleteSignature(id)),
    approvalGetSparePartOrderById: (id) =>
      dispatch(approvalGetSparePartOrderById(id)),
  };
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(
  reduxForm({
    form: SIGNATURE_FORM_NAME,
  })(SignatureForm),
);
