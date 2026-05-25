import React from "react";
import ContentDetail from "Pages/MobileWeb/Components/ContentDetailScreen";

import PageCommons from "./PageCommons";
class DetailScreen extends React.Component {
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
        <ContentDetail
          code={this.props.match.params.id}
          driverplanCode={this.props.match.params.transportCode}
        />
      </PageCommons>
    );
  }
}

export default DetailScreen;
