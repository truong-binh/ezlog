import React, { memo } from 'react';
import { Card, CardHeader } from 'reactstrap';

const GroupFieldCard = (props) => {
  return (
    <Card className="p-2 mt-2">
      <CardHeader tag="h6" className="pl-0 mb-2">
        {props.title}
      </CardHeader>
      {props.children}
    </Card>
  );
};

export default memo(GroupFieldCard);
