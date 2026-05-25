import React from 'react'
import { CFooter } from '@coreui/react'
import { Button } from 'reactstrap';

const COMPANY_FOOTER = import.meta.env.REACT_APP_COMPANY_FOOTER;
const HOTLINE_FOOTER = "0974876295";

const TheFooter = ({sidebarShow, ...props}) => {
  return (
    <CFooter className="app-footer">
      <div class="footer-content">
        <p style={{ margin: 0, padding: 0, display: 'flex', alignItems: 'center'}}>©{" "}
          <Button className="btn-footer-contact" onClick={() => window.open('https://ezlog.vn', '_blank')}>
            {COMPANY_FOOTER}
          </Button>
           - 
          <Button className="btn-footer-contact" onClick={() => window.open(`tel:${HOTLINE_FOOTER}`)}>
            {HOTLINE_FOOTER}
          </Button>
        </p>
      </div>
    </CFooter>
  )
}

export default React.memo(TheFooter)
