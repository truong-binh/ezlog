import React, { memo, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Card, CardBody, CardHeader, Col, Nav, NavItem, NavLink, Row, TabContent, TabPane } from 'reactstrap';
import classnames from 'classnames';
import { TIME_SHOW_ALERT_MESS } from 'const/common';
import { styleWithCard } from 'const/styleConstant';
import HearderCardTitleAndZoom from 'containers/HeaderCardTitleAndZoom';
import RunningTransportCost from 'Pages/ExtendFunctions/tab/RunningTransportCost';
import Discount from 'Pages/ScriptTool.js/Discount';
import OilPriceManagmentScriptTool from 'Pages/ScriptTool.js/OilPriceManagement';
import OrderManagement from 'Pages/ScriptTool.js/OrderManagement';
import SplitConsignment from 'Pages/ScriptTool.js/SplitConsignment';
import { OverlayWrapper } from 'views/ConditionalWrapper';

import { settings } from './data';

import './style.css';

const ExtendFunctions = () => {
  const { query } = useLocation();
  const [activeTab, setActive] = useState(query?.activeTab ?? '2');
  const isLoadingFetchList = useSelector((state) => state.truckingFeeStore?.isLoadingFetchList);
  const { Loading } = useSelector((state) => state.scriptToolStore);

  const toggle = (tab) => {
    if (activeTab !== tab) {
      setActive(tab);
    }
  };

  const toastError = (msg) => {
    toast.error(msg, { autoClose: TIME_SHOW_ALERT_MESS });
  };

  const toastSuccess = (msg) => {
    toast.info(msg, { autoClose: TIME_SHOW_ALERT_MESS });
  };

  const renderHeaderContent = useMemo(() => {
    return (
      <div>
        <Row>
          <Col md="3" xs="3">
            <HearderCardTitleAndZoom title="Tiện ích bổ sung" />
          </Col>
        </Row>
      </div>
    );
  }, []);
  const table = useMemo(() => <RunningTransportCost />, []);
  const renderContent = () => {
    return (
      <React.Fragment>
        <Nav tabs pills>
          {settings.map((el, i) => (
            <React.Fragment key={i}>
              <NavItem>
                <NavLink
                  className={classnames({
                    active: activeTab === `${i + 1}`
                  })}
                  onClick={() => {
                    toggle(i + 1 + '');
                  }}
                >
                  <i className={el.icon}></i> {el.title}
                </NavLink>
              </NavItem>
            </React.Fragment>
          ))}
        </Nav>

        <TabContent activeTab={activeTab}>
          {/* bỏ vào điều kiện để khi vào k gọi useEffect hết một lần */}
          <TabPane tabId="1">
            {activeTab === '1' ? (
              <OilPriceManagmentScriptTool toastSuccess={toastSuccess} toastError={toastError} />
            ) : null}
          </TabPane>
          <TabPane tabId="2">
            {activeTab === '2' ? <OrderManagement toastSuccess={toastSuccess} toastError={toastError} /> : null}
          </TabPane>
          <TabPane tabId="3"> {activeTab === '3' ? table : null}</TabPane>
          <TabPane tabId="4">{activeTab === '4' ? <SplitConsignment /> : null}</TabPane>
          <TabPane tabId="5">{activeTab === '5' ? <Discount /> : null}</TabPane>
        </TabContent>
      </React.Fragment>
    );
  };

  const activeLoading = () => {
    const activeSplitConsignment = Loading && activeTab === '4';
    const activeDiscount = isLoadingFetchList && activeTab === '5';
    return activeDiscount || activeSplitConsignment;
  };

  return (
    <OverlayWrapper active={activeLoading()}>
      <div>
        <Row>
          <Col>
            <Card className={styleWithCard()}>
              <CardHeader>{renderHeaderContent}</CardHeader>
              <CardBody>{renderContent()}</CardBody>
            </Card>
          </Col>
        </Row>
      </div>
    </OverlayWrapper>
  );
};

export default ExtendFunctions;
