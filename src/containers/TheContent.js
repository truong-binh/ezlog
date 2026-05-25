import React, { Suspense } from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';
import { SyncLoader } from 'react-spinners';
import { CContainer, CFade } from '@coreui/react';
import { mapRouteWithScreenName } from 'commons/utils';
import routes from 'routes';
import LoadingContainer from 'views/LoadingContainer';

import ContentComponentWrapped from './ContentComponentWrapped';
const isTrue = (value) => value === true || value === 'true';
const routerMobile = '/mobile';
const isDriver = localStorage.getItem('isDriver');
const redirectRoute = isTrue(isDriver) ? routerMobile : '/dashboard';
// const redirectRoute = "/dashboard";

const TheContent = ({ sidebarShow, ...props }) => {
  return (
    <main className={'c-main' + (sidebarShow ? 'content_showSideBar' : 'custom-content_disappearSideBar')}>
      <CContainer fluid>
        <Suspense fallback={<LoadingContainer />}>
          <Switch>
            {routes.map((route, idx) => {
              return (
                route.component && (
                  <Route
                    key={idx}
                    path={route.path}
                    exact={route.exact}
                    name={route.name}
                    render={(props) => (
                      <CFade>
                        <ContentComponentWrapped
                          {...props}
                          component={route.component}
                          route={mapRouteWithScreenName(route)}
                        />
                      </CFade>
                    )}
                  />
                )
              );
            })}
            <Redirect from="/" to={redirectRoute} />
          </Switch>
        </Suspense>
      </CContainer>
    </main>
  );
};

export default React.memo(TheContent);
