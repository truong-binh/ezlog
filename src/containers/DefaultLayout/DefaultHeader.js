import React, { Component } from 'react';
import { NavLink } from 'react-router-dom';
import { Col, Nav, NavItem, Row } from 'reactstrap';
import {
  // AppAsideToggler,
  AppNavbarBrand,
  AppSidebarToggler
} from '@coreui/react';
import car from 'assets/img/brand/car.png';
// import logo from "../../assets/img/brand/logo.svg";
import sygnet from 'assets/img/brand/sygnet.svg';
import PropTypes from 'prop-types';

import DefaultHeaderDropdown from './DefaultHeaderDropdown';

const propTypes = {
  children: PropTypes.node
};

const defaultProps = {};

class DefaultHeader extends React.PureComponent {
  render() {
    // eslint-disable-next-line
    const { children, ...attributes } = this.props;

    return (
      <React.Fragment>
        <AppSidebarToggler className="d-lg-none" display="md" mobile />
        <AppNavbarBrand
          //   full={{ src: car, width: 89, height: 25, alt: "CoreUI Logo" }}
          full={{ src: car, width: 80, height: 'auto', alt: 'CoreUI Logo' }}
          minimized={{ src: sygnet, width: 30, height: 30, alt: 'CoreUI Logo' }}
        />
        <AppSidebarToggler className="d-md-down-none" display="lg" />
        <Nav className="d-md-down-none" navbar>
          <NavItem className="px-3">
            <NavLink to="/dashboard" className="nav-link">
              Dashboard
            </NavLink>
          </NavItem>
        </Nav>
        <Row
          style={{
            width: '70%'
          }}
        >
          <Col className="text-center">
            <span
              style={{
                fontSize: 18,
                fontWeight: 600
              }}
            >
              {this.props.companyName.toUpperCase()}
            </span>
          </Col>
        </Row>
        <Nav className="ml-auto" navbar>
          <DefaultHeaderDropdown {...this.props} accnt />
        </Nav>

        {/*<NavItem className="px-3">
            <NavLink to="/users" className="nav-link">
              Users
            </NavLink>
          </NavItem>
          <NavItem className="px-3">
            <NavLink to="#" className="nav-link">
              Settings
            </NavLink>
    </NavItem>*/}
        {/* <Nav className="ml-auto" navbar> */}
        {/* <DefaultHeaderDropdown notif />
          <DefaultHeaderDropdown tasks />
          <DefaultHeaderDropdown mssgs /> */}
        {/*<NavItem className="d-md-down-none">
            <NavLink to="#" className="nav-link">
              <i className="icon-location-pin"></i>
            </NavLink>
</NavItem>*/}
        {/* <DefaultHeaderDropdown {...this.props} accnt />
        </Nav> */}
        {/*<AppAsideToggler className="d-md-down-none" />*/}
        {/*<AppAsideToggler className="d-lg-none" mobile />*/}
      </React.Fragment>
    );
  }
}

DefaultHeader.propTypes = propTypes;
DefaultHeader.defaultProps = defaultProps;

export default DefaultHeader;
