import React from "react";
import ContentHomeScreen from "Pages/MobileWeb/Components/ContentHomeScreen";

import PageCommons from "./PageCommons";
class HomeScreen extends React.Component {
  constructor(props) {
    super(props);
    this.goBack = this.goBack.bind(this); // i think you are missing this
  }

  goBack() {
    // this.props.history.goBack();
    // alert("Hello");
  }
  render() {
    return (
      <PageCommons
        transportCode={""}
        icon="fa fa-list"
        goBackLink={() => this.goBack}
      >
        <ContentHomeScreen />
      </PageCommons>
    );
  }
}

export default HomeScreen;
