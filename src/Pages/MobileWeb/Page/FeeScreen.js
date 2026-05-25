import React from "react";
import ContentFee from "Pages/MobileWeb/Components/ContentFeeScreen";

import PageCommons from "./PageCommons";
class FeeScreen extends React.Component {
  constructor(props) {
    super(props);
    this.goBack = this.goBack.bind(this); // i think you are missing this
  }

  goBack() {
    this.props.history.goBack();
  }
  render() {
    return (
      <PageCommons
        transportCode={this.props.match.params.transportCode}
        icon="fa fa-arrow-left"
        goBackLink={() => this.goBack}
      >
        <ContentFee id={this.props.match.params.transportId} />
      </PageCommons>
    );
  }
}

export default FeeScreen;
