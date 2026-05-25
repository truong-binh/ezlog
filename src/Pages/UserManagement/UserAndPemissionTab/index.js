import React, { Component } from 'react';
import { Col, Nav, NavItem, NavLink, Row, TabContent, TabPane } from 'reactstrap';
import UsersInGroup from 'Pages/UserManagement/GroupManagement/UsersInGroup';
import Permission from 'Pages/UserManagement/Permission';

export default class UserAndPemissionTab extends Component {

    constructor(props) {
        super(props);

        this.state = {
            activeTab: '1',
        };
    }

    changeActiveTab = (tab) => {
        this.setState({
            activeTab: tab,
        });
    }

    tabPane() {
        return (
            <>
                <TabPane tabId={'1'}>
                    <UsersInGroup {...this.props} /> 
                </TabPane>
                <TabPane tabId={'2'}>
                    <Permission {...this.props} />
                </TabPane>
            </>
        );
    }

    render() {
        // console.log('activeTab', this.state.activeTab);

        return (
            <div className="animated fadeIn">
                <Row>
                    <Col className="mb-4">
                        <Nav tabs>
                            <NavItem>
                                <NavLink
                                    active={this.state.activeTab === '1'}
                                    onClick={() => { this.changeActiveTab('1'); }}
                                >
                                    Danh sách người dùng
                                </NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink
                                    active={this.state.activeTab === '2'}
                                    onClick={() => { this.changeActiveTab('2'); }}
                                >
                                    Quyền
                                </NavLink>
                            </NavItem>
                        </Nav>
                        <TabContent activeTab={this.state.activeTab}>
                            {this.tabPane()}
                        </TabContent>
                    </Col>
                </Row>
            </div>
        )
    }
}
