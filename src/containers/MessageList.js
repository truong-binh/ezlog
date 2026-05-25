import React from 'react';
import { CImg } from '@coreui/react';

const MessageList = ({ ...props }) => {
  return (
    <>
      <div className="message">
        <div className="py-3 pb-5 mr-3 float-left">
          <div className="c-avatar">
            <CImg className="c-avatar-img" src="avatars/7.jpg" alt="admin@bootstrapmaster.com" />
            <span className="c-avatar-status bg-success"></span>
          </div>
        </div>
        <div>
          <small className="text-muted">Lukasz Holeczek</small>
          <small className="text-muted float-right mt-1">1:52 PM</small>
        </div>
        <div className="text-truncate font-weight-bold">Lorem ipsum dolor sit amet</div>
        <small className="text-muted">
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt...
        </small>
      </div>
      <hr />
      <div className="message">
        <div className="py-3 pb-5 mr-3 float-left">
          <div className="c-avatar">
            <CImg className="c-avatar-img" src="avatars/7.jpg" alt="admin@bootstrapmaster.com" />
            <span className="c-avatar-status bg-success"></span>
          </div>
        </div>
        <div>
          <small className="text-muted">Lukasz Holeczek</small>
          <small className="text-muted float-right mt-1">1:52 PM</small>
        </div>
        <div className="text-truncate font-weight-bold">Lorem ipsum dolor sit amet</div>
        <small className="text-muted">
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt...
        </small>
      </div>
      <hr />
      <div className="message">
        <div className="py-3 pb-5 mr-3 float-left">
          <div className="c-avatar">
            <CImg className="c-avatar-img" src="avatars/7.jpg" alt="admin@bootstrapmaster.com" />
            <span className="c-avatar-status bg-success"></span>
          </div>
        </div>
        <div>
          <small className="text-muted">Lukasz Holeczek</small>
          <small className="text-muted float-right mt-1">1:52 PM</small>
        </div>
        <div className="text-truncate font-weight-bold">Lorem ipsum dolor sit amet</div>
        <small className="text-muted">
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt...
        </small>
      </div>
      <hr />
      <div className="message">
        <div className="py-3 pb-5 mr-3 float-left">
          <div className="c-avatar">
            <CImg className="c-avatar-img" src="avatars/7.jpg" alt="admin@bootstrapmaster.com" />
            <span className="c-avatar-status bg-success"></span>
          </div>
        </div>
        <div>
          <small className="text-muted">Lukasz Holeczek</small>
          <small className="text-muted float-right mt-1">1:52 PM</small>
        </div>
        <div className="text-truncate font-weight-bold">Lorem ipsum dolor sit amet</div>
        <small className="text-muted">
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt...
        </small>
      </div>
      <hr />
      <div className="message">
        <div className="py-3 pb-5 mr-3 float-left">
          <div className="c-avatar">
            <CImg className="c-avatar-img" src="avatars/7.jpg" alt="admin@bootstrapmaster.com" />
            <span className="c-avatar-status bg-success"></span>
          </div>
        </div>
        <div>
          <small className="text-muted">Lukasz Holeczek</small>
          <small className="text-muted float-right mt-1">1:52 PM</small>
        </div>
        <div className="text-truncate font-weight-bold">Lorem ipsum dolor sit amet</div>
        <small className="text-muted">
          Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt...
        </small>
      </div>
    </>
  );
};

export default React.memo(MessageList);
