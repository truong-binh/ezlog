import React from 'react';
import Header from 'Pages/MobileWeb/Components/Header';
class PageCommons extends React.Component {
  render() {
    return (
      <React.Fragment>
        <div style={{ backgroundColor: '#f3f4f6' }}>
          <Header code={this.props.transportCode} icon={this.props.icon} goBack={this.props.goBackLink()} />
          <div style={{ minHeight: '118vh', backgroundColor: '#fff' }} className="container  p-3">
            {this.props.children}
          </div>
        </div>
      </React.Fragment>
    );
  }
}

export default PageCommons;
