import React, { memo } from 'react';
import { CProgress, CSwitch } from '@coreui/react';

const SystemInfo = () => {
  return (
    <>
      <h6>Settings</h6>
      <div>
        <div className="clearfix mt-4">
          <small>
            <b>Option 1</b>
          </small>
          <CSwitch
            className="float-right"
            shape="pill"
            color="success"
            size="sm"
            labelOn="on"
            labelOff="off"
            defaultChecked
          />
        </div>
        <div>
          <small className="text-muted">
            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et
            dolore magna aliqua.
          </small>
        </div>
      </div>
      <div>
        <div className="clearfix mt-3">
          <small>
            <b>Option 2</b>
          </small>
          <CSwitch className="float-right" shape="pill" color="success" size="sm" labelOn="on" labelOff="off" />
        </div>
        <div>
          <small className="text-muted">
            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et
            dolore magna aliqua.
          </small>
        </div>
      </div>
      <div>
        <div className="clearfix mt-3">
          <small>
            <b>Option 3</b>
          </small>
          <CSwitch className="float-right" shape="pill" color="success" size="sm" labelOn="on" labelOff="off" />
        </div>
      </div>
      <div>
        <div className="clearfix mt-3">
          <small>
            <b>Option 4</b>
          </small>
          <CSwitch
            className="float-right"
            shape="pill"
            color="success"
            size="sm"
            labelOn="on"
            labelOff="off"
            defaultChecked
          />
        </div>
      </div>
      <hr />
      <h6>System Utilization</h6>
      <div className="text-uppercase mb-1 mt-4">
        <small>
          <b>CPU Usage</b>
        </small>
      </div>
      <CProgress size="xs" color="info" value={25} />
      <small className="text-muted">348 Processes. 1/4 Cores.</small>
      <div className="text-uppercase mb-1 mt-2">
        <small>
          <b>Memory Usage</b>
        </small>
      </div>
      <CProgress size="xs" color="warning" value={70} />
      <small className="text-muted">11444GB/16384MB</small>
      <div className="text-uppercase mb-1 mt-2">
        <small>
          <b>SSD 1 Usage</b>
        </small>
      </div>
      <CProgress size="xs" color="danger" value={95} />
      <small className="text-muted">243GB/256GB</small>
      <div className="text-uppercase mb-1 mt-2">
        <small>
          <b>SSD 2 Usage</b>
        </small>
      </div>
      <CProgress size="xs" color="success" value={10} />
      <small className="text-muted">25GB/256GB</small>
    </>
  );
};

export default memo(SystemInfo);
